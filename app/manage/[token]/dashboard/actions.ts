"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { getAdminSession } from "@/lib/session";

async function requireAdmin(token: string) {
  const session = await getAdminSession();
  if (!session.isAdmin) redirect(`/manage/${token}`);
}

export type AddSlotFormState = { error?: string };

export async function addSlotAction(
  token: string,
  _prevState: AddSlotFormState,
  formData: FormData
): Promise<AddSlotFormState> {
  await requireAdmin(token);

  const class_date = String(formData.get("date") ?? "");
  const start_time = String(formData.get("startTime") ?? "");
  const end_time = String(formData.get("endTime") ?? "");
  const capacity = Number(formData.get("capacity"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!class_date || !start_time || !end_time || !capacity || capacity < 1) {
    return { error: "Please fill in the date, start/end time, and capacity." };
  }
  if (end_time <= start_time) {
    return { error: "End time must be after start time." };
  }

  const { error } = await supabase
    .from("class_slots")
    .insert({ class_date, start_time, end_time, capacity, notes });

  if (error) return { error: "Could not add the class. Please try again." };

  revalidatePath(`/manage/${token}/dashboard`);
  return {};
}

export type AddRecurringFormState = { error?: string; success?: string };

const WEEKS_LIMIT = 26;

export async function addRecurringSlotsAction(
  token: string,
  _prevState: AddRecurringFormState,
  formData: FormData
): Promise<AddRecurringFormState> {
  await requireAdmin(token);

  const startDate = String(formData.get("startDate") ?? "");
  const dayOfWeek = Number(formData.get("dayOfWeek"));
  const start_time = String(formData.get("startTime") ?? "");
  const end_time = String(formData.get("endTime") ?? "");
  const capacity = Number(formData.get("capacity"));
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const weeksCount = Number(formData.get("weeksCount"));

  if (!startDate || Number.isNaN(dayOfWeek) || !start_time || !end_time || !capacity || capacity < 1) {
    return { error: "Please fill in every field." };
  }
  if (end_time <= start_time) {
    return { error: "End time must be after start time." };
  }
  if (!Number.isInteger(weeksCount) || weeksCount < 1 || weeksCount > WEEKS_LIMIT) {
    return { error: `Choose between 1 and ${WEEKS_LIMIT} weeks.` };
  }

  const first = new Date(`${startDate}T00:00:00`);
  const diff = (dayOfWeek - first.getDay() + 7) % 7;
  first.setDate(first.getDate() + diff);

  const rows = Array.from({ length: weeksCount }, (_, i) => {
    const d = new Date(first);
    d.setDate(d.getDate() + i * 7);
    return { class_date: d.toISOString().slice(0, 10), start_time, end_time, capacity, notes };
  });

  const { error } = await supabase.from("class_slots").insert(rows);
  if (error) return { error: "Could not create the recurring classes. Please try again." };

  revalidatePath(`/manage/${token}/dashboard`);
  return { success: `Added ${weeksCount} classes, every week.` };
}

export async function setSlotClosedAction(token: string, slotId: string, closed: boolean) {
  await requireAdmin(token);

  const { error } = await supabase.from("class_slots").update({ closed }).eq("id", slotId);
  if (error) throw error;

  revalidatePath(`/manage/${token}/dashboard`);
}

export async function deleteSlotAction(token: string, slotId: string) {
  await requireAdmin(token);

  const { error } = await supabase.from("class_slots").delete().eq("id", slotId);
  if (error) throw error;

  revalidatePath(`/manage/${token}/dashboard`);
}

export async function removeBookingAction(token: string, cancelToken: string) {
  await requireAdmin(token);

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("cancel_token", cancelToken);

  if (error) throw error;

  revalidatePath(`/manage/${token}/dashboard`);
}
