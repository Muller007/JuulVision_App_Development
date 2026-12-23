# Initial Security Review

**Scope:** review of the starter migration and prototype concepts. This is an engineering checklist, not a formal penetration test or legal assurance.

## Findings to resolve before real user data

### 1. Organization membership bootstrap

The current core migration allows an organization row to be inserted by its creator, but does not provide an accompanying safe policy/transaction that inserts the creator into `organization_members`. Organization read access depends on membership. This can leave a newly created organization inaccessible to its creator.

**Required change:** implement a narrowly scoped, authenticated database function/transaction that creates the organization and its owner membership atomically. Validate name/slug and derive the owner identity from `auth.uid()`, never from a caller-supplied user ID.

### 2. Project membership bootstrap

Project creation currently does not automatically create a `project_members` row for the creator. The project-admin helper relies on that row, so admin operations can become inaccessible immediately after creation.

**Required change:** create project and creator's `project_admin` membership atomically through a server-authorized function or transaction.

### 3. Project update authorization

The current project update policy allows any organization member to update project rows. That is broader than the separate organization/project role model described in the product design.

**Required change:** restrict updates to an explicit project-admin or organization-admin policy, and define whether clients/consultants can update any specific fields.

### 4. Task update authorization

The current task update policy allows every project member to update every task. The product needs a defined rule for assignees, project managers and other roles.

**Required change:** define allowed task transitions and field-level rules in server-side services and, where possible, database policies.

### 5. Document access and storage

The current migration creates document metadata but does not establish the corresponding private Storage bucket policies. Metadata RLS alone does not protect file objects.

**Required change:** private bucket, path convention that includes project identity, storage policies linked to membership, server-side authorization and short-lived signed URLs.

### 6. Audit integrity

The current schema has no ordinary UPDATE/DELETE policy for audit events, which is a useful baseline. However, audit event insertion must be performed by trusted server-side code or controlled database triggers. The browser-generated hash chain in the SBT-VALTUS demonstration is not cryptographic proof of immutable history.

**Required change:** derive actor identity from the authenticated session, constrain event types and payloads, restrict writes, and consider external append-only export/retention controls if stronger assurance is required.

## Additional controls

- Enable RLS on every table exposed through Supabase APIs.
- Review function ownership, EXECUTE grants and fixed search paths for SECURITY DEFINER functions.
- Avoid broad `USING (true)` policies.
- Use least-privilege roles and project membership checks.
- Validate file type, size and metadata; consider malware scanning before broad distribution.
- Do not expose secrets or privileged database keys to client code.
- Add automated tests for cross-tenant access denial.
- Define retention, backup and incident-response procedures before production.

## Release gate

Do not onboard real client/project data until all findings above have an implemented fix, a test demonstrating the intended behaviour, and a second-person review.
