// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { getTripBundle } from "@/lib/server/services/trips";
import { errors } from "@/lib/server/errors";

export const GET = apiRoute({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    const bundle = await getTripBundle(ctx.tripId, ctx.auth.memberId, {
      id: ctx.auth.memberId,
      displayName: ctx.auth.displayName,
      role: ctx.auth.role,
      ageGroup: ctx.auth.ageGroup,
    });
    return json(bundle);
  },
});
