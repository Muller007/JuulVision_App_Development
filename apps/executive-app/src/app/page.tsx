import ExecutiveDashboard from "./dashboard";
import { requireAppAccess } from "@juulvision/authentication/server";
import { signOut } from "./auth-actions";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  await requireAppAccess("executive");
  return <ExecutiveDashboard signOut={signOut}/>;
}
