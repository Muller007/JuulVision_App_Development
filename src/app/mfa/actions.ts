"use server";
import { startEnrollment, verifyMfa, type EnrollmentState } from "@juulvision/authentication/mfa";
export async function enroll(previous:EnrollmentState,form:FormData){return startEnrollment("main",previous,form);}
export async function verify(form:FormData){await verifyMfa("main",form);}
