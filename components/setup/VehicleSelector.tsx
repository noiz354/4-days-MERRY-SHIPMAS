"use client";

import type { LucideIcon } from "lucide-react";
import { Car, CarFront, Plane, TrainFront, Truck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { VEHICLE_TYPES, type VehicleType } from "@/lib/setup-draft";
import { cn } from "@/lib/utils";

const ICONS: Record<VehicleType, LucideIcon> = {
  MPV: CarFront,
  SUV: Truck,
  Sedan: Car,
  Kereta: TrainFront,
  Pesawat: Plane,
};

/** Vehicle chips: five options, each at least 48px tall. */
export function VehicleSelector({
  value,
  onChange,
}: {
  value: VehicleType;
  onChange: (value: VehicleType) => void;
}) {
  const { t } = useLang();

  return (
    <div role="group" aria-label={t("vehicleLabel")}>
      <p className="text-[13px] font-semibold leading-[1.35]">
        {t("vehicleLabel")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {VEHICLE_TYPES.map((vehicle) => {
          const Icon = ICONS[vehicle];
          const active = value === vehicle;
          return (
            <button
              key={vehicle}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(vehicle)}
              className={cn(
                "inline-flex min-h-12 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold",
                "transition-[background-color,border-color,color] duration-75 ease-out",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
                active
                  ? "border-accent-voice bg-accent-voice-soft text-[#9A3412]"
                  : "border-border-input bg-surface-card text-ink hover:bg-action-later/60",
              )}
            >
              <Icon aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
              {vehicle}
            </button>
          );
        })}
      </div>
    </div>
  );
}
