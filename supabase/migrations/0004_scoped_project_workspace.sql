-- Production project workspace. This is the hardened successor to the uninstalled
-- 0001_core_schema starter. Do not run 0001 in a production project with this schema.
begin;
create table public.juulvision_organizations (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 2 and 160),
 created_at timestamptz not null default now()
);
create table public.juulvision_executive_organizations (
 organization_id uuid not null references public.juulvision_organizations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now(), primary key(organization_id,user_id)
);
create table public.juulvision_projects (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.juulvision_organizations(id) on delete restrict,
 name text not null check(length(trim(name)) between 2 and 160), project_code text not null,
 status text not null default 'planning' check(status in ('planning','active','on_hold','completed','archived')),
 target_date date, created_at timestamptz not null default now(),
 unique(organization_id,project_code)
);
create table public.juulvision_project_members (
 project_id uuid not null references public.juulvision_projects(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check(role in ('project_manager','consultant','contractor','viewer')),
 granted_at timestamptz not null default now(), primary key(project_id,user_id)
);
create table public.juulvision_project_tasks (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.juulvision_projects(id) on delete restrict,
 title text not null check(length(trim(title)) between 2 and 200),
 status text not null default 'todo' check(status in ('todo','in_progress','blocked','done')),
 assigned_to uuid references auth.users(id) on delete restrict,
 created_by uuid not null references auth.users(id) on delete restrict,
 due_date date, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(project_id,assigned_to) references public.juulvision_project_members(project_id,user_id) on delete set null (assigned_to)
);
create table public.juulvision_project_activity (
 id bigint generated always as identity primary key,
 project_id uuid not null references public.juulvision_projects(id) on delete restrict,
 actor_id uuid not null references auth.users(id) on delete restrict,
 event_type text not null check(event_type in ('task_created','task_status_changed')),
 entity_id uuid not null, summary text not null, created_at timestamptz not null default now()
);
create index jv_projects_org on public.juulvision_projects(organization_id);
create index jv_members_user on public.juulvision_project_members(user_id,project_id);
create index jv_exec_org_user on public.juulvision_executive_organizations(user_id,organization_id);
create index jv_tasks_project on public.juulvision_project_tasks(project_id);
create index jv_activity_project_date on public.juulvision_project_activity(project_id,created_at desc);
alter table public.juulvision_organizations enable row level security;
alter table public.juulvision_executive_organizations enable row level security;
alter table public.juulvision_projects enable row level security;
alter table public.juulvision_project_members enable row level security;
alter table public.juulvision_project_tasks enable row level security;
alter table public.juulvision_project_activity enable row level security;
revoke all on public.juulvision_organizations,public.juulvision_executive_organizations,public.juulvision_projects,public.juulvision_project_members,public.juulvision_project_tasks,public.juulvision_project_activity from public,anon,authenticated;
grant select on public.juulvision_organizations,public.juulvision_executive_organizations,public.juulvision_projects,public.juulvision_project_members,public.juulvision_project_tasks,public.juulvision_project_activity to authenticated;
-- Only task title/project/creator/date can be supplied by users. Clients cannot set actor or project on an existing task.
grant insert(project_id,title,created_by,due_date,assigned_to) on public.juulvision_project_tasks to authenticated;
grant update(status) on public.juulvision_project_tasks to authenticated;
-- Helpers use a private non-exposed schema. They only return permission for auth.uid(),
-- validate a confirmed auth identity, current surface grant and trusted membership.
create function juulvision_private.project_access(pid uuid, mode text)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=(select auth.uid()) and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false))
 and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
 and (
   (mode in ('read','work','manage') and exists(
     select 1 from public.juulvision_app_access a join public.juulvision_project_members m on m.user_id=a.user_id
     where a.user_id=(select auth.uid()) and a.surface='main' and m.project_id=pid
       and (mode='read' or (mode='work' and m.role in ('project_manager','consultant','contractor')) or (mode='manage' and m.role='project_manager' and a.role in ('project_manager','administrator')))
   ))
   or (mode='read' and (auth.jwt()->>'aal')='aal2' and exists(
     select 1 from public.juulvision_app_access a join public.juulvision_executive_organizations eo on eo.user_id=a.user_id
     join public.juulvision_projects p on p.organization_id=eo.organization_id
     where a.user_id=(select auth.uid()) and a.surface='executive' and p.id=pid
   ))
 );
$$;
revoke all on function juulvision_private.project_access(uuid,text) from public,anon,authenticated;
grant execute on function juulvision_private.project_access(uuid,text) to authenticated;
create policy jv_exec_org_self on public.juulvision_executive_organizations for select to authenticated
 using(user_id=(select auth.uid()) and (auth.jwt()->>'aal')='aal2' and exists(select 1 from public.juulvision_app_access a where a.user_id=(select auth.uid()) and a.surface='executive'));
create policy jv_organization_read on public.juulvision_organizations for select to authenticated using(
 exists(select 1 from public.juulvision_projects p where p.organization_id=juulvision_organizations.id and juulvision_private.project_access(p.id,'read'))
 or exists(select 1 from public.juulvision_executive_organizations eo where eo.organization_id=juulvision_organizations.id and eo.user_id=(select auth.uid()))
);
create policy jv_projects_read on public.juulvision_projects for select to authenticated using(juulvision_private.project_access(id,'read'));
create policy jv_members_read on public.juulvision_project_members for select to authenticated using(juulvision_private.project_access(project_id,'read'));
create policy jv_tasks_read on public.juulvision_project_tasks for select to authenticated using(juulvision_private.project_access(project_id,'read'));
create policy jv_tasks_create on public.juulvision_project_tasks for insert to authenticated with check(
 created_by=(select auth.uid()) and juulvision_private.project_access(project_id,'manage')
);
create policy jv_tasks_update on public.juulvision_project_tasks for update to authenticated using(
 juulvision_private.project_access(project_id,'manage') or (assigned_to=(select auth.uid()) and juulvision_private.project_access(project_id,'work'))
) with check(
 juulvision_private.project_access(project_id,'manage') or (assigned_to=(select auth.uid()) and juulvision_private.project_access(project_id,'work'))
);
create policy jv_activity_read on public.juulvision_project_activity for select to authenticated using(juulvision_private.project_access(project_id,'read'));
-- Database-generated activity is immutable for client roles, and shares the task transaction.
create function juulvision_private.capture_project_task_activity()
returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
 if actor is null then return new; end if; -- privileged maintenance is not an authenticated app action
 if tg_op='INSERT' then
  insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
   values(new.project_id,actor,'task_created',new.id,'Task created: '||new.title);
 elsif new.status is distinct from old.status then
  new.updated_at=now();
  insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
   values(new.project_id,actor,'task_status_changed',new.id,'Task status changed: '||new.title||' → '||new.status);
 end if;
 return new;
end $$;
revoke all on function juulvision_private.capture_project_task_activity() from public,anon,authenticated;
create trigger jv_task_activity before insert or update on public.juulvision_project_tasks for each row execute function juulvision_private.capture_project_task_activity();
commit;
