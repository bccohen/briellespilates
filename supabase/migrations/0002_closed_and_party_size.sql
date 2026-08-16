-- Adds: manually closing a class before capacity, and multi-person bookings.
-- Run this once in the Supabase SQL editor against your existing project
-- (supabase/schema.sql has already been updated in-place for future fresh installs).

alter table class_slots add column if not exists closed boolean not null default false;
alter table bookings add column if not exists party_size int not null default 1 check (party_size > 0);
alter table bookings add column if not exists reminder_sent_at timestamptz;

drop function if exists book_class_slot(uuid, text, text, text, text);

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
