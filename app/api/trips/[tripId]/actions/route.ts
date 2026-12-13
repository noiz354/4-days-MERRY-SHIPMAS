// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { applyAction } from "@/lib/server/services/items";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute<{ itemId?: string; action?: string; clientActionId?: string }>({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await applyAction(ctx.tripId, ctx.body, { id: ctx.auth.memberId, displayName: ctx.auth.displayName }));
  },
});
