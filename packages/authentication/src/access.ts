import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppSurface, AccessStatus } from "./index";

export type AccessResult = { status: AccessStatus; email?: string; userId?: string };

/** Verify identity with Auth, then resolve a current administrator-managed grant through RLS. */
export async function checkAccess(client: SupabaseClient, surface: AppSurface, enforceMfa = true): Promise<AccessResult> {
  try {
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return { status: "unauthenticated" };
    if (user.is_anonymous || !user.email || !user.email_confirmed_at) return { status: "denied" };
    const { data, error: grantError } = await client.from("juulvision_app_access")
      .select("user_id").eq("user_id", user.id).eq("surface", surface).maybeSingle();
    if (grantError) return { status: "unavailable" };
    if (!data) return { status: "denied" };
    if (enforceMfa) {
      const mfa = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      if (mfa.error || !mfa.data) return { status: "unavailable" };
      if ((surface === "executive" || user.factors?.some(f=>f.status==="verified") || mfa.data.nextLevel === "aal2") && mfa.data.currentLevel !== "aal2")
        return { status: "mfa", email: user.email, userId: user.id };
    }
    return { status: "allowed", email: user.email, userId: user.id };
  } catch { return { status: "unavailable" }; }
}
