/**
 * Placeholder target for Step 1's `Next` and the offline navigation AC.
 * Brief 03 (`docs/prompts/pages/03-setup-2.md`) replaces this with the roster Screen.
 */
export default function SetupStep2Page() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
      <header className="flex h-11 items-center justify-between gap-3">
        <div aria-hidden className="flex flex-1 items-center gap-2">
          {[1, 2, 3, 4].map((index) => (
            <span
              key={index}
              className={
                index <= 2
                  ? "h-1 flex-1 rounded-full bg-accent-voice"
                  : "h-1 flex-1 rounded-full bg-[#8C867B]/30"
              }
            />
          ))}
        </div>
        <span className="text-[13px] font-semibold tabular-nums text-ink-muted">
          2 / 4
        </span>
      </header>
      <h1 className="mt-6 text-[24px] font-semibold leading-[1.2]">
        Who is coming along?
      </h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        Step 2 roster is built by brief 03.
      </p>
    </main>
  );
}
