-- =====================================================================
-- Huddle bot: store agenda items (for the 1 hour before agenda email/PDF)
-- and a sent flag. Created 2026-12-07. Server-only, service role.
-- Safe to re-run.
-- =====================================================================
create table if not exists public.huddle_agenda_items (
  id         uuid primary key default gen_random_uuid(),
  poll_id    uuid not null references public.huddle_polls(id) on delete cascade,
  text       text not null,
  user_id    text not null,
  user_name  text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists huddle_agenda_items_poll on public.huddle_agenda_items (poll_id, created_at);
alter table public.huddle_agenda_items enable row level security;
grant select, insert, update, delete on public.huddle_agenda_items to service_role;
alter table public.huddle_polls add column if not exists agenda_sent boolean not null default false;
