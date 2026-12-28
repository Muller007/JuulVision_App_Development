# JuulVision database setup and migration baseline

Both app surfaces use one JuulVision PostgreSQL project. The Main workspace is project-scoped; Executive is read-only and company-scoped, with MFA. Design previews use isolated fixture data and must not query the production database anonymously.

## Existing production project

Use **JuulVision Production** (project reference `pthhnzspaxxhenfrksol`, organization JuulVision). Never substitute Asili Tech or the marketing website. The December 28, 2026 audit saw nine existing application tables, RLS enabled on all nine and an empty Supabase migration history. The schema was created through manual operations. In particular, live `juulvision_app_access` had a policy called `Read own app grants`, allowing authenticated identities to select their own grants without the explicit anonymous-JWT check in 0002. Do not silently mark this as an exact baseline.

`supabase/legacy/0001_core_schema.sql` is archived for reference, not for deployment. Its broad prototype policies are unsuitable, and it was not installed in production. The active migration sequence starts at 0002. Do not run the legacy script, reset production, or re-run 0002–0004 on existing tables.

## Development and tests

Use a disposable local Supabase development stack or an explicitly authorized separate development project. Authenticate the Supabase CLI using the official login workflow; never paste access tokens, DB passwords, API secrets or service-role keys into chat, GitHub or browser-side code.

```bash
npm ci
npm run test:auth
npm run test:db
npm run build:main
npm run build:executive
```

The database tests use PGlite synthetic users in two companies and apply the actual migrations. They cover project and organization isolation, read-only Executive (AAL2), manager/worker permissions, controlled project creation, no cross-project milestone or task assignments, exact invoker-view progress, audit history and revocation. They do not replace real Supabase Auth, PostgREST or deployment acceptance tests.

Run `node tests/baseline-inventory.mjs` to print a disposable 0002–0004 catalog fingerprint. Run the read-only `supabase/verification/baseline_inventory.sql` against production (SQL Editor) to compare catalog sections. It contains no customer-data queries. Differences in PostgreSQL versions, relation ownership, default grants, names or SQL formatting may need exact definition review; a matching limited inventory is not a full schema diff.

## One-time production migration-history reconciliation

The following is an operator-reviewed deployment gate, **not an automatic production script**.

1. Confirm the production target, arrange a verified recoverable backup and record the current migration history. Export a schema-only dump; use a disposable Supabase database to replay 0002–0004. Compare public and private JuulVision objects, constraints, indexes, functions including owners/security settings/execute grants, RLS policies, table and column privileges, and unrelated objects. Review any differences.
2. For the observed policy-name/definition drift only, review `supabase/verification/reconcile_app_access_policy.sql`. It validates the exact observed legacy policy before aligning it with 0002; it does not grant access or enable registration. If another definition exists, the transaction fails and requires review. Confirm the final policy and repeat the baseline comparison. Do not run this on a project whose baseline is unreviewed. Investigate any other drift before marking a version applied.
3. Use the current Supabase CLI with authorized JuulVision account access. For the v4-style CLI, link the correct project and inspect the history:

   ```bash
   supabase link --project-ref pthhnzspaxxhenfrksol
   supabase migration list --remote
   ```

4. **Only once verified** that 0002, 0003 and 0004 are represented by the live schema (and no other unexpected changes), record the already-applied versions, without executing their DDL:

   ```bash
   supabase migration repair 0002 0003 0004 --status applied --remote
   supabase migration list --remote
   ```

   Use the linked project's current supported CLI syntax (`--linked` on older CLI versions). Never mark a missing migration as applied or manually fabricate history records. Official reference: https://supabase.com/docs/reference/cli/supabase-migration-repair
5. Review the migration plan with `supabase db push --dry-run --remote` (confirm supported flags with the installed CLI). Only `0005_project_management.sql` should be pending. Apply after verifying a disposable Supabase environment, the backup and authorization. Do not seed production with test projects. Use the CLI's tracked deployment, not an untracked SQL-editor apply. Run the security and performance advisors and test authorized roles in both real apps.

## Project-management rollout (0005)

The additive transaction creates organization-scoped project-provisioning grants, project stages, milestones, risks/issues and a security-invoker progress view. It preserves existing project records, updates the activity-event vocabulary, restricts task reassignment to managers, and adds three covering indexes. The new app controls remain staged if 0005 is absent, while existing tasks continue to work. No real grant or fixture data is inserted by 0005.

- A trusted operator must explicitly assign a confirmed Main administrator to `juulvision_organization_project_admins` for the intended company. This is separate from app access and Executive company access; obtain authorization for the exact identity and company before assigning. The controlled project-creation function atomically creates the project and its initial manager membership.
- Trusted admins assign additional project members. Managers can change project metadata, record stages, milestones and risks, and set task deadlines and assignees. Ordinary assigned workers can only update task status. Executive-only users can read their company's records with AAL2 but cannot create or modify them.
- Progress is **unweighted task completion**, not physical construction completion. Empty projects show no percentage. Overdue counts use the database date; exact counts cover all records while UI lists are capped. Milestones have their own completion and overdue counters.
- No live documents, BIM models or financial records are introduced; private storage and separate module-specific policies are required before those features.

## App environments

Configure `NEXT_PUBLIC_SUPABASE_URL` and the supported publishable/anon-key variable in each app's Vercel environment; never expose a privileged key. Keep test deployments pointed at a development Supabase project. Public previews are intentionally accessible without login and do not contain live data. Do not open external registration until the separate email and MFA rollout is approved and tested.
