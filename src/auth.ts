import { ENV_VAR, PROVIDER_ID, SEED_MODEL_ID } from "./config.js";

/** Cheap local sanity check; never echoes the key. TransRouter keys look like `sk-td-...`. */
export function validateTransrouterKey(key: string): string | undefined {
  const k = key.trim();
  if (!k) return "TransRouter API key is empty.";
  if (/\s/.test(k)) return "TransRouter API key must not contain whitespace.";
  if (!k.startsWith("sk-")) return "That does not look like a TransRouter API key (expected a key starting with \"sk-\").";
  return undefined;
}

/** Options for createProviderApiKeyAuthMethod; defineSingleProviderPluginEntry builds the method. */
export const transrouterAuthOptions = {
  methodId: "api-key",
  label: "TransRouter API key",
  hint: "Create a key at https://model.transdisiplin.org",
  optionKey: "transrouterApiKey",
  flagName: "--transrouter-api-key",
  envVar: ENV_VAR,
  promptMessage: "Enter your TransRouter API key",
  defaultModel: `${PROVIDER_ID}/${SEED_MODEL_ID}`,
  validateApiKey: validateTransrouterKey,
  // After the key is saved, let the user pick any model from the (live-discovered) catalog
  // instead of silently activating the seed model.
  wizard: {
    modelSelection: { promptWhenAuthChoiceProvided: true },
  },
};
