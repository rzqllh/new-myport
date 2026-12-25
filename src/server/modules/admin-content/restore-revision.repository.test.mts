import test from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import { restoreContentRevision } from "./restore-revision.repository.ts";

const revision = {id: "rev", resource_type: "work_translation", resource_id: "old-work", locale: "en", snapshot: {title: "Previous", status: "published", slug: "must-not-restore"}};
function client(revisionResult: {data: unknown;error: unknown}, targetResult: {data: unknown;error: unknown}) {
  const calls: unknown[] = [];
  const result = { from(table:string) {
    calls.push(table);
    const chain={select(fields:string){calls.push(["select",fields]);return chain;},eq(field:string,value:unknown){calls.push(["eq",field,value]);return chain;},update(value:unknown){calls.push(["update",value]);return chain;},maybeSingle(){return Promise.resolve(table === "content_revisions" ? revisionResult : targetResult);}};
    return chain;
  }} as unknown as SupabaseClient;
  return {result,calls};
}

test("restore verifies a target row actually changed and retains editorial-only whitelist",async()=>{
  const missing=client({data:revision,error:null},{data:null,error:null});
  assert.deepEqual(await restoreContentRevision(missing.result,"rev"),{kind:"target-not-found"});
  assert.ok(missing.calls.some(call => JSON.stringify(call) === JSON.stringify(["update", {status:"published",title:"Previous"}])));
  const success=client({data:revision,error:null},{data:{work_id:"old-work"},error:null});
  assert.deepEqual(await restoreContentRevision(success.result,"rev"),{kind:"restored"});
});

test("restore distinguishes a missing revision from database failure and malformed snapshot",async()=>{
  assert.deepEqual(await restoreContentRevision(client({data:null,error:null},{data:null,error:null}).result,"rev"),{kind:"not-found"});
  assert.deepEqual(await restoreContentRevision(client({data:null,error:{message:"unavailable"}},{data:null,error:null}).result,"rev"),{kind:"failed"});
  assert.deepEqual(await restoreContentRevision(client({data:{...revision,snapshot:null},error:null},{data:null,error:null}).result,"rev"),{kind:"failed"});
});
