"use client";

import { useLang } from "@/lib/i18n";
import { computeDurationDays } from "@/lib/setup-draft";
import { cn } from "@/lib/utils";

/** Departure & check-out, plus the live `durationDays` pill. */
export function SchedulePicker({
  departureAt,
  checkoutAt,
  error,
  onDepartureChange,
  onCheckoutChange,
}: {
  departureAt: string;
  checkoutAt: string;
  error?: string;
  onDepartureChange: (value: string) => void;
  onCheckoutChange: (value: string) => void;
}) {
  const { t } = useLang();
  const days = computeDurationDays(departureAt, checkoutAt);
  const nights = Math.max(0, days - 1);
  const dayLabel =
    days > 0
      ? t(days === 1 ? "durationDay" : "durationDays", {
          days: String(days),
        })
      : "";
  const nightLabel =
    nights > 0
      ? t(nights === 1 ? "durationNight" : "durationNights", {
          nights: String(nights),
        })
      : "";
  const duration =
    days > 0 ? [dayLabel, nightLabel].filter(Boolean).join(" · ") : "—";

  const inputClass = (invalid: boolean) =>
    cn(
      "mt-2 h-14 w-full min-w-0 rounded-[16px] border bg-surface-card px-4 text-[15px] tabular-nums text-ink outline-none",
      "[color-scheme:light] focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
      invalid ? "border-alert-missing" : "border-border-input",
    );

  return (
    <section>
      <div className="space-y-3">
        <div>
          <label
            htmlFor="setup-departure"
            className="text-[13px] font-semibold leading-[1.35]"
          >
            {t("departureLabel")}
          </label>
          <input
            id="setup-departure"
            type="datetime-local"
            value={departureAt}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "schedule-error" : undefined}
            onChange={(event) => onDepartureChange(event.target.value)}
            className={inputClass(Boolean(error))}
          />
        </div>
        <div>
          <label
            htmlFor="setup-checkout"
            className="text-[13px] font-semibold leading-[1.35]"
          >
            {t("checkoutLabel")}
          </label>
          <input
            id="setup-checkout"
            type="datetime-local"
            value={checkoutAt}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "schedule-error" : undefined}
            onChange={(event) => onCheckoutChange(event.target.value)}
            className={inputClass(Boolean(error))}
          />
        </div>
      </div>

      <span
        aria-live="polite"
        className="mt-3 inline-flex min-h-11 items-center rounded-full bg-accent-voice-soft px-3.5 text-[13px] font-semibold tabular-nums text-[#9A3412]"
      >
        {duration}
      </span>

      {error ? (
        <p
          id="schedule-error"
          role="alert"
          className="mt-2 text-[13px] font-medium text-alert-missing"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}
