import "server-only";
import { createClient } from "@supabase/supabase-js";
import ws from "ws";

// Server-only client using the service role key. Never import this from a
// "use client" component — the key must never reach the browser. All data
// access in this app goes through Server Components and Server Actions,
// which is why the tables have no RLS policies for the anon role.
//
// This app never uses Supabase Realtime, but the client sets up a realtime
// websocket connection unconditionally at construction time, and older/edge
// Node runtimes without a native WebSocket global throw on that setup unless
// a transport is provided explicitly.
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { persistSession: false },
    realtime: { transport: ws as unknown as typeof WebSocket },
  }
);
