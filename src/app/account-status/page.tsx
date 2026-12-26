import { redirect } from "next/navigation";
import { requireVerifiedIdentity } from "@juulvision/authentication/server";
import { registrationDetails, registrationEnabled } from "@juulvision/authentication/registration";
import { AuthShell, Notice, RegistrationFields } from "@juulvision/authentication/ui";
import { signOut } from "../auth-actions";
import { submitRegistration } from "./actions";
export const dynamic="force-dynamic";
export default async function AccountStatus({searchParams}:{searchParams:Promise<{reason?:string|string[]}>}) {
  const {client,user}=await requireVerifiedIdentity("main");
  const {reason}=await searchParams;
  const grant=await client.from("juulvision_app_access").select("user_id").eq("user_id",user.id).eq("surface","main").maybeSingle();
  if (grant.data) redirect("/");
  const {data,error}=await client.from("juulvision_registration_requests").select("status,requested_role,approved_role").eq("user_id",user.id).maybeSingle();
  const unavailable=!!error||!!grant.error;
  const heading=unavailable?"Unable to check access":data?.status==="pending"?"Approval pending":data?.status==="rejected"?"Request not approved":data?.status==="approved"?"Access unavailable":"Request Main App access";
  return <AuthShell surface="main">
    <h1>{heading}</h1><p>{user.email}</p><Notice reason={reason}/>
    {unavailable?<p>Please try again or contact your administrator.</p>:data?.status==="pending"?<p>Your email is verified and your request is with an administrator. Return here after approval to access the workspace.</p>:data?.status==="rejected"?<p>Your request was not approved. Contact your administrator if you need further assistance.</p>:data?.status==="approved"?<p>Your request was approved previously, but access is not currently granted. Contact your administrator.</p>:registrationEnabled()?<form action={submitRegistration} className="jv-auth-form"><RegistrationFields defaults={registrationDetails(user.user_metadata)||{}}/><button type="submit">Submit access request</button></form>:<p>Public registration is not yet open. Contact your administrator for access.</p>}
    <div className="jv-auth-actions"><a className="jv-auth-link" href="/account-status">Check again</a><form action={signOut} className="jv-auth-signout"><button type="submit">Sign out</button></form></div>
  </AuthShell>;
}
