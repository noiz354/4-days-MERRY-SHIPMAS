"use client";

import { ArrowLeft, LocateFixed, WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/i18n";
import { useMounted } from "@/lib/use-mounted";
import { InteractiveRouteMap } from "./InteractiveRouteMap";
import { OfflineRouteSvg } from "./OfflineRouteSvg";
import { RouteMetricsStrip } from "./RouteMetricsStrip";
import { RouteSearchBar } from "./RouteSearchBar";
import { StopListPanel } from "./StopListPanel";
import { useMapPicker } from "./useMapPicker";

/** 05 — mounted gate keeps `window.location` + `pb.setup` out of hydration. */
export function MapPickerScreen() {
  const mounted = useMounted();
  return mounted ? <MapPickerBody /> : <MapPickerSkeleton />;
}

function MapPickerSkeleton() {
  const { t } = useLang();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pt-3">
      <header className="flex items-center gap-2 pb-3">
        <span className="size-11 rounded-full bg-action-later" aria-hidden />
        <h1 className="min-w-0 flex-1 truncate text-[16px] font-semibold leading-[1.3]">
          {t("mapTitle")}
        </h1>
        <span className="size-11 rounded-full bg-action-later" aria-hidden />
      </header>
      <Skeleton className="h-12 rounded-[16px]" />
      <Skeleton className="mt-3 h-[45dvh] min-h-[260px] rounded-[24px]" />
      <Skeleton className="mt-4 h-40 rounded-[24px]" />
      <Skeleton className="mt-4 h-24 rounded-[24px]" />
    </main>
  );
}

function MapPickerBody() {
  const router = useRouter();
  const { t } = useLang();
  const picker = useMapPicker();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <header className="flex items-center gap-2 pb-3">
        <button
          type="button"
          aria-label={t("mapBack")}
          onClick={() => router.push(picker.returnTo)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
        >
          <ArrowLeft aria-hidden className="size-5" strokeWidth={2.5} />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-[16px] font-semibold leading-[1.3]">
          {t("mapTitle")}
        </h1>
        <button
          type="button"
          aria-label={t("mapUseLocation")}
          title={t("mapUseLocation")}
          onClick={picker.useMyLocation}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-[#2D2D30] transition-[transform,background-color] duration-75 ease-out hover:bg-[#DDDCD6] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <LocateFixed aria-hidden className="size-5" strokeWidth={2.5} />
        </button>
      </header>

      <RouteSearchBar onPick={picker.applySearch} className="mb-3" />

      {!picker.online ? (
        <p
          role="status"
          className="mb-3 flex items-center gap-2 rounded-[16px] bg-accent-voice-soft px-3 py-2 text-[13px] font-semibold text-[#9A3412]"
        >
          <WifiOff aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
          {t("mapOfflineBanner")}
        </p>
      ) : null}

      <div
        role="region"
        aria-label={t("mapTitle")}
        className="mb-4 h-[45dvh] min-h-[260px] overflow-hidden rounded-[24px] border border-[#948F86]/40 bg-surface-card shadow-[0_4px_0_0_#D4CFC5]"
      >
        {picker.online ? (
          <InteractiveRouteMap
            origin={picker.origin}
            destination={picker.destination}
            stops={picker.stops}
            onMovePin={picker.movePin}
            routeGeometry={picker.routeGeometry}
          />
        ) : (
          <OfflineRouteSvg
            origin={picker.origin}
            destination={picker.destination}
            stops={picker.stops}
          />
        )}
      </div>

      <StopListPanel
        origin={picker.origin}
        destination={picker.destination}
        stops={picker.stops}
        onPlace={picker.setPlace}
        onStop={picker.setStop}
        onAddStop={picker.addStop}
        onRemoveStop={picker.removeStop}
      />

      <div className="mt-4">
        <RouteMetricsStrip
          distanceKm={picker.distanceKm}
          durationMin={picker.durationMin}
          weather={picker.weather}
          online={picker.online}
        />
      </div>

      <div className="mt-4">
        <Button
          type="button"
          variant="primary"
          size="action"
          disabled={picker.confirming}
          onClick={() => void picker.confirm()}
        >
          {picker.confirming ? t("mapConfirming") : t("mapConfirmRoute")}
        </Button>
      </div>
    </main>
  );
}
