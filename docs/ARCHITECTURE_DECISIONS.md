# Architecture Decisions

This file records the current direction. Decisions remain subject to stakeholder and technical validation.

## ADR-001: Modular monolith for the pilot

**Status:** Accepted for initial build

Use one Next.js application with domain modules. This keeps deployment and operations simple while maintaining boundaries between identity, organizations, projects, tasks, documents, meetings, audit and BIM.

Revisit service extraction only when measurable scaling, isolation or team-ownership needs justify it.

## ADR-002: Vercel for web hosting

**Status:** Proposed

Deploy the Next.js application to Vercel and use GitHub integration for preview deployments. Keep secrets in Vercel environment settings. Preview and production environments must use separate backend credentials when production data exists.

## ADR-003: Supabase as managed backend foundation

**Status:** Proposed

Use Supabase Auth, PostgreSQL and private Storage. PostgreSQL RLS provides a database-enforced tenant boundary in addition to application-level authorization. Do not rely on hiding UI controls as access control.

## ADR-004: Preserve prototype workflows, not prototype infrastructure

**Status:** Accepted

The Replit application is a React/Vite application using Clerk and a separate API/database stack. Its useful product workflows and visual patterns should inform the Next.js implementation. Do not carry across the old authentication or API architecture by accident.

The SBT-VALTUS HTML file is a focused audit/governance demo. Its concepts should be translated into proper server-side and database-backed controls.

## ADR-005: Open BIM standards behind an adapter

**Status:** Proposed

Keep model viewing and issue coordination behind a domain boundary. Evaluate IFC viewing and BCF exchange in a proof of concept before selecting a library/provider. Do not couple core project management to one BIM vendor.

## ADR-006: No premature paid infrastructure

**Status:** Accepted for prototype

Start with provider free tiers and small pilot data. Free tiers can have usage caps, sleep/pausing, limited backups or other restrictions; re-check current terms before relying on them. Upgrade when reliability, storage, security or usage requirements demand it.
