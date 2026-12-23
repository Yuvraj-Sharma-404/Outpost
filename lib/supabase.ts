import { createClient } from "@supabase/supabase-js";

// Browser client, used only for Realtime channels — all data access still goes through Prisma.
// Higher eventsPerSecond (default 10) and worker heartbeats keep live typing & cursors smooth.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    realtime: {
      params: { eventsPerSecond: 40 },
      worker: typeof window !== "undefined" && typeof Worker !== "undefined",
    },
  }
);
