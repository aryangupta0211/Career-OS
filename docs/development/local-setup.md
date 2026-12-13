# Local Setup

## Prerequisites
- Node.js 22+
- npm 10+

## Install & Run
```powershell
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173`.
- Backend API runs at `http://localhost:3001`.
- Vite proxies `/api/*` requests to `http://localhost:3001`.

## Environment Files
- Frontend variables: `.env.local` (see [Environment Variables](environment-variables.md)).
- Backend variables: `backend/.env` or root `.env.local` (backend config loads `backend/.env`, then `.env.local`, then `.env` without overriding already-set variables).
- Local demo mode (`VITE_DATA_MODE=demo`) works without configuring Supabase or PostgreSQL.
