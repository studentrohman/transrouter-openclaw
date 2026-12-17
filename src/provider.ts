import { transrouterAuthOptions } from "./auth.js";
import { BASE_URL, ENV_VAR, PROVIDER_LABEL, PROVIDER_ID } from "./config.js";
import { buildStaticProvider, defaultModel } from "./models.js";

/** Provider options for defineSingleProviderPluginEntry (which wires shared live discovery). */
export const transrouterProvider: any = {
  label: PROVIDER_LABEL,
  docsPath: "/providers/transrouter",
  envVars: [ENV_VAR],
  auth: [transrouterAuthOptions],
  catalog: {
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
