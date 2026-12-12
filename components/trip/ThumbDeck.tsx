"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { Camera, Mic } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type ThumbDeckProps = {
  onDone: () => void;
  onLater: () => void;
  disabled?: boolean;
  /** Seam for 10b: hold/pointer/keyboard handlers land on the PTT button. */
  talkProps?: ButtonHTMLAttributes<HTMLButtonElement>;
};

/**
 * Zone 3. Row 1 = 50/50 LATER/DONE (58 px, hard 5 px shadow, 4 px press),
 * Row 2 = 74 px PTT + 58 px camera. Tap targets always mirror the swipe.
 */
export function ThumbDeck({
  onDone,
  onLater,
  disabled = false,
  talkProps,
}: ThumbDeckProps): ReactElement {
  const { t } = useLang();
  const talkClassName = talkProps?.className;

  return (
    <div className="pb-4">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={onLater}
          className="h-[58px] rounded-[16px] bg-action-later text-[16px] font-semibold text-[#2D2D30] shadow-[0_5px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {t("tripLater")}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onDone}
          className="h-[58px] rounded-[16px] bg-action-done text-[16px] font-semibold text-white shadow-[0_5px_0_0_#0E5C3C] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          {t("tripDone")}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-[1fr_74px_1fr] items-center">
        <span aria-hidden />
        <button
          type="button"
          aria-label={t("tripHoldToTalk")}
          {...talkProps}
          onClick={
            talkProps?.onClick ??
            (() => toast.info(t("tripTalkSoon")))
          }
          className={cn(
            "flex size-[74px] items-center justify-center rounded-full bg-accent-voice text-white shadow-[0_5px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
            talkClassName,
          )}
        >
          <Mic aria-hidden className="size-6" strokeWidth={2.4} />
          <span className="sr-only">{t("tripHoldToTalk")}</span>
        </button>
        <Link
          href="/trip/vision"
          aria-label={t("tripOpenVision")}
          title={t("tripOpenVision")}
          className="flex size-[58px] items-center justify-center justify-self-end rounded-full bg-action-camera text-white shadow-[0_5px_0_0_#111113] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <Camera aria-hidden className="size-5" strokeWidth={2.4} />
        </Link>
      </div>
    </div>
  );
}
