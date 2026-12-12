import {
  mergeItem,
  readItemEvent,
  readItemId,
  readPhaseEvent,
  readStopEvent,
} from "@/lib/trip-wire";
import type { Item, Stop, TripBundle } from "@/lib/types";

export type FamilyBundleState = {
  bundle: TripBundle;
  items: Item[];
  stops: Stop[];
};

type FamilyEvent = { event: string; data: unknown };

/**
 * Pure SSE reducer for `/family` (no React): applies item/stop/phase events
 * to the canonical bundle, `mergeItem` timestamp rule included. Returns the
 * next state, or the same reference when the event changes nothing.
 */
export function applyFamilyEvent(
  prev: FamilyBundleState,
  event: FamilyEvent,
): FamilyBundleState {
  switch (event.event) {
    case "item.updated": {
      const server = readItemEvent(event.data);
      if (server === null) return prev;
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.id === server.id ? mergeItem(server, item) : item,
        ),
      };
    }
    case "item.created": {
      const server = readItemEvent(event.data);
      if (server === null) return prev;
      return {
        ...prev,
        items: prev.items.some((item) => item.id === server.id)
          ? prev.items.map((item) => (item.id === server.id ? server : item))
          : [...prev.items, server],
      };
    }
    case "item.deleted": {
      const id = readItemId(event.data);
      if (id === null) return prev;
      return { ...prev, items: prev.items.filter((item) => item.id !== id) };
    }
    case "stop.created":
    case "stop.updated": {
      const stop = readStopEvent(event.data);
      if (stop === null) return prev;
      return {
        ...prev,
        stops: prev.stops.some((entry) => entry.id === stop.id)
          ? prev.stops.map((entry) => (entry.id === stop.id ? stop : entry))
          : [...prev.stops, stop],
      };
    }
    case "trip.phase": {
      const phase = readPhaseEvent(event.data);
      if (phase === null) return prev;
      return {
        ...prev,
        bundle: { ...prev.bundle, trip: { ...prev.bundle.trip, phase } },
      };
    }
    default:
      return prev;
  }
}
