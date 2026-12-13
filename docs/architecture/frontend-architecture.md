# Frontend Architecture

The frontend (`src/`) is organized into three layers:

## `src/app/` (Application Composition)
- `main.tsx` and `App.tsx`: Root React entry point and provider composition (`QueryProvider`, `ThemeProvider`, `AuthProvider`, `DataProvider`, `BrowserRouter`, `ErrorBoundary`).
- `routes/index.tsx` and `routes/routeConfig.ts`: Centralized lazy-loaded route definitions.
- `layouts/AppShell.tsx`: Shared authenticated workspace shell (sidebar, topbar, profile menu, quick-add).
- `guards/RequireAuth.tsx`: Route guard preserving the requested destination across sign-in redirects.

## `src/features/` (Business Capabilities)
Each business domain owns its pages, feature-specific components, API clients, utilities, and unit/component tests, exposed via `index.ts`:
- `applications/`, `authentication/`, `calendar/`, `career-intelligence/`, `companies/`, `contacts/`, `dashboard/`, `design-system/`, `landing/`, `profile/`, `settings/`, `tasks/`, `vault/`.

> Note: Career Planner was removed as a standalone feature; task and milestone planning live directly in `tasks/` and `calendar/`.

## `src/shared/` (Cross-Feature Primitives)
- `components/ui/`: Reusable design-system primitives (`Button`, `Card`, `Dialog`, `Input`, `Select`, etc.).
- `components/layout/`: `CommandPalette`, `MobileNav`.
- `components/ErrorBoundary.tsx`, `components/RecordDialog.tsx`.
- `api/`: `api.ts`, `supabase.ts`.
- `lib/`: `deleteRecord.ts`, `recordValidation.ts`, `workspacePreferences.ts`.
- `data/demo.ts`, `styles/index.css`, `styles/tokens.ts`, `types/index.ts`.
