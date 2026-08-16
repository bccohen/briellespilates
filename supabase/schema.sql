-- Brielle's Pilates — database schema
-- Run this once in the Supabase SQL editor for a new project.

create extension if not exists "pgcrypto";

create table class_slots (
  id uuid primary key default gen_random_uuid(),
  class_date date not null,
  start_time time not null,
  end_time time not null,
  capacity int not null check (capacity > 0),
  location text not null default 'Fit House Port, Tel Aviv',
  notes text,
  closed boolean not null default false, -- manually closed by Brielle before reaching capacity
  price_agorot int, -- unused for now (classes are free); left in place for a future paid-class feature
  created_at timestamptz not null default now()
);

create index class_slots_date_idx on class_slots (class_date, start_time);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references class_slots (id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text not null,
  message text,
  party_size int not null default 1 check (party_size > 0),
  reminder_sent_at timestamptz,
  cancel_token uuid not null default gen_random_uuid() unique,
  status text not null default 'booked' check (status in ('booked', 'cancelled')),
  payment_status text, -- unused for now; left in place for a future paid-class feature
  created_at timestamptz not null default now()
);

create index bookings_slot_idx on bookings (slot_id);
create index bookings_cancel_token_idx on bookings (cancel_token);

-- RLS is enabled with no policies: the app only ever talks to these tables
-- with the Supabase service role key, from server-only code, which bypasses
-- RLS by design. This blocks any accidental client-side/anon access.
alter table class_slots enable row level security;
alter table bookings enable row level security;

-- Atomically books a spot (or party of spots), re-checking capacity under a
-- row lock so two simultaneous sign-ups can't both grab the same last spot.
create or replace function book_class_slot(
  p_slot_id uuid,
  p_full_name text,
  p_phone text,
  p_email text,
  p_message text,
  p_party_size int default 1
) returns bookings
language plpgsql
as $$
declare
  v_capacity int;
  v_closed boolean;
  v_booked_count int;
  v_booking bookings;
begin
  select capacity, closed into v_capacity, v_closed
  from class_slots
  where id = p_slot_id
  for update;

  if not found then
    raise exception 'SLOT_NOT_FOUND';
  end if;

  if v_closed then
    raise exception 'SLOT_CLOSED';
  end if;

  select coalesce(sum(party_size), 0) into v_booked_count
  from bookings
  where slot_id = p_slot_id and status = 'booked';

  if v_booked_count + p_party_size > v_capacity then
    raise exception 'SLOT_FULL';
  end if;

  insert into bookings (slot_id, full_name, phone, email, message, party_size)
  values (p_slot_id, p_full_name, p_phone, p_email, p_message, p_party_size)
  returning * into v_booking;

  return v_booking;
end;
$$;
