// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { analyzeVision } from "@/lib/server/agent/vision";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute<{ context?: string; imageBase64?: string; sample?: boolean }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.tripId) throw errors.noToken();
    return json(await analyzeVision({ tripId: ctx.tripId, context: String(ctx.body.context ?? ""), imageBase64: ctx.body.imageBase64, sample: ctx.body.sample }));
  },
});
