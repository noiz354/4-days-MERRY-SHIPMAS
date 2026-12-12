"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import {
  defaultAgeGroup,
  validateMemberName,
  type SetupMember,
  type SetupMemberRole,
} from "@/lib/setup-draft";
import type { AgeGroup } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SpecialNeedsChips } from "./SpecialNeedsChips";

const NAME_ID = "member-name";
const AGE_ID = "member-age";

const ROLES: {
  value: SetupMemberRole;
  key: "memberRoleMom" | "memberRoleChild" | "memberRoleOther";
}[] = [
  { value: "ibu", key: "memberRoleMom" },
  { value: "anak", key: "memberRoleChild" },
  { value: "lainnya", key: "memberRoleOther" },
];

const AGES: {
  value: AgeGroup;
  key: "ageAdult" | "ageKid" | "ageToddler" | "ageSenior";
}[] = [
  { value: "ADULT", key: "ageAdult" },
  { value: "KID", key: "ageKid" },
  { value: "TODDLER", key: "ageToddler" },
  { value: "SENIOR", key: "ageSenior" },
];

type Props = {
  onAdd: (member: SetupMember) => void;
  onCancel: () => void;
};

/** Quick add form, after adopt/shadcn form-rhf-array: one row, inline row error. */
export function AddMemberForm({ onAdd, onCancel }: Props) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [role, setRole] = useState<SetupMemberRole>("ibu");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(defaultAgeGroup("ibu"));
  const [needs, setNeeds] = useState<string[]>([]);
  const [error, setError] = useState<"required" | "max" | null>(null);

  const submit = () => {
    const problem = validateMemberName(name);
    if (problem) {
      setError(problem);
      document.getElementById(NAME_ID)?.focus();
      return;
    }
    onAdd({
      displayName: name.trim(),
      role,
      ageGroup,
      specialNeeds: needs,
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="rounded-[16px] border border-border-input bg-surface-card p-4"
    >
      <label
        htmlFor={NAME_ID}
        className="text-[13px] font-semibold leading-[1.35]"
      >
        {t("nameLabel")}
      </label>
      <input
        id={NAME_ID}
        type="text"
        autoFocus
        value={name}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${NAME_ID}-error` : undefined}
        onChange={(event) => {
          setName(event.target.value);
          setError(null);
        }}
        className={cn(
          "mt-2 h-14 w-full rounded-[16px] border bg-surface-card px-4 text-[16px] text-ink outline-none",
          "focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
          error ? "border-alert-missing" : "border-border-input",
        )}
      />
      {error ? (
        <p
          id={`${NAME_ID}-error`}
          role="alert"
          className="mt-2 text-[13px] font-medium text-alert-missing"
        >
          {error === "max" ? t("errorMax") : t("errorRequired")}
        </p>
      ) : null}

      <p className="mt-4 text-[13px] font-semibold">{t("memberRoleLabel")}</p>
      <div
        role="group"
        aria-label={t("memberRoleLabel")}
        className="mt-2 grid grid-cols-3 divide-x divide-border-input overflow-hidden rounded-[16px] border border-border-input"
      >
        {ROLES.map((option) => {
          const active = role === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setRole(option.value);
                setAgeGroup(defaultAgeGroup(option.value));
              }}
              className={cn(
                "min-h-12 px-1 text-[14px] font-semibold leading-tight",
                "transition-[background-color,color] duration-75 ease-out",
                "focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2",
                active
                  ? "bg-accent-voice-soft text-[#9A3412]"
                  : "bg-transparent text-ink hover:bg-action-later/60",
              )}
            >
              {t(option.key)}
            </button>
          );
        })}
      </div>

      <label
        htmlFor={AGE_ID}
        className="mt-4 block text-[13px] font-semibold leading-[1.35]"
      >
        {t("ageGroupLabel")}
      </label>
      <select
        id={AGE_ID}
        value={ageGroup}
        onChange={(event) => setAgeGroup(event.target.value as AgeGroup)}
        className="mt-2 h-14 w-full rounded-[16px] border border-border-input bg-surface-card px-4 text-[16px] text-ink focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        {AGES.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.key)}
          </option>
        ))}
      </select>

      <div className="mt-4">
        <SpecialNeedsChips value={needs} onChange={setNeeds} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" variant="primary">
          {t("addSubmit")}
        </Button>
      </div>
    </form>
  );
}
