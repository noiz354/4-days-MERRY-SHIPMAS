"use client";

import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactElement } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FocusCardFace } from "./FocusCardFace";
import { useLang } from "@/lib/i18n";
import type { FocusCard } from "@/lib/trip-queue";
import type { Member, PhaseT } from "@/lib/types";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const COMMIT_PX = 96;

export type FocusCardDeckProps = {
  card: FocusCard | null;
  phase: PhaseT;
  members: readonly Member[];
  disabled?: boolean;
  filterName?: string | null;
  onDone: () => void;
  onLater: () => void;
  onShowAll: () => void;
};

/**
 * One Focus Card. Swipe right ≥ 96 px = DONE, left ≤ −96 px = LATER,
 * anything else snaps back in 150 ms. Tap/keyboard equivalents live in the
 * Thumb Deck. Physics adapted from kibo `DeckCard` + animata `CardStack`.
 */
export function FocusCardDeck({
  card,
  phase,
  members,
  disabled = false,
  filterName = null,
  onDone,
  onLater,
  onShowAll,
}: FocusCardDeckProps): ReactElement {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; pointerId: number } | null>(null);

  function reset(): void {
    dragRef.current = null;
    setDragging(false);
    setDx(0);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (disabled || reduced) return;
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

  if (card === null) {
    return (
      <Card className="flex min-h-[280px] flex-col items-center justify-center gap-4 text-center">
        <p className="text-[15px] leading-[1.5] text-ink-muted">
          {t("tripEmptyFilter", { name: filterName ?? "" })}
        </p>
        <Button variant="secondary" size="compact" onClick={onShowAll}>
          {t("tripShowAll")}
        </Button>
      </Card>
    );
  }

  const key = card.kind === "item" ? card.item.id : card.id;
  const perishable =
    card.kind === "item" && phase === "ARRIVAL_OFFLOADING" && card.item.isPerishable;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={reset}
      className="w-full select-none"
      style={{ touchAction: "pan-y" }}
    >
      <div
        className={cn(
          "w-full",
          !dragging && !reduced && "transition-transform duration-150 ease-out",
        )}
        style={{ transform: `translateX(${dx}px)` }}
      >
        <motion.div
          key={key}
          initial={{ opacity: 0, y: perishable ? -12 : 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.22, ease: "easeOut" }}
          className="w-full"
        >
          <Card className="relative flex h-[320px] w-full flex-col items-center justify-center overflow-hidden">
            <FocusCardFace key={key} card={card} members={members} />
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
