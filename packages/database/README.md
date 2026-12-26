# Shared database boundary

Foundation only. Existing SQL migration remains under `supabase/migrations`; this PR does not connect to or modify the live Supabase project.

Both applications must use one Supabase project and canonical schema. Normal operations use the authenticated user's session and RLS. Privileged operations stay server-side. Generate database types from the approved schema. Do not create a second database or duplicate business records for the Executive App. Never expose service-role credentials in a browser bundle.
