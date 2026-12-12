"use client";

import dynamic from "next/dynamic";
import { OfflineRouteSvg } from "@/components/map/OfflineRouteSvg";
import type { MapStop } from "@/components/map/route-state";
import type { Place } from "@/lib/types";

const InteractiveRouteMap = dynamic(
  () =>
    import("@/components/map/InteractiveRouteMap").then(
      (mod) => mod.InteractiveRouteMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden
        className="h-full w-full animate-pulse rounded-[24px] bg-action-later"
      />
    ),
  },
);

type Props = {
  origin: Place;
  destination: Place;
  stops: readonly Place[];
  online: boolean;
  className?: string;
};

function valid(place: Place): boolean {
  return typeof place.lat === "number" && typeof place.lng === "number";
}

/**
 * Read-only Garmin route map (brief 15 §2 #3): 220px, `rounded-[24px]`,
 * `#EA580C` polyline from the shared canvas. Falls back to
 * `<OfflineRouteSvg />` offline or when coordinates are absent.
 */
export function DebriefRouteMap({ origin, destination, stops, online, className }: Props) {
  const hasCoords =
    valid(origin) &&
    valid(destination) &&
    stops.every((stop) => valid(stop));
  const mapStops: MapStop[] = stops.map((stop) => ({
    name: stop.name,
    lat: stop.lat,
    lng: stop.lng,
    plannedDurationMin: 20,
    stopType: "REST_AREA",
  }));
  const routeText = [origin.name, ...stops.map((s) => s.name), destination.name].join(" → ");

  if (!online || !hasCoords) {
    return (
      <div className={`h-[220px] w-full overflow-hidden rounded-[24px] ${className ?? ""}`}>
        <span className="sr-only">{routeText}</span>
        <OfflineRouteSvg
          origin={{ name: origin.name, lat: origin.lat, lng: origin.lng }}
          destination={{
            name: destination.name,
            lat: destination.lat,
            lng: destination.lng,
          }}
          stops={mapStops}
          online={online}
        />
      </div>
    );
  }

  return (
    <div
      className={`h-[220px] w-full overflow-hidden rounded-[24px] ${className ?? ""}`}
      role="img"
      aria-label={routeText}
    >
      <span className="sr-only">{routeText}</span>
      <InteractiveRouteMap
        origin={{ name: origin.name, lat: origin.lat, lng: origin.lng }}
        destination={{
          name: destination.name,
          lat: destination.lat,
          lng: destination.lng,
        }}
        stops={mapStops}
        interactive={false}
      />
    </div>
  );
}
