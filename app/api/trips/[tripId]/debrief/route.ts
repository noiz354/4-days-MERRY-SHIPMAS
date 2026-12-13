// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { getOrCreateDebrief } from "@/lib/server/agent/debrief";
import { errors } from "@/lib/server/errors";

export const GET = apiRoute({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.tripId) throw errors.noToken();
    return json(await getOrCreateDebrief(ctx.tripId));
  },
});
