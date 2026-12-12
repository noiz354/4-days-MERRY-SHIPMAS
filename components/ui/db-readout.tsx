"use client";

import type { ReactElement } from "react";
import { formatDb, SILENCE_DB } from "@/lib/audio-meters";
import { cn } from "@/lib/utils";

export type DbReadoutProps = {
  value: number;
  active: boolean;
  className?: string;
};

/**
 * Adapted from `adopt/audiocn-ui/components/ui/db-readout.tsx` L96–120.
 * Monospace `14px` `tabular-nums` per `10b-trip-voice-ptt.md` §2 with fixed width.
 */
export function DbReadout({
  value,
  active,
  className,
}: DbReadoutProps): ReactElement {
  const formatted = formatDb(active ? value : SILENCE_DB, {
    decimals: 1,
    unit: true,
    floorDb: -60,
  });

  return (
    <span
      data-slot="db-readout"
      className={cn(
        "inline-block min-w-[8ch] text-right font-mono text-[14px] font-semibold tabular-nums text-ink",
        !active && "text-ink-muted",
        className,
      )}
    >
      {formatted}
    </span>
  );
}
