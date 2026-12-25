import type { SupabaseClient } from "@supabase/supabase-js";

const backupTables = [
  "work_items",
  "work_translations",
  "work_media",
  "work_evidence",
  "work_evidence_translations",
  "insights",
  "insight_translations",
  "media_assets",
  "media_translations",
  "site_content",
  "content_redirects",
  "experiences",
  "experience_translations",
  "capabilities",
  "capability_translations",
  "testimonials",
  "site_settings",
  "about",
  "content_revisions",
] as const;

export async function readContentBackup(supabase: SupabaseClient) {
  const data: Record<string, unknown[]> = {};

  for (const table of backupTables) {
    const result = await supabase.from(table).select("*");
    if (result.error) return null;
    data[table] = result.data ?? [];
  }

  return data;
}
