// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { flashbackByFamilyName } from "@/lib/server/agent/flashback";
import { errors } from "@/lib/server/errors";

export const GET = apiRoute({
  auth: "none",
  handler: async (ctx) => {
    const url = new URL(ctx.request.url);
    const familyName = url.searchParams.get("familyName") ?? "";
    if (!familyName.trim()) throw errors.validation("familyName wajib diisi.");
    return json(await flashbackByFamilyName(familyName, url.searchParams.get("destination") ?? ""));
  },
});
