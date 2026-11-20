"use client";

import { useEffect, useRef } from "react";
import { usePageTransition } from "@/components/PageTransition";
import { logTransition } from "@/lib/transition-logger";

export function WorkspacesReadinessCoordinator() {
  const { markPageReady, status } = usePageTransition();
  const markedReadyRef = useRef(false);

  useEffect(() => {
    logTransition("WORKSPACES_ROUTE_MOUNTED");

    if (markedReadyRef.current) return;

    let raf2: number;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (!markedReadyRef.current) {
          markedReadyRef.current = true;
          logTransition("WORKSPACES_READINESS_ACHIEVED");
          markPageReady();
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [markPageReady]);

  useEffect(() => {
    if (markedReadyRef.current && status === "idle") {
      logTransition("WORKSPACES_VISIBLE");
    }
  }, [status]);

  useEffect(() => {
    if (status !== "entering" && status !== "waiting") return;
    const timer = setTimeout(() => {
      if (!markedReadyRef.current) {
        markedReadyRef.current = true;
        markPageReady();
      }
    }, 4500);

    return () => clearTimeout(timer);
  }, [status, markPageReady]);

  return null;
}
