-- The database's default privileges grant ALL on new public tables to anon and
-- authenticated. Remove them here so only the grants the owner asked for remain:
-- service_role = all, authenticated = select (admin-only through RLS), anon = none.
revoke all on public.beach_feedback from anon;
revoke all on public.beach_feedback from authenticated;
grant select on public.beach_feedback to authenticated;