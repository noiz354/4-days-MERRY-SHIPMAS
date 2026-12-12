"use client";

import { useSyncExternalStore } from "react";

/** Local-only `/settings` preferences (no network): `pb.settingsPrefs`. */
export type SettingsPrefs = {
  /** Gates the Level 3 takeover + Web Audio loop from Panel 1. */
  alarmEnabled: boolean;
  /** Any muted level is silent; the matching Overlay still shows. */
  muted: boolean;
  /** Escalation schedule multipliers before departure — display only here. */
  schedule: { t45: boolean; t15: boolean; t5: boolean };
  /** Spoken (TTS) trip-voice replies. */
  ttsReply: boolean;
};

export const DEFAULT_SETTINGS_PREFS: SettingsPrefs = {
  alarmEnabled: true,
  muted: false,
  schedule: { t45: true, t15: true, t5: true },
  ttsReply: true,
};

const KEY = "pb.settingsPrefs";
const listeners = new Set<() => void>();
let cached: SettingsPrefs | null = null;

function readPrefs(): SettingsPrefs {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    const stored = raw ? (JSON.parse(raw) as Partial<SettingsPrefs>) : {};
    const schedule =
      stored.schedule && typeof stored.schedule === "object"
        ? { ...DEFAULT_SETTINGS_PREFS.schedule, ...stored.schedule }
        : DEFAULT_SETTINGS_PREFS.schedule;
    cached = {
      alarmEnabled:
        typeof stored.alarmEnabled === "boolean"
          ? stored.alarmEnabled
          : DEFAULT_SETTINGS_PREFS.alarmEnabled,
      muted:
        typeof stored.muted === "boolean"
          ? stored.muted
          : DEFAULT_SETTINGS_PREFS.muted,
      schedule,
      ttsReply:
        typeof stored.ttsReply === "boolean"
          ? stored.ttsReply
          : DEFAULT_SETTINGS_PREFS.ttsReply,
    };
  } catch {
    cached = DEFAULT_SETTINGS_PREFS;
  }
  return cached;
}

function persist(): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    /* storage unavailable: keep in-memory state */
  }
  listeners.forEach((listener) => listener());
}

/** Re-reads localStorage so a fresh mount never shows defaults over saved prefs. */
export function getSettingsPrefs(): SettingsPrefs {
  return readPrefs();
}

export function setSettingsPref<K extends keyof SettingsPrefs>(
  key: K,
  value: SettingsPrefs[K],
): void {
  cached = { ...readPrefs(), [key]: value };
  persist();
}

export function setScheduleFlag(
  key: keyof SettingsPrefs["schedule"],
  on: boolean,
): void {
  const current = readPrefs();
  cached = {
    ...current,
    schedule: { ...current.schedule, [key]: on },
  };
  persist();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSettingsPrefs(): SettingsPrefs {
  return useSyncExternalStore(subscribe, readPrefs, () => DEFAULT_SETTINGS_PREFS);
}
