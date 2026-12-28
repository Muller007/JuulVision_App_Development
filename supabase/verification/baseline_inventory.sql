-- READ ONLY: compare a live project with a disposable database replay of 0002–0004.
-- Returns object-level catalog definitions, never application rows or Auth identities.
-- The query is also useful after 0005. Differences require human review: e.g. platform
-- default grants, owners, policy names and PostgreSQL version can differ.
with tables as (
 select c.oid,c.relname,c.relrowsecurity,c.relforcerowsecurity
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind in ('r','p') and c.relname like 'juulvision\_%' escape '\'
), tuples as (
 select 'table' as kind,t.relname::text as object_name,
  jsonb_build_object('rls',t.relrowsecurity,'force_rls',t.relforcerowsecurity) as definition from tables t
 union all
 select 'column',t.relname||'.'||a.attname,
  jsonb_build_object('type',format_type(a.atttypid,a.atttypmod),'not_null',a.attnotnull,'default',pg_get_expr(d.adbin,d.adrelid),'identity',a.attidentity,
   'anon_select',has_column_privilege('anon',t.oid,a.attname,'SELECT'),'anon_insert',has_column_privilege('anon',t.oid,a.attname,'INSERT'),'anon_update',has_column_privilege('anon',t.oid,a.attname,'UPDATE'),
   'authenticated_select',has_column_privilege('authenticated',t.oid,a.attname,'SELECT'),'authenticated_insert',has_column_privilege('authenticated',t.oid,a.attname,'INSERT'),'authenticated_update',has_column_privilege('authenticated',t.oid,a.attname,'UPDATE'))
 from tables t join pg_attribute a on a.attrelid=t.oid and a.attnum>0 and not a.attisdropped
 left join pg_attrdef d on d.adrelid=t.oid and d.adnum=a.attnum
 union all
 select 'constraint',t.relname||'.'||c.conname,to_jsonb(pg_get_constraintdef(c.oid))
 from tables t join pg_constraint c on c.conrelid=t.oid
 union all
 select 'index',t.relname||'.'||i.relname,to_jsonb(pg_get_indexdef(x.indexrelid))
 from tables t join pg_index x on x.indrelid=t.oid join pg_class i on i.oid=x.indexrelid
 union all
 select 'policy',t.relname||'.'||p.polname,
  jsonb_build_object('command',p.polcmd,'permissive',p.polpermissive,'roles',(select array_agg(case when r=0 then 'public' else pg_get_userbyid(r) end order by r) from unnest(p.polroles) r),'using',pg_get_expr(p.polqual,p.polrelid),'check',pg_get_expr(p.polwithcheck,p.polrelid))
 from tables t join pg_policy p on p.polrelid=t.oid
 union all
 select 'trigger',t.relname||'.'||g.tgname,to_jsonb(pg_get_triggerdef(g.oid))
 from tables t join pg_trigger g on g.tgrelid=t.oid where not g.tgisinternal
 union all
 select 'function',n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')',
  jsonb_build_object('body',p.prosrc,'security_definer',p.prosecdef,'settings',p.proconfig,'volatility',p.provolatile,'result',pg_get_function_result(p.oid),'owner',pg_get_userbyid(p.proowner),'anon_exec',has_function_privilege('anon',p.oid,'EXECUTE'),'authenticated_exec',has_function_privilege('authenticated',p.oid,'EXECUTE'))
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='juulvision_private' or (n.nspname='public' and p.proname like 'juulvision\_%' escape '\')
 union all
 select 'table grants',t.relname,
  jsonb_build_object('anon_select',has_table_privilege('anon',t.oid,'SELECT'),'anon_delete',has_table_privilege('anon',t.oid,'DELETE'),'anon_truncate',has_table_privilege('anon',t.oid,'TRUNCATE'),'authenticated_select',has_table_privilege('authenticated',t.oid,'SELECT'),'authenticated_delete',has_table_privilege('authenticated',t.oid,'DELETE'),'authenticated_truncate',has_table_privilege('authenticated',t.oid,'TRUNCATE'))
 from tables t
)
select kind,split_part(object_name,'.',1) as scope,count(*) as objects,
 md5(string_agg(object_name||':'||definition::text,E'\n' order by object_name)) as fingerprint
from tuples group by kind,split_part(object_name,'.',1) order by kind,scope;
