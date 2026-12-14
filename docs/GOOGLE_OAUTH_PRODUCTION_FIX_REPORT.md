# Google OAuth production callback fix

## Root cause

Vercel only proxied `/api/*`; direct requests to React routes such as `/auth/confirm` returned Vercel 404 before the SPA loaded. After the SPA loaded, the shared confirmation route showed the email OTP screen even for the Google OAuth callback.

## Implemented fix

- Added the Vercel SPA fallback after the existing Render API rewrite. API traffic remains proxied to Render.
- The Google callback is identified by its application-owned `next` parameter. It waits for Supabase session restoration and, in API mode, the existing `/api/auth/provision` flow before navigating.
- Email OTP confirmation remains a separate route state and is never displayed for the OAuth callback.
- Return destinations are allowlisted internal workspace routes only; malformed, external, protocol-relative, backslash, and unknown paths use `/dashboard`.

## Required dashboard configuration

- Supabase Site URL: `https://career-os-three-sigma.vercel.app`
- Supabase redirect URLs: `https://career-os-three-sigma.vercel.app/auth/confirm` and `http://localhost:5173/auth/confirm`
- Google Cloud Authorized Redirect URI: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

Do not place provider credentials or tokens in the frontend. No production credentials, database records, schema, migrations, or backend authorization were changed.

## Verification

Run `npm test`, `npm run build:web`, `npm run build:api`, `npm run lint`, `npm run typecheck:e2e`, and `npm run prisma:validate` before deployment. Provider-dashboard settings and live Google consent require manual verification.
