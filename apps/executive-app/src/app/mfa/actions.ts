"use server";
import { startEnrollment, verifyMfa, type EnrollmentState } from "@juulvision/authentication/mfa";
export async function enroll(previous:EnrollmentState,form:FormData){return startEnrollment("executive",previous,form);}
export async function verify(form:FormData){await verifyMfa("executive",form);}
