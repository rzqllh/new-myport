import { createClient } from "@/lib/supabase/server";

export async function insertContactMessage(data: { name: string; email: string; message: string }) {
  const supabase = await createClient();
  return supabase.from("contacts").insert({ ...data, status: "new" });
}
