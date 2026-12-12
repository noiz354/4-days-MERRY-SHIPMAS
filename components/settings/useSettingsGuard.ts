"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { ensurePowerFeaturesStored } from "@/lib/power-features";
import { readSession, type Session } from "@/lib/session";
import { useMounted } from "@/lib/use-mounted";

export type SettingsGuard = {
  session: Session | null;
  ready: boolean;
  kidRedirected: boolean;
};

/** ADULT guard + empty-trip mode for `/settings` (brief 13 §2). */
export function useSettingsGuard(): SettingsGuard {
  const router = useRouter();
  const mounted = useMounted();
  const [session] = useState<Session | null>(() => readSession());
  const [kidRedirected, setKidRedirected] = useState(false);
  const [checked, setChecked] = useState(false);
  const started = useRef(false);
  const sessionKnown = useSyncExternalStore(
    () => () => undefined,
    () => session !== null,
    () => false,
  );

  useEffect(() => {
    if (!mounted || started.current) return;
    started.current = true;
    ensurePowerFeaturesStored();
    if (!session) return;
    let cancelled = false;
    void api
      .getTrip(session.tripId)
      .then((bundle) => {
        if (cancelled) return;
        if (bundle.me.ageGroup === "KID" || bundle.me.ageGroup === "TODDLER") {
          setKidRedirected(true);
          router.replace("/kid");
          return;
        }
        setChecked(true);
      })
      .catch(() => {
        if (!cancelled) setChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [mounted, router, session]);

  return { session, ready: mounted && (checked || !sessionKnown), kidRedirected };
}
