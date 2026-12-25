import test from "node:test";
import assert from "node:assert/strict";
import { splitLegacyWorkDescription } from "../../src/lib/content/legacy-work-description.ts";

test("legacy case study uses first paragraph as overview and keeps real detail paragraphs", () => {
  const { summary, details } = splitLegacyWorkDescription("A real project.\r\n\r\nHow it works.\r\n\r\nWhat I built.");
  assert.equal(summary, "A real project.");
  assert.equal(details, "How it works.\n\nWhat I built.");
});

test("existing one-paragraph and missing legacy descriptions do not invent details", () => {
  for (const value of [null, "", "  "]) assert.deepEqual(splitLegacyWorkDescription(value), {summary:null,details:null});
  assert.deepEqual(splitLegacyWorkDescription(" Existing summary. "), {summary:"Existing summary.",details:null});
});

test("legacy body parses explicit headings without changing the overview and preserves plain introduction", async () => {
  const { parseLegacyWorkStory } = await import("../../src/lib/content/legacy-work-description.ts");
  const { summary, details } = splitLegacyWorkDescription("Summary.\r\n\r\nAn introduction.\r\n\r\n## Two choices\r\n\r\nFirst paragraph.\r\n\r\nSecond paragraph.\r\n\r\n## The next decision\r\n\r\nLast paragraph.");
  assert.equal(summary, "Summary.");
  assert.deepEqual(parseLegacyWorkStory(details), [
    { id: null, heading: null, paragraphs: ["An introduction."] },
    { id: "story-two-choices", heading: "Two choices", paragraphs: ["First paragraph.", "Second paragraph."] },
    { id: "story-the-next-decision", heading: "The next decision", paragraphs: ["Last paragraph."] },
  ]);
});

test("duplicate, Unicode, punctuation-only and colliding section headings have deterministic unique IDs", async () => {
  const { parseLegacyWorkStory } = await import("../../src/lib/content/legacy-work-description.ts");
  const body = "## Café & Design!\nA.\n\n## Café & Design!\nB.\n\n## Café Design 2\nC.\n\n## 読み方\nD.\n\n## ???\nE.\n\n## ???\nF.";
  const result = parseLegacyWorkStory(body);
  assert.deepEqual(result.map(s => s.id), ["story-cafe-design", "story-cafe-design-2", "story-cafe-design-2-2", "story-読み方", "story-section", "story-section-2"]);
  assert.deepEqual(parseLegacyWorkStory(body), result);
});

test("plain legacy paragraphs, malformed markers and markup remain literal; orphan headings do not manufacture sections", async () => {
  const { parseLegacyWorkStory } = await import("../../src/lib/content/legacy-work-description.ts");
  assert.deepEqual(parseLegacyWorkStory("One line.\nContinued.\n\nNext paragraph."), [{ id: null, heading: null, paragraphs: ["One line.\nContinued.", "Next paragraph."] }]);
  assert.deepEqual(parseLegacyWorkStory(null), []);
  const parsed = parseLegacyWorkStory("## Empty section\n\n## Real <b>heading</b>\n\n<script>literal()</script>\n\n[Literal link](https://example.test)\n\n##   \n\n### Literal marker\n\n##TrailingMarker\n\n## Last empty section");
  assert.deepEqual(parsed, [{
    id: "story-real-b-heading-b", heading: "Real <b>heading</b>",
    paragraphs: ["<script>literal()</script>", "[Literal link](https://example.test)", "### Literal marker", "##TrailingMarker"],
  }]);
});
