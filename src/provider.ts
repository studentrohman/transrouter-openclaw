import { transrouterAuth } from "./auth.js";
import { BASE_URL, ENV_VAR, PROVIDER_ID, PROVIDER_LABEL } from "./config.js";
import { buildStaticProvider, defaultModel } from "./models.js";

export const transrouterProvider: any = {
  id: PROVIDER_ID,
  label: PROVIDER_LABEL,
  docsPath: "/providers/transrouter",
  envVars: [ENV_VAR],
  auth: [transrouterAuth()],
  catalog: {
    order: "simple",
    run: async (ctx: any) => {
      const apiKey = ctx.resolveProviderApiKey(PROVIDER_ID).apiKey;
      if (!apiKey) return null;
      return { provider: { ...buildStaticProvider(), apiKey } };
    },
    buildProvider: buildStaticProvider,
    buildStaticProvider,
    liveModelDiscovery: true,
  },
  // TransRouter accepts any id returned by GET /v1/models, so unknown ids resolve with safe defaults.
  resolveDynamicModel: (ctx: any) => ({
    ...defaultModel(ctx.modelId),
    provider: PROVIDER_ID,
    api: "openai-completions",
    baseUrl: BASE_URL,
  }),
};
