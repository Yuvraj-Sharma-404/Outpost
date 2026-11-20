"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div
      data-testid="dashboard-skeleton"
      className="p-8"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      {/* Dashboard Prompt Input Skeleton */}
      <div className="mx-auto mb-10 max-w-2xl rounded-2xl border border-white/10 bg-card/60 p-4 shadow-xl backdrop-blur-xl">
        <Skeleton className="h-20 w-full rounded-lg bg-white/5" />
        <div className="mt-3 flex items-center justify-between">
          <Skeleton className="h-4 w-32 rounded bg-white/5" />
          <Skeleton className="h-8 w-24 rounded-lg bg-primary/20" />
        </div>
      </div>

      {/* Recent Workspaces Section */}
      <section className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div className="space-y-1">
            <Skeleton className="h-3 w-20 rounded bg-white/5" />
            <Skeleton className="h-6 w-40 rounded-md bg-white/10" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-28 rounded-md bg-white/5" />
            <Skeleton className="h-8 w-32 rounded-md bg-white/10" />
          </div>
        </div>

        {/* 4 Cards Grid Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex h-44 flex-col justify-between rounded-xl border border-white/8 bg-card/60 p-4 shadow-sm"
            >
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4 rounded bg-white/10" />
                <Skeleton className="h-3.5 w-1/2 rounded bg-white/5" />
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-white/6">
                <Skeleton className="h-3 w-20 rounded bg-white/5" />
                <Skeleton className="h-5 w-14 rounded-full bg-white/8" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
