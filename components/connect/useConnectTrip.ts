"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  api,
  ApiError,
  type ConnectFlags,
  type ConnectPatch,
  type ConnectToggle,
} from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { cacheTrip, readCachedTrip } from "@/lib/offline-queue";
import { clearSession, readSession, type Session } from "@/lib/session";
import type { Member, TripBundle } from "@/lib/types";
import { useOnlineStatus } from "@/lib/use-online-status";
import { useTripEvents } from "@/lib/use-trip-events";

export type ConnectState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      tripId: string;
      code: string;
      members: Member[];
      flags: ConnectFlags;
      offline: boolean;
    };

export type UseConnectTrip = {
  state: ConnectState;
  saving: ConnectToggle | null;
  online: boolean;
  toggle: (key: ConnectToggle, next: boolean) => void;
  retry: () => void;
};

function flagsOf(bundle: TripBundle): ConnectFlags {
  return {
    telegram: Boolean(bundle.trip.telegramConnected),
    miband: Boolean(bundle.trip.mibandEnabled),
  };
}

/** `/connect` side effects: session guard, GET trip, SSE refresh, PATCH connect. */
export function useConnectTrip(): UseConnectTrip {
  const router = useRouter();
  const online = useOnlineStatus();
  const [session] = useState<Session | null>(() => readSession());
  const [state, setState] = useState<ConnectState>({ status: "loading" });
  const [saving, setSaving] = useState<ConnectToggle | null>(null);
  const [attempt, setAttempt] = useState(0);
  const savingRef = useRef<ConnectToggle | null>(null);

  const applyBundle = useCallback((bundle: TripBundle) => {
    setState({
      status: "ready",
      tripId: bundle.trip.id,
      code: bundle.trip.code,
      members: bundle.members,
      flags: flagsOf(bundle),
      offline: false,
    });
  }, []);

  useEffect(() => {
    const active = session;
    if (!active) {
      toast.error(translate(getLang(), "connectNoSession"), {
        duration: Infinity,
      });
      router.replace("/");
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const bundle = await api.getTrip(active.tripId);
        if (cancelled) return;
        if (bundle.me.ageGroup === "KID" || bundle.me.ageGroup === "TODDLER") {
          router.replace("/kid");
          return;
        }
        cacheTrip({
          trip: bundle.trip,
          items: bundle.items,
          cachedAt: new Date().toISOString(),
        });
        applyBundle(bundle);
      } catch (error: unknown) {
        if (cancelled) return;
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 404)
        ) {
          clearSession();
          router.replace("/");
          return;
        }
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/kid");
          return;
        }

        const offline = !window.navigator.onLine;
        if (!offline) {
          setState({ status: "error" });
          return;
        }
        const cached = readCachedTrip(active.tripId);
        const code = cached?.trip.code ?? active.code;
        if (!code) {
          setState({ status: "error" });
          return;
        }
        setState({
          status: "ready",
          tripId: active.tripId,
          code,
          members: [],
          flags: {
            telegram: Boolean(cached?.trip.telegramConnected),
            miband: Boolean(cached?.trip.mibandEnabled),
          },
          offline: true,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyBundle, attempt, router, session]);

  const refresh = useCallback(async () => {
    if (!session) return;
    try {
      applyBundle(await api.getTrip(session.tripId));
    } catch {
      /* keep the last good screen; the next SSE event retries */
    }
  }, [applyBundle, session]);

  useTripEvents({
    tripId: session?.tripId ?? null,
    token: session?.token ?? null,
    enabled: online && state.status === "ready" && !state.offline,
    onEvent: refresh,
  });

  const toggle = useCallback(
    async (key: ConnectToggle, next: boolean) => {
      if (!session || savingRef.current) return;
      savingRef.current = key;
      setSaving(key);
      setState((current) =>
        current.status === "ready"
          ? { ...current, flags: { ...current.flags, [key]: next } }
          : current,
      );

      const patch: ConnectPatch =
        key === "telegram" ? { telegram: next } : { miband: next };
      try {
        const saved = await api.updateConnect(session.tripId, patch);
        setState((current) =>
          current.status === "ready"
            ? {
                ...current,
                flags: { telegram: saved.telegram, miband: saved.miband },
              }
            : current,
        );
      } catch (error: unknown) {
        setState((current) =>
          current.status === "ready"
            ? { ...current, flags: { ...current.flags, [key]: !next } }
            : current,
        );
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/kid");
          return;
        }
        toast.error(
          translate(
            getLang(),
            window.navigator.onLine
              ? "connectSaveFailed"
              : "connectNeedsInternet",
          ),
          { duration: Infinity },
        );
      } finally {
        savingRef.current = null;
        setSaving(null);
      }
    },
    [router, session],
  );

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { state, saving, online, toggle, retry };
}
