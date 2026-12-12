"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Adopted from adopt/bentwnghk-speakAI/src/components/install-prompt.tsx.
 * Opt-in only: appears if the browser fires `beforeinstallprompt` and can be dismissed.
 */
export function InstallBanner() {
  const { t } = useLang();
  const [showPrompt, setShowPrompt] = useState(false);
  const deferred = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      deferred.current = event as BeforeInstallPromptEvent;
      setShowPrompt(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const dismiss = useCallback(() => {
    deferred.current = null;
    setShowPrompt(false);
  }, []);

  const promptInstall = useCallback(async () => {
    const event = deferred.current;
    if (!event) return;
    await event.prompt();
    const choice = await event.userChoice;
    if (choice.outcome === "accepted") toast.success(t("installed"));
    dismiss();
  }, [dismiss, t]);

  if (!showPrompt) return null;

  return (
    <div
      data-install-banner
      className="fixed inset-x-6 bottom-4 z-40 mx-auto max-w-[432px] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-center gap-3 rounded-[16px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-voice-soft">
          <Download aria-hidden className="size-5 text-[#9A3412]" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">{t("installTitle")}</p>
          <p className="text-[12px] text-ink-muted">{t("installBody")}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button size="compact" variant="hud" onClick={() => void promptInstall()}>
            {t("installCta")}
          </Button>
          <Button
            size="compact"
            variant="secondary"
            aria-label={t("dismiss")}
            className="min-w-11 px-2 shadow-none active:translate-y-0"
            onClick={dismiss}
          >
            <X aria-hidden className="size-4" strokeWidth={2.5} />
          </Button>
        </div>
      </div>
    </div>
  );
}
