import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only client using the service role key. Never import this from a
// "use client" component — the key must never reach the browser. All data
// access in this app goes through Server Components and Server Actions,
// which is why the tables have no RLS policies for the anon role.
export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);
