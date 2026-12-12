"use client";

import type { ReactElement } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useLang } from "@/lib/i18n";
import type { Session } from "@/lib/session";
import {
  setScheduleFlag,
  setSettingsPref,
  useSettingsPrefs,
  type SettingsPrefs,
} from "@/lib/settings-prefs";
import { useAlertEscalationSafe } from "./useAlarmTest";
import { PanelHeader } from "./PanelHeader";
import { SettingRow } from "./SettingRow";
import type { AlertLevel } from "@/lib/types";

const SCHEDULE: { key: keyof SettingsPrefs["schedule"]; label: string }[] = [
  { key: "t45", label: "T-45m" },
  { key: "t15", label: "T-15m" },
  { key: "t5", label: "T-5m" },
];

/** Panel 1 + 5: ADHD alarm, escalation, TTS, language, 2-step Leave. */
export function AlarmHardwarePanel({
  session,
}: {
  session: Session | null;
}): ReactElement {
  const { t } = useLang();
  const prefs = useSettingsPrefs();
  const alarm = useAlertEscalationSafe(session);

  const testAlarm = (level: AlertLevel) => {
    void alarm.trigger(level);
  };

  return (
    <>
      <Card aria-labelledby="settings-alarm-title">
        <PanelHeader id="settings-alarm-title" title={t("settingsAlarmPanel")} />
        <div className="flex flex-col gap-3">
          <SettingRow
            id="alarm-enable"
            title={t("settingsAlarmEnable")}
            hint={t("settingsAlarmEnableHint")}
            control={
              <Switch
                id="alarm-enable-ctl"
                aria-label={t("settingsAlarmEnable")}
                checked={prefs.alarmEnabled}
                onCheckedChange={(next) => setSettingsPref("alarmEnabled", next)}
              />
            }
          />
          <SettingRow
            id="alarm-mute"
            title={t("settingsMute")}
            hint={t("settingsMuteHint")}
            control={
              <Switch
                id="alarm-mute-ctl"
                aria-label={t("settingsMute")}
                checked={prefs.muted}
                onCheckedChange={(next) => {
                  setSettingsPref("muted", next);
                  alarm.setGlobalMuted(next);
                }}
              />
            }
          />
          <div className="flex flex-col gap-2 rounded-[16px] border border-border-input/30 px-3 py-2">
            <span id="alarm-schedule" className="text-[15px] font-medium leading-[1.3]">
              {t("settingsSchedule")}
            </span>
            <span className="grid grid-cols-3 gap-2">
              {SCHEDULE.map(({ key, label }) => (
                <span key={key} className="flex min-w-0 flex-col items-center gap-1">
                  <span className="text-[13px] font-semibold tabular-nums">{label}</span>
                  <Switch
                    aria-label={`${t("settingsSchedule")} ${label}`}
                    aria-describedby="alarm-schedule"
                    checked={prefs.schedule[key]}
                    onCheckedChange={(next) => setScheduleFlag(key, next)}
                  />
                </span>
              ))}
            </span>
          </div>
          <SettingRow
            id="tts-toggle"
            title={t("settingsTts")}
            hint={t("settingsTtsHint")}
            control={
              <Switch
                id="tts-toggle-ctl"
                aria-label={t("settingsTts")}
                checked={prefs.ttsReply}
                onCheckedChange={(next) => setSettingsPref("ttsReply", next)}
              />
            }
          />
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={!prefs.alarmEnabled}
              onClick={() => testAlarm(1)}
              className="inline-flex h-[52px] min-h-[52px] w-full items-center justify-center rounded-[16px] bg-action-later px-4 text-[15px] font-semibold text-[#2D2D30] shadow-[0_6px_0_0_#C7C5BE] transition-[transform,box-shadow,background-color] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#C7C5BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {t("settingsTestL1")}
            </button>
            <button
              type="button"
              disabled={!prefs.alarmEnabled}
              onClick={() => testAlarm(2)}
              className="inline-flex h-[52px] min-h-[52px] w-full items-center justify-center rounded-[16px] bg-accent-voice-soft px-4 text-[15px] font-semibold text-[#9A3412] shadow-[0_6px_0_0_#C2410C] transition-[transform,box-shadow,background-color] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#C2410C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {t("settingsTestL2")}
            </button>
            <button
              type="button"
              disabled={!prefs.alarmEnabled}
              onClick={() => testAlarm(3)}
              className="inline-flex h-[52px] min-h-[52px] w-full items-center justify-center rounded-[16px] bg-alert-missing px-4 text-[15px] font-bold text-white shadow-[0_6px_0_0_#991B1B] transition-[transform,box-shadow,background-color] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#991B1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-alert-missing disabled:opacity-60"
            >
              {t("settingsTestL3")}
            </button>
          </div>
        </div>
      </Card>


      {alarm.renderAlarm()}
      {alarm.renderBanner()}
    </>
  );
}
