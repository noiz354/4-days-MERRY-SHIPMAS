"use client";

import { useEffect } from "react";

/**
 * Adapted from `adopt/jorisre-react-screen-wake-lock/src/use-wake-lock.ts`
 * L13–99: acquire while mounted, re-acquire when the tab returns visible,
 * stay silent (no warn/throw) where the API is unsupported or denied.
 */
export function useWakeLock(enabled = true): void {
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;
    if (!("wakeLock" in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const acquire = async (): Promise<void> => {
      if (disposed || sentinel !== null || document.visibilityState !== "visible") {
        return;
      }
      if (!("wakeLock" in navigator)) return;
      try {
        sentinel = await navigator.wakeLock.request("screen");
        sentinel.addEventListener("release", () => {
          sentinel = null;
        });
      } catch {
        /* Permission/hardware unavailable: the Screen still works. */
      }
    };

    const onVisible = (): void => {
      if (document.visibilityState === "visible") void acquire();
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (sentinel !== null) void sentinel.release().catch(() => undefined);
      sentinel = null;
    };
  }, [enabled]);
}
