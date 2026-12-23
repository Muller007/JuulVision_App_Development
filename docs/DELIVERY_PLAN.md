# Delivery Plan

## Delivery principles

- Ship thin, complete workflows rather than disconnected screens.
- Keep the Replit prototype as a reference until route/API parity is mapped.
- Every feature must have authorization, validation, loading, empty and error states.
- Use migrations for schema changes and preview deployments for review.
- Do not put secrets or real client documents in demo environments.

## Phase 0 — Foundation and discovery

- [x] Establish repository and initial Next.js/Supabase starter.
- [x] Review supplied Replit and SBT-VALTUS prototypes.
- [x] Define consolidated product direction and target architecture.
- [ ] Confirm first customer workflow, roles and document classification.
- [ ] Inventory Replit routes, API operations, schema and integrations.
- [ ] Decide migration boundary and seed/demo data policy.

## Phase 1 — Secure workspace MVP

- [ ] Supabase Auth sign-in, sign-out and profile lifecycle.
- [ ] Organization creation and membership administration.
- [ ] Project creation, project membership and role enforcement.
- [ ] Project dashboard with reliable counts and next actions.
- [ ] Task CRUD, assignment, due dates, priorities and status transitions.
- [ ] Private document upload and metadata register.
- [ ] RLS and Storage policies with automated authorization tests.
- [ ] Activity events for core mutations.

## Phase 2 — Governance and document control

- [ ] Document version history and superseding relationships.
- [ ] Configurable classification/access levels.
- [ ] Review comments, approval decisions and stage sign-off.
- [ ] Explicit client-sharing controls.
- [ ] Audit trail filters, export and integrity monitoring.
- [ ] Meetings, minutes, decisions and linked actions.

## Phase 3 — BIM coordination

- [ ] IFC sample-model proof of concept and browser performance test.
- [ ] Model metadata, revisions and private storage.
- [ ] BCF issue import/export and issue assignment.
- [ ] Model viewer adapter and permission-aware access.
- [ ] Model-linked project issue dashboard.

## Phase 4 — AI-assisted workflows

- [ ] Secure document text extraction and indexing.
- [ ] Permission-filtered semantic search.
- [ ] AI summaries with source references and clear provenance.
- [ ] Human approval for consequential AI-generated actions.
- [ ] Usage controls, cost monitoring and model/provider abstraction.

## Release gates

A phase is not complete until:
1. Its main user journey works end-to-end.
2. RLS and server authorization are tested with allowed and denied roles.
3. Schema changes are captured in migrations.
4. No secrets are committed.
5. The Vercel preview build passes.
6. Documentation and environment variable examples are updated.
