"use client";

import type { ReactElement } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategorySkeleton } from "@/components/ui/category-skeleton";

const SHELL =
  "mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3";

export function FamilyLoadingView({ title, loadingLabel }: { title: string; loadingLabel: string }): ReactElement {
  return (
    <main className={`${SHELL} gap-4`}>
      <div className="flex items-center gap-3">
        <span className="size-11 shrink-0 rounded-full bg-action-later" aria-hidden />
        <h1 className="text-[24px] font-semibold leading-[1.2]">{title}</h1>
      </div>
      <CategorySkeleton rows={3} />
      <span className="sr-only" role="status">
        {loadingLabel}
      </span>
    </main>
  );
}

export function FamilyErrorView({
  title,
  body,
  retryLabel,
  onRetry,
}: {
  title: string;
  body: string;
  retryLabel: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <main className={SHELL}>
      <div className="mb-4 flex h-11 items-center gap-3">
        <span className="size-11 shrink-0 rounded-full bg-action-later" aria-hidden />
        <h1 className="text-[24px] font-semibold leading-[1.2]">{title}</h1>
      </div>
      <div
        role="alert"
        className="mt-6 flex flex-col items-start gap-3 rounded-[24px] border border-[#948F86]/40 bg-surface-card p-4 shadow-[0_4px_0_0_#D4CFC5]"
      >
        <p className="flex items-start gap-2 text-[15px] font-medium leading-[1.5]">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-alert-missing" strokeWidth={2.5} />
          <span>{body}</span>
        </p>
        <Button type="button" variant="primary" size="compact" className="min-h-11 px-5" onClick={onRetry}>
          {retryLabel}
        </Button>
      </div>
    </main>
  );
}
