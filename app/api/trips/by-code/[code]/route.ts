// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { getTripByCode } from "@/lib/server/services/trips";

export const GET = apiRoute({
  auth: "none",
  handler: async (ctx) => json(await getTripByCode(ctx.params.code ?? "")),
});
