import test from "node:test";
import assert from "node:assert/strict";
import { parseSupabaseEnv } from "./env.ts";

test("required Supabase environment accepts valid deployment input", () => {
  assert.deepEqual(parseSupabaseEnv({url:"https://example.supabase.co",key:"test-key"}), {url:"https://example.supabase.co",key:"test-key"});
});
test("missing or malformed Supabase settings fail before client creation", () => {
  for (const value of [{},{url:"not-a-url",key:"x"},{url:"ftp://example.com",key:"x"},{url:"https://example.com",key:""}]) {
    assert.throws(() => parseSupabaseEnv(value));
  }
});
