"use client";

import type { ReactElement, ReactNode } from "react";
import { booleanLabel } from "./setting-labels";
import { useLang } from "@/lib/i18n";

/**
 * ntfy `Pref` row adapted to Tailwind 4 + tokens (brief 13 mandate 1):
 * one `min-h-[52px]` touch row = label + 1-line muted hint + the control.
 */
export function SettingRow({
  id,
  title,
  hint,
  control,
}: {
  id: string;
  title: string;
  hint?: string;
  control: ReactNode;
}): ReactElement {
  return (
    <div
      role="row"
      className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3 py-2"
    >
      <div className="min-w-0">
        <label id={id} htmlFor={`${id}-ctl`} className="text-[15px] font-medium leading-[1.3]">
          {title}
        </label>
        {hint ? (
          <p className="text-[13px] leading-[1.4] text-ink-muted">{hint}</p>
        ) : null}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

/** `ON / OFF` switch (Power Features are stored booleans; show the words). */
export function PowerRow({
  id,
  title,
  hint,
  on,
}: {
  id: string;
  title: string;
  hint: string;
  on: boolean;
}): ReactElement {
  const { t } = useLang();
  return (
    <div
      role="row"
      className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3 py-2"
    >
      <div className="min-w-0">
        <span id={id} className="text-[15px] font-medium leading-[1.3]">
          {title}
        </span>
        <p className="text-[13px] leading-[1.4] text-ink-muted">{hint}</p>
      </div>
      <span
        role="status"
        aria-live="polite"
        className={
          "inline-flex min-h-8 min-w-[52px] items-center justify-center rounded-full px-2.5 text-[12px] font-bold tabular-nums " +
          (on
            ? "bg-action-done text-white"
            : "bg-action-later text-[#2D2D30]")
        }
      >
        {booleanLabel(on, t("tripDemo"))}
      </span>
    </div>
  );
}
