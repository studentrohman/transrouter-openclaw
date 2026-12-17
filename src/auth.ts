import { createProviderApiKeyAuthMethod } from "openclaw/plugin-sdk/provider-auth";
import { ENV_VAR, PROVIDER_ID, SEED_MODEL_ID } from "./config.js";

/** Cheap local sanity check; never echoes the key. TransRouter keys look like `sk-td-...`. */
export function validateTransrouterKey(key: string): string | undefined {
  const k = key.trim();
  if (!k) return "TransRouter API key is empty.";
  if (/\s/.test(k)) return "TransRouter API key must not contain whitespace.";
  if (!k.startsWith("sk-")) return "That does not look like a TransRouter API key (expected a key starting with \"sk-\").";
  return undefined;
}

export const transrouterAuth = () =>
  createProviderApiKeyAuthMethod({
    providerId: PROVIDER_ID,
    methodId: "api-key",
    label: "TransRouter API key",
    hint: "Create a key at https://model.transdisiplin.org",
    optionKey: "transrouterApiKey",
    flagName: "--transrouter-api-key",
    envVar: ENV_VAR,
    promptMessage: "Enter your TransRouter API key",
    defaultModel: `${PROVIDER_ID}/${SEED_MODEL_ID}`,
    validateApiKey: validateTransrouterKey,
  } as any);
