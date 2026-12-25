import { readBoundedJsonRequest } from "@/lib/request-json";
import { getGeminiApiKey } from "@/config/env.server";
import { generateGroundedAnswer } from "./chat.service";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { chatRequestSchema } from "./chat.schema";
import { verifyChatSession, signChatSession } from "@/lib/chat-auth";
import { logOperationalEvent } from "@/lib/observability";
import { checkChatRateLimits } from "@/lib/rate-limit";
import { getRequestIp } from "@/lib/request-ip";
import { isAllowedWriteOrigin } from "@/lib/request-origin";
import { TimeoutError } from "@/lib/timeout";



function getAiClient() {
  const apiKey = getGeminiApiKey();
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
}

export async function postChat(req: Request) {
  const requestId = crypto.randomUUID();
  const startedAt = Date.now();

  const json = (
    body: Record<string, unknown>,
    status = 200
  ) =>
    NextResponse.json(body, {
      status,
      headers: { "x-request-id": requestId },
    });

  try {
    if (!isAllowedWriteOrigin(req)) {
      logOperationalEvent({
        event: "chat.origin_rejected",
        severity: "warn",
        requestId,
        route: "/api/chat",
        status: 403,
      });
      return json(
        { error: "Request origin is not allowed.", code: "ORIGIN_NOT_ALLOWED" },
        403
      );
    }

    const body = await readBoundedJsonRequest(req);
    if (body.kind === "too-large") {
      return json(
        { error: "Request is too large.", code: "PAYLOAD_TOO_LARGE" },
        413
      );
    }
    const parsed = chatRequestSchema.safeParse(body.kind === "ok" ? body.value : null);

    if (!parsed.success) {
      return json(
        { error: "Invalid chat request.", code: "INVALID_REQUEST" },
        400
      );
    }

    const { messages, sessionToken } = parsed.data;
    let newSessionToken: string | undefined;

    if (sessionToken) {
      if (!(await verifyChatSession(sessionToken))) {
        return json(
          { error: "Session expired", code: "SESSION_EXPIRED" },
          401
        );
      }
    } else {
      newSessionToken = await signChatSession();
    }

    const ip = getRequestIp(req.headers);
    const rateLimit = await checkChatRateLimits(ip);

    if (!rateLimit.configured && process.env.NODE_ENV === "production") {
      logOperationalEvent({
        event: "chat.rate_limit_unavailable",
        severity: "error",
        requestId,
        route: "/api/chat",
        status: 503,
      });
      return json(
        {
          error: "Chat is temporarily unavailable.",
          code: "RATE_LIMIT_UNAVAILABLE",
        },
        503
      );
    }

    if (!rateLimit.success) {
      logOperationalEvent({
        event: "chat.rate_limited",
        severity: "warn",
        requestId,
        route: "/api/chat",
        status: 429,
      });
      return json(
        { error: "Too many requests", code: "RATE_LIMIT" },
        429
      );
    }

    const ai = getAiClient();

    if (!ai) {
      logOperationalEvent({
        event: "chat.ai_unavailable",
        severity: "error",
        requestId,
        route: "/api/chat",
        status: 503,
      });
      return json(
        { error: "Chat is temporarily unavailable.", code: "AI_UNAVAILABLE" },
        503
      );
    }

    const answer = await generateGroundedAnswer(ai, messages);

    logOperationalEvent({
      event: "chat.completed",
      requestId,
      route: "/api/chat",
      status: 200,
      durationMs: Date.now() - startedAt,
      reason: "grounded_sources:" + answer.sources.length,
    });

    return json({
      ...answer,
      ...(newSessionToken && { sessionToken: newSessionToken }),
    });
  } catch (error) {
    if (error instanceof TimeoutError) {
      logOperationalEvent({
        event: "chat.timeout",
        severity: "warn",
        requestId,
        route: "/api/chat",
        status: 504,
        durationMs: Date.now() - startedAt,
      });
      return json(
        { error: "Chat request timed out.", code: "AI_TIMEOUT" },
        504
      );
    }

    logOperationalEvent({
      event: "chat.failed",
      severity: "error",
      requestId,
      route: "/api/chat",
      status: 500,
      durationMs: Date.now() - startedAt,
      reason: "internal_error",
    });
    return json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      500
    );
  }
}
