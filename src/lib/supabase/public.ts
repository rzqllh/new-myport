import { getSupabaseEnv } from "@/config/env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function createPublicClient() {
  if (client) return client;

  const { url, key } = getSupabaseEnv();

  client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return client;
}
