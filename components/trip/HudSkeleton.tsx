import type { ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

/** Zone-1 placeholder while `useTripController` loads the Trip bundle. */
export function HudSkeleton(): ReactElement {
  return (
    <div aria-busy="true" className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Skeleton className="h-11 flex-1 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
      </div>
      <Skeleton className="h-11 w-28 rounded-full" />
    </div>
  );
}
