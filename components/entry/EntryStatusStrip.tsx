"use client";

import { useLang } from "@/lib/i18n";
import type { EntrySessionState } from "./useEntrySession";

/**
 * The one conditional strip under the header: checking, error with retry,
 * or expired session. Renders nothing in the happy paths.
 */
export function EntryStatusStrip({
  state,
  onRetry,
}: {
  state: EntrySessionState;
  onRetry: () => void;
}) {
  const { t } = useLang();

  if (state.status === "loading") {
    return (
      <p role="status" aria-live="polite" className="text-[12px] leading-[1.3] text-ink-muted">
        {t("loading")}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <div
        role="alert"
        className="flex min-h-14 items-center justify-between gap-3 rounded-[16px] bg-alert-missing py-2 pl-4 pr-2 text-white"
      >
        <p className="min-w-0 text-[13px] font-medium leading-[1.35]">
          {t("error")}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 shrink-0 rounded-[12px] bg-white/15 px-4 text-[13px] font-semibold text-white transition-[background-color] duration-75 ease-out hover:bg-white/25"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  if (state.status === "stale") {
    return (
      <div className="flex min-h-14 items-center justify-between gap-3 rounded-[16px] border border-[#948F86]/40 bg-surface-card py-2 pl-4 pr-2">
        <p className="min-w-0 text-[13px] font-medium leading-[1.35]">
          {t("staleError")}
        </p>
        <a
          href="/join"
          className="min-h-11 shrink-0 rounded-[12px] px-4 text-[13px] font-semibold leading-[44px] text-[#9A3412] underline decoration-2 underline-offset-4"
        >
          {t("staleLink")}
        </a>
      </div>
    );
  }

  return null;
}
