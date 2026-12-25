import { createClient } from "@/lib/supabase/server";

export async function checkRevalidationAccess() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "unauthorized" as const;
  const { data: isAdmin, error } = await supabase.rpc("is_portfolio_admin");
  return error || isAdmin !== true ? "forbidden" as const : "allowed" as const;
}
