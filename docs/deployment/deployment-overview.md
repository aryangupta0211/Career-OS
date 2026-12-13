# Deployment Overview

CareerOS deploys as two coordinated services backed by Supabase:

- **Frontend (Vercel):** Built from the repository root (`dist/`), serving the React SPA and rewriting `/api/*` requests to the Render backend via `vercel.json`.
- **Backend (Render):** Built and started from `backend/`, serving Express `/api/*` endpoints and connecting to Supabase PostgreSQL using `prod-ca-2021.crt`.
- **Supabase:** Provides PostgreSQL, Supabase Auth, and Vault object storage.
