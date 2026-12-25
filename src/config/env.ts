import { z } from "zod";

const httpUrl = z.url({ protocol: /^https?$/ });
const nonempty = z.string().min(1);
const supabaseSchema = z.object({ url: httpUrl, key: nonempty });

export function parseSupabaseEnv(input: unknown) {
  return supabaseSchema.parse(input);
}

export function getSupabaseEnv() {
  return parseSupabaseEnv({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

export function getSiteUrl(fallback: string) {
  return httpUrl.parse(process.env.NEXT_PUBLIC_SITE_URL ?? fallback);
}

export function getCloudinaryName() {
  return z.string().regex(/^[A-Za-z0-9_-]+$/).parse(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
}

export function getTurnstileSiteKey() {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return key ? nonempty.parse(key) : key;
}
