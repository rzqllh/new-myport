import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublishedCollection, findPublishedItem, optionalPublishedItem, PublishedContentUnavailableError } from "../../src/lib/content/published-collection.ts";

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


test("detail lookup distinguishes missing slug from CMS outage", () => {
  assert.throws(() => findPublishedItem({ available: false, items: [] }, "existing"), /temporarily unavailable/);
  assert.equal(findPublishedItem({ available: true, items: [] }, "missing"), null);
  const item = { slug: "existing", title: "Published" };
  assert.equal(findPublishedItem({ available: true, items: [item] }, "existing"), item);
});


test("alternate locale metadata degrades only for a known outage, not arbitrary defects", async () => {
  assert.equal(await optionalPublishedItem(async () => { throw new PublishedContentUnavailableError(); }), null);
  assert.equal(await optionalPublishedItem(async () => "published"), "published");
  await assert.rejects(optionalPublishedItem(async () => { throw new Error("unexpected"); }), /unexpected/);
});
