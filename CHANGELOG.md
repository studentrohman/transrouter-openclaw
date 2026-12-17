# Changelog

## 0.1.0 (unreleased)
- Release hardening: `openclaw.runtimeExtensions` points at `dist/index.js`; `peerDependencies.openclaw`, `engines`, and `install.minHostVersion` declared; GitHub Actions CI (Node 24/26 x OpenClaw min/latest); ClawHub validation passes.
- Initial TransRouter provider plugin: API-key auth, live model discovery via `GET /v1/models`, dynamic model resolution, `openai-completions` transport. Built on `defineSingleProviderPluginEntry`.
