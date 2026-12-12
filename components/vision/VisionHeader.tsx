"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Translate } from "@/lib/i18n";
import type { VisionContext } from "@/lib/api";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/ui/status-pill";
import type { VisionMode } from "./useVisionSweep";

const MODE_KEYS: Array<{
  key: VisionMode;
  labelKey: "visionModeCanvas" | "visionModeWebar" | "visionModeYolo";
}> = [
  { key: "canvas", labelKey: "visionModeCanvas" },
  { key: "webar", labelKey: "visionModeWebar" },
  { key: "yolo", labelKey: "visionModeYolo" },
];

const CONTEXTS: Array<{ key: VisionContext; en: string; id: string }> = [
  { key: "VEHICLE_OFFLOAD", en: "Car", id: "Mobil" },
  { key: "ROOM_CHECKOUT", en: "Room", id: "Kamar" },
];

/**
 * Adaptive header row (brief 11 §2 row 1–2): back to `/trip`, context title,
 * context pill switcher, Power Feature status strip + `/settings` link,
 * and the Canvas 2D / WebAR 3D / YOLO Live mode switcher.
 */
export function VisionHeader({
  context,
  mode,
  yoloEnabled,
  webarEnabled,
  lang,
  t,
  onContext,
  onMode,
}: {
  context: VisionContext;
  mode: VisionMode;
  yoloEnabled: boolean;
  webarEnabled: boolean;
  lang: "en" | "id";
  t: Translate;
  onContext: (context: VisionContext) => void;
  onMode: (mode: VisionMode) => void;
}): React.JSX.Element {
  const titleKey =
    context === "VEHICLE_OFFLOAD" ? "visionTitleVehicle" : "visionTitleRoom";

  return (
    <>
      <header className="flex items-center gap-3 pb-3">
        <Link
          href="/trip"
          aria-label={t("visionBack")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-ink shadow-[0_3px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
        >
          <ArrowLeft aria-hidden className="size-5" strokeWidth={2.5} />
        </Link>
        <h1 className="min-w-0 flex-1 text-[18px] font-semibold leading-[1.3] text-ink">
          {t(titleKey)}
        </h1>
        <div
          role="group"
          aria-label={t(titleKey)}
          className="flex shrink-0 overflow-hidden rounded-full border border-border-input/50 bg-surface-card"
        >
          {CONTEXTS.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={context === c.key}
              onClick={() => onContext(c.key)}
              className={cn(
                "min-h-11 px-3 text-[13px] font-semibold transition-colors duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill",
                context === c.key ? "bg-hud-pill text-white" : "text-ink-muted",
              )}
            >
              {lang === "id" ? c.id : c.en}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 pb-3">
        <StatusPill
          online={yoloEnabled}
          label={yoloEnabled ? t("visionYoloOn") : t("visionYoloOff")}
        />
        <StatusPill
          online={webarEnabled}
          label={webarEnabled ? t("visionWebarOn") : t("visionWebarOff")}
        />
        <Link
          href="/settings"
          className="inline-flex min-h-11 items-center px-2 text-[13px] font-semibold text-accent-voice underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
        >
          {t("visionSettingsLink")}
        </Link>
      </div>

      <div
        role="group"
        aria-label={t("visionModeCanvas")}
        className="mb-4 flex w-full overflow-hidden rounded-full border border-border-input/50 bg-surface-card"
      >
        {MODE_KEYS.map((m) => {
          const active = mode === m.key;
          const disabledMode =
            (m.key === "yolo" && !yoloEnabled) ||
            (m.key === "webar" && !webarEnabled);
          return (
            <button
              key={m.key}
              type="button"
              aria-pressed={active}
              disabled={disabledMode}
              onClick={() => onMode(m.key)}
              className={cn(
                "min-h-11 flex-1 px-3 text-[13px] font-semibold transition-colors duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill disabled:cursor-not-allowed disabled:opacity-50",
                active ? "bg-hud-pill text-white" : "text-ink-muted",
              )}
            >
              {t(m.labelKey)}
            </button>
          );
        })}
      </div>
    </>
  );
}
