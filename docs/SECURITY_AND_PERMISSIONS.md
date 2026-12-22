# Security and Permissions

## Baseline
- Enable RLS on every table reachable by the application.
- Use Supabase Auth identity (`auth.uid()`) as the authenticated user key.
- Validate permissions on the server before mutations.
- Use private storage buckets and policies that check organization/project membership.
- Do not expose the service-role key to browser code.
- Do not store credentials in GitHub.
- Log security-relevant actions without logging secrets or document contents.

## Roles
Organization roles: `owner`, `admin`, `member`.

Project roles: `project_admin`, `consultant`, `client`, `reviewer`, `viewer`.

The starter migration gives project members scoped access to project rows and related tasks/documents. Before production, review whether clients should be allowed to see all tasks/documents or only explicitly shared items. The current starter is intentionally conservative for clients by not providing a public unauthenticated route, but finer document visibility rules must be added.

## Audit
Audit rows should be written by trusted server-side operations or database triggers. Ordinary users should not be able to update or delete them. For high-assurance audit requirements, consider external log export, retention controls and independent monitoring.
