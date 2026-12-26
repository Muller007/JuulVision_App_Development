import { isAuthConfigured } from "@juulvision/authentication/server";
import { LoginScreen } from "@juulvision/authentication/ui";
import { signIn } from "../auth-actions";
export const dynamic = "force-dynamic";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  const { reason } = await searchParams;
  return <LoginScreen surface={"executive"} action={signIn} reason={reason} configured={isAuthConfigured()}/>;
}
