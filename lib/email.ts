import "server-only";
import { Resend } from "resend";
import type { ClassSlot } from "@/lib/types";

const resend = new Resend(process.env.RESEND_API_KEY);

function formatSlot(slot: ClassSlot) {
  const date = new Date(`${slot.class_date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return `${date}, ${slot.start_time.slice(0, 5)}–${slot.end_time.slice(0, 5)}`;
}

export async function sendBookingNotificationToBrielle(params: {
  slot: ClassSlot;
  fullName: string;
  phone: string;
  email: string;
  message: string | null;
  partySize: number;
}) {
  const { slot, fullName, phone, email, message, partySize } = params;
  const spotsLabel = partySize > 1 ? `${partySize} spots` : "a spot";
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: process.env.NOTIFY_EMAIL!,
    subject: `New sign-up: ${fullName} — ${formatSlot(slot)}`,
    text: [
      `${fullName} just booked ${spotsLabel}.`,
      ``,
      `Class: ${formatSlot(slot)}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      partySize > 1 ? `Party size: ${partySize}` : null,
      message ? `Message: ${message}` : null,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

export async function sendCancelLinkToAttendee(params: {
  slot: ClassSlot;
  fullName: string;
  email: string;
  manageUrl: string;
  partySize: number;
}) {
  const { slot, fullName, email, manageUrl, partySize } = params;
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: `You're booked — Brielle's Pilates, ${formatSlot(slot)}`,
    text: [
      `Hi ${fullName},`,
      ``,
      `You're confirmed for Brielle's Pilates${partySize > 1 ? ` (${partySize} spots)` : ""}:`,
      formatSlot(slot),
      `${slot.location}`,
      ``,
      `Need to cancel? Use this link any time:`,
      manageUrl,
      ``,
      `See you on the mat!`,
    ].join("\n"),
  });
}

export async function sendClassReminder(params: {
  slot: ClassSlot;
  fullName: string;
  email: string;
  manageUrl: string;
  partySize: number;
}) {
  const { slot, fullName, email, manageUrl, partySize } = params;
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: `Reminder: Brielle's Pilates tomorrow, ${slot.start_time.slice(0, 5)}`,
    text: [
      `Hi ${fullName},`,
      ``,
      `Just a reminder — you're booked for Brielle's Pilates tomorrow${partySize > 1 ? ` (${partySize} spots)` : ""}:`,
      formatSlot(slot),
      `${slot.location}`,
      ``,
      `Can't make it? Cancel here so someone else can take the spot:`,
      manageUrl,
      ``,
      `See you soon!`,
    ].join("\n"),
  });
}
