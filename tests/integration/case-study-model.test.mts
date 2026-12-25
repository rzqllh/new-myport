import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { getCaseStudyEvidence } from "../../src/features/work/lib/case-study-evidence.ts";
import { caseStudyProfile, selectCaseStudyMedia } from "../../src/features/work/lib/case-study-model.ts";

test("legacy configured project profiles have distinct, localized metadata", () => {
  const slugs = ["yomirra", "lumina", "mawmaw-interior", "summai", "rangkai", "hadzkashop-pos", "forma", "voltune", "bca-mobile-ui-analysis"];
  const profiles = slugs.map(slug => caseStudyProfile(slug, "en"));
  assert.equal(new Set(profiles.map(profile => profile?.tone)).size, slugs.length);
  for (const slug of slugs) {
    const en = caseStudyProfile(slug, "en");
    const id = caseStudyProfile(slug, "id");
    assert.ok(en && id);
    assert.ok(en.items.length >= 3);
    assert.equal(en.items.length, id.items.length);
    assert.notDeepEqual(en.items, id.items);
  }
  assert.equal(caseStudyProfile("unrecognized-slug", "en"), null);
});

test("cover and gallery select the primary image and avoid duplicate media", () => {
  const media = (id: string, url: string, role: string) => ({ id, url, role, caption: null, alt: "", sortOrder: 0 });
  const cover = media("cover", "https://example.test/cover", "cover");
  const duplicates = [media("first", cover.url, "gallery"), media("duplicate", "https://example.test/shot", "gallery")];
  const shot = media("shot", "https://example.test/shot", "gallery");
  const other = media("other", "https://example.test/other", "gallery");
  assert.deepEqual(selectCaseStudyMedia(cover, [duplicates[0], shot, duplicates[1], other]), { primary: cover, gallery: [shot, other] });
  assert.deepEqual(selectCaseStudyMedia(null, [shot, other]), { primary: shot, gallery: [other] });
  assert.deepEqual(selectCaseStudyMedia(null, []), { primary: null, gallery: [] });
});


test("actual supplemental captures are local, project-specific, and explicitly qualified; excluded projects have no new media", () => {
  for (const slug of ["unknown", "summai", "forma", "bca-mobile-ui-analysis"]) assert.equal(getCaseStudyEvidence(slug, "en").length, 0);
  for (const slug of ["mawmaw-interior", "yomirra", "lumina", "rangkai", "voltune", "hadzkashop-pos"]) {
    const items = getCaseStudyEvidence(slug, "en");
    const translated = getCaseStudyEvidence(slug, "id");
    assert.ok(items.length >= 2);
    assert.ok(items.some(item => item.role === "editorial-screenshot-desktop"));
    assert.ok(items.some(item => item.role === "editorial-screenshot-portrait"));
    assert.deepEqual(translated.map(item => item.url), items.map(item => item.url));
    for (const item of items) {
      assert.ok(item.caption && item.alt);
      assert.ok(existsSync(new URL("../../public" + item.url, import.meta.url)));
    }
    assert.ok(items.every(item => /not the current live|not a live account|no project files changed|No cleanup performed|no sale or payment completed/i.test(item.caption ?? "")));
  }
});

test("editorial media plan uses managed cover first and deduplicates verified supplemental images", async () => {
  const { planCaseStudyMedia } = await import("../../src/features/work/lib/case-study-model.ts");
  const media = (id: string, url: string, role: string) => ({ id, url, role, caption: null, alt: "", sortOrder: 0 });
  const cover = media("a", "/cover.webp", "cover");
  const managed = media("b", "/gallery.webp", "gallery");
  const duplicate = media("c", "/gallery.webp", "editorial-screenshot-desktop");
  const supplemental = media("d", "/screen.webp", "editorial-screenshot-portrait");
  assert.deepEqual(planCaseStudyMedia(cover, [managed], [duplicate, supplemental]), { opening: [cover], gallery: [managed, supplemental] });
});

test("a real desktop and mobile capture open together; remaining verified screenshots stay in the story gallery", async () => {
  const { planCaseStudyMedia } = await import("../../src/features/work/lib/case-study-model.ts");
  const media = (id: string, role: string) => ({ id, url: "/" + id + ".webp", role, caption: null, alt: "", sortOrder: 0 });
  const phone = media("phone", "editorial-screenshot-portrait");
  const desktop = media("desktop", "editorial-screenshot-desktop");
  const details = media("detail", "editorial-inline");
  assert.deepEqual(planCaseStudyMedia(null, [], [phone, desktop, details]), { opening: [desktop, phone], gallery: [details] });
  assert.deepEqual(planCaseStudyMedia(null, [], []), { opening: [], gallery: [] });
});
