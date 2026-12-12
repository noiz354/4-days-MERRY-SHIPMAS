import type { Metadata } from "next";
import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Offline — Family Travel Co-Pilot" };

/** Offline fallback Screen, pre-cached by Serwist (app/sw.ts). */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-6 py-8">
      <div className="rounded-[28px] border border-[#948F86]/40 bg-surface-card p-6 shadow-[0_6px_0_0_#D4CFC5,0_12px_24px_rgba(24,24,27,0.06)]">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent-voice-soft">
          <WifiOff aria-hidden className="size-6 text-[#9A3412]" strokeWidth={2.5} />
        </span>
        <h1 className="mt-4 text-[24px] font-semibold leading-[1.2]">
          You&apos;re offline
        </h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
          This screen isn&apos;t saved on your phone yet. The trip you already
          started stays available from the home screen.
        </p>
        <Link
          href="/"
          className="mt-6 flex h-14 w-full items-center justify-center rounded-[16px] bg-accent-voice px-6 text-[16px] font-semibold text-white shadow-[0_6px_0_0_#9A3412] transition-[transform,box-shadow] duration-75 ease-out active:translate-y-[4px] active:shadow-[0_2px_0_0_#9A3412]"
        >
          Try the start screen
        </Link>
      </div>
    </main>
  );
}
