"use client";

import type { LucideIcon } from "lucide-react";
import { CircleDot, Map, MapPin, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { SetupStop } from "@/lib/setup-draft";
import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  invalid: boolean;
  icon: LucideIcon;
  onChange: (value: string) => void;
};

function RouteField({
  id,
  label,
  placeholder,
  value,
  invalid,
  icon: Icon,
  onChange,
}: FieldProps) {
  const { t } = useLang();

  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold leading-[1.35]">
        {label}
      </label>
      <div className="relative mt-2">
        <Icon
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted"
          strokeWidth={2}
        />
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? "route-error" : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "h-14 w-full rounded-[16px] border bg-surface-card pl-11 pr-14 text-[16px] text-ink outline-none",
            "placeholder:text-ink-muted/70 focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
            invalid ? "border-alert-missing" : "border-border-input",
          )}
        />
        {value ? (
          <button
            type="button"
            aria-label={t("clear", { field: label })}
            onClick={() => onChange("")}
            className="absolute right-1.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
          >
            <X aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Origin → Destination, the `/map` shortcut, and returned Stop chips. */
export function RouteInputs({
  origin,
  destination,
  stops,
  distanceKm,
  error,
  onOriginChange,
  onDestinationChange,
  onPickMap,
}: {
  origin: string;
  destination: string;
  stops: SetupStop[];
  distanceKm: number;
  error?: string;
  onOriginChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onPickMap: () => void;
}) {
  const { t } = useLang();

  return (
    <section>
      <div className="space-y-3">
        <RouteField
          id="setup-origin"
          label={t("originLabel")}
          placeholder={t("originPlaceholder")}
          value={origin}
          invalid={Boolean(error)}
          icon={CircleDot}
          onChange={onOriginChange}
        />
        <RouteField
          id="setup-destination"
          label={t("destinationLabel")}
          placeholder={t("destinationPlaceholder")}
          value={destination}
          invalid={Boolean(error)}
          icon={MapPin}
          onChange={onDestinationChange}
        />
      </div>

      {error ? (
        <p
          id="route-error"
          role="alert"
          className="mt-2 text-[13px] font-medium text-alert-missing"
        >
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onPickMap}
        className={cn(
          "mt-3 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-[16px] bg-action-later px-4 text-[15px] font-semibold text-[#2D2D30]",
          "transition-[transform,background-color] duration-75 ease-out hover:bg-[#DDDCD6] active:translate-y-[2px]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
        )}
      >
        <Map aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
        {t("pickOnMap")}
      </button>

      {stops.length > 0 || distanceKm > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {stops.map((stop, index) => (
            <span
              key={`${stop.name}-${index}`}
              className="inline-flex min-h-10 max-w-full items-center gap-1.5 rounded-full border border-info-weather/40 bg-info-weather/5 px-3 text-[13px] font-semibold text-info-weather"
            >
              <MapPin aria-hidden className="size-3.5 shrink-0" strokeWidth={2.5} />
              <span className="truncate">{stop.name}</span>
            </span>
          ))}
          {distanceKm > 0 ? (
            <span className="text-[13px] font-semibold tabular-nums text-ink-muted">
              {distanceKm} km
            </span>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
