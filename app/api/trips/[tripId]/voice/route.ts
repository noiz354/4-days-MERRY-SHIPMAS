// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { runTripVoice } from "@/lib/server/agent/voice";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute<{ text?: string; audioBase64?: string; audioMimeType?: string; lang?: string }>({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await runTripVoice(ctx.body, ctx.auth, ctx.tripId));
  },
});
