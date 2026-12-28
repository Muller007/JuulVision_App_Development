-- Additive production project-management release. Requires the reviewed 0002--0004
-- baseline. Never run against the obsolete 0001 starter. No fixtures or grants to
-- real users are inserted. Keep this transaction intact.
begin;
set local lock_timeout = '5s';
-- Fail closed if the specifically observed manual app-access policy is still
-- present. The separately reviewed reconciliation and tracked baseline must
-- precede this release; this is a guard, not a complete schema comparison.
do $$
begin
 if exists(select 1 from pg_policy where polrelid='public.juulvision_app_access'::regclass and polname='Read own app grants')
  or not exists(select 1 from pg_policy where polrelid='public.juulvision_app_access'::regclass and polname='app_access_read_own') then
  raise exception 'JuulVision baseline policy drift: reconcile and verify before 0005';
 end if;
end $$;


-- Explicit organization-level authority to provision projects. Assignment is a
-- trusted administrator operation; app administrators do not inherit company access.
create table public.juulvision_organization_project_admins (
 organization_id uuid not null references public.juulvision_organizations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now(),
 primary key (organization_id,user_id)
);
create index jv_project_admin_user on public.juulvision_organization_project_admins(user_id,organization_id);
alter table public.juulvision_organization_project_admins enable row level security;
revoke all on public.juulvision_organization_project_admins from public,anon,authenticated;
grant select on public.juulvision_organization_project_admins to authenticated;
create function juulvision_private.can_create_project(org_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select not coalesce((auth.jwt()->>'is_anonymous')::boolean,false)
  and exists(select 1 from auth.users u where u.id=(select auth.uid())
    and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false))
  and exists(select 1 from public.juulvision_app_access a
    join public.juulvision_organization_project_admins g on g.user_id=a.user_id
    where a.user_id=(select auth.uid()) and a.surface='main' and a.role='administrator'
    and g.organization_id=org_id);
$$;
revoke all on function juulvision_private.can_create_project(uuid) from public,anon,authenticated;
grant execute on function juulvision_private.can_create_project(uuid) to authenticated;
create policy jv_org_project_admin_self on public.juulvision_organization_project_admins
 for select to authenticated using(user_id=(select auth.uid()) and juulvision_private.can_create_project(organization_id));
create policy jv_org_project_admin_read on public.juulvision_organizations
 for select to authenticated using(juulvision_private.can_create_project(id));

-- Only the narrow, validated private routine can create a project AND its initial
-- trusted manager assignment atomically. The public Data API wrapper is invoker.
create function juulvision_private.create_project(org_id uuid, project_name text, code text, deadline date)
returns uuid language plpgsql security definer set search_path='' as $$
declare pid uuid;
begin
 if not juulvision_private.can_create_project(org_id) then
  raise exception 'Project creation not authorized' using errcode='42501';
 end if;
 if project_name is null or length(trim(project_name)) not between 2 and 160
    or code is null or trim(code) !~ '^[A-Za-z0-9][A-Za-z0-9_-]{1,39}$' then
  raise exception 'Invalid project name or code' using errcode='22023';
 end if;
 insert into public.juulvision_projects(organization_id,name,project_code,target_date)
 values(org_id,trim(project_name),upper(trim(code)),deadline) returning id into pid;
 insert into public.juulvision_project_members(project_id,user_id,role)
 values(pid,auth.uid(),'project_manager');
 return pid;
end $$;
revoke all on function juulvision_private.create_project(uuid,text,text,date) from public,anon,authenticated;
grant execute on function juulvision_private.create_project(uuid,text,text,date) to authenticated;
create function public.juulvision_create_project(org_id uuid, project_name text, code text, deadline date)
returns uuid language sql security invoker set search_path='' as $$
 select juulvision_private.create_project(org_id,project_name,code,deadline);
$$;
revoke all on function public.juulvision_create_project(uuid,text,text,date) from public,anon,authenticated;
grant execute on function public.juulvision_create_project(uuid,text,text,date) to authenticated;
grant update(name,status,target_date) on public.juulvision_projects to authenticated;
create policy jv_projects_manage on public.juulvision_projects for update to authenticated
 using(juulvision_private.project_access(id,'manage')) with check(juulvision_private.project_access(id,'manage'));

create table public.juulvision_project_stages (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.juulvision_projects(id) on delete restrict,
 name text not null check(length(trim(name)) between 2 and 160),
 position integer not null check(position between 1 and 1000),
 status text not null default 'planned' check(status in ('planned','in_progress','completed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(project_id,id), unique(project_id,position)
);
create table public.juulvision_project_milestones (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.juulvision_projects(id) on delete restrict,
 stage_id uuid,
 title text not null check(length(trim(title)) between 2 and 200),
 due_date date not null,
 status text not null default 'planned' check(status in ('planned','in_progress','completed')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 foreign key(project_id,stage_id) references public.juulvision_project_stages(project_id,id) on delete restrict
);
create table public.juulvision_project_risks (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.juulvision_projects(id) on delete restrict,
 title text not null check(length(trim(title)) between 2 and 200),
 kind text not null default 'risk' check(kind in ('risk','issue')),
 severity text not null default 'medium' check(severity in ('low','medium','high','critical')),
 status text not null default 'open' check(status in ('open','mitigating','resolved')),
 mitigation text not null default '' check(length(mitigation)<=2000),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index jv_milestones_project_due on public.juulvision_project_milestones(project_id,due_date);
create index jv_milestones_stage on public.juulvision_project_milestones(project_id,stage_id);
create index jv_risks_project_status on public.juulvision_project_risks(project_id,status);
-- Cover the previously reported foreign-key lookup gaps. Keep existing indexes:
-- zero use on empty tables does not establish that an index is unnecessary.
create index jv_tasks_assignee_project on public.juulvision_project_tasks(assigned_to,project_id);
create index jv_tasks_creator on public.juulvision_project_tasks(created_by);
create index jv_activity_actor on public.juulvision_project_activity(actor_id);

alter table public.juulvision_project_stages enable row level security;
alter table public.juulvision_project_milestones enable row level security;
alter table public.juulvision_project_risks enable row level security;
revoke all on public.juulvision_project_stages,public.juulvision_project_milestones,public.juulvision_project_risks from public,anon,authenticated;
grant select on public.juulvision_project_stages,public.juulvision_project_milestones,public.juulvision_project_risks to authenticated;
grant insert(project_id,name,position),update(name,position,status) on public.juulvision_project_stages to authenticated;
grant insert(project_id,stage_id,title,due_date),update(stage_id,title,due_date,status) on public.juulvision_project_milestones to authenticated;
grant insert(project_id,title,kind,severity,mitigation),update(title,kind,severity,status,mitigation) on public.juulvision_project_risks to authenticated;
do $$
declare t text;
begin
 foreach t in array array['juulvision_project_stages','juulvision_project_milestones','juulvision_project_risks'] loop
  execute format('create policy jv_read on public.%I for select to authenticated using (juulvision_private.project_access(project_id,''read''))',t);
  execute format('create policy jv_insert on public.%I for insert to authenticated with check (juulvision_private.project_access(project_id,''manage''))',t);
  execute format('create policy jv_update on public.%I for update to authenticated using (juulvision_private.project_access(project_id,''manage'')) with check (juulvision_private.project_access(project_id,''manage''))',t);
 end loop;
end $$;

-- Do not extend authenticated UPDATE grants on task assignment or deadlines:
-- otherwise the existing assigned-worker status policy would let workers reassign tasks.
create function juulvision_private.update_task_details(task_id uuid, assignee uuid, deadline date)
returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 update public.juulvision_project_tasks t set assigned_to=assignee,due_date=deadline
 where t.id=task_id and juulvision_private.project_access(t.project_id,'manage')
 returning t.id into result;
 if result is null then raise exception 'Task management not authorized' using errcode='42501'; end if;
 return result;
end $$;
revoke all on function juulvision_private.update_task_details(uuid,uuid,date) from public,anon,authenticated;
grant execute on function juulvision_private.update_task_details(uuid,uuid,date) to authenticated;
create function public.juulvision_update_task_details(task_id uuid, assignee uuid, deadline date)
returns uuid language sql security invoker set search_path='' as $$
 select juulvision_private.update_task_details(task_id,assignee,deadline);
$$;
revoke all on function public.juulvision_update_task_details(uuid,uuid,date) from public,anon,authenticated;
grant execute on function public.juulvision_update_task_details(uuid,uuid,date) to authenticated;

-- Keep the existing audit history, expanding only the event vocabulary.
alter table public.juulvision_project_activity drop constraint juulvision_project_activity_event_type_check;
alter table public.juulvision_project_activity add constraint juulvision_project_activity_event_type_check
 check(event_type in ('task_created','task_status_changed','task_details_changed','project_created','project_updated',
 'stage_created','stage_updated','milestone_created','milestone_updated','risk_created','risk_updated'));

create or replace function juulvision_private.capture_project_task_activity()
returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
 if tg_op='UPDATE' and (new.status,new.due_date,new.assigned_to) is distinct from (old.status,old.due_date,old.assigned_to) then
  new.updated_at=now();
 end if;
 if actor is null then return new; end if;
 if tg_op='INSERT' then
  insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
   values(new.project_id,actor,'task_created',new.id,'Task created: '||new.title);
 else
  if new.status is distinct from old.status then
   insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
    values(new.project_id,actor,'task_status_changed',new.id,'Task status changed: '||new.title||' → '||new.status);
  end if;
  if (new.assigned_to,new.due_date) is distinct from (old.assigned_to,old.due_date) then
   insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
    values(new.project_id,actor,'task_details_changed',new.id,'Task assignment or deadline changed: '||new.title);
  end if;
 end if;
 return new;
end $$;
revoke all on function juulvision_private.capture_project_task_activity() from public,anon,authenticated;

create function juulvision_private.touch_project_record()
returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end $$;
revoke all on function juulvision_private.touch_project_record() from public,anon,authenticated;
create trigger jv_touch_stage before update on public.juulvision_project_stages for each row
 when(old.* is distinct from new.*) execute function juulvision_private.touch_project_record();
create trigger jv_touch_milestone before update on public.juulvision_project_milestones for each row
 when(old.* is distinct from new.*) execute function juulvision_private.touch_project_record();
create trigger jv_touch_risk before update on public.juulvision_project_risks for each row
 when(old.* is distinct from new.*) execute function juulvision_private.touch_project_record();

create function juulvision_private.capture_management_activity()
returns trigger language plpgsql security definer set search_path='' as $$
declare actor uuid := auth.uid(); pid uuid; kind text; label text;
begin
 if actor is null then return new; end if;
 if tg_op='UPDATE' and to_jsonb(new)-'updated_at' = to_jsonb(old)-'updated_at' then return new; end if;
 case tg_table_name
  when 'juulvision_projects' then pid:=new.id; kind:='project'; label:=new.name;
  when 'juulvision_project_stages' then pid:=new.project_id; kind:='stage'; label:=new.name;
  when 'juulvision_project_milestones' then pid:=new.project_id; kind:='milestone'; label:=new.title;
  when 'juulvision_project_risks' then pid:=new.project_id; kind:='risk'; label:=new.title;
  else raise exception 'Unsupported activity source';
 end case;
 insert into public.juulvision_project_activity(project_id,actor_id,event_type,entity_id,summary)
 values(pid,actor,kind||case when tg_op='INSERT' then '_created' else '_updated' end,new.id,
  initcap(kind)||case when tg_op='INSERT' then ' created: ' else ' updated: ' end||label);
 return new;
end $$;
revoke all on function juulvision_private.capture_management_activity() from public,anon,authenticated;
create trigger jv_project_activity after insert or update on public.juulvision_projects for each row execute function juulvision_private.capture_management_activity();
create trigger jv_stage_activity after insert or update on public.juulvision_project_stages for each row execute function juulvision_private.capture_management_activity();
create trigger jv_milestone_activity after insert or update on public.juulvision_project_milestones for each row execute function juulvision_private.capture_management_activity();
create trigger jv_risk_activity after insert or update on public.juulvision_project_risks for each row execute function juulvision_private.capture_management_activity();

-- RLS is evaluated as the querying user, not the view owner. These exact counts
-- avoid deriving portfolio metrics from a paginated task list. Completion is the
-- unweighted share of tasks done, not an estimate of construction completion.
create view public.juulvision_project_progress with (security_invoker=true) as
 select p.id as project_id,
 t.task_count,t.tasks_done,t.tasks_overdue,
 case when t.task_count=0 then null else round(100.0*t.tasks_done/t.task_count)::integer end as task_completion_percent,
 m.milestone_count,m.milestones_done,m.milestones_overdue,
 r.open_high_risks
 from public.juulvision_projects p
 cross join lateral (
  select count(*)::integer task_count,count(*) filter(where status='done')::integer tasks_done,
   count(*) filter(where status<>'done' and due_date<current_date)::integer tasks_overdue
  from public.juulvision_project_tasks where project_id=p.id
 ) t
 cross join lateral (
  select count(*)::integer milestone_count,count(*) filter(where status='completed')::integer milestones_done,
   count(*) filter(where status<>'completed' and due_date<current_date)::integer milestones_overdue
  from public.juulvision_project_milestones where project_id=p.id
 ) m
 cross join lateral (
  select count(*) filter(where status<>'resolved' and severity in ('high','critical'))::integer open_high_risks
  from public.juulvision_project_risks where project_id=p.id
 ) r;
revoke all on public.juulvision_project_progress from public,anon,authenticated;
grant select on public.juulvision_project_progress to authenticated;
commit;
