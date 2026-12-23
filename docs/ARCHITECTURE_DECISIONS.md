# Architecture Decision Records

## ADR-001: Start with a modular monolith

**Status:** Accepted for MVP

Use one Next.js application with explicit domain modules and one Supabase project. Avoid microservices until scale, team boundaries or operational requirements justify them.

**Why:** The team can iterate quickly, deploy one unit to Vercel and keep transactional workflows close to the database.

## ADR-002: Supabase is the system of record

**Status:** Accepted for MVP

Use Supabase PostgreSQL for business data, Supabase Auth for identity and private Supabase Storage for project files. SQL migrations are the authoritative schema history.

**Why:** It reduces infrastructure overhead while retaining PostgreSQL, relational integrity, RLS and a clear path to scale.

## ADR-003: Vercel hosts the web application

**Status:** Accepted for MVP

Deploy the Next.js App Router application on Vercel. Keep application code portable and avoid coupling core domain logic to Vercel-only APIs.

**Why:** Fast preview deployments, GitHub integration and a low-friction initial operating model.

## ADR-004: Enforce access at multiple layers

**Status:** Accepted for MVP

Use Supabase Auth identity, server-side authorization checks and PostgreSQL Row Level Security. Storage policies must follow the same organization/project membership model.

**Why:** UI visibility is not a security boundary. A client must never gain access merely by changing a project ID or calling an endpoint directly.

## ADR-005: Audit events are append-only

**Status:** Accepted for MVP

Record security- and workflow-relevant actions using trusted server operations or database triggers. Deny ordinary update/delete operations. Include actor, organization, project, event type, entity reference, timestamp and safe metadata.

**Why:** The governance prototype makes traceability central. Browser-generated hashes and client-side logs are not trustworthy audit controls. Stronger integrity guarantees may require external immutable export and monitoring.

## ADR-006: Keep BIM integration behind an adapter

**Status:** Proposed

Represent model files, revisions and coordination issues in domain tables, while keeping viewer and IFC/BCF library choices behind a narrow integration boundary.

**Why:** BIM standards and browser tooling evolve. A replaceable adapter avoids locking the core project system to one viewer.

## ADR-007: Use a free-tier-first, usage-aware service plan

**Status:** Accepted for prototype phase

Start with free tiers where suitable, but track quotas, storage, bandwidth, database size, build minutes and function execution. Do not assume free tiers are suitable for production or sensitive client data without reviewing current terms and limits.
