"use client";

import { X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Badge } from "@/components/ui/badge";
import type { RoutePoint } from "./useMapPicker";

export type PinTone = "start" | "stop" | "destination";

type Props = {
  id: string;
  tone: PinTone;
  letter: "A" | "B" | "C";
  label: string;
  point: RoutePoint;
  minutes?: number;
  onName: (name: string) => void;
  onCoords: (lat: number, lng: number) => void;
  onMinutes?: (minutes: number) => void;
  onRemove?: () => void;
};

const inputClass =
  "h-11 w-full rounded-[12px] border border-border-input bg-surface-card px-2.5 text-[15px] tabular-nums text-ink outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas";

/** Keyboard-editable Pin A/B/C row — the non-drag alternative to dragging markers. */
export function RoutePinRow({
  id,
  tone,
  letter,
  label,
  point,
  minutes,
  onName,
  onCoords,
  onMinutes,
  onRemove,
}: Props) {
  const { t } = useLang();

  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-2">
        <Badge tone={tone} size="md">
          <span aria-hidden>{letter}</span>
          <span>{label}</span>
        </Badge>
        {onRemove ? (
          <button
            type="button"
            aria-label={t("mapRemoveStop", { name: point.name || label })}
            onClick={onRemove}
            className="flex size-11 items-center justify-center rounded-full text-ink-muted hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
          >
            <X aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      <label htmlFor={`${id}-name`} className="sr-only">
        {label}
      </label>
      <input
        id={`${id}-name`}
        name={`${id}-name`}
        type="text"
        value={point.name}
        autoComplete="off"
        placeholder={label}
        onChange={(event) => onName(event.target.value)}
        className={`${inputClass} mt-2 text-[16px]`}
      />

      <div className={`mt-2 grid gap-2 ${onMinutes ? "grid-cols-3" : "grid-cols-2"}`}>
        <div>
          <label htmlFor={`${id}-lat`} className="text-[12px] font-semibold text-ink-muted">
            {t("mapLat")}
          </label>
          <input
            id={`${id}-lat`}
            name={`${id}-lat`}
            type="number"
            inputMode="decimal"
            step="0.0001"
            value={Number.isFinite(point.lat) ? Number(point.lat.toFixed(4)) : ""}
            onChange={(event) => {
              const lat = Number(event.target.value);
              if (Number.isFinite(lat)) onCoords(lat, point.lng);
            }}
            className={`${inputClass} mt-1`}
          />
        </div>
        <div>
          <label htmlFor={`${id}-lng`} className="text-[12px] font-semibold text-ink-muted">
            {t("mapLng")}
          </label>
          <input
            id={`${id}-lng`}
            name={`${id}-lng`}
            type="number"
            inputMode="decimal"
            step="0.0001"
            value={Number.isFinite(point.lng) ? Number(point.lng.toFixed(4)) : ""}
            onChange={(event) => {
              const lng = Number(event.target.value);
              if (Number.isFinite(lng)) onCoords(point.lat, lng);
            }}
            className={`${inputClass} mt-1`}
          />
        </div>
        {onMinutes && minutes !== undefined ? (
          <div>
            <label htmlFor={`${id}-min`} className="text-[12px] font-semibold text-ink-muted">
              {t("mapMinutes", { min: "" }).trim()}
            </label>
            <input
              id={`${id}-min`}
              name={`${id}-min`}
              type="number"
              inputMode="numeric"
              min={0}
              max={600}
              value={minutes}
              onChange={(event) => {
                const minutes = Number(event.target.value);
                if (Number.isFinite(minutes) && minutes >= 0) onMinutes(minutes);
              }}
              className={`${inputClass} mt-1`}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
