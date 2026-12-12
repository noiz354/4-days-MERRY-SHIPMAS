"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import type { PlanBusy } from "./usePlanState";

/**
 * `Start Packing Now`: always clickable; below 6/6 it asks once inline
 * (0 network requests) before the phase PATCH.
 */
export function StartPackingButton({
  core,
  busy,
  onStart,
}: {
  core: number;
  busy: PlanBusy;
  onStart: () => void;
}) {
  const { t } = useLang();
  const [confirming, setConfirming] = useState(false);
  const needsConfirm = core < 6 && confirming;

  return (
    <div className="mt-auto pt-2">
      {needsConfirm ? (
        <p className="mb-2 text-center text-[13px] font-medium text-warn-hitl">
          {t("planBelowCore", { n: String(core) })}
        </p>
      ) : null}
      {needsConfirm ? (
        <div className="flex gap-2">
          <Button
            type="button"
            className="h-[60px] flex-1 bg-action-done shadow-[0_6px_0_0_#0E5A3B] hover:bg-[#126B47] active:shadow-[0_2px_0_0_#0E5A3B]"
            disabled={busy !== null}
            onClick={onStart}
          >
            {t("planStartAnyway")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="h-[60px] px-4"
            onClick={() => setConfirming(false)}
          >
            {t("cancel")}
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          className="h-[60px] w-full bg-action-done shadow-[0_6px_0_0_#0E5A3B] hover:bg-[#126B47] active:shadow-[0_2px_0_0_#0E5A3B]"
          disabled={busy !== null}
          onClick={() => (core < 6 ? setConfirming(true) : onStart())}
        >
          {t("planStartPacking")}
        </Button>
      )}
    </div>
  );
}
