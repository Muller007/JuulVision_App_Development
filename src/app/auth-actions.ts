"use server";
import { handleLogin, handleSignOut } from "../../packages/authentication/src/server";
import type { LoginState } from "../../packages/authentication/src";
export async function login(_previous: LoginState, formData: FormData) { return handleLogin("main", formData); }
export async function signOut() { return handleSignOut(); }
