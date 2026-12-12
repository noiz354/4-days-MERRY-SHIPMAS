"use client";

import dynamic from "next/dynamic";
import { usePowerFeature } from "@/lib/power-features";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

// Power Feature shaderAmbience: lazy, never part of the initial entry bundle.
const EntryShader = dynamic(() => import("./EntryShader"), {
  ssr: false,
  loading: () => null,
});

const MATTE =
  "radial-gradient(120% 80% at 20% 10%, #f6d8be 0%, #f7f6f2 55%, #f7f6f2 100%)";

export function EntryShaderBg() {
  const shaderOn = usePowerFeature("shaderAmbience");
  const reduced = usePrefersReducedMotion();

  if (!shaderOn || reduced) {
    return (
      <div
        aria-hidden
        data-entry-shader="off"
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: MATTE }}
      />
    );
  }

  return (
    <div
      aria-hidden
      data-entry-shader="on"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <EntryShader className="h-full w-full" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(247,246,242,0.66),rgba(247,246,242,0.28)_42%,rgba(247,246,242,0.78))]" />
    </div>
  );
}
