import type { LatLng } from "@/lib/geo";
import { loadDraft } from "@/lib/setup-draft";
import type { SetupPlace, SetupStop } from "@/lib/setup-draft";

export type RoutePoint = LatLng & { name: string };
export type MapStop = RoutePoint & {
  plannedDurationMin: number;
  stopType: string;
};
export type PinKey = "origin" | "destination" | `stop:${number}`;

export const DEFAULT_ORIGIN: RoutePoint = {
  name: "Jakarta",
  lat: -6.2088,
  lng: 106.8456,
};
export const DEFAULT_DESTINATION: RoutePoint = {
  name: "Lembang",
  lat: -6.8118,
  lng: 107.6175,
};

function toPoint(place: SetupPlace | null): RoutePoint | null {
  if (!place || typeof place.lat !== "number" || typeof place.lng !== "number") {
    return null;
  }
  return { name: place.name, lat: place.lat, lng: place.lng };
}

function toStop(stop: SetupStop): MapStop | null {
  const point = toPoint(stop);
  if (!point) return null;
  return {
    ...point,
    plannedDurationMin: 20,
    stopType: stop.stopType ?? "REST_AREA",
  };
}

function safeReturn(raw: string | null): string {
  return raw && /^\/(?![/\\])/.test(raw) ? raw : "/setup/3";
}

export type InitialRoute = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: MapStop[];
  returnTo: string;
  tripId: string | null;
};

/** Client-only seed: query params + `pb.setup`, read after `useMounted`. */
export function readInitialRoute(): InitialRoute {
  if (typeof window === "undefined") {
    return {
      origin: DEFAULT_ORIGIN,
      destination: DEFAULT_DESTINATION,
      stops: [],
      returnTo: "/setup/3",
      tripId: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const draft = loadDraft();
  return {
    origin: toPoint(draft.origin) ?? DEFAULT_ORIGIN,
    destination: toPoint(draft.destination) ?? DEFAULT_DESTINATION,
    stops: draft.stops
      .map(toStop)
      .filter((stop): stop is MapStop => stop !== null),
    returnTo: safeReturn(params.get("return")),
    tripId: params.get("tripId"),
  };
}
