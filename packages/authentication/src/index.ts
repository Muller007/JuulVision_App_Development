/** Shared app-access contracts. Access grants are always checked on the server. */
export type AppSurface = "main" | "executive";
export type MainRole = "project_manager" | "consultant" | "contractor" | "administrator";
export type AppRole = MainRole | "executive";
export type LoginState = { status: "idle" | "error" | "code_sent"; message?: string; email?: string };
export type LoginAction = (previous: LoginState, formData: FormData) => Promise<LoginState>;
export const MAIN_ROLE_LABEL: Record<MainRole, "Project Manager" | "Consultant" | "Contractor" | "Administrator"> = {
  project_manager: "Project Manager", consultant: "Consultant", contractor: "Contractor", administrator: "Administrator",
};
export function validRole(surface: AppSurface, role: unknown): role is AppRole {
  return surface === "executive" ? role === "executive" :
    role === "project_manager" || role === "consultant" || role === "contractor" || role === "administrator";
}
export const AUTHENTICATION_PACKAGE_STATUS = "server-authentication" as const;
