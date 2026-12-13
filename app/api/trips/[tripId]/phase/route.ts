// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { advancePhase } from "@/lib/server/services/trips";
import { errors } from "@/lib/server/errors";

export const PATCH = apiRoute<{ to?: string }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await advancePhase(ctx.tripId, String(ctx.body.to ?? ""), { id: ctx.auth.memberId, displayName: ctx.auth.displayName }));
  },
});
