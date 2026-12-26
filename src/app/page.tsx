import Workspace from "./workspace-next";
import { requireAppAccess } from "@juulvision/authentication/server";
import { signOut } from "./auth-actions";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const {client,userId}=await requireAppAccess("main");
  const admin=await client.from("juulvision_registration_admins").select("user_id").eq("user_id",userId).maybeSingle();
  return <Workspace signOut={signOut} registrationAdmin={!admin.error && !!admin.data}/>;
}
