"use client";

import Link from "next/link";
import { ArrowLeft, Map, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/i18n";
import { formatTripCode } from "@/lib/trip-code";
import { withTripId } from "@/lib/trip-url";

type PlanHeaderProps = {
  title: string;
  code?: string;
  tripId?: string;
  loading: boolean;
};

/** Trip name + 6-digit code + `/map` and `/connect` shortcuts. */
export function PlanHeader({ title, code, tripId, loading }: PlanHeaderProps) {
  const { t } = useLang();

  return (
    <header className="mb-4 flex items-center justify-between gap-3">
      <Link
        href="/"
        aria-label={t("planBack")}
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border-input/40 bg-surface-card text-ink transition-[transform,box-shadow] duration-75 ease-out hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        <ArrowLeft aria-hidden className="size-5" strokeWidth={2.5} />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[20px] font-semibold leading-[1.2]">
          {title}
        </h1>
        {code ? (
          <p className="mt-0.5 text-[13px] font-medium tabular-nums text-ink-muted">
            {formatTripCode(code)}
          </p>
        ) : loading ? (
          <Skeleton className="mt-1.5 h-3 w-24" />
        ) : null}
      </div>
      {tripId ? (
        <div className="flex shrink-0 gap-1">
          <Link
            href={`/map?return=/plan&tripId=${tripId}`}
            aria-label={t("planMap")}
            className="flex size-11 items-center justify-center rounded-[12px] border border-border-input/40 bg-surface-card text-ink"
          >
            <Map aria-hidden className="size-5" strokeWidth={2.2} />
          </Link>
          <Link
            href={withTripId("/connect", tripId)}
            aria-label={t("planConnect")}
            className="flex size-11 items-center justify-center rounded-[12px] border border-border-input/40 bg-surface-card text-ink"
          >
            <Users aria-hidden className="size-5" strokeWidth={2.2} />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
