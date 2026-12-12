"use client";

import { useLang } from "@/lib/i18n";
import {
  SPECIAL_NEEDS,
  toggleSpecialNeed,
  type SpecialNeed,
} from "@/lib/setup-draft";
import { cn } from "@/lib/utils";

const COPY: Record<
  SpecialNeed,
  "needMotionSickness" | "needAllergy" | "needSchedule" | "needStroller"
> = {
  "mabuk-darat": "needMotionSickness",
  alergi: "needAllergy",
  "jadwal-susu-obat": "needSchedule",
  stroller: "needStroller",
};

type Props = {
  value: string[];
  onChange: (needs: string[]) => void;
};

/**
 * Multi-select needs chips, adapted from adopt/irsyadadl-intentui
 * `tag-group.tsx#L16-L60`: react-aria selection is replaced by `aria-pressed`
 * toggle buttons on the 12 contract tokens.
 */
export function SpecialNeedsChips({ value, onChange }: Props) {
  const { t } = useLang();

  return (
    <div
      role="group"
      aria-label={t("specialNeedsLabel")}
      className="flex flex-wrap gap-2"
    >
      {SPECIAL_NEEDS.map((need) => {
        const active = value.includes(need);
        return (
          <button
            key={need}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(toggleSpecialNeed(value, need))}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-3.5 text-[13px] font-semibold",
              "transition-[background-color,color,box-shadow] duration-75 ease-out",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
              active
                ? "border-accent-voice bg-accent-voice-soft text-[#9A3412]"
                : "border-border-input bg-surface-card text-ink hover:bg-action-later/60",
            )}
          >
            {t(COPY[need])}
          </button>
        );
      })}
    </div>
  );
}
