import Link from "next/link";
import { notFound } from "next/navigation";
import { getSlotById } from "@/lib/data";
import { formatDate, formatTimeRange } from "@/lib/format";
import { BookingForm } from "@/components/BookingForm";
import { getDictionary } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function BookSlotPage(props: PageProps<"/book/[slotId]">) {
  const { slotId } = await props.params;
  const [slot, { locale, t }] = await Promise.all([getSlotById(slotId), getDictionary()]);

  if (!slot) notFound();
  const isFull = slot.spots_left <= 0;
  const unavailable = slot.closed || isFull;

  return (
    <main className="mx-auto w-full max-w-lg flex-1 px-6 py-14 sm:py-20">
      <Link href="/" className="text-sm text-foreground underline decoration-white/40 hover:decoration-white">
        {t.backToSchedule}
      </Link>

      <h1 className="mt-4 font-heading text-3xl font-bold text-foreground">{t.reserveYourSpot}</h1>

      <div className="mt-4 rounded-2xl border border-card-border bg-card px-5 py-4 shadow-sm">
        <p className="font-medium text-card-foreground">{formatDate(slot.class_date, locale)}</p>
        <p dir="ltr" className="text-card-foreground-muted rtl:text-right">
          {formatTimeRange(slot.start_time, slot.end_time, locale)}
        </p>
        <p className="mt-1 text-sm text-card-foreground-muted">{slot.location}</p>
        {slot.notes && <p className="mt-1 text-sm text-card-foreground-muted">{slot.notes}</p>}
      </div>

      {unavailable ? (
        <p className="mt-8 rounded-2xl border border-card-border bg-card px-5 py-6 text-center text-card-foreground-muted">
          {slot.closed ? t.closedForSignups : t.justFilledUp}
        </p>
      ) : (
        <BookingForm
          slotId={slotId}
          spotsLeft={slot.spots_left}
          locale={locale}
          text={{
            fullNameLabel: t.fullNameLabel,
            phoneLabel: t.phoneLabel,
            phonePlaceholder: t.phonePlaceholder,
            emailLabel: t.emailLabel,
            emailHint: t.emailHint,
            numberOfSpots: t.numberOfSpots,
            partySizeHint: t.partySizeHint(slot.spots_left),
            messageLabel: t.messageLabel,
            optional: t.optional,
            messagePlaceholder: t.messagePlaceholder,
            bookingButton: t.bookingButton,
            bookingButtonPending: t.bookingButtonPending,
          }}
        />
      )}
    </main>
  );
}
