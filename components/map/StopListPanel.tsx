"use client";

import { Plus } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { MapStop, RoutePoint } from "./useMapPicker";
import { RoutePinRow } from "./RoutePinRow";

type Props = {
  origin: RoutePoint;
  destination: RoutePoint;
  stops: readonly MapStop[];
  onPlace: (id: "origin" | "destination", patch: Partial<RoutePoint>) => void;
  onStop: (index: number, patch: Partial<MapStop>) => void;
  onAddStop: () => void;
  onRemoveStop: (index: number) => void;
};

/** Pin A → Stop(s) → Pin C, always editable with the keyboard (never drag-only). */
export function StopListPanel({
  origin,
  destination,
  stops,
  onPlace,
  onStop,
  onAddStop,
  onRemoveStop,
}: Props) {
  const { t } = useLang();

  return (
    <section aria-labelledby="map-stops-title">
      <h2 id="map-stops-title" className="text-[13px] font-semibold text-ink-muted">
        {t("mapStopsTitle")}
      </h2>
      <div className="mt-2 divide-y divide-border-input/20 rounded-[24px] border border-[#948F86]/40 bg-surface-card px-4 shadow-[0_4px_0_0_#D4CFC5]">
        <RoutePinRow
          id="pin-origin"
          tone="start"
          letter="A"
          label={t("mapStart")}
          point={origin}
          onName={(name) => onPlace("origin", { name })}
          onCoords={(lat, lng) => onPlace("origin", { lat, lng })}
        />
        {stops.map((stop, index) => (
          <RoutePinRow
            key={index}
            id={`pin-stop-${index}`}
            tone="stop"
            letter="B"
            label={t("mapStop")}
            point={stop}
            minutes={stop.plannedDurationMin}
            onName={(name) => onStop(index, { name })}
            onCoords={(lat, lng) => onStop(index, { lat, lng })}
            onMinutes={(minutes) => onStop(index, { plannedDurationMin: minutes })}
            onRemove={() => onRemoveStop(index)}
          />
        ))}
        <RoutePinRow
          id="pin-destination"
          tone="destination"
          letter="C"
          label={t("mapDestination")}
          point={destination}
          onName={(name) => onPlace("destination", { name })}
          onCoords={(lat, lng) => onPlace("destination", { lat, lng })}
        />
      </div>

      <button
        type="button"
        onClick={onAddStop}
        className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[16px] border border-dashed border-border-input bg-surface-card text-[15px] font-semibold text-ink transition-[transform,background-color] duration-75 ease-out hover:bg-accent-voice-soft active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        <Plus aria-hidden className="size-5" strokeWidth={2.5} />
        {t("mapAddStop")}
      </button>
    </section>
  );
}
