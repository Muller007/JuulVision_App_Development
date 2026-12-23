# Prototype Inventory

This inventory is based on the supplied `Recent-Work.zip`, `JuulVision_Development_Starter.zip` and `SBT-VALTUS prototype.html`.

## Replit export: Juul Vision

The exported `artifacts/juul-vision` frontend contains routes/screens for:
- Landing and sign-in
- Executive dashboard
- Projects and project detail
- Documents
- Meetings
- Tasks
- Audit
- Search
- Users

The frontend uses React, Vite, Wouter, Clerk React, TanStack Query, Tailwind and shadcn-style UI components. The wider export also contains API client packages, Zod-generated API types, Drizzle database schema packages and OpenAI/Anthropic integration packages.

The Replit source therefore represents a broader existing system than the minimal Next.js starter. Its actual server routes, database runtime, environment configuration and integration behaviour must be reviewed before migration. The supplied export includes build artifacts and generated packages; do not copy all of it into the new application indiscriminately.

## SBT-VALTUS HTML prototype

The standalone prototype is labelled as a construction audit and governance demo for Limassol Marina Residences. It demonstrates:
- Three example roles: Principal Architect, Procurement Lead and Site Contractor
- Role-dependent permissions for uploads, approvals, sign-off, export and user management
- A document vault with access levels
- Allowed and denied action logging
- A browser-side hash-chain verification demonstration
- An access matrix

Treat names, IP addresses, documents and events in this file as demo data, not real project records.

## Starter repository

The GitHub repository currently contains a Next.js 15 / React 19 / TypeScript starter, Supabase browser/server client helpers, product/architecture documentation and a core SQL migration.

## Migration approach

1. Map each Replit screen to a product requirement and target Next.js route.
2. Map existing API operations and Drizzle tables to the Supabase domain model.
3. Identify fields/relationships that need preserving (e.g. project location, budget/risk, document discipline/revision, meetings/actions).
4. Rebuild authentication around Supabase Auth; do not keep Clerk and Supabase Auth as competing identity systems unless a deliberate migration plan requires it.
5. Reuse design patterns and UI components where licensing and dependency compatibility allow.
6. Test each migrated workflow against the acceptance criteria and RLS policies.
