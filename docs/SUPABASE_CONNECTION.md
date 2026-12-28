# Supabase connection check

JuulVision uses the Supabase URL and public publishable key in both its browser
and server clients. The existing environment variable name
`NEXT_PUBLIC_SUPABASE_ANON_KEY` is retained for compatibility; it may contain
the newer `sb_publishable_...` key.

## Required environment variables

Set these in the deployment platform's server/build environment:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase Project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase publishable key.

Do not commit `.env.local` or any secret key. Never expose a Supabase
`service_role` or secret key through a `NEXT_PUBLIC_*` variable or browser code.
The service-role key is not required for the browser connection check.

## Verify the connection

After deploying the branch, open:

`/api/health/supabase`

A successful response reports `supabaseReachable: true` and
`databaseSchemaReady: true`. The check performs a read-only query against
`public.organizations`; Row Level Security remains active, so an unauthenticated
request can correctly return no organization rows.

If Supabase is reachable but the table is missing, the endpoint reports that
the database migration has not made the expected table available. Do not apply
the migration to a production database until the existing schema, policies,
and project data have been reviewed.

The endpoint returns generic messages only. It does not return raw provider
errors, credentials, or database records.
