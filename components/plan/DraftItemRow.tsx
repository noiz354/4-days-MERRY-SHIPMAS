"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ItemEmoji } from "@/components/ui/ItemEmoji";
import { useLang } from "@/lib/i18n";
import type { Item, Member, OffloadPolicy, StorageZone } from "@/lib/types";
import { DraftItemControls } from "./DraftItemControls";

type DraftItemRowProps = {
  item: Item;
  members: readonly Pick<Member, "id" | "displayName">[];
  pending: boolean;
  onQuantity: (next: number) => void;
  onOwner: (memberId: string) => void;
  onZone: (zone: StorageZone) => void;
  onPolicy: (policy: OffloadPolicy) => void;
  onDelete: () => void;
};

/** One tactile draft row with 2-step inline delete (first tap = 0 requests). */
export function DraftItemRow({
  item,
  members,
  pending,
  onQuantity,
  onOwner,
  onZone,
  onPolicy,
  onDelete,
}: DraftItemRowProps) {
  const { t } = useLang();
  const [confirming, setConfirming] = useState(false);

  return (
    <article className="rounded-[20px] border border-[#948F86]/40 bg-surface-card p-3 shadow-[0_4px_0_0_#D4CFC5]">
      <div className="flex items-start gap-3">
        <ItemEmoji iconKey={item.iconKey} size={40} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold leading-[1.3]">
            {item.name}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {item.fromPastTrip ? (
              <Badge tone="destination">{t("planFromPastTrip")}</Badge>
            ) : null}
            {item.offloadPolicy === "CHECKOUT_ONLY" ? (
              <Badge tone="neutral">{t("planSpecialPolicy")}</Badge>
            ) : null}
            {pending ? <Badge tone="stop">{t("planPendingSync")}</Badge> : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label={t("planDeleteItem", { name: item.name })}
          className="flex size-11 shrink-0 items-center justify-center rounded-[12px] text-ink-muted transition-[transform,box-shadow] duration-75 ease-out hover:bg-action-later active:translate-y-[2px]"
        >
          <Trash2 aria-hidden className="size-5" strokeWidth={2.2} />
        </button>
      </div>

      {confirming ? (
        <div className="mt-3 rounded-[12px] bg-alert-missing/5 p-3">
          <p className="text-[13px] font-semibold text-alert-missing">
            {t("planDeleteQuestion")}
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={onDelete}
              className="min-h-11 flex-1 rounded-[12px] bg-alert-missing px-3 text-[13px] font-semibold text-white transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[2px]"
            >
              {t("planDelete")}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-11 flex-1 rounded-[12px] bg-action-later px-3 text-[13px] font-semibold text-action-later-text"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      ) : (
        <DraftItemControls
          item={item}
          members={members}
          onQuantity={onQuantity}
          onOwner={onOwner}
          onZone={onZone}
          onPolicy={onPolicy}
        />
      )}
    </article>
  );
}
