"use client";

import type { ReactElement } from "react";
import { Badge } from "@/components/ui/badge";
import { useLang } from "@/lib/i18n";
import type { NarrowedVoiceAction } from "@/lib/voice-utils";
import { TtsReplyPlayer } from "./TtsReplyPlayer";
import type { VoiceReplyState } from "./usePushToTalk";

export type VoiceReplyCardProps = {
  reply: VoiceReplyState;
  isSpeaking: boolean;
  onReplay: () => void;
  onStop: () => void;
};

function actionLabelKey(action: NarrowedVoiceAction) {
  switch (action.type) {
    case "item.updated":
      return "pttActionUpdated" as const;
    case "item.created":
      return "pttActionCreated" as const;
    case "memory.created":
      return "pttActionMemory" as const;
    case "phase":
      return "pttActionPhase" as const;
    default:
      return "pttActionStop" as const;
  }
}

/**
 * Persistent reply bubble (`role="status"` `aria-live="polite"`): displays
 * heard transcript, `res.reply` verbatim, executed action chips, and TTS player.
 */
export function VoiceReplyCard({
  reply,
  isSpeaking,
  onReplay,
  onStop,
}: VoiceReplyCardProps): ReactElement {
  const { t } = useLang();

  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="voice-reply-bubble"
      className="mt-4 flex flex-col gap-2.5 rounded-[16px] border border-border-input/40 bg-bg-canvas p-4"
    >
      {reply.transcript ? (
        <p className="text-[12px] text-ink-muted">
          <span className="font-semibold text-ink">{t("pttHeardLabel")}: </span>
          &ldquo;{reply.transcript}&rdquo;
        </p>
      ) : null}
      <p className="text-[15px] font-semibold leading-[1.45] text-ink">
        {reply.reply}
      </p>
      {reply.actions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {reply.actions.map((action, index) => (
            <Badge key={`${action.type}-${index}`} tone="start" size="sm">
              {t(actionLabelKey(action))}
            </Badge>
          ))}
        </div>
      ) : null}
      <TtsReplyPlayer
        reply={reply.reply}
        replyLang={reply.lang}
        isSpeaking={isSpeaking}
        onReplay={onReplay}
        onStop={onStop}
      />
    </div>
  );
}
