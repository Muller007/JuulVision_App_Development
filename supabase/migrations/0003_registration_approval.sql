-- JuulVision registration approval. Apply only after inspecting the live app-access table.
-- Existing installations have a required, surface-constrained role column. Make fresh
-- installations of 0002 compatible while preserving all existing grants/roles.
begin;
alter table public.juulvision_app_access add column if not exists role text;
update public.juulvision_app_access set role = case when surface = 'executive' then 'executive' else 'consultant' end where role is null;
alter table public.juulvision_app_access alter column role set not null;
do $$ begin
  if not exists(select 1 from pg_constraint where conrelid='public.juulvision_app_access'::regclass and conname='juulvision_surface_role') then
    alter table public.juulvision_app_access add constraint juulvision_surface_role check (
      (surface='main' and role in ('consultant','contractor','project_manager','administrator')) or
      (surface='executive' and role='executive'));
  end if;
end $$;

create table public.juulvision_registration_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.juulvision_registration_admins enable row level security;
revoke all on public.juulvision_registration_admins from public, anon, authenticated;
grant select on public.juulvision_registration_admins to authenticated;
create policy registration_admin_self on public.juulvision_registration_admins for select to authenticated
  using (user_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);

create table public.juulvision_registration_requests (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null check (length(email) between 3 and 254),
  full_name text not null check (length(trim(full_name)) between 2 and 120),
  company text not null check (length(trim(company)) between 2 and 120),
  job_title text not null check (length(trim(job_title)) between 2 and 120),
  requested_role text not null check (requested_role in ('consultant','contractor','project_manager')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  -- Retain the trusted actor UUID as an audit identifier even if their account is removed.
  decided_by uuid,
  approved_role text check (approved_role in ('consultant','contractor','project_manager')),
  constraint decision_consistent check (
    (status='pending' and decided_at is null and decided_by is null and approved_role is null)
    or (status='rejected' and decided_at is not null and decided_by is not null and approved_role is null)
    or (status='approved' and decided_at is not null and decided_by is not null and approved_role is not null))
);
create index juulvision_registration_status_created on public.juulvision_registration_requests(status,created_at);
alter table public.juulvision_registration_requests enable row level security;
revoke all on public.juulvision_registration_requests from public, anon, authenticated;
grant select on public.juulvision_registration_requests to authenticated;
grant insert (user_id,email,full_name,company,job_title,requested_role) on public.juulvision_registration_requests to authenticated;
create policy registration_read on public.juulvision_registration_requests for select to authenticated using (
  coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false and (
    user_id=(select auth.uid()) or (
      exists(select 1 from public.juulvision_registration_admins a where a.user_id=(select auth.uid()))
      and exists(select 1 from public.juulvision_app_access g where g.user_id=(select auth.uid()) and g.surface='main')
    )
  )
);
create policy registration_submit on public.juulvision_registration_requests for insert to authenticated with check (
  user_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false
  and lower(email)=lower(auth.jwt()->>'email')
  and status='pending' and decided_at is null and decided_by is null and approved_role is null
  and not exists(select 1 from public.juulvision_app_access g where g.user_id=(select auth.uid()) and g.surface='main')
);

-- Only the atomic, narrowly scoped decision routine has the authority to insert
-- a Main grant. No client can write the grants table or modify decisions directly.
create schema if not exists juulvision_private;
revoke all on schema juulvision_private from public, anon, authenticated;
grant usage on schema juulvision_private to authenticated;
create function juulvision_private.decide_registration(target_user uuid, decision text, assigned_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  applicant public.juulvision_registration_requests%rowtype;
begin
  if actor is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
     or not exists (select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false))
     or not exists (select 1 from public.juulvision_registration_admins a where a.user_id=actor)
     or not exists (select 1 from public.juulvision_app_access g where g.user_id=actor and g.surface='main') then
    raise exception 'Not authorised' using errcode='42501';
  end if;
  if actor=target_user then raise exception 'Cannot decide own registration' using errcode='42501'; end if;
  if decision is null or decision not in ('approved','rejected') then raise exception 'Invalid decision' using errcode='22023'; end if;
  if decision='approved' and (assigned_role is null or assigned_role not in ('consultant','contractor','project_manager')) then
    raise exception 'Invalid role' using errcode='22023';
  end if;
  select * into applicant from public.juulvision_registration_requests where user_id=target_user for update;
  if not found or applicant.status<>'pending' then raise exception 'Request is no longer pending' using errcode='22023'; end if;
  if decision='approved' then
    if not exists(select 1 from auth.users u where u.id=target_user and u.email_confirmed_at is not null
       and lower(u.email)=lower(applicant.email) and not coalesce(u.is_anonymous,false)) then
      raise exception 'Applicant email is no longer verified' using errcode='22023';
    end if;
    -- Existing grants, including manual grants, must not be modified or silently upgraded.
    insert into public.juulvision_app_access(user_id,surface,role) values(target_user,'main',assigned_role);
  end if;
  update public.juulvision_registration_requests set status=decision, decided_by=actor, decided_at=now(),
    approved_role=case when decision='approved' then assigned_role else null end where user_id=target_user;
  return decision;
end $$;
revoke all on function juulvision_private.decide_registration(uuid,text,text) from public, anon, authenticated;
grant execute on function juulvision_private.decide_registration(uuid,text,text) to authenticated;
-- Exposed wrapper runs with the calling role; only the non-exposed implementation
-- is privileged, and it checks the actor, grant, target and allowed roles itself.
create function public.juulvision_decide_registration(target_user uuid, decision text, assigned_role text)
returns text language sql security invoker set search_path = '' as $$
  select juulvision_private.decide_registration(target_user,decision,assigned_role)
$$;
revoke all on function public.juulvision_decide_registration(uuid,text,text) from public, anon, authenticated;
grant execute on function public.juulvision_decide_registration(uuid,text,text) to authenticated;
commit;
