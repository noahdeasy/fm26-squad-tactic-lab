-- FM26 Squad Tactic Lab - account storage schema.
-- Run this once in the Supabase SQL editor for a new project (Database -> SQL Editor -> New query).
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / OR REPLACE.

create extension if not exists "pgcrypto";

-- One row per signed-up user. Tracks their plan the same way the current
-- localStorage entitlement object does (plan/source/code/expiry), but keyed
-- to the account instead of the browser.
create table if not exists public.entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free',
  source text not null default 'default',
  code text default '',
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

-- One row per saved item. Mirrors the four localStorage collections the app
-- already has (savedSquadLists, savedTransferLists, savedTactics, projects) -
-- "kind" says which collection, "payload" holds the exact same JSON object
-- the app already builds client-side, so no data-shape duplication in SQL.
create table if not exists public.cloud_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('squad', 'transfer', 'tactic', 'project')),
  local_id text not null,
  name text not null default '',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, local_id)
);

create index if not exists cloud_saves_user_kind_idx on public.cloud_saves (user_id, kind);

alter table public.entitlements enable row level security;
alter table public.cloud_saves enable row level security;

-- Users can only ever see or change their own rows. The Netlify Function
-- that unlocks paid access after Stripe checkout uses the service-role key,
-- which bypasses RLS entirely, so it can still write entitlements for a user
-- without needing a matching policy here.
drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own" on public.entitlements
  for select using (auth.uid() = user_id);

drop policy if exists "entitlements_upsert_own" on public.entitlements;
create policy "entitlements_upsert_own" on public.entitlements
  for insert with check (auth.uid() = user_id);

drop policy if exists "entitlements_update_own" on public.entitlements;
create policy "entitlements_update_own" on public.entitlements
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cloud_saves_select_own" on public.cloud_saves;
create policy "cloud_saves_select_own" on public.cloud_saves
  for select using (auth.uid() = user_id);

drop policy if exists "cloud_saves_insert_own" on public.cloud_saves;
create policy "cloud_saves_insert_own" on public.cloud_saves
  for insert with check (auth.uid() = user_id);

drop policy if exists "cloud_saves_update_own" on public.cloud_saves;
create policy "cloud_saves_update_own" on public.cloud_saves
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "cloud_saves_delete_own" on public.cloud_saves;
create policy "cloud_saves_delete_own" on public.cloud_saves
  for delete using (auth.uid() = user_id);
