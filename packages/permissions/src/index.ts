import type { AppSurface, OrganisationRole } from "@juulvision/shared-types";
/** Navigation hint only. Never use as the security boundary. Enforce on server and with Supabase RLS. */
export function canOpenSurface(role:OrganisationRole,surface:AppSurface):boolean { if(role==="platform_owner") return true; if(surface==="main") return true; return role==="executive"; }
