// Keep legacy server-side callers on the same cookie-backed authentication boundary.
import { createAuthClient } from "../../../packages/authentication/src/server";
export async function createClient() {
  const client = await createAuthClient();
  if (!client) throw new Error("Supabase public configuration is missing or invalid.");
  return client;
}
