import test from "node:test";
import assert from "node:assert/strict";
import { resolvePublishedCollection, findPublishedItem, optionalPublishedItem, PublishedContentUnavailableError, resolveWorkIndexPresentation, readLocalizedWorkDetail } from "../../src/lib/content/published-collection.ts";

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

test("unavailable Indonesian archive presents only a labelled English legacy collection", async () => {
  const unavailable = { available: false as const, items: [] as [] };
  const legacy = { available: true, items: [{ source: "legacy" as const, slug: "sample" }] } as const;
  const v2 = { available: true, items: [{ source: "v2" as const, slug: "translated" }] } as const;
  const result = await resolveWorkIndexPresentation(unavailable, "id", async () => ({ available: true, items: [...legacy.items] }));
  assert.equal(result.contentLocale, "en");
  assert.deepEqual(result.collection.items, legacy.items);
  assert.deepEqual(await resolveWorkIndexPresentation(unavailable, "id", async () => ({ available: true, items: [...v2.items] })), { collection: unavailable, contentLocale: "id" });
  let reads = 0;
  const empty = { available: true as const, items: [] };
  assert.deepEqual(await resolveWorkIndexPresentation(empty, "id", async () => { reads++; return { available: true, items: [...legacy.items] }; }), { collection: empty, contentLocale: "id" });
  assert.equal(reads, 0);
  assert.deepEqual(await resolveWorkIndexPresentation(unavailable, "id", async () => unavailable), { collection: unavailable, contentLocale: "id" });
  assert.deepEqual(await resolveWorkIndexPresentation(unavailable, "id", async () => ({ available: true, items: [] })), { collection: unavailable, contentLocale: "id" });
  assert.deepEqual(await resolveWorkIndexPresentation(unavailable, "en", async () => { reads++; return { available: true, items: [...legacy.items] }; }), { collection: unavailable, contentLocale: "en" });
  assert.equal(reads, 0);
});

test("legacy detail locale outage becomes translation unavailable only for a known public English legacy item", async () => {
  const fail = async () => { throw new PublishedContentUnavailableError(); };
  const legacy = async () => ({ source: "legacy" as const, slug: "sample" });
  assert.equal(await readLocalizedWorkDetail("id", fail, legacy), null);
  await assert.rejects(readLocalizedWorkDetail("en", fail, legacy), PublishedContentUnavailableError);
  await assert.rejects(readLocalizedWorkDetail("id", fail, async () => ({ source: "v2" as const })), PublishedContentUnavailableError);
  await assert.rejects(readLocalizedWorkDetail("id", fail, async () => null), PublishedContentUnavailableError);
  await assert.rejects(readLocalizedWorkDetail("id", async () => { throw new Error("unexpected"); }, legacy), /unexpected/);
});
