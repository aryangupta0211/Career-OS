# Environment Variables

Never commit real credentials, tokens, `.env`, or `.env.local` files.

## Frontend Public Variables (`VITE_` prefix)
Loaded by Vite from `.env.local` at the repository root (or Vercel environment settings in production):
- `VITE_DATA_MODE`: `demo` (default, browser `localStorage`) or `api` (authenticated Express API).
- `VITE_SUPABASE_URL`: Supabase project URL (required when using Supabase Auth / `api` mode).
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Supabase anon/publishable key (required when using Supabase Auth / `api` mode).

> Never expose private server credentials (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) with a `VITE_` prefix.

## Backend Private Variables
Loaded from `backend/.env` (or root `.env.local` / `.env` locally, and Render environment variables in production):
- `PORT`: API port (default `3001`).
- `WEB_ORIGIN`: Allowed CORS origin (default `http://localhost:5173`).
- `NODE_ENV`: `development`, `test`, or `production` (default `development`).
- `DATABASE_URL`: PostgreSQL connection URI (must use `postgres:` or `postgresql:` protocol).
- `SUPABASE_URL`: Supabase project URL (must be paired with `SUPABASE_PUBLISHABLE_KEY`).
- `SUPABASE_PUBLISHABLE_KEY`: Supabase publishable key for JWT verification.
- `SUPABASE_SERVICE_ROLE_KEY`: Optional service-role key for server-side Supabase Storage operations in Career Vault.
- `VAULT_STORAGE_BUCKET`: Storage bucket name (default `careeros-vault`).
- `VAULT_MAX_FILE_SIZE_BYTES`: Max file upload size in bytes (default `20971520` / 20 MB).
- `VAULT_USER_QUOTA_BYTES`: Per-user Vault storage quota in bytes (default `104857600` / 100 MB).
- `VAULT_PROJECT_QUOTA_BYTES`: Project-wide Vault storage quota in bytes (default `1073741824` / 1 GB).
- `VAULT_SIGNED_URL_EXPIRES_IN_SECONDS`: Signed download URL TTL in seconds (default `300`).
