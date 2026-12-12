"use client";

import { useEffect, useRef } from "react";
import { ShieldAlert } from "lucide-react";
import type { VisionDetection } from "@/lib/api";
import type { Translate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

/**
 * Adapted from `adopt/shadcn-ui-ui/.../ui/alert-dialog.tsx` L183-196
 * (AlertDialogAction/Cancel structure), accented with `--warn-hitl` for the
 * 0.5–0.79 confidence band. Focus moves in on open and returns on close.
 */
export function HitlGuardrailOverlay({
  detection,
  busy,
  t,
  onAdd,
  onIgnore,
  onClose,
}: {
  detection: VisionDetection | null;
  busy: boolean;
  t: Translate;
  onAdd: () => void;
  onIgnore: () => void;
  onClose: () => void;
}): React.JSX.Element | null {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!detection) return undefined;
    restoreRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      restoreRef.current?.focus();
    };
  }, [detection, onClose]);

  if (!detection) return null;

  const pct = Math.round(detection.confidence * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-hud-pill/50 px-6 pb-[calc(24px+env(safe-area-inset-bottom))]"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="hitl-title"
        aria-describedby="hitl-desc"
        data-hitli-overlay="true"
        className="w-full max-w-[432px] rounded-[28px] border-2 border-warn-hitl bg-surface-card p-5 shadow-[0_6px_0_0_#92400E]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-warn-hitl/15 text-warn-hitl">
            <ShieldAlert aria-hidden className="size-6" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <h2
              id="hitl-title"
              className="text-[18px] font-semibold leading-[1.3] text-ink"
            >
              {t("visionHitlTitle")}
            </h2>
            <p id="hitl-desc" className="mt-1 text-[15px] leading-[1.5] text-ink-muted">
              {t("visionHitlBody", {
                label: detection.label,
                area: detection.area,
                pct: String(pct),
              })}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <Button
            type="button"
            variant="primary"
            size="action"
            className="min-h-14 bg-warn-hitl shadow-[0_6px_0_0_#92400E] active:shadow-[0_2px_0_0_#92400E]"
            disabled={busy}
            aria-busy={busy || undefined}
            onClick={onAdd}
          >
            {t("visionAddToList")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="action"
            className="min-h-14"
            disabled={busy}
            onClick={onIgnore}
          >
            {t("visionAllClear")}
          </Button>
        </div>
      </div>
    </div>
  );
}
