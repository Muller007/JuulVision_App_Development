# System Architecture

## Architecture style
Use a modular monolith initially. One deployable web application with clearly separated domains is simpler to operate than microservices at this stage.

## Logical components
- Web UI: Next.js App Router, TypeScript.
- Authentication: Supabase Auth.
- Authorization: organization membership + project membership, enforced server-side and with PostgreSQL RLS.
- Data: Supabase PostgreSQL.
- Files: private Supabase Storage buckets for project documents and model files.
- Application services: server actions / route handlers, domain validation and permission checks.
- Audit: append-only event records for important state changes.
- BIM: adapter boundary around IFC model viewing and BCF issue exchange.

## Domain modules
- Identity and organizations
- Projects and project membership
- Project stages, tasks and milestones
- Document control and review
- Meetings and decisions
- Audit and activity
- Notifications
- BIM models and issues

## Important design rules
- Company roles and project roles are separate concepts.
- A client should only see projects and documents explicitly shared with their membership.
- Never trust a role or project ID supplied by the browser without checking access.
- Keep storage private; issue short-lived signed URLs after authorization.
- Put business logic in domain/service modules, not directly in UI components.
- Keep database migrations in version control.
