/** Legacy content has one description field; the first paragraph is the overview. */
export function splitLegacyWorkDescription(description: string | null) {
  const paragraphs = (description ?? "")
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return {
    summary: paragraphs[0] ?? null,
    details: paragraphs.slice(1).join("\n\n") || null,
  };
}

export interface LegacyWorkSection {
  id: string | null;
  heading: string | null;
  paragraphs: string[];
}

/**
 * Optional standalone ## headings in the legacy body. This is a plain-text
 * format, not a Markdown or HTML renderer; all other characters stay literal.
 */
export function parseLegacyWorkStory(details: string | null): LegacyWorkSection[] {
  const result: LegacyWorkSection[] = [];
  const usedIds = new Set<string>();
  let heading: string | null = null;
  let paragraphs: string[] = [];
  let lines: string[] = [];

  function flushParagraph() {
    const paragraph = lines.join("\n").trim();
    if (paragraph) paragraphs.push(paragraph);
    lines = [];
  }

  function headingId(value: string): string {
    const normalized = value.normalize("NFKD").replace(/\p{M}/gu, "")
      .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
    const slug = Array.from(normalized).slice(0, 80).join("").replace(/-+$/g, "") || "section";
    const base = "story-" + slug;
    let id = base;
    let suffix = 2;
    while (usedIds.has(id)) id = base + "-" + suffix++;
    usedIds.add(id);
    return id;
  }

  function flushSection() {
    flushParagraph();
    if (paragraphs.length) {
      result.push({ id: heading ? headingId(heading) : null, heading, paragraphs });
    }
    paragraphs = [];
  }

  for (const line of (details ?? "").replace(/\r\n?/g, "\n").split("\n")) {
    const trimmed = line.trim();
    const marker = /^##(?:[ \t]+(.+))?$/.exec(trimmed);
    if (marker) {
      // An empty marker is not a heading and must not create an empty section.
      if (!marker[1]?.trim()) { flushParagraph(); continue; }
      flushSection();
      heading = marker[1].trim();
    } else if (trimmed) {
      lines.push(line);
    } else {
      flushParagraph();
    }
  }
  flushSection();
  return result;
}
