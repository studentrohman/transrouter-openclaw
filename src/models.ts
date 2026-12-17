import { BASE_URL, SEED_MODEL_ID } from "./config.js";

export interface SeedModel {
  id: string;
  name: string;
  reasoning: boolean;
  input: ("text" | "image")[];
  cost: { input: number; output: number; cacheRead: number; cacheWrite: number };
  contextWindow: number;
  maxTokens: number;
}

/** Conservative defaults for models whose metadata is unknown. Costs are 0: TransRouter bills in IDR, not USD. */
export function defaultModel(id: string, name = id): SeedModel {
  return {
    id,
    name,
    reasoning: false,
    input: ["text"],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: 128000,
    maxTokens: 8192,
  };
}

export const STATIC_MODELS: SeedModel[] = [defaultModel(SEED_MODEL_ID, "DeepSeek Flash")];

export function buildStaticProvider() {
  return { api: "openai-completions" as const, baseUrl: BASE_URL, models: [...STATIC_MODELS] };
}
