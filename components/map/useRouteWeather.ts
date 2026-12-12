"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { WeatherSummary } from "@/lib/api";

export type WeatherState =
  | { status: "loading" }
  | { status: "ready"; data: WeatherSummary }
  | { status: "error" };

/** Debounced route weather; offline / blank names read as an error state. */
export function useRouteWeather(input: {
  mounted: boolean;
  online: boolean;
  originName: string;
  destinationName: string;
}): WeatherState {
  const { mounted, online, originName, destinationName } = input;
  const [state, setState] = useState<WeatherState>({ status: "loading" });
  const unavailable =
    !online || !originName.trim() || !destinationName.trim();

  useEffect(() => {
    if (!mounted || unavailable) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setState({ status: "loading" });
      api
        .getWeather(originName, destinationName)
        .then((data) => {
          if (!cancelled) setState({ status: "ready", data });
        })
        .catch(() => {
          if (!cancelled) setState({ status: "error" });
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mounted, unavailable, originName, destinationName]);

  return unavailable ? { status: "error" } : state;
}
