// Anonymous client only. Authenticated data must use the server-side session and RLS.
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { publicAuthConfig } from "../../../packages/authentication/src/config";
export function createClient() {
  const config = publicAuthConfig();
  if (!config) throw new Error("Supabase public configuration is missing or invalid.");
  return createSupabaseClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
