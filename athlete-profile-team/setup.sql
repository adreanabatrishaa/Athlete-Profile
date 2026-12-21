-- Run this once in Supabase: SQL Editor > New query > Run
create table public.athletes (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);

alter table public.athletes enable row level security;

-- Only logged-in team members can read or change data. Visitors who are not logged in get nothing.
create policy "team read"   on public.athletes for select to authenticated using (true);
create policy "team insert" on public.athletes for insert to authenticated with check (true);
create policy "team update" on public.athletes for update to authenticated using (true) with check (true);
create policy "team delete" on public.athletes for delete to authenticated using (true);
