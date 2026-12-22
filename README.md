# JuulVision — Development Starter

A structured foundation for the JuulVision architectural project-management and BIM collaboration platform.

> This is a starter package, not a finished production application. It establishes the proposed architecture, documentation, database baseline and implementation sequence. It does not contain the private Replit workspace or the existing GitHub repository source code.

## Product direction

JuulVision should coordinate architectural projects, people, deliverables and information. It should **not** attempt to recreate Revit, Archicad or other BIM authoring software.

Initial product capabilities:
- Project workspace, members, roles and project stages.
- Tasks, milestones, due dates and overdue visibility.
- Client-facing project progress.
- Controlled document storage, version history and review/approval.
- Audit trail for important actions.
- BIM model references, IFC viewing and BCF issue coordination as a later module.

## Proposed stack

- Next.js App Router + TypeScript
- Vercel hosting
- Supabase PostgreSQL, Auth and private Storage
- Tailwind CSS and accessible component system
- IFC/BCF integration to be selected after a technical proof of concept

The existing Replit prototype reportedly uses React/Vite, Express, Clerk and Drizzle. Treat this package as a target architecture proposal. Before replacing anything, compare it with the live source and preserve working workflows.

## Getting started

1. Review `docs/` and agree the architecture.
2. Create a Supabase project.
3. Copy `.env.example` to `.env.local` and fill in the values from Supabase.
4. Apply the SQL migration in `supabase/migrations/`.
5. Install the app dependencies with `npm install`.
6. Run `npm run dev`.

## Environment variables

See `.env.example`. Never commit real credentials, service-role keys or database passwords.

## Security baseline

- Keep document and model storage private.
- Enable Row Level Security on every exposed business table.
- Enforce authorization on the server and in database policies.
- Use project membership to scope project access.
- Treat audit records as append-only; do not rely on browser-side hashes as proof of integrity.
- Do not store BIM files as public URLs.

## Suggested first delivery

Milestone 1: authentication, organization membership, projects, project membership, tasks and secure document metadata/storage.

Milestone 2: document versions, review/approval workflow, notifications and audit history.

Milestone 3: IFC model viewing and BCF issue coordination.

See `docs/DEVELOPMENT_ROADMAP.md`.