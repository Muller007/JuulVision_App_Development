# Deployment Guide

## Supabase
1. Create a development project.
2. Copy the Project URL and anon/publishable key into `.env.local`.
3. Keep the service-role key server-only.
4. Review and apply SQL migrations.
5. Create private storage buckets only when their policies are ready.

## Vercel
1. Import the GitHub repository into Vercel.
2. Select the Next.js framework preset.
3. Add environment variables for Preview and Production separately.
4. Deploy a Preview first.
5. Test authentication, RLS, storage permissions and critical workflows.
6. Promote to Production only after review.

## Operational safeguards
- Separate development, preview and production environments.
- Back up production data and test restore procedures.
- Monitor application errors and database usage.
- Rotate compromised secrets immediately.
- Do not use production client files in development or demos.
