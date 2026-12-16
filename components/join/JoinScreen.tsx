"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/i18n";
import { normalizeTripCode } from "@/lib/trip-code";
import { cn } from "@/lib/utils";
import { IdentityPicker } from "./IdentityPicker";
import { JoinAsNewMember } from "./JoinAsNewMember";
import { TripFoundStrip } from "./TripFoundStrip";
import { useJoinFlow } from "./useJoinFlow";

const SLOTS = [0, 1, 2, 3, 4, 5] as const;

/** 08 — Join a Trip with a 6-digit code, then pick who you are. */
export function JoinScreen() {
  const { t } = useLang();
  const { code, memberId, mode, onboarding, lookup, joining, memberError, online, otpRef, onCodeChange, selectMember, setMode, join, retry } = useJoinFlow();

  const trip = lookup.status === "ready" ? lookup.trip : null;
  const selectedMember =
    trip?.members.find((member) => member.id === memberId) ?? null;
  const isNew = mode?.kind === "new";
  const canJoin =
    online &&
    !joining &&
    (selectedMember !== null ||
      (isNew && mode.displayName.trim().length >= 2));
  const invalid = lookup.status === "code-error";
  const showCta = code.length === 6 && !invalid;

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3",
        !online && "pt-16",
      )}
    >
      <header className="mb-5 flex items-start gap-3">
        <Link
          href="/"
          aria-label={t("joinBack")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border-input/40 bg-surface-card text-ink transition-[transform,box-shadow] duration-75 ease-out hover:bg-action-later focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas"
        >
          <ArrowLeft aria-hidden className="size-5" strokeWidth={2.5} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] font-semibold leading-[1.2]">
            {t("joinTitle")}
          </h1>
          <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
            {t("joinSubtitle")}
          </p>
        </div>
      </header>

      <div className="mb-4">
        <InputOTP
          ref={otpRef}
          id="join-code"
          name="join-code"
          value={code}
          onChange={onCodeChange}
          maxLength={6}
          pattern="^[0-9]+$"
          pasteTransformer={normalizeTripCode}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={t("joinCodeLabel")}
          aria-invalid={invalid}
          aria-describedby={invalid ? "join-code-error" : undefined}
          disabled={joining}
          containerClassName="w-full"
        >
          <InputOTPGroup>
            {SLOTS.map((index) => (
              <InputOTPSlot
                key={index}
                index={index}
                invalid={invalid}
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      {invalid ? (
        <Alert id="join-code-error" tone="error" className="mb-4">
          {t("joinCodeNotFound")}
        </Alert>
      ) : null}

      {!online ? (
        <Alert tone="info" className="mb-4">
          {t("joinOffline")}
        </Alert>
      ) : null}

      {lookup.status === "network" ? (
        <Alert tone="error" className="mb-4">
          <span className="flex-1">{t("joinNetworkError")}</span>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            onClick={retry}
            disabled={!online}
          >
            {t("retry")}
          </Button>
        </Alert>
      ) : null}

      {lookup.status === "loading" ? (
        <div aria-busy="true" className="flex flex-col gap-3">
          {SLOTS.slice(0, 3).map((index) => (
            <Skeleton key={index} className="h-[64px] w-full rounded-[20px]" />
          ))}
        </div>
      ) : null}

      {trip ? (
        <>
          <TripFoundStrip trip={trip} />
          <h2
            id="join-identity-title"
            className="mb-3 text-[20px] font-semibold leading-[1.2]"
          >
            {t("joinIdentityTitle")}
          </h2>
          <IdentityPicker
            members={trip.members}
            selectedId={memberId}
            onSelect={selectMember}
            disabled={joining}
          />
          <JoinAsNewMember value={mode} onChange={setMode} onboarding={onboarding} disabled={joining} />
        </>
      ) : null}

      {memberError ? (
        <Alert tone="error" className="mb-4">
          {t("joinMemberNotFound")}
        </Alert>
      ) : null}

      {showCta ? (
        <Button
          type="button"
          variant="primary"
          size="action"
          className="mt-auto h-14 w-full"
          onClick={join}
          disabled={!canJoin}
          aria-busy={joining}
        >
          {joining ? t("joinBusy") : t("joinCta")}
        </Button>
      ) : null}
    </main>
  );
}
