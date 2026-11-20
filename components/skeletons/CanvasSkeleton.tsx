"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function CanvasSkeleton() {
  return (
    <div
      data-testid="canvas-skeleton"
      className="relative size-full overflow-hidden bg-[#18181b]"
      style={{
        backgroundImage:
          "radial-gradient(circle, rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}
      aria-busy="true"
      aria-label="Loading canvas"
    >
      {/* Left Vertical Toolbar Skeleton */}
      <div className="absolute top-12 left-4 z-10 flex flex-col items-center gap-1.5 rounded-lg border border-white/10 bg-[#27272a]/80 p-1.5 shadow-xl backdrop-blur-md">
        <Skeleton className="size-8 rounded-md bg-primary/20" />
        <div className="my-1 h-px w-5 bg-white/10" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="size-8 rounded-md bg-white/5" />
        ))}
      </div>

      {/* Center Subtle Canvas Watermark */}
      <div className="flex size-full items-center justify-center">
        <div className="flex flex-col items-center gap-3 opacity-40">
          <div className="size-10 rounded-full border border-dashed border-white/20 animate-spin" style={{ animationDuration: "8s" }} />
          <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Initializing Canvas
          </span>
        </div>
      </div>
    </div>
  );
}
