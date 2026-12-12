"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLang } from "@/lib/i18n";
import type { PlanBusy } from "./usePlanState";

/** Empty DRAFT: the 1-tap Instant 80% card. */
export function EmptyDraftCard({
  busy,
  onGenerate,
}: {
  busy: PlanBusy;
  onGenerate: () => void;
}) {
  const { t } = useLang();

  return (
    <Card className="rounded-[24px] p-4">
      <h2 className="text-[16px] font-semibold">{t("planEmptyTitle")}</h2>
      <p className="mt-1 text-[13px] leading-[1.5] text-ink-muted">
        {t("planEmptyBody")}
      </p>
      <Button
        type="button"
        className="mt-4 h-12 w-full"
        disabled={busy !== null}
        onClick={onGenerate}
      >
        {t("planGenerate")}
      </Button>
    </Card>
  );
}
