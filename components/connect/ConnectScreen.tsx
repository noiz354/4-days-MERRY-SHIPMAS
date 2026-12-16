"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLang } from "@/lib/i18n";
import { withTripId } from "@/lib/trip-url";
import { cn } from "@/lib/utils";
import { FamilyCodeCard } from "./FamilyCodeCard";
import { JoinedMembersCard } from "./JoinedMembersCard";
import { QuickHardwareConnect } from "./QuickHardwareConnect";
import { useConnectTrip } from "./useConnectTrip";

function LoadingCards() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <Skeleton className="h-[196px] w-full rounded-[28px]" />
      <Skeleton className="h-[172px] w-full rounded-[28px]" />
      <Skeleton className="h-[232px] w-full rounded-[28px]" />
    </div>
  );
}

/** 07 — Connect the family: code card, live Member roster, optional hardware. */
export function ConnectScreen() {
  const router = useRouter();
  const { t } = useLang();
  const { state, saving, online, toggle, retry } = useConnectTrip();

  const openPlan = () =>
    router.push(withTripId("/plan", state.status === "ready" ? state.tripId : undefined));

  return (
    <main
      className={cn(
        "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4",
        !online && "pt-16",
      )}
    >
      <header className="mb-5">
        <h1 className="text-[24px] font-semibold leading-[1.2]">
          {t("connectTitle")}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
          {t("connectSubtitle")}
        </p>
      </header>

      {state.status === "loading" ? <LoadingCards /> : null}

      {state.status === "error" ? (
        <Card role="alert">
          <CardHeader className="flex-col">
            <CardTitle>{t("connectErrorTitle")}</CardTitle>
            <CardDescription>{t("connectErrorBody")}</CardDescription>
          </CardHeader>
          <Button
            type="button"
            variant="secondary"
            size="compact"
            className="min-h-11"
            onClick={retry}
          >
            {t("retry")}
          </Button>
        </Card>
      ) : null}

      {state.status === "ready" ? (
        <div className="flex flex-col gap-5">
          <FamilyCodeCard code={state.code} />
          <JoinedMembersCard members={state.members} />
          <QuickHardwareConnect
            flags={state.flags}
            saving={saving}
            offline={!online || state.offline}
            onToggle={toggle}
          />
        </div>
      ) : null}

      <div className="mt-auto pt-6">
        <Button
          type="button"
          variant="primary"
          size="action"
          className="h-14 w-full"
          onClick={openPlan}
        >
          {t("openPlanner")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="action"
          className="mt-3 h-[52px] w-full"
          onClick={openPlan}
        >
          {t("skipForNow")}
        </Button>
      </div>
    </main>
  );
}
