"use client";

import { Check } from "lucide-react";
import type { TripLookupMember } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type AgeGroup = TripLookupMember["ageGroup"];

/**
 * Adapted from `adopt/codse-animata/animata/list/avatar-list.tsx` (initials)
 * and `adopt/irsyadadl-intentui/.../ui/card.tsx` (20px surface).
 * Native radios keep arrow-key navigation; no default selection.
 */
export function IdentityPicker({
  members,
  selectedId,
  onSelect,
  disabled = false,
}: {
  members: readonly TripLookupMember[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  const { t } = useLang();

  const ageLabel = (ageGroup: AgeGroup): string => {
    if (ageGroup === "KID") return t("ageKid");
    if (ageGroup === "TODDLER") return t("ageToddler");
    if (ageGroup === "SENIOR") return t("ageSenior");
    return t("ageAdult");
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby="join-identity-title"
      className="mb-6 flex flex-col gap-3"
    >
      {members.map((member) => (
        <label key={member.id} className="block cursor-pointer">
          <input
            type="radio"
            name="join-member"
            value={member.id}
            checked={selectedId === member.id}
            onChange={() => onSelect(member.id)}
            disabled={disabled}
            className="peer sr-only"
          />
          <span
            className={cn(
              "flex min-h-[64px] w-full items-center gap-3 rounded-[20px] border border-border-input/40 bg-surface-card px-4 py-3 text-left",
              "transition-[transform,box-shadow,border-color,background-color] duration-75 ease-out",
              "peer-checked:border-accent-voice peer-checked:bg-accent-voice-soft",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-hud-pill peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg-canvas",
              disabled && "opacity-60",
            )}
          >
            <span
              aria-hidden
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-voice-soft text-[12px] font-semibold text-[#9A3412]"
            >
              {member.displayName.trim().slice(0, 1).toUpperCase() || "?"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-semibold leading-[1.3]">
                {member.displayName}
              </span>
              <span className="block text-[13px] text-ink-muted">
                {ageLabel(member.ageGroup)}
              </span>
            </span>
            <Check
              aria-hidden
              strokeWidth={2.5}
              className={cn(
                "size-5 shrink-0 text-accent-voice",
                selectedId === member.id ? "opacity-100" : "opacity-0",
              )}
            />
          </span>
        </label>
      ))}
    </div>
  );
}
