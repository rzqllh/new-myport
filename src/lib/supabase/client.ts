import { getSupabaseEnv } from "@/config/env";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client.
 * Use in "use client" components.
 */
export function createClient() {
  const { url, key } = getSupabaseEnv();
  return createBrowserClient(
    url,
    key
  );
}
