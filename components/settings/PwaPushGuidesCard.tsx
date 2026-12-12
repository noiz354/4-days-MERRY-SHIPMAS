"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/ui/status-pill";
import { useLang } from "@/lib/i18n";
import { usePowerFeature } from "@/lib/power-features";
import { useMounted } from "@/lib/use-mounted";
import { PwaGuideExtras } from "./PwaGuideExtras";

const PushSubscribeControl = dynamic(
  () => import("@/components/hardware/PushSubscribeControl"),
  {
    ssr: false,
    loading: () => <div aria-hidden className="min-h-11 rounded-[16px] bg-action-later" />,
  },
);

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isBrave(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { brave?: unknown };
  return typeof nav.brave === "object" && nav.brave !== null;
}

function badgeSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  return "setAppBadge" in navigator && "clearAppBadge" in navigator;
}

/** Panel 4a — Install + iOS/Brave/unsupported guides + App Badge (guarded). */
export function PwaPushGuidesCard(): ReactElement {
  const { t } = useLang();
  const webPush = usePowerFeature("webPush");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed] = useState(() => isStandalone());
  const [iosGuideOpen, setIosGuideOpen] = useState(false);
  const [badgeCount, setBadgeCount] = useState(0);
  const mounted = useMounted();
  const badgeOk = mounted && badgeSupported();
  const brave = isBrave();
  const ios = isIos();

  useEffect(() => {
    const onPrompt = (event: Event) => {
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const install = useCallback(async () => {
    if (!deferred) {
      setIosGuideOpen(true);
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") toast.success(t("installed"));
    setDeferred(null);
  }, [deferred, t]);

  const setBadge = useCallback(async () => {
    if (!badgeSupported()) return;
    try {
      const next = badgeCount + 1;
      await navigator.setAppBadge(next);
      setBadgeCount(next);
    } catch {
      toast.error(t("settingsBadgeUnsupported"));
    }
  }, [badgeCount, t]);

  const clearBadge = useCallback(async () => {
    if (!badgeSupported()) return;
    try {
      await navigator.clearAppBadge();
      setBadgeCount(0);
    } catch {
      toast.error(t("settingsBadgeUnsupported"));
    }
  }, [t]);

  const pushNote = !webPush
    ? t("pushUnsupported")
    : ios && !installed
      ? t("settingsPushInstallFirst")
      : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 rounded-[16px] border border-border-input/30 px-3 py-2">
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-[1.3]">{t("installTitle")}</p>
          <p className="text-[13px] leading-[1.4] text-ink-muted">{t("installBody")}</p>
        </div>
        <span className="flex flex-wrap items-center gap-2">
          <StatusPill online={installed} label={installed ? t("settingsInstalled") : t("settingsBleDisconnected")} waiting={!installed} />
          <Button
            type="button"
            variant="secondary"
            size="compact"
            className="min-h-11"
            disabled={installed}
            onClick={() => void install()}
          >
            {t("settingsInstallApp")}
          </Button>
        </span>
      </div>

      {webPush ? <PushSubscribeControl /> : null}
      {pushNote ? (
        <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
          {pushNote}
        </p>
      ) : null}
      <PwaGuideExtras
        ios={ios}
        brave={brave}
        badgeCount={badgeCount}
        badgeOk={badgeOk}
        iosGuideOpen={iosGuideOpen}
        onToggleIosGuide={() => setIosGuideOpen((open) => !open)}
        onSetBadge={() => void setBadge()}
        onClearBadge={() => void clearBadge()}
      />
    </div>
  );
}
