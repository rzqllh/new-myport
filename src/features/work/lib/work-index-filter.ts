import type { PublicWork } from "@/lib/content/public-content";

type Filters = { query: string; type: string };

function one(value?: string | string[]) {
  return typeof value === "string" ? value : undefined;
}

const searchable = (value: string) => value.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function workIndexFilters(params: { q?: string | string[]; type?: string | string[] }, work: readonly PublicWork[]): Filters {
  const type = one(params.type);
  return {
    query: (one(params.q) ?? "").trim().slice(0, 120),
    type: type && work.some((item) => item.workType === type) ? type : "all",
  };
}

export function matchingWork(work: readonly PublicWork[], filters: Filters) {
  const tokens = searchable(filters.query).split(/\s+/u).filter(Boolean);
  return work.filter((item) => {
    if (filters.type !== "all" && item.workType !== filters.type) return false;
    const haystack = searchable([item.title, item.summary, item.role, item.workType, item.discipline, ...item.technologies].filter(Boolean).join(" "));
    return tokens.every((token) => haystack.includes(token));
  });
}
