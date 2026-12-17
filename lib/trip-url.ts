/**
 * Trip-scoped URLs: the generated trip id rides in the query string
 * (?tripId=...) so the address bar itself says WHICH trip a screen is
 * editing — regardless of whether it came from the setup wizard,
 * the jury/demo session, or a join. Screens still resolve the trip
 * from the stored session token; tripId in the URL is for humans,
 * bookmarks and back/forward, never a second source of truth.
 * Import-free of "@/..." so node --test can load it directly.
 */

/** Route a finished setup/demo/join flow should land on for this trip. */
export function tripPlanUrl(tripId: string): string {
  return `/plan?tripId=${encodeURIComponent(tripId)}`;
}

/** Debrief URL for a trip — always carries tripId so the address bar names the trip. */
export function tripDebriefUrl(tripId: string): string {
  return `/debrief?tripId=${encodeURIComponent(tripId)}`;
}

/** Append ?tripId= to a trip-scoped route, preserving any existing params. */
export function withTripId(path: string, tripId: string | undefined | null): string {
  if (!tripId) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}tripId=${encodeURIComponent(tripId)}`;
}
