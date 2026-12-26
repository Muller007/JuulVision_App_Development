# Main App migration status

The working Main App remains at the repository root during stage one. Its Next.js source is under `src/app`; Supabase helpers are under `src/lib/supabase`. This is deliberate because the current Vercel project targets the repository root. Moving it before changing and verifying Vercel Root Directory would break deployment.

Target: move the root application into this directory in a dedicated migration PR after the Executive App has been reviewed, Vercel settings are prepared, shared imports/configuration are migrated, and clean install/build checks pass. Do not delete the root app until the new deployment is verified.
