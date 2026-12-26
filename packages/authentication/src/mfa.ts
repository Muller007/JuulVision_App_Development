import "server-only";
import { redirect } from "next/navigation";
import { requireAppAccess, requireVerifiedIdentity } from "./server";
import type { AppSurface } from "./index";

type Client = Awaited<ReturnType<typeof requireAppAccess>>["client"];
type NextStep = "password" | "workspace";
export type EnrollmentState = { error?: string; factorId?: string; qr?: string; secret?: string };
const safeNext = (value: unknown): NextStep => value === "password" ? "password" : "workspace";
const destination = (next: NextStep) => next === "password" ? "/setup-password" : "/";
async function mfaClient(surface: AppSurface, next: NextStep): Promise<Client> {
  return (surface === "main" && next === "password"
    ? await requireVerifiedIdentity("main") : await requireAppAccess(surface,false)).client;
}
export async function mfaPageState(surface: AppSurface, input: unknown) {
  const next = safeNext(input);
  const client = await mfaClient(surface,next);
  const assurance = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assurance.error || !assurance.data) return {next,factors:[],enroll:false,error:"We could not check your security settings. Try again or sign out."};
  if (assurance.data.currentLevel === "aal2") redirect(destination(next));
  const result = await client.auth.mfa.listFactors();
  if (result.error || !result.data) return {next,factors:[],enroll:false,error:"We could not load your authenticator. Try again or sign out."};
  const factors = result.data.totp.map(f=>({id:f.id,name:f.friendly_name || "Authenticator"}));
  if (factors.length) return {next,factors,enroll:false};
  if (result.data.all.some(f=>f.status==="verified")) return {next,factors:[],enroll:false,error:"This account uses another verification method. Contact your JuulVision administrator."};
  if (surface === "main" || next === "password") redirect(destination(next));
  return {next,factors:[],enroll:true};
}
export async function startEnrollment(surface: AppSurface, _previous: EnrollmentState, _form: FormData): Promise<EnrollmentState> {
  const client = await mfaClient(surface,"workspace");
  if (surface !== "executive") return {error:"Authenticator enrollment is only available here for executives."};
  const existing = await client.auth.mfa.listFactors();
  if (existing.error || !existing.data) return {error:"Could not load your security settings."};
  if (existing.data.all.some(f=>f.status==="verified")) return {error:"An authenticator is already set up. Refresh this page."};
  // Remove only abandoned unverified TOTP enrollments; never remove a verified factor.
  for(const factor of existing.data.all.filter(f=>f.factor_type==="totp"&&f.status==="unverified")) {
    const {error}=await client.auth.mfa.unenroll({factorId:factor.id});
    if(error) return {error:"Could not restart the enrollment. Refresh and try again."};
  }
  const {data,error}=await client.auth.mfa.enroll({factorType:"totp",friendlyName:"JuulVision authenticator"});
  if(error||!data||data.type!=="totp") return {error:"Could not start authenticator setup. Try again."};
  const raw=data.totp.qr_code;
  const qr=raw.startsWith("data:image/svg+xml")?raw:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(raw);
  return {factorId:data.id,qr,secret:data.totp.secret};
}
export async function verifyMfa(surface: AppSurface, form: FormData): Promise<void> {
  const next=safeNext(form.get("next"));
  const client=await mfaClient(surface,next);
  const factorId=form.get("factorId"),code=form.get("code");
  const failure="/mfa?reason=invalid"+(next==="password"?"&next=password":"");
  if(typeof factorId!=="string"||!(/^[0-9a-f-]{36}$/i.test(factorId))||typeof code!=="string"||!(/^\d{6}$/.test(code))) redirect(failure);
  const factors=await client.auth.mfa.listFactors();
  if(factors.error||!factors.data) redirect(failure);
  const factor=factors.data.all.find(f=>f.id===factorId&&f.factor_type==="totp");
  if(!factor|| (factor.status!=="verified" && (surface!=="executive"||next==="password"||factors.data.all.some(f=>f.status==="verified")))) redirect(failure);
  const verified=await client.auth.mfa.challengeAndVerify({factorId,code});
  if(verified.error) redirect(failure);
  const assurance=await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if(assurance.error||assurance.data?.currentLevel!=="aal2") redirect(failure);
  redirect(destination(next));
}
