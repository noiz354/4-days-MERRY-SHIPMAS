// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { updateStop } from "@/lib/server/services/stops";
import { errors } from "@/lib/server/errors";

export const PATCH = apiRoute<{ status?: string; plannedDurationMin?: number }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await updateStop(ctx.tripId, ctx.params.stopId as string, ctx.body, { id: ctx.auth.memberId, displayName: ctx.auth.displayName }));
  },
});
