"use client";

import { useMemo, useState, type ReactElement } from "react";
import { NavTabs, type NavTab } from "@/components/ui/nav-tabs";
import { familyTotals, memberMetrics, zoneBreakdown } from "@/lib/family-metrics";
import { phaseLabel, useLang } from "@/lib/i18n";
import type { AgeGroup } from "@/lib/types";
import { FamilyBentoGrid } from "./FamilyBentoGrid";
import { FamilyEmptyCallout } from "./FamilyEmptyCallout";
import { FamilyHeader } from "./FamilyHeader";
import { FamilyMembersSection } from "./FamilyMembersSection";
import { FamilyErrorView, FamilyLoadingView } from "./FamilyStateViews";
import { TripStopsCard } from "./TripStopsCard";
import { useFamilyTrip } from "./useFamilyTrip";

const ALL_KEY = "all";

const SHELL =
  "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3";

function backHref(ageGroup: AgeGroup): "/kid" | "/trip" {
  return ageGroup === "KID" || ageGroup === "TODDLER" ? "/kid" : "/trip";
}

/**
 * Brief 12 §2: whole-card tap + `/plan` CTA are ADULT-only. SENIOR keeps the
 * read-only overview (back to `/trip`, no adult links).
 */
function canNavigate(ageGroup: AgeGroup): boolean {
  return ageGroup === "ADULT";
}

function roleBadgeLabel(t: ReturnType<typeof useLang>["t"], role: string): string {
  if (role === "ayah") return t("familyRoleBadgeAyah");
  if (role === "ibu") return t("familyRoleBadgeIbu");
  if (role === "anak") return t("familyRoleBadgeAnak");
  return role;
}

/** 12 — Family Mission: Bento overview, live metrics, Role Switcher. */
export function FamilyOverviewScreen(): ReactElement {
  const { t, lang } = useLang();
  const { state, online, retry } = useFamilyTrip();
  const [filter, setFilter] = useState<string>(ALL_KEY);

  const ready = state.status === "ready" ? state : null;
  const totals = useMemo(
    () => (ready === null ? { packed: 0, total: 0, pct: 0 } : familyTotals(ready.items)),
    [ready],
  );
  const zones = useMemo(() => (ready === null ? [] : zoneBreakdown(ready.items)), [ready]);
  const members = useMemo(
    () => (ready === null ? [] : memberMetrics(ready.bundle.members, ready.items)),
    [ready],
  );
  const tabs = useMemo<readonly NavTab<string>[]>(() => {
    if (ready === null) return [{ key: ALL_KEY, label: t("tripAllMembers"), count: 0 }];
    const all: NavTab<string> = {
      key: ALL_KEY,
      label: t("tripAllMembers"),
      count: ready.bundle.members.length,
    };
    const perMember: NavTab<string>[] = ready.bundle.members.map((member) => {
      const metric = members.find((entry) => entry.member.id === member.id);
      return { key: member.id, label: member.displayName, count: metric?.total ?? 0 };
    });
    return [all, ...perMember];
  }, [ready, members, t]);
  const visibleMembers = useMemo(
    () => (filter === ALL_KEY ? members : members.filter((m) => m.member.id === filter)),
    [filter, members],
  );

  if (state.status === "loading") {
    return <FamilyLoadingView title={t("familyTitle")} loadingLabel={t("loading")} />;
  }
  if (state.status === "error" || ready === null) {
    return (
      <FamilyErrorView
        title={t("familyTitle")}
        body={t("tripErrorBody")}
        retryLabel={t("retry")}
        onRetry={retry}
      />
    );
  }

  const { bundle } = ready;
  const isEmpty = totals.total === 0;
  const cta =
    bundle.me.ageGroup === "ADULT"
      ? { href: "/plan" as const, label: t("familyStartPlan") }
      : null;

  return (
    <main className={SHELL}>
      <FamilyHeader
        title={t("familyTitle")}
        backLabel={t("familyBack")}
        backHref={backHref(bundle.me.ageGroup)}
        membersLabel={t("familyMembersListLabel")}
        members={bundle.members}
      />
      <p className="sr-only" role="status">
        {phaseLabel(lang, bundle.trip.phase)}
      </p>
      <div className="mb-4 w-full">
        <NavTabs<string>
          tabs={tabs}
          active={filter}
          onChange={setFilter}
          label={t("familyMembersListLabel")}
          panelId="family-members"
        />
      </div>
      <FamilyBentoGrid
        totals={totals}
        zones={zones}
        readyLabel={t("familyReadyPct")}
        zonesLabel={t("familyZonesLabel")}
        zoneNames={{
          CABIN: t("familyZoneCabin"),
          TRUNK: t("familyZoneTrunk"),
          ROOM_OR_BAG: t("familyZoneRoomBag"),
        }}
      />
      {isEmpty ? <FamilyEmptyCallout message={t("familyEmpty")} cta={cta} /> : null}
      <FamilyMembersSection
        metrics={visibleMembers}
        lang={lang}
        filter={filter}
        membersLabel={t("familyMembersListLabel")}
        canNavigate={canNavigate(bundle.me.ageGroup)}
        focusLabel={(name) => t("familyOpenFocus", { name })}
        roleBadgeLabel={(role) => roleBadgeLabel(t, role)}
      />
      <div className="mb-6 w-full">
        <TripStopsCard
          stops={ready.stops}
          title={t("familyStopsTitle")}
          durationLabel={(min) => t("familyStopDuration", { min: String(min) })}
          statusCompleted={t("phaseCompleted")}
          statusActive={t("familyStopActive")}
          statusPlanned={t("familyStopPlanned")}
        />
      </div>
      {!online ? <span className="sr-only">{t("offline")}</span> : null}
    </main>
  );
}
