"use server";
import { passwordSignIn, passwordSignOut, passwordResetRequest, passwordUpdate, registerMainAccount } from "@juulvision/authentication/server";
export async function signIn(form: FormData) { await passwordSignIn("main", form); }
export async function signOut() { await passwordSignOut("main"); }
export async function resetPassword(form: FormData) { await passwordResetRequest("main", form); }
export async function updatePassword(form: FormData) { await passwordUpdate("main", form); }

export async function register(form: FormData) { await registerMainAccount(form); }
