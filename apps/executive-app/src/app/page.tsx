import Dashboard from "./dashboard";
import Login from "../../../../packages/authentication/src/login";
import { getAccess } from "../../../../packages/authentication/src/server";
import { login, signOut } from "./auth-actions";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const access = await getAccess("executive");
  if (access.kind !== "allowed") return <Login surface="executive" state={access.kind} action={login} signOut={signOut}/>;
  return <Dashboard accountEmail={access.email} signOut={signOut}/>;
}
