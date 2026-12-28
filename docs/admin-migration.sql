-- Peniche Surf & Mar — backend/admin migration
-- IMPORTANT: do not run this as loose SQL and do not copy it into drizzle/ by hand.
-- Ask the Lovable agent to apply it as a registered migration, then regenerate
-- Supabase types. The public app falls back to code defaults until this exists.

alter table public.beach_feedback
  add column if not exists status text not null default 'new'
    check (status in ('new', 'reviewed', 'done')),
  add column if not exists admin_note text check (admin_note is null or char_length(admin_note) <= 500),
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

create index if not exists beach_feedback_status_created_idx
  on public.beach_feedback (status, created_at desc);

create table if not exists public.beach_content (
  beach_id text primary key check (char_length(beach_id) between 1 and 80),
  name text check (name is null or char_length(name) between 1 and 120),
  warning_pt text check (warning_pt is null or char_length(warning_pt) <= 600),
  warning_en text check (warning_en is null or char_length(warning_en) <= 600),
  warning_fr text check (warning_fr is null or char_length(warning_fr) <= 600),
  warning_es text check (warning_es is null or char_length(warning_es) <= 600),
  surf_kind text check (surf_kind in ('regular', 'conditional', 'none')),
  min_level text check (min_level in ('Iniciante', 'Intermédio', 'Avançado')),
  surf_exposure numeric check (surf_exposure is null or surf_exposure between 0 and 1),
  bath_exposure numeric check (bath_exposure is null or bath_exposure between 0 and 1),
  bath_shelter text check (bath_shelter in ('verySheltered', 'sheltered', 'moderate', 'exposed', 'veryExposed')),
  needs_review boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.manual_assessments (
  id uuid primary key default gen_random_uuid(),
  beach_id text not null check (char_length(beach_id) between 1 and 80),
  mode text not null check (mode in ('surf', 'banho')),
  surf_rating text check (surf_rating in ('Ideal', 'Médio', 'Difícil', 'Evitar', 'Fraco', 'Sem onda')),
  surf_level text check (surf_level in ('Iniciante', 'Intermédio', 'Avançado')),
  bath_state text check (bath_state in ('good', 'caution', 'avoid', 'danger')),
  note_pt text not null check (char_length(note_pt) between 3 and 280),
  note_en text check (note_en is null or char_length(note_en) <= 280),
  note_fr text check (note_fr is null or char_length(note_fr) <= 280),
  note_es text check (note_es is null or char_length(note_es) <= 280),
  justification text check (justification is null or char_length(justification) <= 500),
  author_label text not null check (char_length(author_label) between 2 and 80),
  created_by uuid references auth.users(id) on delete set null,
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at),
  check (expires_at <= starts_at + interval '48 hours'),
  check ((mode = 'surf' and surf_rating is not null) or (mode = 'banho' and bath_state is not null)),
  check (lower(note_pt) not like '%seguro para banho%'),
  check (note_en is null or lower(note_en) not like '%safe to swim%')
);

create index if not exists manual_assessments_active_idx
  on public.manual_assessments (beach_id, mode, expires_at desc)
  where revoked_at is null;

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  contact_email text check (contact_email is null or char_length(contact_email) <= 255),
  legal_owner text check (legal_owner is null or char_length(legal_owner) <= 200),
  legal_note_pt text check (legal_note_pt is null or char_length(legal_note_pt) <= 1000),
  legal_note_en text check (legal_note_en is null or char_length(legal_note_en) <= 1000),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.seo_pages (
  page_key text not null check (page_key in ('home', 'safety', 'partners', 'privacy', 'terms', 'beach')),
  lang text not null check (lang in ('pt', 'en', 'fr', 'es')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 3 and 90),
  description text not null check (char_length(description) between 10 and 220),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (page_key, lang)
);

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  category text not null check (char_length(category) between 2 and 80),
  beach_id text check (beach_id is null or char_length(beach_id) between 1 and 80),
  description_pt text check (description_pt is null or char_length(description_pt) <= 400),
  description_en text check (description_en is null or char_length(description_en) <= 400),
  url text check (url is null or char_length(url) <= 500),
  active boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text check (actor_email is null or char_length(actor_email) <= 255),
  action text not null check (char_length(action) between 1 and 80),
  entity text not null check (char_length(entity) between 1 and 80),
  entity_id text check (entity_id is null or char_length(entity_id) <= 120),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (created_at desc, id);

-- RLS: no anon access. Authenticated non-admins get nothing. Admins may read
-- directly; all writes go through server functions that re-check the role and
-- write the audit log with the service role (never exposed to the browser).
do $$
declare
  t text;
begin
  foreach t in array array['beach_content','manual_assessments','site_settings','seo_pages','partners','admin_audit_log']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('drop policy if exists "Admins can read %s" on public.%I', t, t);
    execute format(
      'create policy "Admins can read %s" on public.%I for select to authenticated using ((select public.has_role((select auth.uid()), ''admin'')))',
      t, t
    );
  end loop;
end $$;

-- Feedback status updates also go through the admin server function.
revoke insert, update, delete on public.beach_feedback from public, anon, authenticated;
