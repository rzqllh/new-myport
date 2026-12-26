import test from "node:test";
import assert from "node:assert/strict";
import { getProjectFlows } from "../../src/features/work/lib/project-flow-evidence.ts";
import { projectFlowArrow } from "../../src/features/work/lib/project-flow-layout.ts";

const confirmed = [
  "yomirra", "lumina", "mawmaw-interior", "rangkai", "hadzkashop-pos", "voltune",
  "bca-mobile-ui-analysis", "xyn-persona-system", "xyeena-rig", "simpul", "xyeena-island",
  "astralyn", "nara", "portfolio", "orderly", "split-bill-bot", "mawmaw-invoice-generator",
  "duplicate-image-finder",
];

test("confirmed project flows have localized source-specific nodes and valid edges", () => {
  for (const slug of confirmed) {
    const en = getProjectFlows(slug, "en");
    const id = getProjectFlows(slug, "id");
    assert.ok(en.length, slug);
    assert.equal(en.length, id.length, slug);
    for (const locale of [en, id]) {
      for (const flow of locale) {
        assert.ok(flow.title.trim() && flow.caption.trim(), slug);
        assert.ok(flow.lanes.length && flow.lanes.length <= 4, slug);
        const laneIds = new Set<string>();
        const nodeIds = new Set<string>();
        for (const lane of flow.lanes) {
          assert.ok(lane.label.trim() && !laneIds.has(lane.id), slug);
          laneIds.add(lane.id);
          assert.ok(lane.nodes.length >= 1 && lane.nodes.length <= 5, slug);
          if (lane.nodes.length === 1) assert.equal(lane.id, "policy", slug);
          for (const node of lane.nodes) {
            assert.ok(node.label.trim() && !nodeIds.has(node.id), slug);
            nodeIds.add(node.id);
          }
        }
        assert.ok(flow.edges.length, slug);
        for (const edge of flow.edges) {
          assert.ok(nodeIds.has(edge.from) && nodeIds.has(edge.to), slug);
          assert.notEqual(edge.from, edge.to, slug);
        }
      }
    }
  }
});

test("core product cases distinguish product journey from source architecture", () => {
  for (const slug of ["yomirra", "lumina", "mawmaw-interior", "hadzkashop-pos", "portfolio"]) {
    const flows = getProjectFlows(slug, "en");
    assert.equal(flows.length, 2, slug);
    assert.ok(flows.some(flow => flow.kind === "journey" || flow.kind === "workflow"), slug);
    assert.ok(flows.some(flow => flow.kind === "system"), slug);
  }
});

test("unknown and excluded work entries have no generic flow fallback", () => {
  for (const slug of ["fixture-reader", "summai", "forma", "unknown", "constructor"]) {
    assert.deepEqual(getProjectFlows(slug, "en"), [], slug);
  }
});

test("orthogonal arrows stay in row gaps and route skipped lanes via outer gutter", () => {
  const lanes = [{ left: 12, right: 888, top: 0, bottom: 110 }, { left: 12, right: 888, top: 150, bottom: 260 }, { left: 12, right: 888, top: 300, bottom: 410 }];
  const first = { left: 30, right: 390, top: 25, bottom: 90, laneIndex: 0, nodeIndex: 0 };
  const next = { left: 430, right: 870, top: 25, bottom: 90, laneIndex: 0, nodeIndex: 1 };
  const below = { ...next, top: 175, bottom: 240, laneIndex: 1 };
  const skipped = { ...next, top: 325, bottom: 390, laneIndex: 2 };
  const edge = { from: "a", to: "b", label: "Data" };
  const row = projectFlowArrow(edge, first, next, lanes, 900);
  assert.match(row.d, /^M390\.0 57\.5 .*L426\.0 57\.5$/);
  const shifted = projectFlowArrow(edge, first, next, lanes, 900, { from: -10, to: 10 });
  assert.match(shifted.d, /^M390\.0 47\.5 .*L426\.0 67\.5$/);
  const cross = projectFlowArrow(edge, first, below, lanes, 900);
  assert.match(cross.d, /L210\.0 130\.0 L650\.0 130\.0/);
  const outer = projectFlowArrow(edge, first, skipped, lanes, 900);
  assert.match(outer.d, /L5\.0 120\.0 L5\.0 290\.0/);
  assert.match(outer.d, /L650\.0 321\.0$/);
});

test("Yomirra architecture exposes the cache miss, complete-result write and distinct local boundaries", () => {
  const flow = getProjectFlows("yomirra", "en").find(flow => flow.kind === "system");
  assert.ok(flow);
  assert.ok(flow.edges.some(e => e.from === "redis" && e.to === "adapters" && e.kind === "fallback"));
  assert.ok(flow.edges.some(e => e.from === "canonical" && e.to === "redis" && e.label === "Complete only"));
  assert.ok(flow.edges.some(e => e.from === "owner" && e.to === "firestore"));
  assert.ok(flow.edges.some(e => e.from === "pages" && e.to === "cache"));
  const localized = getProjectFlows("yomirra", "id").find(flow => flow.kind === "system");
  assert.ok(localized?.edges.some(e => e.from === "redis" && e.to === "canonical" && e.label === "Cache tersedia"));
});
test("Lumina membership RLS is the explicit fan-in and fan-out boundary", () => {
  const flow = getProjectFlows("lumina", "en").find(flow => flow.kind === "system");
  assert.ok(flow);
  assert.equal(flow.edges.filter(e => e.to === "membership").length, 4);
  assert.equal(flow.edges.filter(e => e.from === "membership").length, 4);
});
