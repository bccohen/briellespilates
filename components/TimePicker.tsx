"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime12h } from "@/lib/time";

// Native <input type="time"> has its own internal minimum render width on
// mobile that ignores CSS entirely once squeezed into a two-up grid row —
// two of them side by side can overlap each other and bleed past their
// card regardless of any width/grid constraints. Rendering the actual
// native input inside a centered modal (like DatePicker) sidesteps that:
// the grid cell only ever holds a short text button, which always fits.
export function TimePicker({
  name,
  label,
  value,
  onChange,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="min-w-0" ref={containerRef}>
      <label className="block text-sm font-medium text-card-foreground-muted">{label}</label>
      <input type="hidden" name={name} value={value} required />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="mt-1.5 w-full min-w-0 truncate rounded-xl border border-card-border bg-card px-3 py-2 text-left text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
      >
        {value ? formatTime12h(value) : "Select"}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
          <div
            role="dialog"
            aria-label={label}
            className="w-full max-w-xs rounded-2xl border border-card-border bg-card p-4 shadow-lg"
          >
            <p className="font-medium text-card-foreground">{label}</p>
            <input
              type="time"
              autoFocus
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="mt-3 w-full rounded-xl border border-card-border bg-card px-3 py-2 text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 w-full rounded-full bg-button-bg px-4 py-2 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
