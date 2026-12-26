# JuulVision authentication rollout

**Do not apply this to an unrelated Supabase project.** Both Main and Executive are independent Next.js deployments in this repository and must point at the same existing JuulVision Supabase Auth project. The public marketing website is not part of this change.

## 1. Configure the correct project

- Inspect the current database, Auth settings, existing migration history and policies before applying any changes.
- Apply the reviewed `supabase/migrations/0002_app_access.sql` exactly once to the JuulVision database. It adds an isolated app-entry grant table and does not require the prototype starter schema to have been applied first.
- In Authentication settings, disable public user signup and anonymous sign-in; enable and configure the email/password provider and email confirmations. Enforce a minimum password length of at least 12 and set appropriate Auth rate limits and email delivery.
- For production, use a verified email sender / custom SMTP and the correct Site URL and exact approved redirect URLs. For each app allow its exact `https://<app-host>/auth/callback` (preview and localhost only where approved). Do not use wildcard production redirects.
- Use the project URL and publishable key or legacy anon key. Never use a service-role or secret key in a client environment.

## 2. Configure Vercel environments

Both deployments share the same project URL and key. Set these separately for each project's Preview and Production environment:

| Variable | Value |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Existing JuulVision project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Existing JuulVision public key (or NEXT_PUBLIC_SUPABASE_ANON_KEY for legacy anon key) |
| NEXT_PUBLIC_APP_URL | **That app's own HTTPS origin** without a path or trailing slash requirement |

Main is built from repository root. Executive is built from `apps/executive-app`; Vercel must include workspace source outside the root directory and use the root npm workspace lockfile. See MONOREPO_DEPLOYMENT.md. Local main origin is http://localhost:3000 and executive is http://localhost:3001. Set the per-app origin when running/deploying each independently. Sign-in intentionally fails closed when configuration or access grants are missing.

## 3. Create approved identities and explicit app access

Only trusted administrators may provision identities or grant app access. Do not share passwords, service-role keys or Auth tokens in chat, Git or email. There is no public registration UI.

1. In Supabase Authentication > Users, use the administrator workflow to create/invite the intended verified email account. If a password is required to create the identity, generate a cryptographically strong temporary password and do not disclose it; the user can choose a password using the recovery flow. Verify ownership of the email before manually confirming an account.
2. Copy the user's **Auth UUID** from the approved project. Run only the required grant(s) in the Supabase SQL Editor as an authorised administrator, substituting the actual UUID. Example (for a user explicitly approved for both apps):

```sql
insert into public.juulvision_app_access(user_id, surface)
values ('<actual-auth-user-uuid>'::uuid, 'main'),
       ('<actual-auth-user-uuid>'::uuid, 'executive')
on conflict (user_id, surface) do nothing;
```

A normal operational user receives only the `main` row. A user approved only for Executive receives only `executive`. App users cannot write this table, even if they forge a client-side role. The previously requested first test user must be verified in the correct project before granting access; do not seed any account automatically.

3. The user opens the correct app's Forgot password page. The default Supabase PKCE recovery email returns an authorization code to that app's `/auth/callback`. They must open the email in the same browser that requested it and choose a new unique password. The callback verifies the session and the user's existing app grant before showing password setup.
4. Optional dashboard invitation templates: if the project supports custom email templates, direct the invite link to the appropriate approved app's `/auth/callback?token_hash={{ .TokenHash }}&type=invite`. For recovery templates use type=recovery. Verify template support, callback and email delivery in a non-production test before relying on it. The implementation only accepts invite/recovery token-hash types and does not accept a caller-supplied redirect destination. Some new free projects need custom SMTP or an eligible plan to customise email templates; the normal PKCE recovery flow does not require this template change.
5. Sign into each explicitly granted app with the same email/password. Separate host-only HttpOnly cookies are used for Main and Executive; a login in one app is not an automatic login into the other.

To revoke app access:
```sql
delete from public.juulvision_app_access
where user_id = '<actual-auth-user-uuid>'::uuid and surface = 'executive';
```
Use the actual approved user/surface only. The next protected request checks the live grant. For account deactivation revoke grants on both surfaces and follow the Auth session revocation procedure. Do not rely on a stale JWT metadata role or on deleting a user alone to enforce immediate access denial.

## 4. Testing before rollout

Run from the repository root:

```sh
npm ci
npm run test:auth
npm run build:main
npm run build:executive
npm run test:auth:smoke
```

Verify in preview with approved test accounts and non-confidential fixtures:
- Guest / direct private URL: redirected to sign-in; no private API data.
- Missing environment or missing grant table: fails closed.
- Wrong credentials: generic error.
- Confirmed main-only user: Main allowed; Executive refused, including direct URL.
- Executive-only user: Executive allowed; Main refused unless separately granted.
- Dual-approved user: both apps allowed after independent sign-in.
- Browser attempts to insert/update/delete permission rows: denied; another user's rows cannot be read.
- Password recovery/invalid link/expired link, logout, cookie behaviour, restrictive cache headers, and grant removal while signed in.
- Existing demo workspace navigation stays functional.

The HTTP smoke test uses an isolated fake Auth/Data API server and synthetic session cookies on local ports 3100, 3101 and 3901. It checks the built apps, unauthenticated redirects, main/executive grants and revocation, not real provider credentials or email delivery. Run it after both builds and with those ports free.

The dashboards still use illustrative, hardcoded data. Authentication and app-surface grants do not yet implement the business-record integration or organisation/project-specific authorization. Before enabling live project data, inspect and strengthen all actual database RLS and private Storage policies, including anonymous denial and project/organisation scoping. Every future server action must separately authorize the record and operation; never trust role selection in the demo UI. Design MFA for executive accounts before sensitive financial or client data is opened. Do not treat a compiled build as evidence that hosted login, email delivery or permissions have been verified.
