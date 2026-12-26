import { RecoveryScreen } from "@juulvision/authentication/ui";
import { resetPassword } from "../auth-actions";
export const dynamic = "force-dynamic";
export default async function RecoveryPage({ searchParams }: { searchParams: Promise<{ reason?: string | string[] }> }) {
  const { reason } = await searchParams;
  return <RecoveryScreen surface={"executive"} action={resetPassword} reason={reason}/>;
}
