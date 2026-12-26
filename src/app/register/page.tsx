import { RegistrationScreen } from "@juulvision/authentication/ui";
import { registrationEnabled } from "@juulvision/authentication/registration";
import { isAuthConfigured } from "@juulvision/authentication/server";
import { register } from "../auth-actions";
export const dynamic = "force-dynamic";
export default async function RegisterPage({searchParams}:{searchParams:Promise<{reason?:string|string[]}>}) {
  const {reason}=await searchParams;
  return <RegistrationScreen enabled={registrationEnabled() && isAuthConfigured()} action={register} reason={reason}/>;
}
