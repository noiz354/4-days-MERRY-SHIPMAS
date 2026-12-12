"use client";

import { useEffect } from "react";
import { WifiOff } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { installQueueAutoSync } from "@/lib/offline-queue";
import { useOnlineStatus } from "@/lib/use-online-status";

/**
 * Adopted from adopt/smarts-uz-js-next-pwa-serwist/components/NetworkStatus.tsx,
 * adapted to the contract tokens: a persistent banner instead of a route push,
 * so the Golden Path keeps running offline.
 */
export function OfflineBanner() {
  const { t } = useLang();
  const online = useOnlineStatus();

  useEffect(() => {
    installQueueAutoSync();
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-6 pt-2"
    >
      <div className="flex min-h-11 w-full max-w-[432px] items-center justify-center gap-2 rounded-full bg-hud-pill px-4 py-2 text-[13px] font-medium text-white shadow-[0_6px_16px_rgba(24,24,27,0.18)]">
        <WifiOff aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
        <span>{t("offline")}</span>
      </div>
    </div>
  );
}
