"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CategorySkeleton } from "@/components/ui/category-skeleton";
import { NavTabs, type NavTab } from "@/components/ui/nav-tabs";
import { useLang } from "@/lib/i18n";
import {
  coreCount,
  itemsInTab,
  tabCounts,
  type PlanTabKey,
} from "@/lib/plan-tabs";
import { cn } from "@/lib/utils";
import { BrainDumpBar } from "./BrainDumpBar";
import { CoreSixGate } from "./CoreSixGate";
import { DraftItemRow } from "./DraftItemRow";
import { EmptyDraftCard } from "./EmptyDraftCard";
import { PlanHeader } from "./PlanHeader";
import { StartPackingButton } from "./StartPackingButton";
import { usePlanState } from "./usePlanState";

const EMPTY_COUNTS: Record<PlanTabKey, number> = {
  CORE: 0,
  CABIN: 0,
  TRUNK: 0,
  VEHICLE: 0,
  PAST: 0,
};

/** 09 — DRAFT planner: Instant 80% draft, Core-6 gate, Chunked Tabs, PTT. */
export function PlanScreen() {
  const { t } = useLang();
  const plan = usePlanState();
  const { state, activeTab, setActiveTab, busy, pendingIds, online } = plan;
  const ready = state.status === "ready" ? state : null;
  const items = ready?.items ?? [];
  const counts = ready ? tabCounts(items) : EMPTY_COUNTS;
  const core = ready ? coreCount(items) : 0;
  const visible = ready ? itemsInTab(items, activeTab) : [];
  const panelId = "plan-tabs";
  const tabs: NavTab<PlanTabKey>[] = [
    { key: "CORE", label: t("planTabCore"), count: counts.CORE },
    { key: "CABIN", label: t("planTabCabin"), count: counts.CABIN },
    { key: "TRUNK", label: t("planTabTrunk"), count: counts.TRUNK },
    { key: "VEHICLE", label: t("planTabVehicle"), count: counts.VEHICLE },
    { key: "PAST", label: t("planTabPast"), count: counts.PAST },
  ];

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3",
        (ready?.offline || !online) && "pt-16",
      )}
    >
      <PlanHeader
        title={ready ? ready.trip.destination.name : t("planTitle")}
        code={ready?.trip.code}
        tripId={ready?.trip.id}
        loading={state.status === "loading"}
      />

      {state.status === "loading" ? <CategorySkeleton rows={3} /> : null}

      {state.status === "error" ? (
        <Card role="alert">
          <CardHeader className="flex-col">
            <CardTitle>{t("planLoadError")}</CardTitle>
            <CardDescription>{t("error")}</CardDescription>
          </CardHeader>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            className="min-h-11"
            onClick={plan.retry}
          >
            {t("retry")}
          </Button>
        </Card>
      ) : null}

      {ready ? (
        <div className="flex flex-1 flex-col gap-4">
          <CoreSixGate count={core} items={items} />
          <BrainDumpBar
            busy={busy}
            offline={ready.offline || !online}
            onBrainDump={plan.brainDump}
            onAdd={plan.addManual}
          />
          <NavTabs
            tabs={tabs}
            active={activeTab}
            onChange={setActiveTab}
            label={t("planTitle")}
            panelId={panelId}
          />

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${panelId}-tab-${activeTab}`}
            className="flex flex-col gap-2.5"
          >
            {busy === "generate" ? (
              <CategorySkeleton rows={4} />
            ) : items.length === 0 ? (
              <EmptyDraftCard busy={busy} onGenerate={plan.generate} />
            ) : visible.length === 0 ? (
              <p className="rounded-[16px] border border-dashed border-border-input/50 p-4 text-center text-[13px] text-ink-muted">
                {t("planTabEmpty")}
              </p>
            ) : (
              visible.map((item) => (
                <DraftItemRow
                  key={item.id}
                  item={item}
                  members={ready.members}
                  pending={pendingIds.includes(item.id)}
                  onQuantity={(next) =>
                    plan.patchItem(item.id, {
                      quantity: Math.min(99, Math.max(1, next)),
                    })
                  }
                  onOwner={(assignedTo) =>
                    plan.patchItem(item.id, { assignedTo })
                  }
                  onZone={(storageZone) =>
                    plan.patchItem(item.id, { storageZone })
                  }
                  onPolicy={(offloadPolicy) =>
                    plan.patchItem(item.id, { offloadPolicy })
                  }
                  onDelete={() => plan.removeItem(item.id)}
                />
              ))
            )}
            {busy === "brainDump" && items.length > 0 ? (
              <CategorySkeleton rows={2} />
            ) : null}
          </div>

          <p className="text-center text-[12px] tabular-nums text-ink-muted">
            {t("planFooter", {
              total: String(items.length),
              core: String(core),
            })}
          </p>

          <StartPackingButton
            core={core}
            busy={busy}
            onStart={plan.startPacking}
          />
        </div>
      ) : null}
    </main>
  );
}
