"use client";

import { useActionState, useState } from "react";
import { addRecurringSlotsAction, type AddRecurringFormState } from "@/app/manage/[token]/dashboard/actions";
import { DatePicker } from "@/components/DatePicker";
import { addOneHour } from "@/lib/time";

const initialState: AddRecurringFormState = {};

const inputClass =
  "mt-1.5 w-full min-w-0 rounded-xl border border-card-border bg-card px-3 py-2 text-card-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function AddRecurringSlotForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(addRecurringSlotsAction.bind(null, token), initialState);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [endTouched, setEndTouched] = useState(false);

  const handleStartChange = (value: string) => {
    setStartTime(value);
    if (!endTouched && value) setEndTime(addOneHour(value));
  };

  return (
    <form action={formAction} className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <DatePicker name="startDate" label="Starting from" />
      </div>
      <div className="min-w-0">
        <label htmlFor="dayOfWeek" className="block text-sm font-medium text-card-foreground-muted">
          Every
        </label>
        <select id="dayOfWeek" name="dayOfWeek" defaultValue="1" required className={inputClass}>
          {WEEKDAYS.map((day, i) => (
            <option key={day} value={i}>
              {day}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor="rStartTime" className="block text-sm font-medium text-card-foreground-muted">
          Start
        </label>
        <input
          id="rStartTime"
          name="startTime"
          type="time"
          required
          value={startTime}
          onChange={(e) => handleStartChange(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="min-w-0">
        <label htmlFor="rEndTime" className="block text-sm font-medium text-card-foreground-muted">
          End
        </label>
        <input
          id="rEndTime"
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
      </div>
      <div className="min-w-0">
        <label htmlFor="rCapacity" className="block text-sm font-medium text-card-foreground-muted">
          Capacity
        </label>
        <input id="rCapacity" name="capacity" type="number" min={1} defaultValue={6} required className={inputClass} />
      </div>
      <div className="min-w-0">
        <label htmlFor="weeksCount" className="block text-sm font-medium text-card-foreground-muted">
          Repeat for
        </label>
        <div className="mt-1.5 flex items-center gap-2">
          <input
            id="weeksCount"
            name="weeksCount"
            type="number"
            min={1}
            max={26}
            defaultValue={8}
            required
            className={inputClass + " mt-0 flex-1"}
          />
          <span className="whitespace-nowrap text-sm text-card-foreground-muted">weeks</span>
        </div>
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-4">
        <label htmlFor="rNotes" className="block text-sm font-medium text-card-foreground-muted">
          Notes <span className="text-card-foreground-muted/70">(optional)</span>
        </label>
        <input id="rNotes" name="notes" placeholder="e.g. Reformer, beginners welcome" className={inputClass} />
      </div>

      {state.error && <p className="col-span-2 text-sm font-medium text-error sm:col-span-4">{state.error}</p>}
      {state.success && (
        <p className="col-span-2 text-sm font-medium text-accent sm:col-span-4">{state.success}</p>
      )}

      <div className="col-span-2 sm:col-span-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-button-bg px-5 py-2.5 text-sm font-semibold text-button-ink shadow-sm transition hover:bg-button-hover disabled:opacity-60"
        >
          {pending ? "Adding..." : "Add recurring classes"}
        </button>
      </div>
    </form>
  );
}
