import type { Locale } from "../../types/content.ts";

export type PublishedCollection<T> = { available: true; items: T[] } | { available: false; items: [] };

/** A successful empty v2 result is authoritative. Only English may use legacy content on failure. */
export async function resolvePublishedCollection<T>(
  primary: T[] | null,
  locale: Locale,
  readLegacy: () => Promise<T[] | null>,
): Promise<PublishedCollection<T>> {
  if (primary !== null) return { available: true, items: primary };
  if (locale !== "en") return { available: false, items: [] };
  const fallback = await readLegacy();
  return fallback === null ? { available: false, items: [] } : { available: true, items: fallback };
}
