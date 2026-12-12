/** Placeholder target for `/settings`; brief 13 builds hardware & toggles. */
export default function SettingsPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-6">
      <h1 className="text-[24px] font-semibold leading-[1.2]">Settings</h1>
      <p className="mt-2 text-[15px] text-ink-muted">
        Hardware sync and toggles are built by brief 13.
      </p>
    </main>
  );
}
