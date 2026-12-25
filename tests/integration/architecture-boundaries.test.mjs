import test from "node:test";
import assert from "node:assert/strict";
import { auditRepository, auditSource } from "../../scripts/architecture-audit.mjs";

test("tracked source obeys feature and server-module boundaries", () => {
  const result = auditRepository();
  assert.ok(result.files > 50);
  assert.deepEqual(result.errors, []);
});
test("architecture guard rejects real violations, not comments or allowed barrel imports", () => {
  assert.equal(auditSource("src/features/search/components/search.tsx", 'import { Thing } from "@/features/contact"; // import "fake"').length, 0);
  assert.ok(auditSource("src/features/search/components/search.tsx", 'import { Thing } from "@/features/contact/components/contact-form"').length);
  assert.ok(auditSource("src/components/ui/button.tsx", 'import { Thing } from "@/features/contact"').length);
  assert.ok(auditSource("src/features/search/components/search.tsx", 'export { onClick } from "@/app/page"').length);
  assert.ok(auditSource("src/features/search/components/search.tsx", 'const load = () => import("@/features/contact/actions/submit-contact")').length);
  assert.ok(auditSource("src/server/modules/chat/chat.controller.ts", 'const result = supabase.from("items")').length);
  assert.ok(auditSource("src/server/modules/chat/chat.service.ts", 'function run(request: Request) {}').length);
  assert.ok(auditSource("src/features/search/components/search.tsx", 'const key = process.env.SECRET').length);
  assert.ok(auditSource("src/features/search/components/search.tsx", '"use client"; import { key } from "@/config/env.server"').length);
  assert.ok(auditSource("src/app/api/chat/route.ts", 'export function GET() {}').length);
});
