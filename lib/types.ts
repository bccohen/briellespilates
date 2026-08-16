export type ClassSlot = {
  id: string;
  class_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  capacity: number;
  location: string;
  notes: string | null;
  closed: boolean;
  created_at: string;
};

export type Booking = {
  id: string;
  slot_id: string;
  full_name: string;
  phone: string;
  email: string;
  message: string | null;
  party_size: number;
  cancel_token: string;
  status: "booked" | "cancelled";
  reminder_sent_at: string | null;
  created_at: string;
};

export type SlotWithAvailability = ClassSlot & {
  booked_count: number;
  spots_left: number;
};

export type SlotWithBookings = ClassSlot & {
  bookings: Booking[];
};
