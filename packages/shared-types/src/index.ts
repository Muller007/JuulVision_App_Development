/** Shared contracts describe data; they do not grant access. */
export type AppSurface = "main" | "executive";
export type OrganisationRole = "platform_owner" | "executive" | "organisation_admin" | "member";
export type ProjectRole = "project_admin" | "project_manager" | "consultant" | "contractor" | "client" | "reviewer" | "viewer";
export type ActivityEventType = "project.created" | "project.updated" | "project.status_changed" | "task.created" | "task.updated" | "task.completed" | "document.uploaded" | "document.submitted" | "document.approved" | "document.rejected" | "meeting.created" | "meeting.completed" | "decision.recorded" | "risk.created" | "risk.escalated" | "membership.changed";
export interface ActivityEvent { id:string; organisationId:string; projectId:string|null; actorId:string|null; eventType:ActivityEventType; entityType:string; entityId:string|null; summary:string; occurredAt:string; metadata:Record<string,unknown>; }
export interface ActivityFeedQuery { organisationId:string; projectId?:string; since?:string; limit?:number; }
