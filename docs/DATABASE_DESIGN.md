# Database Design

The initial migration creates a deliberately small core: organizations, profiles, memberships, projects, project memberships, tasks, documents and audit events.

## Role model
Organization roles govern administration of the organization. Project roles govern access within a particular project. A person can be a client on one project and a consultant on another.

## File model
The database stores document metadata and a private storage object path. The actual file is stored in Supabase Storage. Do not store public file URLs as permanent records.

## Follow-up entities
Add these after the core workflow is validated:
- `project_stages`
- `milestones`
- `document_versions`
- `document_reviews`
- `approvals`
- `meetings`
- `bim_models`
- `bim_issues`
- `notifications`

## Migration notes
Review the SQL with the organization before applying it to a shared or production Supabase project. The starter schema is not a substitute for a security review.
