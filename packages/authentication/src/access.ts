import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppSurface, AccessStatus } from "./index";

export type AccessResult = { status: AccessStatus; email?: string; userId?: string };

/** Verify identity with Auth, then resolve a current administrator-managed grant through RLS. */
export async function checkAccess(client: SupabaseClient, surface: AppSurface): Promise<AccessResult> {
  try {
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return { status: "unauthenticated" };
    if (user.is_anonymous || !user.email || !user.email_confirmed_at) return { status: "denied" };
    const { data, error: grantError } = await client.from("juulvision_app_access")
      .select("user_id").eq("user_id", user.id).eq("surface", surface).maybeSingle();
    if (grantError) return { status: "unavailable" };
    if (!data) return { status: "denied" };
    return { status: "allowed", email: user.email, userId: user.id };
  } catch { return { status: "unavailable" }; }
}
