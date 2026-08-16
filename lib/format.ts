import type { Locale } from "@/lib/i18n";
import { formatTime12h } from "@/lib/time";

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

  return `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}
