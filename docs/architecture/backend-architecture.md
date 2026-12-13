# Backend Architecture

The backend (`backend/src/`) is an Express 5 modular monolith split into `core/` and `features/`:

## `backend/src/core/` (Shared Infrastructure)
- `config/config.ts`: Loads environment variables (`backend/.env`, root `.env.local`, root `.env`) and validates them with Zod.
- `database/`: `client.ts` (Prisma singleton + `pg.Pool` with Supabase CA TLS), `status.ts`, `check-connection.ts`.
- `security/`: `supabaseClient.ts`, `middleware.ts` (`requireAuth`), `identity.ts`, `provisioning.ts`, `provisionRoute.ts` (`/api/auth`).
- `errors/errorHandler.ts`: Centralized Express error handler mapping Prisma and Vault storage errors to safe HTTP responses.
- `types/express.d.ts`: Express `Request` augmentation (`request.auth`).

## `backend/src/features/` (Business Modules)
- `applications/`, `companies/`, `contacts/`, `tasks/`, `calendar/`: Domain Zod schemas, enum mappers, and DTO formatters.
- `data/`: Thin `/api/data` orchestration router preserving the aggregate GET/POST/PATCH/DELETE API contract and transactional ownership checks.
- `profile/`: `/api/profile` routes and tests.
- `vault/`: `/api/vault` routes, storage providers (`storage.ts`), quota accounting (`quota.ts`), `cuid.ts`, and tests.
- `career-intelligence/`: `/api/intelligence` routes, JD extractor, resume matcher, preparation generator, document processor/search, skills matcher, and tests.
