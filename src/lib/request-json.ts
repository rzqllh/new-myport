export type JsonBody =
  | { kind: "ok"; value: unknown }
  | { kind: "invalid" }
  | { kind: "too-large" };

/** Bound actual streamed bytes, not just the caller-controlled Content-Length. */
export async function readBoundedJsonRequest(
  request: Request,
  maxBytes = 32_768,
): Promise<JsonBody> {
  const claimedLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(claimedLength) && claimedLength > maxBytes) {
    void request.body?.cancel().catch(() => undefined);
    return { kind: "too-large" };
  }
  if (!request.body || request.body.locked) return { kind: "invalid" };
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let total = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        void reader.cancel().catch(() => undefined);
        return { kind: "too-large" };
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return { kind: "ok", value: JSON.parse(text) };
  } catch {
    void reader.cancel().catch(() => undefined);
    return { kind: "invalid" };
  } finally {
    reader.releaseLock();
  }
}
