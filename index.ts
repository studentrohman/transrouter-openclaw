import { defineSingleProviderPluginEntry } from "openclaw/plugin-sdk/provider-entry";
import { PROVIDER_ID, PROVIDER_LABEL } from "./src/config.js";
import { transrouterProvider } from "./src/provider.js";

export default defineSingleProviderPluginEntry({
  id: PROVIDER_ID,
  name: PROVIDER_LABEL,
  description: "TransRouter model provider (OpenAI-compatible router)",
  provider: transrouterProvider,
});
