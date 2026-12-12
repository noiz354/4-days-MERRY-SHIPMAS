"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ItemEmoji } from "@/components/ui/ItemEmoji";
import { useLang } from "@/lib/i18n";
import type { FocusCard } from "@/lib/trip-queue";
import type { Item, Member } from "@/lib/types";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const ZONE_KEY = {
  CABIN: "planZoneCabin",
  TRUNK: "planZoneTrunk",
  PERSONAL_BAG: "planZonePersonalBag",
  ROOM: "planZoneRoom",
} as const;

const POLICY_KEY = {
  MUST_OFFLOAD: "planPolicyMustOffload",
  STAY_IN_VEHICLE: "planPolicyStay",
  CHECKOUT_ONLY: "planPolicyCheckout",
} as const;

function ownerName(members: readonly Member[], item: Item): string {
  return members.find((member) => member.id === item.assignedTo)?.displayName ?? "—";
}

/** Front + optional flip back (owner, zone, location memory). */
export function FocusCardFace({
  card,
  members,
}: {
  card: FocusCard;
  members: readonly Member[];
}): ReactElement {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const isCabin = card.kind === "cabin";
  const item = card.kind === "item" ? card.item : null;
  const name = isCabin ? t("tripCabinCheck") : (item?.name ?? "");
  const note = isCabin ? t("tripCabinNote") : (item?.locationNote ?? null);

  return (
    <div className="relative h-full w-full" style={{ perspective: 1000 }}>
      {item !== null ? (
        <button
          type="button"
          aria-label={t("tripFlip")}
          aria-pressed={flipped}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => setFlipped((value) => !value)}
          className="absolute right-1 top-1 z-10 inline-flex size-11 items-center justify-center rounded-full border border-border-input/40 bg-surface-card text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          <RotateCw aria-hidden className="size-4" strokeWidth={2.2} />
        </button>
      ) : null}
      <div
        className={cn(
          "relative h-full w-full",
          !reduced && "transition-transform duration-300 ease-out",
        )}
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-5 text-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <ItemEmoji iconKey={item?.iconKey ?? "box"} size={144} />
          <h2 className="line-clamp-2 text-[24px] font-bold leading-[1.2]">
            {name}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {item?.isPerishable ? (
              <Badge className="border-info-weather/25 bg-info-weather/10 text-info-weather">
                {t("tripPerishable")}
              </Badge>
            ) : null}
            {item?.priority === "CRITICAL" ? (
              <Badge className="border-alert-missing/25 bg-alert-missing/10 text-alert-missing">
                {t("tripCritical")}
              </Badge>
            ) : null}
            {isCabin && note !== null ? (
              <p className="text-[13px] leading-[1.4] text-ink-muted">{note}</p>
            ) : note !== null ? (
              <Badge tone="stop">{t("tripAtLocation", { note })}</Badge>
            ) : null}
            {item !== null && item.quantity > 1 ? (
              <Badge tone="neutral">
                {t("tripQuantity", { n: String(item.quantity) })}
              </Badge>
            ) : null}
            {item !== null ? (
              <Badge tone="neutral">
                {t(POLICY_KEY[item.offloadPolicy])}
              </Badge>
            ) : null}
          </div>
        </div>

        <div
          className="absolute inset-0 flex flex-col justify-center gap-3 px-6 text-left"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <p className="text-[13px] font-semibold uppercase tracking-wide text-ink-muted">
            {t("tripFlip")}
          </p>
          <p className="text-[20px] font-semibold leading-[1.2]">{name}</p>
          {item !== null ? (
            <dl className="flex flex-col gap-2 text-[15px] leading-[1.4]">
              <div>
                <dt className="text-[12px] text-ink-muted">
                  {t("tripOwnerLabel")}
                </dt>
                <dd className="font-semibold">{ownerName(members, item)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-muted">
                  {t("tripZoneLabel")}
                </dt>
                <dd className="font-semibold">{t(ZONE_KEY[item.storageZone])}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-muted">
                  {t(POLICY_KEY[item.offloadPolicy])}
                </dt>
                <dd className="font-semibold">
                  {note ?? t("tripFlipBack")}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-[15px] leading-[1.5] text-ink-muted">
              {t("tripCabinNote")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
