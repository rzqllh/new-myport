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
