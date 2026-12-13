// SOURCE: adapted as-is from adopt/devyanshyadav-librenote-ai/src/lib/ai/chat-model.ts:1-35 (MIT)
// Changes: multi-provider order by AI_PROVIDER, empty-key dropped, modelResetInterval 45s.
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { createFallback } from "ai-fallback";
import { ApiError } from "@/lib/server/errors";

export function aiProviderMode(): string {
  return (process.env.AI_PROVIDER || "auto").toLowerCase();
}

export function hasGoogleKey(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

export function hasOpenRouterKey(): boolean {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

export function primaryProviderName(): string {
  const mode = aiProviderMode();
  if (mode === "openrouter" && hasOpenRouterKey()) return "openrouter";
  if (mode === "gemini" && hasGoogleKey()) return "gemini";
  if (hasGoogleKey()) return "gemini";
  if (hasOpenRouterKey()) return "openrouter";
  return "none";
}

function textModels() {
  const mode = aiProviderMode();
  const google = hasGoogleKey()
    ? createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY })
    : null;
  const openrouter = hasOpenRouterKey()
    ? createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY })
    : null;
  const geminiId = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const orId = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";
  const order: Array<ReturnType<typeof createFallback> | null> = [];
  const addGoogle = () => { if (google) order.push(google(geminiId) as never); };
  const addOr = () => { if (openrouter) order.push(openrouter(orId) as never); };
  if (mode === "openrouter") { addOr(); addGoogle(); }
  else if (mode === "gemini") { addGoogle(); addOr(); }
  else { addGoogle(); addOr(); }
  return order.filter(Boolean);
}

function visionModels() {
  const mode = aiProviderMode();
  const google = hasGoogleKey()
    ? createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY })
    : null;
  const openrouter = hasOpenRouterKey()
    ? createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY })
    : null;
  const geminiId = process.env.GEMINI_VISION_MODEL || process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const orId = process.env.OPENROUTER_VISION_MODEL || process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";
  const order: Array<ReturnType<typeof createFallback> | null> = [];
  const addGoogle = () => { if (google) order.push(google(geminiId) as never); };
  const addOr = () => { if (openrouter) order.push(openrouter(orId) as never); };
  if (mode === "openrouter") { addOr(); addGoogle(); }
  else { addGoogle(); addOr(); }
  return order.filter(Boolean);
}

let cachedText: ReturnType<typeof createFallback> | null = null;
let cachedVision: ReturnType<typeof createFallback> | null = null;

export function getTextModel() {
  if (cachedText) return cachedText;
  const models = textModels();
  if (!models[0]) throw new ApiError(503, "AI_NOT_CONFIGURED", "No AI provider key configured.");
  cachedText = createFallback({
    models: models as never,
    modelResetInterval: 45_000,
    onError: (error, modelId) => {
      console.warn(`[AI] Model ${modelId} failed, trying next. ${error instanceof Error ? error.message : String(error)}`);
    },
  });
  return cachedText;
}

export function getVisionModel() {
  if (cachedVision) return cachedVision;
  const models = visionModels();
  if (!models[0]) throw new ApiError(503, "AI_NOT_CONFIGURED", "No AI provider key configured.");
  cachedVision = createFallback({
    models: models as never,
    modelResetInterval: 45_000,
    onError: (error, modelId) => {
      console.warn(`[AI] Vision model ${modelId} failed, trying next. ${error instanceof Error ? error.message : String(error)}`);
    },
  });
  return cachedVision;
}

export function resetModelCacheForTests(): void {
  cachedText = null;
  cachedVision = null;
}
