import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/codse-animata/animata/skeleton/category-skeleton.tsx`
 * L16–44. The 201px SVG glyph card is replaced by token skeleton rows shaped
 * like `DraftItemRow` so the loading list keeps the same rhythm.
 */
export function CategorySkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("flex flex-col gap-2.5", className)}
      data-slot="category-skeleton"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="rounded-[20px] border border-[#948F86]/40 bg-surface-card p-3 shadow-[0_4px_0_0_#D4CFC5]"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-[12px]" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-2.5 w-1/3" />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-11 flex-1" />
          </div>
        </div>
      ))}
    </div>
  );
}
