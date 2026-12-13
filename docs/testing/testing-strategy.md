# Testing Strategy

CareerOS uses three complementary verification layers:

1. **Unit & Integration Tests (Vitest):**
   - Co-located next to the modules they test under `src/` and `backend/src/`.
   - Frontend component tests use `@vitest-environment jsdom` and React Testing Library.
   - Run all unit/integration tests: `npm test` (`vitest run src backend/src`).
2. **Static Analysis & Builds:**
   - Lint: `npm run lint` (`oxlint`)
   - Frontend TypeScript + bundle: `npm run build:web`
   - Backend Prisma + TypeScript: `npm run build:api`
3. **Browser E2E Tests (Playwright):**
   - Located in `e2e/`; see [E2E Testing](e2e-testing.md).
