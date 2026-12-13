# Render Deployment (Backend)

Configuration is defined in `backend/package.json`:

- **Root Directory:** `backend`
- **Build Command:** `npm run build` (runs `prebuild` → `prisma generate`, compiles `tsconfig.json` to `dist/`, and copies `prod-ca-2021.crt` to `dist/prod-ca-2021.crt`)
- **Start Command:** `npm run start` (`node dist/server.js`)
- **Environment Variables:** Configure `PORT`, `WEB_ORIGIN`, `NODE_ENV=production`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `VAULT_*` in Render Service Environment Settings.
