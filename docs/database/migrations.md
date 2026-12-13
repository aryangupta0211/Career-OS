# Database Migrations & Safety

## Safe Verification Commands
```powershell
# Validate schema syntax and configuration
npm run prisma:validate

# Regenerate Prisma Client (no DB changes)
npm run prisma:generate

# Read-only PostgreSQL connectivity & table check
npm run db:check
```

## Migration Rules
- Never modify, rename, or delete already-applied SQL files in `prisma/migrations/`.
- Never run `prisma migrate reset` or `prisma db push` against shared or production databases.
- For approved schema changes on an isolated development database:
  - Create migration: `npm run prisma:migrate --workspace @careeros/api -- --name describe_change`
  - Apply reviewed migrations: `npm run prisma:migrate:deploy`
- Use a direct PostgreSQL connection or Session Pooler URI (not Transaction Pooler) for Prisma CLI migrations.
