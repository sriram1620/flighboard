create extension if not exists pgcrypto;

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  organization text not null,
  type text not null check (type in ('job', 'exam')),
  status text not null,
  description text,
  link text,
  due_date timestamptz,
  reminder_at timestamptz,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  name text not null,
  url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_items_user_id on public.items(user_id);
create index if not exists idx_items_reminder on public.items(reminder_at) where reminder_at is not null;

alter table public.items enable row level security;
alter table public.attachments enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "users manage own items" on public.items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage own attachments" on public.attachments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage own subscriptions" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', true)
on conflict (id) do nothing;

create policy "public read attachment bucket" on storage.objects
  for select using (bucket_id = 'attachments');

create policy "users upload own attachment objects" on storage.objects
  for insert with check (
    bucket_id = 'attachments'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );
