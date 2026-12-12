/** Placeholder target for `/join`; brief 15 builds the debrief. */
export default function DebriefPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-6">
      <h1 className="text-[24px] font-semibold leading-[1.2]">Trip debrief</h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        The debrief screen is built by brief 15.
      </p>
    </main>
  );
}
