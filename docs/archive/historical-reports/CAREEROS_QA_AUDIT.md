# CareerOS QA Audit — Source Inventory and Bug Report

**Audit type:** source review with limited public-page browser smoke check  
**Branch:** `feature/ui-redesign`  
**Code or data changes:** none; this report is the only audit deliverable  
**Safety:** no production records, credentials, or authenticated user data were accessed or changed.

## Executive summary

The application has public marketing/authentication routes and an authenticated workspace for applications, companies, contacts, tasks, calendar, planner, profile, settings, and the career vault. The UI offers CRUD dialogs, search/filter controls, navigation menus, file operations, calendar interactions, and account controls.

The current Vitest baseline passes (**32 files, 148 tests**). Coverage is concentrated in unit/component tests and selected API-route tests. There is no project-installed Playwright package or Playwright configuration, so the requested repeatable browser, console/network, and screenshot-regression suite is not established.

The source review found one **P0 vault authorization defect**, three **P1 workflow/security defects**, and several **P2/P3 functional or accessibility defects**. Findings are source-confirmed unless explicitly marked otherwise. A browser smoke check rendered the public landing page at desktop, laptop, tablet, and mobile viewport sizes; no horizontal document overflow was detected there. The public demo control opens a static promotional modal, not a product walkthrough. Authenticated workflows were not exercised: this environment has no isolated test account/database, and a local API server could not start because port 3001 was already occupied. The pre-existing service was not inspected or contacted.

## Route inventory

Routes are declared in [`src/App.tsx`](../src/App.tsx).

| Route | Access | Page / behavior |
|---|---|---|
| `/` | Public | Landing page |
| `/auth` | Public | Redirects to `/auth/login` |
| `/auth/login` | Public | Email/password sign-in, Google sign-in |
| `/auth/signup` | Public | Account creation and confirmation instructions |
| `/auth/forgot-password` | Public | Password reset request |
| `/auth/recovery` | Public | New password form |
| `/auth/confirm` | Public | Six-digit email verification form |
| `/design-system` | Public | Component and design-token showcase |
| `/dashboard` | Authenticated shell | Career overview |
| `/applications` | Authenticated shell | Application pipeline |
| `/companies` | Authenticated shell | Company directory and detail drawer |
| `/contacts` | Authenticated shell | Contact directory and detail drawer |
| `/tasks` | Authenticated shell | Open and completed tasks |
| `/calendar` | Authenticated shell | Month/week calendar |
| `/planner` | Authenticated shell | Strategic roadmap and task panel |
| `/settings` | Authenticated shell | Preferences, notifications, data and account status |
| `/profile` | Authenticated shell | Profile view/edit |
| `/vault` | Authenticated shell | Vault overview |
| `/vault/:tab` | Authenticated shell | Vault sub-pages: resumes, jobs, all documents, trash, matcher |
| Authenticated `*` | Authenticated shell | 404 page |

`RequireAuth` protects workspace routes; the public design-system and marketing routes are outside that boundary. The client selects demo or authenticated API data using `getDataMode()`. The audited local frontend was configured for API mode.

## Interactive-element inventory

The inventory below describes visible controls and their intended action based on source handlers. It is not a claim that every control has passed an end-to-end test.

### Public site and authentication

- Landing navigation anchors, sign-in/sign-up links, hero CTAs, pricing CTAs, dashboard preview link, footer navigation and contact email.
- “Watch product demo” opens a modal; modal close and “Launch Interactive Demo” controls are present.
- Login/signup forms include email/password, password visibility, signup confirmation/name, “remember me”, terms checkbox, Google OAuth, and submit actions.
- Forgot-password and recovery forms submit reset/update requests.
- Confirmation UI accepts six digits, supports code entry/resend, and offers a route back into the workspace.

### Shared authenticated shell

- Sidebar route links; sidebar collapse; mobile navigation/menu; active-route state.
- Global record search across companies, contacts, and applications; `Ctrl+K`/`Cmd+K` command palette with keyboard navigation, page jumps, record matches, and quick-create actions.
- Quick-add menu for applications, companies, contacts, tasks, and events; Vault job-description and upload shortcuts.
- Theme toggle; notification popover; inbox button; profile menus for profile/settings/sign-out; help/support email link.
- Workspace loading/error states and retry action.

### Workspace modules

- **Dashboard:** KPI navigation, add application, pipeline links, upcoming interview rows, task completion, calendar navigation, quick actions.
- **Applications:** Kanban/list switch, search, stage filter, drag/drop, previous/next stage controls, row stage selector, application detail and edit dialogs.
- **Companies:** name/location/industry search, active-application and tag filters, grid/table switch, website link, details drawer, edit, quick application/contact forms.
- **Contacts:** search, relationship/company/last-contact filters, mail/phone/LinkedIn links, details drawer, edit, follow-up task form.
- **Tasks:** create/edit/delete, complete/reopen, date/priority/application filters, open/completed groupings.
- **Calendar:** month/week switch, previous/next/today, date selection, event/task creation, event/task detail/edit, event deletion, event-type filter.
- **Vault:** overview/resume/job-description/all-document/trash/matcher tabs, document search, uploads, document detail/preview/download/update/delete, trash operations, JD extraction and resume matching.
- **Planner:** task creation/completion, milestone display/progress, next-interview preview.
- **Profile:** profile read/edit, field validation, save/cancel, unsaved-change protection, external profile links.
- **Settings:** tab switch, preference controls, theme toggle, email-reminder preferences, JSON export, demo-cache clear, connected-account status.
- **Design system:** interactive reusable component examples.

### Forms, overlays, and data boundaries

- `RecordDialog` handles company, application, contact, task, and event records with field validation and related-record selectors.
- Other forms include company/contact quick-create, contact follow-up, profile edit, Vault upload and metadata edit, JD extraction, and authentication.
- Overlays/drawers include command palette, profile/notification/quick-add menus, company/contact detail drawers, application detail panel, record dialog, Vault file detail, and Vault upload/JD dialogs.
- Frontend data flows through either browser-local demo storage or the authenticated API provider. Backend areas inspected include auth, owner-scoped data CRUD, profile, intelligence, and Vault file routes. Profile and intelligence routes require authentication and apply user scoping. Vault content/download routes have a separate token-based path; see P0/P1 findings.
- No production database, file storage, OAuth provider, or email flow was exercised.

## Bug inventory

### QA-P0-001 — Vault preview/download accepts synthetic user tokens without Supabase verification

- **Module / route:** Vault file preview and download; `/api/vault/files/:id/content` and `/api/vault/files/:id/download`
- **Description:** `resolveUserIdFromToken()` accepts `user-a`, `user-b`, and `test-user-*` token forms before invoking Supabase verification. The preview/download handlers use this resolver when no authenticated request context exists, then query files by the derived internal user ID. No production-mode guard is present in this branch.
- **Reproduction (safe):** In an isolated test database only, inspect the resolver path with a mocked file owned by a test user. Confirm that a synthetic test-form token reaches the owner-scoped file lookup without invoking the Supabase verifier. **Do not probe production or real user files.**
- **Expected:** Only a verified Supabase identity mapped to the internal account may access the file.
- **Actual:** A test-shaped token is mapped directly to an internal user ID before verification.
- **Severity:** P0 — potential cross-user private document access.
- **Evidence:** [`backend/src/vault/routes.ts`](../backend/src/vault/routes.ts#L71), preview at [routes.ts](../backend/src/vault/routes.ts#L102), download at [routes.ts](../backend/src/vault/routes.ts#L152).
- **Screenshot/trace:** Not captured; no live request was made.
- **Suggested correction:** Remove the synthetic-token shortcut from runtime code or isolate it behind an explicit test-only dependency that cannot be enabled in deployed builds. Require the standard verified auth middleware for both file endpoints and add a negative production-mode regression test.

### QA-P1-001 — Vault access tokens are placed in query strings

- **Module / route:** Vault preview and file download
- **Description:** The file-detail UI appends the Supabase access token as `?token=...` to preview URLs. Backend request logging redacts authorization and cookie headers but does not redact URL query parameters. This can place a bearer credential in request logs and other URL-observing systems.
- **Reproduction (safe):** In an isolated environment, open a test-owned preview and inspect the request URL and logger redaction configuration; do not copy, retain, or share a live credential.
- **Expected:** Session credentials are sent through a protected header or a narrowly scoped, short-lived signed URL; logs do not retain credentials.
- **Actual:** The UI constructs a token-bearing URL and the logger redaction list covers only authorization and cookie headers.
- **Severity:** P1 — credential exposure risk.
- **Evidence:** [`src/components/vault/VaultFileDetailModal.tsx`](../src/components/vault/VaultFileDetailModal.tsx#L61), [`backend/src/vault/routes.ts`](../backend/src/vault/routes.ts#L104), [`backend/src/app.ts`](../backend/src/app.ts#L20).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Avoid query-string bearer tokens. Use authenticated fetch/blob preview or a narrowly scoped expiring URL, and redact sensitive query parameters as defense in depth.

### QA-P1-002 — Successful sign-in navigates to the public landing page

- **Module / route:** Authentication; `/auth/login`
- **Description:** The successful email/password path navigates to `/`, which is the public landing page, not `/dashboard`.
- **Reproduction:** In a controlled test account, submit valid credentials through `/auth/login`.
- **Expected:** Continue into the authenticated workspace, normally `/dashboard`.
- **Actual:** Navigation ends at `/`; the user must choose “Go to Workspace” manually.
- **Severity:** P1 — core navigation/workflow failure.
- **Evidence:** [`src/pages/AuthPage.tsx`](../src/pages/AuthPage.tsx#L119), [`src/App.tsx`](../src/App.tsx#L50).
- **Screenshot/trace:** Not captured; authenticated sign-in was not run.
- **Suggested correction:** Navigate to the dashboard or a validated return URL after successful sign-in; add a route-level regression test.

### QA-P1-003 — Company quick-create submits invalid application enum values in API mode

- **Module / route:** Companies; company detail drawer → “Add application”
- **Description:** The drawer quick-create sends empty `jobType` and `workArrangement`, while the API schema requires enum members. A successful UI submit is therefore rejected by the authenticated API.
- **Reproduction:** In an isolated API test environment, open a company detail drawer, choose “Add application”, enter a title, and submit.
- **Expected:** The application is created with valid defaults or the user is required to choose valid values.
- **Actual:** The request contains empty enum fields and fails server-side validation.
- **Severity:** P1 — core create workflow fails.
- **Evidence:** [`src/pages/NetworkingPages.tsx`](../src/pages/NetworkingPages.tsx#L48), [`backend/src/data/routes.ts`](../backend/src/data/routes.ts#L38).
- **Screenshot/trace:** Not captured; no live API mutation was attempted.
- **Suggested correction:** Supply schema-valid defaults or expose these fields in the quick-create form; add an API-mode component test that asserts the submitted payload.

### QA-P2-001 — Dashboard displays sample values for real zero counts and may show past interviews

- **Module / route:** Dashboard; `/dashboard`
- **Description:** KPI values use `count || sampleValue`, so a valid zero is replaced with demo counts. The interview list includes all interview events and takes the first three without filtering future events or sorting chronologically.
- **Reproduction:** In a clean, isolated workspace with no applications/interviews, load the dashboard; then add only past interviews.
- **Expected:** Zero counts for empty data and only chronologically upcoming interviews in “Upcoming Interviews”.
- **Actual:** Sample application/active/interview/offer counts appear for zero-valued data; past interview events may appear in the upcoming list.
- **Severity:** P2 — inaccurate workspace metrics and records.
- **Evidence:** [`src/pages/Dashboard.tsx`](../src/pages/Dashboard.tsx#L36), [Dashboard.tsx](../src/pages/Dashboard.tsx#L71), [Dashboard.tsx](../src/pages/Dashboard.tsx#L140).
- **Screenshot/trace:** No dashboard screenshot; authenticated route not opened.
- **Suggested correction:** Render actual counts directly and filter/sort interview events by start time before displaying them.

### QA-P2-002 — Notification popover is a static empty state

- **Module / route:** Shared shell notifications
- **Description:** The notification dot is static and the popover always says “You’re all caught up”; it has no notification data, read/dismiss actions, or related-record navigation.
- **Reproduction:** Open the notification control in an authenticated workspace containing upcoming events or due tasks.
- **Expected:** Relevant records appear with read/dismiss and navigation actions, or an accurate empty state is shown.
- **Actual:** The same static empty state appears regardless of workspace data.
- **Severity:** P2 — advertised secondary workflow is disconnected.
- **Evidence:** [`src/components/AppShell.tsx`](../src/components/AppShell.tsx#L487).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Connect the popover to real notification/task/event state or remove the unread indicator and present it explicitly as not yet available.

### QA-P2-003 — Planner “Add Milestone” creates a task; milestones are static

- **Module / route:** Planner; `/planner`
- **Description:** The “Add Milestone” header action invokes `openAdd('task')`. The four milestone definitions are constants and cannot be created, edited, or completed as milestone records; their progress is derived from unrelated aggregate task/application counts.
- **Reproduction:** Click “Add Milestone” and inspect the opened dialog; toggle unrelated tasks and observe milestone progress.
- **Expected:** Create or edit a milestone, and update its progress from milestone-linked work.
- **Actual:** A task dialog opens; fixed milestone cards update from aggregate counts.
- **Severity:** P2 — misleading planner controls and progress semantics.
- **Evidence:** [`src/pages/PlannerPage.tsx`](../src/pages/PlannerPage.tsx#L14), [PlannerPage.tsx](../src/pages/PlannerPage.tsx#L61), [PlannerPage.tsx](../src/pages/PlannerPage.tsx#L65).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Change the control label to “Add task” if task-only behavior is intentional, or implement a persisted milestone flow with linked tasks.

### QA-P2-004 — “Remember me” does not affect session persistence

- **Module / route:** Authentication; `/auth/login`
- **Description:** The login form maintains a `rememberMe` checkbox state, but the sign-in call does not pass or otherwise use that state. Session persistence is consequently unchanged when the checkbox is toggled.
- **Reproduction:** Compare sign-in/session behavior with the checkbox selected and cleared using a test account.
- **Expected:** The choice changes the documented session persistence behavior, or the control is not presented.
- **Actual:** The checkbox is UI-only.
- **Severity:** P2 — account preference is misleading.
- **Evidence:** [`src/pages/AuthPage.tsx`](../src/pages/AuthPage.tsx#L65), [AuthPage.tsx](../src/pages/AuthPage.tsx#L119), [AuthPage.tsx](../src/pages/AuthPage.tsx#L464).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Implement a supported persistence option without weakening authentication, or remove/rename the checkbox.

### QA-P2-005 — Command-palette task results do not open the selected task

- **Module / route:** Shared command palette
- **Description:** Selecting a matching task navigates to `/tasks` without a task ID or search parameter; the user is not taken to the matching record.
- **Reproduction:** Open the command palette, search for a task title, and select its result.
- **Expected:** Open the matching task or filter/highlight it in the task list.
- **Actual:** The generic task list opens.
- **Severity:** P2 — search result action is incomplete.
- **Evidence:** [`src/components/layout/CommandPalette.tsx`](../src/components/layout/CommandPalette.tsx#L98).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Add task deep-link/selection support or pass a query parameter that the task page consumes.

### QA-P2-006 — Public product demo is a placeholder rather than a walkthrough

- **Module / route:** Landing page; “Watch product demo”
- **Description:** The button opens a static modal with explanatory copy and a link to `/dashboard`; no video or interactive walkthrough is embedded. The live browser smoke check confirmed this behavior.
- **Reproduction:** On `/`, select “Watch product demo”.
- **Expected:** A product demo plays or provides the advertised interactive walkthrough.
- **Actual:** A static promo card appears; “Launch Interactive Demo” navigates to the authenticated dashboard route.
- **Severity:** P2 — public CTA does not deliver its stated behavior.
- **Evidence:** [`src/pages/LandingPage.tsx`](../src/pages/LandingPage.tsx#L538).
- **Screenshot/trace:** The modal was observed in the integrated browser; no persistent trace was generated.
- **Suggested correction:** Embed a real demo or rename the CTA/modal to accurately describe the destination.

### QA-P3-001 — Dashboard KPI cards are clickable non-semantic elements

- **Module / route:** Dashboard; KPI cards
- **Description:** KPI cards use clickable `div` elements rather than links/buttons and do not provide keyboard activation or a semantic role.
- **Reproduction:** Navigate the dashboard by keyboard and attempt to focus/activate KPI cards.
- **Expected:** All navigation controls are keyboard reachable and exposed as links or buttons.
- **Actual:** The cards are mouse-clickable containers.
- **Severity:** P3 — accessibility defect.
- **Evidence:** [`src/pages/Dashboard.tsx`](../src/pages/Dashboard.tsx#L127).
- **Screenshot/trace:** Not captured.
- **Suggested correction:** Use semantic links/buttons while preserving card styling.

### QA-P3-002 — Public legal and social labels are not links

- **Module / route:** Landing footer
- **Description:** “About”, “Careers”, “Terms of Service”, “Privacy Policy”, “Twitter / X”, “LinkedIn”, and “GitHub” are rendered as text spans rather than links.
- **Reproduction:** Attempt to activate these footer items with pointer or keyboard.
- **Expected:** A real destination or a clearly disabled/not-yet-available presentation.
- **Actual:** They are non-interactive text; some are styled as clickable.
- **Severity:** P3 — broken public navigation/accessibility.
- **Evidence:** [`src/pages/LandingPage.tsx`](../src/pages/LandingPage.tsx#L501), [LandingPage.tsx](../src/pages/LandingPage.tsx#L511).
- **Screenshot/trace:** Landing footer was inspected in the browser snapshot.
- **Suggested correction:** Link to real pages/profiles or remove interactive styling until destinations exist.

## Test coverage and validation

### Existing automated coverage

`npm test` was run during this audit and passed:

| Measure | Result |
|---|---:|
| Test files | 32 passed |
| Tests | 148 passed |
| Failed | 0 |
| Skipped | 0 reported |

Existing tests cover auth context/middleware/identity, API data provider, profile and owner-scoped CRUD routes, Vault routes/storage, intelligence helpers/routes, application and networking components, profile/Vault pages, record dialogs, common UI components, and selected calendar/date/validation helpers.

### Browser and visual coverage

- `@playwright/test` and `playwright` are not installed as project dependencies; no project Playwright config/specs were found.
- Integrated-browser smoke check: public `/` rendered; the demo modal opened/closed; requested viewport sizes were 1920×1080, 1440×900, 768×1024, and 390×844. No horizontal document overflow was detected on that page.
- No approved visual baseline exists. No authenticated module screenshots, console/network audit, traces, or screenshot comparisons were produced.
- No browser-run authentication, CRUD, persistence, cross-module, file, notification, or protected-route tests were completed.
- Attempting the monorepo dev command launched Vite on port 5174 but the API process failed to bind because port 3001 was already in use. The existing listener was not inspected or contacted.

### Build and lint

The preceding audit pass recorded a successful `npm run build:web` and a successful `npm run lint` exit. Build emitted dependency-annotation and large-chunk warnings; lint exited successfully with existing warnings, including React hook/effect warnings and smaller style/type warnings. These commands were not rerun after this documentation-only report.

## Unverified items and blockers

- **Authentication callbacks:** email confirmation, Google OAuth callback/session handling, password reset/recovery, logout, and refresh/persistence require an isolated Supabase test project/account. The OAuth redirect uses `/auth/confirm`, whose page is OTP-oriented; callback behavior remains unverified.
- **Authorization/data isolation:** static inspection found standard owner scoping on the data, profile, and intelligence APIs, but no two-user integration exercise was performed. Vault’s exceptional preview/download path is the confirmed P0.
- **API-backed workflows:** company quick-create failure is source-confirmed but was not submitted to a running test API. No CRUD mutations were sent.
- **File operations:** upload limits, unsupported files, storage failures, downloads, deletion, and preview behavior require isolated test storage.
- **Responsive/visual QA:** only the public landing page was checked for horizontal overflow. Authenticated layouts, drawers, dropdown clipping, focus behavior, tablet/mobile navigation, and all page screenshots remain untested.
- **Warnings:** successful build/lint do not prove functional correctness; existing warnings should be triaged separately after the high-priority findings.

## Recommended next steps

1. Contain and fix **QA-P0-001** and **QA-P1-001** before production exposure; add regression tests around the actual deployed auth boundary.
2. Fix the two confirmed P1 workflows (login destination and company quick-create payload).
3. Use a dedicated test Supabase project, isolated database/storage bucket, and disposable test identities. Do not run CRUD or token checks against production data.
4. Add Playwright as a separate E2E layer after test-environment configuration is approved; retain Vitest and add module-focused projects, console/network capture, failure traces/screenshots, and reviewed visual baselines.
5. Prioritize regression flows for authentication/protected routing, CRUD and refresh persistence, cross-module task/event sync, Vault access, and dashboard zero-data behavior.
6. Resolve P2/P3 behavior and accessibility issues, then run all four viewports across authenticated routes and review screenshots manually before approving baselines.
