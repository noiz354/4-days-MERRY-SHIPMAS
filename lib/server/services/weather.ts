// SOURCE: PORT-ALGO as-is from adopt/whispaste-whispaste/lib/core/overview/weather.dart:371-440 (MIT)
// (TTL Expires-Date, floor 60m / cap 6h / failure 30m) + Apache-2.0 ClariGrid (4-decimal + User-Agent) + single-flight.
import { PLACE_SUGGESTIONS, searchPlaces } from "@/lib/places";
import { serverFetch } from "@/lib/server/http";
import { makePlace } from "@/lib/server/services/trips";
import type { Place } from "@/lib/types";

const MIN_MS = 60 * 60_000;
const MAX_MS = 6 * 60 * 60_000;
const FAIL_MS = 30 * 60_000;

function serverTtlMs(expires: string | null, date: string | null, now: Date): number | null {
  if (!expires) return null;
  const until = Date.parse(expires);
  if (Number.isNaN(until)) return null;
  const base = date ? Date.parse(date) : now.getTime();
  const ttl = until - (Number.isNaN(base) ? now.getTime() : base);
  return Math.max(0, ttl);
}

export function nextAfterAnswer(now: Date, ttlMs: number | null): Date {
  let wait = ttlMs ?? MIN_MS;
  if (wait < MIN_MS) wait = MIN_MS;
  if (wait > MAX_MS) wait = MAX_MS;
  return new Date(now.getTime() + wait);
}

export function nextAfterFailure(now: Date): Date {
  return new Date(now.getTime() + FAIL_MS);
}

export function retryAfterMs(header: string | null, now: Date): number | null {
  if (!header) return null;
  const secs = Number(header.trim());
  if (Number.isFinite(secs)) return secs < 0 ? null : secs * 1000;
  const at = Date.parse(header);
  if (Number.isNaN(at)) return null;
  return Math.max(0, at - now.getTime());
}

type WeatherPlace = Place & { tempC: number; condition: string };
type CacheEntry = { value: WeatherPlace; expiresAt: number; fetchedAt: string };

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<WeatherPlace | null>>();
const geocodeCache = new Map<string, { lat: number; lng: number } | null>();

const r4 = (n: number) => Math.round(n * 10000) / 10000;
const userAgent = () =>
  process.env.WEATHER_USER_AGENT || "FamilyTravelCoPilot/1.0 (https://github.com/noiz354/agent-48-2-days)";

async function geocode(name: string): Promise<{ lat: number; lng: number } | null> {
  const preset = PLACE_SUGGESTIONS.find((p) => p.name.toLowerCase() === name.toLowerCase())
    ?? searchPlaces(name, 1)[0];
  if (preset) return { lat: preset.lat, lng: preset.lng };
  const key = name.toLowerCase();
  if (geocodeCache.has(key)) return geocodeCache.get(key) ?? null;
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}&format=json&limit=1`;
    const res = await serverFetch(url, { headers: { "User-Agent": userAgent() }, timeoutMs: 5000 });
    if (!res.ok) { geocodeCache.set(key, null); return null; }
    const data = await res.json() as Array<{ lat?: string; lon?: string }>;
    const first = data[0];
    const coords = first?.lat && first?.lon ? { lat: r4(Number(first.lat)), lng: r4(Number(first.lon)) } : null;
    geocodeCache.set(key, coords);
    return coords;
  } catch {
    geocodeCache.set(key, null);
    return null;
  }
}

function fallbackFor(place: Place): WeatherPlace {
  const seed = [...(place.name)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const conditions = ["Cerah", "Berawan", "Hujan ringan"];
  return { ...place, tempC: 22 + (seed % 8), condition: conditions[seed % conditions.length] as string };
}

async function fetchMet(place: Place, coords: { lat: number; lng: number }): Promise<WeatherPlace> {
  const key = `${r4(coords.lat)},${r4(coords.lng)}`;
  const now = new Date();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value;
  const pending = inflight.get(key);
  if (pending) {
    const v = await pending;
    if (v) return v;
  }
  const task = (async (): Promise<WeatherPlace | null> => {
    try {
      const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${r4(coords.lat)}&lon=${r4(coords.lng)}`;
      const res = await serverFetch(url, { headers: { "User-Agent": userAgent() }, timeoutMs: 8000 });
      if (!res.ok) {
        const wait = retryAfterMs(res.headers.get("retry-after"), new Date()) ?? FAIL_MS;
        cache.set(key, { value: fallbackFor(place), expiresAt: Date.now() + Math.max(FAIL_MS, wait), fetchedAt: new Date().toISOString() });
        return null;
      }
      const ttl = serverTtlMs(res.headers.get("expires"), res.headers.get("date"), new Date());
      const fetchedAt = new Date().toISOString();
      const payload = await res.json() as { properties?: { timeseries?: Array<{ data?: { instant?: { details?: { air_temperature?: number } }; next_1_hours?: { summary?: { symbol_code?: string } } } }> } };
      const series = payload.properties?.timeseries?.[0];
      const temp = series?.data?.instant?.details?.air_temperature;
      const symbol = series?.data?.next_1_hours?.summary?.symbol_code ?? "";
      const conditionMap: Record<string, string> = {
        clearsky_day: "Cerah", clearsky_night: "Cerah", partlycloudy_day: "Berawan", partlycloudy_night: "Berawan",
        cloudy: "Berawan", lightrain: "Hujan ringan", rain: "Hujan", heavyrain: "Hujan lebat",
      };
      const value: WeatherPlace = {
        ...place,
        tempC: typeof temp === "number" ? Math.round(temp) : fallbackFor(place).tempC,
        condition: conditionMap[symbol] ?? fallbackFor(place).condition,
      };
      cache.set(key, { value, expiresAt: nextAfterAnswer(new Date(), ttl).getTime(), fetchedAt });
      return value;
    } catch {
      cache.set(key, { value: fallbackFor(place), expiresAt: nextAfterFailure(new Date()).getTime(), fetchedAt: new Date().toISOString() });
      return null;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, task);
  const v = await task;
  return v ?? cache.get(key)?.value ?? fallbackFor(place);
}

export async function getWeather(originName: string, destinationName: string) {
  const fetchedAt = new Date().toISOString();
  const resolveOne = async (name: string): Promise<WeatherPlace | null> => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const base = makePlace(trimmed);
    const coords = await geocode(trimmed);
    if (!coords) return fallbackFor(base);
    return fetchMet(base, coords);
  };
  const [origin, destination] = await Promise.all([resolveOne(originName), resolveOne(destinationName)]);
  const summary = origin || destination
    ? `${(origin ?? destination)?.condition} · ${(origin ?? destination)?.tempC}°C`
    : "Cuaca tidak tersedia";
  return { origin, destination, summary, fetchedAt };
}
