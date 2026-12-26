import { SetupPasswordScreen } from "@juulvision/authentication/ui";
import { requirePasswordSetup } from "@juulvision/authentication/server";
import { updatePassword } from "../auth-actions";
export const dynamic = "force-dynamic";
export default async function SetupPage({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  await requirePasswordSetup("main");
  const { reason } = await searchParams;
  return <SetupPasswordScreen surface={"main"} action={updatePassword} reason={reason}/>;
}
