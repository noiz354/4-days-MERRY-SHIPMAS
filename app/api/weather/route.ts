// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { getWeather } from "@/lib/server/services/weather";

export const GET = apiRoute({
  auth: "none",
  handler: async (ctx) => {
    const url = new URL(ctx.request.url);
    const origin = url.searchParams.get("origin") ?? "";
    const destination = url.searchParams.get("destination") ?? "";
    return json(await getWeather(origin, destination));
  },
});
