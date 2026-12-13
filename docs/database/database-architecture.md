# Database Architecture

CareerOS uses **PostgreSQL** (hosted on Supabase) managed through **Prisma 7** (`@prisma/adapter-pg` and `pg`).

- **Centralized Schema:** `prisma/schema.prisma`
- **Migrations:** `prisma/migrations/`
- **Prisma CLI Config:** `backend/prisma.config.ts` (resolves `../prisma/schema.prisma` and `../prisma/migrations`)
- **Runtime Client:** `backend/src/core/database/client.ts` (singleton `pg.Pool` + `PrismaPg` adapter; requires `backend/prod-ca-2021.crt` for verified TLS connections to Supabase PostgreSQL).

## Ownership & Integrity
- Domain entities (`Company`, `Contact`, `JobApplication`, `Task`, `Event`, `Activity`, `VaultDocument`, `JobDescription`, etc.) are scoped to `userId`.
- Composite foreign keys enforce same-user relational integrity.
- Deletions unlink optional dependent references transactionally before removing parent records.
