-- Certificate Generator: Supabase schema
-- Run this in the Supabase SQL Editor (or via `supabase db push`).

create extension if not exists "pgcrypto";

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  ip_address text not null,
  first_name text not null,
  last_name text not null,
  user_name text generated always as (trim(first_name || ' ' || last_name)) stored,
  assigned_quote text not null,
  created_at timestamptz not null default now()
);

-- Fast lookup of every quote already assigned to a given IP, used by the
-- API route to guarantee no repeats for that IP.
create index if not exists certificates_ip_address_idx
  on public.certificates (ip_address);

-- Prevents the same quote from ever being assigned twice to the same IP,
-- as a hard database-level backstop to the application-level check.
create unique index if not exists certificates_ip_quote_unique
  on public.certificates (ip_address, assigned_quote);

-- Row Level Security: locked down by default. All access happens through
-- the Next.js API route using the service_role key (which bypasses RLS),
-- so no anon/authenticated policies are defined here on purpose.
alter table public.certificates enable row level security;
