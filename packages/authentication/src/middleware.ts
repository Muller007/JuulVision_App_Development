import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import type { AppSurface } from "./index";
import { authConfig, cookieOptions } from "./config";
import { checkAccess } from "./access";

const PUBLIC_PATHS = new Set(["/login", "/forgot-password", "/auth/callback"]);

/** Fail closed on every private route, even if a future page forgets a page-level guard. */
export async function protectApp(request: NextRequest, surface: AppSurface) {
  const path = request.nextUrl.pathname;
  const isRead = request.method === "GET" || request.method === "HEAD";
  const isHomeEntry = path === "/" && isRead;
  let response = NextResponse.next({ request });
  const finish = (result: NextResponse) => {
    if (result !== response) response.cookies.getAll().forEach((cookie) => result.cookies.set(cookie));
    result.headers.set("Cache-Control", "private, no-store");
    result.headers.set("Referrer-Policy", "no-referrer");
    return result;
  };
  // During design review, the normal app URL is a guest-friendly entry point.
  // Redirect only safe reads to the separate fixture-only route; never grant
  // guest access to the authenticated dashboard, its actions or live records.
  const showDesignPreview = () => {
    const target = request.nextUrl.clone();
    target.pathname = "/design-preview";
    target.search = "";
    const result = NextResponse.redirect(target, 307);
    result.headers.set("X-Robots-Tag", "noindex, nofollow");
    return finish(result);
  };
  const cookieName = cookieOptions(surface).name;
  const hasSessionCookie = request.cookies.getAll().some(({ name }) =>
    name === cookieName || name.startsWith(cookieName + "."));
  if (isHomeEntry && !hasSessionCookie) return showDesignPreview();

  // The design preview renders only bundled synthetic fixtures. Never exempt a
  // nested route, API, mutation, live data or authenticated server action.
  if (path === "/design-preview" && isRead) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return finish(response);
  }
  if (PUBLIC_PATHS.has(path) || (surface === "main" && path === "/register")) return finish(response);
  const reject = (reason: string, code: number) => {
    // Invalid, revoked or unavailable sessions may still see the public design,
    // but never make it through the guards on any private route.
    if (isHomeEntry) return showDesignPreview();
    if (path === "/api" || path.startsWith("/api/")) return finish(NextResponse.json({ error: reason }, { status: code }));
    const target = request.nextUrl.clone();
    target.pathname = "/login";
    target.search = "";
    target.searchParams.set("reason", reason);
    return finish(NextResponse.redirect(target, request.method === "GET" || request.method === "HEAD" ? 307 : 303));
  };
  const config = authConfig();
  if (!config) return reject("configuration", 503);
  const client = createServerClient(config.url, config.key, {
    cookieOptions: cookieOptions(surface),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (values, headers) => {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (headers) Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  if (surface === "main" && (path === "/account-status" || path === "/setup-password" || path === "/mfa")) {
    const {data:{user},error}=await client.auth.getUser();
    if (!error && user?.email && user.email_confirmed_at && !user.is_anonymous) return finish(response);
    return reject("unauthenticated",401);
  }
  const result = await checkAccess(client, surface, path !== "/mfa" && path !== "/setup-password");
  if (result.status === "mfa") {
    if (path === "/api" || path.startsWith("/api/")) return finish(NextResponse.json({ error: "mfa-required" }, {status:403}));
    const target=request.nextUrl.clone();
    target.pathname="/mfa";target.search="";
    return finish(NextResponse.redirect(target,request.method==="GET"||request.method==="HEAD"?307:303));
  }
  if (result.status === "allowed") return finish(response);
  return reject(result.status, result.status === "unauthenticated" ? 401 : result.status === "denied" ? 403 : 503);
}
