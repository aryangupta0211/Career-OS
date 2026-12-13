# Architecture Guidelines

## Feature Ownership Rules
1. Feature-specific UI, API clients, validation schemas, and tests belong in `src/features/<feature>/` or `backend/src/features/<feature>/`.
2. Put code in `src/shared/` or `backend/src/core/` only when it is genuinely cross-cutting and independent of a single business domain.
3. Never import feature business logic from `backend/src/core/` (except centralized error mapping where needed).
4. Avoid circular imports between features; import across frontend feature boundaries via `index.ts`.

## UI, Dropdown & Theme Conventions
1. **Shared Dropdown (`src/shared/components/ui/Select.tsx`):** Use the shared accessible `<Select>` combobox/listbox component for standard dropdowns so option menus render consistently in both Dark and Light themes across all browsers.
2. **Theme Tokens (`src/shared/styles/index.css`):** Always use CSS variables (`--page`, `--page-secondary`, `--surface`, `--surface-raised`, `--surface-muted`, `--surface-interactive`, `--ink`, `--muted`, `--subtle`, `--line`, `--accent`) instead of hardcoded dark hex colors.
3. **Settings vs. Profile:** `features/profile/` owns professional identity (headline, bio, skills, social links); `features/settings/` owns login identity, browser-persisted preferences (`careeros-preferences-v1`, `careeros-theme-v1`), notification preferences, workspace data export, and connected service status. Never add unbacked/fake switches to Settings.
4. **Adding a New Setting:** Add the typed key and default to `WorkspacePreferences` in `src/shared/lib/workspacePreferences.ts`, then wire a `<Select>` or `<Switch>` in `src/features/settings/pages/SettingsPage.tsx`.

## Adding a New Feature
1. **Frontend:** Create `src/features/<name>/` with only the folders you need (`pages/`, `components/`, `api/`, `utils/`), export its page(s) in `index.ts`, and register the route in `src/app/routes/routeConfig.ts` and `src/app/routes/index.tsx`.
2. **Backend:** Create `backend/src/features/<name>/` with `routes.ts`, Zod validation, and `*.test.ts`. Import `requireAuth` from `../../core/security/middleware.js` and `getPrismaClient` from `../../core/database/client.js`, then mount the router in `backend/src/app.ts`.
3. **NodeNext Imports:** Always include the `.js` extension on relative TypeScript imports in `backend/src/`.
