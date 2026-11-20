"use client";

import { useEffect, useRef } from "react";
import { usePageTransition } from "@/components/PageTransition";
import { logTransition } from "@/lib/transition-logger";

export function DashboardReadinessCoordinator() {
  const { markPageReady, status } = usePageTransition();
  const markedReadyRef = useRef(false);

  useEffect(() => {
    logTransition("DASHBOARD_ROUTE_MOUNTED");

    if (markedReadyRef.current) return;

    // Double RAF ensures React has committed DOM mutations and browser has completed layout and paint
    let raf2: number;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (!markedReadyRef.current) {
          markedReadyRef.current = true;
          logTransition("DASHBOARD_READINESS_ACHIEVED");
          markPageReady();
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [markPageReady]);

  // Log when the loader exit completes and the dashboard is fully visible
  useEffect(() => {
    if (markedReadyRef.current && status === "idle") {
      logTransition("DASHBOARD_VISIBLE");
    }
  }, [status]);

  // Safety fallback: ensure dashboard is never trapped behind loader
  useEffect(() => {
    if (status !== "entering" && status !== "waiting") return;
    const timer = setTimeout(() => {
      if (!markedReadyRef.current) {
        markedReadyRef.current = true;
        logTransition("DASHBOARD_READINESS_SAFETY_TIMEOUT");
        markPageReady();
      }
    }, 4500);

    return () => clearTimeout(timer);
  }, [status, markPageReady]);

  return null;
}
