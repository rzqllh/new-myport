import assert from "node:assert/strict";
import test from "node:test";
import { matchingWork, workIndexFilters } from "../../src/features/work/lib/work-index-filter.ts";
import type { PublicWork } from "../../src/lib/content/public-content.ts";

const work = [
  { id: "a", title: "Café Reader", workType: "product", discipline: "engineering", summary: "Read on a device", role: "Developer", technologies: ["React"] },
  { id: "b", title: "Design research", workType: "research", discipline: "design", summary: null, role: null, technologies: ["Figma"] },
] as unknown as PublicWork[];

test("Work filters match the published data rather than decorative labels", () => {
  assert.deepEqual(matchingWork(work, workIndexFilters({ q: "cafe react", type: "product" }, work)).map((item) => item.id), ["a"]);
  assert.deepEqual(matchingWork(work, workIndexFilters({ q: "cafe", type: "research" }, work)), []);
  assert.deepEqual(matchingWork(work, workIndexFilters({ q: "Design research" }, work)).map((item) => item.id), ["b"]);
});

test("Malformed and unknown filters recover to a usable archive", () => {
  assert.deepEqual(workIndexFilters({ q: ["x", "y"], type: "missing" }, work), { query: "", type: "all" });
  assert.equal(workIndexFilters({ q: "x".repeat(200) }, work).query.length, 120);
  assert.equal(matchingWork(work, workIndexFilters({}, work)).length, 2);
});
