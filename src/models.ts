// Hardcoded model fallback, synced from https://api.synthetic.new/openai/v1/models
// maxTokens sourced from https://models.dev/api.json (synthetic provider).
//
// This list is used as the offline fallback and as the override catalog for
// model-specific compatibility settings (thinkingLevelMap, compat) that the
// Synthetic API does not expose. cacheRead stores the price reported by the
// API's input_cache_reads field directly.

import type { Model } from "@earendil-works/pi-ai";
import type { SyntheticApiModel } from "./client/types";

export type ReasoningReplayField = "reasoning_content";

type SyntheticModelConfig = Omit<
  Model<"openai-completions" | "anthropic-messages">,
  "api" | "provider" | "baseUrl"
>;

export type SyntheticModel = SyntheticModelConfig & {
  reasoningReplayField?: ReasoningReplayField;
};

export const SYNTHETIC_MODELS: SyntheticModel[] = [
  // API: syn:large:text → ctx=524288, out=65536
  // Routes to DeepSeek-V4.1-Flash-1017. The API advertises reasoning efforts
  // ["none", "low", "high", "xhigh", "max"]; map them by identity.
  {
    id: "syn:large:text",
    name: "syn:large:text",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: "low",
      medium: null,
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.6,
      output: 1.2,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: syn:small:text → ctx=196608, out=65536
  {
    id: "syn:small:text",
    name: "syn:small:text",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: null,
      medium: "medium",
      high: null,
      xhigh: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text"],
    cost: {
      input: 0.1,
      output: 0.5,
      cacheRead: 0.02,
      cacheWrite: 0,
    },
    contextWindow: 196608,
    maxTokens: 65536,
  },
  // API: syn:large:vision → ctx=524288, out=65536
  // Routes to Kimi-K3.1-Pro. Reasoning is always on ('none' still produces
  // reasoning content), so the off level is hidden.
  {
    id: "syn:large:vision",
    name: "syn:large:vision",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: "minimal",
      low: "low",
      medium: "medium",
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 2,
      output: 10,
      cacheRead: 0.2,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // syn:small:vision. The API advertises reasoning efforts
  // ["none", "low", "high", "xhigh", "max"]; map them by identity.
  {
    id: "syn:small:vision",
    name: "syn:small:vision",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: "low",
      medium: null,
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.08,
      output: 0.4,
      cacheRead: 0.02,
      cacheWrite: 0,
    },
    contextWindow: 1024000,
    maxTokens: 65536,
  },
  // API: infinite:small:vision → ctx=524288, out=65536
  // Routes to DeepSeek-V4.1-Flash-1017 with vision enabled; the API reports zero
  // per-token pricing for this tier. The API advertises reasoning efforts
  // ["none", "low", "high", "xhigh", "max"]; map them by identity.
  {
    id: "infinite:small:vision",
    name: "infinite:small:vision",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: "low",
      medium: null,
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0,
      output: 0,
      cacheRead: 0,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: hf:openai/gpt-oss-120b → ctx=131072, out=65536
  // OpenAI surface: the backend accepts reasoning_effort in
  // ['none','minimal','low','medium','high','xhigh'] and rejects 'max' (400)
  // and 'off' (not a schema value). The model reasons at every accepted
  // effort including 'none', so reasoning cannot be disabled on this surface
  // — hide 'off'. Expose minimal/low/medium/high/xhigh; hide 'max'.
  // (The Anthropic surface genuinely disables via thinking:{type:"disabled"};
  // see src/api/anthropic-messages.ts.)
  {
    id: "hf:openai/gpt-oss-120b",
    name: "openai/gpt-oss-120b",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: "minimal",
      low: "low",
      medium: "medium",
      high: "high",
      xhigh: "xhigh",
      max: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text"],
    cost: {
      input: 0.1,
      output: 0.1,
      cacheRead: 0.02,
      cacheWrite: 0,
    },
    contextWindow: 131072,
    maxTokens: 65536,
  },
  // API: hf:zai-org/GLM-5.3 → ctx=524288, out=65536
  // The API advertises reasoning efforts ["low", "high", "max"], but "low"
  // (and unadvertised "none"/"minimal") degenerates into a repetition loop
  // that burns the full token budget without a final answer; only
  // medium/high/xhigh/max behave. Expose high/max. "none" does not disable
  // reasoning, so off stays hidden. Thinking streams as reasoning_content and
  // replays rendered without chat_template_kwargs — no clear_thinking
  // workaround needed, unlike GLM-5.3-Flash.
  {
    id: "hf:zai-org/GLM-5.3",
    name: "zai-org/GLM-5.3",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: null,
      low: null,
      medium: null,
      high: "high",
      xhigh: null,
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text"],
    cost: {
      input: 1.4,
      output: 4.4,
      cacheRead: 0.26,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: hf:zai-org/GLM-5.3-Flash → ctx=524288, out=65536
  // The API advertises efforts ["low", "high", "max"], but "low" is
  // unreliable upstream: it either loops until the token cap or writes the
  // whole answer into reasoning_content with empty content. Only high/max
  // behave. "none" has the same answer-swallowing problem, so off stays
  // disabled.
  {
    id: "hf:zai-org/GLM-5.3-Flash",
    name: "zai-org/GLM-5.3-Flash",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: null,
      low: null,
      medium: null,
      high: "high",
      xhigh: null,
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.15,
      output: 0.5,
      cacheRead: 0.04,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: hf:zai-org/GLM-4.7-Flash → ctx=196608, out=65536
  {
    id: "hf:zai-org/GLM-4.7-Flash",
    name: "zai-org/GLM-4.7-Flash",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: null,
      medium: "medium",
      high: null,
      xhigh: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text"],
    cost: {
      input: 0.1,
      output: 0.5,
      cacheRead: 0.02,
      cacheWrite: 0,
    },
    contextWindow: 196608,
    maxTokens: 65536,
  },
  // API: hf:deepseek-ai/DeepSeek-V4.1-Flash-1017 → ctx=524288, out=65536
  // Pinned 10/17 snapshot of DeepSeek-V4.1-Flash ("none" disables reasoning,
  // vision works, high/max scale reasoning length). The API advertises
  // reasoning efforts ["none", "low", "high", "xhigh", "max"]; map them by
  // identity.
  {
    id: "hf:deepseek-ai/DeepSeek-V4.1-Flash-1017",
    name: "deepseek-ai/DeepSeek-V4.1-Flash-1017",
    reasoning: true,
    reasoningReplayField: "reasoning_content",
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: "low",
      medium: null,
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.6,
      output: 1.2,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: hf:deepseek-ai/DeepSeek-V4.1-Flash-1214 → ctx=524288, out=65536
  // Pinned 12/14 snapshot of DeepSeek-V4.1-Flash, same behavior as the 10/17
  // snapshot ("none" disables reasoning, vision works, high/max scale reasoning
  // length). The API advertises reasoning efforts
  // ["none", "low", "high", "xhigh", "max"]; map them by identity.
  {
    id: "hf:deepseek-ai/DeepSeek-V4.1-Flash-1214",
    name: "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    reasoning: true,
    reasoningReplayField: "reasoning_content",
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: "low",
      medium: null,
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.6,
      output: 1.2,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  {
    id: "hf:moonshotai/Kimi-K3.1-Pro",
    name: "moonshotai/Kimi-K3.1-Pro",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: "minimal",
      low: "low",
      medium: "medium",
      high: "high",
      xhigh: "xhigh",
      max: "max",
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 2,
      output: 10,
      cacheRead: 0.2,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
  // API: hf:Qwen/Qwen3.8-27B → ctx=262144, out=65536
  {
    id: "hf:Qwen/Qwen3.8-27B",
    name: "Qwen/Qwen3.8-27B",
    reasoning: true,
    thinkingLevelMap: {
      off: "none",
      minimal: null,
      low: null,
      medium: "medium",
      high: null,
      xhigh: "xhigh",
      max: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.45,
      output: 2.2,
      cacheRead: 0.09,
      cacheWrite: 0,
    },
    contextWindow: 262144,
    maxTokens: 65536,
  },
  // API: hf:thinkingmachines/Inkling-2-Mini → ctx=1024000, out=65536
  // The API advertises reasoning efforts ["low", "medium", "xhigh"]; map them
  // by identity and hide the rest. Runtime check: 'none' still reasons (the
  // model card confirms minimum effort does not disable reasoning), so off is
  // hidden. Thinking replays under the default 'reasoning' field.
  {
    id: "hf:thinkingmachines/Inkling-2-Mini",
    name: "thinkingmachines/Inkling-2-Mini",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: null,
      low: "low",
      medium: "medium",
      high: null,
      xhigh: "xhigh",
      max: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text", "image"],
    cost: {
      input: 0.08,
      output: 0.4,
      cacheRead: 0.02,
      cacheWrite: 0,
    },
    contextWindow: 1024000,
    maxTokens: 65536,
  },
  // API: hf:Amazon-FMR/Ergo → ctx=524288, out=65536
  // The model card confirms "fixed reasoning effort": the model always
  // reasons and effort levels barely change reasoning length (runtime check:
  // 'none' still reasons), so it is effectively binary — map medium and hide
  // everything else, including off. Thinking replays under the default
  // 'reasoning' field.
  {
    id: "hf:Amazon-FMR/Ergo",
    name: "Amazon-FMR/Ergo",
    reasoning: true,
    thinkingLevelMap: {
      off: null,
      minimal: null,
      low: null,
      medium: "medium",
      high: null,
      xhigh: null,
      max: null,
    },
    compat: {
      supportsReasoningEffort: true,
    },
    input: ["text"],
    cost: {
      input: 1,
      output: 3,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    contextWindow: 524288,
    maxTokens: 65536,
  },
];

export function isValidApiModel(model: unknown): model is SyntheticApiModel {
  if (!model || typeof model !== "object") return false;
  const m = model as Partial<SyntheticApiModel>;
  return (
    typeof m.id === "string" &&
    m.id.length > 0 &&
    typeof m.name === "string" &&
    Array.isArray(m.input_modalities) &&
    m.input_modalities.every((x) => typeof x === "string") &&
    Array.isArray(m.output_modalities) &&
    m.output_modalities.every((x) => typeof x === "string") &&
    typeof m.context_length === "number" &&
    Number.isFinite(m.context_length) &&
    typeof m.max_output_length === "number" &&
    Number.isFinite(m.max_output_length) &&
    m.pricing !== null &&
    typeof m.pricing === "object" &&
    typeof m.pricing.prompt === "string" &&
    typeof m.pricing.completion === "string" &&
    typeof m.pricing.input_cache_reads === "string" &&
    typeof m.pricing.input_cache_writes === "string"
  );
}

export function parseApiPrice(priceStr: string): number {
  const match = priceStr.match(/\$?(\d+\.?\d*)/);
  if (!match) return 0;
  const pricePerToken = Number.parseFloat(match[1]);
  return pricePerToken * 1_000_000;
}

function apiInputModalities(model: SyntheticApiModel): ("text" | "image")[] {
  const inputs = new Set<"text" | "image">();
  for (const modality of model.input_modalities) {
    if (modality === "text" || modality === "image") {
      inputs.add(modality);
    }
  }
  return inputs.size > 0 ? [...inputs] : ["text"];
}

function apiModelSupportsReasoning(model: SyntheticApiModel): boolean {
  return model.supported_features?.includes("reasoning") ?? false;
}

function apiModelToSyntheticModel(
  model: SyntheticApiModel,
  reasoningReplayField: ReasoningReplayField | undefined,
): SyntheticModel {
  return {
    id: model.id,
    name: model.name,
    reasoning: apiModelSupportsReasoning(model),
    reasoningReplayField,
    input: apiInputModalities(model),
    cost: {
      input: parseApiPrice(model.pricing.prompt),
      output: parseApiPrice(model.pricing.completion),
      cacheRead: parseApiPrice(model.pricing.input_cache_reads),
      cacheWrite: parseApiPrice(model.pricing.input_cache_writes),
    },
    contextWindow: model.context_length,
    maxTokens: model.max_output_length,
  };
}

function isValidSyntheticModel(model: unknown): model is SyntheticModel {
  if (!model || typeof model !== "object") return false;
  const m = model as Partial<SyntheticModel>;
  return (
    typeof m.id === "string" &&
    m.id.length > 0 &&
    typeof m.name === "string" &&
    typeof m.reasoning === "boolean" &&
    Array.isArray(m.input) &&
    m.input.every((x) => x === "text" || x === "image") &&
    m.input.length > 0 &&
    m.cost !== null &&
    typeof m.cost === "object" &&
    typeof m.cost.input === "number" &&
    Number.isFinite(m.cost.input) &&
    typeof m.cost.output === "number" &&
    Number.isFinite(m.cost.output) &&
    typeof m.contextWindow === "number" &&
    Number.isFinite(m.contextWindow) &&
    typeof m.maxTokens === "number" &&
    Number.isFinite(m.maxTokens)
  );
}

function applyDefaultCompat(model: SyntheticModel): SyntheticModel {
  return {
    ...model,
    compat: {
      supportsDeveloperRole: false,
      maxTokensField: "max_tokens" as const,
      ...(model.reasoning ? { supportsReasoningEffort: true } : {}),
      supportsStrictMode: true,
      ...model.compat,
    },
  };
}

function finalizeModel(model: SyntheticModel): SyntheticModel {
  return applyDefaultCompat(model);
}

function mergeWithStaticOverride(
  apiModel: SyntheticModel,
  override: SyntheticModel | undefined,
): SyntheticModel {
  if (!override) return apiModel;

  return {
    ...apiModel,
    reasoningReplayField:
      apiModel.reasoningReplayField ?? override.reasoningReplayField,
    thinkingLevelMap: override.thinkingLevelMap ?? apiModel.thinkingLevelMap,
    compat: {
      ...apiModel.compat,
      ...override.compat,
    },
  };
}

export function buildSyntheticProviderModels(): SyntheticModel[] {
  return SYNTHETIC_MODELS.map(finalizeModel);
}

function validateApiModels(apiModels: readonly unknown[]): SyntheticApiModel[] {
  return apiModels.map((model, index) => {
    if (isValidApiModel(model)) return model;
    const id =
      model && typeof model === "object" && "id" in model
        ? String((model as { id: unknown }).id)
        : String(index);
    throw new Error(`Synthetic API returned invalid model entry "${id}"`);
  });
}

function replayFieldsByRoutedModel(
  apiModels: readonly SyntheticApiModel[],
  overrides: ReadonlyMap<string, SyntheticModel>,
): Map<string, ReasoningReplayField> {
  const fields = new Map<string, ReasoningReplayField>();
  for (const model of apiModels) {
    const field = overrides.get(model.id)?.reasoningReplayField;
    if (field && model.hugging_face_id) {
      fields.set(model.hugging_face_id, field);
    }
  }
  return fields;
}

export function buildSyntheticProviderModelsFromApi(
  apiModels: readonly unknown[],
): SyntheticModel[] {
  const overrides = new Map(SYNTHETIC_MODELS.map((m) => [m.id, m]));
  const models = validateApiModels(apiModels);
  const replayFields = replayFieldsByRoutedModel(models, overrides);

  return models
    .map((model) =>
      mergeWithStaticOverride(
        apiModelToSyntheticModel(
          model,
          replayFields.get(model.hugging_face_id ?? ""),
        ),
        overrides.get(model.id),
      ),
    )
    .map(finalizeModel);
}

export function buildSyntheticProviderModelsFromStore(
  storedModels: readonly unknown[],
): SyntheticModel[] {
  const overrides = new Map(SYNTHETIC_MODELS.map((m) => [m.id, m]));

  return storedModels
    .map((model, index) => {
      if (!isValidSyntheticModel(model)) {
        const id =
          model && typeof model === "object" && "id" in model
            ? String((model as { id: unknown }).id)
            : String(index);
        throw new Error(`Synthetic model store contains invalid entry "${id}"`);
      }
      return mergeWithStaticOverride(model, overrides.get(model.id));
    })
    .map(finalizeModel);
}
