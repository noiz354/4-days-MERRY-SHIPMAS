"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactElement } from "react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ItemEmoji } from "@/components/ui/ItemEmoji";
import { KidThumbDeck } from "./KidThumbDeck";
import { useLang } from "@/lib/i18n";
import type { Item } from "@/lib/types";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const COMMIT_PX = 96;

export type KidMissionCardProps = {
  item: Item;
  readOnly: boolean;
  busy: boolean;
  onDone: () => void;
  onLater: () => void;
};

/**
 * One kid Focus Card. Swipe right ≥ 96 px = DONE!, left ≤ −96 px = LATER
 * (pointer-capture pattern copied from `components/trip/FocusCardDeck.tsx`);
 * the 68 px Thumb Deck below carries the tap equivalents. When `iconKey`
 * is empty or the CDN image errors, the first letter of the item name
 * renders in `data-slot="kid-item-icon-fallback"` — never a broken `<img>`.
 */
export function KidMissionCard({
  item,
  readOnly,
  busy,
  onDone,
  onLater,
}: KidMissionCardProps): ReactElement {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const dragRef = useRef<{ x: number; pointerId: number } | null>(null);

  const showFallback = item.iconKey.trim() === "" || imgFailed;
  const firstLetter = (item.name.trim()[0] ?? "?").toUpperCase();

  function reset(): void {
    dragRef.current = null;
    setDragging(false);
    setDx(0);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (readOnly || reduced || busy) return;
    dragRef.current = { x: event.clientX, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current;
    if (drag === null) return;
    setDx(event.clientX - drag.x);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current;
    if (drag === null) return;
    const delta = event.clientX - drag.x;
    if (event.currentTarget.hasPointerCapture(drag.pointerId)) {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    }
    reset();
    if (delta >= COMMIT_PX) onDone();
    else if (delta <= -COMMIT_PX) onLater();
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={reset}
        className="w-full select-none"
        style={{ touchAction: readOnly ? "auto" : "pan-y" }}
      >
        <div
          className={cn(
            "w-full",
            !dragging && !reduced && "transition-transform duration-150 ease-out",
          )}
          style={{ transform: `translateX(${dx}px)` }}
        >
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
            className="w-full"
          >
            <Card
              aria-live="polite"
              className="flex min-h-[320px] w-full flex-col items-center justify-center gap-3 px-5 py-8 text-center"
            >
              <div
                className="flex size-[160px] items-center justify-center"
                onErrorCapture={() => setImgFailed(true)}
              >
                {showFallback ? (
                  <span
                    data-slot="kid-item-icon-fallback"
                    aria-hidden
                    className="flex size-[160px] items-center justify-center rounded-full bg-accent-voice-soft text-[80px] font-bold leading-none text-[#9A3412]"
                  >
                    {firstLetter}
                  </span>
                ) : (
                  <ItemEmoji iconKey={item.iconKey} size={160} />
                )}
              </div>
              <h2 className="line-clamp-2 text-[24px] font-bold leading-[1.2]">
                {item.name}
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {item.quantity > 1 ? (
                  <Badge tone="neutral">
                    {t("tripQuantity", { n: String(item.quantity) })}
                  </Badge>
                ) : null}
                {item.locationNote ? (
                  <Badge tone="stop">
                    {t("tripAtLocation", { note: item.locationNote })}
                  </Badge>
                ) : null}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      <KidThumbDeck
        readOnly={readOnly}
        busy={busy}
        onDone={onDone}
        onLater={onLater}
      />
    </div>
  );
}
