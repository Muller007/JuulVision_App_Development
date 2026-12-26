"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, ShieldCheck } from "lucide-react";
import type { AppSurface, LoginAction, LoginState } from "./index";

const initial: LoginState = { status: "idle" };
type Props = {
  surface: AppSurface; action: LoginAction; signOut: () => Promise<void>;
  state: "signed_out" | "unavailable" | "unconfigured" | "denied";
};
export default function Login({ surface, action, signOut, state }: Props) {
  const [result, submit, pending] = useActionState(action, initial);
  const [mode, setMode] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [show, setShow] = useState(false);
  const [codeRequested, setCodeRequested] = useState(false);
  const [lastResult, setLastResult] = useState<LoginState>(initial);
  // Render-time adjustment is scoped to a new action result, not a side effect.
  if (result !== lastResult) {
    setLastResult(result);
    if (result.status === "code_sent") setCodeRequested(true);
  }
  const executive = surface === "executive";
  const restricted = state === "denied" || state === "unavailable";
  const configured = state !== "unconfigured";
  const title = state === "denied" ? "Access not assigned" : state === "unavailable" ? "Workspace unavailable" : "Welcome back";
  return <main className="jv-auth-shell">
    <section className="jv-auth-brand">
      <div className="jv-auth-wordmark"><Image src="/icon.svg" alt="" width={58} height={58} priority unoptimized/><span><strong>Juul<span>Vision</span></strong><small>{executive ? "Executive" : "Project workspace"}</small></span></div>
      <div className="jv-auth-brand-content">
        <div className="jv-auth-mark" aria-hidden="true"><Image src="/icon.svg" alt="" width={146} height={146} unoptimized/></div>
        <h2>{executive ? "Lead with clarity." : "Build with confidence."}</h2>
        <p>{executive ? "Your dedicated workspace for portfolio oversight, strategic decisions and delivery performance." : "Your project, task and document workspace, all in one place."}</p>
      </div>
      <div className="jv-auth-private"><ShieldCheck aria-hidden="true" size={22}/> Invitation-only access</div>
    </section>
    <section className="jv-auth-panel">
      <div className="jv-auth-content">
        <div className="jv-auth-mobile-brand"><Image src="/icon.svg" alt="" width={44} height={44} unoptimized/><strong>Juul<span>Vision</span></strong></div>
        <p className="jv-auth-label">{executive ? "Executive sign-in" : "Main App sign-in"}</p>
        <h1>{title}</h1>
        <p className="jv-auth-intro">{state === "denied" ? "Your signed-in account does not have permission to open this application." : state === "unavailable" ? "We could not verify your access. Please try again or contact your administrator." : "Sign in using the email address approved by your JuulVision administrator."}</p>
        {!configured && <div className="jv-auth-notice" role="status">Sign-in is not configured yet. Please contact your administrator.</div>}
        {restricted ? <div className="jv-auth-actions">
          <a href="/" className="jv-auth-secondary">Try again</a>
          <form action={signOut}><button className="jv-auth-submit" type="submit">Sign out</button></form>
        </div> : <>
          <div className="jv-auth-methods" aria-label="Sign-in method">
            <button type="button" disabled={pending || !configured} aria-pressed={mode==="password"} onClick={()=>{setMode("password");setCodeRequested(false);}}>Password</button>
            <button type="button" disabled={pending || !configured} aria-pressed={mode==="code"} onClick={()=>{setMode("code");setCodeRequested(false);}}>Email code</button>
          </div>
          <form action={submit} className="jv-auth-form">
            <label htmlFor="jv-email">Email address</label>
            <input type="email" id="jv-email" name="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" value={email} onChange={e=>{setEmail(e.target.value);setCodeRequested(false);}} disabled={pending || !configured} />
            {mode==="password" ? <>
              <label htmlFor="jv-password">Password</label>
              <div className="jv-auth-password"><input id="jv-password" name="password" type={show?"text":"password"} required maxLength={1024} autoComplete="current-password" disabled={pending || !configured}/><button type="button" aria-label={show?"Hide password":"Show password"} aria-pressed={show} onClick={()=>setShow(v=>!v)}>{show?<EyeOff aria-hidden="true" size={21}/>:<Eye aria-hidden="true" size={21}/>}</button></div>
            </> : codeRequested ? <>
              <label htmlFor="jv-code">Code from your email</label>
              <input id="jv-code" name="code" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={10} pattern="[0-9]{6,10}" placeholder="Enter your sign-in code" disabled={pending || !configured}/>
              <button type="button" className="jv-auth-link" onClick={()=>setCodeRequested(false)} disabled={pending}><ArrowLeft aria-hidden="true" size={18}/> Request a new code</button>
            </> : <p className="jv-auth-hint"><Mail aria-hidden="true" size={20}/> We will send a one-time sign-in code to approved accounts.</p>}
            {result.message && <p role={result.status==="error"?"alert":"status"} className={"jv-auth-notice "+(result.status==="error"?"error":"")}>{result.message}</p>}
            <input type="hidden" name="intent" value={mode==="password"?"password":codeRequested?"verify-code":"send-code"}/>
            <button type="submit" className="jv-auth-submit" disabled={pending || !configured}>{pending?"Please wait…":mode==="password"||codeRequested?"Sign in":"Send sign-in code"} <ArrowRight size={20} aria-hidden="true"/></button>
          </form>
          <p className="jv-auth-help">Need an account or help signing in? Contact your JuulVision administrator. Public registration is not available.</p>
        </>}
      </div>
      <footer className="jv-auth-footer">JuulVision · {executive?"Executive App":"Main App"}</footer>
    </section>
  </main>;
}
