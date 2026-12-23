# Supabase Database Setup

## 1. Create a development project

1. Create a Supabase project in the Supabase dashboard.
2. Choose a region appropriate for the pilot's users and data-residency requirements.
3. Store the database password in a password manager.
4. In Project Settings / API, obtain the project URL and publishable (or anon) key.
5. Add those values to local `.env.local` and Vercel environment settings.

Never paste database passwords, access tokens or service-role keys into GitHub, chat, screenshots or client-side code.

## 2. Environment

The current starter expects:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Use the current Supabase publishable-key convention if the project dashboard provides it, and update the starter consistently. A privileged service-role/secret key is not needed for ordinary user-scoped operations and must never be exposed to the browser.

## 3. Apply migrations

The repository's SQL migrations are the source of truth. For the initial prototype:
1. Review every migration.
2. Test it in a disposable development Supabase project.
3. Apply it using the Supabase SQL Editor or Supabase CLI.
4. Verify tables, indexes, functions, RLS policies and storage policies.
5. Test with at least two users in separate organizations and one user without project membership.

Do not apply the starter migration to a production/shared project before completing the security review and resolving the bootstrap permission issues described in `SECURITY_REVIEW.md`.

## 4. Storage

Create private buckets for project documents and, later, BIM models. Store the bucket and object path in the database, not a permanent public URL. Storage policies must verify project membership and appropriate role before read, upload, update or delete.

For downloads, authorize the user first and then issue a short-lived signed URL. Avoid logging signed URLs or exposing them in analytics.

## 5. Local development with Supabase CLI (recommended)

After installing the Supabase CLI and Docker:
- `supabase init` (only if the repository has not already been initialized)
- `supabase start`
- `supabase migration up`
- `supabase db reset` for a clean local reset after confirming seed data is disposable

Keep local configuration and migration files in version control. Never commit local secrets.

## 6. Validation checklist

- [ ] Authenticated user can read their own profile.
- [ ] User cannot enumerate another organization's projects.
- [ ] Project member can access only assigned projects.
- [ ] Non-member cannot read project tasks/documents.
- [ ] Storage denies unauthorized object access.
- [ ] Organization/project bootstrap assigns the creator the expected owner/admin role.
- [ ] Audit events cannot be edited or deleted by ordinary clients.
- [ ] No service-role key is present in browser bundles or Git history.

## 7. Deployment order

Create and validate the development database first. Then connect Vercel preview deployments to the development project. Keep production data and credentials separate when a production environment is introduced.
