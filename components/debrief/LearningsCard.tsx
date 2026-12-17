"use client";

import { useState } from "react";
import { SendHorizonal, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { formatTelegramSummary } from "@/lib/debrief-analytics";
import { useLang } from "@/lib/i18n";
import { useCopyToClipboard } from "@/lib/use-copy-to-clipboard";
import type { DebriefPayload, TripBundle } from "@/lib/types";

type Props = {
  bundle: TripBundle;
  debrief: DebriefPayload;
  onAddLearning: (content: string) => Promise<boolean>;
  onNextTrip: () => void;
  onDoneHome: () => void;
};

/** AI learnings (FAMILY_EPISODE) + Telegram share fallback + next-Trip CTA. */
export function LearningsCard({ bundle, debrief, onAddLearning, onNextTrip, onDoneHome }: Props) {
  const { t, lang } = useLang();
  const { copy } = useCopyToClipboard();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const share = async (): Promise<void> => {
    const ok = await copy(formatTelegramSummary(bundle, debrief, lang));
    toast[ok ? "success" : "error"](ok ? t("debriefCopied") : t("debriefCopyFailed"));
  };

  const saveNote = async (): Promise<void> => {
    const trimmed = note.trim();
    if (trimmed.length === 0 || saving) return;
    setSaving(true);
    const ok = await onAddLearning(trimmed);
    setSaving(false);
    if (ok) setNote("");
  };

  return (
    <Card>
      <div className="flex items-center gap-2">
        <Sparkles aria-hidden className="size-4 shrink-0 text-accent-voice" strokeWidth={2.5} />
        <CardTitle>{t("debriefLearningsTitle")}</CardTitle>
      </div>

      {debrief.learnings.length === 0 ? (
        <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
          {t("debriefLearningsEmpty")}
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {debrief.learnings.map((line) => (
            <li
              key={line}
              className="flex min-h-11 items-start gap-2 rounded-[16px] bg-accent-voice-soft px-3 py-2.5 text-[15px] leading-[1.45] text-[#9A3412]"
            >
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-voice" />
              <span className="min-w-0 flex-1">{line}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="debrief-add-note">
          {t("debriefAddNotePlaceholder")}
        </label>
        <input
          id="debrief-add-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t("debriefAddNotePlaceholder")}
          className="h-11 min-w-0 flex-1 rounded-[16px] border border-border-input/60 bg-surface-card px-3 text-[15px] text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill"
        />
        <Button
          type="button"
          variant="hud"
          size="compact"
          onClick={() => void saveNote()}
          disabled={saving || note.trim().length === 0}
          className="shrink-0"
        >
          <SendHorizonal aria-hidden className="size-4" strokeWidth={2.5} />
          {t("debriefAddNote")}
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <Button type="button" variant="secondary" size="action" onClick={() => void share()}>
          {t("debriefShareTelegram")}
        </Button>
        <Button type="button" size="hero" onClick={onNextTrip}>
          {t("debriefNextTrip")}
        </Button>
        <Button type="button" variant="primary" size="action" className="min-h-11 w-full" onClick={onDoneHome}>
          {t("debriefDoneHome")}
        </Button>
      </div>
    </Card>
  );
}
