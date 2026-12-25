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
