"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { saveDraft } from "@/lib/setup-draft";
import type { MapStop, RoutePoint } from "./route-state";

type ConfirmInput = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: readonly MapStop[];
  distanceKm: number;
  online: boolean;
  tripId: string | null;
  returnTo: string;
};

/** `/setup/3` saves to `pb.setup`; `/plan` also posts its Stops. */
export function useRouteConfirm(input: ConfirmInput) {
  const { origin, destination, stops, distanceKm, online, tripId, returnTo } =
    input;
  const router = useRouter();
  const { t } = useLang();
  const [confirming, setConfirming] = useState(false);

  const confirm = useCallback(async () => {
    if (!origin.name.trim() || !destination.name.trim()) {
      toast.error(t("routeError"));
      return;
    }
    if (stops.some((stop) => !stop.name.trim())) {
      toast.error(t("mapStopNameError"));
      return;
    }

    const patch = {
      origin: { name: origin.name, lat: origin.lat, lng: origin.lng },
      destination: {
        name: destination.name,
        lat: destination.lat,
        lng: destination.lng,
      },
      stops: stops.map((stop) => ({
        name: stop.name,
        lat: stop.lat,
        lng: stop.lng,
        stopType: stop.stopType,
      })),
      distanceKm,
      lastStep: 3 as const,
    };

    if (!online) {
      // Offline has no RSC payload for the return Screen; save and stay put.
      saveDraft(patch);
      toast.success(t("mapSavedOffline"));
      return;
    }

    setConfirming(true);
    try {
      if (tripId) {
        for (const stop of stops) {
          await api.addStop(tripId, {
            name: stop.name,
            lat: stop.lat,
            lng: stop.lng,
            stopType: stop.stopType,
            plannedDurationMin: stop.plannedDurationMin,
          });
        }
      }
      saveDraft(patch);
      toast.success(t("mapRouteConfirmed"));
      router.push(returnTo);
    } catch {
      toast.error(t("actionError"));
    } finally {
      setConfirming(false);
    }
  }, [
    origin,
    destination,
    stops,
    distanceKm,
    online,
    tripId,
    returnTo,
    router,
    t,
  ]);

  return { confirm, confirming };
}
