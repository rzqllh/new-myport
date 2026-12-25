import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { getCaseStudyEvidence } from "../../src/features/work/lib/case-study-evidence.ts";
import { caseStudyProfile, selectCaseStudyMedia } from "../../src/features/work/lib/case-study-model.ts";

test("the nine published project identities have distinct, localized visual scope profiles", () => {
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


test("actual supplemental captures are local, project-specific, and explicitly qualified", () => {
  assert.equal(getCaseStudyEvidence("unknown", "en").length, 0);
  for (const slug of ["mawmaw-interior", "yomirra"]) {
    for (const item of getCaseStudyEvidence(slug, "en")) {
      assert.ok(item.caption?.includes("not the current live"));
      assert.ok(existsSync(new URL("../../public" + item.url, import.meta.url)));
      assert.ok(item.alt);
    }
    assert.ok(getCaseStudyEvidence(slug, "id").every(item => item.caption?.includes("bukan")));
  }
});
