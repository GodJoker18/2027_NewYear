-- Run this SQL in your Supabase SQL Editor to enable cross-device sharing & uploads.

-- 1. Stories table (public read by share id, open insert/update for creator studio without login)
-- For extra security in production, you can tighten UPDATE policies with Supabase Auth or a creator secret.
create table if not exists public.stories (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.stories enable row level security;

create policy "Anyone can read shared stories"
  on public.stories for select
  using (true);

create policy "Allow creating stories"
  on public.stories for insert
  with check (true);

create policy "Allow updating stories"
  on public.stories for update
  using (true);

-- 2. Storage bucket for photos & background music
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do nothing;

create policy "Public read access for memories"
  on storage.objects for select
  using (bucket_id = 'memories');

create policy "Allow uploading memories"
  on storage.objects for insert
  with check (bucket_id = 'memories');

create policy "Allow updating memories"
  on storage.objects for update
  using (bucket_id = 'memories')
  with check (bucket_id = 'memories');

create policy "Allow deleting memories"
  on storage.objects for delete
  using (bucket_id = 'memories');
