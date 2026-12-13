# E2E Testing (Playwright)

Browser end-to-end tests live in `e2e/` and verify rendered workflows, routing, auth gates, and responsive layouts.

## Commands
```powershell
# Typecheck E2E specs
npm run typecheck:e2e

# Run main Playwright suite (starts local Vite dev server in demo mode)
npm run test:e2e

# Run targeted suites
npm run test:e2e:module
npm run test:e2e:visual
npm run test:e2e:auth-gate
```

- `playwright.config.ts` restricts `baseURL` to loopback hosts (`127.0.0.1`, `localhost`, `::1`).
- `playwright.auth-gate.config.ts` runs `e2e/auth/` protected-route gate tests.
