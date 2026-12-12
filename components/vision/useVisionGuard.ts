"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type VisionContext } from "@/lib/api";
import { buildSamplePhotoDataUrl } from "@/lib/vision-geometry";
import { clearSession, readSession, type Session } from "@/lib/session";

export type VisionGuardStatus = "loading" | "ready" | "error";

export type VisionGuard = {
  status: VisionGuardStatus;
  session: Session | null;
  tripId: string | null;
  meId: string | null;
  phaseContext: VisionContext | null;
  demoSample: boolean;
};

function parseContext(raw: string | null): VisionContext | null {
  return raw === "VEHICLE_OFFLOAD" || raw === "ROOM_CHECKOUT" ? raw : null;
}

/**
 * Mount/role/Phase guard chain for `/trip/vision` (brief 11 §1), mirroring
 * `useTripController`/`usePlanState`: no session → `/` (0 requests);
 * `401`/`404` → `clearSession()` + `/`; `KID`/`TODDLER`/`403` → `/kid`.
 * Context resolves from `?context=&sample=1` (demo override) or from Phase
 * (`ARRIVAL_OFFLOADING`→vehicle, `FINAL_SWEEP`→room); any other Phase
 * redirects to `/trip` with 0 vision requests.
 */
export function useVisionGuard(): VisionGuard {
  const router = useRouter();
  const [session] = useState<Session | null>(() => readSession());
  const [status, setStatus] = useState<VisionGuardStatus>("loading");
  const [tripId, setTripId] = useState<string | null>(null);
  const [meId, setMeId] = useState<string | null>(null);
  const [phaseContext, setPhaseContext] = useState<VisionContext | null>(null);
  const [demoSample, setDemoSample] = useState(false);

  useEffect(() => {
    if (session === null) {
      router.replace("/");
      return undefined;
    }
    let cancelled = false;
    void (async () => {
      try {
        const bundle = await api.getTrip(session.tripId);
        if (cancelled) return;
        if (bundle.me.ageGroup === "KID" || bundle.me.ageGroup === "TODDLER") {
          router.replace("/kid");
          return;
        }
        const params = new URLSearchParams(window.location.search);
        const demoContext = parseContext(params.get("context"));
        const sample = params.get("sample") === "1";
        let resolved: VisionContext | null = null;
        if (demoContext && sample) {
          resolved = demoContext;
        } else if (bundle.trip.phase === "ARRIVAL_OFFLOADING") {
          resolved = "VEHICLE_OFFLOAD";
        } else if (bundle.trip.phase === "FINAL_SWEEP") {
          resolved = "ROOM_CHECKOUT";
        }
        if (resolved === null) {
          router.replace("/trip");
          return;
        }
        setPhaseContext(resolved);
        setTripId(bundle.trip.id);
        setMeId(bundle.me.id);
        setDemoSample(sample && demoContext !== null);
        if (sample && demoContext) {
          // Jury demo: preload the deterministic sample frame (no request).
          buildSamplePhotoDataUrl(demoContext);
        }
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 403) {
          router.replace("/kid");
          return;
        }
        if (
          error instanceof ApiError &&
          (error.status === 401 || error.status === 404)
        ) {
          clearSession();
          router.replace("/");
          return;
        }
        setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, session]);

  return { status, session, tripId, meId, phaseContext, demoSample };
}
