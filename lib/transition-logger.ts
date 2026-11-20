/**
 * Development & diagnostic instrumentation logger for Page Transition and Route Readiness Lifecycle.
 * Provides microsecond/millisecond timestamps to trace the exact order of loading, auth,
 * data-fetching, DOM mounting, and exit animations.
 */

export type TransitionEvent =
  | "LOADER_SHOWN"
  | "AUTH_VERIFICATION_STARTED"
  | "AUTH_VERIFICATION_COMPLETED"
  | "DASHBOARD_DATA_REQUEST_STARTED"
  | "DASHBOARD_DATA_REQUEST_COMPLETED"
  | "DASHBOARD_ROUTE_MOUNTED"
  | "DASHBOARD_READINESS_ACHIEVED"
  | "LOADER_EXIT_ANIMATION_STARTED"
  | "LOADER_EXIT_ANIMATION_COMPLETED"
  | "DASHBOARD_VISIBLE"
  | string;

export function logTransition(event: TransitionEvent, details?: Record<string, unknown>) {
  if (
    process.env.NODE_ENV !== "production" ||
    (typeof window !== "undefined" && Boolean((window as unknown as { __DEBUG_TRANSITIONS__?: boolean }).__DEBUG_TRANSITIONS__))
  ) {
    const time = new Date().toISOString().slice(11, 23); // HH:mm:ss.SSS
    const environment = typeof window === "undefined" ? "SERVER" : "CLIENT";
    const detailsStr = details ? ` | ${JSON.stringify(details)}` : "";
    console.log(`[${environment} ${time}] [TRANSITION] ${event}${detailsStr}`);
  }
}
