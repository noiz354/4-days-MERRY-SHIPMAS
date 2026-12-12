"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Plus } from "lucide-react";
import type { VoiceSetupResult } from "@/lib/api";
import { useLang } from "@/lib/i18n";
import {
  EMPTY_DRAFT,
  draftFromVoice,
  isRosterFull,
  loadDraft,
  saveDraft,
  withMember,
  withoutMember,
  type SetupDraft,
  type SetupMember,
} from "@/lib/setup-draft";
import { cn } from "@/lib/utils";
import { AddMemberForm } from "./AddMemberForm";
import { MemberCard } from "./MemberCard";
import { StepShell } from "./StepShell";
import { VoiceSetupButton } from "./VoiceSetupButton";

const HOST_ROLE_KEYS = {
  ayah: "roleDad",
  ibu: "roleMom",
  dewasa: "roleOther",
} as const;

const ADD_ID = "add-member-button";

/** 03 — Onboarding Step 2: family roster + special needs. */
export function SetupStep2() {
  const router = useRouter();
  const { t } = useLang();
  const [draft, setDraft] = useState<SetupDraft>(EMPTY_DRAFT);
  const [adding, setAdding] = useState(false);
  const focusTarget = useRef<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- pb.setup only exists on the client; hydrate after mount so SSR and first client render match */
  useEffect(() => {
    setDraft(loadDraft());
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!focusTarget.current) return;
    document.getElementById(focusTarget.current)?.focus();
    focusTarget.current = null;
  }, [draft.members]);

  const persist = (members: SetupMember[]) => {
    setDraft(saveDraft({ members, lastStep: 2 }));
  };

  const add = (member: SetupMember) => {
    const next = withMember(draft.members, member);
    focusTarget.current = `remove-member-${next.length - 1}`;
    persist(next);
    setAdding(false);
  };

  const remove = (index: number) => {
    const remaining = withoutMember(draft.members, index);
    focusTarget.current =
      remaining.length > 0
        ? `remove-member-${Math.min(index, remaining.length - 1)}`
        : ADD_ID;
    persist(remaining);
  };

  const changeNeeds = (index: number, needs: string[]) => {
    persist(
      draft.members.map((member, position) =>
        position === index ? { ...member, specialNeeds: needs } : member,
      ),
    );
  };

  const applyVoice = (result: VoiceSetupResult) => {
    setDraft(saveDraft({ ...draftFromVoice(result.draft), lastStep: 2 }));
    setAdding(false);
  };

  const full = isRosterFull(draft.members);

  return (
    <StepShell
      step={2}
      onPrev={() => router.push("/setup/1")}
      onNext={() => {
        saveDraft({ lastStep: 2 });
        router.push("/setup/3");
      }}
    >
      <h1 className="text-[24px] font-semibold leading-[1.2]">
        {t("step2Title")}
      </h1>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
        {t("step2Subtitle")}
      </p>

      <ul className="mt-5 space-y-3">
        <li className="rounded-[20px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_1px_2px_#D4CFC5]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[16px] font-semibold leading-[1.3]">
                {draft.displayName || draft.familyName || "—"}
              </p>
              <p className="mt-0.5 text-[13px] text-ink-muted">
                {t(HOST_ROLE_KEYS[draft.role])}
              </p>
            </div>
            <span className="inline-flex min-h-7 shrink-0 items-center gap-1 rounded-full bg-accent-voice-soft px-2.5 text-[12px] font-semibold text-[#9A3412]">
              <Lock aria-hidden className="size-3" strokeWidth={2.5} />
              {t("hostBadge")}
            </span>
          </div>
        </li>

        {draft.members.map((member, index) => (
          <MemberCard
            key={`${member.displayName}-${index}`}
            member={member}
            index={index}
            onRemove={() => remove(index)}
            onNeedsChange={(needs) => changeNeeds(index, needs)}
          />
        ))}
      </ul>

      <div className="mt-4">
        {adding ? (
          <AddMemberForm onAdd={add} onCancel={() => setAdding(false)} />
        ) : (
          <button
            id={ADD_ID}
            type="button"
            disabled={full}
            onClick={() => setAdding(true)}
            className={cn(
              "flex min-h-14 w-full items-center justify-center gap-2 rounded-[16px] border border-dashed px-4 text-[15px] font-semibold",
              "transition-[background-color,border-color] duration-75 ease-out",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
              full
                ? "cursor-not-allowed border-border-input/50 text-ink-muted"
                : "border-border-input text-ink hover:bg-action-later/40",
            )}
          >
            <Plus aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
            {t("addMember")}
          </button>
        )}
        {full ? (
          <p
            role="status"
            className="mt-2 text-[13px] font-medium text-warn-hitl"
          >
            {t("maxMembersError")}
          </p>
        ) : null}
      </div>

      <div className="mt-6">
        <VoiceSetupButton onFilled={applyVoice} />
      </div>
    </StepShell>
  );
}
