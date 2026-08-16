import "server-only";
import { supabase } from "@/lib/supabase";
import type { Booking, ClassSlot, SlotWithAvailability, SlotWithBookings } from "@/lib/types";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

// Upcoming slots for the public homepage, with how many spots are left.
// Closed classes are excluded entirely — they reappear here automatically
// once reopened. Attendee details are never fetched here.
export async function getUpcomingSlots(): Promise<SlotWithAvailability[]> {
  const { data: slots, error } = await supabase
    .from("class_slots")
    .select("*")
    .gte("class_date", todayIso())
    .eq("closed", false)
    .order("class_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (error) throw error;
  if (!slots || slots.length === 0) return [];

  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("slot_id, party_size")
    .eq("status", "booked")
    .in(
      "slot_id",
      slots.map((s) => s.id)
    );

  if (bookingsError) throw bookingsError;

  const bookedCounts = new Map<string, number>();
  for (const b of bookings ?? []) {
    bookedCounts.set(b.slot_id, (bookedCounts.get(b.slot_id) ?? 0) + b.party_size);
  }

  return slots.map((slot) => {
    const booked_count = bookedCounts.get(slot.id) ?? 0;
    return { ...slot, booked_count, spots_left: slot.capacity - booked_count };
  });
}

export async function getSlotById(slotId: string): Promise<SlotWithAvailability | null> {
  const { data: slot, error } = await supabase
    .from("class_slots")
    .select("*")
    .eq("id", slotId)
    .maybeSingle();

  if (error) throw error;
  if (!slot) return null;

  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("party_size")
    .eq("slot_id", slotId)
    .eq("status", "booked");

  if (bookingsError) throw bookingsError;

  const booked_count = (bookings ?? []).reduce((sum, b) => sum + b.party_size, 0);
  return { ...slot, booked_count, spots_left: slot.capacity - booked_count };
}

export async function getBookingByToken(token: string) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, class_slots(*)")
    .eq("cancel_token", token)
    .maybeSingle();

  if (error) throw error;
  return data as (import("@/lib/types").Booking & { class_slots: ClassSlot }) | null;
}

// Active bookings for a given date that haven't had a reminder sent yet.
export async function getBookingsNeedingReminder(dateIso: string) {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, class_slots!inner(*)")
    .eq("status", "booked")
    .is("reminder_sent_at", null)
    .eq("class_slots.class_date", dateIso);

  if (error) throw error;
  return (data ?? []) as (Booking & { class_slots: ClassSlot })[];
}

// Full schedule (past and upcoming) with attendees, for the admin dashboard.
export async function getAllSlotsWithBookings(): Promise<SlotWithBookings[]> {
  const { data: slots, error } = await supabase
    .from("class_slots")
    .select("*")
    .order("class_date", { ascending: false })
    .order("start_time", { ascending: false });

  if (error) throw error;
  if (!slots || slots.length === 0) return [];

  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select("*")
    .in(
      "slot_id",
      slots.map((s) => s.id)
    )
    .order("created_at", { ascending: true });

  if (bookingsError) throw bookingsError;

  const bySlot = new Map<string, SlotWithBookings["bookings"]>();
  for (const b of bookings ?? []) {
    if (!bySlot.has(b.slot_id)) bySlot.set(b.slot_id, []);
    bySlot.get(b.slot_id)!.push(b);
  }

  return slots.map((slot) => ({ ...slot, bookings: bySlot.get(slot.id) ?? [] }));
}
