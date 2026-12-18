# Changelog

## 0.1.2

- Control UI: TransRouter now appears in Settings → Models → Connect with a single "API key" field (`appGuidedSecret`), plus a hint pointing to model.transdisiplin.org. Verified in OpenClaw 2026.12.14: an invalid key is rejected with an error and the field stays masked.
- Setup wizard: after the key is saved, OpenClaw prompts to choose a model from the live catalog (`wizard.modelSelection.promptWhenAuthChoiceProvided`) instead of silently using the seed model. Covered by a registration test only; the interactive prompt itself was not exercised.
- Not verified: saving a valid key through the Control UI (no live key available in this run).

## 0.1.1
- Add plugin icon at `assets/icon.png` (256x256).

## 0.1.0 (unreleased)
- Release hardening: `openclaw.runtimeExtensions` points at `dist/index.js`; `peerDependencies.openclaw`, `engines`, and `install.minHostVersion` declared; GitHub Actions CI (Node 24/26 x OpenClaw min/latest); ClawHub validation passes.
- Initial TransRouter provider plugin: API-key auth, live model discovery via `GET /v1/models`, dynamic model resolution, `openai-completions` transport. Built on `defineSingleProviderPluginEntry`.
