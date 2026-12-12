import { cacheTrip, readCachedTrip, type CachedTrip } from "@/lib/offline-queue";
import type { TripBundle } from "@/lib/types";
import { pctOf } from "@/lib/family-metrics";

/** Cache seam for `/family`: persist the full bundle so stops render offline. */
export function persistFamilyTrip(bundle: TripBundle): void {
  const cached: CachedTrip = {
    trip: bundle.trip,
    items: bundle.items,
    stops: bundle.stops,
    members: bundle.members,
    me: bundle.me,
    cachedAt: new Date().toISOString(),
  };
  cacheTrip(cached);
}

/**
 * Rebuild a ready bundle from the offline cache. Returns `null` only when
 * there is no usable cache (legacy caches without `me` keep their items but
 * cannot identify the current Member, so they are not rendered).
 */
export function readFamilyCache(tripId: string): TripBundle | null {
  const cached = readCachedTrip(tripId);
  if (cached === null || cached.me === undefined) return null;
  const packed = cached.items.filter((item) => item.status === "PACKED").length;
  return {
    trip: cached.trip,
    me: cached.me,
    members: cached.members ?? [],
    items: cached.items,
    stops: cached.stops ?? [],
    progress: {
      done: packed,
      total: cached.items.length,
      percent: pctOf(packed, cached.items.length),
    },
  };
}
