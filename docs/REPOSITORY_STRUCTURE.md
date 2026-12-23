# Repository Structure

This is the target structure for a maintainable Next.js modular monolith. Adopt it incrementally; do not move or delete existing code until imports, deployment and current behaviour are understood.

```text
src/
├── app/
│   ├── (marketing)/
│   ├── (auth)/
│   ├── (workspace)/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── documents/
│   │   ├── tasks/
│   │   ├── meetings/
│   │   ├── search/
│   │   └── settings/
│   ├── api/                    # Only for integrations/webhooks where needed
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                     # Generic, reusable primitives
│   ├── layout/                 # Sidebar, topbar, navigation
│   └── shared/                 # Cross-domain application components
├── features/
│   ├── identity/
│   ├── organizations/
│   ├── projects/
│   ├── tasks/
│   ├── documents/
│   ├── meetings/
│   ├── audit/
│   ├── search/
│   └── bim/
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client
│   │   ├── server.ts           # Server client with cookie handling
│   │   └── admin.ts            # Optional server-only privileged client
│   ├── auth/
│   ├── validation/
│   └── utils/
└── types/

supabase/
├── migrations/
├── seed/
└── config.toml                 # If Supabase CLI is adopted

docs/
├── PRODUCT_OVERVIEW.md
├── PRODUCT_REQUIREMENTS.md
├── SYSTEM_ARCHITECTURE.md
├── DATABASE_DESIGN.md
├── DATABASE_SETUP.md
├── SECURITY_REVIEW.md
├── DEVELOPMENT_ROADMAP.md
└── decisions/
```

## Module boundary

Each feature should own its domain-specific components, schemas, service functions and types where practical. For example:

```text
src/features/projects/
├── components/
├── schemas/
├── services/
├── queries/
└── types.ts
```

Keep UI components focused on presentation. Put permission checks and business rules in server-side services. Avoid circular dependencies between features; shared infrastructure belongs in `src/lib`.

## Rules

- Use Server Components by default; add Client Components only for interaction/state that requires them.
- Do not import server-only modules into client components.
- Keep Supabase service-role credentials in server-only code and only when necessary.
- Validate all untrusted input at the server boundary.
- Use database migrations for schema changes; do not make undocumented dashboard-only schema edits.
- Keep generated code and third-party UI primitives clearly distinguishable from product-specific business logic.
