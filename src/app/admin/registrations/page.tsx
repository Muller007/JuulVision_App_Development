import { requireAppAccess } from "@juulvision/authentication/server";
import { mainRoles, roleLabels, type MainRole } from "@juulvision/authentication/registration";
import { Notice } from "@juulvision/authentication/ui";
import { redirect } from "next/navigation";
import { decide } from "./actions";
import { signOut } from "../../auth-actions";
import "./registrations.css";
export const dynamic="force-dynamic";
type Request={user_id:string;email:string;full_name:string;company:string;job_title:string;requested_role:MainRole;status:"pending"|"approved"|"rejected";created_at:string;decided_at:string|null;approved_role:MainRole|null};
export default async function Registrations({searchParams}:{searchParams:Promise<{reason?:string|string[];status?:string}>}) {
  const {client,userId}=await requireAppAccess("main");
  const admin=await client.from("juulvision_registration_admins").select("user_id").eq("user_id",userId).maybeSingle();
  if(admin.error||!admin.data)redirect("/");
  const {reason,status}=await searchParams;
  const filter=status==="approved"||status==="rejected"?status:"pending";
  const {data,error}=await client.from("juulvision_registration_requests").select("user_id,email,full_name,company,job_title,requested_role,status,created_at,decided_at,approved_role").eq("status",filter).order("created_at",{ascending:filter==="pending"}).limit(100);
  const requests=(data||[]) as Request[];
  return <main className="jv-registration-admin">
    <header><div><img src="/icon.svg" width="40" height="40" alt=""/><strong>JuulVision</strong></div><nav><a href="/">Main workspace</a><form action={signOut}><button>Sign out</button></form></nav></header>
    <section className="jv-registration-content"><h1>Account approvals</h1><p>Review verified applicants and assign Main App access. Executive access and project assignment are managed separately.</p>
    <Notice reason={reason}/>
    <nav className="jv-registration-tabs" aria-label="Request status">{["pending","approved","rejected"].map(s=><a key={s} href={"/admin/registrations?status="+s} aria-current={filter===s?"page":undefined}>{s[0].toUpperCase()+s.slice(1)}</a>)}</nav>
    {error?<p role="alert">Requests could not be loaded. Refresh or contact your administrator.</p>:requests.length===0?<div className="jv-registration-empty">No {filter} requests.</div>:requests.map(r=><article key={r.user_id} className="jv-registration-card"><div><h2>{r.full_name}</h2><p>{r.job_title} · {r.company}</p><p>{r.email}</p><p>Requested: <strong>{roleLabels[r.requested_role]}</strong> · {new Date(r.created_at).toLocaleDateString("en-GB",{timeZone:"UTC"})}</p></div>
      {r.status==="pending"?<form action={decide}><input type="hidden" name="user_id" value={r.user_id}/><label htmlFor={"role-"+r.user_id}>Assign role</label><select name="role" id={"role-"+r.user_id} defaultValue={r.requested_role}>{mainRoles.map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select><div className="jv-registration-buttons"><button name="decision" value="approved">Approve</button><button className="reject" name="decision" value="rejected">Reject</button></div></form>:<div className="jv-registration-status">{r.status==="approved"?"Approved: "+roleLabels[r.approved_role!]:"Rejected"}{r.decided_at&&<p>{new Date(r.decided_at).toLocaleDateString("en-GB",{timeZone:"UTC"})}</p>}</div>}
    </article>)}
    {requests.length===100&&<p>Showing the first 100 matching requests. Complete pending decisions to load more.</p>}
    </section></main>;
}
