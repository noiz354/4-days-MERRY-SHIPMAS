// SOURCE: written new — GET /api/agent/telemetry for live AI observability inside Demo Drawer.
import { apiRoute, json } from "@/lib/server/api-route";
import { hasGoogleKey, hasOpenRouterKey, primaryProviderName } from "@/lib/server/agent/model";
import { getAgentTelemetrySummary } from "@/lib/server/agent/telemetry";
import { checkLightRagHealth } from "@/lib/server/integrations/lightrag";
import { telegramConfigured } from "@/lib/server/integrations/telegram";
import { neuralTtsProviderName } from "@/lib/server/integrations/tts";

function activeModelIds(): { textModel: string; visionModel: string } {
  const provider = primaryProviderName();
  if (provider === "openrouter") {
    const text = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";
    const vision = process.env.OPENROUTER_VISION_MODEL || text;
    return { textModel: text, visionModel: vision };
  }
  if (provider === "gemini") {
    const text = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const vision = process.env.GEMINI_VISION_MODEL || text;
    return { textModel: text, visionModel: vision };
  }
  return { textModel: "none", visionModel: "none" };
}

export const GET = apiRoute({
  auth: "none",
  handler: async () => {
    const [lr] = await Promise.allSettled([checkLightRagHealth()]);
    const lightrag = lr.status === "fulfilled"
      ? lr.value
      : { reachable: false, keyAccepted: null };
    const summary = getAgentTelemetrySummary(12);
    const models = activeModelIds();
    return json({
      services: {
        aiProvider: primaryProviderName(),
        aiConfigured: hasGoogleKey() || hasOpenRouterKey(),
        textModel: models.textModel,
        visionModel: models.visionModel,
        lightrag,
        phoenix: Boolean(process.env.PHOENIX_COLLECTOR_ENDPOINT),
        telegram: telegramConfigured(),
        neuralTts: neuralTtsProviderName(),
      },
      stats: {
        totalRuns: summary.totalRuns,
        liveRuns: summary.liveRuns,
        fallbackRuns: summary.fallbackRuns,
        avgLatencyMs: summary.avgLatencyMs,
        totalTokens: summary.totalTokens,
      },
      recent: summary.recent,
    });
  },
});
