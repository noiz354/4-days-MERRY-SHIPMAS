/** Pure route geometry for `/map` and the debrief map (no browser APIs). */

export type LatLng = { lat: number; lng: number };
export type SvgPoint = { x: number; y: number };

const EARTH_RADIUS_KM = 6371;
/** Matches the mock's 154 km / 210 min route profile. */
export const AVERAGE_KMH = 45;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export function isLatLng(value: unknown): value is LatLng {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.lat === "number" &&
    typeof candidate.lng === "number" &&
    Math.abs(candidate.lat) <= 90 &&
    Math.abs(candidate.lng) <= 180
  );
}

/** Great-circle distance in kilometres (Haversine). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Whole kilometres along A → Stop(s) → C; 0 when there are fewer than two points. */
export function routeDistanceKm(points: readonly LatLng[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (previous && current) total += distanceKm(previous, current);
  }
  return Math.round(total);
}

export function estimateDurationMin(km: number): number {
  return km <= 0 ? 0 : Math.max(1, Math.round((km / AVERAGE_KMH) * 60));
}

/** Project lat/lng onto a padded SVG box; a single point sits at the centre. */
export function projectToSvg(
  points: readonly LatLng[],
  width = 320,
  height = 200,
  padding = 28,
): SvgPoint[] {
  if (points.length === 0) return [];
  const lats = points.map((point) => point.lat);
  const lngs = points.map((point) => point.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLat = maxLat - minLat || 1;
  const spanLng = maxLng - minLng || 1;
  return points.map((point) => ({
    x:
      points.length === 1
        ? width / 2
        : padding + ((point.lng - minLng) / spanLng) * (width - padding * 2),
    y:
      points.length === 1
        ? height / 2
        : height -
          padding -
          ((point.lat - minLat) / spanLat) * (height - padding * 2),
  }));
}

/** "2h 35m" / "2j 35m"; minutes under an hour render alone. */
export function formatDuration(minutes: number, lang: "en" | "id"): string {
  if (minutes <= 0) return "—";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}${lang === "id" ? "mnt" : "m"}`;
  const hourLabel = lang === "id" ? "j" : "h";
  return rest === 0
    ? `${hours}${hourLabel}`
    : `${hours}${hourLabel} ${rest}${lang === "id" ? "mnt" : "m"}`;
}
