import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicAuthConfig, sessionCookieOptions, COOKIE_NAME } from "./config";
export async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = publicAuthConfig();
  if (config && request.cookies.getAll().some(c => c.name === COOKIE_NAME || c.name.startsWith(COOKIE_NAME + "."))) {
    try {
      const client = createServerClient(config.url, config.key, {
        cookieOptions: sessionCookieOptions,
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (values: Array<{ name: string; value: string; options: CookieOptions }>) => {
            values.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      });
      await client.auth.getUser();
    } catch { /* Server page independently verifies access and fails closed. */ }
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}
