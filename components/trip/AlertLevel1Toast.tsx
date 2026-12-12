"use client";

import type { ReactElement } from "react";
import { BellRing } from "lucide-react";
import type { AlertPayload } from "@/lib/alert-wire";

/**
 * Level 1 `sonner` body: `role="status"`, ≥ 5 s, non-blocking (brief 10c §3).
 */
export function AlertLevel1Toast({
  alert,
}: {
  alert: AlertPayload;
}): ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full items-start gap-2 rounded-[16px] border border-info-weather/30 bg-[#E0F2FE] px-4 py-3 text-[#075985] shadow-[0_6px_16px_rgba(24,24,27,0.12)]"
    >
      <BellRing aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={2.6} />
      <div className="min-w-0">
        <p className="text-[13px] font-bold leading-[1.35]">{alert.title}</p>
        <p className="mt-0.5 text-[12px] leading-[1.45]">{alert.message}</p>
      </div>
    </div>
  );
}
