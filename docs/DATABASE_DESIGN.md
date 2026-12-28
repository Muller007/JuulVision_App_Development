# JuulVision shared database

One Supabase PostgreSQL database backs both Main and Executive. The design preview is fixture-only. Live data uses authenticated access and row-level security.

| Entity | Purpose |
| --- | --- |
| `juulvision_organizations` | Company boundaries |
| `juulvision_app_access` | Explicit app-entry grants |
| `juulvision_executive_organizations` | Authorized Executive company scope (AAL2) |
| `juulvision_projects` | Project identity, status and target date |
| `juulvision_project_members` | Explicit project roles |
| `juulvision_project_tasks` | Work, assignment, status and due date |
| `juulvision_project_activity` | Immutable client-side audit history |
| `juulvision_registration_admins`, `juulvision_registration_requests` | Staged registration review |

Migration 0005 adds:

| Entity | Purpose |
| --- | --- |
| `juulvision_organization_project_admins` | Trusted explicit organization-scoped creation grants for Main administrators |
| `juulvision_project_stages` | Ordered delivery phases and status |
| `juulvision_project_milestones` | Dated deliverables, optionally bound to a stage in the same project |
| `juulvision_project_risks` | Risks/issues, severity, state and mitigation |
| `juulvision_project_progress` | Security-invoker exact task, overdue milestone and priority risk metrics |

Project data is linked by foreign keys; composite keys prevent linking a milestone to an unrelated project's stage or assigning a task to a non-member. New tables are RLS protected and have restricted column grants. The project-creation and reassignment API wrappers are security invoker; privileged implementation functions are in the non-exposed private schema and explicitly validate each actor. The activity trigger records changes in the same transaction. Clients cannot edit or delete audit records.

Project creation is intentionally constrained to explicit organization administrators; a grant to Executive or a registration-review role is never a project-creation grant. A dual-grant user's DB rights reflect their own approved grants while the UI filters to its current surface. No production data or permissions are seeded.

**Future modules:** private document storage/versioning, approval workflows, meetings, notifications, financial tracking and BIM issues. Each requires module-specific data and access review. See [database setup](DATABASE_SETUP.md) for the production reconciliation and deployment gate.
