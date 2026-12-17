"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NavTabs } from "@/components/ui/nav-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { CategorySkeleton } from "@/components/ui/category-skeleton";
import { DebriefRouteMap } from "./DebriefRouteMap";
import { DebriefMetricsAndSaved } from "./DebriefMetricsAndSaved";
import { LearningsCard } from "./LearningsCard";
import { ReadinessScoreCard } from "./ReadinessScoreCard";
import { useDebriefData } from "./useDebriefData";
import { gradeForScore, prefillSetupFromDebrief } from "@/lib/debrief-analytics";
import { tripDebriefUrl, withTripId } from "@/lib/trip-url";
import { useLang } from "@/lib/i18n";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { TripBundle } from "@/lib/types";

const PANEL_ID = "debrief-panel";

// Lazy: Full Analytics (recharts + tanstack) loads only on tab 2.
const FullAnalyticsLazy = dynamic(
  () => import("./FullAnalyticsTab").then((mod) => mod.FullAnalyticsTab),
  {
    ssr: false,
    loading: () => <CategorySkeleton rows={2} />,
  },
);

/** Garmin-style Debrief Screen (brief 15): Summary tab + Full Analytics tab. */
export function DebriefScreen() {
  const router = useRouter();
  const { t, lang } = useLang();
  const online = useOnlineStatus();
  const { state, retry, addLearning } = useDebriefData();
  const [tab, setTab] = useState<"summary" | "analytics">("summary");

  // Preload the lazy Full Analytics chunk while online so tab 2 still opens
  // offline (brief 15 §2 Offline: analytics must stay usable from cache).
  useEffect(() => {
    if (!online) return;
    const timer = window.setTimeout(() => void import("./FullAnalyticsTab"), 800);
    return () => window.clearTimeout(timer);
  }, [online]);

  const ready = state.status === "ready" ? state : null;
  const bundle: TripBundle | null = ready?.bundle ?? null;
  const tripId = bundle?.trip.id;
  const backHref =
    bundle?.me.ageGroup === "KID" || bundle?.me.ageGroup === "TODDLER"
      ? withTripId("/kid", tripId)
      : bundle
        ? withTripId("/trip", tripId)
        : "/setup/3?from=debrief";

  const goNextTrip = (): void => {
    if (!ready) return;
    prefillSetupFromDebrief(ready.bundle, lang);
    router.push("/setup/3?from=debrief");
  };

  const goDoneHome = (): void => {
    router.replace("/");
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(32px+env(safe-area-inset-bottom))] pt-3">
      {/* Header + Grade (§2 #1) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={t("debriefBack")}
          onClick={() => router.replace(backHref)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-ink transition-[transform,background-color] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill active:translate-y-px"
        >
          <ChevronLeft aria-hidden className="size-5" strokeWidth={2.5} />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-[24px] font-semibold leading-[1.2] text-ink">
          {t("debriefTitle")}
        </h1>
        {ready ? (
          <Badge
            tone={gradeForScore(ready.debrief.readinessScore) === "A" ? "start" : "destination"}
            size="md"
            aria-label={`Grade ${gradeForScore(ready.debrief.readinessScore)}`}
          >
            {gradeForScore(ready.debrief.readinessScore)}
          </Badge>
        ) : null}
      </div>

      {/* Tab switcher (§2 #2, 48px) */}
      <div className="mt-4 [&_[role=tablist]]:min-h-12">
        <NavTabs
          label={t("debriefTitle")}
          panelId={PANEL_ID}
          active={tab}
          onChange={setTab}
          tabs={[
            { key: "summary", label: t("debriefSummaryTab"), count: 1 },
            { key: "analytics", label: t("debriefAnalyticsTab"), count: 4 },
          ]}
        />
      </div>

      {!online ? (
        <div role="status" className="mt-4">
          <Alert tone="info">{t("offline")}</Alert>
        </div>
      ) : null}

      <div id={PANEL_ID} role="tabpanel" aria-labelledby={`${PANEL_ID}-tab-${tab}`} className="mt-4 flex flex-col gap-4">
        {state.status === "loading" ? (
          <>
            <Skeleton className="h-[220px] w-full rounded-[24px]" />
            <CategorySkeleton rows={3} />
            <p className="text-[15px] text-ink-muted">{t("debriefLoading")}</p>
          </>
        ) : state.status === "error" ? (
          <>
            <Alert tone="error">{t("debriefError")}</Alert>
            <Button type="button" size="action" onClick={retry}>
              {t("debriefRetry")}
            </Button>
          </>
        ) : ready === null ? null : tab === "summary" ? (
          <>
            <DebriefRouteMap
              origin={ready.debrief.route.origin}
              destination={ready.debrief.route.destination}
              stops={ready.debrief.route.stops}
              online={online}
            />
            <DebriefMetricsAndSaved bundle={ready.bundle} debrief={ready.debrief} />
            <ReadinessScoreCard bundle={ready.bundle} debrief={ready.debrief} />
            <LearningsCard
              bundle={ready.bundle}
              debrief={ready.debrief}
              onAddLearning={addLearning}
              onNextTrip={goNextTrip}
              onDoneHome={goDoneHome}
            />
          </>
        ) : (
          <FullAnalyticsLazy bundle={ready.bundle} debrief={ready.debrief} />
        )}
      </div>
    </main>
  );
}
