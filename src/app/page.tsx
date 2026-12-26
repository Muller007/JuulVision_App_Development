import Workspace from "./workspace-next";
import Login from "../../packages/authentication/src/login";
import { MAIN_ROLE_LABEL, type MainRole } from "../../packages/authentication/src";
import { getAccess } from "../../packages/authentication/src/server";
import { login, signOut } from "./auth-actions";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const access = await getAccess("main");
  if (access.kind !== "allowed") return <Login surface="main" state={access.kind} action={login} signOut={signOut}/>;
  return <Workspace key={access.userId} accountId={access.userId} accountEmail={access.email} role={MAIN_ROLE_LABEL[access.role as MainRole]} signOut={signOut}/>;
}
