"use server";
import { requireAppAccess } from "@juulvision/authentication/server";
import { mainRoles, type MainRole } from "@juulvision/authentication/registration";
import { redirect } from "next/navigation";
export async function decide(form:FormData) {
  const {client,userId}=await requireAppAccess("main");
  const admin=await client.from("juulvision_registration_admins").select("user_id").eq("user_id",userId).maybeSingle();
  if (admin.error||!admin.data) redirect("/");
  const target=form.get("user_id"),decision=form.get("decision"),role=form.get("role");
  if(typeof target!=="string"||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target)) || !["approved","rejected"].includes(String(decision)) || (decision==="approved"&&!mainRoles.includes(role as MainRole))) redirect("/admin/registrations?reason=decision-failed");
  const {error}=await client.rpc("juulvision_decide_registration",{target_user:target,decision,assigned_role:decision==="approved"?role:null});
  redirect("/admin/registrations?reason="+(error?"decision-failed":"decision-saved"));
}
