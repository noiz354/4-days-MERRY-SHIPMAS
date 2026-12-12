"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Car, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { resumeRoute } from "@/lib/session";
import { EntryHeroCard } from "./EntryHeroCard";
import { EntryShaderBg } from "./EntryShaderBg";
import { EntryStatusStrip } from "./EntryStatusStrip";
import { LanguageToggle } from "./LanguageToggle";
import { ResumeOverlay } from "./ResumeOverlay";
import { useEntrySession } from "./useEntrySession";

/** 01 — Entry Screen: three ways in, language toggle, resume gate. */
export function EntryScreen() {
  const router = useRouter();
  const { t } = useLang();
  const { state, online, retry } = useEntrySession();
  const [busy, setBusy] = useState(false);
  const [resumeDismissed, setResumeDismissed] = useState(false);

  const session = state.status === "found" ? state.session : null;

  const startDemo = useCallback(async () => {
    if (!online) {
      toast.error(t("actionError"), { duration: Infinity });
      return;
    }
    setBusy(true);
    try {
      await api.startDemo();
      router.push("/trip");
    } catch {
      setBusy(false);
      toast.error(t("actionError"), { duration: Infinity });
    }
  }, [online, router, t]);

  return (
    <div className="relative min-h-dvh">
      <EntryShaderBg />
      <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
        <header className="flex h-11 items-center justify-between gap-4">
          <span className="min-w-0 truncate text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            {t("brand")}
          </span>
          <LanguageToggle />
        </header>

        <div className="mt-6">
          <EntryStatusStrip state={state} onRetry={retry} />
        </div>

        <div className="mt-6">
          <EntryHeroCard busy={busy} onDemo={startDemo} />
        </div>

        <Button
          className="mt-6"
          size="action"
          variant="secondary"
          onClick={() => router.push("/setup/1")}
        >
          <Car aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
          {t("ctaStart")}
        </Button>
        <Button
          className="mt-3"
          size="action"
          variant="secondary"
          onClick={() => router.push("/join")}
        >
          <Ticket aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
          {t("ctaJoin")}
        </Button>

        <p className="mt-6 text-[13px] leading-[1.5] text-ink-muted">
          {t("footnote")}
        </p>
      </main>

      {session && online && !resumeDismissed ? (
        <ResumeOverlay
          phase={session.phase}
          onContinue={() => router.push(resumeRoute(session))}
          onClose={() => setResumeDismissed(true)}
        />
      ) : null}
    </div>
  );
}
