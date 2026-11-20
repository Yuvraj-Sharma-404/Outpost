"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { logTransition } from "@/lib/transition-logger";

export type TransitionStatus = "idle" | "entering" | "waiting" | "exiting";

export interface PageTransitionContextValue {
  status: TransitionStatus;
  isTransitioning: boolean;
  startNavigation: (href: string, onExecute?: () => void) => void;
  markPageReady: () => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

export const CURTAIN_LAYERS = [
  {
    id: "layer-1-amber-lead",
    color: "oklch(0.74 0.16 55)", // Outpost Signature Primary Amber
    name: "Primary Amber",
  },
  {
    id: "layer-2-amber-bronze",
    color: "oklch(0.44 0.10 52)", // Deep Warm Amber-Bronze
    name: "Deep Bronze",
  },
  {
    id: "layer-3-warm-accent",
    color: "oklch(0.27 0.02 55)", // Brand Warm Slate Accent (--accent)
    name: "Slate Accent",
  },
  {
    id: "layer-4-card-charcoal",
    color: "oklch(0.18 0.005 285)", // Elevated Card Charcoal (--card/--popover)
    name: "Card Charcoal",
  },
  {
    id: "layer-5-background",
    color: "oklch(0.13 0.004 285)", // App Obsidian Background (--background)
    name: "App Background",
  },
] as const;

// Safety timeout: if a destination page stalls or errors, force reveal after 8 seconds
const MAX_TRANSITION_TIMEOUT_MS = 8000;

function normalize(path: string): string {
  const clean = path.split("?")[0].split("#")[0];
  return clean.replace(/\/+$/, "") || "/";
}

// Routes that coordinate their own readiness (dashboard, workspaces, workspace editors, shared viewers)
// rather than prematurely dismissing the loader on a simple pathname route match.
function requiresCustomReadiness(path: string | null): boolean {
  if (!path) return false;
  const clean = normalize(path);
  return (
    clean === "/dashboard" ||
    clean === "/workspaces" ||
    clean.startsWith("/workspace/") ||
    clean.startsWith("/shared/")
  );
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<TransitionStatus>("idle");
  const [targetPath, setTargetPath] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const targetPathRef = useRef<string | null>(null);
  const entranceDoneRef = useRef(false);
  const pageReadyRef = useRef(false);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isTransitioning = status !== "idle";

  // Check if both the entrance animation has finished AND the new page is ready
  const checkCanReveal = useCallback(() => {
    if (entranceDoneRef.current && pageReadyRef.current) {
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
      logTransition("LOADER_EXIT_ANIMATION_STARTED", { target: targetPathRef.current });
      setStatus("exiting");
    }
  }, []);

  // Called when all 5 curtains have finished sliding in (viewport 100% covered)
  const onEntranceComplete = useCallback(() => {
    entranceDoneRef.current = true;
    if (pageReadyRef.current) {
      checkCanReveal();
    } else {
      setStatus("waiting");
    }
  }, [checkCanReveal]);

  // Called when the fade-out reveal animation has finished
  const onExitComplete = useCallback(() => {
    logTransition("LOADER_EXIT_ANIMATION_COMPLETED");
    setStatus("idle");
    targetPathRef.current = null;
    setTargetPath(null);
    entranceDoneRef.current = false;
    pageReadyRef.current = false;
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  // Called when destination page mounts and is ready to show
  const markPageReady = useCallback(() => {
    pageReadyRef.current = true;
    checkCanReveal();
  }, [checkCanReveal]);

  // Starts the curtain slide-in for a navigation
  const startNavigation = useCallback(
    (href: string, onExecute?: () => void) => {
      // Prevent re-triggering while already animating entrance
      if (status === "entering") {
        if (onExecute) onExecute();
        return;
      }

      let target = "";
      try {
        const url = new URL(href, window.location.href);
        target = normalize(url.pathname);
      } catch {
        target = normalize(href);
      }
      targetPathRef.current = target;
      setTargetPath(target);

      entranceDoneRef.current = false;
      pageReadyRef.current = false;
      logTransition("LOADER_SHOWN", { target });
      setStatus("entering");

      // Safety timeout: never leave user trapped behind curtain
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = setTimeout(() => {
        pageReadyRef.current = true;
        entranceDoneRef.current = true;
        logTransition("LOADER_EXIT_FORCED_BY_SAFETY_TIMEOUT");
        setStatus("exiting");
      }, MAX_TRANSITION_TIMEOUT_MS);

      // Execute router navigation
      if (onExecute) {
        onExecute();
      }
    },
    [status],
  );

  // Detect when Next.js updates the pathname
  useEffect(() => {
    if (status === "entering" || status === "waiting") {
      const currentNorm = normalize(pathname);
      const targetNorm = targetPathRef.current;

      // If a server redirect diverted navigation to a different route (e.g. unauthenticated /dashboard -> /sign-in):
      if (targetNorm && currentNorm !== targetNorm) {
        if (!requiresCustomReadiness(currentNorm)) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              markPageReady();
            });
          });
        }
        return;
      }

      // Routes requiring custom client readiness (e.g. dashboard, workspaces, workspace editors)
      // signal readiness themselves once their critical client components have mounted and painted.
      if (requiresCustomReadiness(targetNorm)) {
        return;
      }

      // If we reached the target route, wait for paint and signal ready
      if (!targetNorm || currentNorm === targetNorm) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            markPageReady();
          });
        });
      }
    }
  }, [pathname, status, markPageReady]);

  // Listen to browser Back and Forward (popstate)
  useEffect(() => {
    const handlePopState = () => {
      // Only transition if the pathname actually changed (ignore in-page query/view changes)
      if (normalize(window.location.pathname) !== normalize(pathname)) {
        startNavigation(window.location.pathname);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [startNavigation, pathname]);

  // Global click interceptor in CAPTURE phase:
  // Must run before Next.js Link's onClick handler calls e.preventDefault()
  useEffect(() => {
    const handleCaptureClick = (e: MouseEvent) => {
      // Ignore modified clicks (Cmd/Ctrl/Shift/Alt)
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // Primary left mouse button only
      if (e.button !== 0) return;

      const anchor = (e.target as Element | null)?.closest("a");
      if (!anchor || !anchor.href) return;

      // Ignore explicit opt-outs (e.g. view mode switcher, tabs, filter pills)
      if (
        anchor.hasAttribute("data-no-transition") ||
        anchor.closest("[data-no-transition]")
      ) {
        return;
      }

      // Ignore external or target="_blank"
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("rel")?.includes("external")) return;

      let targetUrl: URL;
      try {
        targetUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Ignore different origins
      if (targetUrl.origin !== window.location.origin) return;

      // Ignore navigations within the exact same pathname (e.g. switching ?view=doc / ?view=canvas / both,
      // search params, or in-page hash anchors). The curtain transition is strictly for page-to-page navigation!
      if (normalize(targetUrl.pathname) === normalize(window.location.pathname)) {
        return;
      }

      // Valid internal route navigation!
      e.preventDefault();
      e.stopPropagation();

      const fullHref = targetUrl.pathname + targetUrl.search + targetUrl.hash;
      startNavigation(fullHref, () => {
        router.push(fullHref);
      });
    };

    // { capture: true } ensures we catch the click before Next.js Link
    document.addEventListener("click", handleCaptureClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleCaptureClick, { capture: true });
    };
  }, [router, startNavigation]);

  const value = useMemo(
    () => ({
      status,
      isTransitioning,
      startNavigation,
      markPageReady,
    }),
    [status, isTransitioning, startNavigation, markPageReady],
  );

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      <CurtainOverlay
        status={status}
        targetPath={targetPath}
        onEntranceComplete={onEntranceComplete}
        onExitComplete={onExitComplete}
      />
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) {
    throw new Error("usePageTransition must be used within a PageTransitionProvider");
  }
  return context;
}

// Drop-in replacement for useRouter() with integrated curtain transition
export function useTransitionRouter() {
  const router = useRouter();
  const { startNavigation } = usePageTransition();

  return useMemo(
    () => ({
      ...router,
      push: (href: string) => {
        startNavigation(href, () => router.push(href));
      },
      replace: (href: string) => {
        startNavigation(href, () => router.replace(href));
      },
    }),
    [router, startNavigation],
  );
}

import { CurtainOverlay } from "./CurtainOverlay";
