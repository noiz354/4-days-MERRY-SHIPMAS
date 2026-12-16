"use client";

import dynamic from "next/dynamic";
import type { MapStop, PinKey, RoutePoint } from "./useMapPicker";

const RouteMapCanvas = dynamic(
  () => import("./RouteMapCanvas").then((mod) => mod.RouteMapCanvas),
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

export type InteractiveRouteMapProps = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: readonly MapStop[];
  interactive?: boolean;
  onMovePin?: (key: PinKey, lat: number, lng: number) => void;
  routeGeometry?: readonly { lat: number; lng: number }[] | null;
  className?: string;
};

/**
 * Reusable route map: editable on `/map`, read-only in the debrief.
 * Always client-only so Leaflet never runs during SSR.
 */
export function InteractiveRouteMap({
  origin,
  destination,
  stops,
  interactive = true,
  onMovePin,
  routeGeometry,
  className = "",
}: InteractiveRouteMapProps) {
  return (
    <div
      className={`h-full w-full overflow-hidden ${className}`}
      aria-label="Route map"
    >
      <RouteMapCanvas
        origin={origin}
        destination={destination}
        stops={stops}
        interactive={interactive}
        onMovePin={onMovePin}
        routeGeometry={routeGeometry}
      />
    </div>
  );
}
