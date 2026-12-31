# @aliou/pi-synthetic

## 0.33.0

### Minor Changes

- 2a73f46: - Set one `baseUrl` for chat, quotas, and web search, globally or per trusted project.
  - Migrate `proxyUrl` settings to `baseUrl` automatically.
  - Enable `proxyModelCatalog` to route model discovery through `baseUrl`.

## 0.32.5

### Patch Changes

- e131b26: Sync models for offline use (when not using `PI_OFFLINE=1`, models are synced live from the provider endpoint):

  - Removed `hf:deepseek-ai/DeepSeek-V4.1-Flash-1017` (replaced upstream by `hf:deepseek-ai/DeepSeek-V4.1-Flash-1214`, which was already in the catalog)

## 0.32.4

### Patch Changes

- a0bd179: Sync models for offline use (when not using `PI_OFFLINE=1`, models are synced live from the provider endpoint):

  - Added `hf:deepseek-ai/DeepSeek-V4.1-Flash-1214` (deepseek-ai/DeepSeek-V4.1-Flash-1214), a pinned 12/14 snapshot of DeepSeek-V4.1-Flash with vision and the same reasoning level map as the 10/17 snapshot

## 0.32.3

### Patch Changes

- dfe9a49: Sync models for offline use (when not using `PI_OFFLINE=1`, models are synced live from the provider endpoint):

  - Added `hf:Amazon-FMR/Ergo` (Amazon-FMR/Ergo) with a binary thinking level map (the model card specifies fixed reasoning effort; runtime checks confirm `none` still reasons), text-only input, and Synthetic API pricing ($1/M input, $3/M output, $0.03/M cache reads).

- 3e82823: Sync `syn:small:vision` with upstream: update pricing (input 0.08/M, output 0.4/M, cacheRead 0.02/M) and context window (1,024,000).

## 0.32.2

### Patch Changes

- dbd312c: Add `hf:thinkingmachines/Inkling-2-Mini` to the hardcoded model catalog (1M context, vision input, reasoning with low/medium/xhigh efforts).
- bceff53: - `/synthetic:fast` now works while a virtual model that routes to a Synthetic model is selected.
  - `/synthetic:fast` explains when a virtual model has not routed to a Synthetic model yet.
  - Quota updates from responses routed through a virtual model are now ingested.

## 0.32.1

### Patch Changes

- 1f1ee8b: `/synthetic:fast` now toggles off as well: running it while a fast model is selected switches back to the regular variant instead of only reporting that fast mode is active.

## 0.32.0

### Minor Changes

- 26f8c38: Add Synthetic fast mode.

  - `/synthetic:fast` switches the current session's model to its `fast:` variant, which the API resolves to the fast version; it only enables — running it while a fast model is already selected reports that fast mode is active, and returning to the regular model is a normal model switch (e.g. `/model`)
  - The `synthetic:fast:toggle` event gives other extensions the same switch; because fast mode is the selected model, it survives resume and fork with no extra state
  - The new **Provider > Fast Models** setting registers a `fast:` variant of every catalog model for direct selection in `/model` (applies after `/reload`)
  - Reported costs double across all token classes (input, output, cache reads, and cache writes), matching Synthetic's fast-mode billing
  - The usage status bar shows a `⚡` indicator while a fast model is selected

## 0.31.2

### Patch Changes

- b1c7633: Sync model catalog with Synthetic: `syn:large:vision` now routes to Kimi-K3.1-Pro with updated pricing ($2/$10 per 1M, $0.20 cache read) and its level map; remove `hf:moonshotai/Kimi-K3`, which is no longer served.
- 1bf7ede: Retry Synthetic HTTP 408 responses. Synthetic relays upstream inference backend timeouts as `408 status code (no body)`, which Pi's retry classifier did not treat as transient, so a model call failed outright. The provider extension now rewrites those error messages with a `timeout:` prefix, matching Pi's retryable error pattern like the existing `context_length_exceeded:` normalization.

## 0.31.1

### Patch Changes

- 7f7acb7: Add `hf:moonshotai/Kimi-K3.1-Pro` with text/image input, 524K context, 65K output tokens, and $2/M input, $10/M output, and $0.20/M cache-read pricing. Expose minimal through max reasoning levels and hide `off` because `reasoning_effort: "none"` does not disable reasoning.

## 0.31.0

### Minor Changes

- d4aedd5: Add the `/durable` entry point: `createSyntheticExtension(options?)` builds a standalone pi-durable `Extension` carrying the `synthetic_web_search` tool. It reads no settings — credentials resolve through the host's `Models` or the `apiKey` option, and the utility API proxy comes from the `proxyUrl`/`proxyRequiresAuth` options. Truncated results save through the host's execution environment when one exists.
- 1a49471: Add the `/provider` entry point: `createSyntheticProvider(options?)` builds a standalone pi-ai `Provider` without the pi coding agent. Models refresh through the host's models store; the baseline catalog always lists, and the catalog stays refreshable without credentials.

### Patch Changes

- 0f9118d: Ship `CHANGELOG.md` in the npm tarball so pi can show the changelog when the extension updates.
- 556760e: Use the `keyHint()` injected into the tool render context for the web-search expand hint instead of importing it from `@earendil-works/pi-coding-agent`. An import can resolve to the extension's own copy of the package, which does not see pi's keybindings, so the hint rendered without the key. Raises the pi-coding-agent peer range to `>=1.5.0`.
- f51aa6f: Apply project settings only after Pi trusts the project, keeping untrusted proxy URLs and config migrations inactive. Refresh runtime settings after trusted project config loads and keep the quotas command available for runtime toggles.

## 0.30.1

### Patch Changes

- 57d774b: Remove `hf:deepseek-ai/DeepSeek-V4.1-Flash` and `hf:nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-NVFP4` from the fallback catalog; Synthetic no longer serves them.
- f7a348a: Replay OpenAI reasoning like the model a Synthetic ID routes to. Category IDs that route to DeepSeek-V4.1-Flash-1017 (`syn:large:text`, `syn:small:vision`, `infinite:small:vision`) now replay thinking under `reasoning_content`, like the model itself. The routing is resolved when the model catalog refreshes.

## 0.30.0

### Minor Changes

- d38c88e: Support the plan-based weekly quota window. New Synthetic plans report
  `planWeeklyLimit` (percent-based weekly credits) instead of
  `weeklyTokenLimit`/`rollingFiveHourLimit`; the usage bar, quota warnings,
  history, and refill projections now render and track it. The
  `subscription` quota field is no longer read or stored.

### Patch Changes

- 228b246: Replay DeepSeek-V4.1-Flash and DeepSeek-V4.1-Flash-1017 OpenAI thinking under
  `reasoning_content` when it was streamed under `reasoning`, without changing
  saved session history. This preserves reasoning on tool-enabled requests;
  server-side preservation without tool declarations remains model-dependent.
  Other models and Anthropic requests are unchanged.

## 0.29.2

### Patch Changes

- 6a74f95: Sync the static model catalog with the Synthetic API: add `hf:deepseek-ai/DeepSeek-V4.1-Flash-1017`, a pinned 10/17 snapshot of DeepSeek-V4.1-Flash with vision support, 524K context, and DeepSeek-tier pricing ($0.6/M input, $1.2/M output, $0.03/M cache reads). Runtime-verified: `reasoning_effort: "none"` disables reasoning (exposed as the `off` level) and advertised efforts none/low/high/xhigh/max map by identity, identical to the floating model.

## 0.29.1

### Patch Changes

- 8b01365: Sync the static model catalog with the Synthetic API: add `infinite:small:vision` (vision-capable tier routing to DeepSeek-V4.1-Flash with 524K context and zero per-token pricing; reasoning efforts none/low/high/xhigh/max map by identity), and update `syn:small:vision` for its new DeepSeek-V4.1-Flash backend (context doubled to 524K, pricing moved to the DeepSeek tier, reasoning efforts remapped by identity).

## 0.29.0

### Minor Changes

- fd9d96c: Remove the built-in sub-bar integration from the package. It is now distributed as a standalone one-off pi extension installed with `pi install https://gist.github.com/aliou/7cce00c3be0c4c94e2bb305a215f5d93` (frozen, unmaintained). The `subBarIntegration` config option was removed; a config migration drops it and points remaining users at the gist.

### Patch Changes

- 9dc4a94: Hide the `low` thinking level on GLM-5.3-Flash. It degenerates into a repetition loop that burns the full token budget without producing a final answer (same defect as GLM-5.3's `low`). The model now exposes only `high` and `max`, matching GLM-5.3.

## 0.28.0

### Minor Changes

- 511e800: Adopt Pi 1.0.0.

  - Dev dependencies and peer floors for `@earendil-works/pi-ai`, `pi-coding-agent`, and `pi-tui` move from 0.84.0 to 1.0.0 / `>=1.0.0`; the supported host range is Pi 1.0.0+.
  - `synthetic_web_search` declares an `outputSchema` and returns `structuredContent` carrying full result bodies (capped at 1MB total, split evenly across results) so codemode scripts get machine-readable, complete results without extra file reads.
  - `synthetic_web_search` declares `readOnlyHint` + `openWorldHint` annotations so permission extensions treat it as a read-only, open-world tool instead of prompting for confirmation.
  - Synthetic models default `compat.supportsStrictMode: true` on the OpenAI-compatible surfaces (verified live against api.synthetic.new); per-model static overrides still win.
  - Type-level fixes for pi's updated types: the model catalog narrows to the chat arm of pi's `ProviderModelConfig` union, api handler signatures use the branded `TranscriptContext`, and result detail types are type aliases to satisfy pi-ai's `JsonValue` strictness.

### Patch Changes

- 364858c: Add GLM-5.3 to the model catalog. Reasoning streams as `reasoning_content` and replays without extra kwargs. The advertised `low` effort degenerates into a repetition loop and `none` does not disable reasoning, so only `high` and `max` thinking levels are exposed.

## 0.27.0

### Minor Changes

- d903145: Add Synthetic's Anthropic-compatible `/anthropic/v1/messages` surface as a second provider API. Pick it with `/synthetic:settings` under Provider > API (reload required). The Anthropic surface streams real thinking blocks, uses native `tool_use`/`tool_result`, and reports the full cache read/write token split; reasoning is binary there (on/off) and `GLM-5.3-Flash` cannot disable reasoning.

### Patch Changes

- f651dac: Sync the static model catalog with the Synthetic API: `syn:large:text` now routes to DeepSeek-V4.1-Flash — pricing updated to 0.6/1.2/0.03 per M (input/output/cache read) and reasoning efforts none/low/high/xhigh/max map by identity.

## 0.26.3

### Patch Changes

- 23fae71: Sync the static model catalog with the Synthetic API: remove `hf:zai-org/GLM-5.2` (no longer upstream), add `hf:deepseek-ai/DeepSeek-V4.1-Flash` (524K context, vision, reasoning efforts none/low/high/xhigh/max), and update `syn:large:text` for its new GLM-5.3-Flash backend (`off` disabled, low/high/max by identity).

## 0.26.2

### Patch Changes

- 641e6a7: Sync the static model catalog with the Synthetic API: add `hf:zai-org/GLM-5.3-Flash` (524K context, vision, reasoning efforts low/high/max), remove `hf:Qwen/Qwen3.6-27B` (no longer upstream), update `syn:large:text` pricing (0.15/0.5/0.04 per M) and add image input support.

## 0.26.1

### Patch Changes

- 9fe54b4: ### Qwen3.8-27B: expose xhigh thinking level

  Upstream metadata (`GET /v1/models`) declares `reasoning_parameters.efforts: ["low", "medium", "xhigh"]` for `hf:Qwen/Qwen3.8-27B`. Live probes confirm `xhigh` produces the deepest reasoning, `low` returns no reasoning content even on hard prompts, and `high`/`max` are accepted but not model-native. `thinkingLevelMap` now exposes off / medium / xhigh.

## 0.26.0

### Minor Changes

- 02d0e5d: Add Qwen3.8-27B to the Synthetic model fallback catalog.

## 0.25.1

### Patch Changes

- e676837: Keep Synthetic listed in `/model` without an API key. `check` returned `undefined` when no key existed, so pi's availability gate filtered the provider out even though `resolve` already falls back to an anonymous credential (the catalog endpoints are public, and aperture proxy mode authenticates gateway-side). `check` now returns that same anonymous credential.

## 0.25.0

### Minor Changes

- 2e34cf8: Register the Synthetic provider as a complete pi-ai `Provider` via `pi.registerProvider(provider)` instead of the name-plus-config form, with auth resolution that falls back to an anonymous credential when no key exists.

## 0.24.4

### Patch Changes

- d5bf42b: chore: bump `@aliou/pi-utils-settings` to `^0.19.1`

  Switch schema generation from `ts-json-schema-generator` to `pi-settings-schema`, add a committed `schema.json`, and wire `buildSchemaUrl` into the config loader so saved settings files include a `$schema` field. No config migrations required.

## 0.24.3

### Patch Changes

- b7dc528: Add Pi coding-agent 0.84 compatibility for the provider model refresh: catalog reads and persistence now go through a runtime shape-detection shim (`extensions/provider/refresh-store-compat.ts`) that uses the 0.84 `context.stored` snapshot and `context.publish({ persist })` transaction when available, and falls back to the legacy `context.store` read/write on older hosts. The 4-hour cache TTL, best-effort fallback on transient fetch/build errors, and abort propagation are unchanged. The `@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`, and `@earendil-works/pi-tui` peer ranges drop their <0.81.0 caps and now support both pre-0.84 and 0.84+ hosts.

## 0.24.2

### Patch Changes

- d54331b: Update Synthetic model pricing for syn:small:vision and hf:Qwen/Qwen3.6-27B.

## 0.24.1

### Patch Changes

- a1fc227: Remove MiniMax M3 from the fallback model catalog after its removal from the Synthetic API.

## 0.24.0

### Minor Changes

- 650b4c1: Apply Synthetic's 80% cache-read discount in the model catalog instead of the streamSimple wrapper. The wrapper is removed and Pi's built-in cost calculation now uses the discounted `cacheRead` rate directly.
- a6f10fa: Add Kimi-K3, drop Kimi-K2.7-Code, and store cache-read price as reported by the API.

  - Add `hf:moonshotai/Kimi-K3` (text+image, 524k context). Verified reasoning
    behavior via the Synthetic connector: backend accepts `none`/`low`/`high`/
    `max`, rejects `medium`; `low` emits no reasoning content. thinkingLevelMap
    exposes off/high/max.
  - Remove `hf:moonshotai/Kimi-K2.7-Code` (no longer in the Synthetic catalog).
  - Update `syn:large:vision` to its current backing model pricing/context
    (524k context, $3/$15) and the Kimi-K3 reasoning map.
  - Remove the automatic cache-read discount. The catalog and API-sourced
    models now store the `input_cache_reads` price as reported by the Synthetic
    API directly, with no 80% discount applied in code. `syn:large:text` and
    `hf:zai-org/GLM-5.2` cacheRead updated from 0.2 to 0.16 to match the API.
    Verified against live billing: cache-read calls are charged at the API's
    `input_cache_reads` rate (e.g. $0.45/M for Kimi-K3), cache writes are free.
  - Add a thinkingLevelMap to `hf:openai/gpt-oss-120b`. Probed all efforts:
    the backend accepts `none`/`minimal`/`low`/`medium`/`high`/`xhigh` and
    rejects `max` (400). The model reasons at every accepted effort including
    `none`, so reasoning cannot be disabled (`off` hidden). Exposes
    minimal/low/medium/high/xhigh; hides `max` to avoid a 400 on the top level.

### Patch Changes

- 496de92: Update GLM-5.2 pricing in the hardcoded fallback catalog to match the Synthetic API: input and cache-read drop from $1.40 to $1.00 per million tokens, output drops from $4.40 to $3.00 per million tokens.

## 0.23.1

### Patch Changes

- 09c258b: Bound web search excerpts with equal per-result limits and preserve full results in temp files.
- ae4d2e0: Use bounded refill-aware history for quota warnings and notify only on risk transitions.

## 0.23.0

### Minor Changes

- a86f124: Expose Pi's native `max` thinking level on `hf:zai-org/GLM-5.2` (and its `syn:large:text` alias). GLM-5.2 now maps `max -> "max"` (literal, accepted by Synthetic's OpenAI shim) instead of the previous `xhigh -> "medium"` fallthrough. `xhigh` is hidden; the two effective tiers remain off / high / max. Bump pi peer/dev deps to 0.80.7.

### Patch Changes

- 748e774: Apply subscription cache-read discount to Synthetic provider usage costs.
- c18b9a2: Hide Synthetic web search for accounts without a subscription.

## 0.22.0

### Minor Changes

- f74cc65: Synchronize Synthetic models from the provider API

  - Provider models are now fetched asynchronously from `https://api.synthetic.new/openai/v1/models` using Pi 0.80.8's `ProviderConfig.refreshModels` API.
  - Discovered models are persisted through `context.store` with a 4-hour TTL, so the catalog is available offline and refresh is cheap when the cache is fresh.
  - The hardcoded catalog is kept as an offline fallback and as the override source for model-specific compatibility settings (`thinkingLevelMap`, `compat`) that the API does not expose.
  - Removed the `proxiedModels` setting and alias resolution; Synthetic no longer distinguishes proxied models, and the API returns `syn:*` entries as concrete models.
  - Updated auth resolution to use `ModelRegistry.getApiKeyForProvider` for compatibility with Pi 0.80.8.

## 0.21.3

### Patch Changes

- 7fe8f53: Move extension entry points to the top-level `extensions/` directory and centralize non-provider Synthetic API calls in a shared client.
- 265b5d7: Update Pi compatibility to v0.80.6 and adjust tool/renderer signatures to match current Pi conventions.

## 0.21.2

### Patch Changes

- 9d29f21: Fix quota warnings over-firing. `high` and `critical` severity windows now respect the same 60-minute cooldown as `warning` (escalation still notifies immediately). Stop clearing alert state on `session_start` and `model_select` right before evaluating, which previously bypassed the cooldown on every switch. Only reset alert state on genuine identity transitions (`session_before_switch`, `session_shutdown`) or a real `quotaWarnings` config toggle.
- 4a603be: Account for tick refills in 5-hour window severity so quota warnings stop firing on imminent-tick threshold bounces and still surface genuine on-pace drain. Adds a refill-aware projection (ported from pi-harness's burn-vs-refill model) that derives the burn rate from recent snapshots, subtracts the refill rate, and projects usage forward over a 1-hour horizon. The tick cadence is deduced from the invariant "all ticks in the window fully refill the quota" (`interval = tickPercent * windowDuration`), so it is not hardcoded. The `QuotaStore` now keeps a bounded in-memory snapshot buffer to compute the projection; `assessWindow` accepts an optional projection used by the warning notifier. Windows with insufficient history fall back to the existing raw-threshold behavior.

## 0.21.1

### Patch Changes

- 9109d0a: Remove `hf:zai-org/GLM-5.1` and `hf:moonshotai/Kimi-K2.6` from the Synthetic provider. Both models are no longer exposed by the Synthetic API.

## 0.21.0

### Minor Changes

- b4f5b84: Update Synthetic model catalog with Kimi K2.7 Code and remove delisted models.

## 0.20.2

### Patch Changes

- a40f8fb: Update `hf:openai/gpt-oss-120b` to reflect current Synthetic API metadata: `provider` is now `synthetic` (Synthetic-hosted instead of proxied via fireworks) and `maxTokens` increased from 32768 to 65536.

## 0.20.1

### Patch Changes

- 4c12b48: Update `hf:MiniMaxAI/MiniMax-M3` context window from 524288 to 262144 to match the current Synthetic API metadata.

## 0.20.0

### Minor Changes

- d3a22a8: Add a configurable utility API proxy for quotas and web search, with optional auth gating.

## 0.19.1

### Patch Changes

- 6760cb8: Remove quota fetch on session start. Quotas are now only ingested from response headers on demand, avoiding an unnecessary authenticated API call when the session loads.

## 0.19.0

### Minor Changes

- 181230b: Add GLM-5.2 model and update `syn:large:text` alias

  - Add `hf:zai-org/GLM-5.2`:
    - contextWindow: 524288
    - maxTokens: 65536
    - cost: input $1.4, output $4.4 per 1M tokens (cacheRead $1.4)
    - input: text only
    - reasoning: two effective levels — `max` (default, highest) and `high` (lower), per the GLM-5.2 chat template. The Synthetic OpenAI shim rejects literal `max` (and `xhigh` errors), so `thinkingLevelMap` maps Pi's `high` -> `"high"` and `xhigh` -> `"medium"` (which falls through to `max`); `minimal`/`low`/`medium` are hidden.
  - Update `syn:large:text` alias target from `hf:zai-org/GLM-5.1` to `hf:zai-org/GLM-5.2`. Alias inherits the new two-level thinking map from its target.

## 0.18.4

### Patch Changes

- 66aa43e: Update Synthetic models: replace MiniMax-M2.5 with MiniMax-M3

  - Remove `hf:MiniMaxAI/MiniMax-M2.5` (no longer exposed by Synthetic API)
  - Add `hf:MiniMaxAI/MiniMax-M3` with updated specs:
    - contextWindow: 524288
    - maxTokens: 65536
    - cost: input $0.6, output $1.2 per 1M tokens
    - reasoning: binary on/off (cannot disable via `reasoning_effort` on Synthetic's OpenAI wrapper)
    - input: text + image (API-declared, runtime tests inconclusive due to Synthetic infra)

## 0.18.3

### Patch Changes

- 7a60efe: Offload large web search results to temp files instead of including truncated previews inline. Results exceeding 1000 lines or 25KB are saved to temp files and referenced with a brief pointer, reducing LLM context usage. Short results remain inline.
- bb0dd94: Remove Qwen3-Coder-480B-A35B-Instruct (gone from Synthetic API)

## 0.18.2

### Patch Changes

- 9620c30: Update Pi package metadata and docs for Pi 0.77.0 compatibility.
- e9fe27d: Use Pi 0.77 environment interpolation for the Synthetic provider API key fallback.
- f205650: Refresh Synthetic model metadata from the live API.

  Removed models no longer returned by Synthetic (`hf:zai-org/GLM-5`, `hf:deepseek-ai/DeepSeek-V3.2`), added `hf:Qwen/Qwen3.6-27B`, and updated `syn:small:vision` to point at the new Qwen target.

- b8b1383: Register the Synthetic web search tool with Pi's current defineTool helper.

## 0.18.1

### Patch Changes

- 409fa15: Refactor alias models as thin build-time references

  `syn:large:text`, `syn:small:text`, `syn:large:vision`, `syn:small:vision` were previously duplicated concrete entries with full specs (cost, contextWindow, compat, thinkingLevelMap). They are now thin `{ id, name, aliasFor }` entries that resolve from their target at build time in `buildSyntheticProviderModels`.

  - Aliases always resolve with `provider: "synthetic"`, so they remain visible when Proxied Models is disabled
  - `aliasFor` maps to the API's `hugging_face_id` field (prefixed with `hf:`)
  - Added discriminated union types (`SyntheticModelAliasConfig`, `ConcreteSyntheticModelConfig`) and `isAlias()` type guard
  - Startup validation: throws if an alias references a missing target
  - Updated skill, AGENTS.md, and README with alias handling docs

- 0a9b762: Set binary on/off thinkingLevelMap for all reasoning models

  Most Synthetic reasoning models (GLM, Kimi, Qwen3.5, Nemotron, DeepSeek-V3.2, MiniMax-M2.5) only support binary reasoning — either on or off — not multiple levels. Updated their `thinkingLevelMap` to expose only a single "medium" toggle in Pi's UI, matching the approach in pi-neuralwatt.

  - GLM-4.7, GLM-5, GLM-5.1, GLM-4.7-Flash, Kimi-K2.6, Qwen3.5-397B, Nemotron, DeepSeek-V3.2: `off: "none"`, only `medium` visible (reasoning_effort="none" confirmed to disable reasoning via API testing)
  - MiniMax-M2.5: `off: null` (reasoning cannot be disabled — `reasoning_effort: "none"` is ignored by the model), only `medium` visible
  - gpt-oss-120b: unchanged — true multi-level reasoning with distinct reasoning_content at low/medium/high
  - Added `supportsReasoningEffort: true` to compat for Qwen3.5-397B and DeepSeek-V3.2 (new thinkingLevelMap requires it)
  - Alias models (syn:large:text, syn:small:text, syn:large:vision, syn:small:vision) updated to match their target model

## 0.18.0

### Minor Changes

- 0fde0fa: Add syn:large:text, syn:small:text, syn:large:vision, syn:small:vision alias models

## 0.17.4

### Patch Changes

- 6c96fb3: Remove Synthetic models that are no longer exposed by the live models endpoint.

## 0.17.3

### Patch Changes

- 00169c1: Handle 400 errors and trigger compaction

## 0.17.2

### Patch Changes

- c1c440e: Refresh Synthetic model reasoning metadata from live model sources.

## 0.17.1

### Patch Changes

- 0404301: Normalize Synthetic context overflow errors so Pi's built-in compact-and-retry triggers.

  Some Synthetic backends return overflow errors that Pi does not detect natively (e.g. "The input (N tokens) is longer than the model's context length" or "Context limit exceeded"). A `message_end` handler now prefixes these with `context_length_exceeded:` so Pi recognizes them and auto-compacts.

- 553ac07: Add truncation and temp file persistence to `synthetic_web_search` tool

## 0.17.0

### Minor Changes

- ef66a62: Migrate Pi core package dependencies from `@mariozechner/*` to `@earendil-works/*` namespace.

  - `@mariozechner/pi-coding-agent` → `@earendil-works/pi-coding-agent` 0.74.0
  - `@mariozechner/pi-tui` → `@earendil-works/pi-tui` 0.74.0
  - `@aliou/pi-utils-settings` bumped to `^0.15.0`
  - `@aliou/pi-utils-ui` bumped to `^0.4.0`

## 0.16.0

### Minor Changes

- 62e6902: Use event-driven Synthetic quota updates without polling.

  Quota data is now extracted from the `x-synthetic-quotas` response header on Synthetic provider responses and stored centrally. Usage status and quota warnings read the latest quota snapshot through short-lived callbacks from fresh Pi lifecycle contexts, avoiding stale `ExtensionContext` crashes after reloads or session switches.

- 1176b1d: Avoid stale contexts in status update.

  Use events to retrieve quotas from the shared store.

## 0.15.0

### Minor Changes

- 85d9896: Add setting to control Synthetic-proxied models. New installs default to Synthetic-hosted models only, while existing configs keep proxied models enabled.

## 0.14.0

### Minor Changes

- 327f098: Update Pi peer dependencies to 0.72.0. Migrate `reasoningEffortMap` to `thinkingLevelMap` per Pi 0.72.0 API. Replace `session_switch` event with `session_start`. Swap `@sinclair/typebox` for `typebox`. Add Kimi K2.5 model. Set `reasoning: false` for Llama 3.3 70B.

## 0.13.5

### Patch Changes

- 0209f86: Refresh Synthetic model metadata for the Kimi model lineup.

## 0.13.4

### Patch Changes

- f303e49: Update Synthetic model reasoning metadata from live models.dev data.

## 0.13.3

### Patch Changes

- 4b7e962: Remove 3 models no longer available via Synthetic API

  - hf:MiniMaxAI/MiniMax-M2.1
  - hf:moonshotai/Kimi-K2-Instruct-0905
  - hf:moonshotai/Kimi-K2-Thinking

## 0.13.2

### Patch Changes

- b640931: Add missing promptSnippet and promptGuidelines to synthetic_web_search tool

## 0.13.1

### Patch Changes

- 9253b2d: Fix GLM-4.7 metadata: correct input modalities (text-only), input and cache-read costs (0.45 $/M), and upstream provider (synthetic). Add provider field to all models. Add provider check to model tests.
- 556357c: Refactor `SyntheticModelConfig` to extend `ProviderModelConfig` from pi-coding-agent, removing duplicate field declarations.

## 0.13.0

### Minor Changes

- 7e83e5f: feat(settings): make synthetic features configurable

  Add shared Synthetic feature settings with a `synthetic:settings`
  command and `pi config` support. Web search, usage status, quota
  warnings, quotas command, and subBar integration can now be enabled
  or disabled individually. Web search, usage status, quota warnings,
  and subBar polling react to settings changes live. The quotas command
  still requires restart to fully unload.

  Add an initial `v1-seed-defaults` migration that writes the current
  defaults to disk and bumps `configVersion` to 1. On first load, fresh
  installs seed the global config automatically. A one-time notice is
  shown on session start pointing users to `pi config` and the
  `/synthetic:settings` command.

- ed77440: feat(usage-status): footer status bar showing live quota usage

  Add usage-status extension that displays live quota percentages
  (weekly credits, rolling 5h, etc.) in the footer status bar when a
  Synthetic model is active. Colors follow the same severity
  assessment as quota-warnings for consistency. Auto-refreshes every
  60s and after each turn. Hides for non-Synthetic models.

## 0.12.0

### Minor Changes

- 015e984: Add quota-warnings extension: automatic notifications when approaching or exceeding Synthetic API quotas

  - Extract quota severity logic into shared `src/utils/quotas-severity.ts` (4-level RiskSeverity: none/warning/high/critical with usedFloor gating, showPace/paceScale support, limited flag handling)
  - Refactor quotas TUI display to use shared severity utils
  - New quota-warnings extension hooks into session_start and agent_end to check quotas and emit ctx.ui.notify() on severity transitions
  - Transition-only notifications: escalation always notifies, high/critical have no cooldown, warning has 60min cooldown
  - Notification messages use correct terminology (regen/tick/resets) and precise time formatting (2h13m)

### Patch Changes

- c1256cf: Fix GLM-4.7 model config: input text-only, reduced input/cacheRead cost

## 0.11.0

### Minor Changes

- abe28bd: Add `r` key binding to the quotas command to refetch and refresh quota data without closing the panel.

### Patch Changes

- 52ee513: Rework quotas command display: unified progress bar with single-char pace marker, updated labels (Credits / week, Requests / 5h, Search / hour), percent%/total stat format, and +amount in time subtitles. Drops legacy subscription fallback.

## 0.10.2

### Patch Changes

- 51b0373: Refactor `fetchQuotas` to return structured `QuotasResult` with `QuotasErrorKind`, add `AbortSignal` support with 15s timeout, and add animated loading spinner to the quotas TUI command.

## 0.10.1

### Patch Changes

- f96e325: Update GLM-4.7 pricing and modalities, add GLM-5.1

  - hf:zai-org/GLM-4.7: add image input support, fix input cost to $2.19/million
  - hf:zai-org/GLM-5.1: add new model ($1 input, $3 output)

## 0.10.0

### Minor Changes

- 9d40b3f: Add support for new Synthetic API quota format with weekly token credits and rolling 5-hour limits

  - Display weekly token quota with credits-based tracking ($X.XX/$Y.YY format)
  - Show rolling 5-hour request quota with tick-based regeneration
  - Use simple indicator bar for new quota types (marker instead of fill)
  - Display regeneration info: "+$X.XX in Xh" for credits, "+X in Xm" for requests
  - Maintain backward compatibility with legacy subscription format
  - Fix division-by-zero bugs and fragile currency parsing
  - Harden edge cases with safePercent() and parseCurrency() helpers

## 0.9.0

### Minor Changes

- a85b467: Switch to Pi AuthStorage for credential handling

  - Replace direct env var reads with AuthStorage wrapper
  - Remove preflight subscription gating - tools/commands always register
  - Credentials resolved at call time, not module load
  - Resolve key inside each poll tick for sub-integration
  - Clear error messages guide users to ~/.pi/agent/auth.json
  - Remove web-search/hooks.ts (no longer needed)

## 0.8.6

### Patch Changes

- a60d071: Update Synthetic model metadata for GLM-5 pricing.

## 0.8.5

### Patch Changes

- 64cf4ec: Redesign quotas command display to match pi-harness style

  - Single unified view showing all quotas at once
  - Progress bar with filled (█) and empty (░) characters
  - Usage display format: `5/335 (2%)` showing actual used/limit and percentage
  - Estimated usage percentage based on current pace (`est X%`)
  - Pace indicator (ahead/behind)
  - Actual datetime for reset time (e.g., "today 5:31 PM" or "Apr 3 12:32 PM")
  - Responsive layout for narrower terminals

- b1986fb: Enable per-feature extension toggling via pi config

  Split the monolithic extension into three independent entry points:

  - **Provider** - Synthetic model provider (always active when API key set)
  - **Web Search** - Zero-data-retention web search tool
  - **Quotas Command** - API usage quotas display command

  Users can now enable/disable features individually via `pi config` instead of all-or-nothing.

- a7aa27f: Change sub bar label from "Free" to "Tools" for free tool calls

## 0.8.4

### Patch Changes

- 6c5b9e4: add hf:zai-org/GLM-5 to synthetic model registry

## 0.8.3

### Patch Changes

- 82b82a7: sync GLM-4.7 and Kimi-K2.5 pricing with live Synthetic API to fix model validation CI

## 0.8.2

### Patch Changes

- 0c5dbd2: update Pi deps to 0.61.0, migrate keybinding hints, and refresh model pricing

## 0.8.1

### Patch Changes

- e2ff8ec: Fix dependency group for utils-ui

## 0.8.0

### Minor Changes

- 606e829: Redesign web search tool UI to match read_url pattern

  - Use ToolCallHeader and ToolFooter from @aliou/pi-utils-ui for consistent styling
  - Collapsed view shows result count with first result title and expand hint
  - Expanded view shows each result with title, URL, published date, and a 5-line blockquote snippet rendered as Markdown
  - Error handling uses throw instead of returning error details, matching the pi framework convention
  - Errors now display the actual error message instead of misleading "no results"
  - Footer shows result count only (no redundant "failed: no")

## 0.7.0

### Minor Changes

- 4547220: Add NVIDIA Nemotron-3-Super-120B-A12B-NVFP4 model

### Patch Changes

- 018f25d: Fix Qwen3.5-397B-A17B output pricing (3 -> 3.6 per million tokens)

## 0.6.3

### Patch Changes

- 7a02939: Clamp Pi reasoning levels for Synthetic reasoning-capable models so unsupported `minimal` maps to `low` and unsupported `xhigh` maps to `high`.

## 0.6.2

### Patch Changes

- 3570b3c: Use per-model compat overrides for Synthetic models and switch MiniMax M2.5 to `max_completion_tokens` to avoid request-shaping issues with `max_tokens`.

## 0.6.1

### Patch Changes

- 6c0148f: Sync hardcoded Synthetic model definitions with the live API.

  - Update pricing for `hf:meta-llama/Llama-3.3-70B-Instruct`
  - Remove `hf:deepseek-ai/DeepSeek-V3-0324` (no longer in API)
  - Add `hf:zai-org/GLM-4.7-Flash`

## 0.6.0

### Minor Changes

- 628616b: Update model configurations and add automated API validation tests

  - Fixed `GLM-4.7` maxTokens from 64000 to 65536
  - Fixed `MiniMax-M2.5` input modalities from ["text","image"] to ["text"]
  - Updated pricing for `MiniMax-M2.1`, `Kimi-K2.5`, and `Qwen3-Coder-480B-A35B`
  - Added `maxTokens` and `reasoning` field validation test
  - Added vitest for testing with `pnpm test` and `pnpm test:watch` scripts
  - Added test step to pre-commit hook

### Patch Changes

- 3f41a60: Add identification headers to API requests

  - Added `Referer: https://pi.dev` header
  - Added `X-Title: npm:@aliou/pi-synthetic` header

## 0.5.1

### Patch Changes

- 48fde38: Add MiniMax-M2.5 model, fix Qwen3.5 input modalities and reasoning

## 0.5.0

### Minor Changes

- 9faaa42: Add pi-sub integration via sub-core events
- eee2c68: Redesign quotas display with tabbed interface and pace tracking
- 562cbf7: Add Qwen3.5-397B-A17B model to the available models list

### Patch Changes

- b29fe7c: Return JSON in RPC mode instead of plain text

## 0.4.7

### Patch Changes

- 98d1a0f: Move `@mariozechner/pi-tui` to peer dependencies to avoid bundling the SDK alongside the extension. Fix `prepare` script to only run husky from a git repository.
- f1d24e8: Remove dead `!ctx.hasUI` branch from the `/synthetic:quotas` command handler. Commands are always invoked from the TUI.
- 8c54ec4: Remove debug notifications emitted during `session_start` and `before_agent_start` in the web search availability hook.

## 0.4.6

### Patch Changes

- 6180572: mark pi SDK peer deps as optional to prevent koffi OOM in Gondolin VMs
- fe8094f: register synthetic web search tool at init time and move availability checks to hooks

## 0.4.5

### Patch Changes

- 7489bc0: update model list: add nvidia/Kimi-K2.5-NVFP4, remove 6 discontinued models

## 0.4.4

### Patch Changes

- 86a3145: Fix quotas command showing duplicate notification in TUI mode
- f94cc6b: fix: register search tool at init time so it's available when pi collects tools

## 0.4.3

### Patch Changes

- 7dc1d80: Defer subscription check to session_start for non-blocking extension init.

## 0.4.2

### Patch Changes

- d9af905: Add demo video URL for the Pi package browser.

## 0.4.1

### Patch Changes

- aba3bb8: fix: use correct /v2/quotas endpoint for subscription access check

## 0.4.0

### Minor Changes

- 5cca252: Add `/synthetic:quotas` command to display API usage quotas

  A new slash command that shows your Synthetic API subscription quotas in a rich terminal UI:

  - Visual usage bar with color-coded severity (green/yellow/red based on usage)
  - Aligned columns showing limit, used, and remaining requests
  - ISO8601 renewal timestamp with relative time formatting (e.g., "in 5 hours")
  - Closes on any key press

  The command is only registered when `SYNTHETIC_API_KEY` environment variable is set.

- a8cacfb: Add Synthetic web search tool

  New tool `synthetic_web_search` allows agents to search the web using Synthetic's zero-data-retention API. Returns search results with titles, URLs, content snippets, and publication dates.

  **Note:** Search is a subscription-only feature. The tool will only be registered if the `SYNTHETIC_API_KEY` belongs to an active subscription (verified via the usage endpoint).

## 0.3.0

### Minor Changes

- 5f67daf: Switch from Anthropic to OpenAI API endpoints

  - Change API endpoint from `/anthropic` to `/openai/v1`
  - Update from `anthropic-messages` to `openai-completions` API
  - Add compatibility flags for proper role handling (`supportsDeveloperRole: false`)
  - Use standard `max_tokens` field instead of `max_completion_tokens`

## 0.2.0

### Minor Changes

- 58d21ca: Fix model configurations from Synthetic API

  - Update maxTokens for all Synthetic models using values from models.dev (synthetic provider)
  - Fix Kimi-K2-Instruct-0905 reasoning flag to false

## 0.1.0

### Minor Changes

- 4a32d18: Initial release with 19 open-source models

  - Add Synthetic provider with Anthropic-compatible API
  - Support for DeepSeek, Qwen, MiniMax, Kimi, Llama, GLM models
  - Vision and reasoning capabilities where available
  - Hardcoded model definitions with per-token pricing
