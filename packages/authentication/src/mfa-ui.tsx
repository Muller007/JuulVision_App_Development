"use client";
import { useActionState } from "react";
import type { EnrollmentState } from "./mfa";
type Props={ enroll:(previous:EnrollmentState,form:FormData)=>Promise<EnrollmentState>; verify:(form:FormData)=>Promise<void> };
export function EnrollAuthenticator({enroll,verify}:Props){
  const [state,action,pending]=useActionState(enroll,{});
  if(!state.factorId)return <form action={action} className="jv-auth-form">{state.error&&<p role="alert">{state.error}</p>}<button disabled={pending}>{pending?"Preparing…":"Set up authenticator"}</button></form>;
  return <div>
    <p>Scan this QR code with an authenticator app such as Microsoft Authenticator or Google Authenticator.</p>
    <img src={state.qr} alt="Authenticator enrollment QR code" width={192} height={192} style={{display:"block",margin:"auto",maxWidth:"100%"}}/>
    <details><summary>Can't scan? Enter the setup key manually</summary><code style={{overflowWrap:"anywhere",userSelect:"all"}}>{state.secret}</code></details>
    <p>Keep the setup key private. Enter the current six-digit code from the app.</p>
    <form action={verify} className="jv-auth-form">
      <input type="hidden" name="factorId" value={state.factorId}/>
      <input type="hidden" name="next" value="workspace"/>
      <label htmlFor="enroll-code">Verification code</label>
      <input id="enroll-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required/>
      <button>Enable two-factor authentication</button>
    </form>
  </div>;
}
