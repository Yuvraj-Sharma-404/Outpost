"use client";

import { useEffect } from "react";
import { usePageTransition } from "./PageTransitionContext";

interface PageReadyProps {
  route?: string;
}

/**
 * PageReady signals to the PageTransition curtain that this specific page
 * has finished its server data-fetching, mounted on the client, and painted.
 * 
 * Because this component is rendered inside the page's own JSX, it CANNOT mount
 * until Next.js has received the server response and committed the new DOM tree.
 */
export function PageReady({ route }: PageReadyProps) {
  const { markPageReady } = usePageTransition();

  useEffect(() => {
    let animId2: number;
    const animId1 = requestAnimationFrame(() => {
      animId2 = requestAnimationFrame(() => {
        markPageReady(route);
      });
    });

    return () => {
      cancelAnimationFrame(animId1);
      if (animId2) cancelAnimationFrame(animId2);
    };
  }, [markPageReady, route]);

  return null;
}
