import Workspace from "./workspace-next";
import { requireAppAccess } from "@juulvision/authentication/server";
import { signOut } from "./auth-actions";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  await requireAppAccess("main");
  return <Workspace signOut={signOut}/>;
}
