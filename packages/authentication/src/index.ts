/** The surface is fixed by each deployed application, never selected by the browser. */
export type AppSurface = "main" | "executive";
export type AccessStatus = "allowed" | "unauthenticated" | "denied" | "unavailable" | "mfa";
export const AUTHENTICATION_PACKAGE_STATUS = "server-verified-sessions" as const;
