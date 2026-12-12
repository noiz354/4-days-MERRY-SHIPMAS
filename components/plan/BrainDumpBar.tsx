"use client";

import { useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import type { PlanBusy } from "./usePlanState";
import { VoiceHoldButton } from "./VoiceHoldButton";

type BrainDumpBarProps = {
  busy: PlanBusy;
  offline: boolean;
  onBrainDump: (text: string) => Promise<boolean>;
  onAdd: (name: string) => Promise<boolean>;
};

/** Quick text brain-dump + 1-line manual add (both stay usable without AI/mic). */
export function BrainDumpBar({
  busy,
  offline,
  onBrainDump,
  onAdd,
}: BrainDumpBarProps) {
  const { t } = useLang();
  const [dump, setDump] = useState("");
  const [manual, setManual] = useState("");
  const dumpRef = useRef<HTMLInputElement>(null);
  const manualRef = useRef<HTMLInputElement>(null);
  const disabled = busy !== null;

  const submitDump = async () => {
    if (dump.trim().length < 2) return;
    if (await onBrainDump(dump)) setDump("");
  };

  const submitManual = async () => {
    if (!manual.trim()) return;
    if (await onAdd(manual)) {
      setManual("");
      manualRef.current?.focus();
    }
  };

  return (
    <div>
      <VoiceHoldButton
        busy={busy}
        offline={offline}
        onTranscript={async (text) => {
          if (!(await onBrainDump(text))) setDump(text);
        }}
      />

      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void submitDump();
        }}
      >
        <input
          ref={dumpRef}
          value={dump}
          onChange={(event) => setDump(event.target.value)}
          maxLength={120}
          aria-label={t("planDumpPlaceholder")}
          placeholder={t("planDumpPlaceholder")}
          className="min-h-11 min-w-0 flex-1 rounded-[12px] border border-border-input/60 bg-surface-card px-3 text-[15px]"
        />
        <button
          type="submit"
          disabled={dump.trim().length < 2 || disabled}
          className="min-h-11 shrink-0 rounded-[12px] bg-accent-voice-soft px-4 text-[13px] font-semibold text-[#9A3412] disabled:opacity-50"
        >
          {t("planSend")}
        </button>
      </form>

      <form
        className="mt-2 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void submitManual();
        }}
      >
        <input
          ref={manualRef}
          value={manual}
          onChange={(event) => setManual(event.target.value)}
          maxLength={60}
          aria-label={t("planAddPlaceholder")}
          placeholder={t("planAddPlaceholder")}
          className="min-h-11 min-w-0 flex-1 rounded-[12px] border border-border-input/60 bg-surface-card px-3 text-[15px]"
        />
        <button
          type="submit"
          disabled={!manual.trim() || disabled}
          className="min-h-11 shrink-0 rounded-[12px] bg-action-later px-4 text-[13px] font-semibold text-action-later-text disabled:opacity-50"
        >
          {t("planAdd")}
        </button>
      </form>
    </div>
  );
}
