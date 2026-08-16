import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookingByToken } from "@/lib/data";
import { formatDate, formatTimeRange } from "@/lib/format";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import { getDictionary } from "@/lib/i18n";
import { cancelBookingAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function BookingPage(props: PageProps<"/booking/[token]">) {
  const { token } = await props.params;
  const [booking, { locale, t }] = await Promise.all([getBookingByToken(token), getDictionary()]);

  if (!booking) notFound();
  const slot = booking.class_slots;
  const isCancelled = booking.status === "cancelled";

  const cancel = async () => {
    "use server";
    await cancelBookingAction(token);
  };

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-6 py-14 sm:py-20">
      <Link href="/" className="text-sm text-foreground underline decoration-white/40 hover:decoration-white">
        {t.backToSchedule}
      </Link>

      <h1 className="mt-4 font-heading text-3xl font-bold text-foreground">
        {isCancelled ? t.bookingCancelled : t.youAreBooked}
      </h1>
      <p className="mt-2 text-foreground-muted">{t.hiClassDetails(booking.full_name)}</p>

      <div className="mt-6 rounded-2xl border border-card-border bg-card px-5 py-4 shadow-sm">
        <p className="font-medium text-card-foreground">{formatDate(slot.class_date, locale)}</p>
        <p dir="ltr" className="text-card-foreground-muted rtl:text-right">
          {formatTimeRange(slot.start_time, slot.end_time, locale)}
        </p>
        <p className="mt-1 text-sm text-card-foreground-muted">{slot.location}</p>
        {booking.party_size > 1 && (
          <p className="mt-1 text-sm text-card-foreground-muted">{t.partyOf(booking.party_size)}</p>
        )}
      </div>

      {isCancelled ? (
        <p className="mt-6 text-sm text-foreground-muted">
          {t.spotReleased}{" "}
          <Link href="/" className="text-foreground underline decoration-white/40 hover:decoration-white">
            {t.browseUpcoming}
          </Link>
          .
        </p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <a
              href={buildGoogleCalendarUrl(slot)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/40 px-4 py-2 font-medium text-foreground transition hover:bg-white/10"
            >
              {t.addToGoogleCalendar}
            </a>
            <a
              href={`/booking/${token}/calendar`}
              className="rounded-full border border-white/40 px-4 py-2 font-medium text-foreground transition hover:bg-white/10"
            >
              {t.downloadForAppleOutlook}
            </a>
          </div>

          <form action={cancel} className="mt-6">
            <button
              type="submit"
              className="w-full rounded-full border border-white/40 px-4 py-3 font-medium text-foreground transition hover:bg-white/10"
            >
              {t.cancelMySpot}
            </button>
          </form>
        </>
      )}
    </main>
  );
}
