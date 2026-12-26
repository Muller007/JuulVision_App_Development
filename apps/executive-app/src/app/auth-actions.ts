"use server";
import { passwordSignIn, passwordSignOut, passwordResetRequest, passwordUpdate } from "@juulvision/authentication/server";
export async function signIn(form: FormData) { await passwordSignIn("executive", form); }
export async function signOut() { await passwordSignOut("executive"); }
export async function resetPassword(form: FormData) { await passwordResetRequest("executive", form); }
export async function updatePassword(form: FormData) { await passwordUpdate("executive", form); }
