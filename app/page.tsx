import Link from "next/link";
import { getUpcomingSlots } from "@/lib/data";
import { formatDate, formatTimeRange } from "@/lib/format";
import { Widgets } from "@/components/Widgets";
import { getDictionary } from "@/lib/i18n";
import type { SlotWithAvailability } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [slots, { locale, t }] = await Promise.all([getUpcomingSlots(), getDictionary()]);

  const byDate = new Map<string, SlotWithAvailability[]>();
  for (const slot of slots) {
    if (!byDate.has(slot.class_date)) byDate.set(slot.class_date, []);
    byDate.get(slot.class_date)!.push(slot);
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12 sm:py-16">
      <p className="mx-auto max-w-md text-balance text-center text-foreground-muted">{t.tagline}</p>

      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-foreground">{t.upcomingClasses}</h2>

        {byDate.size === 0 ? (
          <p className="mt-4 rounded-2xl border border-card-border bg-card px-5 py-8 text-center text-card-foreground-muted">
            {t.noClasses}
          </p>
        ) : (
          <div className="mt-6 space-y-8">
            {[...byDate.entries()].map(([date, dateSlots]) => (
              <div key={date}>
                <h3 className="text-sm font-medium uppercase tracking-wide text-foreground-muted">
                  {formatDate(date, locale)}
                </h3>
                <div className="mt-3 space-y-3">
                  {dateSlots.map((slot) => {
                    const isFull = slot.spots_left <= 0;
                    return (
                      <div
                        key={slot.id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-card-border bg-card px-5 py-4 shadow-sm"
                      >
                        <div>
                          <p dir="ltr" className="font-medium text-card-foreground rtl:text-right">
                            {formatTimeRange(slot.start_time, slot.end_time, locale)}
                          </p>
                          {slot.notes && <p className="text-sm text-card-foreground-muted">{slot.notes}</p>}
                          <p className="mt-1 text-sm text-card-foreground-muted">
                            {isFull ? t.full : t.spotsLeft(slot.spots_left)}
                          </p>
                        </div>
                        {isFull ? (
                          <span className="shrink-0 rounded-full border border-card-border px-4 py-2 text-sm font-medium text-card-foreground-muted">
                            {t.full}
                          </span>
                        ) : (
                          <Link
                            href={`/book/${slot.id}`}
                            className="shrink-0 rounded-full bg-button-bg px-4 py-2 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover"
                          >
                            {t.reserveSpot}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-16 flex flex-col items-center gap-4">
        <Widgets />
        <p className="text-xs text-foreground-muted">{t.footerTagline}</p>
      </footer>
    </main>
  );
}
