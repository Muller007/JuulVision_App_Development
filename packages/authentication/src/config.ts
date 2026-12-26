import type { AppSurface } from "./index";

function publicKey(key: string) {
  if (key.startsWith("sb_publishable_")) return true;
  // Legacy JWT anon keys may be used, but a service-role or secret key must never be accepted.
  try {
    const payload = JSON.parse(atob(key.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.role === "anon";
  } catch { return false; }
}

export function authConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || !publicKey(key)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) return null;
    if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))) return null;
    return { url: parsed.origin, key };
  } catch { return null; }
}

export function cookieOptions(surface: AppSurface) {
  return { name: "jv-" + surface + "-auth", path: "/", sameSite: "lax" as const,
    httpOnly: true, secure: process.env.NODE_ENV === "production" };
}

export function appOrigin() {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_APP_URL || "");
    if (u.username || u.password || u.pathname !== "/" || u.search || u.hash) return null;
    if (u.protocol === "https:" || (u.protocol === "http:" && ["localhost", "127.0.0.1"].includes(u.hostname))) return u.origin;
  } catch { /* No safe configured redirect origin. */ }
  return null;
}
