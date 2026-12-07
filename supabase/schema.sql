create extension if not exists pgcrypto;

create sequence if not exists public.booking_number_seq start with 1;

create or replace function public.next_booking_number()
returns text
language sql
security definer
set search_path = ''
as $$
  select 'JAG-' || extract(year from now())::integer::text || '-' ||
    lpad(nextval('public.booking_number_seq')::text, 4, '0');
$$;

revoke all on function public.next_booking_number() from public, anon, authenticated;
grant execute on function public.next_booking_number() to service_role;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  payload jsonb not null,
  id_proof_path text,
  aadhaar_last4 text check (aadhaar_last4 is null or aadhaar_last4 ~ '^[0-9]{4}$'),
  notification_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key check (key in ('rooms', 'taxi', 'food', 'treks')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rating smallint not null check (rating between 1 and 5),
  experience text not null check (char_length(experience) between 10 and 1500),
  city text,
  service_reviewed text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
alter table public.site_content enable row level security;
alter table public.enquiries enable row level security;
alter table public.feedback enable row level security;

revoke all on public.bookings, public.site_content, public.enquiries, public.feedback
  from anon, authenticated;
grant all on public.bookings, public.site_content, public.enquiries, public.feedback
  to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('guest-id-documents', 'guest-id-documents', false, 5242880,
    array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  ('site-images', 'site-images', true, 5242880,
    array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
