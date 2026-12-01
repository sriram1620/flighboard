-- ============================================================
-- Flight Board — Supabase schema
-- Run this whole file once in: Supabase Dashboard -> SQL Editor -> New query
-- ============================================================

-- 1. ITEMS -----------------------------------------------------
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  type text not null check (type in ('job','exam')),
  title text not null,
  org text not null,
  status text not null,
  date timestamptz not null,
  priority text not null default 'Medium' check (priority in ('High','Medium','Low')),
  tags text[] not null default '{}',
  notes text not null default '',
  plan_steps jsonb not null default '[]',
  archived boolean not null default false,
  notified_24h boolean not null default false,
  notified_1h boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists items_user_id_idx on items(user_id);
create index if not exists items_date_idx on items(date);

alter table items enable row level security;

drop policy if exists "items_select_own" on items;
create policy "items_select_own" on items for select using (auth.uid() = user_id);
drop policy if exists "items_insert_own" on items;
create policy "items_insert_own" on items for insert with check (auth.uid() = user_id);
drop policy if exists "items_update_own" on items;
create policy "items_update_own" on items for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "items_delete_own" on items;
create policy "items_delete_own" on items for delete using (auth.uid() = user_id);

-- Realtime: lets the browser subscribe to live row changes for instant cross-device sync.
alter publication supabase_realtime add table items;

-- Reset the 24h/1h reminder flags whenever the date changes, so editing a date re-arms reminders.
create or replace function reset_reminder_flags() returns trigger as $$
begin
  if new.date <> old.date then
    new.notified_24h := false;
    new.notified_1h := false;
  end if;
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_reset_reminders on items;
create trigger items_reset_reminders before update on items
  for each row execute function reset_reminder_flags();

-- 2. ATTACHMENTS -------------------------------------------------
create table if not exists attachments (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  mime_type text,
  size bigint,
  storage_path text not null,
  uploaded_at timestamptz not null default now()
);

create index if not exists attachments_item_id_idx on attachments(item_id);

alter table attachments enable row level security;

drop policy if exists "attachments_all_own" on attachments;
create policy "attachments_all_own" on attachments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. PUSH SUBSCRIPTIONS ------------------------------------------
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table push_subscriptions enable row level security;

drop policy if exists "push_subs_all_own" on push_subscriptions;
create policy "push_subs_all_own" on push_subscriptions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- 4. STORAGE BUCKET for attachments
-- Run once. Files are private; each user can only touch files under their own user_id/ prefix.
-- ============================================================
insert into storage.buckets (id, name, public)
  values ('attachments', 'attachments', false)
  on conflict (id) do nothing;

drop policy if exists "attachments_storage_select_own" on storage.objects;
create policy "attachments_storage_select_own" on storage.objects for select
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "attachments_storage_insert_own" on storage.objects;
create policy "attachments_storage_insert_own" on storage.objects for insert
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "attachments_storage_delete_own" on storage.objects;
create policy "attachments_storage_delete_own" on storage.objects for delete
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================
-- 5. SCHEDULED REMINDER JOB (optional — only needed for push notifications)
-- Requires the pg_cron and pg_net extensions, both available on Supabase's free tier.
-- Run this AFTER you've deployed the send-reminders Edge Function (see README).
-- Replace <project-ref> and <anon-or-service-key> before running.
-- ============================================================
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net;
--
-- select cron.schedule(
--   'send-reminders-every-15-min',
--   '*/15 * * * *',
--   $$
--   select net.http_post(
--     url := 'https://<project-ref>.functions.supabase.co/send-reminders',
--     headers := '{"Authorization": "Bearer <anon-or-service-key>", "Content-Type": "application/json"}'::jsonb
--   );
--   $$
-- );
