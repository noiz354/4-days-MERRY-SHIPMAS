/** Placeholder target for Step 3's `Next`; brief 06 builds the snack screen. */
export default function SetupStep4Page() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <header className="flex h-11 items-center justify-between gap-3">
        <div aria-hidden className="flex flex-1 items-center gap-2">
          {[1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className="h-1 flex-1 rounded-full bg-accent-voice"
            />
          ))}
        </div>
        <span className="text-[13px] font-semibold tabular-nums text-ink-muted">
          4 / 4
        </span>
      </header>
      <h1 className="mt-6 text-[24px] font-semibold leading-[1.2]">
        Snacks &amp; weather
      </h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        Step 4 is built by brief 06.
      </p>
    </main>
  );
}
