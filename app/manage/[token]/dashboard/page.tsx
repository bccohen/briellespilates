import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/session";
import { getAllSlotsWithBookings } from "@/lib/data";
import { formatDate, formatTimeRange } from "@/lib/format";
import { AddSlotForm } from "@/components/AddSlotForm";
import { AddRecurringSlotForm } from "@/components/AddRecurringSlotForm";
import { ConfirmSubmitForm } from "@/components/ConfirmSubmitForm";
import { buildGoogleCalendarUrl, buildRosterEventTitle } from "@/lib/calendar";
import { logoutAction } from "../actions";
import { deleteSlotAction, removeBookingAction, setSlotClosedAction } from "./actions";

// A class stays in "Upcoming" until 12 hours after it ends, rather than
// flipping to "Past" at midnight of the class date.
const STAYS_UPCOMING_HOURS_AFTER = 12;

function isStillUpcoming(slot: { class_date: string; end_time: string }, now: Date) {
  const end = new Date(`${slot.class_date}T${slot.end_time}`);
  const cutoff = new Date(end.getTime() + STAYS_UPCOMING_HOURS_AFTER * 60 * 60 * 1000);
  return now < cutoff;
}

export default async function DashboardPage(props: PageProps<"/manage/[token]/dashboard">) {
  const { token } = await props.params;

  if (token !== process.env.ADMIN_LINK_TOKEN) redirect("/");
  const session = await getAdminSession();
  if (!session.isAdmin) redirect(`/manage/${token}`);

  const slots = await getAllSlotsWithBookings();
  const now = new Date();
  const upcoming = slots
    .filter((s) => isStillUpcoming(s, now))
    .sort((a, b) => a.class_date.localeCompare(b.class_date) || a.start_time.localeCompare(b.start_time));
  const past = slots.filter((s) => !isStillUpcoming(s, now));

  const logout = async () => {
    "use server";
    await logoutAction(token);
  };
  const deleteSlot = async (slotId: string) => {
    "use server";
    await deleteSlotAction(token, slotId);
  };
  const removeBooking = async (cancelToken: string) => {
    "use server";
    await removeBookingAction(token, cancelToken);
  };
  const setClosed = async (slotId: string, closed: boolean) => {
    "use server";
    await setSlotClosedAction(token, slotId, closed);
  };

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:py-20">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Class schedule</h1>
          <p className="mt-1 text-foreground-muted">Add classes and see who&apos;s signed up.</p>
        </div>
        <form action={logout}>
          <button type="submit" className="text-sm text-foreground-muted hover:text-foreground hover:underline">
            Log out
          </button>
        </form>
      </div>

      <details open className="mt-10 rounded-2xl border border-card-border bg-card px-5 py-5 shadow-sm">
        <summary className="cursor-pointer font-heading text-xl font-bold text-card-foreground">
          Add a class
        </summary>
        <div className="mt-4">
          <AddSlotForm token={token} />
        </div>
      </details>

      <details open className="mt-6 rounded-2xl border border-card-border bg-card px-5 py-5 shadow-sm">
        <summary className="cursor-pointer font-heading text-xl font-bold text-card-foreground">
          Add a recurring class
        </summary>
        <p className="mt-1 text-sm text-card-foreground-muted">
          Creates one class per week on the day you pick — each one can still be edited or closed individually
          afterward.
        </p>
        <div className="mt-4">
          <AddRecurringSlotForm token={token} />
        </div>
      </details>

      <section className="mt-10">
        <h2 className="font-heading text-xl font-bold text-foreground">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-foreground-muted">No upcoming classes yet.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {upcoming.map((slot) => (
              <SlotCard
                key={slot.id}
                slot={slot}
                onDelete={deleteSlot}
                onRemoveBooking={removeBooking}
                onSetClosed={setClosed}
              />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="mt-10">
          <details>
            <summary className="cursor-pointer font-heading text-xl font-bold text-foreground">
              Past ({past.length})
            </summary>
            <div className="mt-4 space-y-4">
              {past.map((slot) => (
                <SlotCard key={slot.id} slot={slot} onDelete={deleteSlot} onRemoveBooking={removeBooking} />
              ))}
            </div>
          </details>
        </section>
      )}
    </main>
  );
}

function SlotCard({
  slot,
  onDelete,
  onRemoveBooking,
  onSetClosed,
}: {
  slot: Awaited<ReturnType<typeof getAllSlotsWithBookings>>[number];
  onDelete: (slotId: string) => Promise<void>;
  onRemoveBooking: (cancelToken: string) => Promise<void>;
  onSetClosed?: (slotId: string, closed: boolean) => Promise<void>;
}) {
  const activeBookings = slot.bookings.filter((b) => b.status === "booked");
  const bookedSpots = activeBookings.reduce((sum, b) => sum + b.party_size, 0);

  return (
    <div className="rounded-2xl border border-card-border bg-card px-5 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium text-card-foreground">{formatDate(slot.class_date)}</p>
            {slot.closed && (
              <span className="rounded-full border border-card-border px-2 py-0.5 text-xs text-card-foreground-muted">
                Closed
              </span>
            )}
          </div>
          <p className="text-card-foreground-muted">{formatTimeRange(slot.start_time, slot.end_time)}</p>
          {slot.notes && <p className="text-sm text-card-foreground-muted">{slot.notes}</p>}
          <p className="mt-1 text-sm text-card-foreground-muted">
            {bookedSpots}/{slot.capacity} booked
          </p>
        </div>
        <div className="flex shrink-0 items-start gap-3">
          {onSetClosed && (
            <ConfirmSubmitForm
              action={onSetClosed.bind(null, slot.id, !slot.closed)}
              confirmMessage={
                slot.closed
                  ? "Reopen this class for new sign-ups?"
                  : "Close this class to new sign-ups? Existing bookings stay as-is."
              }
            >
              <button type="submit" className="text-sm text-card-foreground-muted hover:text-card-foreground">
                {slot.closed ? "Reopen" : "Close"}
              </button>
            </ConfirmSubmitForm>
          )}
          <ConfirmSubmitForm
            action={onDelete.bind(null, slot.id)}
            confirmMessage={
              activeBookings.length > 0
                ? `${activeBookings.length} ${activeBookings.length === 1 ? "person is" : "people are"} booked into this class. Delete it anyway? You'll need to let them know yourself.`
                : "Delete this class?"
            }
          >
            <button type="submit" className="text-sm text-card-foreground-muted hover:text-card-foreground">
              Delete
            </button>
          </ConfirmSubmitForm>
        </div>
      </div>

      {slot.closed && (
        <a
          href={buildGoogleCalendarUrl(slot, buildRosterEventTitle(activeBookings.map((b) => b.full_name)))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block rounded-full border border-card-border px-3 py-1.5 text-xs font-medium text-card-foreground-muted hover:border-accent hover:text-card-foreground"
        >
          Add to Google Calendar
        </a>
      )}

      {slot.bookings.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-card-border pt-4">
          {slot.bookings.map((booking) => (
            <li
              key={booking.id}
              className={`flex items-start justify-between gap-3 text-sm ${
                booking.status === "cancelled" ? "text-card-foreground-muted/50 line-through" : "text-card-foreground"
              }`}
            >
              <div>
                <p className="font-medium">
                  {booking.full_name}
                  {booking.party_size > 1 && (
                    <span className="font-normal text-card-foreground-muted"> (party of {booking.party_size})</span>
                  )}
                </p>
                <p className="text-card-foreground-muted">
                  {booking.phone} · {booking.email}
                </p>
                {booking.message && (
                  <p className="italic text-card-foreground-muted">&ldquo;{booking.message}&rdquo;</p>
                )}
              </div>
              {booking.status === "booked" && (
                <ConfirmSubmitForm
                  action={onRemoveBooking.bind(null, booking.cancel_token)}
                  confirmMessage={`Remove ${booking.full_name}'s booking?`}
                >
                  <button
                    type="submit"
                    className="shrink-0 whitespace-nowrap text-card-foreground-muted hover:text-card-foreground"
                  >
                    Remove
                  </button>
                </ConfirmSubmitForm>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
