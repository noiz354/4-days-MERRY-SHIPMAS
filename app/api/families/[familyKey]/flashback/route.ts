// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { flashbackByFamilyKey } from "@/lib/server/agent/flashback";

export const GET = apiRoute({
  auth: "required",
  handler: async (ctx) => {
    const destination = new URL(ctx.request.url).searchParams.get("destination") ?? "";
    return json(await flashbackByFamilyKey(ctx.params.familyKey as string, destination));
  },
});
