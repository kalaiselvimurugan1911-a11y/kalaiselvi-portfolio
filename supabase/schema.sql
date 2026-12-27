-- Run this SQL inside your Supabase Dashboard -> SQL Editor.
-- It sets up secure server-side storage for Kalaiselvi's Portfolio.

-- 1. Portfolio state table (single row id = 'main')
create table if not exists public.portfolio_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_state enable row level security;

-- Grant table privileges to Supabase API roles (RLS policies below still control access)
grant usage on schema public to anon, authenticated;
grant select on public.portfolio_state to anon, authenticated;
grant insert, update, delete on public.portfolio_state to authenticated;

-- Public visitors can READ published portfolio content
drop policy if exists "Public can read portfolio" on public.portfolio_state;
create policy "Public can read portfolio"
  on public.portfolio_state
  for select
  using (true);

-- Only authenticated admin users can INSERT / UPDATE / DELETE
-- TIP: Replace the email below with your exact Supabase admin email for strict single-admin protection.
drop policy if exists "Authenticated admin can write portfolio" on public.portfolio_state;
create policy "Authenticated admin can write portfolio"
  on public.portfolio_state
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 2. Public Storage bucket for uploaded profile photos, resume PDF, and certificates
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

-- Public can view uploaded photos, resume, and certificates
drop policy if exists "Public can read portfolio assets" on storage.objects;
create policy "Public can read portfolio assets"
  on storage.objects
  for select
  using (bucket_id = 'portfolio-assets');

-- Only authenticated admin can upload / replace / delete assets
drop policy if exists "Authenticated admin can manage portfolio assets" on storage.objects;
create policy "Authenticated admin can manage portfolio assets"
  on storage.objects
  for all
  using (bucket_id = 'portfolio-assets' and auth.role() = 'authenticated')
  with check (bucket_id = 'portfolio-assets' and auth.role() = 'authenticated');
