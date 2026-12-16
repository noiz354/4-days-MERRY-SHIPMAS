"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import type { LatLng } from "@/lib/geo";
import { OfflineRouteSvg } from "./OfflineRouteSvg";
import type { MapStop, PinKey, RoutePoint } from "./useMapPicker";

const STOP_COLOR = "var(--info-weather)";
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function markerIcon(letter: string, color: string): L.DivIcon {
  return L.divIcon({
    className: "pb-map-pin",
    html: `<div style="display:flex;width:44px;height:44px;align-items:center;justify-content:center"><span style="display:flex;width:34px;height:34px;border-radius:9999px;background:${color};color:#fff;font:700 13px/1 Outfit,system-ui,sans-serif;align-items:center;justify-content:center;border:3px solid var(--surface-card);box-shadow:0 2px 6px rgba(24,24,27,.35)">${letter}</span></div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

const ORIGIN_ICON = markerIcon("A", "var(--action-done)");
const DESTINATION_ICON = markerIcon("C", "var(--accent-voice)");
const STOP_ICON = markerIcon("B", STOP_COLOR);

function FitBounds({ points }: { points: readonly LatLng[] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(
      points.map((point) => [point.lat, point.lng] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
  }, [map, points]);

  return null;
}

export type RouteMapCanvasProps = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: readonly MapStop[];
  interactive: boolean;
  onMovePin?: (key: PinKey, lat: number, lng: number) => void;
  /** Snapped real-road geometry from the geo proxy; straight lines when absent. */
  routeGeometry?: readonly LatLng[] | null;
};

/** Leaflet lives in this client-only chunk (dynamic import, `ssr: false`). */
export function RouteMapCanvas({
  origin,
  destination,
  stops,
  interactive,
  onMovePin,
  routeGeometry,
}: RouteMapCanvasProps) {
  const [tileErrors, setTileErrors] = useState(0);
  const coordsKey = [origin, ...stops, destination]
    .map((point) => `${point.lat},${point.lng}`)
    .join("|");
  // Re-fit only when a coordinate changes; typing a name must not move the map.
  const fitPoints = useMemo<LatLng[]>(
    () =>
      coordsKey.split("|").map((pair) => {
        const [lat, lng] = pair.split(",").map(Number);
        return { lat: lat ?? 0, lng: lng ?? 0 };
      }),
    [coordsKey],
  );

  if (tileErrors >= 2) {
    return (
      <OfflineRouteSvg origin={origin} destination={destination} stops={stops} />
    );
  }

  const drag = (key: PinKey) =>
    interactive
      ? {
          dragend: (event: L.LeafletEvent) => {
            const point = (event.target as L.Marker).getLatLng();
            onMovePin?.(key, point.lat, point.lng);
          },
        }
      : undefined;

  return (
    <MapContainer
      center={[origin.lat, origin.lng]}
      zoom={7}
      minZoom={4}
      maxZoom={18}
      zoomControl={false}
      keyboard={interactive}
      className="h-full w-full"
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url={TILE_URL}
        attribution={TILE_ATTRIBUTION}
        maxZoom={19}
        eventHandlers={{ tileerror: () => setTileErrors((count) => count + 1) }}
      />
      <FitBounds points={fitPoints} />
      {routeGeometry && routeGeometry.length > 1 ? (
        <Polyline
          positions={routeGeometry.map((point) => [point.lat, point.lng] as [number, number])}
          pathOptions={{ color: "#EA580C", weight: 5, opacity: 0.95 }}
        />
      ) : (
        <Polyline
          positions={fitPoints.map((point) => [point.lat, point.lng] as [number, number])}
          pathOptions={{ color: "#EA580C", weight: 5, opacity: 0.95 }}
        />
      )}
      <Marker
        position={origin}
        icon={ORIGIN_ICON}
        draggable={interactive}
        title={origin.name}
        eventHandlers={drag("origin")}
      />
      {stops.map((stop, index) => (
        <Marker
          key={index}
          position={stop}
          icon={STOP_ICON}
          draggable={interactive}
          title={stop.name}
          eventHandlers={drag(`stop:${index}`)}
        />
      ))}
      <Marker
        position={destination}
        icon={DESTINATION_ICON}
        draggable={interactive}
        title={destination.name}
        eventHandlers={drag("destination")}
      />
    </MapContainer>
  );
}
