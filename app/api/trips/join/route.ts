// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { joinTrip } from "@/lib/server/services/trips";

export const POST = apiRoute<{
  code?: string; memberId?: string; displayName?: string; role?: string; ageGroup?: string;
}>({
  auth: "none",
  handler: async (ctx) => json(await joinTrip(String(ctx.body.code ?? ""), ctx.body)),
});
