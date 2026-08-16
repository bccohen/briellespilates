"use client";

import { useEffect, useRef, useState } from "react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function toIso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function todayIso() {
  const t = new Date();
  return toIso(t.getFullYear(), t.getMonth(), t.getDate());
}

export function DatePicker({ name, label }: { name: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [focusedDay, setFocusedDay] = useState(today.getDate());

  const containerRef = useRef<HTMLDivElement>(null);
  const dayButtonRefs = useRef(new Map<number, HTMLButtonElement>());

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const min = todayIso();

  // Close on outside click or Escape.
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

  useEffect(() => {
    if (open) dayButtonRefs.current.get(focusedDay)?.focus();
  }, [open, viewMonth, viewYear, focusedDay]);

  const goToMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
    setFocusedDay(1);
  };

  const selectDay = (day: number) => {
    const iso = toIso(viewYear, viewMonth, day);
    if (iso < min) return;
    setSelected(iso);
    setOpen(false);
  };

  const moveFocus = (delta: number) => {
    setFocusedDay((d) => Math.min(daysInMonth, Math.max(1, d + delta)));
  };

  const selectedLabel = selected
    ? new Date(`${selected}T00:00:00`).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Select a date";

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-sm font-medium text-card-foreground-muted">{label}</label>
      <input type="hidden" name={name} value={selected ?? ""} required />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="mt-1.5 w-full rounded-xl border border-card-border bg-card px-3 py-2 text-left text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
      >
        {selectedLabel}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
          <div
            role="dialog"
            aria-label={label}
            className="w-full max-w-72 rounded-2xl border border-card-border bg-card p-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => goToMonth(-1)}
                aria-label="Previous month"
                className="rounded-full px-2 py-1 text-card-foreground hover:bg-black/5"
              >
                ←
              </button>
              <p className="font-medium text-card-foreground">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </p>
              <button
                type="button"
                onClick={() => goToMonth(1)}
                aria-label="Next month"
                className="rounded-full px-2 py-1 text-card-foreground hover:bg-black/5"
              >
                →
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-card-foreground-muted">
              {WEEKDAYS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div
              className="grid grid-cols-7 gap-1 text-center text-sm"
              onKeyDown={(e) => {
                switch (e.key) {
                  case "ArrowRight":
                    e.preventDefault();
                    moveFocus(1);
                    break;
                  case "ArrowLeft":
                    e.preventDefault();
                    moveFocus(-1);
                    break;
                  case "ArrowDown":
                    e.preventDefault();
                    moveFocus(7);
                    break;
                  case "ArrowUp":
                    e.preventDefault();
                    moveFocus(-7);
                    break;
                  case "Enter":
                  case " ":
                    e.preventDefault();
                    selectDay(focusedDay);
                    break;
                }
              }}
            >
              {cells.map((day, i) => {
                if (day === null) return <div key={`blank-${i}`} />;
                const iso = toIso(viewYear, viewMonth, day);
                const disabled = iso < min;
                const isSelected = iso === selected;
                return (
                  <button
                    key={iso}
                    ref={(el) => {
                      if (el) dayButtonRefs.current.set(day, el);
                      else dayButtonRefs.current.delete(day);
                    }}
                    type="button"
                    tabIndex={day === focusedDay ? 0 : -1}
                    disabled={disabled}
                    onFocus={() => setFocusedDay(day)}
                    onClick={() => selectDay(day)}
                    className={`rounded-full py-1.5 transition ${
                      isSelected
                        ? "bg-button-bg font-semibold text-button-ink"
                        : disabled
                          ? "text-card-foreground-muted/40"
                          : "text-card-foreground hover:bg-black/5"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
