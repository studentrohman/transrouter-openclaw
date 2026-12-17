import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import plugin from "../index.js";
import { validateTransrouterKey } from "../src/auth.js";
import { transrouterProvider as p } from "../src/provider.js";

const manifest = JSON.parse(readFileSync(new URL("../openclaw.plugin.json", import.meta.url), "utf8"));
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

describe("registration", () => {
  it("registers exactly one provider with id transrouter", () => {
    const seen: any[] = [];
    (plugin as any).register({ registerProvider: (x: any) => seen.push(x) });
    expect(seen).toHaveLength(1);
    expect(seen[0].id).toBe("transrouter");
    expect(seen[0].label).toBe("TransRouter");
  });
  it("manifest, package and provider agree", () => {
    expect(manifest.providers).toEqual(["transrouter"]);
    expect(pkg.openclaw.providers).toEqual(["transrouter"]);
    expect(manifest.setup.providers[0].envVars).toEqual(p.envVars);
    expect(manifest.modelCatalog.discovery.transrouter).toBe("refreshable");
    expect(p.catalog.liveModelDiscovery).toBe(true);
    expect(pkg.openclaw.compat.pluginApi).toBeTruthy();
  });
});

describe("auth", () => {
  it("rejects empty / whitespace / malformed keys without echoing them", () => {
    expect(validateTransrouterKey("")).toMatch(/empty/);
    expect(validateTransrouterKey("sk-td-a b")).toMatch(/whitespace/);
    const bad = "not-a-key-SECRET123";
    const msg = validateTransrouterKey(bad)!;
    expect(msg).toBeTruthy();
    expect(msg).not.toContain("SECRET123");
  });
  it("accepts sk- keys", () => expect(validateTransrouterKey("sk-td-abc123")).toBeUndefined());
  it("exposes an api-key method", () => {
    expect(p.auth[0].id).toBe("api-key");
  });
});

describe("catalog", () => {
  it("returns null without key (missing API key)", async () => {
    expect(await p.catalog.run({ resolveProviderApiKey: () => ({ apiKey: undefined }) })).toBeNull();
  });
  it("returns openai-completions provider on the TransRouter base URL", async () => {
    const r = await p.catalog.run({ resolveProviderApiKey: () => ({ apiKey: "sk-test" }) });
    expect(r.provider.api).toBe("openai-completions");
    expect(r.provider.baseUrl).toBe("https://model.transdisiplin.org/v1");
    expect(r.provider.models.map((m: any) => m.id)).toContain("deepseek-flash");
  });
  it("resolves arbitrary model ids dynamically", () => {
    const m = p.resolveDynamicModel({ modelId: "new-model-x" });
    expect(m).toMatchObject({ id: "new-model-x", provider: "transrouter", api: "openai-completions" });
  });
  it("does not hardcode credentials in sources", () => {
    for (const f of ["../index.ts", "../src/auth.ts", "../src/config.ts", "../src/provider.ts", "../src/models.ts"]) {
      expect(readFileSync(new URL(f, import.meta.url), "utf8")).not.toMatch(/sk-td-[A-Za-z0-9]{8,}/);
    }
  });
});
