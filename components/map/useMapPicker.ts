"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { estimateDurationMin, routeDistanceKm } from "@/lib/geo";
import type { LatLng } from "@/lib/geo";
import { useLang } from "@/lib/i18n";
import type { PlaceSuggestion } from "@/lib/places";
import { useMounted } from "@/lib/use-mounted";
import { useOnlineStatus } from "@/lib/use-online-status";
import { readInitialRoute } from "./route-state";
import type { MapStop, PinKey, RoutePoint } from "./route-state";
import { useLiveRoute } from "./useLiveRoute";
import { useRouteConfirm } from "./useRouteConfirm";
import { useRouteWeather } from "./useRouteWeather";
import type { WeatherState } from "./useRouteWeather";

export type { MapStop, PinKey, RoutePoint } from "./route-state";
export type { WeatherState } from "./useRouteWeather";

export type MapPickerController = {
  mounted: boolean;
  online: boolean;
  origin: RoutePoint;
  destination: RoutePoint;
  stops: MapStop[];
  distanceKm: number;
  durationMin: number;
  /** Snapped real-road geometry when the geo proxy answered; null = straight lines. */
  routeGeometry: readonly LatLng[] | null;
  routeLive: boolean;
  weather: WeatherState;
  confirming: boolean;
  returnTo: string;
  tripId: string | null;
  setPlace: (id: "origin" | "destination", patch: Partial<RoutePoint>) => void;
  setStop: (index: number, patch: Partial<MapStop>) => void;
  movePin: (key: PinKey, lat: number, lng: number) => void;
  addStop: () => void;
  removeStop: (index: number) => void;
  applySearch: (place: PlaceSuggestion) => void;
  useMyLocation: () => void;
  confirm: () => Promise<void>;
};

export function useMapPicker(): MapPickerController {
  const mounted = useMounted();
  const online = useOnlineStatus();
  const { t } = useLang();
  const [initial] = useState(readInitialRoute);
  const [origin, setOrigin] = useState<RoutePoint>(initial.origin);
  const [destination, setDestination] = useState<RoutePoint>(initial.destination);
  const [stops, setStops] = useState<MapStop[]>(initial.stops);
  const weather = useRouteWeather({
    mounted,
    online,
    originName: origin.name,
    destinationName: destination.name,
  });

  const points = useMemo<LatLng[]>(
    () => [origin, ...stops, destination],
    [origin, stops, destination],
  );
  const straightKm = useMemo(() => routeDistanceKm(points), [points]);
  const liveRoute = useLiveRoute(points, online && mounted);
  const liveLeg = liveRoute.status === "ready" ? liveRoute.legs[0] : undefined;
  const distanceKm = liveLeg ? liveLeg.distanceKm : straightKm;
  const routeGeometry = liveLeg ? liveLeg.geometry : null;

  const setPlace = useCallback(
    (id: "origin" | "destination", patch: Partial<RoutePoint>) => {
      const update = (previous: RoutePoint): RoutePoint => ({
        ...previous,
        ...patch,
      });
      if (id === "origin") setOrigin(update);
      else setDestination(update);
    },
    [],
  );

  const setStop = useCallback((index: number, patch: Partial<MapStop>) => {
    setStops((previous) =>
      previous.map((stop, position) =>
        position === index ? { ...stop, ...patch } : stop,
      ),
    );
  }, []);

  const movePin = useCallback(
    (key: PinKey, lat: number, lng: number) => {
      if (key === "origin" || key === "destination") {
        setPlace(key, { lat, lng });
        return;
      }
      setStop(Number(key.slice("stop:".length)), { lat, lng });
    },
    [setPlace, setStop],
  );

  const addStop = useCallback(() => {
    setStops((previous) => [
      ...previous,
      {
        name: "",
        lat: (origin.lat + destination.lat) / 2,
        lng: (origin.lng + destination.lng) / 2,
        plannedDurationMin: 20,
        stopType: "REST_AREA",
      },
    ]);
  }, [origin, destination]);

  const removeStop = useCallback((index: number) => {
    setStops((previous) => previous.filter((_, position) => position !== index));
  }, []);

  const applySearch = useCallback((place: PlaceSuggestion) => {
    setDestination({ ...place });
  }, []);

  const useMyLocation = useCallback(() => {
    if (typeof navigator.geolocation?.getCurrentPosition !== "function") {
      toast.error(t("mapGpsUnsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin({
          name: t("mapUseLocation"),
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => toast.error(t("mapGpsDenied")),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 },
    );
  }, [t]);

  const { confirm, confirming } = useRouteConfirm({
    origin,
    destination,
    stops,
    distanceKm,
    online,
    tripId: initial.tripId,
    returnTo: initial.returnTo,
  });

  return {
    mounted,
    online,
    origin,
    destination,
    stops,
    distanceKm,
    durationMin: liveLeg ? liveLeg.durationMin : estimateDurationMin(distanceKm),
    routeGeometry,
    routeLive: liveLeg !== undefined,
    weather,
    confirming,
    returnTo: initial.returnTo,
    tripId: initial.tripId,
    setPlace,
    setStop,
    movePin,
    addStop,
    removeStop,
    applySearch,
    useMyLocation,
    confirm,
  };
}
