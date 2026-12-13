# CareerOS

CareerOS is a full-stack personal career operating system for managing job applications, target companies, professional contacts, tasks, interviews/calendar events, Career Vault documents, and AI-assisted career intelligence. It supports browser-local demo mode (`VITE_DATA_MODE=demo`) as well as an authenticated, owner-scoped PostgreSQL API mode (`VITE_DATA_MODE=api`).

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, TanStack Query, React Hook Form, Zod, `date-fns`, Lucide React
- **Backend:** Node.js, Express 5, TypeScript, Prisma 7, PostgreSQL (`@prisma/adapter-pg`, `pg`), Supabase Auth, Pino HTTP logging, Zod
- **Testing & Linting:** Vitest, React Testing Library, Playwright, Oxlint
- **Deployment:** Vercel (frontend), Render (backend), Supabase (PostgreSQL + Auth + Vault Storage)

## Repository Structure

```text
CareerOS/
├── src/
│   ├── app/          # App composition, routes, providers, AppShell layout, RequireAuth guard
│   ├── features/     # Business-owned modules (applications, vault, companies, contacts, etc.)
│   └── shared/       # Reusable UI primitives, layout, API client, demo data, global styles, types
├── backend/
│   ├── src/
│   │   ├── core/     # Config, Prisma database client, security/auth, error handling, Express types
│   │   └── features/ # Domain schemas/routes (applications, companies, contacts, tasks, calendar, data, profile, vault, career-intelligence)
│   ├── package.json
│   ├── prisma.config.ts
│   └── tsconfig.json
├── prisma/
│   ├── schema.prisma # Centralized PostgreSQL schema
│   └── migrations/   # Versioned SQL migrations
├── e2e/              # Playwright end-to-end tests
├── public/           # Static public assets
└── docs/             # Architecture, development, database, security, deployment, testing docs
```

## Architecture Overview

- **Frontend:** [Frontend Architecture](docs/architecture/frontend-architecture.md) (`src/app/`, `src/features/`, `src/shared/`)
- **Backend:** [Backend Architecture](docs/architecture/backend-architecture.md) (`backend/src/core/`, `backend/src/features/`)
- **Database:** [Database Architecture](docs/database/database-architecture.md) (centralized `prisma/` schema + migrations)
- **Authentication:** [Authentication & Authorization](docs/security/authentication-authorization.md) (Supabase Auth bearer verification + internal Prisma user mapping)

## Installation & Environment Setup

Requirements: Node.js 22+ and npm 10+.

```powershell
npm install
```

1. Copy `.env.example` to `.env.local` (for Vite frontend variables) and/or `backend/.env` (for backend API & Prisma variables).
2. See [Environment Variables](docs/development/environment-variables.md) and [Local Setup](docs/development/local-setup.md) for details.

## Development & Validation Commands

```powershell
# Run frontend (localhost:5173) and backend (localhost:3001) together
npm run dev

# Unit & integration tests (Vitest)
npm test

# Linting (Oxlint)
npm run lint

# Production builds
npm run build:web
npm run build:api

# Database & Prisma checks (non-destructive)
npm run prisma:validate
npm run prisma:generate
npm run db:check

# Playwright E2E
npm run typecheck:e2e
npm run test:e2e
```

## Deployment Architecture

- **Vercel (Frontend):** Root directory is repository root; build command `npm run build:web`; output `dist/`; `vercel.json` rewrites `/api/*` to Render.
- **Render (Backend):** Root directory is `backend/`; build command `npm run build`; start command `npm run start`.

## Documentation Index

See [docs/README.md](docs/README.md) for the complete documentation map.
