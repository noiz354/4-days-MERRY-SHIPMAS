"use client";

import { useLang } from "@/lib/i18n";
import type { SetupRole } from "@/lib/setup-draft";
import { cn } from "@/lib/utils";

const ROLES: { value: SetupRole; key: "roleDad" | "roleMom" | "roleOther" }[] = [
  { value: "ayah", key: "roleDad" },
  { value: "ibu", key: "roleMom" },
  { value: "dewasa", key: "roleOther" },
];

export function RoleSegments({
  value,
  onChange,
}: {
  value: SetupRole;
  onChange: (role: SetupRole) => void;
}) {
  const { t } = useLang();

  return (
    <div
      role="group"
      aria-label={t("roleLabel")}
      className="grid grid-cols-3 divide-x divide-border-input overflow-hidden rounded-[16px] border border-border-input"
    >
      {ROLES.map((role) => {
        const active = value === role.value;
        return (
          <button
            key={role.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(role.value)}
            className={cn(
              "min-h-14 px-1 text-[14px] font-semibold leading-tight",
              "transition-[background-color,color,box-shadow] duration-75 ease-out",
              "focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2",
              active
                ? "bg-accent-voice-soft text-[#9A3412] shadow-[inset_0_0_0_1px_var(--accent-voice)]"
                : "bg-transparent text-ink hover:bg-action-later/60",
            )}
          >
            {t(role.key)}
          </button>
        );
      })}
    </div>
  );
}
