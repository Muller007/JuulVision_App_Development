"use server";
import { requireVerifiedIdentity } from "@juulvision/authentication/server";
import { registrationDetails, registrationEnabled } from "@juulvision/authentication/registration";
import { redirect } from "next/navigation";
export async function submitRegistration(form: FormData) {
  const {client,user}=await requireVerifiedIdentity("main");
  if (!registrationEnabled()) redirect("/account-status?reason=closed");
  const details=registrationDetails(Object.fromEntries(form));
  if (!details) redirect("/account-status?reason=invalid");
  const {error}=await client.from("juulvision_registration_requests").insert({user_id:user.id,email:user.email,...details});
  if (error && error.code !== "23505") redirect("/account-status?reason=request-failed");
  redirect("/account-status?reason=request-saved");
}
