"use client";

import type { ReactElement } from "react";
import { useLang } from "@/lib/i18n";

export type KidThumbDeckProps = {
  readOnly: boolean;
  busy: boolean;
  onDone: () => void;
  onLater: () => void;
};

/**
 * Kid Thumb Deck: two 68 px token buttons (`--action-later` / `--action-done`).
 * TODDLER branch renders a permanently disabled DONE! + `role="note"` and
 * never renders LATER in the DOM (0 write requests even when tapped).
 */
export function KidThumbDeck({
  readOnly,
  busy,
  onDone,
  onLater,
}: KidThumbDeckProps): ReactElement {
  const { t } = useLang();

  if (readOnly) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          disabled
          aria-disabled="true"
          className="min-h-[68px] w-full rounded-[18px] bg-action-done text-[18px] font-bold text-white shadow-[0_5px_0_0_#0E5C3C] disabled:opacity-60"
        >
          {t("kidDone")}
        </button>
        <p
          role="note"
          className="text-center text-[15px] font-medium leading-[1.4] text-[#9A3412]"
        >
          {t("kidAskParents")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3" aria-busy={busy || undefined}>
      <button
        type="button"
        disabled={busy}
        onClick={onLater}
        className="min-h-[68px] w-full rounded-[18px] bg-action-later text-[18px] font-bold text-[#2D2D30] shadow-[0_5px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        {t("tripLater")}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onDone}
        className="min-h-[68px] w-full rounded-[18px] bg-action-done text-[18px] font-bold text-white shadow-[0_5px_0_0_#0E5C3C] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        {t("kidDone")}
      </button>
    </div>
  );
}
