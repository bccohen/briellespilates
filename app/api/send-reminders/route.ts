import { NextResponse } from "next/server";
import { getBookingsNeedingReminder } from "@/lib/data";
import { sendClassReminder } from "@/lib/email";
import { supabase } from "@/lib/supabase";

// Triggered daily by Vercel Cron (see vercel.json). Emails everyone booked
// into tomorrow's classes who hasn't been reminded yet, then marks them sent
// so a retried or re-triggered run doesn't double-email anyone.
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = tomorrow.toISOString().slice(0, 10);

  const bookings = await getBookingsNeedingReminder(tomorrowIso);

  let sent = 0;
  for (const booking of bookings) {
    const manageUrl = `${process.env.SITE_URL}/booking/${booking.cancel_token}`;
    try {
      await sendClassReminder({
        slot: booking.class_slots,
        fullName: booking.full_name,
        email: booking.email,
        manageUrl,
        partySize: booking.party_size,
      });
      await supabase
        .from("bookings")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", booking.id);
      sent++;
    } catch (err) {
      console.error(`Failed to send reminder for booking ${booking.id}`, err);
    }
  }

  return NextResponse.json({ date: tomorrowIso, remindersSent: sent, totalFound: bookings.length });
}
