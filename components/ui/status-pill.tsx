import { cn } from "@/lib/utils";

/** Adapted from `adopt/shadcnblocks-kibo/packages/status` + `smarts-uz NetworkStatus`. */
export function StatusPill({
  online,
  label,
  className,
}: {
  online: boolean;
  label: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex min-h-7 items-center gap-2 rounded-full border border-border-input/40 bg-surface-card px-2.5 text-[12px] font-semibold text-ink-muted",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full",
          online ? "bg-action-done" : "bg-warn-hitl",
        )}
      />
      {label}
    </span>
  );
}
