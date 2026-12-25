import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublishedCollection } from "../../src/lib/content/published-collection.ts";

test("authoritative v2 empty is available and never falls back to stale legacy rows", async () => {
  let reads = 0;
  assert.deepEqual(await resolvePublishedCollection([], "en", async () => { reads++; return ["legacy"]; }), { available: true, items: [] });
  assert.equal(reads, 0);
});

test("only English falls back when v2 is unavailable, and failure is not empty content", async () => {
  assert.deepEqual(await resolvePublishedCollection(null, "en", async () => ["legacy"]), { available: true, items: ["legacy"] });
  assert.deepEqual(await resolvePublishedCollection(null, "en", async () => null), { available: false, items: [] });
  let reads = 0;
  assert.deepEqual(await resolvePublishedCollection(null, "id", async () => { reads++; return ["legacy"]; }), { available: false, items: [] });
  assert.equal(reads, 0);
});
