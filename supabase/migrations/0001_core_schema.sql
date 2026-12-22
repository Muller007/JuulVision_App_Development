-- JuulVision core schema starter.
-- Review with the project owner before applying to any shared/production database.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','member')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  project_code text,
  description text,
  status text not null default 'planning'
    check (status in ('planning','active','on_hold','completed','archived')),
  start_date date,
  target_date date,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('project_admin','consultant','client','reviewer','viewer')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('todo','in_progress','blocked','in_review','done','cancelled')),
  priority text not null default 'normal'
    check (priority in ('low','normal','high','urgent')),
  assigned_to uuid references auth.users(id),
  due_date date,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  document_type text,
  storage_bucket text not null default 'project-documents',
  storage_path text not null,
  version_label text not null default '1',
  status text not null default 'uploaded'
    check (status in ('uploaded','in_review','revision_required','approved','rejected','archived')),
  uploaded_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_org on public.projects(organization_id);
create index if not exists idx_project_members_user on public.project_members(user_id);
create index if not exists idx_tasks_project_due on public.tasks(project_id, due_date);
create index if not exists idx_documents_project on public.documents(project_id);
create index if not exists idx_audit_project_created on public.audit_events(project_id, created_at desc);

-- Security helper functions. SECURITY DEFINER functions pin the search_path.
create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_project_member(target_project uuid)
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.project_members pm
    where pm.project_id = target_project and pm.user_id = auth.uid()
  );
$$;

create or replace function public.is_project_admin(target_project uuid)
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.project_members pm
    where pm.project_id = target_project
      and pm.user_id = auth.uid()
      and pm.role = 'project_admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.documents enable row level security;
alter table public.audit_events enable row level security;

create policy "profiles_select_authenticated" on public.profiles
for select to authenticated using (id = auth.uid());

create policy "profiles_insert_self" on public.profiles
for insert to authenticated with check (id = auth.uid());

create policy "profiles_update_self" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "org_members_read_own_orgs" on public.organization_members
for select to authenticated using (user_id = auth.uid() or public.is_org_member(organization_id));

create policy "org_read_members" on public.organizations
for select to authenticated using (public.is_org_member(id));

create policy "org_owner_create" on public.organizations
for insert to authenticated with check (created_by = auth.uid());

create policy "projects_read_member_org" on public.projects
for select to authenticated using (public.is_org_member(organization_id));

create policy "projects_create_org_member" on public.projects
for insert to authenticated with check (public.is_org_member(organization_id) and created_by = auth.uid());

create policy "projects_update_org_member" on public.projects
for update to authenticated using (public.is_org_member(organization_id))
with check (public.is_org_member(organization_id));

create policy "project_members_read_project" on public.project_members
for select to authenticated using (public.is_project_member(project_id));

create policy "project_members_manage_admin" on public.project_members
for all to authenticated using (public.is_project_admin(project_id))
with check (public.is_project_admin(project_id));

create policy "tasks_read_project" on public.tasks
for select to authenticated using (public.is_project_member(project_id));

create policy "tasks_insert_project" on public.tasks
for insert to authenticated with check (public.is_project_member(project_id) and created_by = auth.uid());

create policy "tasks_update_project" on public.tasks
for update to authenticated using (public.is_project_member(project_id))
with check (public.is_project_member(project_id));

create policy "documents_read_project" on public.documents
for select to authenticated using (public.is_project_member(project_id));

create policy "documents_insert_project" on public.documents
for insert to authenticated with check (public.is_project_member(project_id) and uploaded_by = auth.uid());

create policy "documents_update_project_admin" on public.documents
for update to authenticated using (public.is_project_admin(project_id))
with check (public.is_project_admin(project_id));

create policy "audit_read_org_member" on public.audit_events
for select to authenticated using (public.is_org_member(organization_id));

-- Intentionally no UPDATE or DELETE policy for audit_events.
-- Write audit events from trusted server-side code or controlled database triggers.
