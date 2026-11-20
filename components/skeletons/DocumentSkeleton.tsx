"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function DocumentSkeleton() {
  return (
    <div
      data-testid="document-skeleton"
      className="h-full overflow-y-auto bg-background/50 px-8 pt-8 md:px-12"
      aria-busy="true"
      aria-label="Loading document"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Document Title Skeleton */}
        <div className="space-y-3 pb-4">
          <Skeleton className="h-8 w-3/5 rounded-lg bg-white/10" />
          <Skeleton className="h-4 w-2/5 rounded bg-white/6" />
        </div>

        {/* First Block Group */}
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-full rounded bg-white/7" />
          <Skeleton className="h-4 w-11/12 rounded bg-white/6" />
          <Skeleton className="h-4 w-4/5 rounded bg-white/6" />
        </div>

        {/* Sub-heading */}
        <div className="pt-4">
          <Skeleton className="h-6 w-1/3 rounded-md bg-white/9" />
        </div>

        {/* Second Block Group */}
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-full rounded bg-white/7" />
          <Skeleton className="h-4 w-5/6 rounded bg-white/6" />
          <Skeleton className="h-4 w-3/4 rounded bg-white/6" />
        </div>

        {/* Third Block Group with bullet/checklist imitation */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-3">
            <Skeleton className="size-4 shrink-0 rounded bg-white/10" />
            <Skeleton className="h-3.5 w-2/3 rounded bg-white/6" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-4 shrink-0 rounded bg-white/10" />
            <Skeleton className="h-3.5 w-1/2 rounded bg-white/6" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="size-4 shrink-0 rounded bg-white/10" />
            <Skeleton className="h-3.5 w-3/5 rounded bg-white/6" />
          </div>
        </div>
      </div>
    </div>
  );
}
