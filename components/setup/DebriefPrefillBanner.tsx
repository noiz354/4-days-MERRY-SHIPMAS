"use client";

import { Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";

/** Step 3 entry from `/debrief?` — family roster already in `pb.setup`. */
export function DebriefPrefillBanner({
  familyName,
  memberCount,
}: {
  familyName: string;
  memberCount: number;
}) {
  const { t } = useLang();

  return (
    <section
      role="status"
      className="mb-4 flex items-start gap-3 rounded-[16px] bg-accent-voice-soft px-4 py-3 text-[#9A3412]"
    >
      <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold leading-[1.35]">
          {t("debriefPrefill")}
        </p>
        <p className="mt-0.5 truncate text-[13px] tabular-nums">
          {familyName || "—"} ·{" "}
          {t("debriefMemberCount", { count: String(memberCount) })}
        </p>
      </div>
    </section>
  );
}
