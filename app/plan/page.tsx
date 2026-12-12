/** Placeholder target for `/connect`; brief 09 builds the planner. */
export default function PlanPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-6">
      <h1 className="text-[24px] font-semibold leading-[1.2]">Trip planner</h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        The planner is built by brief 09.
      </p>
    </main>
  );
}
