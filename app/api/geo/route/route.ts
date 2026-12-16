// SOURCE: written new — proxy to free OSRM routing via server geo service.
import { apiRoute, json } from "@/lib/server/api-route";
import { errors } from "@/lib/server/errors";
import { GEO_ATTRIBUTION, getRouteLegsLive } from "@/lib/server/services/geo-proxy";
import type { LatLng } from "@/lib/geo";

export const POST = apiRoute<{ points?: unknown }>({
  auth: "none",
  handler: async (ctx) => {
    const raw = ctx.body.points;
    if (!Array.isArray(raw) || raw.length < 2 || raw.length > 12) {
      throw errors.validation("points wajib 2–12 titik {lat,lng}.");
    }
    const points: LatLng[] = [];
    for (const row of raw as Array<Record<string, unknown>>) {
      const lat = Number(row.lat);
      const lng = Number(row.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        throw errors.validation("titik tidak valid (lat/lng di luar rentang).");
      }
      points.push({ lat, lng });
    }
    const legs = await getRouteLegsLive(points);
    return json({ legs, attribution: GEO_ATTRIBUTION });
  },
});
