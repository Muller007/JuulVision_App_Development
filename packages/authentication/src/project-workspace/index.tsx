import type {AppSurface} from "../index";
import {requireAppAccess} from "../server";
import {redirect} from "next/navigation";
import "./style.css";
type Action=(form:FormData)=>Promise<void>;
type Project={id:string;name:string;project_code:string;status:string;target_date:string|null;organization_id:string};
type Task={id:string;project_id:string;title:string;status:string;due_date:string|null;assigned_to:string|null};
type Event={id:number;project_id:string;event_type:string;summary:string;created_at:string};
const statusLabels:Record<string,string>={planning:"Planning",active:"Active",on_hold:"On hold",completed:"Completed",archived:"Archived",todo:"To do",in_progress:"In progress",blocked:"Blocked",done:"Done"};
const date=(value:string|null)=>value?new Date(value).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):"—";
export async function LiveProjects({surface,signOut,createTask,updateTask,reason}:{surface:AppSurface;signOut:()=>Promise<void>;createTask?:Action;updateTask?:Action;reason?:string}){
 const {client,userId}=await requireAppAccess(surface);
 const executive=surface==="executive";
 const [projectsResult,membersResult,grantResult,executiveOrgResult]=await Promise.all([
  client.from("juulvision_projects").select("id,name,project_code,status,target_date,organization_id").order("name").limit(100),
  client.from("juulvision_project_members").select("project_id,user_id,role").eq("user_id",userId),
  client.from("juulvision_app_access").select("role").eq("surface","main").eq("user_id",userId).maybeSingle(),
  executive?client.from("juulvision_executive_organizations").select("organization_id").eq("user_id",userId):Promise.resolve({data:[],error:null})
 ]);
 // A dual-surface user's AAL2 identity can read its executive org scope from the database;
 // the Main UI additionally filters to explicit Main project assignments.
 const memberByProject=new Map((membersResult.data||[]).map(m=>[m.project_id,m.role]));
 const executiveOrgs=new Set((executiveOrgResult.data||[]).map(o=>o.organization_id));
 const projects:Project[]=(projectsResult.data||[]).filter(p=>executive?executiveOrgs.has(p.organization_id):memberByProject.has(p.id));
 const ids=projects.map(p=>p.id);
 const eligible=ids.length>0&&!projectsResult.error&&!membersResult.error&&!grantResult.error&&!executiveOrgResult.error;
 const [taskResult,eventResult]=eligible?await Promise.all([
  client.from("juulvision_project_tasks").select("id,project_id,title,status,due_date,assigned_to").in("project_id",ids).order("due_date",{ascending:true,nullsFirst:false}).limit(300),
  client.from("juulvision_project_activity").select("id,project_id,event_type,summary,created_at").in("project_id",ids).order("created_at",{ascending:false}).limit(100)
 ]):[{data:[],error:null},{data:[],error:null}];
 const tasks:Task[]=taskResult.data||[], events:Event[]=eventResult.data||[];
 const error=Boolean(projectsResult.error||membersResult.error||grantResult.error||executiveOrgResult.error||taskResult.error||eventResult.error);
 const createAllowed=(id:string)=>!executive&&memberByProject.get(id)==="project_manager"&&["project_manager","administrator"].includes(grantResult.data?.role||"");
 return <main className="jv-live">
  <header><a href="/" className="jv-live-brand"><img src="/icon.svg" alt="" width={42} height={42}/> JuulVision {executive?"Executive":"Main"}</a><nav><a href="/">Demo workspace</a><form action={signOut}><button>Sign out</button></form></nav></header>
  <section className="jv-live-content">
   <p className="jv-live-eyebrow">LIVE DATABASE</p>
   <h1>{executive?"Company project oversight":"My assigned projects"}</h1>
   <p>{executive?"Read-only project and activity visibility within your authorized company.":"Your authorized project work and task activity. Demo records are not included."}</p>
   {reason&&<p role={reason==="saved"?"status":"alert"} className="jv-live-message">{reason==="saved"?"Task change saved.":"The task change could not be saved. Check your access and try again."}</p>}
   {error?<p role="alert" className="jv-live-message">Live data could not be loaded. Contact your administrator; no sample data is shown here.</p>:<>
    <div className="jv-live-stats"><div><span>Loaded projects</span><strong>{projects.length}</strong></div><div><span>Loaded tasks</span><strong>{tasks.length}</strong></div><div><span>Open loaded tasks</span><strong>{tasks.filter(t=>t.status!=="done").length}</strong></div></div>
    {!projects.length&&<section className="jv-live-card"><h2>No projects available</h2><p>{executive?"Your company has no authorized live projects yet.":"You have not been assigned to a live project yet. Contact your project administrator."}</p></section>}
    {projects.map(project=><section className="jv-live-card" key={project.id}>
      <div className="jv-live-row"><div><small>{project.project_code}</small><h2>{project.name}</h2></div><span className="jv-live-pill">{statusLabels[project.status]||project.status}</span></div>
      <p>Target date: {date(project.target_date)}</p><h3>Tasks</h3>
      {tasks.filter(t=>t.project_id===project.id).map(task=><div className="jv-live-task" key={task.id}><div><strong>{task.title}</strong><small>Due {date(task.due_date)}</small></div><span>{statusLabels[task.status]||task.status}</span>
        {updateTask&&!executive&&(createAllowed(project.id)||(task.assigned_to===userId&&["consultant","contractor","project_manager"].includes(memberByProject.get(project.id)||"")))&&<form action={updateTask}><input type="hidden" name="task" value={task.id}/><label className="jv-live-sr" htmlFor={"status-"+task.id}>Status for {task.title}</label><select id={"status-"+task.id} name="status" defaultValue={task.status}>{["todo","in_progress","blocked","done"].map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select><button>Save</button></form>}
      </div>)}
      {!tasks.some(t=>t.project_id===project.id)&&<p>No tasks recorded.</p>}
      {createTask&&createAllowed(project.id)&&<details><summary>Add a task</summary><form action={createTask} className="jv-live-form"><input type="hidden" name="project" value={project.id}/><label htmlFor={"title-"+project.id}>Task title</label><input id={"title-"+project.id} name="title" required minLength={2} maxLength={200}/><label htmlFor={"due-"+project.id}>Due date (optional)</label><input id={"due-"+project.id} name="due" type="date"/><button>Create task</button></form></details>}
    </section>)}
    <section className="jv-live-card"><h2>Recent project activity</h2><p>Task changes recorded automatically by the shared database.</p>
      {events.length?events.map(event=><div className="jv-live-activity" key={event.id}><div><strong>{event.summary}</strong><small>{projects.find(p=>p.id===event.project_id)?.name}</small></div><time dateTime={event.created_at}>{date(event.created_at)}</time></div>):<p>No live activity recorded yet.</p>}
    </section>
   </>}
  </section>
 </main>;
}
const uuid=(value:unknown):value is string=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export async function createLiveTask(form:FormData){
 const {client,userId}=await requireAppAccess("main");
 const project=form.get("project"),title=form.get("title"),due=form.get("due");
 if(!uuid(project)||typeof title!=="string"||title.trim().length<2||title.trim().length>200||(due&&!(typeof due==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(due))))redirect("/live-projects?reason=failed");
 const {error}=await client.from("juulvision_project_tasks").insert({project_id:project,title:title.trim(),created_by:userId,due_date:due||null});
 redirect("/live-projects?reason="+(error?"failed":"saved"));
}
export async function updateLiveTask(form:FormData){
 const {client}=await requireAppAccess("main");
 const task=form.get("task"),status=form.get("status");
 if(!uuid(task)||typeof status!=="string"||!["todo","in_progress","blocked","done"].includes(status))redirect("/live-projects?reason=failed");
 const {data,error}=await client.from("juulvision_project_tasks").update({status}).eq("id",task).select("id").maybeSingle();
 redirect("/live-projects?reason="+(!error&&data?"saved":"failed"));
}
