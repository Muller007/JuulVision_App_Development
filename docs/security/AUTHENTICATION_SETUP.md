# Invite-only authentication for JuulVision

This release protects both app entry points with Supabase Auth and administrator-controlled application grants. Both applications use the same identity provider; their Vercel domains maintain separate host-only sessions. Logging into one does not silently log into the other.

## 1. Configure Supabase (development/preview first)

- Review the new standalone migration `supabase/migrations/20261226150000_juulvision_app_access.sql`. Apply only to the intended database after confirming the table does not exist. Do not run the unrelated starter migrations in a shared or production database before their security review.
- In Authentication settings, enable the email provider, disable public signup and require verified email addresses. The app itself has no sign-up endpoint and requests email OTP with `shouldCreateUser: false`.
- Configure a reputable SMTP provider for reliable delivery and configure suitable auth rate limits. Do not commit SMTP credentials. For code sign-in, customize the Magic Link email template to include the one-time token (`{{ .Token }}`) rather than a confirmation link; test the delivery in a development account.
- In Authentication > Users, provision accounts through the Supabase dashboard or supported Admin API. Never insert users directly into `auth.users`, store plain-text passwords, or transmit passwords through GitHub/chat. Use verified email ownership. An approved user without a password can use the emailed code; password-based accounts can use a password established via an authorized secure process. User self-service password reset is not included in this release.

## 2. Grant access

A verified Supabase identity alone does **not** authorize either application.

Use the user UUID shown in the Auth > Users dashboard. As a database administrator, run the following reviewed SQL with the actual UUID substituted for the placeholder. Grant only the roles explicitly approved.

```sql
-- Example: first approved test account with Main and Executive access.
-- The minimum default Main role is project_manager (not administrator).
insert into public.juulvision_app_access (user_id, surface, role)
values
  ('<verified-user-uuid>'::uuid, 'main', 'project_manager'),
  ('<verified-user-uuid>'::uuid, 'executive', 'executive')
on conflict (user_id, surface) do nothing;
```

For Main-only users omit the executive grant. Supported Main roles are project_manager, consultant, contractor and administrator. Only explicitly approved accounts may receive executive grants. Revoke access by deleting that account's specific grant in the SQL Editor; role changes require trusted administration. Clients may read their own grants but may not insert, edit or delete grants.

These app-entry grants are deliberately distinct from future organisation/project membership, RLS and document access. Do not treat an App role as permission to access all clients' data.

## 3. Configure both Vercel projects

For the Preview environment of **both** JuulVision projects, set the same intended development Supabase project URL and publishable key:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (NEXT_PUBLIC_SUPABASE_ANON_KEY is a legacy fallback)

No service-role key is required for sign-in. Use Vercel's Environment Variables UI, never a committed .env.local. Redeploy both previews after configuration changes. Production remains unchanged until the migration, email settings, test accounts and preview acceptance tests pass. Repeat configuration using the approved production project before merging.

## 4. Acceptance and negative tests

- [ ] Both unauthenticated app URLs return sign-in, not dashboards.
- [ ] Missing configuration or failed grant lookup shows an unavailable state, never a demo bypass.
- [ ] An invited, verified, Main-only account can log into Main but not Executive.
- [ ] An approved dual-app account can log into both (separate sessions).
- [ ] A valid Supabase account with no grant is denied both.
- [ ] Invalid password and invalid/expired OTP produce helpful generic errors.
- [ ] Email code cannot create an account for an uninvited address.
- [ ] The approved account cannot modify or insert its grants or read grants belonging to another identity through the Supabase client API.
- [ ] Logout clears this application's session; protected pages cannot be opened by reloading.
- [ ] Revoking a grant prevents access on the next server navigation/reload.
- [ ] Session refresh works without manually re-entering credentials during normal use.
- [ ] Test keyboard navigation, large text and mobile layouts; test provider rate limits and email deliverability.

## 5. Security boundary and next steps

Next.js Server Components verify the authenticated user with Supabase Auth and check the current database grant on each root page request. Server Actions authenticate and validate the grant before navigating. Middleware refreshes cookie-backed sessions; it is not the authorization decision. Cookies are host-only, HttpOnly, SameSite=Lax, Secure on hosted production/preview builds, and responses are not publicly cached.

The sample dashboards contain illustrative data only; client-side JavaScript cannot be used as a security boundary. The Main role controls navigation and demonstration tasks, not project-data permissions. Do not connect live data until tenant/organisation/project RLS, private file policies, authorization for all server-side queries/mutations and audit controls are implemented and validated. MFA for executive accounts, password-reset and invite administration workflows, formal security testing, recovery and monitoring remain release gates for commercial use. Signing out locally does not revoke all other devices or applications.

Official references:
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- https://supabase.com/docs/guides/auth/auth-email-passwordless
- https://supabase.com/docs/guides/database/postgres/row-level-security
