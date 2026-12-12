"use client";

import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

/** iOS Add-to-Home-Screen guide + Brave note + App Badge (guarded), Panel 4a. */
export function PwaGuideExtras({
  ios,
  brave,
  badgeCount,
  badgeOk,
  iosGuideOpen,
  onToggleIosGuide,
  onSetBadge,
  onClearBadge,
}: {
  ios: boolean;
  brave: boolean;
  badgeCount: number;
  badgeOk: boolean;
  iosGuideOpen: boolean;
  onToggleIosGuide: () => void;
  onSetBadge: () => void;
  onClearBadge: () => void;
}): ReactElement {
  const { t } = useLang();
  return (
    <>
      {ios ? (
        <div className="rounded-[16px] border border-border-input/30 px-3 py-3">
          <button
            type="button"
            aria-expanded={iosGuideOpen}
            onClick={onToggleIosGuide}
            className="inline-flex min-h-11 w-full items-center text-left text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
          >
            {t("settingsIosGuide")}
          </button>
          {iosGuideOpen ? (
            <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-[13px] leading-[1.5] text-ink-muted">
              <li>{t("settingsIos1")}</li>
              <li>{t("settingsIos2")}</li>
              <li>{t("settingsIos3")}</li>
            </ol>
          ) : null}
        </div>
      ) : null}

      {brave ? (
        <p role="status" className="text-[13px] leading-[1.5] text-ink-muted">
          <strong className="font-semibold">{t("settingsBraveTitle")}.</strong>{" "}
          {t("settingsBraveBody")}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 rounded-[16px] border border-border-input/30 px-3 py-2">
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-[1.3]">
            {t("settingsBadgeSet")} · <span className="tabular-nums">{badgeCount}</span>
          </p>
          <p className="text-[13px] leading-[1.4] text-ink-muted">
            {badgeOk ? t("settingsBadgeSet") : t("settingsBadgeUnsupported")}
          </p>
        </div>
        <span className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="compact"
            className="min-h-11"
            disabled={!badgeOk}
            onClick={onSetBadge}
          >
            {t("settingsBadgeSet")}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            className="min-h-11"
            disabled={!badgeOk || badgeCount === 0}
            onClick={onClearBadge}
          >
            {t("settingsBadgeClear")}
          </Button>
        </span>
      </div>
    </>
  );
}
