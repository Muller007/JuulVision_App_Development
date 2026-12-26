# JuulVision shared security model

## Identity
One Supabase Auth project and one user identity across both apps. Separate deployments do not mean separate identity stores.

## Authorisation
Organisation membership and project membership are distinct scopes. Executive access is an explicit organisation-level grant; a project role or generic administrator label must not silently grant executive access. UI helpers are convenience only. Every protected page, server action, route, query and mutation must enforce permissions server-side. Supabase RLS is the final data boundary.

## Tenant isolation
Every organisation-owned record must carry or resolve to an organisation ID. Project records must be scoped through their project. Never trust browser-supplied IDs without checking membership.

## Audit
Audit history is append-only for application users. Actor identity comes from verified session. Only trusted server/database paths write events. Users cannot update or delete history.

## Secrets
Publishable/anonymous key may be used in browser code only with correct RLS. Service-role key is server-only and never uses a NEXT_PUBLIC_ prefix. Never commit populated environment files. Rotate any privileged secret committed to Git and review history.

This is the target model, not evidence that production auth, RLS or activity integration has been implemented or tested.
