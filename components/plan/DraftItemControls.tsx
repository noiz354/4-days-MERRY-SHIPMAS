"use client";

import type { ChangeEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { Item, Member, OffloadPolicy, StorageZone } from "@/lib/types";

type DraftItemControlsProps = {
  item: Item;
  members: readonly Pick<Member, "id" | "displayName">[];
  onQuantity: (next: number) => void;
  onOwner: (memberId: string) => void;
  onZone: (zone: StorageZone) => void;
  onPolicy: (policy: OffloadPolicy) => void;
};

const selectClass =
  "mt-1 min-h-11 w-full rounded-[12px] border border-border-input/50 bg-surface-card px-2 text-[13px] font-medium";

/** Quantity stepper, single-owner select, Zone and Offload Policy. */
export function DraftItemControls({
  item,
  members,
  onQuantity,
  onOwner,
  onZone,
  onPolicy,
}: DraftItemControlsProps) {
  const { t } = useLang();
  const readOnlyPolicy = item.offloadPolicy === "CHECKOUT_ONLY";
  const owners = members.some((member) => member.id === item.assignedTo)
    ? members
    : [{ id: item.assignedTo, displayName: "—" }, ...members];

  return (
    <div className="mt-3 space-y-2">
      <div className="flex items-end gap-2">
        <div>
          <span className="block text-[12px] font-medium text-ink-muted">
            {t("planQuantity")}
          </span>
          <div className="mt-1 flex items-center rounded-[12px] border border-border-input/50">
            <button
              type="button"
              aria-label={`${t("planQuantity")} −`}
              disabled={item.quantity <= 1}
              onClick={() => onQuantity(item.quantity - 1)}
              className="flex size-11 items-center justify-center rounded-l-[12px] text-ink disabled:opacity-40"
            >
              <Minus aria-hidden className="size-4" strokeWidth={2.5} />
            </button>
            <span className="w-8 text-center text-[15px] font-semibold tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={`${t("planQuantity")} +`}
              disabled={item.quantity >= 99}
              onClick={() => onQuantity(item.quantity + 1)}
              className="flex size-11 items-center justify-center rounded-r-[12px] text-ink disabled:opacity-40"
            >
              <Plus aria-hidden className="size-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
        <label className="min-w-0 flex-1">
          <span className="block text-[12px] font-medium text-ink-muted">
            {t("planOwner")}
          </span>
          <select
            value={item.assignedTo}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onOwner(event.target.value)
            }
            className={selectClass}
          >
            {owners.map((member) => (
              <option key={member.id} value={member.id}>
                {member.displayName}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className="block text-[12px] font-medium text-ink-muted">
            {t("planZone")}
          </span>
          <select
            value={item.storageZone}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onZone(event.target.value as StorageZone)
            }
            className={selectClass}
          >
            <option value="CABIN">{t("planZoneCabin")}</option>
            <option value="TRUNK">{t("planZoneTrunk")}</option>
            <option value="PERSONAL_BAG">{t("planZonePersonalBag")}</option>
            <option value="ROOM">{t("planZoneRoom")}</option>
          </select>
        </label>
        <label>
          <span className="block text-[12px] font-medium text-ink-muted">
            {t("planPolicy")}
          </span>
          {readOnlyPolicy ? (
            <span className="mt-1 flex min-h-11 items-center rounded-[12px] border border-border-input/40 bg-action-later px-2 text-[13px] font-medium text-action-later-text">
              {t("planPolicyCheckout")}
            </span>
          ) : (
            <select
              value={item.offloadPolicy}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                onPolicy(event.target.value as OffloadPolicy)
              }
              className={selectClass}
            >
              <option value="MUST_OFFLOAD">{t("planPolicyMustOffload")}</option>
              <option value="STAY_IN_VEHICLE">{t("planPolicyStay")}</option>
            </select>
          )}
        </label>
      </div>
    </div>
  );
}
