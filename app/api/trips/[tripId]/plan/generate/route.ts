// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { generatePlan } from "@/lib/server/agent/planner";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await generatePlan(ctx.tripId, { id: ctx.auth.memberId, displayName: ctx.auth.displayName }), 201);
  },
});
