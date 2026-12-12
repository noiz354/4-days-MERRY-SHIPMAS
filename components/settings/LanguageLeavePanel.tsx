"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useLang } from "@/lib/i18n";
import { clearSession, type Session } from "@/lib/session";
import { PanelHeader } from "./PanelHeader";

/** Panel 5 — EN/ID switch (`pb.lang`) + 2-step `Leave current trip`. */
export function LanguageLeavePanel({
  session,
}: {
  session: Session | null;
}): ReactElement {
  const router = useRouter();
  const { lang, setLang, t } = useLang();
  const [confirmLeave, setConfirmLeave] = useState(false);

  const leave = () => {
    clearSession();
    router.replace("/");
  };

  return (
      <Card aria-labelledby="settings-language-title">
        <PanelHeader id="settings-language-title" title={t("settingsLanguagePanel")} />
        <div className="flex flex-col gap-3">
          <div
          role="radiogroup"
          aria-label={t("language")}
          className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-border-input/30 px-3 py-2"
          >
          <span id="lang-label" className="text-[15px] font-medium leading-[1.3]">
            {t("language")}
          </span>
          <span className="flex gap-2">
            {(["en", "id"] as const).map((option) => {
              const active = lang === option;
              return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={t(option === "en" ? "settingsLangEn" : "settingsLangId")}
                onClick={() => setLang(option)}
                className={
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-[16px] px-3 text-[13px] font-bold transition-[transform,background-color] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas " +
                  (active
                  ? "bg-hud-pill text-white shadow-[0_4px_0_0_rgba(24,24,27,0.4)] active:translate-y-[2px]"
                  : "bg-action-later text-[#2D2D30] active:translate-y-[2px]")
                }
              >
                {option.toUpperCase()}
              </button>
              );
            })}
          </span>
          </div>

          {session ? (
          confirmLeave ? (
            <div className="flex flex-col gap-2 rounded-[16px] border border-alert-missing/40 bg-alert-missing/5 px-3 py-3">
              <p className="text-[15px] font-semibold">{t("settingsLeaveConfirmQ")}</p>
              <p className="text-[13px] leading-[1.5] text-ink-muted">
              {t("settingsLeaveConfirmBody")}
              </p>
              <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmLeave(false)}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[16px] bg-action-later px-3 text-[13px] font-semibold text-[#2D2D30] shadow-[0_4px_0_0_#C7C5BE] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
              >
                {t("settingsCancel")}
              </button>
              <button
                type="button"
                onClick={leave}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[16px] bg-alert-missing px-3 text-[13px] font-bold text-white shadow-[0_4px_0_0_#991B1B] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
              >
                {t("settingsLeave")}
              </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmLeave(true)}
              className="inline-flex min-h-[52px] w-full items-center justify-center rounded-[16px] bg-alert-missing/10 px-4 text-[15px] font-semibold text-alert-missing transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
            >
              {t("settingsLeave")}
            </button>
          )
          ) : (
          <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
            {t("settingsNoTrip")}
          </p>
          )}
        </div>
      </Card>
  );
}
