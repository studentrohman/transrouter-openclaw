// Live tests: skipped unless TRANSROUTER_API_KEY is set. Never prints the key.
import { describe, expect, it } from "vitest";
const key = process.env.TRANSROUTER_API_KEY;
const B = "https://model.transdisiplin.org/v1";
const call = (path: string, body?: unknown, k: string | undefined = key) =>
  fetch(B + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(k ? { Authorization: `Bearer ${k}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });

describe.skipIf(!key)("live TransRouter API", () => {
  it("lists models with id and IDR pricing", async () => {
    const j: any = await (await call("/models")).json();
    expect(j.data.length).toBeGreaterThan(0);
    expect(j.data.map((m: any) => m.id)).toContain("deepseek-flash");
    expect(j.data[0].pricing_idr_per_1m_tokens).toBeDefined();
  });
  it("chat returns usage", async () => {
    const j: any = await (await call("/chat/completions", { model: "deepseek-flash", max_tokens: 100, messages: [{ role: "user", content: "hi" }] })).json();
    expect(j.usage.total_tokens).toBeGreaterThan(0);
  });
  it("streams SSE ending in [DONE]", async () => {
    const r = await call("/chat/completions", { model: "deepseek-flash", max_tokens: 100, stream: true, stream_options: { include_usage: true }, messages: [{ role: "user", content: "hi" }] });
    expect(r.headers.get("content-type")).toContain("text/event-stream");
    expect(await r.text()).toContain("data: [DONE]");
  });
  it("returns 404 model_not_found and 401 invalid_api_key", async () => {
    const a = await call("/chat/completions", { model: "nope-x", messages: [{ role: "user", content: "x" }] });
    expect(a.status).toBe(404);
    expect(((await a.json()) as any).error.code).toBe("model_not_found");
    expect((await call("/models", undefined, "sk-td-invalid")).status).toBe(401);
  });
});
