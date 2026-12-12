"use client";

import { Trash2 } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { SetupMember } from "@/lib/setup-draft";
import { SpecialNeedsChips } from "./SpecialNeedsChips";

const ROLE_KEYS = {
  ibu: "memberRoleMom",
  anak: "memberRoleChild",
  lainnya: "memberRoleOther",
} as const;

const AGE_KEYS = {
  ADULT: "ageAdult",
  KID: "ageKid",
  TODDLER: "ageToddler",
  SENIOR: "ageSenior",
} as const;

type Props = {
  member: SetupMember;
  index: number;
  onRemove: () => void;
  onNeedsChange: (needs: string[]) => void;
};

/** One roster card: name, role, age group, needs chips and a 44 px remove button. */
export function MemberCard({ member, index, onRemove, onNeedsChange }: Props) {
  const { t } = useLang();
  const roleKey =
    ROLE_KEYS[member.role as keyof typeof ROLE_KEYS] ?? "memberRoleOther";

  return (
    <li className="rounded-[20px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_1px_2px_#D4CFC5]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[16px] font-semibold leading-[1.3]">
            {member.displayName}
          </p>
          <p className="mt-0.5 text-[13px] text-ink-muted">{t(roleKey)}</p>
        </div>
        <button
          id={`remove-member-${index}`}
          type="button"
          onClick={onRemove}
          aria-label={t("removeMember", { name: member.displayName })}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-[background-color,color] duration-75 ease-out hover:bg-alert-missing/10 hover:text-alert-missing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <Trash2 aria-hidden className="size-5" strokeWidth={2} />
        </button>
      </div>

      <span className="mt-2 inline-flex min-h-7 items-center rounded-full bg-action-later px-2.5 text-[12px] font-semibold text-[#2D2D30]">
        {t(AGE_KEYS[member.ageGroup])}
      </span>

      <div className="mt-3">
        <SpecialNeedsChips
          value={member.specialNeeds}
          onChange={onNeedsChange}
        />
      </div>
    </li>
  );
}
