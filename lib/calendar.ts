import type { ClassSlot } from "@/lib/types";

const TIMEZONE = "Asia/Jerusalem";

function compact(date: string, time: string) {
  return `${date.replace(/-/g, "")}T${time.slice(0, 5).replace(":", "")}00`;
}

export function buildGoogleCalendarUrl(slot: ClassSlot, title = "Brielle's Pilates") {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${compact(slot.class_date, slot.start_time)}/${compact(slot.class_date, slot.end_time)}`,
    details: "Pilates class with Brielle.",
    location: slot.location,
    ctz: TIMEZONE,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// e.g. "Pilates - Jane Doe" or "Pilates - Jane Doe, John Smith" for a full class.
export function buildRosterEventTitle(attendeeNames: string[]) {
  if (attendeeNames.length === 0) return "Pilates";
  return `Pilates - ${attendeeNames.join(", ")}`;
}

function escapeIcsText(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
}

export function buildIcsContent(slot: ClassSlot, bookingId: string) {
  const dtstamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Brielle's Pilates//EN",
    "BEGIN:VEVENT",
    `UID:${bookingId}@briellespilates`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=${TIMEZONE}:${compact(slot.class_date, slot.start_time)}`,
    `DTEND;TZID=${TIMEZONE}:${compact(slot.class_date, slot.end_time)}`,
    `SUMMARY:${escapeIcsText("Brielle's Pilates")}`,
    `LOCATION:${escapeIcsText(slot.location)}`,
    `DESCRIPTION:${escapeIcsText("Pilates class with Brielle.")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}
