export const mainRoles = ["consultant", "contractor", "project_manager"] as const;
export type MainRole = typeof mainRoles[number];
export const roleLabels: Record<MainRole, string> = { consultant: "Consultant", contractor: "Contractor", project_manager: "Project manager" };
export type RegistrationDetails = { full_name: string; company: string; job_title: string; requested_role: MainRole };
export function registrationDetails(input: Record<string, unknown>): RegistrationDetails | null {
  const clean = (value: unknown) => typeof value === "string" ? value.trim() : "";
  const full_name = clean(input.full_name), company = clean(input.company), job_title = clean(input.job_title);
  const requested_role = clean(input.requested_role);
  if ([full_name, company, job_title].some(v => v.length < 2 || v.length > 120) || !mainRoles.includes(requested_role as MainRole)) return null;
  return { full_name, company, job_title, requested_role: requested_role as MainRole };
}
export function registrationEnabled() { return process.env.JUULVISION_REGISTRATION_ENABLED === "1"; }
