"use client";

import { AvatarList } from "@/components/ui/AvatarList";
import type { TripLookup } from "@/lib/api";
import { phaseStepNumber } from "@/lib/join-utils";
import { useLang } from "@/lib/i18n";

/** Compact "trip found" strip: route, step, and the roster at a glance. */
export function TripFoundStrip({ trip }: { trip: TripLookup }) {
  const { t } = useLang();

  return (
    <section className="mb-5 rounded-[16px] bg-accent-voice-soft px-4 py-3">
      <p className="text-[15px] font-semibold leading-[1.4] text-[#9A3412]">
        {trip.origin.name} <span aria-hidden>→</span> {trip.destination.name}
      </p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <span className="text-[12px] font-semibold text-[#9A3412]">
          {t("joinStep", { step: String(phaseStepNumber(trip.phase)) })}
        </span>
        <AvatarList
          items={trip.members.map((member) => ({
            id: member.id,
            name: member.displayName,
          }))}
          label={t("membersTitle")}
        />
      </div>
    </section>
  );
}
