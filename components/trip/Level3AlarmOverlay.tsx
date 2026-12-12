"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { BellOff, BellRing, MapPin, ShieldAlert, User } from "lucide-react";
import { IconRipple } from "@/components/ui/icon-ripple";
import { useLang } from "@/lib/i18n";
import { isPowerFeatureEnabled } from "@/lib/power-features";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useOnlineStatus } from "@/lib/use-online-status";
import { cn } from "@/lib/utils";
import type { AlertPayload } from "@/lib/alert-wire";

const AlarmShaderBackdrop = dynamic(() => import("./AlarmShaderBackdrop"), {
  ssr: false,
});

export type Level3AlarmOverlayProps = {
  alert: AlertPayload;
  muted: boolean;
  onToggleMute: () => void;
  /** The ONLY close path: giant CTA (or its item/Vision hand-off). */
  onAcknowledge: () => void;
};

/**
 * Artboard 17 — ADHD Wake-Up takeover. Dismiss gate adapted from
 * `adopt/shadcnblocks-kibo/.../ui/dialog.tsx` L47–81 (`onEscapeKeyDown`) and
 * `adopt/imskyleen-animate-ui/.../drawer.tsx` L1059–1063 (`dismissible: false`):
 * there is deliberately no backdrop handler and Escape is swallowed.
 */
export function Level3AlarmOverlay({
  alert,
  muted,
  onToggleMute,
  onAcknowledge,
}: Level3AlarmOverlayProps): ReactElement {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const online = useOnlineStatus();
  const [shaderOn] = useState(() => isPowerFeatureEnabled("shaderAmbience"));
  const primary = useRef<HTMLButtonElement>(null);
  const still = muted || reduced;

  useEffect(() => {
    primary.current?.focus();
    const swallow = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      // aria-modal: keep Tab inside the takeover's two controls.
      if (event.key !== "Tab") return;
      const root = primary.current?.parentElement;
      const focusable = root?.querySelectorAll<HTMLElement>("button, a[href]");
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (first === undefined || last === undefined) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", swallow, true);
    return () => document.removeEventListener("keydown", swallow, true);
  }, []);

  const itemName = alert.itemName ?? alert.message;
  const meta = [
    alert.ownerName === null ? null : { icon: User, text: alert.ownerName },
    alert.locationNote === null ? null : { icon: MapPin, text: alert.locationNote },
  ].filter((entry): entry is { icon: typeof User; text: string } => entry !== null);

  return (
    <div
      data-slot="level3-alarm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level3-alarm-title"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-alert-missing text-white"
    >
      {shaderOn ? (
        <div className={still ? "absolute inset-0 opacity-70" : "pb-alarm-pulse absolute inset-0"}>
          <AlarmShaderBackdrop active={!still} />
        </div>
      ) : (
        <div className={still ? "absolute inset-0 bg-alert-missing" : "pb-alarm-pulse absolute inset-0"} />
      )}

      <div className="relative flex min-h-0 flex-1 flex-col px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-[calc(16px+env(safe-area-inset-top))]">
        <div className={cn("flex items-start gap-3", !online && "mt-12")}>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={t("alertMute")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-[#991B1B] text-white transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-alert-missing"
          >
            {muted ? (
              <BellOff aria-hidden className="size-5" strokeWidth={2.4} />
            ) : (
              <BellRing aria-hidden className="size-5" strokeWidth={2.4} />
            )}
          </button>
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#991B1B] px-3 text-[12px] font-bold uppercase tracking-[0.04em] tabular-nums">
            <ShieldAlert aria-hidden className="size-4" strokeWidth={2.6} />
            {t("alertL3Badge")}
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
          <IconRipple icon={ShieldAlert} size={56} active={!still} />
          <h1
            id="level3-alarm-title"
            className="max-w-[18ch] text-[24px] font-bold leading-[1.2]"
          >
            {itemName}
          </h1>
          {meta.length > 0 ? (
            <ul className="flex flex-col items-center gap-1.5 text-[15px] font-medium">
              {meta.map(({ icon: Icon, text }) => (
                <li key={text} className="inline-flex items-center gap-1.5">
                  <Icon aria-hidden className="size-4" strokeWidth={2.4} />
                  {text}
                </li>
              ))}
            </ul>
          ) : null}
          {alert.title.length > 0 && alert.title !== itemName ? (
            <p className="max-w-[30ch] text-[13px] leading-[1.5] text-white/85">
              {alert.title}
            </p>
          ) : null}
          {muted ? (
            <p role="status" className="text-[13px] font-semibold text-white/90">
              {t("alertMutedNote")}
            </p>
          ) : null}
        </div>

        <button
          ref={primary}
          type="button"
          onClick={onAcknowledge}
          data-slot="alarm-ack"
          className="min-h-[68px] w-full shrink-0 rounded-[16px] bg-white px-6 text-[16px] font-bold text-[#991B1B] shadow-[0_6px_0_0_#7F1D1D] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#7F1D1D] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7F1D1D] focus-visible:ring-inset"
        >
          {t("alertL3Cta")}
        </button>
      </div>
    </div>
  );
}
