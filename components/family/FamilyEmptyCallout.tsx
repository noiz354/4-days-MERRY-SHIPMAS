"use client";

import type { ReactElement } from "react";
import Link from "next/link";

export type FamilyEmptyCalloutProps = {
  message: string;
  /** `null` hides the CTA (KID/TODDLER see read-only text). */
  cta: { href: "/plan" | "/trip"; label: string } | null;
};

const CTA_CLASS =
  "inline-flex min-h-11 w-full items-center justify-center rounded-[16px] bg-accent-voice px-4 text-[15px] font-semibold text-white shadow-[0_6px_0_0_#9A3412] transition-[transform,box-shadow,background-color] duration-75 ease-out hover:bg-[#A93A0B] active:translate-y-[4px] active:shadow-[0_2px_0_0_#9A3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas";

/** 0% / empty callout with the `/plan` CTA for ADULT. */
export function FamilyEmptyCallout({ message, cta }: FamilyEmptyCalloutProps): ReactElement {
  return (
    <section className="mb-4 w-full rounded-[24px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5]">
      <p className="text-[15px] leading-[1.5]">{message}</p>
      {cta !== null ? (
        <Link href={cta.href} className={`mt-3 ${CTA_CLASS}`}>
          {cta.label}
        </Link>
      ) : null}
    </section>
  );
}
