import type { Locale } from "@/lib/i18n";

export function formatDate(dateIso: string, locale: Locale = "en") {
  return new Date(`${dateIso}T00:00:00`).toLocaleDateString(locale === "he" ? "he-IL" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatTimeRange(startTime: string, endTime: string, locale: Locale = "en") {
  if (locale === "he") {
    // 24-hour clock reads naturally in Israel and avoids mixing English AM/PM into Hebrew text.
    const fmt24 = (t: string) => t.slice(0, 5);
    return `${fmt24(startTime)}–${fmt24(endTime)}`;
  }

  const fmt = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return m === 0 ? `${hour12} ${period}` : `${hour12}:${String(m).padStart(2, "0")} ${period}`;
  };
  return `${fmt(startTime)} – ${fmt(endTime)}`;
}
