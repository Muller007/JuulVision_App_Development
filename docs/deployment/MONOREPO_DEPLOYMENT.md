# Monorepo deployment runbook

## Current stage
Keep the existing Main App Vercel project at repository root for this foundation PR.

## Executive App
Create a separate Vercel project connected to this repository; set Root Directory to `apps/executive-app`. Configure the same approved Supabase project values as Main App. Do not add service-role credentials to browser-exposed variables.

## Main App migration (later PR)
1. Verify Executive preview deployment.
2. Move existing app source and all required Next configuration into `apps/main-app`.
3. Change existing Main App Vercel Root Directory to `apps/main-app` in a coordinated release.
4. Verify clean install/build, auth callback URLs, environment variables, domains and previews.
5. Keep rollback to the previous root deployment until the new deployment is verified.

Keep local environment files out of Git. Add server-only secrets only when a reviewed server-side feature requires them.
