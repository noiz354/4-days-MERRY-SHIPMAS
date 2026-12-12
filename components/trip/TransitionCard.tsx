"use client";

import Link from "next/link";
import type { ReactElement } from "react";
import { Camera, CheckCircle2, CircleDashed } from "lucide-react";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { phaseLabel, useLang } from "@/lib/i18n";
import type { PhaseT } from "@/lib/types";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

export type TransitionCardProps = {
  phase: PhaseT;
  next: PhaseT;
  advancing: boolean;
  onAdvance: () => void;
};

/**
 * Empty-queue card: 1 tap moves exactly one Phase forward (`PATCH /phase`).
 * Adapted from animata `status-button` (idle → loading) + `auto-height`.
 * The camera shortcut exists only in ARRIVAL_OFFLOADING / FINAL_SWEEP and
 * makes no API request.
 */
export function TransitionCard({
  phase,
  next,
  advancing,
  onAdvance,
}: TransitionCardProps): ReactElement {
  const { t, lang } = useLang();
  const reduced = usePrefersReducedMotion();
  const showVision =
    phase === "ARRIVAL_OFFLOADING" || phase === "FINAL_SWEEP";

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ duration: reduced ? 0 : 0.25, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <Card className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-action-done/10 text-action-done">
          <CheckCircle2 aria-hidden className="size-7" strokeWidth={2.4} />
        </span>
        <h2 className="text-[24px] font-bold leading-[1.2]">
          {t("tripTransitionTitle")}
        </h2>
        <p className="text-[15px] leading-[1.5] text-ink-muted">
          {t("tripTransitionBody")}
        </p>

        <button
          type="button"
          disabled={advancing}
          onClick={onAdvance}
          aria-live="polite"
          className="mt-1 flex h-[58px] w-full items-center justify-center gap-2 rounded-[16px] bg-action-done text-[16px] font-semibold text-white shadow-[0_5px_0_0_#0E5C3C] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-none disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {advancing ? (
            <CircleDashed aria-hidden className="size-5 animate-spin" />
          ) : null}
          {advancing
            ? t("tripMoving")
            : t("tripTransitionCta", { phase: phaseLabel(lang, next) })}
        </button>

        {showVision ? (
          <Link
            href="/trip/vision"
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-[12px] border border-border-input/40 px-4 text-[13px] font-semibold text-ink",
              "transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2",
            )}
          >
            <Camera aria-hidden className="size-4" strokeWidth={2.4} />
            {t("tripTransitionVision")}
          </Link>
        ) : null}
      </Card>
    </motion.div>
  );
}
