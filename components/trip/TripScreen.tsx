"use client";

import { useEffect, useState } from "react";
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FocusCardDeck } from "./FocusCardDeck";
import { HudSkeleton } from "./HudSkeleton";
import { RoleSwitcherOverlay } from "./RoleSwitcherOverlay";
import { StopHudStrip } from "./StopHudStrip";
import { ThumbDeck } from "./ThumbDeck";
import { TransitionCard } from "./TransitionCard";
import { TripHud } from "./TripHud";
import { useTripController } from "./useTripController";
import { useTripVoice } from "./useTripVoice";
import { useLang } from "@/lib/i18n";
import { nextPhase } from "@/lib/trip-queue";
import type { TripBundle } from "@/lib/types";
import { useWakeLock } from "@/lib/use-wake-lock";
import { cn } from "@/lib/utils";

export type TripScreenProps = {
  /** Seam for 10c: open the Demo Controls drawer. */
  onDemo?: () => void;
  /** Seam for 10c: receives every SSE `alert.triggered` payload. */
  onAlert?: (data: unknown) => void;
  /** Seam for 10c: the loaded bundle (tripId, Phase, Telegram flag). */
  onReady?: (bundle: TripBundle) => void;
  /** Seam for 10c: the Level 2 focus banner sits below the HUD. */
  alertBanner?: ReactNode;
  /** Seam for 10b: hold/pointer/keyboard handlers for the PTT button. */
  talkProps?: ButtonHTMLAttributes<HTMLButtonElement>;
  voiceOverlay?: ReactNode;
  demoOverlay?: ReactNode;
};

/** 10a — the 3-zone `/trip` core: HUD, one Focus Card, Thumb Deck. */
export function TripScreen({
  onDemo,
  onAlert,
  onReady,
  alertBanner,
  talkProps,
  voiceOverlay,
  demoOverlay,
}: TripScreenProps): ReactElement {
  const { t } = useLang();
  const [rolesOpen, setRolesOpen] = useState(false);
  const controller = useTripController({ onAlert });
  const voice = useTripVoice(controller);
  const { state, queue, phaseComplete, progress } = controller;
  const ready = state.status === "ready" ? state : null;
  const bundle = ready?.bundle ?? null;
  const next = ready === null ? null : nextPhase(ready.phase);
  const filterName =
    ready === null || controller.roleFilter === "all"
      ? null
      : (ready.bundle.members.find(
          (member) => member.id === controller.roleFilter,
        )?.displayName ?? null);
  const showQueue = !controller.online || controller.queuedCount > 0;
  const showTransition =
    ready !== null && queue.length === 0 && phaseComplete && next !== null;

  useWakeLock(ready !== null);

  useEffect(() => {
    if (bundle !== null) onReady?.(bundle);
  }, [bundle, onReady]);

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col overflow-x-hidden px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4",
        !controller.online && "pt-16",
      )}
    >
      {ready === null ? (
        <HudSkeleton />
      ) : (
        <TripHud
          phase={ready.phase}
          itemCount={queue.filter((card) => card.kind === "item").length}
          departureAt={ready.bundle.trip.departureAt}
          checkoutAt={ready.bundle.trip.checkoutAt}
          meName={ready.bundle.me.displayName}
          progress={progress}
          connection={controller.connection}
          onOpenRoles={() => setRolesOpen(true)}
          onDemo={onDemo ?? (() => undefined)}
        />
      )}

      {alertBanner}

      {showQueue ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-2 flex min-h-11 items-center gap-2 rounded-[16px] border border-warn-hitl/40 bg-warn-hitl/5 px-3 text-[13px] font-medium text-[#7C3A06]"
        >
          <WifiOff aria-hidden className="size-4 shrink-0" strokeWidth={2.4} />
          {t("tripQueued", { n: String(controller.queuedCount) })}
        </div>
      ) : ready !== null && ready.phase === "TRANSIT" ? (
        <div className="mt-2">
          <StopHudStrip
            stop={controller.activeStop}
            busy={controller.stopBusy}
            onAddStop={controller.addStop}
            onResume={controller.resumeStop}
          />
        </div>
      ) : null}

      <section className="flex min-h-0 flex-1 flex-col justify-center py-3">
        {state.status === "loading" ? (
          <Skeleton className="h-[320px] w-full rounded-[28px]" />
        ) : null}

        {state.status === "error" ? (
          <Card role="alert" className="flex flex-col gap-3">
            <CardTitle>{t("tripErrorTitle")}</CardTitle>
            <CardDescription>{t("tripErrorBody")}</CardDescription>
            <Button
              variant="secondary"
              size="compact"
              className="self-start"
              onClick={controller.retry}
            >
              {t("retry")}
            </Button>
          </Card>
        ) : null}

        {ready !== null && (queue.length > 0 || !phaseComplete) ? (
          <FocusCardDeck
            card={queue[0] ?? null}
            phase={ready.phase}
            members={ready.bundle.members}
            filterName={filterName}
            onDone={() => controller.act("DONE")}
            onLater={() => controller.act("LATER")}
            onShowAll={() => controller.setRoleFilter("all")}
          />
        ) : null}

        {showTransition ? (
          <TransitionCard
            phase={ready.phase}
            next={next}
            advancing={controller.advancing}
            onAdvance={controller.advance}
          />
        ) : null}
      </section>

      <ThumbDeck
        onDone={() => controller.act("DONE")}
        onLater={() => controller.act("LATER")}
        disabled={ready === null || queue.length === 0}
        talkProps={talkProps ?? voice.talkProps}
      />

      {voiceOverlay ?? voice.overlay}
      {demoOverlay}

      {rolesOpen && ready !== null ? (
        <RoleSwitcherOverlay
          members={ready.bundle.members}
          selected={controller.roleFilter}
          onSelect={controller.setRoleFilter}
          onClose={() => setRolesOpen(false)}
        />
      ) : null}
    </main>
  );
}
