import type {AppSurface} from "../index";
import {requireAppAccess} from "../server";
import {redirect} from "next/navigation";
import "./style.css";

type Action=(form:FormData)=>Promise<void>;
type Project={id:string;name:string;project_code:string;status:string;target_date:string|null;organization_id:string};
type Task={id:string;project_id:string;title:string;status:string;due_date:string|null;assigned_to:string|null};
type Event={id:number;project_id:string;event_type:string;summary:string;created_at:string};
type Member={project_id:string;user_id:string;role:string};
type Stage={id:string;project_id:string;name:string;position:number;status:string};
type Milestone={id:string;project_id:string;stage_id:string|null;title:string;due_date:string;status:string};
type Risk={id:string;project_id:string;title:string;kind:string;severity:string;status:string;mitigation:string};
type Progress={project_id:string;task_count:number;tasks_done:number;tasks_overdue:number;task_completion_percent:number|null;milestone_count:number;milestones_done:number;milestones_overdue:number;open_high_risks:number};
const projectStatuses=["planning","active","on_hold","completed","archived"];
const taskStatuses=["todo","in_progress","blocked","done"];
const stagesStatuses=["planned","in_progress","completed"];
const riskStatuses=["open","mitigating","resolved"];
const severities=["low","medium","high","critical"];
const kinds=["risk","issue"];
const labels:Record<string,string>={planning:"Planning",active:"Active",on_hold:"On hold",completed:"Completed",archived:"Archived",todo:"To do",in_progress:"In progress",blocked:"Blocked",done:"Done",planned:"Planned",open:"Open",mitigating:"Mitigating",resolved:"Resolved",low:"Low",medium:"Medium",high:"High",critical:"Critical",risk:"Risk",issue:"Issue",project_manager:"Project manager",consultant:"Consultant",contractor:"Contractor",viewer:"Viewer"};
const label=(s:string)=>labels[s]||s;
const date=(value:string|null)=>value?new Date(value).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"—";
const options=(values:string[])=>values.map(s=><option key={s} value={s}>{label(s)}</option>);
const hidden=(operation:string,id?:string)=><><input type="hidden" name="operation" value={operation}/>{id&&<input type="hidden" name="id" value={id}/>}</>;
const memberName=(member:Member,userId:string)=>member.user_id===userId?"You · "+label(member.role):label(member.role)+" · "+member.user_id.slice(0,8);
const memberOptions=(members:Member[],userId:string)=><><option value="">Unassigned</option>{members.map(m=><option key={m.user_id} value={m.user_id}>{memberName(m,userId)}</option>)}</>;
const stageOptions=(stages:Stage[])=><><option value="">No stage</option>{stages.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</>;
const missing=(error:{code?:string}|null|undefined)=>error?.code==="42P01"||error?.code==="PGRST205";

export async function LiveProjects({surface,signOut,createTask,updateTask,manage,reason}:{surface:AppSurface;signOut:()=>Promise<void>;createTask?:Action;updateTask?:Action;manage?:Action;reason?:string}){
 const {client,userId}=await requireAppAccess(surface);
 const executive=surface==="executive";
 const [projectsResult,membersResult,grantResult,executiveOrgResult]=await Promise.all([
  client.from("juulvision_projects").select("id,name,project_code,status,target_date,organization_id").order("name").limit(100),
  client.from("juulvision_project_members").select("project_id,user_id,role").eq("user_id",userId),
  client.from("juulvision_app_access").select("role").eq("surface","main").eq("user_id",userId).maybeSingle(),
  executive?client.from("juulvision_executive_organizations").select("organization_id").eq("user_id",userId):Promise.resolve({data:[],error:null})
 ]);
 // A dual-surface identity's DB rights can be a union; UIs still maintain their respective scope.
 const memberByProject=new Map((membersResult.data||[]).map(m=>[m.project_id,m.role]));
 const executiveOrgs=new Set((executiveOrgResult.data||[]).map(o=>o.organization_id));
 const projects:Project[]=(projectsResult.data||[]).filter(p=>executive?executiveOrgs.has(p.organization_id):memberByProject.has(p.id));
 const ids=projects.map(p=>p.id);
 const eligible=ids.length>0&&!projectsResult.error&&!membersResult.error&&!grantResult.error&&!executiveOrgResult.error;
 const [taskResult,eventResult,projectMemberResult]=eligible?await Promise.all([
  client.from("juulvision_project_tasks").select("id,project_id,title,status,due_date,assigned_to").in("project_id",ids).order("due_date",{ascending:true,nullsFirst:false}).limit(300),
  client.from("juulvision_project_activity").select("id,project_id,event_type,summary,created_at").in("project_id",ids).order("created_at",{ascending:false}).limit(100),
  client.from("juulvision_project_members").select("project_id,user_id,role").in("project_id",ids).limit(1000)
 ]):[{data:[],error:null},{data:[],error:null},{data:[],error:null}];
 // Probe the new relation even when no projects exist. Missing migration is an explicit
 // staged-rollout state, not an authorization error or justification to use fixture data.
 const progressProbe=await client.from("juulvision_project_progress").select("project_id").limit(1);
 const featureReady=!progressProbe.error;
 const featurePending=missing(progressProbe.error);
 const [stageResult,milestoneResult,riskResult,progressResult,adminResult]=featureReady?await Promise.all([
  eligible?client.from("juulvision_project_stages").select("id,project_id,name,position,status").in("project_id",ids).order("position").limit(500):Promise.resolve({data:[],error:null}),
  eligible?client.from("juulvision_project_milestones").select("id,project_id,stage_id,title,due_date,status").in("project_id",ids).order("due_date").limit(500):Promise.resolve({data:[],error:null}),
  eligible?client.from("juulvision_project_risks").select("id,project_id,title,kind,severity,status,mitigation").in("project_id",ids).order("created_at",{ascending:false}).limit(500):Promise.resolve({data:[],error:null}),
  eligible?client.from("juulvision_project_progress").select("*").in("project_id",ids):Promise.resolve({data:[],error:null}),
  executive?Promise.resolve({data:[],error:null}):client.from("juulvision_organization_project_admins").select("organization_id").eq("user_id",userId)
 ]):[{data:[],error:null},{data:[],error:null},{data:[],error:null},{data:[],error:null},{data:[],error:null}];
 const createOrgIds=(adminResult.data||[]).map(o=>o.organization_id);
 const orgResult=!executive&&createOrgIds.length?await client.from("juulvision_organizations").select("id,name").in("id",createOrgIds).order("name"):{data:[],error:null};
 const tasks:Task[]=taskResult.data||[],events:Event[]=eventResult.data||[],members:Member[]=projectMemberResult.data||[];
 const stages:Stage[]=stageResult.data||[],milestones:Milestone[]=milestoneResult.data||[],risks:Risk[]=riskResult.data||[],progress:Progress[]=progressResult.data||[];
 const progressMap=new Map(progress.map(p=>[p.project_id,p]));
 const error=Boolean(projectsResult.error||membersResult.error||grantResult.error||executiveOrgResult.error||taskResult.error||eventResult.error||projectMemberResult.error||(!featureReady&&!featurePending)||stageResult.error||milestoneResult.error||riskResult.error||progressResult.error||adminResult.error||orgResult.error);
 const createAllowed=(id:string)=>!executive&&memberByProject.get(id)==="project_manager"&&["project_manager","administrator"].includes(grantResult.data?.role||"");
 const total=(key:"task_count"|"tasks_overdue"|"milestones_overdue"|"open_high_risks")=>progress.reduce((sum,p)=>sum+p[key],0);
 return <main className="jv-live">
  <header><a href="/" className="jv-live-brand"><img src="/icon.svg" alt="" width={42} height={42}/> JuulVision {executive?"Executive":"Main"}</a><nav><a href="/design-preview">Design preview</a><form action={signOut}><button>Sign out</button></form></nav></header>
  <section className="jv-live-content">
   <p className="jv-live-eyebrow">LIVE DATABASE</p>
   <h1>{executive?"Company portfolio":"Project management"}</h1>
   <p>{executive?"Read-only oversight of your authorized company projects.":"Manage your assigned projects and track delivery milestones, tasks and risks."}</p>
   {reason&&<p role={reason==="saved"?"status":"alert"} className="jv-live-message">{reason==="saved"?"Change saved.":"The change could not be saved. Check input and access, then try again."}</p>}
   {error?<p role="alert" className="jv-live-message">Live data could not be loaded. Contact your administrator; no sample data is shown here.</p>:<>
    {featurePending&&<p className="jv-live-message">Project management is staged for database migration. Existing project tasks remain available.</p>}
    <div className="jv-live-stats"><div><span>Loaded projects</span><strong>{projects.length}</strong></div><div><span>{featureReady?"Tasks":"Loaded tasks"}</span><strong>{featureReady?total("task_count"):tasks.length}</strong></div>{featureReady?<><div><span>Overdue tasks / milestones</span><strong>{total("tasks_overdue")} / {total("milestones_overdue")}</strong></div><div><span>Open high/critical risks</span><strong>{total("open_high_risks")}</strong></div></>:<div><span>Open loaded tasks</span><strong>{tasks.filter(t=>t.status!=="done").length}</strong></div>}</div>
    {featureReady&&manage&&!executive&&grantResult.data?.role==="administrator"&&Boolean(orgResult.data?.length)&&<section className="jv-live-card"><details><summary>Create a project</summary><form className="jv-live-form" action={manage}>{hidden("project_create")}<label>Company<select name="organization" required>{orgResult.data?.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label>Project name<input name="name" required minLength={2} maxLength={160}/></label><label>Project code<input name="code" required minLength={2} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9_\-]{1,39}"/></label><label>Target date (optional)<input name="due" type="date"/></label><button>Create project</button></form></details></section>}
    {!projects.length&&<section className="jv-live-card"><h2>No projects available</h2><p>{executive?"Your company has no authorized live projects yet.":"You have not been assigned to a live project yet. Contact your project administrator."}</p></section>}
    {projects.map(project=>{
      const allowed=featureReady&&manage&&createAllowed(project.id);
      const ps=stages.filter(s=>s.project_id===project.id),pm=milestones.filter(m=>m.project_id===project.id),pr=risks.filter(r=>r.project_id===project.id),pt=tasks.filter(t=>t.project_id===project.id),people=members.filter(m=>m.project_id===project.id),metric=progressMap.get(project.id);
      return <section className="jv-live-card" key={project.id}>
      <div className="jv-live-row"><div><small>{project.project_code}</small><h2>{project.name}</h2></div><span className="jv-live-pill">{label(project.status)}</span></div>
      <p>Target date: {date(project.target_date)}</p>
      {metric&&<div className="jv-live-metrics"><div><small>Task completion</small><strong>{metric.task_completion_percent===null?"No tasks":metric.task_completion_percent+"%"}</strong>{metric.task_completion_percent!==null&&<progress max={100} value={metric.task_completion_percent} aria-label="Task completion percentage"/>}<small>{metric.tasks_done} of {metric.task_count} tasks done</small></div><div><small>Milestones completed</small><strong>{metric.milestones_done} / {metric.milestone_count}</strong><small>{metric.milestones_overdue} overdue</small></div><div><small>Priority risks</small><strong>{metric.open_high_risks}</strong><small>High or critical, unresolved</small></div></div>}
      {allowed&&<details><summary>Edit project</summary><form className="jv-live-form" action={manage}>{hidden("project_update",project.id)}<label>Project name<input name="name" defaultValue={project.name} required minLength={2} maxLength={160}/></label><label>Status<select name="status" defaultValue={project.status}>{options(projectStatuses)}</select></label><label>Target date<input name="due" type="date" defaultValue={project.target_date||""}/></label><button>Save project</button></form></details>}
      <h3>Tasks</h3>
      {pt.map(task=><div className="jv-live-task" key={task.id}><div><strong>{task.title}</strong><small>Due {date(task.due_date)}</small><small>{task.assigned_to?people.find(m=>m.user_id===task.assigned_to)?memberName(people.find(m=>m.user_id===task.assigned_to)!,userId):"Assigned project member":"Unassigned"}</small></div><span>{label(task.status)}</span>
        {updateTask&&!executive&&(createAllowed(project.id)||(task.assigned_to===userId&&["consultant","contractor","project_manager"].includes(memberByProject.get(project.id)||"")))&&<form action={updateTask}><input type="hidden" name="task" value={task.id}/><label className="jv-live-sr">Status for {task.title}</label><select name="status" aria-label={"Status for "+task.title} defaultValue={task.status}>{options(taskStatuses)}</select><button>Save</button></form>}
        {allowed&&<details className="jv-live-inline"><summary>Assignment / deadline</summary><form className="jv-live-form" action={manage}>{hidden("task_details",task.id)}<label>Assignee<select name="assignee" defaultValue={task.assigned_to||""}>{memberOptions(people,userId)}</select></label><label>Due date<input name="due" type="date" defaultValue={task.due_date||""}/></label><button>Save details</button></form></details>}
      </div>)}
      {!pt.length&&<p>No tasks recorded.</p>}
      {createTask&&createAllowed(project.id)&&<details><summary>Add a task</summary><form action={createTask} className="jv-live-form"><input type="hidden" name="project" value={project.id}/><label>Task title<input name="title" required minLength={2} maxLength={200}/></label><label>Due date (optional)<input name="due" type="date"/></label><label>Assignee<select name="assignee">{memberOptions(people,userId)}</select></label><button>Create task</button></form></details>}
      {featureReady&&<>
      <details open><summary>Project stages ({ps.length})</summary>
       {ps.map(s=><div className="jv-live-task" key={s.id}><div><strong>{s.position}. {s.name}</strong><small>{label(s.status)}</small></div>{allowed&&<form action={manage}>{hidden("stage_update",s.id)}<select aria-label={"Stage status: "+s.name} name="status" defaultValue={s.status}>{options(stagesStatuses)}</select><button>Save</button></form>}</div>)}
       {!ps.length&&<p>No stages recorded.</p>}
       {allowed&&<details><summary>Add a stage</summary><form className="jv-live-form" action={manage}>{hidden("stage_create",project.id)}<label>Stage name<input name="name" required minLength={2} maxLength={160}/></label><label>Stage order<input name="position" type="number" min={1} max={1000} required defaultValue={Math.min(1000,Math.max(0,...ps.map(s=>s.position))+1)}/></label><button>Add stage</button></form></details>}
      </details>
      <details open><summary>Milestones ({pm.length})</summary>
       {pm.map(m=><div className="jv-live-task" key={m.id}><div><strong>{m.title}</strong><small>{ps.find(s=>s.id===m.stage_id)?.name||"No stage"} · Due {date(m.due_date)}</small></div><span>{label(m.status)}</span>{allowed&&<details><summary>Edit milestone</summary><form className="jv-live-form" action={manage}>{hidden("milestone_update",m.id)}<label>Stage<select name="stage" defaultValue={m.stage_id||""}>{stageOptions(ps)}</select></label><label>Title<input name="title" required minLength={2} maxLength={200} defaultValue={m.title}/></label><label>Due date<input type="date" name="due" required defaultValue={m.due_date}/></label><label>Status<select name="status" defaultValue={m.status}>{options(stagesStatuses)}</select></label><button>Save milestone</button></form></details>}</div>)}
       {!pm.length&&<p>No milestones recorded.</p>}
       {allowed&&<details><summary>Add a milestone</summary><form className="jv-live-form" action={manage}>{hidden("milestone_create",project.id)}<label>Title<input name="title" required minLength={2} maxLength={200}/></label><label>Stage<select name="stage">{stageOptions(ps)}</select></label><label>Due date<input name="due" type="date" required/></label><button>Add milestone</button></form></details>}
      </details>
      <details open><summary>Risks and issues ({pr.length})</summary>
       {pr.map(r=><div className="jv-live-task" key={r.id}><div><strong>{r.title}</strong><small>{label(r.kind)} · {label(r.severity)} · {label(r.status)}</small>{r.mitigation&&<small>{r.mitigation}</small>}</div>{allowed&&<details><summary>Edit risk or issue</summary><form className="jv-live-form" action={manage}>{hidden("risk_update",r.id)}<label>Title<input name="title" required minLength={2} maxLength={200} defaultValue={r.title}/></label><label>Type<select name="kind" defaultValue={r.kind}>{options(kinds)}</select></label><label>Severity<select name="severity" defaultValue={r.severity}>{options(severities)}</select></label><label>Status<select name="status" defaultValue={r.status}>{options(riskStatuses)}</select></label><label>Mitigation<textarea name="mitigation" maxLength={2000} defaultValue={r.mitigation}/></label><button>Save</button></form></details>}</div>)}
       {!pr.length&&<p>No risks or issues recorded.</p>}
       {allowed&&<details><summary>Add a risk or issue</summary><form className="jv-live-form" action={manage}>{hidden("risk_create",project.id)}<label>Title<input name="title" required minLength={2} maxLength={200}/></label><label>Type<select name="kind">{options(kinds)}</select></label><label>Severity<select name="severity" defaultValue="medium">{options(severities)}</select></label><label>Mitigation<textarea name="mitigation" maxLength={2000}/></label><button>Add record</button></form></details>}
      </details>
      </>}
    </section>})}
    <section className="jv-live-card"><h2>Recent project activity</h2><p>Changes recorded automatically by the shared database.</p>
      {events.length?events.map(event=><div className="jv-live-activity" key={event.id}><div><strong>{event.summary}</strong><small>{projects.find(p=>p.id===event.project_id)?.name}</small></div><time dateTime={event.created_at}>{date(event.created_at)}</time></div>):<p>No live activity recorded yet.</p>}
    </section>
    <p className="jv-live-note">Showing up to 100 projects, 300 task details, 500 details of each management record type and 100 recent events. Progress counts cover all records for each loaded project, not just the displayed list.</p>
   </>}
  </section>
 </main>;
}
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const fail=()=>redirect("/live-projects?reason=failed");
const finish=(ok:boolean)=>redirect("/live-projects?reason="+(ok?"saved":"failed"));
function value(form:FormData,key:string,max:number,min=2):string{const v=form.get(key);if(typeof v!=="string"||v.trim().length<min||v.trim().length>max)return fail();return v.trim()}
function idValue(form:FormData,key:string):string{const v=form.get(key);if(!uuid(v))return fail();return v}
function optionalId(form:FormData,key:string):string|null{const v=form.get(key);if(v===null||v==="")return null;if(!uuid(v))return fail();return v}
function deadline(form:FormData,required=false):string|null{const v=form.get("due");if(!required&&(v===null||v===""))return null;if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return fail();return v}
function choice(form:FormData,key:string,allowed:string[]):string{const v=form.get(key);if(typeof v!=="string"||!allowed.includes(v))return fail();return v}
export async function createLiveTask(form:FormData){
 const {client,userId}=await requireAppAccess("main");
 const {error}=await client.from("juulvision_project_tasks").insert({project_id:idValue(form,"project"),title:value(form,"title",200),created_by:userId,due_date:deadline(form),assigned_to:optionalId(form,"assignee")});
 finish(!error);
}
export async function updateLiveTask(form:FormData){
 const {client}=await requireAppAccess("main");
 const {data,error}=await client.from("juulvision_project_tasks").update({status:choice(form,"status",taskStatuses)}).eq("id",idValue(form,"task")).select("id").maybeSingle();
 finish(!error&&Boolean(data));
}
export async function manageLiveProject(form:FormData){
 const {client}=await requireAppAccess("main");
 const operation=form.get("operation");
 // Explicit operation allowlist: callers cannot choose arbitrary relations or columns.
 if(operation==="project_create"){const code=value(form,"code",40);if(!/^[A-Za-z0-9][A-Za-z0-9_-]+$/.test(code))return fail();const {data,error}=await client.rpc("juulvision_create_project",{org_id:idValue(form,"organization"),project_name:value(form,"name",160),code,deadline:deadline(form)});return finish(!error&&Boolean(data));}
 if(operation==="task_details"){const {data,error}=await client.rpc("juulvision_update_task_details",{task_id:idValue(form,"id"),assignee:optionalId(form,"assignee"),deadline:deadline(form)});return finish(!error&&Boolean(data));}
 const id=idValue(form,"id");
 if(operation==="project_update"){const {data,error}=await client.from("juulvision_projects").update({name:value(form,"name",160),status:choice(form,"status",projectStatuses),target_date:deadline(form)}).eq("id",id).select("id").maybeSingle();return finish(!error&&Boolean(data));}
 if(operation==="stage_create"){const position=Number(form.get("position"));if(!Number.isInteger(position)||position<1||position>1000)return fail();const {error}=await client.from("juulvision_project_stages").insert({project_id:id,name:value(form,"name",160),position});return finish(!error);}
 if(operation==="stage_update"){const {data,error}=await client.from("juulvision_project_stages").update({status:choice(form,"status",stagesStatuses)}).eq("id",id).select("id").maybeSingle();return finish(!error&&Boolean(data));}
 if(operation==="milestone_create"||operation==="milestone_update"){
  const fields={title:value(form,"title",200),stage_id:optionalId(form,"stage"),due_date:deadline(form,true)};
  if(operation==="milestone_create"){const {error}=await client.from("juulvision_project_milestones").insert({...fields,project_id:id});return finish(!error);}
  const {data,error}=await client.from("juulvision_project_milestones").update({...fields,status:choice(form,"status",stagesStatuses)}).eq("id",id).select("id").maybeSingle();return finish(!error&&Boolean(data));
 }
 if(operation==="risk_create"||operation==="risk_update"){
  const fields={title:value(form,"title",200),kind:choice(form,"kind",kinds),severity:choice(form,"severity",severities),mitigation:value(form,"mitigation",2000,0)};
  if(operation==="risk_create"){const {error}=await client.from("juulvision_project_risks").insert({...fields,project_id:id});return finish(!error);}
  const {data,error}=await client.from("juulvision_project_risks").update({...fields,status:choice(form,"status",riskStatuses)}).eq("id",id).select("id").maybeSingle();return finish(!error&&Boolean(data));
 }
 fail();
}
