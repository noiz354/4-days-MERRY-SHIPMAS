"use client";

import type { ReactElement } from "react";
import { Settings } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useOnlineStatus } from "@/lib/use-online-status";
import { AlarmHardwarePanel } from "./AlarmHardwarePanel";
import { BluetoothSyncPanel } from "./BluetoothSyncPanel";
import { LanguageLeavePanel } from "./LanguageLeavePanel";
import { PlatformPwaPanel } from "./PlatformPwaPanel";
import { PowerFeaturesPanel } from "./PowerFeaturesPanel";
import { useSettingsGuard } from "./useSettingsGuard";
import { cn } from "@/lib/utils";

/**
 * 13 — `/settings` shell: ADULT guard, empty-trip mode, five grouped panels.
 * Panels keep working without a session; only trip-bound rows degrade to the
 * "No active trip yet" notice (brief 13 §2 Empty state).
 */
export function SettingsScreen(): ReactElement {
  const { t } = useLang();
  const online = useOnlineStatus();
  const { session, ready, kidRedirected } = useSettingsGuard();

  if (!ready || kidRedirected) {
    return (
      <main
        aria-busy="true"
        className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-8 pt-6"
      />
    );
  }

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(32px+env(safe-area-inset-bottom))] pt-6",
        !online && "pt-16",
      )}
    >
      <header className="mb-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-voice-soft">
            <Settings aria-hidden className="size-5 text-[#9A3412]" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-[24px] font-semibold leading-[1.2]">{t("settingsTitle")}</h1>
            <p className="mt-1 text-[15px] leading-[1.5] text-ink-muted">
              {t("settingsSubtitle")}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-4">
        <AlarmHardwarePanel session={session} />
        <BluetoothSyncPanel session={session} />
        <PowerFeaturesPanel />
        <PlatformPwaPanel />
        <LanguageLeavePanel session={session} />
      </div>
    </main>
  );
}
