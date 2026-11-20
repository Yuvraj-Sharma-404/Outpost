"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { usePageTransition } from "@/components/PageTransition";

export default function Template({ children }: { children: React.ReactNode }) {
  const { markPageReady } = usePageTransition();
  const pathname = usePathname();

  useEffect(() => {
    // When this template mounts/updates, the new route's components and layout are ready.
    // Dual requestAnimationFrame ensures the browser has committed layout and paint.
    let animId2: number;
    const animId1 = requestAnimationFrame(() => {
      animId2 = requestAnimationFrame(() => {
        markPageReady();
      });
    });

    return () => {
      cancelAnimationFrame(animId1);
      if (animId2) cancelAnimationFrame(animId2);
    };
  }, [pathname, markPageReady]);

  return <>{children}</>;
}
