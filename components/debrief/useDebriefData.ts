"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { getLang, translate } from "@/lib/i18n";
import { clearSession, readSession } from "@/lib/session";
import type { DebriefPayload, TripBundle } from "@/lib/types";

/** Offline snapshot so `/debrief` always renders (brief 15 §2 Offline). */
export type DebriefCache = { bundle: TripBundle; debrief: DebriefPayload };

const CACHE_KEY = "pb.debriefCache";

export type DebriefDataState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; bundle: TripBundle; debrief: DebriefPayload; offline: boolean };

function readCache(tripId: string): DebriefCache | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, DebriefCache> | null;
    const hit = parsed?.[tripId];
    return hit && hit.bundle && hit.debrief ? hit : null;
  } catch {
    return null;
  }
}

function writeCache(tripId: string, cache: DebriefCache): void {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, DebriefCache>) : {};
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ ...(parsed ?? {}), [tripId]: cache }),
    );
  } catch {
    /* storage unavailable: the screen still works for this page view */
  }
}

/**
 * Data seam for `/debrief` (brief 15 §2):
 * - no `pb.session` → `router.replace("/")` with 0 requests;
 * - `401`/`404` → `clearSession()` + `/`;
 * - fetches `getTripDebrief` + `getTrip` in parallel, caches for offline;
 * - `addLearning` saves an extra `FAMILY_EPISODE` via `POST .../memories`.
 */
export function useDebriefData(): {
  state: DebriefDataState;
  retry: () => void;
  addLearning: (content: string) => Promise<boolean>;
} {
  const router = useRouter();
  const [state, setState] = useState<DebriefDataState>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  const sessionRef = useRef(readSession());

  const load = useCallback(async (): Promise<void> => {
    const session = sessionRef.current;
    if (!session) {
      router.replace("/");
      return;
    }
    const tripId = session.tripId;
    try {
      const [debrief, bundle] = await Promise.all([
        api.getTripDebrief(tripId),
        api.getTrip(tripId),
      ]);
      writeCache(tripId, { bundle, debrief });
      setState({ status: "ready", bundle, debrief, offline: false });
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 404)
      ) {
        clearSession();
        router.replace("/");
        return;
      }
      const cached = readCache(tripId);
      if (cached) {
        setState({
          status: "ready",
          bundle: cached.bundle,
          debrief: cached.debrief,
          offline: true,
        });
        return;
      }
      setState({ status: "error" });
    }
  }, [router]);

  useEffect(() => {
    if (!sessionRef.current) {
      router.replace("/");
      return;
    }
    void load();
  }, [load, nonce, router]);

  const retry = useCallback((): void => {
    setState({ status: "loading" });
    setNonce((value) => value + 1);
  }, []);

  const addLearning = useCallback(async (content: string): Promise<boolean> => {
    const session = sessionRef.current;
    const trimmed = content.trim();
    if (!session || trimmed.length === 0) return false;
    try {
      const { memory } = await api.createTripMemory(session.tripId, {
        content: trimmed,
        scope: "FAMILY_EPISODE",
      });
      setState((prev) =>
        prev.status === "ready"
          ? {
              ...prev,
              debrief: {
                ...prev.debrief,
                learnings: [...prev.debrief.learnings, memory.content],
              },
            }
          : prev,
      );
      return true;
    } catch {
      toast.error(translate(getLang(), "debriefAddNoteFailed"));
      return false;
    }
  }, []);

  return { state, retry, addLearning };
}
