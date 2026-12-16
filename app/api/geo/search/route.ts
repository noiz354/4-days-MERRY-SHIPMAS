// SOURCE: written new — proxy to free Nominatim via server geo service.
import { apiRoute, json } from "@/lib/server/api-route";
import { GEO_ATTRIBUTION, searchPlacesLive } from "@/lib/server/services/geo-proxy";

export const GET = apiRoute({
  auth: "none",
  handler: async (ctx) => {
    const url = new URL(ctx.request.url);
    const q = url.searchParams.get("q") ?? "";
    const lang = url.searchParams.get("lang") === "en" ? "en" : "id";
    const results = await searchPlacesLive(q, lang);
    return json({ results, attribution: GEO_ATTRIBUTION });
  },
});
