"use client";

import { Check, Plus } from "lucide-react";
import type { VisionDetection } from "@/lib/api";
import type { Translate } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { detectionBucket } from "@/lib/vision-geometry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ItemEmoji } from "@/components/ui/ItemEmoji";

/**
 * Accessible text twin of the overlay boxes (brief 11 §7): every detection
 * renders as a card a screen reader can read, with `data-handled` state and
 * `tabular-nums` percentages. Actions follow the confidence buckets.
 */
export function DetectionList({
  detections,
  handled,
  busyKey,
  t,
  onChecked,
  onAdd,
  onIgnore,
  onOpenHitl,
}: {
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  busyKey: string | null;
  t: Translate;
  onChecked: (index: number) => void;
  onAdd: (index: number) => void;
  onIgnore: (index: number) => void;
  onOpenHitl: (index: number) => void;
}): React.JSX.Element | null {
  if (detections.length === 0) return null;

  return (
    <ul className="flex w-full flex-col gap-3" aria-label={t("visionScanning")}>
      {detections.map((detection, index) => {
        const isHandled = handled.has(index);
        const bucket = detectionBucket(detection.confidence);
        const pct = Math.round(detection.confidence * 100);
        const busy = busyKey === `${index}:add`;
        return (
          <li
            key={`${detection.label}-${index}`}
            data-detection-card={index}
            data-handled={isHandled ? "true" : "false"}
            className={cn(
              "rounded-[20px] border bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5]",
              isHandled
                ? "border-action-done/50"
                : bucket === "warning"
                  ? "border-alert-missing/50"
                  : "border-warn-hitl/50",
            )}
          >
            <div className="flex items-start gap-3">
              <ItemEmoji iconKey="box" size={36} className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold text-ink">
                  {detection.label}
                </p>
                <p className="mt-0.5 text-[13px] text-ink-muted">
                  {detection.owner} · {detection.area}
                </p>
              </div>
              <Badge
                tone={isHandled ? "start" : bucket === "warning" ? "neutral" : "destination"}
                size="md"
                className={cn(
                  "shrink-0 tabular-nums",
                  !isHandled && bucket === "warning" && "border-alert-missing/30 bg-alert-missing/10 text-alert-missing",
                  !isHandled && bucket === "hitl" && "border-warn-hitl/30 bg-warn-hitl/10 text-warn-hitl",
                )}
              >
                {pct}%
              </Badge>
            </div>

            {isHandled ? (
              <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-action-done">
                <Check aria-hidden className="size-4" strokeWidth={2.5} />
                {t("visionAllClear")}
              </p>
            ) : bucket === "warning" ? (
              <Button
                type="button"
                variant="primary"
                size="compact"
                className="mt-3 min-h-11 w-full"
                onClick={() => onChecked(index)}
              >
                {t("visionChecked")}
              </Button>
            ) : (
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="compact"
                  className="min-h-11 flex-1"
                  disabled={busy}
                  aria-busy={busy || undefined}
                  onClick={() => onAdd(index)}
                >
                  <Plus aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
                  {t("visionAddToList")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  className="min-h-11 flex-1"
                  onClick={() => onIgnore(index)}
                >
                  {t("visionAllClear")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  className="min-h-11 shrink-0 px-3"
                  aria-label={t("visionHitlTitle")}
                  onClick={() => onOpenHitl(index)}
                >
                  ?
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
