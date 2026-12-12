"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { Users } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { Member } from "@/lib/types";
import { cn } from "@/lib/utils";

export type RoleSwitcherOverlayProps = {
  members: readonly Member[];
  selected: string | "all";
  onSelect: (value: string | "all") => void;
  onClose: () => void;
};

/**
 * Sheet adapted from `adopt/shadcn-ui-ui/.../ui/drawer.tsx` with the
 * focus/Escape handling already used by `ResumeOverlay`.
 */
export function RoleSwitcherOverlay({
  members,
  selected,
  onSelect,
  onClose,
}: RoleSwitcherOverlayProps): ReactElement {
  const { t } = useLang();
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    first.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = panel.current?.querySelectorAll<HTMLElement>(
        "button, a[href]",
      );
      if (!focusable || focusable.length === 0) return;
      const firstEl = focusable[0];
      const lastEl = focusable[focusable.length - 1];
      if (!firstEl || !lastEl) return;
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault();
        lastEl.focus();
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [onClose]);

  const options: { id: string | "all"; name: string }[] = [
    { id: "all", name: t("tripAllMembers") },
    ...members.map((member) => ({ id: member.id, name: member.displayName })),
  ];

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
        aria-labelledby="role-filter-title"
        className="pb-sheet-enter relative z-10 mx-6 mb-[calc(16px+env(safe-area-inset-bottom))] w-[calc(100%-48px)] max-w-[432px] rounded-[28px] border border-[#948F86]/40 bg-surface-card p-6 shadow-[0_6px_0_0_#D4CFC5,0_16px_40px_rgba(24,24,27,0.24)]"
      >
        <h2
          id="role-filter-title"
          className="text-[20px] font-semibold leading-[1.25]"
        >
          {t("tripRoleFilterTitle")}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {options.map((option, index) => {
            const active = option.id === selected;
            return (
              <button
                key={option.id}
                ref={index === 0 ? first : undefined}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelect(option.id);
                  onClose();
                }}
                className={cn(
                  "min-h-11 truncate rounded-[12px] border px-3 text-[13px] font-semibold transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2",
                  active
                    ? "border-hud-pill bg-hud-pill text-white"
                    : "border-border-input/40 bg-surface-card text-ink",
                )}
              >
                {option.name}
              </button>
            );
          })}
        </div>
        <Link
          href="/family"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-border-input/40 text-[13px] font-semibold text-ink transition-[transform,background-color] duration-75 ease-out active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2"
        >
          <Users aria-hidden className="size-4" strokeWidth={2.2} />
          {t("tripOpenFamily")}
        </Link>
      </div>
    </div>
  );
}
