"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { api, type VisionDetection } from "@/lib/api";
import type { Translate } from "@/lib/i18n";
import type { Memory } from "@/lib/types";
import { WebArErrorBoundary } from "./WebArErrorBoundary";

// Strictly lazy: three.js/@react-three/xr never enter the first-load bundle;
// this chunk downloads only after the immersive-ar probe resolves true.
const WebArScene = dynamic(
  () => import("./WebArScene").then((m) => m.WebArScene),
  { ssr: false },
);

/**
 * `webar3d` Power Feature gate (ADR-0002). Probes
 * `navigator.xr.isSessionSupported("immersive-ar")` first; **only** when it
 * resolves true does it fetch memory pins and load the three.js scene.
 * Unsupported/OFF renders nothing — Canvas 2D stays, 0 console errors, and
 * zero `GET /memories` requests on desktop (brief 11b revision 3).
 */
export function WebArSpatialOverlay({
  tripId,
  detections,
  handled,
  frameSize,
  enabled,
  t,
  onSceneActive,
}: {
  tripId: string;
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  frameSize: { width: number; height: number } | null;
  enabled: boolean;
  t: Translate;
  onSceneActive?: (active: boolean) => void;
}): React.JSX.Element | null {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const xr = (
      navigator as Navigator & {
        xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
      }
    ).xr;
    if (!xr?.isSessionSupported) {
      queueMicrotask(() => {
        if (!cancelled) setSupported(false);
      });
      return () => {
        cancelled = true;
      };
    }
    void xr
      .isSessionSupported("immersive-ar")
      .then(async (ok) => {
        if (cancelled) return;
        setSupported(ok);
        if (!ok) return;
        // Revision 3: memory fetch ONLY after support resolves true.
        try {
          const res = await api.getTripMemories(tripId);
          if (!cancelled) setMemories(res.memories.slice(0, 8));
        } catch {
          if (!cancelled) setMemories([]);
        }
      })
      .catch(() => {
        if (!cancelled) setSupported(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, tripId]);

  const showScene = enabled && supported === true && !contextLost;

  useEffect(() => {
    onSceneActive?.(showScene);
    // Unmount (mode switch away) must release the screen's hide-2D flag too.
    return () => {
      onSceneActive?.(false);
    };
  }, [onSceneActive, showScene]);

  if (!showScene) return null;

  const aspect =
    frameSize && frameSize.height > 0
      ? frameSize.width / frameSize.height
      : 4 / 3;

  return (
    <WebArErrorBoundary>
      <div data-webar-overlay="true">
        <WebArScene
          detections={detections}
          handled={handled}
          memories={memories}
          aspect={aspect}
          t={t}
          onContextLost={() => setContextLost(true)}
        />
        {memories.length > 0 ? (
          <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col gap-1.5">
            <p className="text-[12px] font-semibold tracking-wide text-white drop-shadow">
              {t("visionMemoryPins")}
            </p>
            {memories.map((memory, index) => (
              <span
                key={memory.id}
                className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full bg-info-weather/90 px-2.5 py-1 text-[12px] font-medium text-white"
                style={{ marginLeft: `${(index % 3) * 14}%` }}
              >
                <MapPin aria-hidden className="size-3.5 shrink-0" strokeWidth={2.5} />
                <span className="truncate">{memory.content}</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </WebArErrorBoundary>
  );
}
