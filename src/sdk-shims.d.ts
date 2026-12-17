// openclaw@2026.12.14 ships no .d.ts for this subpath; minimal local declaration.
declare module "openclaw/plugin-sdk/provider-entry" {
  export function defineSingleProviderPluginEntry(options: {
    id: string;
    name: string;
    description: string;
    provider: unknown;
    [key: string]: unknown;
  }): unknown;
}
