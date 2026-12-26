import "server-only";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicAuthConfig, COOKIE_NAME, sessionCookieOptions } from "./config";
import { type AppSurface, type AppRole, type LoginState, validRole } from "./index";

export async function createAuthClient() {
  const config = publicAuthConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values: Array<{ name: string; value: string; options: CookieOptions }>) => {
        // Middleware refreshes cookies before rendering. Actions can write cookies directly.
        try { values.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {}
      },
    },
  });
}
type Client = NonNullable<Awaited<ReturnType<typeof createAuthClient>>>;
export type AccessResult =
  | { kind: "unconfigured" | "unavailable" | "signed_out" | "denied" }
  | { kind: "allowed"; email: string; userId: string; role: AppRole };

async function checkAccess(client: Client, surface: AppSurface): Promise<AccessResult> {
  // getUser makes an authenticated request to Supabase; do not trust cookie contents or client claims.
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return { kind: "signed_out" };
  if (!data.user.email || !data.user.email_confirmed_at) return { kind: "denied" };
  const grant = await client.from("juulvision_app_access").select("role")
    .eq("user_id", data.user.id).eq("surface", surface).maybeSingle();
  if (grant.error) return { kind: "unavailable" };
  if (!grant.data || !validRole(surface, grant.data.role)) return { kind: "denied" };
  return { kind: "allowed", email: data.user.email, userId: data.user.id, role: grant.data.role };
}
export async function getAccess(surface: AppSurface): Promise<AccessResult> {
  try {
    const client = await createAuthClient();
    if (!client) return { kind: "unconfigured" };
    return await checkAccess(client, surface);
  } catch { return { kind: "unavailable" }; }
}
const failure = (message: string): LoginState => ({ status: "error", message });
const credentialsMessage = "We couldn't sign you in. Check your details or contact your JuulVision administrator.";
const accessMessage = "Your account is not approved for this workspace. Contact your JuulVision administrator.";
const unavailableMessage = "Sign-in is temporarily unavailable. Please try again later or contact your administrator.";
function emailFrom(formData: FormData) {
  const raw = formData.get("email");
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}
async function clearSession(client: Client | null) {
  try { await client?.auth.signOut({ scope: "local" }); } catch {}
  const store = await cookies();
  // Remove our own host-only cookie/chunks even if network logout fails.
  for (const item of store.getAll()) {
    if (item.name === COOKIE_NAME || item.name.startsWith(COOKIE_NAME + ".") || item.name.startsWith(COOKIE_NAME + "-")) {
      store.set(item.name, "", { ...sessionCookieOptions, maxAge: 0 });
    }
  }
}
export async function handleLogin(surface: AppSurface, formData: FormData): Promise<LoginState> {
  const email = emailFrom(formData);
  if (!email) return failure("Enter a valid email address.");
  const intent = formData.get("intent");
  let client: Client | null = null;
  try {
    client = await createAuthClient();
    if (!client) return failure(unavailableMessage);
    if (intent === "send-code") {
      // No account may be created by this endpoint. Suppress provider details to prevent enumeration.
      await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      return { status: "code_sent", email, message: "If your account is approved, a sign-in code will be sent to your email." };
    }
    if (intent === "verify-code") {
      const token = formData.get("code");
      if (typeof token !== "string" || !/^\d{6,10}$/.test(token.trim())) return failure("Enter the code from your email.");
      const { error } = await client.auth.verifyOtp({ email, token: token.trim(), type: "email" });
      if (error) return failure("The code is invalid or has expired. Request a new code and try again.");
    } else if (intent === "password") {
      const password = formData.get("password");
      if (typeof password !== "string" || !password || password.length > 1024) return failure("Enter your password.");
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) return failure(credentialsMessage);
    } else { return failure(credentialsMessage); }
    const access = await checkAccess(client, surface);
    if (access.kind !== "allowed") {
      await clearSession(client);
      return failure(access.kind === "denied" ? accessMessage : unavailableMessage);
    }
  } catch {
    if (intent !== "send-code") try { await clearSession(client); } catch {}
    return failure(unavailableMessage);
  }
  redirect("/");
}
export async function handleSignOut() {
  let client: Client | null = null;
  try { client = await createAuthClient(); } catch {}
  await clearSession(client);
  redirect("/");
}
