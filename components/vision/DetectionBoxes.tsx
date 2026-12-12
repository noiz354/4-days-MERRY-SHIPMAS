"use client";

import type { VisionDetection } from "@/lib/api";
import { cn } from "@/lib/utils";
import { box2dToPercent, detectionBucket } from "@/lib/vision-geometry";

/**
 * Percentage overlay boxes for one detection set. Colors carry a redundant
 * text chip (label + %) so meaning never rides on color alone (WCAG 1.4.1).
 * `data-handled` mirrors the card state for QA assertions.
 */
export function DetectionBoxes({
  detections,
  handled,
}: {
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
}): React.JSX.Element {
  return (
    <>
      {detections.map((detection, index) => {
        const isHandled = handled.has(index);
        const bucket = detectionBucket(detection.confidence);
        const box = box2dToPercent(detection.box_2d);
        return (
          <div
            key={`${detection.label}-${index}`}
            data-detection-box={index}
            data-handled={isHandled ? "true" : "false"}
            data-bucket={bucket}
            className={cn(
              "absolute rounded-[8px] border-[3px] transition-[border-color,background-color] duration-150 ease-out",
              isHandled
                ? "border-action-done bg-action-done/10"
                : bucket === "warning"
                  ? "border-alert-missing bg-alert-missing/10"
                  : "border-warn-hitl bg-warn-hitl/10",
            )}
            style={{
              left: `${box.left}%`,
              top: `${box.top}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
            }}
            aria-hidden
          >
            <span
              className={cn(
                "absolute -top-6 left-0 rounded-full px-2 py-0.5 text-[12px] font-semibold whitespace-nowrap text-white",
                isHandled
                  ? "bg-action-done"
                  : bucket === "warning"
                    ? "bg-alert-missing"
                    : "bg-warn-hitl",
              )}
            >
              {detection.label} · {Math.round(detection.confidence * 100)}%
            </span>
          </div>
        );
      })}
    </>
  );
}
