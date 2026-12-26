/** Only the public Supabase project key is used. Never substitute a service-role key. */
export function publicAuthConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
    if ((!local && parsed.protocol !== "https:") || parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) return null;
    if (!key.startsWith("sb_publishable_")) {
      // Legacy JWT API keys are accepted only if their payload declares the anonymous role.
      const segments = key.split(".");
      if (segments.length !== 3) return null;
      const payload = JSON.parse(atob(segments[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.role !== "anon") return null;
    }
    return { url: parsed.origin, key };
  } catch { return null; }
}
export const COOKIE_NAME = "juulvision-auth";
export const sessionCookieOptions = {
  name: COOKIE_NAME, path: "/", httpOnly: true, sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
