import { z } from "zod";

const nonempty = z.string().min(1);
const httpUrl = z.url({ protocol: /^https?$/ });

function optional(value: string | undefined) {
  return value ? nonempty.parse(value) : value;
}

export function getChatSessionSecret() {
  return optional(process.env.CHAT_SESSION_SECRET);
}

export function getPreviewTokenSecret() {
  return optional(process.env.PREVIEW_TOKEN_SECRET ?? process.env.CHAT_SESSION_SECRET);
}

export function getGeminiApiKey() {
  return optional(process.env.GEMINI_API_KEY);
}

export function getTurnstileSecret() {
  return optional(process.env.TURNSTILE_SECRET_KEY);
}

export function getUpstashEnv() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: httpUrl.parse(url), token: nonempty.parse(token) };
}

export function getGitHubPublicUsername() {
  return z.string().regex(/^[A-Za-z0-9-]{1,39}$/).parse(process.env.GITHUB_PUBLIC_USERNAME || "rzqllh");
}

export function configuredOriginValues() {
  return [process.env.NEXT_PUBLIC_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]
    .map((value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const parsed = httpUrl.safeParse(/^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed);
      return parsed.success ? parsed.data : null;
    });
}
