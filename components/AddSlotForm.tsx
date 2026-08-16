"use client";

import { useActionState, useState } from "react";
import { addSlotAction, type AddSlotFormState } from "@/app/manage/[token]/dashboard/actions";
import { DatePicker } from "@/components/DatePicker";
import { addOneHour } from "@/lib/time";

const initialState: AddSlotFormState = {};

const inputClass =
  "mt-1.5 w-full min-w-0 rounded-xl border border-card-border bg-card px-3 py-2 text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

export function AddSlotForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(addSlotAction.bind(null, token), initialState);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [endTouched, setEndTouched] = useState(false);

  const handleStartChange = (value: string) => {
    setStartTime(value);
    if (!endTouched && value) {
      setEndTime(addOneHour(value));
    }
  };

  return (
    <form action={formAction} className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <DatePicker name="date" label="Date" />
      </div>
      <div className="min-w-0">
        <label htmlFor="startTime" className="block text-sm font-medium text-card-foreground-muted">
          Start
        </label>
        <input
          id="startTime"
          name="startTime"
          type="time"
          required
          value={startTime}
          onChange={(e) => handleStartChange(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="min-w-0">
        <label htmlFor="endTime" className="block text-sm font-medium text-card-foreground-muted">
          End
        </label>
        <input
          id="endTime"
          name="endTime"
          type="time"
          required
          value={endTime}
          onChange={(e) => {
            setEndTime(e.target.value);
            setEndTouched(true);
          }}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-card-foreground-muted">Defaults to an hour after start — edit if needed.</p>
      </div>
      <div className="min-w-0">
        <label htmlFor="capacity" className="block text-sm font-medium text-card-foreground-muted">
          Capacity
        </label>
        <input id="capacity" name="capacity" type="number" min={1} defaultValue={6} required className={inputClass} />
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-4">
        <label htmlFor="notes" className="block text-sm font-medium text-card-foreground-muted">
          Notes <span className="text-card-foreground-muted/70">(optional)</span>
        </label>
        <input
          id="notes"
          name="notes"
          placeholder="e.g. Reformer, beginners welcome"
          className={inputClass}
        />
      </div>

      {state.error && <p className="col-span-2 text-sm font-medium text-error sm:col-span-4">{state.error}</p>}

      <div className="col-span-2 sm:col-span-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-button-bg px-5 py-2.5 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover disabled:opacity-60"
        >
          {pending ? "Adding..." : "Add class"}
        </button>
      </div>
    </form>
  );
}
