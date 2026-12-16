"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";
import type { AgeGroup } from "@/lib/types";
import { cn } from "@/lib/utils";

export type JoinMode = { kind: "existing"; memberId: string } | { kind: "new"; displayName: string; role: string; ageGroup: AgeGroup };

const AGES: { value: AgeGroup; key: "ageAdult" | "ageKid" | "ageToddler" | "ageSenior" }[] = [
  { value: "ADULT", key: "ageAdult" },
  { value: "KID", key: "ageKid" },
  { value: "TODDLER", key: "ageToddler" },
  { value: "SENIOR", key: "ageSenior" },
];
const ROLES: { value: string; key: "memberRoleMom" | "memberRoleChild" | "memberRoleOther" }[] = [
  { value: "ibu", key: "memberRoleMom" },
  { value: "anak", key: "memberRoleChild" },
  { value: "lainnya", key: "memberRoleOther" },
];

export function JoinAsNewMember({ value, onChange, onboarding, disabled }: {
  value: JoinMode | null;
  onChange: (mode: JoinMode | null) => void;
  onboarding: boolean; // true when arriving via ?join= — guest is not in the roster
  disabled?: boolean;
}) {
  const { t } = useLang();
  const isNew = value?.kind === "new";
  const [name, setName] = useState(isNew ? value.displayName : "");
  const [role, setRole] = useState(isNew ? value.role : "lainnya");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(isNew ? value.ageGroup : "ADULT");
  const [touched, setTouched] = useState(false);

  const emit = (nextName: string, nextRole: string, nextAge: AgeGroup) => {
    setName(nextName); setRole(nextRole); setAgeGroup(nextAge);
    onChange({ kind: "new", displayName: nextName.trim(), role: nextRole, ageGroup: nextAge });
  };

  const toggle = () => {
    setTouched(true);
    onChange(isNew ? null : { kind: "new", displayName: name.trim(), role, ageGroup });
  };

  const nameInvalid = isNew && touched && name.trim().length < 2;

  return (
    <div className="mb-6">
      <button type="button" aria-pressed={isNew} onClick={toggle} disabled={disabled}
        className="flex min-h-[52px] w-full items-center justify-between rounded-[20px] border border-border-input/40 bg-surface-card px-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill">
        <span className="text-[15px] font-semibold">{t("joinNewTitle")}</span>
        <span aria-hidden className={cn("size-5 rounded-full border-2", isNew ? "border-accent-voice bg-accent-voice" : "border-border-input/60")} />
      </button>
      {isNew ? (
        <div className="mt-3 rounded-[20px] border border-border-input/40 bg-surface-card p-4">
          <label htmlFor="join-new-name" className="text-[13px] font-semibold">{t("joinNewNameLabel")}</label>
          <input id="join-new-name" type="text" autoComplete="name" value={name} disabled={disabled}
            aria-invalid={nameInvalid || undefined} aria-describedby={nameInvalid ? "join-new-name-error" : undefined}
            onChange={(e) => { setTouched(true); emit(e.target.value, role, ageGroup); }}
            className={cn("mt-2 h-14 w-full rounded-[16px] border bg-surface-card px-4 text-[16px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-hud-pill", nameInvalid ? "border-alert-missing" : "border-border-input")} />
          {nameInvalid ? <p id="join-new-name-error" role="alert" className="mt-2 text-[13px] font-medium text-alert-missing">{t("joinNameRequired")}</p> : null}
          <p className="mt-4 text-[13px] font-semibold">{t("joinNewRoleLabel")}</p>
          <div role="group" aria-label={t("joinNewRoleLabel")} className="mt-2 grid grid-cols-3 divide-x divide-border-input overflow-hidden rounded-[16px] border border-border-input">
            {ROLES.map((r) => (
              <button key={r.value} type="button" disabled={disabled} aria-pressed={role === r.value}
                onClick={() => emit(name, r.value, r.value === "anak" ? "KID" : ageGroup)}
                className={cn("min-h-12 px-1 text-[14px] font-semibold", role === r.value ? "bg-accent-voice-soft text-[#9A3412]" : "hover:bg-action-later/60")}>
                {t(r.key)}
              </button>
            ))}
          </div>
          <label htmlFor="join-new-age" className="mt-4 block text-[13px] font-semibold">{t("joinNewAgeLabel")}</label>
          <select id="join-new-age" value={ageGroup} disabled={disabled} onChange={(e) => emit(name, role, e.target.value as AgeGroup)}
            className="mt-2 h-14 w-full rounded-[16px] border border-border-input bg-surface-card px-4 text-[16px] text-ink focus-visible:ring-2 focus-visible:ring-hud-pill">
            {AGES.map((a) => <option key={a.value} value={a.value}>{t(a.key)}</option>)}
          </select>
        </div>
      ) : null}
      {onboarding && !isNew ? <p className="mt-2 text-[13px] text-ink-muted">{t("joinSubtitle")}</p> : null}
    </div>
  );
}
