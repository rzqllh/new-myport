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

export class PublishedContentUnavailableError extends Error {
  constructor() { super("Published content is temporarily unavailable."); this.name = "PublishedContentUnavailableError"; }
}

/** Return not-found only from an authoritative available collection. */
export function findPublishedItem<T extends { slug: string }>(
  collection: PublishedCollection<T>,
  slug: string,
): T | null {
  if (!collection.available) throw new PublishedContentUnavailableError();
  return collection.items.find((item) => item.slug === slug) ?? null;
}


/** Alternate-language metadata must not take down healthy requested content. */
export async function optionalPublishedItem<T>(read: () => Promise<T | null>): Promise<T | null> {
  try { return await read(); } catch (error) {
    if (error instanceof PublishedContentUnavailableError) return null;
    throw error;
  }
}

/** The archive can offer a labelled English legacy listing, not a translation. */
export async function resolveWorkIndexPresentation<T extends { source: "v2" | "legacy" }>(
  localized: PublishedCollection<T>,
  locale: Locale,
  readEnglish: () => Promise<PublishedCollection<T>>,
): Promise<{ collection: PublishedCollection<T>; contentLocale: Locale }> {
  if (locale === "id" && !localized.available) {
    const english = await readEnglish();
    if (english.available && english.items.length > 0 && english.items.every((item) => item.source === "legacy")) {
      return { collection: english, contentLocale: "en" };
    }
  }
  return { collection: localized, contentLocale: locale };
}

/** Legacy-only Indonesian detail requests should show the translation-unavailable page, not an outage. */
export async function readLocalizedWorkDetail<T extends { source: "v2" | "legacy" }>(
  locale: Locale,
  readRequested: () => Promise<T | null>,
  readEnglish: () => Promise<T | null>,
): Promise<T | null> {
  try {
    return await readRequested();
  } catch (error) {
    if (locale === "id" && error instanceof PublishedContentUnavailableError) {
      const english = await optionalPublishedItem(readEnglish);
      if (english?.source === "legacy") return null;
    }
    throw error;
  }
}
