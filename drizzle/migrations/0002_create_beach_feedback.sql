-- Peniche Surf & Mar: private beach feedback
-- Manual step before publishing the feedback form:
-- Ask Lovable to create this table (preferred), or run this SQL once in the
-- Supabase SQL editor for the app project. Do not add it to drizzle/ by hand.
-- After creation, regenerate Supabase types in Lovable if available.
-- Rui reads feedback in the owner email notification and, as admin, in the
-- Supabase table editor / an authenticated admin query. Anonymous users get
-- no table grants and no RLS policy: inserts happen only through the server
-- function with the service role, which never reaches the browser.

create table public.beach_feedback (
  id uuid primary key default gen_random_uuid(),
  beach_id text not null check (char_length(beach_id) between 1 and 80),
  beach_name text not null check (char_length(beach_name) between 1 and 120),
  lang text not null check (lang in ('pt', 'en', 'fr', 'es')),
  mode text not null check (mode in ('surf', 'banho')),
  user_level text check (user_level in ('Iniciante', 'Intermédio', 'Avançado')),
  surf_verdict text check (surf_verdict in ('Ideal', 'Médio', 'Difícil', 'Evitar', 'Fraco', 'Sem onda')),
  bath_verdict text check (bath_verdict in ('good', 'caution', 'avoid', 'danger')),
  surf_correct boolean,
  bath_correct boolean,
  message text not null default '' check (char_length(message) <= 500),
  contact_email text check (contact_email is null or char_length(contact_email) <= 255),
  forecast_date date not null,
  when_label text not null check (char_length(when_label) between 1 and 80),
  conditions jsonb,
  created_at timestamptz not null default now(),
  check (surf_correct is not null or bath_correct is not null or char_length(trim(message)) > 0)
);

grant all on public.beach_feedback to service_role;
grant select on public.beach_feedback to authenticated;

alter table public.beach_feedback enable row level security;

create policy "Admins can read beach feedback"
on public.beach_feedback
for select
to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create index beach_feedback_created_at_idx
  on public.beach_feedback (created_at desc, id);

create index beach_feedback_beach_created_idx
  on public.beach_feedback (beach_id, created_at desc);