import test from "node:test";
import assert from "node:assert/strict";
import { chatRequestSchema } from "./chat.schema.ts";

test("chat schema preserves valid messages and rejects invalid role, blank text and oversized history", () => {
  const message = { role: "user", parts: [{text:" Howdy "}] };
  assert.equal(chatRequestSchema.parse({messages:[message]}).messages[0].parts[0].text,"Howdy");
  assert.equal(chatRequestSchema.safeParse({messages:[{...message,role:"system"}]}).success,false);
  assert.equal(chatRequestSchema.safeParse({messages:[{...message,parts:[{text:" "}]}]}).success,false);
  assert.equal(chatRequestSchema.safeParse({messages:Array(25).fill(message)}).success,false);
});
