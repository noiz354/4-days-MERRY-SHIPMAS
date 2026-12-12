"use client";

import type { ReactElement } from "react";
import { CardHeader } from "@/components/ui/card";

/** Grouped-panels header (ntfy `Notifications` card title, token-styled). */
export function PanelHeader({
  id,
  title,
  subtitle,
}: {
  id: string;
  title: string;
  subtitle?: string;
}): ReactElement {
  return (
    <CardHeader>
      <div>
        <h2 id={id} className="text-[20px] font-semibold leading-[1.2]">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-[13px] leading-[1.5] text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
    </CardHeader>
  );
}
