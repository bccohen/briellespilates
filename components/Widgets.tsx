import { WAZE_URL, INSTAGRAM_URL, INSTAGRAM_HANDLE } from "@/lib/venue";
import { getDictionary } from "@/lib/i18n";

export async function Widgets() {
  const { t } = await getDictionary();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
      <a
        href={WAZE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card px-3.5 py-1.5 text-card-foreground transition hover:border-accent"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
          <path
            d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="9.5" r="2.4" stroke="currentColor" strokeWidth="1.8" />
        </svg>
        {t.directions}
      </a>

      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card px-3.5 py-1.5 text-card-foreground transition hover:border-accent"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
        </svg>
        @{INSTAGRAM_HANDLE}
      </a>
    </div>
  );
}
