# openclaw-transrouter

An independently maintained [OpenClaw](https://github.com/openclaw/openclaw) provider plugin for **TransRouter**.

> Status: **0.1.0, pre-release.** Verified on OpenClaw 2026.12.14 with a live key: the plugin loads, discovers all models from `GET /v1/models` (27 at test time), and completes agent turns with streaming. Tool calling is verified against the API directly, not yet through an OpenClaw agent turn. Not yet published to ClawHub/npm.

## What is TransRouter?
TransRouter (https://model.transdisiplin.org) is an OpenAI-compatible LLM router with prepaid Rupiah billing. Base URL: `https://model.transdisiplin.org/v1`. Docs: https://model.transdisiplin.org/docs

## Features
- Registers provider `transrouter` using the official provider plugin SDK (no OpenClaw core changes).
- API-key onboarding (`--transrouter-api-key`, `TRANSROUTER_API_KEY`, or interactive prompt) using OpenClaw's credential storage and SecretRefs.
- Live model discovery from `GET /v1/models` (OpenClaw's shared discovery: Bearer auth, 5 s timeout, 60 s cache). New TransRouter models appear without a plugin release.
- Any model ID works: unknown IDs resolve with conservative defaults (128k context, 8k output, text only).
- Reuses OpenClaw's built-in `openai-completions` transport; no custom HTTP code.

## Requirements
OpenClaw `>=2026.12.14`, Node 22+, a TransRouter API key. Run `npm run build` first when installing from a source checkout (package installs need compiled `dist/`).

## Installation
```bash
openclaw plugins install openclaw-transrouter     # after it is published to ClawHub/npm
# or from source:
git clone https://github.com/studentrohman/transrouter-openclaw && cd transrouter-openclaw
npm install && openclaw plugins install .
```
(Check `openclaw plugins --help` for the exact install flags in your version.)

## API key configuration
```bash
export TRANSROUTER_API_KEY=sk-td-...
openclaw onboard --transrouter-api-key "$TRANSROUTER_API_KEY"
# or: openclaw models auth paste-api-key  (stored in OpenClaw's protected store)
```

## Model discovery and selection
Models are listed live from your account. Select one with the normal `provider/model` ref:
```bash
openclaw models list --provider transrouter
openclaw models set transrouter/deepseek-flash
```
If discovery fails (network/auth), the plugin falls back to a one-model seed (`deepseek-flash`); you can still type any model ID from `/v1/models`.

## Supported capabilities
| Capability | Status |
|---|---|
| Chat completions + SSE streaming | Verified live against the API (`deepseek-flash`); not yet through an OpenClaw Gateway turn |
| Tool calling | Verified live on `deepseek-flash` only; other models are not claimed |
| Reasoning effort | Documented (`reasoning_effort`); per-model levels are in `/v1/models` |
| Token usage / cost | `usage.cost_idr` returned by TransRouter; OpenClaw cost fields are set to 0 (IDR pricing is not mapped) |
| Embeddings | Not supported by TransRouter |

## Troubleshooting
- `401 invalid_api_key`: key missing, wrong, or revoked.
- `402 insufficient_balance` / `key_cap_exceeded`: top up or raise the key's cap.
- `404 model_not_found`: model not enabled for your key.
- `429 rate_limit_exceeded`: 20 req/min per key, 60 per IP; honor `Retry-After`.

## Security
Keys are never hardcoded or logged by this plugin; storage is delegated to OpenClaw. Do not commit `.env` files.

## Known limitations
- `GET /v1/models` returns only `id` and IDR pricing (no context window or capability fields), so those use defaults.
- Tool calling through an OpenClaw agent turn is not yet verified.
- Installing a local checkout currently logs a registry warning ("conflicting child rows"); the plugin still loads.
- Context window/pricing metadata comes from defaults unless OpenClaw's discovery can read it from `/v1/models`.

## Contributing
Issues and PRs welcome. Run `npm run typecheck && npm test` (set `TRANSROUTER_API_KEY` to include live tests) before submitting.

## License
MIT
