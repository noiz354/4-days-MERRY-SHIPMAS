"use client";

import type { ReactElement } from "react";
import { Square, Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type TtsReplyPlayerProps = {
  reply: string;
  replyLang: "id" | "en";
  isSpeaking: boolean;
  onReplay: () => void;
  onStop: () => void;
  className?: string;
};

/**
 * Adapted from `adopt/audiocn-ui/components/ui/audio-player.tsx` L210–253 and
 * `adopt/lobehub-lobe-tts/src/react/AudioPlayer/index.tsx` L53–179.
 * Replays or stops `res.reply` with `.lang` strictly bound to `res.lang`.
 */
export function TtsReplyPlayer({
  reply,
  replyLang,
  isSpeaking,
  onReplay,
  onStop,
  className,
}: TtsReplyPlayerProps): ReactElement {
  const { t } = useLang();

  return (
    <div
      data-slot="tts-reply-player"
      data-reply-lang={replyLang}
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border-input/25 pt-2.5",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={isSpeaking ? onStop : onReplay}
          disabled={!reply.trim()}
          aria-label={isSpeaking ? t("pttStopAudio") : t("pttReplay")}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[12px] bg-accent-voice-soft px-3 text-[13px] font-semibold text-[#9A3412] transition-[transform,box-shadow] duration-75 ease-out enabled:active:translate-y-[2px] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {isSpeaking ? (
            <Square aria-hidden className="size-4 fill-current" strokeWidth={2.2} />
          ) : (
            <Volume2 aria-hidden className="size-4" strokeWidth={2.2} />
          )}
          <span>{isSpeaking ? t("pttStopAudio") : t("pttReplay")}</span>
        </button>
      </div>
      <Badge tone="destination" size="sm">
        {replyLang === "id" ? "ID" : "EN"}
      </Badge>
    </div>
  );
}
