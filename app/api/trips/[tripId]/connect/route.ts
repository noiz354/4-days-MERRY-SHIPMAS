// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { updateConnect } from "@/lib/server/services/trips";

export const PATCH = apiRoute<{ telegram?: boolean; miband?: boolean }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => json(await updateConnect(ctx.tripId as string, ctx.body)),
});
