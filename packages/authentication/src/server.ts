import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { authConfig, cookieOptions, appOrigin } from "./config";
import { checkAccess } from "./access";
import type { AppSurface } from "./index";
import { registrationDetails, registrationEnabled } from "./registration";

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
    if (key === name || key.startsWith(name + ".") || key.startsWith(name + "-")) {
      jar.set(key, "", { ...cookieOptions(surface), maxAge: 0 });
    }
  });
}

export async function requireAppAccess(surface: AppSurface, enforceMfa = true) {
  const client = await createAppClient(surface);
  if (!client) login("configuration");
  const access = await checkAccess(client, surface, enforceMfa);
  if (access.status === "mfa") redirect("/mfa");
  if (access.status !== "allowed") login(access.status);
  return { client, email: access.email!, userId: access.userId! };
}

export async function requireVerifiedIdentity(surface: AppSurface) {
  const client = await createAppClient(surface);
  if (!client) login("configuration");
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) login("unauthenticated");
  if (user.is_anonymous || !user.email || !user.email_confirmed_at) login("denied");
  return { client, user };
}

/** Registration details are untrusted applicant-supplied profile data, never grants. */
async function recordRegistration(client: NonNullable<Awaited<ReturnType<typeof createAppClient>>>, user: {id:string;email?:string;user_metadata:Record<string,unknown>}) {
  if (!registrationEnabled()) return;
  const details = registrationDetails(user.user_metadata);
  if (!details || !user.email) return;
  // Ignore existing requests; never replace a decision. A failed insert can be retried
  // by the verified user on the account-status page.
  try { await client.from("juulvision_registration_requests").insert({user_id:user.id,email:user.email,...details}); } catch { /* status page handles the retry */ }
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
  if (surface === "main" && access.status === "denied") {
    const { data: { user } } = await client.auth.getUser();
    if (user?.email_confirmed_at && user.email && !user.is_anonymous) {
      await recordRegistration(client, user);
      redirect("/account-status");
    }
  }
  if (access.status === "mfa") redirect("/mfa");
  if (access.status !== "allowed") {
    try { await client.auth.signOut({ scope: "local" }); } catch { /* Clear this browser session. */ }
    await clearLocalCookies(surface);
    login(access.status);
  }
  redirect("/");
}

export async function registerMainAccount(form: FormData) {
  if (!registrationEnabled()) redirect("/register?reason=closed");
  const email = formEmail(form);
  const password = form.get("password"), confirm = form.get("confirm");
  const details = registrationDetails(Object.fromEntries(form));
  if (!email || !details || typeof password !== "string" || password !== confirm || password.length < 12 || password.length > 1024)
    redirect("/register?reason=invalid");
  const client = await createAppClient("main"), origin = appOrigin();
  if (!client || !origin) redirect("/register?reason=configuration");
  const { error, data } = await client.auth.signUp({ email, password, options: { emailRedirectTo: origin + "/auth/callback", data: details } });
  // Only reveal provider availability/rate problems, not whether a particular account exists.
  if (error && ["over_email_send_rate_limit","over_request_rate_limit","email_address_not_authorized","unexpected_failure","signup_disabled","captcha_failed"].includes(error.code || ""))
    redirect("/register?reason=email-unavailable");
  if (data.session) {
    // Confirmation must be enabled by the operator: never treat signup as approval.
    try { await client.auth.signOut({ scope: "local" }); } catch {}
    await clearLocalCookies("main");
    redirect("/register?reason=configuration");
  }
  redirect("/register?reason=verify");
}

export async function passwordResetRequest(surface: AppSurface, form: FormData) {
  const email = formEmail(form);
  const origin = appOrigin();
  const client = await createAppClient(surface);
  if (!client || !origin) redirect("/forgot-password?reason=configuration");
  if (!email) redirect("/forgot-password?reason=invalid");
  // Return a uniform response, including for an unknown address, to avoid account enumeration.
  let deliveryUnavailable = false;
  try {
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: origin + "/auth/callback" });
    deliveryUnavailable = Boolean(error && ["over_email_send_rate_limit","over_request_rate_limit","unexpected_failure"].includes(error.code || ""));
  } catch { deliveryUnavailable = true; }
  if (deliveryUnavailable) redirect("/forgot-password?reason=email-unavailable");
  redirect("/forgot-password?reason=sent");
}

export async function passwordUpdate(surface: AppSurface, form: FormData) {
  const { client } = await requirePasswordSetup(surface);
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
  let verified = false, recovery = type === "recovery", invite = type === "invite";
  if (code) {
    const flowId = request.nextUrl.searchParams.get("sb_flow_id");
    const { data, error } = await client.auth.exchangeCodeForSession(code, flowId ? {flowId} : undefined);
    verified = !error;
    // Auth JS exposes redirectType in its PKCE runtime response; its public
    // TS return type currently omits the field. Narrow instead of asserting it.
    const redirectType = data && "redirectType" in data ? data.redirectType : null;
    recovery = redirectType === "recovery";
    invite = redirectType === "invite";
  } else if (hash && (type === "invite" || type === "recovery" || (surface === "main" && type === "email"))) {
    const { error } = await client.auth.verifyOtp({ token_hash: hash, type });
    verified = !error;
  }
  if (!verified) return finish("/login?reason=link-invalid");
  const access = await checkAccess(client, surface, false);
  if (surface === "main" && access.status === "denied") {
    const { data: { user } } = await client.auth.getUser();
    if (user?.email_confirmed_at && user.email && !user.is_anonymous) {
      if (recovery || invite) return finish("/setup-password");
      await recordRegistration(client, user);
      return finish("/account-status");
    }
  }
  if (access.status !== "allowed") {
    try { await client.auth.signOut({ scope: "local" }); } catch { /* Clear this browser session. */ }
    await clearLocalCookies(surface);
    return finish("/login?reason=" + access.status);
  }
  return finish(surface === "executive" || recovery || invite ? "/setup-password" : "/");
}

/** Recovery may set an initial invited password before MFA enrollment, but an existing factor
 * must be challenged first. Main pending applicants remain able to recover their credentials. */
export async function requirePasswordSetup(surface: AppSurface) {
  const {client} = surface === "main" ? await requireVerifiedIdentity("main") : await requireAppAccess(surface,false);
  const {data:{user},error}=await client.auth.getUser();
  const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || !user || assurance.error || !assurance.data) login("unavailable");
  if ((user.factors?.some(f=>f.status==="verified") || assurance.data.nextLevel === "aal2") && assurance.data.currentLevel !== "aal2") redirect("/mfa?next=password");
  return {client};
}
