"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {Activity,ArrowLeft,ArrowRight,Building2,CalendarDays,CheckCircle2,ChevronRight,ClipboardList,FileText,FolderKanban,LayoutDashboard,ListTodo,MapPin,Menu,Settings2,ShieldCheck,Users,X} from "lucide-react";
import "./workspace-friendly.css";
import { mainBanner, projectPhoto } from "../../assets/sample-projects/photos";
const projects=[{id:"JV-024",name:"Limassol Marina Residences",location:"Limassol, Cyprus",stage:"Construction",status:"On track",risk:"Low",progress:72,budget:"€48.2M",lead:"E. Nicolaou",color:"sand",start:"14 Feb 2025",target:"30 Sep 2027",spent:"€31.6M",forecast:"€47.8M",description:"A mixed-use waterfront residential development with public realm and marina-facing amenities."},{id:"JV-021",name:"North Quay Commercial Tower",location:"Cape Town, South Africa",stage:"Design development",status:"At risk",risk:"High",progress:46,budget:"R 186M",lead:"A. Petersen",color:"blue",start:"03 Jun 2025",target:"18 Dec 2027",spent:"R 91.4M",forecast:"R 194M",description:"A commercial office tower with integrated retail, parking and high-performance building systems."},{id:"JV-019",name:"Greenpoint Urban Renewal",location:"Johannesburg, South Africa",stage:"Procurement",status:"On track",risk:"Medium",progress:61,budget:"R 92M",lead:"M. Dlamini",color:"green",start:"20 Aug 2025",target:"12 Mar 2027",spent:"R 52.8M",forecast:"R 90.6M",description:"Urban regeneration programme covering public space, transport links and mixed-use upgrades."},{id:"JV-016",name:"Westlake Logistics Park",location:"Durban, South Africa",stage:"Handover",status:"In review",risk:"Medium",progress:91,budget:"R 74M",lead:"S. Naidoo",color:"plum",start:"11 Jan 2025",target:"15 Jan 2027",spent:"R 66.2M",forecast:"R 73.5M",description:"A multi-tenant logistics and distribution facility approaching commissioning and handover."}];
const docs=[{name:"Master plan — Phase 1",code:"ARC-PLN-001",type:"PDF",version:"v2.4",level:"Level 2",status:"Approved",owner:"E. Nicolaou",project:"Limassol Marina Residences",size:"18.4 MB",summary:"Coordinated architectural master plan covering site arrangement, access, landscape and public realm.",revisions:[["v2.4","Approved","23 Dec 2026","E. Nicolaou"],["v2.3","Reviewed","18 Dec 2026","J. Andreou"],["v2.2","Superseded","04 Dec 2026","A. Petersen"]]},{name:"Structural engineering specification",code:"STR-SPE-014",type:"PDF",version:"v1.8",level:"Level 3",status:"In review",owner:"J. Andreou",project:"Limassol Marina Residences",size:"9.7 MB",summary:"Structural design criteria, material specifications, design assumptions and technical schedules.",revisions:[["v1.8","In review","23 Dec 2026","J. Andreou"],["v1.7","Reviewed","12 Dec 2026","J. Andreou"]]},{name:"Variation orders register",code:"COM-VAR-008",type:"XLSX",version:"v1.2",level:"Level 4",status:"Pending approval",owner:"P. Georgiou",project:"North Quay Commercial Tower",size:"2.1 MB",summary:"Commercial register of proposed changes, cost impact, review status and approval decisions.",revisions:[["v1.2","Pending approval","22 Dec 2026","P. Georgiou"],["v1.1","Reviewed","15 Dec 2026","A. Petersen"]]},{name:"Site safety method statement",code:"HSE-MTH-003",type:"PDF",version:"v3.1",level:"Level 1",status:"Approved",owner:"K. Moyo",project:"Greenpoint Urban Renewal",size:"5.2 MB",summary:"Site safety controls, work methods, hazard assessment and emergency procedures.",revisions:[["v3.1","Approved","22 Dec 2026","K. Moyo"],["v3.0","Reviewed","09 Dec 2026","M. Dlamini"]]},{name:"Procurement tender pack",code:"PRO-TND-022",type:"XLSX",version:"v1.0",level:"Level 3",status:"Draft",owner:"A. Petersen",project:"Westlake Logistics Park",size:"3.8 MB",summary:"Tender package, procurement schedule, bidder clarifications and commercial comparison.",revisions:[["v1.0","Draft","21 Dec 2026","A. Petersen"]]}];
const tasks: {title:string;project:string;due:string;priority:string;owner:string;role:Role}[]=[{title:"Review revised basement slab rebar schedule",project:"Limassol Marina Residences",due:"Today",priority:"High",owner:"J. Andreou",role:"Consultant"},{title:"Issue updated procurement programme",project:"Greenpoint Urban Renewal",due:"Tomorrow",priority:"Medium",owner:"M. Dlamini",role:"Project Manager"},{title:"Confirm commissioning handover pack",project:"Westlake Logistics Park",due:"24 Dec",priority:"Low",owner:"S. Naidoo",role:"Contractor"}];
const people=[{name:"Eleni Nicolaou",role:"Principal Architect",level:"Level 5"},{name:"Andreas Petersen",role:"Procurement Lead",level:"Level 3"},{name:"Kabelo Moyo",role:"Site Contractor",level:"Level 1"},{name:"Mia Dlamini",role:"Project Manager",level:"Level 4"}];
const meetings=[{title:"Design coordination — Phase 1",date:"24 Dec",time:"10:00",project:"Limassol Marina Residences",status:"Upcoming"},{title:"Commercial & procurement review",date:"26 Dec",time:"14:30",project:"North Quay Commercial Tower",status:"Upcoming"},{title:"Weekly site progress meeting",date:"29 Dec",time:"09:00",project:"Greenpoint Urban Renewal",status:"Scheduled"},{title:"Handover readiness workshop",date:"18 Dec",time:"11:00",project:"Westlake Logistics Park",status:"Completed"}];
const events=[["Eleni Nicolaou","approved document","Master plan — Phase 1","09:42"],["Kabelo Moyo","viewed document","Site safety method statement","09:18"],["Andreas Petersen","raised a site change","Basement slab — revised rebar schedule","08:56"]];


type Project = (typeof projects)[number];
type Document = (typeof docs)[number];
type Role = "Project Manager" | "Consultant" | "Contractor" | "Administrator";
type Page = "Home" | "Projects" | "Documents" | "Tasks" | "Meetings" | "Team" | "Governance";
type Tab = "Overview" | "Programme" | "Commercial" | "Risks" | "Documents" | "Decisions" | "Team";
type Theme = "light" | "blue" | "dark";
type TextSize = "standard" | "large";
const roles: Role[] = ["Project Manager", "Consultant", "Contractor", "Administrator"];
const navigation = [
  {name:"Home", icon:LayoutDashboard}, {name:"Projects", icon:FolderKanban},
  {name:"Tasks", icon:ListTodo}, {name:"Documents", icon:FileText},
  {name:"Meetings", icon:CalendarDays}, {name:"Team", icon:Users},
  {name:"Governance", icon:ShieldCheck},
] as const;
const tabs: Tab[] = ["Overview","Programme","Commercial","Risks","Documents","Decisions","Team"];
const allowed: Record<Role, Page[]> = {
  "Project Manager":["Home","Projects","Tasks","Documents","Meetings","Team","Governance"],
  Consultant:["Home","Projects","Tasks","Documents","Meetings"],
  Contractor:["Home","Projects","Tasks","Documents","Meetings"],
  Administrator:["Home","Projects","Tasks","Documents","Meetings","Team","Governance"],
};
const pageDescriptions: Record<Page, string> = {
  Home:"Find your projects and the work that needs your attention.",
  Projects:"Choose a project to see its progress, programme and documents.",
  Tasks:"Review outstanding work and mark tasks complete.",
  Documents:"Find project documents, versions and approval status.",
  Meetings:"See scheduled and completed project meetings.",
  Team:"Find the people working on your projects.",
  Governance:"Review sample activity and information access levels.",
};
function tone(status: string) {
  if (["On track","Approved","Completed","Done","Low","Recorded"].includes(status)) return "good";
  if (["At risk","Critical","High"].includes(status)) return "danger";
  if (["Pending approval","In review","Medium","In progress","Draft"].includes(status)) return "warning";
  return "info";
}
function Status({value}:{value:string}) {
  return <span className={"jv-status "+tone(value)}>{value}</span>;
}
function Progress({value}:{value:number}) {
  return <div className="jv-progress" role="progressbar" aria-label="Project progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{width:value+"%"}}/></div>;
}
function Empty({message,reset}:{message:string;reset?:()=>void}) {
  return <div className="jv-empty"><p>{message}</p>{reset&&<button className="jv-secondary" onClick={reset}>Clear filters</button>}</div>;
}
function Panel({title,children,action}:{title:string;children:React.ReactNode;action?:React.ReactNode}) {
  return <section className="jv-panel"><div className="jv-panel-heading"><h2>{title}</h2>{action}</div>{children}</section>;
}
function ProjectVisual({project,cover=false}:{project:Project;cover?:boolean}) {
  const photo=projectPhoto(project.id);
  return <span className={cover?"jv-project-photo jv-project-cover":"jv-project-photo jv-project-thumb"} aria-hidden="true">
    {photo?<Image src={photo} alt="" fill unoptimized sizes={cover?"(max-width: 760px) 100vw, 50vw":"72px"}/>:<Building2/>}
  </span>;
}
function ProjectRow({project,onOpen}:{project:Project;onOpen:()=>void}) {
  return <button type="button" className="jv-project-row" onClick={onOpen}>
    <ProjectVisual project={project}/>
    <span className="jv-row-content"><strong>{project.name}</strong><small>{project.location}</small><span className="jv-progress-line"><Progress value={project.progress}/><span>{project.progress}%</span></span></span>
    <Status value={project.status}/><ChevronRight className="jv-arrow" aria-hidden="true"/>
  </button>;
}
function DocumentRow({document,onOpen}:{document:Document;onOpen:()=>void}) {
  return <button type="button" className="jv-document-row" onClick={onOpen}>
    <span className="jv-icon-block"><FileText aria-hidden="true"/></span>
    <span className="jv-row-content"><strong>{document.name}</strong><small>{document.project} · {document.code}</small></span>
    <span className="jv-doc-version">{document.version} <small>{document.type} · {document.size}</small></span>
    <Status value={document.status}/><ChevronRight className="jv-arrow" aria-hidden="true"/>
  </button>;
}
function People() {
  return <div className="jv-list">{people.map(p=><div className="jv-data-row" key={p.name}><span className="jv-initials" aria-hidden="true">{p.name.split(" ").map(n=>n[0]).join("")}</span><span className="jv-row-content"><strong>{p.name}</strong><small>{p.role}</small></span><Status value={p.level==="Level 5"?"Restricted":p.level}/></div>)}</div>;
}
function DocumentDialog({document,onClose}:{document:Document;onClose:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const dialog=ref.current;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close();};},[]);
  return <dialog ref={ref} className="jv-dialog" aria-labelledby="jv-document-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <div className="jv-dialog-heading"><div><p className="jv-muted">Document details</p><h2 id="jv-document-title">{document.name}</h2><p>{document.project} · {document.code}</p></div><button className="jv-secondary" onClick={onClose}><X size={19} aria-hidden="true"/> Close</button></div>
    <div className="jv-dialog-body">
      <div className="jv-document-preview"><FileText size={48} aria-hidden="true"/><strong>{document.type} document</strong><p>Sample record. The original file is not connected yet.</p></div>
      <h3>About this document</h3><p>{document.summary}</p>
      <dl className="jv-detail-list">{[["Version",document.version],["Classification",document.level],["Status",document.status],["Owner",document.owner],["File size",document.size]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <h3>Approval path</h3>
      <ol className="jv-approval-list"><li>Submitted for review</li><li>Technical review {document.status==="Approved"?"— complete":"— awaiting action"}</li><li>Final approval {document.status==="Approved"?"— complete":"— pending"}</li></ol>
      <h3>Revision history</h3>
      {document.revisions.map(([version,status,date,owner])=><div className="jv-data-row" key={version}><span className="jv-row-content"><strong>{version} · {status}</strong><small>{date} · {owner}</small></span></div>)}
    </div>
    <div className="jv-dialog-footer"><p>Viewing a demonstration record. Downloads and review actions require database and storage integration.</p><button className="jv-primary" onClick={onClose}>Done</button></div>
  </dialog>;
}

type WorkspaceProps =
  | { preview: true; signOut?: never; registrationAdmin?: never }
  | { preview?: false; signOut: () => Promise<void>; registrationAdmin?: boolean };

export default function Workspace({ signOut, registrationAdmin = false, preview = false }: WorkspaceProps) {
  const storageKey = preview ? "jv-design-preview-main-v1" : "jv-friendly-v1";
  const [page,setPage]=useState<Page>("Home");
  const [role,setRole]=useState<Role>("Project Manager");
  const [theme,setTheme]=useState<Theme>("light");
  const [textSize,setTextSize]=useState<TextSize>("standard");
  const [loaded,setLoaded]=useState(false);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [project,setProject]=useState<Project|null>(null);
  const [tab,setTab]=useState<Tab>("Overview");
  const [document,setDocument]=useState<Document|null>(null);
  const [projectSearch,setProjectSearch]=useState("");
  const [projectStatus,setProjectStatus]=useState("All");
  const [docSearch,setDocSearch]=useState("");
  const [docStatus,setDocStatus]=useState("All");
  const [meetingFilter,setMeetingFilter]=useState("All");
  const [taskFilter,setTaskFilter]=useState("Open");
  const [done,setDone]=useState<string[]>([]);
  const [saved,setSaved]=useState<{name:string;status:string}[]>([]);
  const [savedName,setSavedName]=useState("");
  const [saveOpen,setSaveOpen]=useState(false);
  const [savedView,setSavedView]=useState("");
  const [message,setMessage]=useState("");
  const heading=useRef<HTMLHeadingElement>(null);
  const settingsRef=useRef<HTMLDialogElement>(null);
  const taskFilterRef=useRef<HTMLSelectElement>(null);
  const documentTrigger=useRef<HTMLElement|null>(null);

  useEffect(()=>{
    try {
      const value=JSON.parse(localStorage.getItem(storageKey)||"{}");
      if(["light","blue","dark"].includes(value.theme))setTheme(value.theme);
      if(["standard","large"].includes(value.textSize))setTextSize(value.textSize);
      if(roles.includes(value.role))setRole(value.role);
      if(Array.isArray(value.done))setDone(value.done.filter((x:unknown)=>typeof x==="string"));
      if(Array.isArray(value.saved))setSaved(value.saved.filter((x:unknown):x is {name:string;status:string}=>!!x&&typeof x==="object"&&"name" in x&&typeof x.name==="string"&&"status" in x&&typeof x.status==="string"));
    } catch {}
    setLoaded(true);
  },[storageKey]);
  useEffect(()=>{
    if(loaded)try{localStorage.setItem(storageKey,JSON.stringify({theme,textSize,role,done,saved}));}catch{}
  },[loaded,theme,textSize,role,done,saved,storageKey]);
  useEffect(()=>{
    const dialog=settingsRef.current;
    if(settingsOpen&&dialog&&!dialog.open)dialog.showModal();
    if(!settingsOpen&&dialog?.open)dialog.close();
  },[settingsOpen]);

  const operationalTasks=tasks.filter(t=>role==="Project Manager"||role==="Administrator"||t.role===role);
  const openTasks=operationalTasks.filter(t=>!done.includes(t.title));
  const projectRows=projects.filter(p=>(projectStatus==="All"||p.status===projectStatus)&&[p.name,p.id,p.location].join(" ").toLowerCase().includes(projectSearch.trim().toLowerCase()));
  const docRows=docs.filter(d=>(docStatus==="All"||d.status===docStatus)&&[d.name,d.code,d.project,d.owner].join(" ").toLowerCase().includes(docSearch.trim().toLowerCase()));
  const taskRows=operationalTasks.filter(t=>taskFilter==="All"||(taskFilter==="Completed"?done.includes(t.title):!done.includes(t.title)));
  const meetingRows=meetings.filter(m=>meetingFilter==="All"||(meetingFilter==="Completed"?m.status==="Completed":m.status!=="Completed"));
  const focusHeading=()=>window.requestAnimationFrame(()=>{heading.current?.focus();heading.current?.scrollIntoView({block:"start"});});
  const go=(destination:Page)=>{
    setPage(destination);setMobileOpen(false);setMessage("");
    if(destination==="Projects"){setProject(null);setTab("Overview");}
    focusHeading();
  };
  const openProject=(p:Project)=>{setProject(p);setPage("Projects");setTab("Overview");setMobileOpen(false);focusHeading();};
  const backToProjects=()=>{setProject(null);setTab("Overview");focusHeading();};
  const openDocument=(d:Document)=>{documentTrigger.current=window.document.activeElement as HTMLElement;setDocument(d);};
  const closeDocument=()=>{setDocument(null);window.requestAnimationFrame(()=>documentTrigger.current?.focus());};
  const changeRole=(next:Role)=>{setRole(next);if(!allowed[next].includes(page))go("Home");setMessage("Workspace preview changed to "+next+".");};
  const toggleTask=(title:string)=>{
    const completed=done.includes(title);
    setDone(previous=>completed?previous.filter(x=>x!==title):[...previous,title]);
    setMessage(completed?"Task reopened.":"Task marked complete on this device.");
    // A filtered task may disappear; keep keyboard users in the task workflow.
    if(taskFilter!=="All")window.requestAnimationFrame(()=>taskFilterRef.current?.focus());
  };
  const clearProjects=()=>{setProjectStatus("All");setProjectSearch("");setSavedView("");};
  const clearDocuments=()=>{setDocSearch("");setDocStatus("All");};
  const saveView=()=>{
    const name=savedName.trim();
    if(!name)return;
    setSaved(previous=>[...previous.filter(v=>v.name!==name),{name,status:projectStatus}]);
    setSavedView(name);setSavedName("");setSaveOpen(false);setMessage("Project filter saved on this device.");
  };
  const projectDetail=(p:Project)=><>
    <div className="jv-project-summary">
      <div className="jv-project-summary-top"><div><span className="jv-eyebrow">{p.id} · {p.stage}</span><p className="jv-location"><MapPin size={19} aria-hidden="true"/> {p.location}</p></div><Status value={p.status}/></div>
      <p>{p.description}</p>
      <div className="jv-project-meta"><span>Project lead <strong>{p.lead}</strong></span><span>Started <strong>{p.start}</strong></span><span>Target date <strong>{p.target}</strong></span></div>
      <div className="jv-project-progress"><span>Overall progress <strong>{p.progress}%</strong></span><Progress value={p.progress}/></div>
    </div>
    <nav className="jv-project-tabs" aria-label="Project sections">{tabs.map(t=><button key={t} aria-pressed={tab===t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</nav>
    {tab==="Overview"&&<div className="jv-two">
      <Panel title="Project health"><div className="jv-health"><strong>{p.progress}%</strong><span>{p.status==="At risk"?"Needs attention":"Delivery progressing"}<small>Progress against the sample baseline</small></span></div>{[["Programme confidence",p.status==="At risk"?"72%":"91%"],["Cost confidence",p.risk==="High"?"68%":"94%"],["Information readiness","88%"]].map(([label,value])=><div className="jv-data-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</Panel>
      <Panel title="Upcoming milestones">{[["Design coordination complete","12 Dec 2026","Completed"],["Technical package review","28 Dec 2026","In progress"],["Stage approval","16 Jan 2027","Upcoming"]].map(([title,date,status])=><div className="jv-data-row" key={title}><span className="jv-row-content"><strong>{title}</strong><small>{date}</small></span><Status value={status}/></div>)}</Panel>
    </div>}
    {tab==="Programme"&&<Panel title="Milestone progress">{([["Concept & feasibility",100],["Design development",100],["Technical coordination",74],["Procurement & award",42],["Construction delivery",p.progress],["Commissioning & handover",12]] as [string,number][]).map(([label,value])=><div className="jv-programme" key={label}><strong>{label}</strong><Progress value={value}/><span>{value}%</span></div>)}</Panel>}
    {tab==="Commercial"&&<div className="jv-two"><Panel title="Costs and budget">{[["Approved budget",p.budget],["Actual expenditure",p.spent],["Forecast at completion",p.forecast],["Change exposure",p.risk==="High"?"Elevated":"Within tolerance"]].map(([label,value])=><div className="jv-data-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}</Panel><Panel title="Commercial actions"><div className="jv-data-row"><span className="jv-row-content"><strong>Variation order 014</strong><small>Cost impact review · Pending decision</small></span><Status value="Critical"/></div><div className="jv-data-row"><span className="jv-row-content"><strong>Monthly cost report</strong><small>Due 31 Dec</small></span><Status value="Upcoming"/></div></Panel></div>}
    {tab==="Risks"&&<Panel title="Current project risks">{[["Long-lead structural materials","Supply chain · Procurement team","High"],["Design coordination interface","Technical · Lead consultant","Medium"],["Weather disruption allowance","Programme · Project manager","Low"]].map(([title,owner,status])=><div className="jv-data-row" key={title}><span className="jv-row-content"><strong>{title}</strong><small>{owner}</small></span><Status value={status}/></div>)}</Panel>}
    {tab==="Documents"&&<Panel title="Project documents">{docs.filter(d=>d.project===p.name).map(d=><DocumentRow key={d.code} document={d} onOpen={()=>openDocument(d)}/>)}{!docs.some(d=>d.project===p.name)&&<Empty message="No sample documents for this project."/>}</Panel>}
    {tab==="Decisions"&&<Panel title="Project decisions">{[["D-028","Facade material palette confirmed","Approved","18 Dec 2026"],["D-027","Basement coordination revision","In review","20 Dec 2026"],["D-026","Procurement package sequencing","Recorded","16 Dec 2026"]].map(([id,title,status,date])=><div className="jv-data-row" key={id}><span className="jv-row-content"><strong>{title}</strong><small>{id} · {date}</small></span><Status value={status}/></div>)}</Panel>}
    {tab==="Team"&&<Panel title="Project team"><People/></Panel>}
  </>;
  return <div className={"jv-app jv-theme-"+theme+" jv-text-"+textSize}>
    <a className="jv-skip" href="#jv-main">Skip to content</a>
    <aside className={"jv-sidebar"+(mobileOpen?" jv-sidebar-open":"")}>
      <div className="jv-brand"><Image className="jv-logo" src="/icon.svg" alt="" width={46} height={46} unoptimized priority/><span><strong>Juul<span className="jv-word-accent">Vision</span></strong><small>Project workspace</small></span><button className="jv-mobile-toggle" aria-expanded={mobileOpen} aria-controls="jv-navigation" onClick={()=>setMobileOpen(v=>!v)}><Menu size={21} aria-hidden="true"/> Menu</button></div>
      <nav className="jv-navigation" id="jv-navigation" aria-label="Main navigation">
        {navigation.filter(n=>allowed[role].includes(n.name)).map(({name,icon:Icon})=><button key={name} aria-current={page===name?"page":undefined} className={"jv-nav-item"+(page===name?" active":"")} onClick={()=>go(name)}><Icon size={22} aria-hidden="true"/><span>{name}</span>{name==="Tasks"&&openTasks.length>0&&<span className="jv-nav-count">{openTasks.length}</span>}</button>)}
        <div className="jv-nav-divider"/>
        <button className="jv-nav-item" onClick={()=>{setSettingsOpen(true);setMobileOpen(false);}}><Settings2 size={22} aria-hidden="true"/><span>Settings</span></button>
      </nav>
      <div className="jv-sidebar-foot"><Image className="jv-sidebar-mark" src="/icon.svg" alt="" width={40} height={40} unoptimized/><span><strong>{role}</strong><small>{preview ? "Design preview" : "Demo workspace"}</small></span></div>
    </aside>
    <div className="jv-content">
      <header className="jv-topbar"><span>Operational workspace</span><div><span className="jv-demo"><span/> {preview ? "Design preview · Sample data" : "Demo data"}</span>{!preview&&<>{registrationAdmin&&<a className="jv-top-link" href="/admin/registrations">Account approvals</a>}<a className="jv-top-link" href="/live-projects">Live projects</a><form action={signOut} className="jv-auth-signout"><button type="submit">Sign out</button></form></>}<button className="jv-settings-top" onClick={()=>setSettingsOpen(true)}><Settings2 size={19} aria-hidden="true"/> Display settings</button></div></header>
      <main id="jv-main" className="jv-main">
        {page==="Projects"&&project&&<button className="jv-back" onClick={backToProjects}><ArrowLeft size={20} aria-hidden="true"/> All projects</button>}
        <div className={"jv-heading"+(page==="Home"?" jv-photo-heading":"")}>
          {page==="Home"&&<Image src={mainBanner} alt="" fill priority unoptimized className="jv-heading-photo" sizes="(max-width: 760px) 100vw, 75vw"/>}
          <div className="jv-heading-copy"><h1 ref={heading} tabIndex={-1}>{page==="Projects"&&project?project.name:page==="Home"?"Your work at a glance":page==="Governance"?"Activity & governance":page}</h1><p>{page==="Projects"&&project?"Review the selected project.":page==="Home"?"Manage project delivery and stay on top of your next actions.":pageDescriptions[page]}</p></div>{page==="Home"&&<div className="jv-heading-actions"><button className="jv-primary" onClick={()=>go("Projects")}><FolderKanban size={20} aria-hidden="true"/> View projects <ArrowRight size={18} aria-hidden="true"/></button></div>}</div>
        <div role="status" aria-live="polite" className="jv-announcement">{message}</div>
        {page==="Home"&&<>
          <section className="jv-summary" aria-label="Workspace summary">
            <button onClick={()=>go("Projects")}><span className="jv-summary-icon"><FolderKanban aria-hidden="true"/></span><span><strong>{projects.length}</strong><span>Active projects</span></span><ChevronRight className="jv-arrow" aria-hidden="true"/></button>
            <button onClick={()=>{setTaskFilter("Open");go("Tasks");}}><span className="jv-summary-icon jv-summary-green"><ListTodo aria-hidden="true"/></span><span><strong>{openTasks.length}</strong><span>Open tasks</span></span><ChevronRight className="jv-arrow" aria-hidden="true"/></button>
            <button onClick={()=>go("Meetings")}><span className="jv-summary-icon"><CalendarDays aria-hidden="true"/></span><span><strong>{meetings.filter(m=>m.status!=="Completed").length}</strong><span>Upcoming meetings</span></span><ChevronRight className="jv-arrow" aria-hidden="true"/></button>
          </section>
          <div className="jv-two jv-home-panels"><Panel title="Your projects" action={<button aria-label="View all projects" className="jv-link" onClick={()=>go("Projects")}>View all <ArrowRight size={18} aria-hidden="true"/></button>}>{projects.slice(0,3).map(p=><ProjectRow key={p.id} project={p} onOpen={()=>openProject(p)}/>)}</Panel>
          <Panel title="Tasks needing attention" action={<button aria-label="View all open tasks" className="jv-link" onClick={()=>{setTaskFilter("Open");go("Tasks");}}>View all <ArrowRight size={18} aria-hidden="true"/></button>}>{openTasks.slice(0,3).map(t=><button key={t.title} className="jv-attention-row" onClick={()=>{setTaskFilter("Open");go("Tasks");}}><span className="jv-row-content"><strong>{t.title}</strong><small>{t.project} · {t.owner}</small></span><span className="jv-due"><Status value={t.priority}/><small>{t.due}</small></span><ChevronRight className="jv-arrow" aria-hidden="true"/></button>)}{!openTasks.length&&<Empty message="You have no open sample tasks."/>}</Panel></div>
        </>}
        {page==="Projects"&&(project?projectDetail(project):<>
          <div className="jv-controls"><label>Find a project<input type="search" placeholder="Name, location or project number" value={projectSearch} onChange={e=>setProjectSearch(e.target.value)}/></label><label>Project status<select value={projectStatus} onChange={e=>{setProjectStatus(e.target.value);setSavedView("");}}>{["All","On track","At risk","In review"].map(s=><option key={s}>{s}</option>)}</select></label>
            <label>Saved filters<select value={savedView} onChange={e=>{setSavedView(e.target.value);setProjectStatus(saved.find(v=>v.name===e.target.value)?.status||"All");}}><option value="">All filters</option>{saved.map(v=><option key={v.name}>{v.name}</option>)}</select></label><button className="jv-secondary" onClick={()=>setSaveOpen(v=>!v)}>{saveOpen?"Cancel":"Save filter"}</button>
          </div>
          {saveOpen&&<form className="jv-save-form" onSubmit={e=>{e.preventDefault();saveView();}}><label>Name this filter<input required value={savedName} maxLength={60} onChange={e=>setSavedName(e.target.value)} placeholder="e.g. At-risk projects"/></label><button className="jv-primary" type="submit">Save</button></form>}
          <p className="jv-results">{projectRows.length} {projectRows.length===1?"project":"projects"}</p>
          <div className="jv-project-list">{projectRows.map(p=><button key={p.id} className="jv-project-card" onClick={()=>openProject(p)}><span className="jv-card-top jv-photo-card-top"><ProjectVisual project={p} cover/><span className="jv-card-photo-status"><Status value={p.status}/></span></span><strong>{p.name}</strong><span className="jv-location"><MapPin size={17} aria-hidden="true"/>{p.location}</span><span className="jv-muted">{p.id} · {p.stage}</span><span className="jv-card-progress"><span>Progress</span><strong>{p.progress}%</strong></span><Progress value={p.progress}/><span className="jv-card-bottom"><span>Lead: {p.lead}</span><span>Open project <ArrowRight size={18} aria-hidden="true"/></span></span></button>)}</div>
          {!projectRows.length&&<Empty message="No projects match your search." reset={clearProjects}/>}
        </>)}
        {page==="Documents"&&<>
          <div className="jv-controls"><label>Find a document<input type="search" placeholder="Document name, code or project" value={docSearch} onChange={e=>setDocSearch(e.target.value)}/></label><label>Approval status<select value={docStatus} onChange={e=>setDocStatus(e.target.value)}>{["All","Approved","In review","Pending approval","Draft"].map(s=><option key={s}>{s}</option>)}</select></label><button className="jv-secondary" onClick={clearDocuments}>Clear filters</button></div>
          <Panel title={docRows.length+" "+(docRows.length===1?"document":"documents")}>{docRows.map(d=><DocumentRow key={d.code} document={d} onOpen={()=>openDocument(d)}/>)}{!docRows.length&&<Empty message="No documents match your search." reset={clearDocuments}/>}</Panel>
        </>}
        {page==="Tasks"&&<>
          <div className="jv-controls"><label>Show tasks<select ref={taskFilterRef} value={taskFilter} onChange={e=>setTaskFilter(e.target.value)}>{["Open","Completed","All"].map(s=><option key={s}>{s}</option>)}</select></label></div>
          <Panel title={taskFilter==="Open"?"Open tasks":taskFilter==="Completed"?"Completed tasks":"All tasks"}>{taskRows.map(t=><div className={"jv-task-row"+(done.includes(t.title)?" complete":"")} key={t.title}><label className="jv-task-check"><input type="checkbox" checked={done.includes(t.title)} onChange={()=>toggleTask(t.title)}/><span className="jv-row-content"><strong>{t.title}</strong><small>{t.project} · {t.owner}</small></span></label><Status value={done.includes(t.title)?"Completed":t.priority}/><span className="jv-task-date">Due: {t.due}</span></div>)}{!taskRows.length&&<Empty message={taskFilter==="Open"?"No open tasks. You are up to date.":"No tasks in this view."}/>}</Panel>
          <p className="jv-help">Sample task changes are saved on this device only.</p>
        </>}
        {page==="Meetings"&&<>
          <div className="jv-controls"><label>Meeting status<select value={meetingFilter} onChange={e=>setMeetingFilter(e.target.value)}>{["All","Upcoming","Completed"].map(s=><option key={s}>{s}</option>)}</select></label></div>
          <Panel title="Project meetings">{meetingRows.map(m=><div className="jv-data-row jv-meeting-row" key={m.title}><span className="jv-date"><strong>{m.date.split(" ")[0]}</strong><small>{m.date.split(" ")[1]}</small></span><span className="jv-row-content"><strong>{m.title}</strong><small>{m.project} · {m.time}</small></span><Status value={m.status}/></div>)}{!meetingRows.length&&<Empty message="No meetings in this view."/>}</Panel>
        </>}
        {page==="Team"&&<Panel title="Project team directory"><People/></Panel>}
        {page==="Governance"&&<div className="jv-two"><Panel title="Recent activity">{events.map(([name,action,subject,time])=><div className="jv-data-row" key={name+subject}><span className="jv-icon-block"><Activity aria-hidden="true"/></span><span className="jv-row-content"><strong>{name} {action}</strong><small>{subject}</small></span><small>{time}</small></div>)}</Panel><Panel title="Information access levels">{["Site team","Coordinators","Discipline leads","Project leadership"].map((label,i)=><div className="jv-data-row" key={label}><span className="jv-row-content"><strong>{label}</strong><small>Level {i+1}</small></span></div>)}<p className="jv-help">Only operational classifications are shown here. Higher-level permissions are managed separately. These classifications are illustrative. Live access is governed by the authenticated workspace.</p></Panel></div>}
        <footer className="jv-footer"><span className="jv-footer-brand"><Image src="/icon.svg" alt="" width={24} height={24} unoptimized/> JuulVision</span><span>{preview ? "Design preview · Sample data & illustrative images · No live access" : "Demonstration workspace · Sample data & illustrative images"}</span></footer>
      </main>
    </div>
    <dialog ref={settingsRef} className="jv-dialog jv-settings-dialog" aria-labelledby="jv-settings-title" onCancel={e=>{e.preventDefault();setSettingsOpen(false);}}>
      <div className="jv-dialog-heading"><div><h2 id="jv-settings-title">Workspace settings</h2><p>Choose a display that is comfortable for you.</p></div><button className="jv-secondary" onClick={()=>setSettingsOpen(false)}><X size={19} aria-hidden="true"/> Close</button></div>
      <div className="jv-dialog-body">
        <fieldset><legend>Appearance</legend><div className="jv-setting-options">{(["light","blue","dark"] as Theme[]).map(t=><label className={"jv-choice "+(theme===t?"selected":"")} key={t}><input type="radio" name="theme" checked={theme===t} onChange={()=>setTheme(t)}/><span className={"jv-theme-swatch "+t}/>{t==="light"?"Light":t==="blue"?"Blue":"Dark"}</label>)}</div></fieldset>
        <fieldset><legend>Text size</legend><div className="jv-setting-options">{(["standard","large"] as TextSize[]).map(s=><label className={"jv-choice "+(textSize===s?"selected":"")} key={s}><input type="radio" name="text-size" checked={textSize===s} onChange={()=>setTextSize(s)}/>{s==="large"?"Large text":"Standard text"}</label>)}</div></fieldset>
        <label className="jv-role-label">Demo role<select value={role} onChange={e=>changeRole(e.target.value as Role)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label><p className="jv-help">Role selection previews operational screens. It is not an authentication or access-control feature.</p>
        <p className="jv-help">Display settings are remembered on this device.</p>
      </div><div className="jv-dialog-footer"><button className="jv-primary" onClick={()=>setSettingsOpen(false)}>Done</button></div>
    </dialog>
    {document&&<DocumentDialog document={document} onClose={closeDocument}/>}
  </div>;
}

