"use client";

import Link from "next/link";
import { Map, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/i18n";
import { formatTripCode } from "@/lib/trip-code";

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
      <div className="min-w-0">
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
            href="/connect"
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
