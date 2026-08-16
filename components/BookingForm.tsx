"use client";

import { useActionState } from "react";
import { bookSlotAction, type BookingFormState } from "@/app/book/[slotId]/actions";
import type { Dictionary, Locale } from "@/lib/i18n";

const initialState: BookingFormState = {};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-card-border bg-card px-4 py-2.5 text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 aria-[invalid=true]:border-error";

export function BookingForm({
  slotId,
  spotsLeft,
  locale,
  t,
}: {
  slotId: string;
  spotsLeft: number;
  locale: Locale;
  t: Dictionary;
}) {
  const [state, formAction, pending] = useActionState(bookSlotAction.bind(null, slotId, locale), initialState);
  const errors = state.errors ?? {};

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-foreground-muted">
          {t.fullNameLabel}
        </label>
        <input id="fullName" name="fullName" aria-invalid={!!errors.fullName} className={inputClass} />
        {errors.fullName && <p className="mt-1 text-xs font-medium text-white">{errors.fullName}</p>}
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-foreground-muted">
          {t.phoneLabel}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder={t.phonePlaceholder}
          aria-invalid={!!errors.phone}
          className={inputClass}
        />
        {errors.phone && <p className="mt-1 text-xs font-medium text-white">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-foreground-muted">
          {t.emailLabel}
        </label>
        <input id="email" name="email" type="email" aria-invalid={!!errors.email} className={inputClass} />
        {errors.email && <p className="mt-1 text-xs font-medium text-white">{errors.email}</p>}
        <p className="mt-1 text-xs text-foreground-muted">{t.emailHint}</p>
      </div>

      <div>
        <label htmlFor="partySize" className="block text-sm font-medium text-foreground-muted">
          {t.numberOfSpots}
        </label>
        <input
          id="partySize"
          name="partySize"
          type="number"
          min={1}
          max={spotsLeft}
          defaultValue={1}
          aria-invalid={!!errors.partySize}
          className={inputClass}
        />
        {errors.partySize && <p className="mt-1 text-xs font-medium text-white">{errors.partySize}</p>}
        <p className="mt-1 text-xs text-foreground-muted">{t.partySizeHint(spotsLeft)}</p>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-foreground-muted">
          {t.messageLabel} <span className="text-foreground-muted/70">{t.optional}</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          className={inputClass}
          placeholder={t.messagePlaceholder}
        />
      </div>

      {errors.general && <p className="text-sm font-medium text-white">{errors.general}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-button-bg px-4 py-3 font-semibold text-button-ink shadow-sm transition hover:bg-button-hover disabled:opacity-60"
      >
        {pending ? t.bookingButtonPending : t.bookingButton}
      </button>
    </form>
  );
}
