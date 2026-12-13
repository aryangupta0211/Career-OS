# System Architecture Overview

CareerOS is a **feature-based modular monolith** with one frontend SPA, one Express API server, and one centralized PostgreSQL database:

1. **Frontend (`src/`):** React 19 + Vite SPA. Calls relative `/api/*` endpoints (proxied by Vite in local dev and by `vercel.json` in production) or operates in browser-local `demo` mode via `localStorage`.
2. **Backend (`backend/src/`):** Express 5 API server. Validates Supabase bearer tokens in `core/security/`, resolves the internal Prisma user, enforces user ownership, and serves `/api/auth`, `/api/data`, `/api/profile`, `/api/vault`, `/api/intelligence`, and `/api/health`.
3. **Database & Storage:** PostgreSQL (via Prisma 7 in `prisma/`) and Supabase Auth + Supabase Storage (for Career Vault documents).
