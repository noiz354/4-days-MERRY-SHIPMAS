"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { Users, WifiOff, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Counter } from "@/components/ui/counter";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { KidCelebrationCard } from "./KidCelebrationCard";
import { KidMissionCard } from "./KidMissionCard";
import { useKidMission } from "./useKidMission";
import { useLang } from "@/lib/i18n";
import { resolveKidView, selectKidMissions } from "@/lib/kid-missions";
import { cn } from "@/lib/utils";

/**
 * `/kid` Screen: kid HUD (name pill, star counter, /family shortcut, Exit)
 * + 12 px mission progress + one Focus Card. Exit navigates with 0 API
 * requests and never clears `pb.session`. (Brief 14 §1–§2.)
 */
export function KidMissionScreen(): ReactElement {
  const { t } = useLang();
  const controller = useKidMission();
  const { me, items } = controller;
  const missions =
    me === null ? null : selectKidMissions(items, me.id);
  const view = resolveKidView({
    status: controller.status,
    ageGroup: me?.ageGroup ?? "KID",
    total: missions?.total ?? 0,
    missionsLength: missions?.missions.length ?? 0,
  });
  const doneCount = missions?.doneCount ?? 0;
  const total = missions?.total ?? 0;
  const current = missions?.missions[0] ?? null;
  const showQueue = !controller.online || controller.queuedCount > 0;

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col overflow-x-hidden px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3",
        !controller.online && "pt-16",
      )}
    >
      <div className="flex items-center gap-2 pb-4">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-hud-pill px-4 text-white">
          <span className="truncate text-[15px] font-semibold">
            {me === null ? "…" : t("kidTitle", { name: me.displayName })}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1 text-[13px] font-semibold tabular-nums">
            <Counter value={doneCount} />
            <span aria-hidden>/</span>
            <Counter value={total} />
          </span>
        </div>
        <Link
          href="/family"
          aria-label={t("kidSeeFamily")}
          title={t("kidSeeFamily")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-[#2D2D30] shadow-[0_4px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <Users aria-hidden className="size-5" strokeWidth={2.4} />
        </Link>
        <Link
          href="/"
          aria-label={t("kidExit")}
          title={t("kidExit")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-[#2D2D30] shadow-[0_4px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <X aria-hidden className="size-5" strokeWidth={2.4} />
        </Link>
      </div>

      <div className="pb-5">
        <ProgressBar
          value={doneCount}
          max={Math.max(total, 1)}
          label={t("kidProgressLabel")}
        />
      </div>

      {showQueue && view !== "loading" && view !== "error" ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex min-h-11 items-center gap-2 rounded-[16px] border border-warn-hitl/40 bg-warn-hitl/5 px-3 text-[13px] font-medium text-[#7C3A06]"
        >
          <WifiOff aria-hidden className="size-4 shrink-0" strokeWidth={2.4} />
          {controller.queuedCount > 0
            ? t("tripQueued", { n: String(controller.queuedCount) })
            : t("offline")}
        </div>
      ) : null}

      <section className="flex min-h-0 flex-1 flex-col justify-center pb-2">
        {view === "loading" ? (
          <div aria-busy="true" className="flex flex-col gap-4">
            <Skeleton className="h-[320px] w-full rounded-[28px]" />
            <p className="text-center text-[15px] font-medium text-ink-muted">
              {t("kidLoading")}
            </p>
          </div>
        ) : null}

        {view === "error" ? (
          <div className="flex flex-col gap-3">
            <Alert tone="error">{t("kidErrorTitle")}</Alert>
            <p className="text-[15px] leading-[1.5] text-ink-muted">
              {t("kidErrorBody")}
            </p>
            <Button
              variant="secondary"
              size="compact"
              className="self-start"
              onClick={controller.retry}
            >
              {t("retry")}
            </Button>
          </div>
        ) : null}

        {view === "empty" ? (
          <Card className="flex flex-col items-center justify-center gap-3 px-5 py-10 text-center">
            <p className="text-[20px] font-bold leading-[1.3]">
              {t("kidWaitParents")}
            </p>
            <p className="text-[15px] leading-[1.5] text-ink-muted">
              {t("kidSeeFamily")}
            </p>
          </Card>
        ) : null}

        {view === "celebration" ? (
          <KidCelebrationCard doneCount={doneCount} />
        ) : null}

        {(view === "ideal" || view === "toddler") && current !== null ? (
          <KidMissionCard
            item={current}
            readOnly={view === "toddler"}
            busy={controller.busy}
            onDone={() => controller.act("DONE")}
            onLater={() => controller.act("LATER")}
          />
        ) : null}
      </section>

      <div className="pt-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full px-4 text-[15px] font-semibold text-ink-muted transition-colors duration-75 ease-out hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {t("kidExit")}
        </Link>
      </div>
    </main>
  );
}
