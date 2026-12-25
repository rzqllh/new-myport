import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema } from "./contact.schema.ts";

test("contact form accepts sane fields and rejects malformed or oversized inputs", () => {
  assert.equal(contactSchema.parse({name:" Ada ",email:"ada@example.com",message:" Hi "}).name,"Ada");
  assert.equal(contactSchema.safeParse({name:"Ada",email:"bad",message:"Hi"}).success,false);
  assert.equal(contactSchema.safeParse({name:"Ada",email:"ada@example.com",message:"x".repeat(5001)}).success,false);
});
