-- Operator-only baseline reconciliation. Review the inventory and obtain approval
-- before running against JuulVision Production. This narrowly handles the
-- observed manually created policy, never arbitrary policy drift.
begin;
set local lock_timeout='5s';
do $$
declare old_name text := 'Read own app grants'; new_name text := 'app_access_read_own';
begin
 if exists(select 1 from pg_policy p where p.polrelid='public.juulvision_app_access'::regclass and p.polname=old_name)
    and not exists(select 1 from pg_policy p where p.polrelid='public.juulvision_app_access'::regclass and p.polname=new_name) then
  -- Confirm the exact observed policy is a permissive authenticated SELECT.
  if not exists(select 1 from pg_policies where schemaname='public'
   and tablename='juulvision_app_access' and policyname=old_name and cmd='SELECT'
   and permissive='PERMISSIVE' and roles=array['authenticated']::name[]
   and qual='(( SELECT auth.uid() AS uid) = user_id)' and with_check is null) then
   raise exception 'Unexpected legacy app-access policy; stop and inspect manually';
  end if;
  alter policy "Read own app grants" on public.juulvision_app_access
   using (user_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);
  alter policy "Read own app grants" on public.juulvision_app_access rename to app_access_read_own;
 elsif not exists(select 1 from pg_policy p where p.polrelid='public.juulvision_app_access'::regclass and p.polname=old_name)
    and exists(select 1 from pg_policy p where p.polrelid='public.juulvision_app_access'::regclass and p.polname=new_name) then
  -- Already named correctly; still compare the complete inventory before repair.
  null;
 else
  raise exception 'Unexpected app-access policy state; no change applied';
 end if;
end $$;
commit;
