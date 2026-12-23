# Domain Model

## Core hierarchy

```text
User (Supabase Auth)
  └── Organization Membership (owner / admin / member)
        └── Organization
              └── Project
                    ├── Project Membership (project role)
                    ├── Tasks
                    ├── Documents
                    │     └── Document Versions
                    │           └── Reviews / Approvals
                    ├── Meetings
                    │     └── Decisions / Action Items
                    ├── BIM Models
                    │     └── Coordination Issues (BCF)
                    └── Audit Events
```

## Design rules

- A user can belong to multiple organizations.
- A project belongs to exactly one organization.
- Organization roles and project roles are distinct.
- Project membership is required for project-level access, even when a user belongs to the organization.
- Client access must be explicitly scoped; do not assume every project member can see every document or task.
- Document records hold metadata and storage object paths, not permanent public URLs.
- Document versions are immutable records linked to a logical document.
- Approval decisions record the actor, outcome, timestamp and optional comment.
- Audit events reference the actor and affected entity, but should remain available when related records are archived.
- BIM model files and BCF issues are project resources, not a separate identity or permission system.

## Initial role vocabulary

Organization roles: `owner`, `admin`, `member`.

Project roles: `project_admin`, `consultant`, `document_controller`, `reviewer`, `client`, `viewer`.

The final permission matrix must be agreed with the product owner. Roles are labels for policy; authorization should be expressed as explicit capabilities and enforced by server checks and RLS.
