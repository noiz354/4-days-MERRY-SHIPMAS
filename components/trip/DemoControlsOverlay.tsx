"use client";

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { RotateCcw, X } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { useLang } from "@/lib/i18n";
import { AiTelemetryPanel } from "./AiTelemetryPanel";
import type { DemoShortcutId, DemoShortcuts } from "./useDemoShortcuts";

export type DemoControlsOverlayProps = {
  open: boolean;
  shortcuts: DemoShortcuts;
  onClose: () => void;
};

const SHORTCUTS: { id: DemoShortcutId; en: string; idText: string }[] = [
  { id: 1, en: "Cross-Trip Flashback", idText: "Uji Flashback Trip Lalu" },
  { id: 2, en: "Rain + Rest Area T-5m", idText: "Hujan + Rest Area T-5m" },
  { id: 3, en: "Arrival Offloading + Car Photo", idText: "Offloading + Foto Bagasi" },
  { id: 4, en: "T-5m ADHD Wake-Up Alarm", idText: "Alarm ADHD Level 3 T-5m" },
  { id: 5, en: "Room Vision HITL", idText: "Vision Kamar (HITL)" },
  { id: 6, en: "Garmin Debrief + Phoenix", idText: "Debrief Garmin + Phoenix" },
];

/**
 * Artboard 18 — Jury Demo bottom drawer. Geometry adapted from
 * `adopt/shadcnblocks-kibo/.../ui/drawer.tsx` L48–73; the explicit `keydown
 * Escape` handler fixes the missing-dismiss finding (`RUNTIME-VERIFIED.md` #54).
 */
export function DemoControlsOverlay({
  open,
  shortcuts,
  onClose,
}: DemoControlsOverlayProps): ReactElement | null {
  const { t, lang } = useLang();
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const phoenixUrl = process.env.NEXT_PUBLIC_PHOENIX_URL;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable === true;
      if (typing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      const digit = Number(event.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= 6) {
        event.preventDefault();
        shortcuts.run(digit as DemoShortcutId);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [onClose, open, shortcuts]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={onClose}
        className="pb-backdrop-enter absolute inset-0 cursor-default bg-[rgba(35,35,37,0.6)]"
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-controls-title"
        data-slot="demo-controls"
        className="pb-sheet-enter relative z-10 max-h-[86dvh] w-full overflow-y-auto rounded-t-[28px] border-t border-[#948F86]/40 bg-surface-card px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_32px_rgba(24,24,27,0.28)]"
      >
        <div aria-hidden className="mx-auto mt-1 h-1.5 w-10 rounded-full bg-border-input/40" />

        <div className="mt-3 flex items-center justify-between gap-3">
          <h2 id="demo-controls-title" className="text-[20px] font-semibold leading-[1.25]">
            {t("demoTitle")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("demoClose")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border-input/40 text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
          >
            <X aria-hidden className="size-5" strokeWidth={2.4} />
          </button>
        </div>

        <ol className="mt-3 flex flex-col gap-2">
          {SHORTCUTS.map((shortcut) => (
            <li key={shortcut.id}>
              <button
                type="button"
                onClick={() => shortcuts.run(shortcut.id)}
                className="flex min-h-11 w-full items-center gap-3 rounded-[12px] border border-border-input/40 bg-bg-canvas/60 px-3 py-2 text-left transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
              >
                <Kbd aria-hidden>{shortcut.id}</Kbd>
                <span className="min-w-0 flex-1 text-[13px] font-semibold leading-[1.35]">
                  {lang === "id" ? shortcut.idText : shortcut.en}
                </span>
              </button>
            </li>
          ))}
        </ol>

        <AiTelemetryPanel open={open} />

        <a
          href={phoenixUrl ?? "#"}
          target="_blank"
          rel="noreferrer"
          aria-disabled={phoenixUrl ? undefined : true}
          onClick={phoenixUrl ? undefined : (event) => event.preventDefault()}
          className="mt-3 flex min-h-11 items-center justify-center rounded-[12px] border border-border-input/40 px-4 text-[13px] font-semibold text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          {phoenixUrl ? t("demoPhoenixOpen") : t("demoPhoenixUnset")}
        </a>

        <button
          type="button"
          onClick={shortcuts.reset}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-hud-pill px-4 text-[13px] font-semibold text-white transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          <RotateCcw aria-hidden className="size-4" strokeWidth={2.4} />
          {t("demoReset")}
        </button>
      </div>
    </div>
  );
}
