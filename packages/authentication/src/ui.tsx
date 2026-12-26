import type { ReactNode } from "react";
import type { AppSurface } from "./index";

const messages: Record<string, string> = {
  credentials: "Sign-in failed. Check your email and password and try again.",
  unauthenticated: "Please sign in to continue.",
  denied: "Your account is not authorised for this workspace. Contact your JuulVision administrator.",
  unavailable: "We couldn't verify workspace access. Please try again or contact your administrator.",
  configuration: "This workspace is being configured. Please contact your JuulVision administrator.",
  "link-invalid": "This link could not be verified. Request a new password reset link.",
  "signed-out": "You have been signed out of this workspace.",
  "signout-error": "Your session could not be ended. Please try signing out again or close the browser.",
  "password-updated": "Your password was updated. Sign in with your new password.",
  invalid: "Check your details and try again.",
  failed: "Your password could not be updated. Request a new recovery link.",
  sent: "If this email is registered, you will receive instructions to set or reset your password. Open the link in this browser.",
};

export type FormAction = (form: FormData) => Promise<void>;
type Reason = string | string[] | undefined;
function Notice({ reason }: { reason: Reason }) {
  if (typeof reason !== "string" || !Object.hasOwn(messages, reason)) return null;
  const good = ["signed-out", "password-updated", "sent"].includes(reason);
  return <p className={"jv-auth-notice " + (good ? "jv-auth-good" : "jv-auth-alert")} role={good ? "status" : "alert"}>{messages[reason]}</p>;
}
function AuthShell({ surface, children }: { surface: AppSurface; children: ReactNode }) {
  const executive = surface === "executive";
  return <main className={"jv-auth-shell" + (executive ? " jv-auth-executive" : "")}>
    <section className="jv-auth-intro">
      <div className="jv-auth-intro-brand"><img src="/icon.svg" alt="" width={54} height={54}/><span>JuulVision<small>{executive ? "Executive workspace" : "Project workspace"}</small></span></div>
      <div className="jv-auth-intro-content">
        <h2>{executive ? "See the whole project." : "Deliver together."}</h2>
        <p>{executive ? "A dedicated workspace for authorised leadership, decisions and portfolio oversight." : "Your secure workspace for projects, documents, tasks and collaboration."}</p>
        <div className="jv-auth-lines" aria-hidden="true"><i/><i/><i/></div>
      </div>
      <p className="jv-auth-caption">Private workspace · Invitation required</p>
    </section>
    <section className="jv-auth-card">
      <div className="jv-auth-mobile-brand"><img src="/icon.svg" alt="" width={44} height={44}/> JuulVision {executive ? "Executive" : "Main"}</div>
      {children}
    </section>
  </main>;
}
export function LoginScreen({ surface, action, reason, configured }: {surface: AppSurface; action: FormAction; reason: Reason; configured: boolean}) {
  return <AuthShell surface={surface}>
    <h1>Sign in</h1>
    <p>Use the email and password for your invited JuulVision account.</p>
    <Notice reason={configured ? reason : "configuration"}/>
    <form action={action} className="jv-auth-form">
      <label htmlFor="login-email">Email address</label>
      <input id="login-email" type="email" name="email" autoComplete="username" maxLength={254} required disabled={!configured} placeholder="you@company.com"/>
      <label htmlFor="login-password">Password</label>
      <input id="login-password" type="password" name="password" autoComplete="current-password" maxLength={1024} required disabled={!configured}/>
      <a className="jv-auth-link jv-auth-recover" href="/forgot-password">Forgot password?</a>
      <button type="submit" disabled={!configured}>Sign in</button>
    </form>
    <p className="jv-auth-caption">No account yet? Request an invitation from your administrator.</p>
  </AuthShell>;
}
export function RecoveryScreen({ surface, action, reason }: { surface: AppSurface; action: FormAction; reason: Reason }) {
  return <AuthShell surface={surface}>
    <h1>Reset your password</h1><p>Enter the email associated with your JuulVision account.</p>
    <Notice reason={reason}/>
    <form action={action} className="jv-auth-form">
      <label htmlFor="recovery-email">Email address</label>
      <input id="recovery-email" type="email" name="email" autoComplete="email" maxLength={254} required/>
      <button type="submit">Send reset link</button>
    </form>
    <a className="jv-auth-link" href="/login">Back to sign in</a>
  </AuthShell>;
}
export function SetupPasswordScreen({ surface, action, reason }: { surface: AppSurface; action: FormAction; reason: Reason }) {
  return <AuthShell surface={surface}>
    <h1>Choose a password</h1><p>Choose a unique password of at least 12 characters.</p>
    <Notice reason={reason}/>
    <form action={action} className="jv-auth-form">
      <label htmlFor="setup-password">New password</label><input id="setup-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required/>
      <label htmlFor="setup-confirm">Confirm password</label><input id="setup-confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required/>
      <button type="submit">Save password</button>
    </form>
  </AuthShell>;
}
