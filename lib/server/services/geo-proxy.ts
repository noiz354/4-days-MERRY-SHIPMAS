// Proxy to the free public OSM services (Nominatim search + OSRM routing).
// One server-side door so the OSMF policies hold in one place:
// <= 1 req/s upstream, identifying User-Agent, short-lived cache,
// results cached and attribution returned with every payload.
import { serverFetch } from "@/lib/server/http";
import { errors } from "@/lib/server/errors";
import type { LatLng } from "@/lib/geo";

const NOMINATIM_BASE = process.env.NOMINATIM_URL ?? "https://nominatim.openstreetmap.org";
const OSRM_BASE = process.env.OSRM_URL ?? "https://router.project-osrm.org";
const USER_AGENT = "FamilyTravelCoPilot/0.1 (trippack-map; nominatim+osrm proxy)";
export const GEO_ATTRIBUTION = "© OpenStreetMap contributors";

// --- tiny rate limiter: serialize upstream calls, >=1s apart -----------------
let upstreamQueue: Promise<unknown> = Promise.resolve();
let lastUpstreamAt = 0;

async function paced<T>(fn: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const wait = Math.max(0, 1000 - (Date.now() - lastUpstreamAt));
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastUpstreamAt = Date.now();
    return fn();
  };
  const result = upstreamQueue.then(run, run);
  upstreamQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

// --- in-memory cache (per process, short TTL) ---------------------------------
type CacheEntry<V> = { at: number; value: V };
const searchCache = new Map<string, CacheEntry<PlaceHit[]>>();
const routeCache = new Map<string, CacheEntry<RouteLeg[]>>();
const SEARCH_TTL_MS = 10 * 60 * 1000;
const ROUTE_TTL_MS = 30 * 60 * 1000;

function readCache<V>(cache: Map<string, CacheEntry<V>>, key: string, ttl: number): V | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > ttl) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function writeCache<V>(cache: Map<string, CacheEntry<V>>, key: string, value: V): void {
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), value });
}

// --- types ---------------------------------------------------------------------
export type PlaceHit = LatLng & { name: string; displayName: string };
export type RouteLeg = { distanceKm: number; durationMin: number; geometry: LatLng[] };

type NominatimRow = { lat?: string; lon?: string; display_name?: string; name?: string };
type OsrmRoute = {
  distance?: number;
  duration?: number;
  geometry?: { coordinates?: Array<[number, number]> };
};
type OsrmResponse = { code?: string; routes?: OsrmRoute[] };

// --- search ----------------------------------------------------------------------
export async function searchPlacesLive(queryRaw: string, lang = "id"): Promise<PlaceHit[]> {
  const query = queryRaw.trim();
  if (query.length < 3) throw errors.validation("query minimal 3 karakter.");
  const key = `${lang}:${query.toLowerCase()}`;
  const cached = readCache(searchCache, key, SEARCH_TTL_MS);
  if (cached) return cached;

  const url = new URL("/search", NOMINATIM_BASE);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "id");
  url.searchParams.set("accept-language", lang === "en" ? "en" : "id");

  const rows = await paced(async (): Promise<NominatimRow[]> => {
    const response = await serverFetch(String(url), {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      timeoutMs: 8000,
    });
    if (!response.ok) throw errors.apiErrorUpstream(`Nominatim HTTP ${response.status}`);
    return (await response.json()) as NominatimRow[];
  }).catch(() => {
    throw errors.apiErrorUpstream("Nominatim tidak terjangkau.");
  });

  const hits: PlaceHit[] = [];
  for (const row of rows) {
    const lat = Number(row.lat);
    const lng = Number(row.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const displayName = (row.display_name ?? row.name ?? "").trim();
    if (!displayName) continue;
    hits.push({ name: displayName.split(",")[0]?.trim() || displayName, displayName, lat, lng });
  }
  writeCache(searchCache, key, hits);
  return hits;
}

// --- routing ---------------------------------------------------------------------
const coordKey = (points: readonly LatLng[]): string =>
  points.map((p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`).join(";");

export async function getRouteLegsLive(points: readonly LatLng[]): Promise<RouteLeg[]> {
  if (points.length < 2) return [];
  const key = coordKey(points);
  const cached = readCache(routeCache, key, ROUTE_TTL_MS);
  if (cached) return cached;

  // OSRM speaks lon,lat pairs separated by semicolons.
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(";");
  const url = `${OSRM_BASE}/route/v1/driving/${coords}?overview=full&geometries=geojson`;

  const routes = await paced(async (): Promise<OsrmRoute[]> => {
    const response = await serverFetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      timeoutMs: 12000,
    });
    if (!response.ok) throw errors.apiErrorUpstream(`OSRM HTTP ${response.status}`);
    const data = (await response.json()) as OsrmResponse;
    if (data.code !== "Ok" || !data.routes?.length) {
      throw errors.apiErrorUpstream(`OSRM ${data.code ?? "tanpa rute"}`);
    }
    return data.routes;
  }).catch(() => {
    throw errors.apiErrorUpstream("OSRM tidak terjangkau.");
  });

  // One OSRM call returns a single through-route; present it as one leg whose
  // geometry is the full snapped path (map draws it directly).
  const route = routes[0] as OsrmRoute;
  const geometry: LatLng[] = (route.geometry?.coordinates ?? []).map(([lng, lat]) => ({ lat, lng }));
  const legs: RouteLeg[] = [
    {
      distanceKm: Math.round((route.distance ?? 0) / 100) / 10,
      durationMin: Math.max(1, Math.round((route.duration ?? 0) / 60)),
      geometry,
    },
  ];
  writeCache(routeCache, key, legs);
  return legs;
}
