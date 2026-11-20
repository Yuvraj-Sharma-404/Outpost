"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { DocumentSkeleton } from "./DocumentSkeleton";
import { CanvasSkeleton } from "./CanvasSkeleton";

export function WorkspaceSkeleton({
  view = "both",
}: {
  view?: "doc" | "canvas" | "both";
}) {
  const showDoc = view === "doc" || view === "both";
  const showCanvas = view === "canvas" || view === "both";

  return (
    <div
      data-testid="workspace-skeleton"
      className="flex h-dvh flex-col overflow-hidden bg-background"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      {/* Header bar skeleton */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/6 bg-background px-4">
        {/* Left: Mascot logo & workspace title */}
        <div className="flex flex-1 items-center gap-3">
          <Skeleton className="size-8 rounded-md bg-white/10" />
          <Skeleton className="h-6 w-44 rounded-md bg-white/10" />
        </div>

        {/* Center: View Switcher (Doc / Both / Canvas) */}
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/3 p-1">
          <Skeleton className="h-7 w-20 rounded-md bg-white/5" />
          <Skeleton className="h-7 w-16 rounded-md bg-white/10" />
          <Skeleton className="h-7 w-16 rounded-md bg-white/5" />
        </div>

        {/* Right: Plan, Share, Agent buttons */}
        <div className="flex flex-1 items-center justify-end gap-2">
          <Skeleton className="h-8 w-20 rounded-md bg-white/5" />
          <Skeleton className="h-8 w-20 rounded-md bg-white/5" />
          <Skeleton className="h-8 w-28 rounded-md bg-primary/20" />
        </div>
      </header>

      {/* Main Workspace Split View */}
      <div className="flex flex-1 overflow-hidden">
        {showDoc && (
          <div
            className={
              showCanvas
                ? "w-[35%] min-w-[320px] border-r border-white/6 overflow-hidden"
                : "w-full overflow-hidden"
            }
          >
            <DocumentSkeleton />
          </div>
        )}
        {showCanvas && (
          <div className="flex-1 overflow-hidden">
            <CanvasSkeleton />
          </div>
        )}
      </div>
    </div>
  );
}
