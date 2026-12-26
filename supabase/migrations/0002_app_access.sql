-- App-surface permission grants. Review against the actual JuulVision database before applying.
-- This does not replace organisation / project-level RLS for business records.
begin;
create table public.juulvision_app_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  surface text not null check (surface in ('main', 'executive')),
  granted_at timestamptz not null default now(),
  primary key (user_id, surface)
);
alter table public.juulvision_app_access enable row level security;
revoke all on table public.juulvision_app_access from public, anon, authenticated;
grant select on table public.juulvision_app_access to authenticated;
grant select, insert, delete on table public.juulvision_app_access to service_role;
create policy app_access_read_own on public.juulvision_app_access
  for select to authenticated
  using (user_id = (select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false);
comment on table public.juulvision_app_access is 'Trusted administrator-managed app entry grants. Missing rows deny entry. No self-grant or self-revocation.';
commit;
