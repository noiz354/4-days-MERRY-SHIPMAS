"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import type { PhaseT } from "@/lib/types";

function formatPhase(phase: PhaseT) {
  const words = phase.toLowerCase().split("_");
  return words
    .map((word, index) => (index === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}

export function ResumeOverlay({
  phase,
  onContinue,
  onClose,
}: {
  phase: PhaseT;
  onContinue: () => void;
  onClose: () => void;
}) {
  const { t } = useLang();
  const panel = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    primary.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = panel.current?.querySelectorAll<HTMLElement>("button");
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={onClose}
        className="pb-backdrop-enter absolute inset-0 cursor-default bg-[rgba(35,35,37,0.6)]"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        aria-describedby="resume-body"
        className="pb-sheet-enter relative z-10 mx-6 mb-[calc(16px+env(safe-area-inset-bottom))] w-[calc(100%-48px)] max-w-[432px] rounded-[28px] border border-[#948F86]/40 bg-surface-card p-6 shadow-[0_6px_0_0_#D4CFC5,0_16px_40px_rgba(24,24,27,0.24)]"
      >
        <h2 id="resume-title" className="text-[20px] font-semibold leading-[1.25]">
          {t("overlayTitle")}
        </h2>
        <p id="resume-body" className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
          {t("overlayBodyNoDestination", { phase: formatPhase(phase) })}
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Button ref={primary} variant="primary" size="action" onClick={onContinue}>
            {t("overlayContinue")}
          </Button>
          <Button variant="secondary" size="action" onClick={onClose}>
            {t("overlayLater")}
          </Button>
        </div>
      </div>
    </div>
  );
}
