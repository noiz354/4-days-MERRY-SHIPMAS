"use client";

import type { ReactElement } from "react";
import { Card } from "@/components/ui/card";
import { useLang } from "@/lib/i18n";
import { PanelHeader } from "./PanelHeader";
import { PwaPushGuidesCard } from "./PwaPushGuidesCard";
import { DiagnosticsSyncCard } from "./DiagnosticsSyncCard";

/** Panel 4 — PWA/Push/diagnostics orchestrator (brief 13 §1, Panel 4). */
export function PlatformPwaPanel(): ReactElement {
  const { t } = useLang();
  return (
    <Card aria-labelledby="settings-platform-title">
      <PanelHeader id="settings-platform-title" title={t("settingsPlatformPanel")} />
      <div className="flex flex-col gap-3">
        <PwaPushGuidesCard />
        <DiagnosticsSyncCard />
      </div>
    </Card>
  );
}
