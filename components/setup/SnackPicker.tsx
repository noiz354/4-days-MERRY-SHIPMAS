"use client";

import { useLang } from "@/lib/i18n";

const ICONS: Record<string, string> = { susu: "🥛", buah: "🍎", snack_gurih: "🍘" };

type Props = {
  snacks: string[];
  telegram: boolean;
  onToggle: (key: string) => void;
  onTelegram: (value: boolean) => void;
};

export function SnackPicker({ snacks, telegram, onToggle, onTelegram }: Props) {
  const { t } = useLang();
  const items = [
    { key: "susu", label: t("snackSusu") },
    { key: "buah", label: t("snackBuah") },
    { key: "snack_gurih", label: t("snackGurih") },
  ];
  return (
    <section>
      <h2 className="text-[17px] font-semibold">{t("snackTitle")}</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {items.map((s) => {
          const active = snacks.includes(s.key);
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(s.key)}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-[16px] border px-2 py-2 text-center text-[13px] font-medium"
              style={active ? { borderColor: "var(--accent-voice)", background: "var(--accent-voice-soft)" } : undefined}
            >
              <span aria-hidden className="text-[20px] leading-none">{ICONS[s.key]}</span>
              {s.label}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-[16px] border border-border-input/30 bg-bg-canvas px-4 py-3">
        <span className="text-[15px]">{t("telegramTitle")}</span>
        <button
          type="button"
          role="switch"
          aria-checked={telegram}
          aria-label={t("telegramTitle")}
          onClick={() => onTelegram(!telegram)}
          className="min-h-11 min-w-11 rounded-full px-2 text-[13px] font-semibold"
        >
          {telegram ? "ON" : "OFF"}
        </button>
      </div>
      <button type="button" onClick={() => onTelegram(false)} className="mt-2 min-h-11 text-[14px] font-medium text-ink-muted underline">
        {t("skipForNow")}
      </button>
    </section>
  );
}
