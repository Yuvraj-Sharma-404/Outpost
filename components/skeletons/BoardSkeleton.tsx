"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function BoardSkeleton() {
  const columns = ["Planning", "In progress", "In review", "Done"];

  return (
    <div
      data-testid="board-skeleton"
      className="p-8"
      aria-busy="true"
      aria-label="Loading workspace board"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-24 rounded bg-white/5" />
          <Skeleton className="h-8 w-44 rounded-md bg-white/10" />
        </div>
        <Skeleton className="h-9 w-36 rounded-lg bg-primary/20" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((title, i) => (
          <div
            key={title}
            className="flex flex-col gap-3 rounded-xl border border-white/8 bg-white/2 p-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/6">
              <span className="font-mono text-xs font-medium text-muted-foreground uppercase">
                {title}
              </span>
              <Skeleton className="size-5 rounded-full bg-white/10" />
            </div>

            {/* Column Cards */}
            <div className="space-y-2.5">
              {Array.from({ length: 3 - (i % 2) }).map((_, cardIndex) => (
                <div
                  key={cardIndex}
                  className="rounded-lg border border-white/6 bg-card/70 p-3.5 space-y-2.5"
                >
                  <Skeleton className="h-4 w-3/4 rounded bg-white/10" />
                  <Skeleton className="h-3 w-1/2 rounded bg-white/5" />
                  <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <Skeleton className="size-5 rounded-full bg-white/10" />
                    <Skeleton className="h-3 w-12 rounded bg-white/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
