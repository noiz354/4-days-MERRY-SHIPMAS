"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { createXRStore, XR, XRDomOverlay, XROrigin } from "@react-three/xr";
import { toast } from "sonner";
import type { VisionDetection } from "@/lib/api";
import type { Memory } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { WebArBoxes } from "./WebArBoxes";

type WebArTranslate = (key: "visionEnterAr" | "visionExitAr" | "visionSceneHint") => string;

/**
 * Real WebAR scene, pattern from
 * `adopt/pmndrs-xr/examples/handheld-ar/app.tsx` (`createXRStore` + `<XR>` +
 * `XRDomOverlay`). Loaded only via `dynamic(ssr:false)` behind the
 * `WebArErrorBoundary` and the `immersive-ar` probe; the store is created
 * per mount (`useState` initializer) — never a module singleton — and
 * disposed on unmount. `enterAR()` fires only from the button click.
 */
export function WebArScene({
  detections,
  handled,
  memories,
  aspect,
  t,
  onContextLost,
}: {
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  memories: Memory[];
  aspect: number;
  t: Translate | WebArTranslate;
  onContextLost?: () => void;
}): React.JSX.Element {
  const tt = t as WebArTranslate;
  const [store] = useState(() => createXRStore());
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  // Zero leaks: end any live session and destroy the store on unmount.
  useEffect(() => {
    return () => {
      void store.getState().session?.end().catch(() => undefined);
      store.destroy();
    };
  }, [store]);

  // Lost GL context -> caller falls back to Canvas 2D silently.
  useEffect(() => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas || !onContextLost) return undefined;
    const handler = (event: Event): void => {
      event.preventDefault();
      onContextLost();
    };
    canvas.addEventListener("webglcontextlost", handler);
    return () => canvas.removeEventListener("webglcontextlost", handler);
  }, [onContextLost]);

  const enterAr = useCallback((): void => {
    void store
      .enterAR()
      .catch(() => {
        toast.error(tt("visionSceneHint"));
      });
  }, [store, tt]);

  const exitAr = useCallback((): void => {
    void store.getState().session?.end().catch(() => undefined);
  }, [store]);

  return (
    <div
      ref={canvasWrapRef}
      data-webar-scene="true"
      className="pointer-events-none absolute inset-0"
    >
      <Canvas
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
        className="pointer-events-none absolute inset-0"
        camera={{ position: [0, 0, 0], fov: 50 }}
      >
        <XR store={store}>
          <XROrigin position={[0, 0, 0]} />
          <WebArBoxes
            detections={detections}
            handled={handled}
            memories={memories}
            aspect={aspect}
          />
          <XRDomOverlay>
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={exitAr}
                className="pointer-events-auto inline-flex min-h-11 items-center rounded-full bg-hud-pill px-5 text-[13px] font-semibold text-white"
              >
                {tt("visionExitAr")}
              </button>
              <div className="flex max-w-[320px] flex-wrap justify-center gap-1.5">
                {memories.slice(0, 8).map((memory) => (
                  <span
                    key={memory.id}
                    className="max-w-full truncate rounded-full bg-info-weather px-2.5 py-1 text-[12px] font-medium text-white"
                  >
                    {memory.content}
                  </span>
                ))}
              </div>
            </div>
          </XRDomOverlay>
        </XR>
      </Canvas>
      <div className="absolute inset-x-3 bottom-3 flex justify-center">
        <Button
          type="button"
          variant="hud"
          size="compact"
          className="pointer-events-auto min-h-11 px-5 text-white"
          onClick={enterAr}
        >
          {tt("visionEnterAr")}
        </Button>
      </div>
    </div>
  );
}
