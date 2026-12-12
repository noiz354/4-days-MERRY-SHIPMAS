"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useOnlineStatus } from "@/lib/use-online-status";
import type { SessionInfo } from "@/lib/types";

export type EntrySessionState =
  | { status: "loading" }
  | { status: "idle" }
  | { status: "stale" }
  | { status: "error" }
  | { status: "found"; session: SessionInfo };

/**
 * Owns the only side effect of the Entry Screen: `GET /api/session`.
 * Offline skips the gate entirely (brief §2, Offline row).
 */
export function useEntrySession() {
  const online = useOnlineStatus();
  const [result, setResult] = useState<EntrySessionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(0);

  useEffect(() => {
    if (!online) return;
    const run = ++generation.current;
    api.getSession().then(
      (session) => {
        if (run === generation.current) {
          setResult(session ? { status: "found", session } : { status: "idle" });
        }
      },
      (error: unknown) => {
        if (run !== generation.current) return;
        setResult({
          status:
            error instanceof ApiError && error.status === 401 ? "stale" : "error",
        });
      },
    );
  }, [attempt, online]);

  useEffect(() => () => void (generation.current += 1), []);

  const retry = useCallback(() => {
    setResult({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return {
    state: online ? result : ({ status: "idle" } as const),
    online,
    retry,
  };
}
