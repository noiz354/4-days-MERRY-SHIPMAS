import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/codse-animata/animata/list/avatar-list.tsx`.
 * Initials instead of photos (no network images), no animation, so
 * `prefers-reduced-motion` is satisfied by construction.
 */
export type AvatarMember = { id: string; name: string; joined?: boolean };

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

export function AvatarList({
  items,
  label,
  className,
}: {
  items: readonly AvatarMember[];
  label: string;
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <ul aria-label={label} className={cn("flex shrink-0 items-center", className)}>
      {items.map((item, index) => (
        <li
          key={item.id}
          title={item.name}
          className={cn(
            "relative flex size-10 items-center justify-center rounded-full border-2 border-surface-card bg-accent-voice-soft text-[12px] font-semibold text-[#9A3412]",
            index > 0 && "-ml-2",
          )}
        >
          <span aria-hidden>{initials(item.name)}</span>
          <span className="sr-only">{item.name}</span>
          {item.joined ? (
            <span
              aria-hidden
              className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface-card bg-action-done"
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
