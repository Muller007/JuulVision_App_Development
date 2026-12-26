# JuulVision monorepo architecture

## Decision
A monorepo with two independently deployable Next.js apps and shared domain packages. Keep a modular platform, not microservices.

- Main App: operational project delivery and collaboration.
- Executive App: strategic portfolio visibility, governance and explicitly authorised executive actions.
- Shared packages: authentication, permissions, database access, activity contracts, shared UI and types.
- Shared backend: one Supabase Auth tenant, PostgreSQL database, private Storage service and trusted server-side functions.

## Migration staging
The existing Main App remains at repository root in stage one because its Vercel project currently targets the repository root. Executive App is introduced at `apps/executive-app`. The target Main App path is `apps/main-app`, documented as a migration destination until Vercel Root Directory is changed and verified. Do not remove the root app during this stage.

## Boundaries
Apps own routing, layouts and presentation, not separate copies of business data. Domain rules remain server-side. Executive reads operational summaries and activity through organisation-scoped services; it must not bypass RLS. Executive actions require explicit authorisation and audit.

## Deployment
Use separate Vercel projects from the same repo. Main App root remains repository root during transition; Executive App root is `apps/executive-app`. Both use the same approved Supabase URL and publishable key. Server-only secrets are configured in Vercel, never committed.
