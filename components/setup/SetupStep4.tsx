"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, type FlashbackResult, type WeatherSummary } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { useOnlineStatus } from "@/lib/use-online-status";
import {
  CANONICAL_SNACKS,
  clearDraft,
  loadDraft,
  saveDraft,
  type SetupDraft,
} from "@/lib/setup-draft";
import { clearSession, readSession, saveSession } from "@/lib/session";
import { withTripId } from "@/lib/trip-url";
import { Button } from "@/components/ui/button";
import { StepShell } from "./StepShell";
import { FlashbackCard } from "./FlashbackCard";
import { WeatherPreviewCard } from "./WeatherPreviewCard";
import { SnackPicker } from "./SnackPicker";

function isComplete(d: SetupDraft): boolean {
  return Boolean(
    d.familyName && d.displayName && d.role && Array.isArray(d.members) &&
    d.origin && d.destination && d.departureAt && d.checkoutAt && d.vehicleType,
  );
}

function subscribeNoop() { return () => undefined; }

export function SetupStep4() {
  const { t } = useLang();
  const router = useRouter();
  const online = useOnlineStatus();
  const [draft, setDraft] = useState<SetupDraft | null>(null);
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [weatherError, setWeatherError] = useState(false);
  const [flashback, setFlashback] = useState<FlashbackResult | null>(null);
  const [flashLoading, setFlashLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const fetchedRef = useRef(false);
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const loadPreview = useCallback(async (d: SetupDraft) => {
    setFlashLoading(true);
    setWeatherError(false);
    const [w, f] = await Promise.allSettled([
      api.getWeather(d.origin?.name ?? "", d.destination?.name ?? ""),
      api.getPreTripFlashback(d.familyName, d.destination?.name ?? ""),
    ]);
    if (w.status === "fulfilled") setWeather(w.value);
    else setWeatherError(true);
    if (f.status === "fulfilled") setFlashback(f.value);
    setFlashLoading(false);
  }, []);

  useEffect(() => {
    if (!mounted || fetchedRef.current) return;
    fetchedRef.current = true;
    const d = loadDraft();
    // Defer to avoid setState-in-effect lint: run after paint.
    const id = requestAnimationFrame(() => {
      setDraft(d);
      // The flashback (incl. the jury past-trip list) must load even when a
      // session exists — otherwise a returning demo visitor never sees the
      // >= 200 seeded trips. The session check below only guards stale drafts.
      if (isComplete(d)) void loadPreview(d);
      const sess = readSession();
      if (sess) {
        void api.getTrip(sess.tripId).then(
          () => undefined,
          (err: unknown) => {
            const code = (err as { code?: string })?.code;
            if (code === "TRIP_NOT_FOUND" || code === "INVALID_TOKEN" || code === "NO_TOKEN") clearSession();
          },
        );
      }
    });
    return () => cancelAnimationFrame(id);
  }, [mounted, loadPreview]);

  if (!draft) {
    return (
      <StepShell step={4} onPrev={() => router.push("/setup/3")} onNext={() => undefined} busy>
        <h1 className="text-[24px] font-semibold leading-[1.2]">{t("step4Title")}</h1>
      </StepShell>
    );
  }

  const complete = isComplete(draft);
  const toggleSnack = (key: string) => {
    const next = CANONICAL_SNACKS.filter((s) =>
      s === key ? !draft.snacks.includes(s) : draft.snacks.includes(s),
    ) as string[];
    setDraft(saveDraft({ snacks: next }));
  };
  const setTelegram = (value: boolean) => setDraft(saveDraft({ telegram: value }));

  const submit = async () => {
    if (inFlight.current || !complete || !online) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const result = await api.createTrip({
        familyName: draft.familyName,
        member: { displayName: draft.displayName, role: draft.role, ageGroup: "ADULT" },
        members: draft.members.map((m) => ({
          displayName: m.displayName, role: m.role, ageGroup: m.ageGroup, specialNeeds: m.specialNeeds,
        })),
        origin: draft.origin as { name: string },
        destination: draft.destination as { name: string },
        departureAt: draft.departureAt,
        checkoutAt: draft.checkoutAt,
        vehicleType: draft.vehicleType,
        distanceKm: draft.distanceKm,
        telegram: draft.telegram,
        snacks: CANONICAL_SNACKS.filter((s) => draft.snacks.includes(s)) as string[],
      });
      saveSession({ tripId: result.tripId, code: result.code, token: result.token });
      clearDraft();
      router.push(withTripId("/connect", result.tripId));
    } catch {
      toast.error(t("actionError"));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <StepShell
      step={4}
      onPrev={() => router.push("/setup/3")}
      onNext={() => void submit()}
      nextLabel={busy ? t("creatingTrip") : t("createTripCta")}
      busy={busy || !complete || !online}
    >
      <div aria-busy={busy || undefined} className="space-y-4">
        <h1 className="text-[24px] font-semibold leading-[1.2]">{t("step4Title")}</h1>
        {!complete ? (
          <section className="rounded-[20px] border border-border-input/30 bg-bg-canvas p-5">
            <p className="text-[15px] text-ink-muted">{t("draftIncomplete")}</p>
            <Button type="button" variant="primary" size="action" className="mt-4 min-h-11 w-full" onClick={() => router.push("/setup/1")}>
              {t("goStep1")}
            </Button>
          </section>
        ) : null}
        <FlashbackCard flashback={flashback} loading={flashLoading} />
        <WeatherPreviewCard weather={weather} error={weatherError} onRetry={() => void loadPreview(draft)} />
        <SnackPicker snacks={draft.snacks} telegram={draft.telegram} onToggle={toggleSnack} onTelegram={setTelegram} />
        <section className="rounded-[20px] border border-border-input/30 bg-bg-canvas p-5 text-[14px] text-ink-muted">
          <h2 className="text-[17px] font-semibold text-ink">{t("summaryTitle")}</h2>
          <p className="mt-2 tabular-nums">
            {draft.familyName} · {draft.members.length + 1} · {draft.origin?.name ?? ""} → {draft.destination?.name ?? ""}
          </p>
          <p className="tabular-nums">{draft.departureAt} → {draft.checkoutAt} · {draft.vehicleType}</p>
        </section>
        {!online ? <p role="status" className="text-[14px] text-ink-muted">{t("offlineNote")}</p> : null}
      </div>
    </StepShell>
  );
}
