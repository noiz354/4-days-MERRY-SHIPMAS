"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Review-before-send sheet for a local Whisper transcript.
 * Shown instead of auto-sending: the local model guesses freely,
 * so the raw hearing stays visible and editable before anything
 * reaches POST /plan/brain-dump.
 */
export function TranscriptReviewOverlay({
  initialText,
  onConfirm,
  onCancel,
}: {
  initialText: string;
  onConfirm: (text: string) => void;
  onCancel: () => void;
}) {
  const { t } = useLang();
  const [draft, setDraft] = useState(initialText);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const trimmed = draft.trim();
  const canConfirm = trimmed.length >= 2;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="transcript-review-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[480px] rounded-t-[24px] bg-bg-canvas p-6 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-xl sm:rounded-[24px]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="transcript-review-title" className="mb-1 text-[20px] font-semibold leading-[1.2]">
          {t("planTranscriptTitle")}
        </h2>
        <p className="mb-4 text-[14px] leading-[1.5] text-ink-muted">{t("planVoiceFallback")}</p>

        <label htmlFor="transcript-review-text" className="text-[13px] font-semibold">
          {t("planDumpPlaceholder")}
        </label>
        <textarea
          id="transcript-review-text"
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={3}
          maxLength={200}
          aria-invalid={!canConfirm || undefined}
          className={cn(
            "mt-2 w-full resize-none rounded-[16px] border bg-surface-card px-4 py-3 text-[16px] text-ink outline-none",
            "focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
            canConfirm ? "border-border-input" : "border-alert-missing",
          )}
        />
        {!canConfirm ? (
          <p role="alert" className="mt-2 text-[13px] font-medium text-alert-missing">
            {t("planVoiceEmpty")}
          </p>
        ) : null}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button type="button" variant="secondary" size="action" className="h-12" onClick={onCancel}>
            {t("planTranscriptCancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="action"
            className="h-12"
            disabled={!canConfirm}
            onClick={() => onConfirm(trimmed)}
          >
            {t("planTranscriptConfirm")}
          </Button>
        </div>
      </div>
    </div>
  );
}
