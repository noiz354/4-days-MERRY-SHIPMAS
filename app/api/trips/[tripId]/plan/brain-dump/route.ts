// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { brainDump } from "@/lib/server/agent/planner";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute<{ text?: string }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await brainDump(ctx.tripId, String(ctx.body.text ?? ""), { id: ctx.auth.memberId, displayName: ctx.auth.displayName }), 201);
  },
});
