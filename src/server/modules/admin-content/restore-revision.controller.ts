import { readBoundedJsonRequest } from "@/lib/request-json";
import { restoreContentRevision } from "./restore-revision.repository";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requestSchema } from "./restore-revision.schema";
import { getPortfolioAdminClient } from "@/lib/admin-auth";
import { PUBLIC_CONTENT_CACHE_TAG } from "@/lib/content/public-cache";
import { logOperationalEvent } from "@/lib/observability";


export async function restoreRevision(request: Request) {
  const admin = await getPortfolioAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await readBoundedJsonRequest(request);
  if (body.kind === "too-large") {
    return NextResponse.json({ error: "Request is too large" }, { status: 413 });
  }
  const parsed = requestSchema.safeParse(body.kind === "ok" ? body.value : null);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid revision request" }, { status: 400 });
  }

  const outcome = await restoreContentRevision(admin.supabase, parsed.data.revisionId);
  if (outcome.kind === "not-found") {
    return NextResponse.json({ error: "Revision not found" }, { status: 404 });
  }
  if (outcome.kind === "target-not-found") {
    return NextResponse.json({ error: "Revision target not found" }, { status: 404 });
  }
  if (outcome.kind === "unsupported") {
    return NextResponse.json({ error: "Unsupported revision type" }, { status: 400 });
  }

  if (outcome.kind === "failed") {
    logOperationalEvent({
      event: "admin.revision_restore_failed",
      severity: "error",
      route: "/api/admin/revisions/restore",
      status: 500,
      reason: "database_update_failed",
    });
    return NextResponse.json({ error: "Unable to restore revision" }, { status: 500 });
  }

  revalidateTag(PUBLIC_CONTENT_CACHE_TAG, "max");
  logOperationalEvent({
    event: "admin.revision_restored",
    route: "/api/admin/revisions/restore",
    status: 200,
  });

  return NextResponse.json({ restored: true });
}
