"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";

export async function cancelBookingAction(token: string) {
  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("cancel_token", token)
    .eq("status", "booked");

  if (error) throw error;

  // Not for cache invalidation (nothing here is cached) — this is what makes
  // Next.js re-render the current page in the same response so the visitor
  // immediately sees the "cancelled" state instead of the stale RSC payload.
  revalidatePath(`/booking/${token}`);
}
