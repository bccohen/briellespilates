import { notFound } from "next/navigation";
import { getBookingByToken } from "@/lib/data";
import { buildIcsContent } from "@/lib/calendar";

export async function GET(_request: Request, { params }: RouteContext<"/booking/[token]/calendar">) {
  const { token } = await params;
  const booking = await getBookingByToken(token);
  if (!booking) notFound();

  const ics = buildIcsContent(booking.class_slots, booking.id);

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="brielles-pilates.ics"',
    },
  });
}
