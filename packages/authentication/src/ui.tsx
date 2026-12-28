import type { ReactNode } from "react";
import type { AppSurface } from "./index";
import { mainRoles, roleLabels } from "./registration";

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
  sent: "If this email is registered, password reset instructions will be sent if email delivery is available. Open the link in the same browser that requested it.",
  verify: "If your registration is eligible, a verification email will be sent. Open it in this browser, then sign in to track approval. If you already have an account, sign in or reset your password.",
  closed: "New registrations will open when email verification is ready. Existing invited users can still sign in.",
  "email-unavailable": "Email delivery is temporarily unavailable or rate-limited. Try again later or contact your administrator.",
  "request-saved": "Your request is awaiting administrator approval.",
  "request-failed": "Your request could not be saved. Please try again.",
  "decision-saved": "The decision has been recorded.",
  "decision-failed": "The decision could not be recorded. Refresh and check the request before trying again.",
};

export type FormAction = (form: FormData) => Promise<void>;
type Reason = string | string[] | undefined;
export function Notice({ reason }: { reason: Reason }) {
  if (typeof reason !== "string" || !Object.hasOwn(messages, reason)) return null;
  const good = ["signed-out", "password-updated", "sent", "verify", "request-saved", "decision-saved"].includes(reason);
  return <p className={"jv-auth-notice " + (good ? "jv-auth-good" : "jv-auth-alert")} role={good ? "status" : "alert"}>{messages[reason]}</p>;
}
export function AuthShell({ surface, children }: { surface: AppSurface; children: ReactNode }) {
  const executive = surface === "executive";
  return <main className={"jv-auth-shell" + (executive ? " jv-auth-executive" : "")}>
    <section className="jv-auth-intro">
      <div className="jv-auth-intro-brand"><img src="/icon.svg" alt="" width={54} height={54}/><span>JuulVision<small>{executive ? "Executive workspace" : "Project workspace"}</small></span></div>
      <div className="jv-auth-intro-content">
        <h2>{executive ? "See the whole project." : "Deliver together."}</h2>
        <p>{executive ? "A dedicated workspace for authorised leadership, decisions and portfolio oversight." : "Your secure workspace for projects, documents, tasks and collaboration."}</p>
        <div className="jv-auth-lines" aria-hidden="true"><i/><i/><i/></div>
      </div>
      <p className="jv-auth-caption">{executive ? "Private workspace · Invitation required" : "Private workspace · Approval required"}</p>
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
    <p>{surface === "executive" ? "Use the email and password for your invited JuulVision account." : "Sign in with your JuulVision email and password."}</p>
    <Notice reason={configured ? reason : "configuration"}/>
    <p><a className="jv-auth-link" href="/design-preview">Open design preview without signing in</a> <span className="jv-auth-caption">· Sample data only</span></p>
    <form action={action} className="jv-auth-form">
      <label htmlFor="login-email">Email address</label>
      <input id="login-email" type="email" name="email" autoComplete="username" maxLength={254} required disabled={!configured} placeholder="you@company.com"/>
      <label htmlFor="login-password">Password</label>
      <input id="login-password" type="password" name="password" autoComplete="current-password" maxLength={1024} required disabled={!configured}/>
      <a className="jv-auth-link jv-auth-recover" href="/forgot-password">Forgot password?</a>
      <button type="submit" disabled={!configured}>Sign in</button>
    </form>
    <p className="jv-auth-caption">{surface === "executive" ? "No account yet? Request an invitation from your administrator." : <>New to JuulVision? <a className="jv-auth-link" href="/register">Create an account</a></>}</p>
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

export function RegistrationFields({defaults={}}: {defaults?:Partial<{full_name:string;company:string;job_title:string;requested_role:string}>}) {
  return <>
    <label htmlFor="full-name">Full name</label><input id="full-name" name="full_name" autoComplete="name" minLength={2} maxLength={120} required defaultValue={defaults.full_name}/>
    <label htmlFor="company">Company or organisation</label><input id="company" name="company" autoComplete="organization" minLength={2} maxLength={120} required defaultValue={defaults.company}/>
    <label htmlFor="job-title">Job title</label><input id="job-title" name="job_title" autoComplete="organization-title" minLength={2} maxLength={120} required defaultValue={defaults.job_title}/>
    <label htmlFor="requested-role">Requested role</label><select id="requested-role" name="requested_role" defaultValue={defaults.requested_role || "consultant"} required>{mainRoles.map(role=><option key={role} value={role}>{roleLabels[role]}</option>)}</select>
  </>;
}
export function RegistrationScreen({action,reason,enabled}: {action:FormAction;reason:Reason;enabled:boolean}) {
  return <AuthShell surface="main">
    <h1>Create an account</h1><p>Join the JuulVision project workspace. Verify your email and wait for approval before accessing projects.</p>
    <Notice reason={!enabled ? "closed" : reason}/>
    {enabled && <form action={action} className="jv-auth-form">
      <RegistrationFields/>
      <label htmlFor="register-email">Work email</label><input id="register-email" name="email" type="email" autoComplete="email" required maxLength={254}/>
      <label htmlFor="register-password">Password (at least 12 characters)</label><input id="register-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required/>
      <label htmlFor="register-confirm">Confirm password</label><input id="register-confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={1024} required/>
      <button type="submit">Create account</button>
    </form>}
    <a href="/login" className="jv-auth-link">Back to sign in</a>
  </AuthShell>;
}
