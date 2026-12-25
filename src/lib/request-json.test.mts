import test from "node:test";
import assert from "node:assert/strict";
import { readBoundedJsonRequest } from "./request-json.ts";

function streamedRequest(chunks: string[], headers: Record<string, string> = {}) {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    },
  });
  return new Request("https://example.test", { method: "POST", body: stream, headers, duplex: "half" } as RequestInit);
}

test("JSON ingress handles valid split UTF-8, malformed and empty bodies", async () => {
  assert.deepEqual(await readBoundedJsonRequest(streamedRequest(['{"x":"', 'é', '"}']), 32), { kind: "ok", value: { x: "é" } });
  assert.deepEqual(await readBoundedJsonRequest(streamedRequest(["{"]), 32), { kind: "invalid" });
  assert.deepEqual(await readBoundedJsonRequest(new Request("https://example.test", {method:"POST"}), 32), { kind: "invalid" });
});

test("JSON ingress bounds bytes even for chunked or falsely small content length", async () => {
  assert.deepEqual(await readBoundedJsonRequest(streamedRequest(['"', 'é'.repeat(20), '"']), 32), { kind: "too-large" });
  assert.deepEqual(await readBoundedJsonRequest(streamedRequest(['"', 'a'.repeat(40), '"'], {"Content-Length":"2"}), 32), { kind: "too-large" });
  assert.deepEqual(await readBoundedJsonRequest(streamedRequest(['"x"'], {"Content-Length":"33"}), 32), { kind: "too-large" });
});
