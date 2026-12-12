"use client";

import type { FormEvent, ReactElement } from "react";
import { Send } from "lucide-react";
import { useLang } from "@/lib/i18n";

export type VoiceFallbackPanelProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: (text: string) => void;
  onCloseToThumbDeck: () => void;
  busy: boolean;
  offline: boolean;
  reasonMessage: string | null;
};

/**
 * Conditional fallback panel shown on denied/unavailable mic, 8s STT timeout,
 * or `POST /voice` failure: preserves last captured transcript + 1-tap chips.
 */
export function VoiceFallbackPanel({
  draft,
  onDraftChange,
  onSubmit,
  onCloseToThumbDeck,
  busy,
  offline,
  reasonMessage,
}: VoiceFallbackPanelProps): ReactElement {
  const { t } = useLang();
  const canSend = !busy && draft.trim().length >= 2;
  const quickChips = [t("pttChipMemory"), t("pttChipAddItem"), t("pttChipStop")];

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSend) return;
    onSubmit(draft);
  };

  return (
    <div
      data-slot="voice-fallback-panel"
      className="mt-3 flex flex-col gap-3 rounded-[16px] border border-border-input/40 bg-bg-canvas p-3"
    >
      <p className="text-[13px] font-medium text-ink">
        {reasonMessage ?? t("pttFallbackHint")}
      </p>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={t("pttFallbackHint")}
          aria-label={t("pttFallbackHint")}
          disabled={busy}
          className="h-11 min-w-0 flex-1 rounded-[12px] border border-border-input bg-surface-card px-3 text-[15px] text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[12px] bg-accent-voice px-4 text-[13px] font-semibold text-white shadow-[0_3px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out enabled:active:translate-y-[2px] enabled:active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          <Send aria-hidden className="size-4" strokeWidth={2.2} />
          <span>{t("pttSend")}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={busy}
            onClick={() => {
              onDraftChange(chip);
              onSubmit(chip);
            }}
            className="min-h-11 rounded-full border border-border-input/50 bg-surface-card px-3.5 py-2 text-left text-[13px] font-medium text-ink transition-[transform,box-shadow] duration-75 ease-out hover:bg-accent-voice-soft hover:text-[#9A3412] enabled:active:translate-y-[2px] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
          >
            {chip}
          </button>
        ))}
      </div>

      {offline ? (
        <button
          type="button"
          onClick={onCloseToThumbDeck}
          className="min-h-11 w-full rounded-[12px] bg-action-later px-4 text-[13px] font-semibold text-[#2D2D30] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {t("pttUseThumbDeck")}
        </button>
      ) : null}
    </div>
  );
}
