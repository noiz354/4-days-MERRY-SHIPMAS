"use client";

import { useEffect, useState } from "react";
import { api, type GeoRouteLeg } from "@/lib/api";
import type { LatLng } from "@/lib/geo";

export type LiveRouteState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; legs: GeoRouteLeg[] }
  | { status: "error" };

/**
 * Real-road geometry + distance/duration from the server geo proxy.
 * Debounced 500ms after the last pin move; any failure falls back to
 * the straight-line estimate already computed by the picker.
 * Loading is derived (key mismatch), never set synchronously in-effect.
 */
export function useLiveRoute(points: readonly LatLng[], online: boolean): LiveRouteState {
  const [settled, setSettled] = useState<{ key: string; result: LiveRouteState }>({
    key: "",
    result: { status: "idle" },
  });
  const key = points.map((p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`).join(";");

  useEffect(() => {
    if (!online || points.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void api
        .getRouteLegs(points)
        .then((result) => {
          if (cancelled) return;
          setSettled({
            key,
            result:
              result.legs.length > 0
                ? { status: "ready", legs: result.legs }
                : { status: "error" },
          });
        })
        .catch(() => {
          if (!cancelled) setSettled({ key, result: { status: "error" } });
        });
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key, online, points]);

  if (!online || points.length < 2) return { status: "idle" };
  if (settled.key !== key) return { status: "loading" };
  return settled.result;
}
