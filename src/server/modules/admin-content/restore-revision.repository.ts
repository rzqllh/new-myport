import type { SupabaseClient } from "@supabase/supabase-js";

function pickSnapshot(
  snapshot: Record<string, unknown>,
  fields: readonly string[]
) {
  return Object.fromEntries(
    fields
      .filter((field) => Object.prototype.hasOwnProperty.call(snapshot, field))
      .map((field) => [field, snapshot[field]])
  );
}

export async function restoreContentRevision(supabase: SupabaseClient, revisionId: string): Promise<{ kind: "not-found" | "target-not-found" | "unsupported" | "failed" | "restored" }> {
  const { data: revision, error: revisionError } = await supabase
    .from("content_revisions")
    .select("id, resource_type, resource_id, locale, snapshot")
    .eq("id", revisionId)
    .maybeSingle();

  if (revisionError) return { kind: "failed" };
  if (!revision) return { kind: "not-found" };
  if (!revision.snapshot || typeof revision.snapshot !== "object" || Array.isArray(revision.snapshot)) return { kind: "failed" };

  const snapshot = revision.snapshot as Record<string, unknown>;
  let operationError: { message?: string } | null = null;
  let target: unknown = null;

  if (revision.resource_type === "work_translation") {
    const fields = [
      "status",
      "title",
      "short_title",
      "summary",
      "role",
      "context",
      "challenge",
      "approach",
      "decisions",
      "outcome",
      "lessons",
      "seo_title",
      "seo_description",
    ] as const;

    const result = await supabase
      .from("work_translations")
      .update(pickSnapshot(snapshot, fields))
      .eq("work_id", revision.resource_id)
      .eq("locale", revision.locale)
      .select("work_id")
      .maybeSingle();
    operationError = result.error;
    target = result.data;
  } else if (revision.resource_type === "insight_translation") {
    const fields = [
      "status",
      "title",
      "excerpt",
      "body",
      "seo_title",
      "seo_description",
    ] as const;

    const result = await supabase
      .from("insight_translations")
      .update(pickSnapshot(snapshot, fields))
      .eq("insight_id", revision.resource_id)
      .eq("locale", revision.locale)
      .select("insight_id")
      .maybeSingle();
    operationError = result.error;
    target = result.data;
  } else if (revision.resource_type === "site_content") {
    const result = await supabase
      .from("site_content")
      .update(pickSnapshot(snapshot, ["status", "content"]))
      .eq("namespace", revision.resource_id)
      .eq("locale", revision.locale)
      .select("namespace")
      .maybeSingle();
    operationError = result.error;
    target = result.data;
  } else {
    return { kind: "unsupported" };
  }

  return { kind: operationError ? "failed" : target ? "restored" : "target-not-found" };
}
