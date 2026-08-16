"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getSlotById } from "@/lib/data";
import { sendBookingNotificationToBrielle, sendCancelLinkToAttendee } from "@/lib/email";
import { dictionaries, type Locale } from "@/lib/i18n";

export type BookingFieldErrors = {
  fullName?: string;
  phone?: string;
  email?: string;
  partySize?: string;
  general?: string;
};
export type BookingFormState = { errors?: BookingFieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function bookSlotAction(
  slotId: string,
  locale: Locale,
  _prevState: BookingFormState,
  formData: FormData
): Promise<BookingFormState> {
  const t = dictionaries[locale];
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const partySize = Number(formData.get("partySize") ?? 1);

  const errors: BookingFieldErrors = {};
  if (!fullName) errors.fullName = t.errorNameRequired;
  if (!phone) errors.phone = t.errorPhoneRequired;
  if (!email) errors.email = t.errorEmailRequired;
  else if (!EMAIL_RE.test(email)) errors.email = t.errorInvalidEmail;
  if (!Number.isInteger(partySize) || partySize < 1) errors.partySize = t.errorInvalidPartySize;

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  const { data: booking, error } = await supabase
    .rpc("book_class_slot", {
      p_slot_id: slotId,
      p_full_name: fullName,
      p_phone: phone,
      p_email: email,
      p_message: message || null,
      p_party_size: partySize,
    })
    .single();

  if (error || !booking) {
    if (error?.message.includes("SLOT_CLOSED")) {
      return { errors: { general: t.closedForSignups } };
    }
    if (error?.message.includes("SLOT_FULL")) {
      return { errors: { general: t.errorNotEnoughSpots } };
    }
    if (error?.message.includes("SLOT_NOT_FOUND")) {
      return { errors: { general: t.errorClassGone } };
    }
    return { errors: { general: t.errorGeneric } };
  }

  const cancelToken = (booking as { cancel_token: string }).cancel_token;

  const slot = await getSlotById(slotId);
  if (slot) {
    const manageUrl = `${process.env.SITE_URL}/booking/${cancelToken}`;
    const results = await Promise.allSettled([
      sendBookingNotificationToBrielle({ slot, fullName, phone, email, message: message || null, partySize }),
      sendCancelLinkToAttendee({ slot, fullName, email, manageUrl, partySize }),
    ]);
    for (const result of results) {
      if (result.status === "rejected") console.error("Booking email failed to send:", result.reason);
    }
  }

  redirect(`/booking/${cancelToken}`);
}
