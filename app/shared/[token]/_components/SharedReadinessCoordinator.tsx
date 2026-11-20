"use client";

import { useEffect } from "react";
import { usePageTransition } from "@/components/PageTransition";

export function SharedReadinessCoordinator() {
  const { markPageReady } = usePageTransition();

  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        markPageReady();
      });
    });
  }, [markPageReady]);

  return null;
}
