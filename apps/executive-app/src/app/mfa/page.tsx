import {AuthShell} from "@juulvision/authentication/ui";
import {mfaPageState} from "@juulvision/authentication/mfa";
import {EnrollAuthenticator} from "@juulvision/authentication/mfa-ui";
import {enroll,verify} from "./actions";
import {signOut} from "../auth-actions";
export const dynamic="force-dynamic";
export default async function MfaPage({searchParams}:{searchParams:Promise<{next?:string;reason?:string}>}){
  const {next,reason}=await searchParams;
  const state=await mfaPageState("executive",next);
  return <AuthShell surface="executive">
    <h1>{state.enroll?"Secure your account":"Two-factor verification"}</h1>
    <p>{state.enroll?"Executive access requires an authenticator app in addition to your password.":"Enter the current code from your authenticator app."}</p>
    {reason==="invalid"&&<p className="jv-auth-notice jv-auth-alert" role="alert">The verification code could not be accepted. Try the current code again.</p>}
    {state.error&&<p role="alert">{state.error}</p>}
    {state.enroll&&<EnrollAuthenticator enroll={enroll} verify={verify}/>}
    {state.factors.length>0&&<form action={verify} className="jv-auth-form">
      <input type="hidden" name="next" value={state.next}/>
      <label htmlFor="factorId">Authenticator</label><select id="factorId" name="factorId">{state.factors.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select>
      <label htmlFor="totp">Verification code</label><input id="totp" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required/>
      <button>Verify and continue</button>
    </form>}
    <p className="jv-auth-caption">Lost your authenticator? Contact your JuulVision administrator. A password reset does not remove an enrolled factor.</p>
    <form action={signOut} className="jv-auth-form"><button type="submit">Sign out</button></form>
  </AuthShell>;
}
