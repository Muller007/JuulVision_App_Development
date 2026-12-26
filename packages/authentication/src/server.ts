import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { authConfig, cookieOptions, appOrigin } from "./config";
import { checkAccess } from "./access";
import type { AppSurface } from "./index";

/** Call for each request, never retain a user client at module scope. */
export async function createAppClient(surface: AppSurface) {
  const config = authConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: cookieOptions(surface),
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try { values.forEach(({ name, value, options }) => jar.set(name, value, options)); }
        catch { /* Read-only Server Components: middleware refreshes writable cookies. */ }
      },
    },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export function isAuthConfigured() { return Boolean(authConfig()); }

function login(reason: string): never { redirect("/login?reason=" + reason); }

/** Always discard the app's browser cookies, even if the provider is temporarily unreachable. */
async function clearLocalCookies(surface: AppSurface) {
  const jar = await cookies();
  const name = cookieOptions(surface).name;
  jar.getAll().forEach(({ name: key }) => {
    if (key === name || key.startsWith(name + ".") || key === name + "-code-verifier") {
      jar.set(key, "", { ...cookieOptions(surface), maxAge: 0 });
    }
  });
}

export async function requireAppAccess(surface: AppSurface) {
  const client = await createAppClient(surface);
  if (!client) login("configuration");
  const access = await checkAccess(client, surface);
  if (access.status !== "allowed") login(access.status);
  return { client, email: access.email!, userId: access.userId! };
}

function formEmail(form: FormData) {
  const value = form.get("email");
  if (typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function passwordSignIn(surface: AppSurface, form: FormData) {
  const email = formEmail(form);
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password || password.length > 1024) login("credentials");
  const client = await createAppClient(surface);
  if (!client) login("configuration");
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) login("credentials");
  const access = await checkAccess(client, surface);
  if (access.status !== "allowed") {
    try { await client.auth.signOut({ scope: "local" }); } catch { /* Clear this browser session. */ }
    await clearLocalCookies(surface);
    login(access.status);
  }
  redirect("/");
}

export async function passwordResetRequest(surface: AppSurface, form: FormData) {
  const email = formEmail(form);
  const origin = appOrigin();
  const client = await createAppClient(surface);
  if (!client || !origin) redirect("/forgot-password?reason=configuration");
  if (!email) redirect("/forgot-password?reason=invalid");
  // Return a uniform response, including for an unknown address, to avoid account enumeration.
  try { await client.auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/callback" }); } catch { /* Uniform response; administrators monitor delivery. */ }
  redirect("/forgot-password?reason=sent");
}

export async function passwordUpdate(surface: AppSurface, form: FormData) {
  const { client } = await requireAppAccess(surface);
  const password = form.get("password");
  const confirm = form.get("confirm");
  if (typeof password !== "string" || password.length < 12 || password.length > 1024 || password !== confirm) {
    redirect("/setup-password?reason=invalid");
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) redirect("/setup-password?reason=failed");
  try { await client.auth.signOut({ scope: "global" }); } catch { /* Clear this browser session even if revocation is unavailable. */ }
  await clearLocalCookies(surface);
  login("password-updated");
}

export async function passwordSignOut(surface: AppSurface) {
  const client = await createAppClient(surface);
  if (!client) login("configuration");
  try { await client.auth.signOut({ scope: "local" }); } catch { /* Local cookies are removed below. */ }
  await clearLocalCookies(surface);
  login("signed-out");
}

/** PKCE password recovery, plus explicit token_hash invite/recovery links if configured. */
export async function confirmEmailLink(surface: AppSurface, request: NextRequest) {
  const origin = appOrigin();
  const client = await createAppClient(surface);
  // The deployment's origin is fixed in configuration, not taken from untrusted query parameters.
  const finish = (path: string) => {
    const response = NextResponse.redirect(new URL(path, origin || request.nextUrl.origin));
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  };
  if (!origin) return NextResponse.json({ error: "Workspace origin is not configured." }, { status: 503, headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
  if (!client) return finish("/login?reason=configuration");
  const code = request.nextUrl.searchParams.get("code");
  const hash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  let verified = false;
  if (code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    verified = !error;
  } else if (hash && (type === "invite" || type === "recovery")) {
    const { error } = await client.auth.verifyOtp({ token_hash: hash, type });
    verified = !error;
  }
  if (!verified) return finish("/login?reason=link-invalid");
  const access = await checkAccess(client, surface);
  if (access.status !== "allowed") {
    try { await client.auth.signOut({ scope: "local" }); } catch { /* Clear this browser session. */ }
    await clearLocalCookies(surface);
    return finish("/login?reason=" + access.status);
  }
  return finish("/setup-password");
}
