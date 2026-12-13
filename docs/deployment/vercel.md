# Vercel Deployment (Frontend)

Configuration is defined in `vercel.json` at the repository root:

- **Root Directory:** `.` (repository root)
- **Framework:** `vite`
- **Build Command:** `npm run build:web`
- **Output Directory:** `dist`
- **API Proxy Rewrite:** `/api/:path*` → `https://careeros-api-ov72.onrender.com/api/:path*`
- **Environment Variables:** Configure `VITE_DATA_MODE`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel Project Settings.
