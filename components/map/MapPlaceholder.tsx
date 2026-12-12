"use client";

import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { saveDraft } from "@/lib/setup-draft";

/** Temporary map stub: proves the `/setup/3` round-trip until brief 05 lands. */
export function MapPlaceholder() {
  const router = useRouter();

  const confirmDemo = () => {
    saveDraft({
      origin: { name: "Jakarta", lat: -6.2088, lng: 106.8456 },
      destination: { name: "Lembang", lat: -6.8115, lng: 107.6177 },
      stops: [
        {
          name: "Rest Area KM 57",
          lat: -6.7,
          lng: 107.3,
          stopType: "REST_AREA",
        },
      ],
      distanceKm: 154,
      lastStep: 3,
    });
    const target = new URLSearchParams(window.location.search).get("return");
    router.push(target && /^\/(?!\/)/.test(target) ? target : "/setup/3");
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <h1 className="mt-6 text-[24px] font-semibold leading-[1.2]">
        Pick route &amp; stops
      </h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        Map picker placeholder — the full map arrives in brief 05.
      </p>
      <button
        type="button"
        onClick={confirmDemo}
        className="mt-6 inline-flex min-h-14 items-center justify-center gap-2 rounded-[16px] bg-accent-voice px-6 text-[16px] font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
      >
        <MapPin aria-hidden className="size-5" strokeWidth={2.5} />
        Confirm demo route
      </button>
    </main>
  );
}
