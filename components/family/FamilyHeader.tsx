"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AvatarList } from "@/components/ui/AvatarList";
import type { Member } from "@/lib/types";

export type FamilyHeaderProps = {
  title: string;
  backLabel: string;
  backHref: "/kid" | "/trip" | "/";
  membersLabel: string;
  members: readonly Member[];
};

/** Family header: 44px back button, title, joined-member avatars. */
export function FamilyHeader({
  title,
  backLabel,
  backHref,
  membersLabel,
  members,
}: FamilyHeaderProps): ReactElement {
  return (
    <header className="mb-4 flex min-h-11 items-center gap-3">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-action-later text-ink shadow-[0_4px_0_0_#C7C5BE] transition-[transform,box-shadow,background-color] duration-75 ease-out hover:bg-[#DDDCD6] active:translate-y-[2px] active:shadow-[0_2px_0_0_#C7C5BE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
      >
        <ArrowLeft aria-hidden className="size-5" strokeWidth={2.5} />
      </Link>
      <h1 className="min-w-0 flex-1 text-[24px] font-semibold leading-[1.2] [overflow-wrap:anywhere]">{title}</h1>
      <AvatarList
        label={membersLabel}
        items={members.map((member) => ({
          id: member.id,
          name: member.displayName,
          joined: member.joined,
        }))}
      />
    </header>
  );
}
