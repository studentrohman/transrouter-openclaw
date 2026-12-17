import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { PROVIDER_ID, PROVIDER_LABEL } from "./src/config.js";
import { transrouterProvider } from "./src/provider.js";

export default definePluginEntry({
  id: PROVIDER_ID,
  name: PROVIDER_LABEL,
  description: "TransRouter model provider (OpenAI-compatible router)",
  register(api) {
    api.registerProvider(transrouterProvider);
  },
});
