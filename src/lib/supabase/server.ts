import { createAppClient } from "@juulvision/authentication/server";

export async function createClient() {
  const client = await createAppClient("main");
  if (!client) throw new Error("JuulVision Supabase client is not configured");
  return client;
}
