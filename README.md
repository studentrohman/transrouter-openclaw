# openclaw-transrouter

<img src="assets/icon.png" alt="TransRouter logo" width="96" align="right">

An independently maintained [OpenClaw](https://github.com/openclaw/openclaw) provider plugin for **TransRouter**, an OpenAI-compatible LLM router.

> **Status: pre-release. 0.1.2 is published on ClawHub (`@studentrohman/openclaw-transrouter`); npm (`openclaw-transrouter`) carries 0.1.1 until 0.1.2 is published there.** Everything listed under "Verified" below was exercised against OpenClaw 2026.12.14 with a real TransRouter key.

## What is TransRouter?
TransRouter (https://model.transdisiplin.org) routes requests to many models behind one OpenAI-compatible API with prepaid Rupiah billing. Base URL: `https://model.transdisiplin.org/v1`. Docs: https://model.transdisiplin.org/docs

## What this plugin does
- Registers the provider `transrouter` through OpenClaw's provider plugin SDK (`defineSingleProviderPluginEntry`); no OpenClaw core changes.
- API-key onboarding. OpenClaw stores the credential in its auth store; the plugin never writes or logs it.
- Live model discovery from `GET /v1/models`: new TransRouter models appear without a plugin release. A one-model seed (`deepseek-flash`) is used if discovery fails.
- Unknown model IDs resolve with conservative defaults (text only, 128k context, 8k output).
- Uses OpenClaw's built-in `openai-completions` transport; no custom HTTP code.

## Requirements
- OpenClaw `>=2026.12.14`
- Node.js `>=24.16.0 <25` or `>=26.1.0` (this is OpenClaw's own requirement; CI tests Node 24 and 26)
- A TransRouter API key (keys start with `sk-`)

## Installation

### From a source checkout (works today)
```bash
git clone https://github.com/studentrohman/transrouter-openclaw
cd transrouter-openclaw
npm ci && npm run build            # package installs need the compiled dist/
npm pack                           # creates openclaw-transrouter-0.1.2.tgz
openclaw plugins install ./openclaw-transrouter-0.1.2.tgz --accept-capabilities
openclaw plugins doctor
```
Installing a packed tarball is the recommended local route. `openclaw plugins install .` from the checkout also loads the plugin but prints a harmless "conflicting child rows" registry warning (see Troubleshooting).

### From ClawHub or npm
```bash
# ClawHub (the package is published under the owner scope)
openclaw plugins install clawhub:@studentrohman/openclaw-transrouter
# npm
openclaw plugins install npm:openclaw-transrouter
```
Both were verified in a clean, isolated OpenClaw 2026.12.14 state: the plugin installs, `openclaw plugins doctor` passes, and `assets/icon.png` is present. Add `--accept-capabilities` (and `--force` for the npm source) to skip the interactive trust/consent prompts.

The "Install in OpenClaw" button on the ClawHub page opens the OpenClaw desktop app (`openclaw://` link); without the desktop app, use the commands above.

The unscoped name `openclaw plugins install openclaw-transrouter` does **not** resolve on ClawHub ("Package not found"); use one of the forms above.

## Configure your API key
```bash
export TRANSROUTER_API_KEY=sk-...
openclaw onboard --non-interactive --accept-risk \
  --auth-choice transrouter-api-key --no-install-daemon --skip-channels
```
Or run `openclaw onboard` interactively and pick TransRouter (the interactive path has not been exercised in our tests). The key is stored in OpenClaw's auth store, not in `openclaw.json`; the config only records a `transrouter:default` profile with mode `api_key`.

Note: `openclaw onboard` does not accept a `--transrouter-api-key` flag in 2026.12.14; use the environment variable above.

## Select a model
```bash
openclaw models set transrouter/deepseek-flash
openclaw agent --local --agent main -m "Say hello"
```
Models are discovered by the Gateway from your account's `/v1/models` listing, so use any returned ID as `transrouter/<id>`.

## Verified (OpenClaw 2026.12.14, live key)
| Capability | Result |
|---|---|
| Install from packed tarball + `plugins doctor` | Pass |
| Provider registration, API-key onboarding | Pass (non-interactive) |
| Model discovery through the Gateway | 27 of 27 models listed |
| Agent turn with SSE streaming | Pass (`deepseek-flash`, `gpt-4o-mini`) |
| Tool calling in an agent turn | Pass: the agent's `read` tool was called and returned the correct file contents (`deepseek-flash` only) |
| Token usage and cost | Reported by OpenClaw (`provider-billed`) |
| Malformed key | Rejected locally; message does not echo the key |
| Wrong key | HTTP 401 `invalid_api_key`, classified as an auth failure, key not leaked |
| Unknown model | HTTP 404 `model_not_found` (direct API test) |

Not verified: HTTP 429 rate limiting, 402 balance errors, network-failure behavior, tool calling on models other than `deepseek-flash`, the interactive onboarding wizard.

## Model metadata (what is and is not mapped)
`GET /v1/models` returns only `id`, `owned_by`, `pricing_idr_per_1m_tokens`, and (for 9 of 27 models) `reasoning_effort.supported`. It does **not** return context window, max output tokens, or image support. Therefore:
- Context window (128k) and max output (8k) are conservative defaults, not API data.
- Input is text-only; image support is not claimed.
- Cost fields are 0: TransRouter prices in IDR, which OpenClaw's USD cost fields cannot represent. TransRouter's `usage.cost_idr` is still available in raw responses.
- The `reasoning` flag shown by OpenClaw comes from OpenClaw's own heuristics and can disagree with TransRouter's `reasoning_effort` (for example `deepseek-flash` is shown as non-reasoning although the API advertises effort levels). The plugin does not override it.

## Troubleshooting
- `401 invalid_api_key`: key missing, wrong, or revoked. OpenClaw shows "Couldn't sign in to the AI service".
- `402 insufficient_balance` / `key_cap_exceeded`: top up or raise the key's spend cap.
- `404 model_not_found`: the model is not enabled for your key; list available models with the Gateway.
- `429 rate_limit_exceeded`: TransRouter allows 20 requests/minute per key and 60 per IP; honor `Retry-After`.
- `package install requires compiled runtime output`: run `npm run build` before installing from a checkout.
- Only one model listed: discovery is performed by the Gateway. In our tests the full list came from a running Gateway (`openclaw gateway call models.list`); `openclaw models list` without a running Gateway showed only the seed model.
- `Plugin "transrouter" package owner ... has conflicting child rows`: appears only when installing a directory (`plugins install .`) in a dev checkout. A clean tarball install does not show it, and `plugins doctor` passes in both cases.

## Security
- The plugin never hardcodes, writes, or logs API keys; storage is delegated to OpenClaw.
- OpenClaw itself keeps the key in its local auth store (`state/openclaw.sqlite`); protect that directory.
- Do not commit `.env` files. CI runs without any TransRouter credentials; live tests only run when `TRANSROUTER_API_KEY` is set.

## Known limitations
- Pre-release (0.x); the API of the plugin may change.
- Metadata limits described above.
- `src/sdk-shims.d.ts` declares the `openclaw/plugin-sdk/provider-entry` module because that subpath ships without types in 2026.12.14.

## Development
```bash
npm ci
npm run typecheck && npm run build && npm test
TRANSROUTER_API_KEY=sk-... npm test        # also runs the live API tests
npx clawhub package validate .             # ClawHub plugin validation
```

## Contributing
Issues and pull requests are welcome. Please run the commands above before submitting.

## License
MIT
