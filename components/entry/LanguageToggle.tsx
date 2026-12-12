"use client";

import { useLang, type Lang } from "@/lib/i18n";

const LANGS: Lang[] = ["en", "id"];

export function LanguageToggle() {
  const { lang, setLang, t } = useLang();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="flex items-center gap-1 rounded-full border border-[#8C867B]/40 bg-surface-card p-1"
    >
      {LANGS.map((value) => {
        const active = lang === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(value)}
            className={
              "flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-[12px] font-semibold uppercase tracking-wide transition-[transform,background-color,color] duration-75 ease-out " +
              (active
                ? "bg-hud-pill text-white"
                : "text-[#2D2D30] hover:bg-action-later")
            }
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}
