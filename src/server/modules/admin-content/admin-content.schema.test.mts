import test from "node:test";
import assert from "node:assert/strict";
import { requestSchema as previewSchema } from "./preview-token.schema.ts";
import { requestSchema as restoreSchema } from "./restore-revision.schema.ts";

test("preview and revision membership identifiers are validated", () => {
  const id="11111111-1111-4111-8111-111111111111";
  assert.equal(previewSchema.safeParse({resourceType:"work",resourceId:id,locale:"id"}).success,true);
  assert.equal(previewSchema.safeParse({resourceType:"contact",resourceId:id,locale:"id"}).success,false);
  assert.equal(previewSchema.safeParse({resourceType:"work",resourceId:"wrong",locale:"en"}).success,false);
  assert.equal(restoreSchema.safeParse({revisionId:id}).success,true);
  assert.equal(restoreSchema.safeParse({revisionId:"wrong"}).success,false);
});
