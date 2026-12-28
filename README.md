# JuulVision

**A secure project-delivery, document-governance and BIM-collaboration workspace for the built environment.**

JuulVision brings project teams, clients, deliverables, decisions and project information into one controlled workspace. It is intended to improve visibility, coordination and accountability across the lifecycle of an architectural or construction project.

> **Development status:** early-stage foundation. The repository contains a Next.js/Supabase starter and supporting product documentation. Replit and HTML prototypes are reference material; prototype functionality must be migrated and validated before being described as production-ready.

## Product vision

Give every authorised project participant a reliable view of what is happening, what is due, which information is current, who is responsible and what decisions have been made.

JuulVision is a coordination and governance layer. It is not intended to replace Revit, Archicad or other BIM authoring tools.

## Product modules

| Module | Purpose | Initial priority |
|---|---|---:|
| Identity & access | Sign-in, organizations, memberships and project roles | P0 |
| Project workspace | Project profile, status, team and overview | P0 |
| Tasks & milestones | Ownership, due dates, priorities and progress | P0 |
| Document control | Private files, metadata, revisions and review status | P0 |
| Activity & audit | Traceable events and accountability | P0 |
| Meetings & decisions | Agendas, minutes and action tracking | P1 |
| Client portal | Controlled project visibility for clients | P1 |
| Search & notifications | Find project information and surface changes | P1 |
| BIM coordination | IFC viewing and BCF issue exchange | P2 |

The source prototypes also include an SBT-VALTUS construction audit/governance demonstration. Its role-based access and audit concepts inform the product direction, but its browser-side hash demonstration is not a production audit-security mechanism.

## Technology baseline

- **Frontend:** Next.js App Router, React, TypeScript
- **Styling:** Tailwind CSS and an accessible component system
- **Backend:** Next.js Server Actions and Route Handlers (modular monolith)
- **Identity:** Supabase Auth
- **Database:** Supabase PostgreSQL with Row Level Security (RLS)
- **Files:** private Supabase Storage buckets
- **Hosting:** Vercel
- **Source control:** GitHub
- **Validation:** Zod (recommended for request and form boundaries)
- **BIM:** IFC/BCF integration behind a replaceable adapter boundary

Use the free tiers for prototype validation only. Confirm current provider limits and avoid storing sensitive client or project information until access controls, backups and operational responsibilities have been reviewed.

## Repository map

```text
.
├── docs/                       # Product, architecture and delivery documentation
├── src/
│   ├── app/                    # Next.js routes, layouts and route handlers
│   ├── components/             # Shared UI components
│   ├── features/               # Product-domain modules
│   ├── lib/                    # Shared infrastructure and utilities
│   │   └── supabase/           # Browser and server Supabase clients
│   └── types/                  # Shared TypeScript types
├── supabase/
│   ├── migrations/             # Ordered, reviewed SQL migrations
│   └── seed/                   # Safe local/demo seed data
├── public/                     # Static assets
├── .env.example                # Variable names only; never real secrets
├── CONTRIBUTING.md
└── README.md
```

Some folders are planned and may not exist yet. See [Repository Structure](docs/REPOSITORY_STRUCTURE.md).

## Getting started

### Requirements
- Node.js 20.9 or newer (align with the selected Next.js release)
- npm
- A Supabase project for hosted database/auth/storage, or Supabase CLI for local development

### Local setup
1. Clone the repository.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Supabase project URL and publishable/anon key to the local environment.
5. Start the app: `npm run dev`.
6. Open `http://localhost:3000`.

Do not commit `.env.local`, service-role keys, database passwords, access tokens or real customer files.

### Environment variables
See `.env.example`. The browser must only receive the public/publishable Supabase key. A service-role key, if a future server-only operation genuinely needs one, must never be exposed to client code.

### Design review (temporary)

Open either app's normal URL without signing in to land on its sample-only design preview (`/design-preview`). Both previews display synthetic sample data only; they do not query Supabase or grant app access. The direct preview link also works from the sign-in page. Valid authenticated users still enter their protected dashboard, subject to the existing app grant and MFA checks. Live projects, account approvals, and private server actions remain protected. Keep sign-in and the email-provider rollout paused until design review is complete.

The design dashboards include original AI-generated architectural illustrations in `assets/sample-projects/`. These compressed WebP files are bundled with both applications and attached only to synthetic project fixtures; they are not actual site photographs or private uploaded documents.

### Authentication rollout

Both application surfaces now have server-side login and explicit app-entry grants. Follow [Authentication setup](docs/security/AUTH_SETUP.md) before deploying the login-protected branch. The grants migration, invite-only provider settings and real-account acceptance tests must be completed in the existing JuulVision project before production.

### Database
Read [Database Setup](docs/DATABASE_SETUP.md) and [Security Review](docs/SECURITY_REVIEW.md) before applying migrations to a shared project. Do not assume the current starter migration is production-ready.

## Architecture and delivery

- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Repository structure](docs/REPOSITORY_STRUCTURE.md)
- [Database setup](docs/DATABASE_SETUP.md)
- [Security review](docs/SECURITY_REVIEW.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Contributing guide](CONTRIBUTING.md)

## Engineering principles

1. Security and tenant isolation are part of the data model, not UI decoration.
2. Enforce authorization on the server and with PostgreSQL RLS.
3. Keep project files private and issue short-lived signed URLs only after access checks.
4. Keep business rules in domain services, not page components.
5. Use versioned, reversible database migrations.
6. Preserve source prototype behaviour where it is valuable, but validate it against the product requirements.
7. Prefer open standards and replaceable adapters for BIM and external integrations.
8. Never claim a feature is complete until it has tests and has been validated in the deployed environment.

## Current milestone

**Milestone 0 — product and engineering foundation:** consolidate prototype requirements, agree architecture, establish repository conventions and review database security.

**Milestone 1 — usable pilot:** authentication, organization/project membership, project dashboard, tasks, secure document metadata/storage and activity history.

The project is being developed incrementally. See the roadmap for sequencing and acceptance criteria.
