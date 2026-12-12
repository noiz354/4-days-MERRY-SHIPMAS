"use client";

import { Check } from "lucide-react";
import type { Translate } from "@/lib/i18n";
import type { VisionDetection } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { DetectionList } from "./DetectionList";

/**
 * Post-capture region (brief 11 §2 row 5): handled progress, detection
 * cards, the clean-area card, and the closed-loop Retake/Finish bar.
 * `Finish` stays disabled until every detection is `handled`.
 */
export function VisionResultBar({
  hasResult,
  detections,
  handled,
  allHandled,
  scanning,
  busyKey,
  t,
  onChecked,
  onAdd,
  onIgnore,
  onOpenHitl,
  onRetake,
  onFinish,
}: {
  hasResult: boolean;
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  allHandled: boolean;
  scanning: boolean;
  busyKey: string | null;
  t: Translate;
  onChecked: (index: number) => void;
  onAdd: (index: number) => void;
  onIgnore: (index: number) => void;
  onOpenHitl: (index: number) => void;
  onRetake: () => void;
  onFinish: () => void;
}): React.JSX.Element | null {
  if (!hasResult) return null;

  const progressValue = detections.filter((_, i) => handled.has(i)).length;

  return (
    <>
      <div className="mt-4 flex flex-col gap-3">
        {detections.length > 0 ? (
          <ProgressBar
            value={progressValue}
            max={detections.length}
            label={t("visionScanning")}
          />
        ) : null}
        <DetectionList
          detections={detections}
          handled={handled}
          busyKey={busyKey}
          t={t}
          onChecked={onChecked}
          onAdd={onAdd}
          onIgnore={onIgnore}
          onOpenHitl={onOpenHitl}
        />
        {detections.length === 0 && !scanning ? (
          <Card className="border-action-done/40">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-action-done">
              <Check aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
              {t("visionAreaClear")}
            </p>
          </Card>
        ) : null}
        {allHandled && detections.length > 0 ? (
          <Badge tone="start" size="md" className="w-fit">
            {t("visionAreaClear")}
          </Badge>
        ) : null}
      </div>

      <div className="mt-4 flex gap-3">
        <Button
          type="button"
          variant="secondary"
          size="action"
          className="min-h-12 flex-1"
          disabled={scanning}
          onClick={onRetake}
        >
          {t("visionRetake")}
        </Button>
        <Button
          type="button"
          variant="primary"
          size="action"
          className="min-h-14 flex-1"
          disabled={!allHandled || scanning}
          onClick={onFinish}
        >
          {t("visionFinish")}
        </Button>
      </div>
    </>
  );
}
