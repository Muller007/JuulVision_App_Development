-- Application entry grants. This is not a replacement for tenant/project-level RLS.
-- No public signup or user-controlled metadata can grant application access.
begin;
create table public.juulvision_app_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  surface text not null check (surface in ('main', 'executive')),
  role text not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, surface),
  constraint juulvision_surface_role check (
    (surface = 'main' and role in ('project_manager','consultant','contractor','administrator'))
    or (surface = 'executive' and role = 'executive')
  )
);
alter table public.juulvision_app_access enable row level security;
revoke all privileges on table public.juulvision_app_access from public, anon, authenticated;
grant select on table public.juulvision_app_access to authenticated;
create policy "Read own app grants" on public.juulvision_app_access
  for select to authenticated using ((select auth.uid()) = user_id);
-- Intentionally no insert, update, or delete grants/policies for browser users.
commit;
