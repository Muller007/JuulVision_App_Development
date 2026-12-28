"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { executiveBanner, projectPhoto } from "../../../../assets/sample-projects/photos";
import { Activity, AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronRight, FileCheck2, LayoutDashboard, MapPin, Menu, Settings2, ShieldCheck, X } from "lucide-react";

type Page = "Overview" | "Portfolio" | "Risks" | "Decisions" | "Activity";
type Theme = "light" | "blue" | "dark";
type Size = "standard" | "large";
type Project = {id:string;name:string;location:string;stage:string;status:"On track"|"At risk"|"In review";progress:number;budget:string;forecast:string;lead:string;target:string};
const projects:Project[] = [
  {id:"JV-024",name:"Limassol Marina Residences",location:"Limassol, Cyprus",stage:"Construction",status:"On track",progress:72,budget:"€48.2M",forecast:"€47.8M",lead:"E. Nicolaou",target:"30 Sep 2027"},
  {id:"JV-021",name:"North Quay Commercial Tower",location:"Cape Town, South Africa",stage:"Design development",status:"At risk",progress:46,budget:"R 186M",forecast:"R 194M",lead:"A. Petersen",target:"18 Dec 2027"},
  {id:"JV-019",name:"Greenpoint Urban Renewal",location:"Johannesburg, South Africa",stage:"Procurement",status:"On track",progress:61,budget:"R 92M",forecast:"R 90.6M",lead:"M. Dlamini",target:"12 Mar 2027"},
  {id:"JV-016",name:"Westlake Logistics Park",location:"Durban, South Africa",stage:"Handover",status:"In review",progress:91,budget:"R 74M",forecast:"R 73.5M",lead:"S. Naidoo",target:"15 Jan 2027"},
];
const risks = [
  {id:"R-014",title:"Forecast cost exceeds approved budget",project:"North Quay Commercial Tower",severity:"High",owner:"Commercial team",status:"Escalated",next:"Review the cost forecast and mitigation options at the next leadership meeting."},
  {id:"R-018",title:"Long-lead structural materials",project:"Limassol Marina Residences",severity:"High",owner:"Procurement team",status:"Under review",next:"Confirm alternative suppliers, lead times and delivery commitments."},
  {id:"R-022",title:"Handover documentation outstanding",project:"Westlake Logistics Park",severity:"Medium",owner:"Project manager",status:"Monitoring",next:"Verify the final commissioning documents before handover."},
];
const decisions = [
  {id:"D-014",title:"Review variation order 014",project:"North Quay Commercial Tower",owner:"Commercial team",due:"28 Dec 2026",status:"Pending review",context:"Review the illustrative cost impact before recording an approval decision."},
  {id:"D-027",title:"Basement coordination revision",project:"Limassol Marina Residences",owner:"Design team",due:"28 Dec 2026",status:"In review",context:"Review the revised coordination package and identify any delivery implications."},
  {id:"D-026",title:"Procurement package sequencing",project:"Greenpoint Urban Renewal",owner:"Procurement team",due:"31 Dec 2026",status:"Recorded",context:"The sample decision register records the proposed procurement sequence."},
];
const activities = [
  {id:"A-001",title:"Master plan approved",project:"Limassol Marina Residences",actor:"Eleni Nicolaou",time:"Sample · 09:42",type:"Document"},
  {id:"A-002",title:"Site safety method statement viewed",project:"Greenpoint Urban Renewal",actor:"Kabelo Moyo",time:"Sample · 09:18",type:"Document"},
  {id:"A-003",title:"Site change raised: revised rebar schedule",project:"Limassol Marina Residences",actor:"Andreas Petersen",time:"Sample · 08:56",type:"Change"},
  {id:"A-004",title:"Procurement programme updated",project:"Greenpoint Urban Renewal",actor:"Project team",time:"Sample · 08:15",type:"Programme"},
];
const navigation = [
  {name:"Overview",icon:LayoutDashboard},
  {name:"Portfolio",icon:BriefcaseBusiness},
  {name:"Risks",icon:AlertTriangle},
  {name:"Decisions",icon:FileCheck2},
  {name:"Activity",icon:Activity},
] as const;
const subtitles:Record<Page,string> = {
  Overview:"A clear picture of portfolio delivery and matters requiring leadership attention.",
  Portfolio:"Review project health, progress and financial forecasts.",
  Risks:"See project risks that require monitoring or leadership intervention.",
  Decisions:"Review the sample decision register and upcoming reviews.",
  Activity:"See the operational events that will become available through the shared platform.",
};
function Status({value}:{value:string}) {
  const tone=["On track","Recorded","Completed"].includes(value)?"good":["High","Escalated","At risk"].includes(value)?"danger":["Medium","In review","Pending review","Under review"].includes(value)?"warning":"info";
  return <span className={"ex-status "+tone}>{value}</span>;
}
function Progress({value,label}:{value:number;label:string}) {
  return <div className="ex-progress" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{width:value+"%"}}/></div>;
}
function Panel({title,action,children}:{title:string;action?:React.ReactNode;children:React.ReactNode}) {
  return <section className="ex-panel"><div className="ex-panel-head"><h2>{title}</h2>{action}</div>{children}</section>;
}
function Empty({message,reset}:{message:string;reset?:()=>void}) {
  return <div className="ex-empty"><p>{message}</p>{reset&&<button className="ex-secondary" onClick={reset}>Clear filters</button>}</div>;
}
function ProjectVisual({project,cover=false}:{project:Project;cover?:boolean}) {
  const photo=projectPhoto(project.id);
  return <span className={cover?"ex-project-photo ex-project-cover":"ex-project-photo ex-project-thumb"} aria-hidden="true">
    {photo?<Image src={photo} alt="" fill unoptimized sizes={cover?"(max-width: 880px) 100vw, 50vw":"72px"}/>:<BriefcaseBusiness/>}
  </span>;
}
function ProjectCard({project:p}:{project:Project}) {
  return <article className="ex-project-card">
    <div className="ex-card-top ex-photo-card-top"><ProjectVisual project={p} cover/><span className="ex-card-photo-status"><Status value={p.status}/></span></div>
    <h2>{p.name}</h2><p className="ex-location"><MapPin size={17} aria-hidden="true"/>{p.location}</p><p className="ex-muted">{p.id} · {p.stage}</p>
    <div className="ex-progress-label"><span>Delivery progress</span><strong>{p.progress}%</strong></div><Progress value={p.progress} label={p.name+" progress"}/>
    <dl className="ex-project-finance"><div><dt>Approved budget</dt><dd>{p.budget}</dd></div><div><dt>Forecast</dt><dd>{p.forecast}</dd></div></dl>
    <details className="ex-details"><summary>Project details <ChevronRight size={19} aria-hidden="true"/></summary><div><p>Project lead <strong>{p.lead}</strong></p><p>Target date <strong>{p.target}</strong></p></div></details>
  </article>;
}
function OverviewProjectRow({project:p,onOpen}:{project:Project;onOpen:()=>void}) {
  return <button className="ex-portfolio-row" type="button" onClick={onOpen}>
    <ProjectVisual project={p}/>
    <span className="ex-row-content"><strong>{p.name}</strong><small>{p.location}</small></span>
    <Status value={p.status}/>
    <span className="ex-portfolio-progress"><Progress value={p.progress} label={p.name+" progress"}/><strong>{p.progress}%</strong></span>
    <small className="ex-portfolio-target">Target: {p.target}</small>
  </button>;
}
function ActivityList({items}:{items:typeof activities}) {
  return <div className="ex-list">{items.map(a=><article className="ex-activity-row" key={a.id}><span className="ex-icon-block"><Activity size={21} aria-hidden="true"/></span><span className="ex-row-content"><strong>{a.title}</strong><small>{a.project} · {a.actor}</small></span><span className="ex-type">{a.type}</span><small className="ex-time">{a.time}</small></article>)}</div>;
}

type ExecutiveProps = { preview: true; signOut?: never } | { preview?: false; signOut: () => Promise<void> };
export default function ExecutiveDashboard({ signOut, preview = false }: ExecutiveProps){
  const storageKey = preview ? "jv-design-preview-executive-v1" : "jv-executive-display-v1";
  const [page,setPage]=useState<Page>("Overview");
  const [theme,setTheme]=useState<Theme>("light");
  const [size,setSize]=useState<Size>("standard");
  const [loaded,setLoaded]=useState(false);
  const [mobile,setMobile]=useState(false);
  const [settings,setSettings]=useState(false);
  const [projectFilter,setProjectFilter]=useState("All");
  const [projectQuery,setProjectQuery]=useState("");
  const [riskFilter,setRiskFilter]=useState("All");
  const [decisionFilter,setDecisionFilter]=useState("All");
  const [activityFilter,setActivityFilter]=useState("All");
  const heading=useRef<HTMLHeadingElement>(null);
  const settingsDialog=useRef<HTMLDialogElement>(null);
  const settingsButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    try{const p=JSON.parse(localStorage.getItem(storageKey)||"{}");if(["light","blue","dark"].includes(p.theme))setTheme(p.theme);if(["standard","large"].includes(p.size))setSize(p.size);}catch{}
    setLoaded(true);
  },[storageKey]);
  useEffect(()=>{if(loaded)try{localStorage.setItem(storageKey,JSON.stringify({theme,size}));}catch{}},[loaded,theme,size,storageKey]);
  useEffect(()=>{const d=settingsDialog.current;if(settings&&!d?.open)d?.showModal();if(!settings&&d?.open){d.close();settingsButton.current?.focus();}},[settings]);
  const go=(destination:Page)=>{setPage(destination);setMobile(false);window.requestAnimationFrame(()=>{heading.current?.focus();heading.current?.scrollIntoView({block:"start",behavior:"auto"});});};
  const onTrack=projects.filter(p=>p.status==="On track").length;
  const high=risks.filter(r=>r.severity==="High").length;
  const pending=decisions.filter(d=>d.status!=="Recorded").length;
  const shownProjects=projects.filter(p=>(projectFilter==="All"||p.status===projectFilter)&&[p.name,p.id,p.location,p.lead].join(" ").toLowerCase().includes(projectQuery.trim().toLowerCase()));
  const shownRisks=risks.filter(r=>riskFilter==="All"||r.severity===riskFilter);
  const shownDecisions=decisions.filter(d=>decisionFilter==="All"||d.status===decisionFilter);
  const shownActivities=activities.filter(a=>activityFilter==="All"||a.type===activityFilter);
  const clearProjects=()=>{setProjectFilter("All");setProjectQuery("");};
  const openPortfolio=(filter="All")=>{setProjectFilter(filter);setProjectQuery("");go("Portfolio");};
  const openProject=(project:Project)=>{setProjectFilter("All");setProjectQuery(project.id);go("Portfolio");};
  const openRisks=(filter="All")=>{setRiskFilter(filter);go("Risks");};
  const openDecisions=()=>{setDecisionFilter("All");go("Decisions");};
  const openActivity=()=>{setActivityFilter("All");go("Activity");};
  return <div className={"ex-shell ex-theme-"+theme+" ex-text-"+size}>
    <a href="#ex-main" className="ex-skip">Skip to content</a>
    <aside className={"ex-sidebar"+(mobile?" open":"")}>
      <div className="ex-brand">
        <Image src="/icon.svg" width={46} height={46} alt="" unoptimized priority/>
        <span><strong>Juul<span>Vision</span></strong><small>Executive workspace</small></span>
        <button className="ex-mobile-toggle" onClick={()=>setMobile(v=>!v)} aria-controls="ex-nav" aria-expanded={mobile}><Menu size={22} aria-hidden="true"/> Menu</button>
      </div>
      <nav className="ex-nav" id="ex-nav" aria-label="Executive navigation">
        {navigation.map(({name,icon:Icon})=><button key={name} aria-current={page===name?"page":undefined} className={"ex-nav-item"+(page===name?" active":"")} onClick={()=>{if(name==="Portfolio")openPortfolio();else if(name==="Risks")openRisks();else if(name==="Decisions")openDecisions();else if(name==="Activity")openActivity();else go(name);}}><Icon size={22} aria-hidden="true"/><span>{name==="Activity"?"Activity centre":name==="Risks"?"Risks & escalations":name}</span>{name==="Risks"&&<span className="ex-nav-count">{high}</span>}{name==="Decisions"&&<span className="ex-nav-count">{pending}</span>}</button>)}
        <div className="ex-nav-divider"/>
        <button className="ex-nav-item" onClick={()=>{setSettings(true);setMobile(false);}}><Settings2 size={22} aria-hidden="true"/> <span>Settings</span></button>
      </nav>
      <div className="ex-sidebar-bottom"><span className="ex-secure-icon"><ShieldCheck size={21} aria-hidden="true"/></span><span><strong>Executive workspace</strong><small>{preview ? "Design preview · Sample data" : "Signed-in workspace · Demo data"}</small></span></div>
    </aside>
    <div className="ex-content">
      <header className="ex-topbar"><span>Leadership & oversight</span><div><span className="ex-demo"><span/> {preview ? "Design preview · Sample data" : "Demo data"}</span>{!preview&&<><a className="ex-top-link" href="/live-projects">Live oversight</a><form action={signOut} className="jv-auth-signout"><button type="submit">Sign out</button></form></>}<button ref={settingsButton} className="ex-text-button" onClick={()=>setSettings(true)}><Settings2 size={20} aria-hidden="true"/> Display settings</button></div></header>
      <main className="ex-main" id="ex-main">
        <div className={"ex-heading"+(page==="Overview"?" ex-photo-heading":"")}>
          {page==="Overview"&&<Image src={executiveBanner} alt="" fill priority unoptimized className="ex-heading-photo" sizes="(max-width: 760px) 100vw, 75vw"/>}
          <div className="ex-heading-copy"><h1 tabIndex={-1} ref={heading}>{page==="Overview"?"Executive overview":page==="Risks"?"Risks & escalations":page==="Activity"?"Activity centre":page}</h1><p>{subtitles[page]}</p></div>{page==="Overview"&&<button className="ex-primary" onClick={()=>openPortfolio()}>View portfolio <ArrowRight size={18} aria-hidden="true"/></button>}</div>
        {page==="Overview"&&<>
          <section className="ex-metrics" aria-label="Portfolio indicators">
            <button className="ex-metric" onClick={()=>openPortfolio()}><span className="ex-icon-block"><BriefcaseBusiness aria-hidden="true"/></span><strong>{projects.length}</strong><span>Active projects</span><small>View portfolio <ChevronRight size={15}/></small></button>
            <button className="ex-metric" onClick={()=>openPortfolio("On track")}><span className="ex-icon-block ex-good-icon"><CheckCircle2 aria-hidden="true"/></span><strong>{onTrack}</strong><span>Projects on track</span><small>{Math.round(onTrack/projects.length*100)}% of portfolio <ChevronRight size={15}/></small></button>
            <button className="ex-metric" onClick={()=>openRisks("High")}><span className="ex-icon-block ex-risk-icon"><AlertTriangle aria-hidden="true"/></span><strong>{high}</strong><span>High-priority risks</span><small>Needs attention <ChevronRight size={15}/></small></button>
            <button className="ex-metric" onClick={openDecisions}><span className="ex-icon-block"><FileCheck2 aria-hidden="true"/></span><strong>{pending}</strong><span>Pending decisions</span><small>Review register <ChevronRight size={15}/></small></button>
          </section>
          <div className="ex-two ex-priority-panels">
            <Panel title="Project portfolio" action={<button className="ex-link" onClick={()=>openPortfolio()}>View projects <ArrowRight size={18}/></button>}>
              {projects.map(p=><OverviewProjectRow key={p.id} project={p} onOpen={()=>openProject(p)}/>)}
            </Panel>
            <Panel title="Leadership attention" action={<button className="ex-link" onClick={()=>openRisks()}>View risks <ArrowRight size={18}/></button>}>
              {risks.filter(r=>r.severity==="High").map(r=><button className="ex-action-row" key={r.id} onClick={()=>openRisks("High")}><span className="ex-icon-block ex-risk-icon"><AlertTriangle size={21} aria-hidden="true"/></span><span className="ex-row-content"><strong>{r.title}</strong><small>{r.project}</small></span><Status value={r.severity}/><ChevronRight className="ex-chevron" size={18}/></button>)}
              <button className="ex-action-row" onClick={openDecisions}><span className="ex-icon-block"><FileCheck2 size={21}/></span><span className="ex-row-content"><strong>{pending} decisions awaiting review</strong><small>Review the decision register</small></span><ChevronRight className="ex-chevron" size={18}/></button>
            </Panel>
          </div>
          <Panel title="Recent operational activity" action={<button className="ex-link" onClick={openActivity}>View activity <ArrowRight size={18}/></button>}><ActivityList items={activities.slice(0,3)}/></Panel>
        </>}
        {page==="Portfolio"&&<>
          <div className="ex-controls"><label>Find a project<input type="search" value={projectQuery} onChange={e=>setProjectQuery(e.target.value)} placeholder="Name, number or location"/></label><label>Project status<select value={projectFilter} onChange={e=>setProjectFilter(e.target.value)}>{["All","On track","At risk","In review"].map(s=><option key={s}>{s}</option>)}</select></label><button className="ex-secondary" onClick={clearProjects}>Clear filters</button></div>
          <p className="ex-results">{shownProjects.length} {shownProjects.length===1?"project":"projects"} · Sample portfolio</p><div className="ex-project-grid">{shownProjects.map(p=><ProjectCard key={p.id} project={p}/>)}</div>{!shownProjects.length&&<Empty message="No projects match your search." reset={clearProjects}/>}
          <p className="ex-help">Budgets and forecasts are illustrative and remain in their original currencies.</p>
        </>}
        {page==="Risks"&&<>
          <div className="ex-controls"><label>Priority<select value={riskFilter} onChange={e=>setRiskFilter(e.target.value)}>{["All","High","Medium","Low"].map(s=><option key={s}>{s}</option>)}</select></label><button className="ex-secondary" onClick={()=>setRiskFilter("All")}>Clear filter</button></div>
          <div className="ex-record-list">{shownRisks.map(r=><article className="ex-record" key={r.id}><div className="ex-record-head"><span className={"ex-icon-block "+(r.severity==="High"?"ex-risk-icon":"")}><AlertTriangle aria-hidden="true"/></span><span className="ex-row-content"><small>{r.id} · {r.project}</small><h2>{r.title}</h2></span><Status value={r.severity}/></div><dl className="ex-record-meta"><div><dt>Risk owner</dt><dd>{r.owner}</dd></div><div><dt>Status</dt><dd><Status value={r.status}/></dd></div></dl><div className="ex-next"><strong>Recommended follow-up</strong><p>{r.next}</p></div></article>)}</div>
          {!shownRisks.length&&<Empty message="No sample risks at this priority." reset={()=>setRiskFilter("All")}/>}
        </>}
        {page==="Decisions"&&<>
          <div className="ex-controls"><label>Review status<select value={decisionFilter} onChange={e=>setDecisionFilter(e.target.value)}>{["All","Pending review","In review","Recorded"].map(s=><option key={s}>{s}</option>)}</select></label><button className="ex-secondary" onClick={()=>setDecisionFilter("All")}>Clear filter</button></div>
          <div className="ex-record-list">{shownDecisions.map(d=><article className="ex-record" key={d.id}><div className="ex-record-head"><span className="ex-icon-block"><FileCheck2 aria-hidden="true"/></span><span className="ex-row-content"><small>{d.id} · {d.project}</small><h2>{d.title}</h2></span><Status value={d.status}/></div><dl className="ex-record-meta"><div><dt>Responsible team</dt><dd>{d.owner}</dd></div><div><dt>Review date</dt><dd>{d.due}</dd></div></dl><div className="ex-next"><strong>Decision context</strong><p>{d.context}</p></div></article>)}</div>
          {!shownDecisions.length&&<Empty message="No decisions match this filter." reset={()=>setDecisionFilter("All")}/>}
          <p className="ex-help"><ShieldCheck size={20} aria-hidden="true"/> Actual approvals and decisions will require authenticated access and secure database integration.</p>
        </>}
        {page==="Activity"&&<>
          <div className="ex-controls"><label>Activity type<select value={activityFilter} onChange={e=>setActivityFilter(e.target.value)}>{["All","Document","Change","Programme"].map(s=><option key={s}>{s}</option>)}</select></label><button className="ex-secondary" onClick={()=>setActivityFilter("All")}>Clear filter</button></div>
          <Panel title="Operational activity register"><ActivityList items={shownActivities}/>{!shownActivities.length&&<Empty message="No activity matches this filter." reset={()=>setActivityFilter("All")}/>}</Panel>
          <p className="ex-help"><ShieldCheck size={20} aria-hidden="true"/> Illustrative events only. Use the authenticated live oversight workspace to view real project activity.</p>
        </>}
        <footer className="ex-footer"><span><Image src="/icon.svg" alt="" width={25} height={25} unoptimized/> JuulVision Executive</span><span>{preview ? "Design preview · Sample data & illustrative images · No live access" : "Demonstration workspace · Sample data & illustrative images"}</span></footer>
      </main>
    </div>
    <dialog ref={settingsDialog} className="ex-dialog" aria-labelledby="ex-settings-title" onCancel={e=>{e.preventDefault();setSettings(false);}}>
      <div className="ex-dialog-head"><div><h2 id="ex-settings-title">Display settings</h2><p>Choose a comfortable appearance and text size.</p></div><button className="ex-secondary" onClick={()=>setSettings(false)}><X size={18} aria-hidden="true"/> Close</button></div>
      <div className="ex-dialog-body"><fieldset><legend>Appearance</legend><div className="ex-options">{(["light","blue","dark"] as Theme[]).map(t=><label key={t} className={"ex-choice"+(theme===t?" selected":"")}><input name="ex-theme" type="radio" checked={theme===t} onChange={()=>setTheme(t)}/><span className={"ex-swatch "+t}/>{t==="light"?"Light":t==="blue"?"Blue":"Dark"}</label>)}</div></fieldset>
      <fieldset><legend>Text size</legend><div className="ex-options">{(["standard","large"] as Size[]).map(v=><label key={v} className={"ex-choice"+(size===v?" selected":"")}><input type="radio" name="ex-size" checked={size===v} onChange={()=>setSize(v)}/>{v==="standard"?"Standard text":"Large text"}</label>)}</div></fieldset><p className="ex-muted">Preferences are remembered on this device.</p></div>
      <div className="ex-dialog-footer"><button className="ex-primary" onClick={()=>setSettings(false)}>Done</button></div>
    </dialog>
  </div>
}
