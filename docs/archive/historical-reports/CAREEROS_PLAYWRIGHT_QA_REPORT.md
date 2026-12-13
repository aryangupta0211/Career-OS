# CareerOS Playwright QA Report

**Generated:** 2026-11-29  
**Branch:** `feature/ui-redesign`  
**Scope:** Audit and test infrastructure only. No application source or business logic was changed.

## Executive summary

| Measure | Result |
|---|---:|
| Registered application routes discovered | 23 |
| Additional expected-path probes | 5 |
| Route URLs tested | 28 |
| Main Playwright tests | 51 |
| Main suite result | 41 passed, 10 failed, 0 skipped; exit code 1 |
| Separate API-mode auth gate | 1 passed; exit code 0 |
| Distinct confirmed findings | 8: 5 functional, 1 accessibility, 2 responsive |
| Viewport audits | 4 passed, 4 failed |
| Full-page screenshot attachments | 60 |
| Failure screenshots / videos / traces | 10 / 10 / 10 |

The failed tests reproduce defects rather than test setup failures. Three dashboard/planner defects, two networking drawer submit failures, one accessible-name inventory failure, and four viewport overflow failures account for the ten test failures. Four viewport failures represent two distinct responsive findings.

The audit exercised the application in a browser-local demo mode. This validates client-side behavior and local demo persistence only. It does **not** establish that backend CRUD, real authentication, Supabase policies, or storage access work.

## Environment assessment

| Item | Result |
|---|---|
| Node.js / npm | Node 22.19.0 / npm 10.9.3 |
| Playwright Test | `@playwright/test` 1.65.1 |
| Browser | Chromium 159.0.8154.6 (Playwright-managed) |
| Frontend | `http://127.0.0.1:5201` (Vite demo mode) |
| Backend | Not started or contacted; API mode was separately tested with no Supabase credentials |
| Database / storage | No isolated test database or Supabase storage project/account configured |
| Test data | Browser-local demo data (`careeros-demo-v1`), isolated per Playwright browser context |
| Network safety | The fixture blocks `/api/**` and off-origin requests; Supabase variables are blank. No production service or data was used. |
| Docker | CLI is installed, but `docker info` failed (exit code 1: Docker Desktop Linux engine pipe unavailable). |
| Existing services | Pre-existing listeners on ports 5173 and 3001 were not used or stopped. |
| Authentication | Local form validation and unauthenticated API-mode gate tested. Real sign-in, signup, OAuth, email, recovery, session, and authorization flows blocked by missing isolated credentials/services. |

The default test server starts only Vite on loopback port 5201, with `--strictPort` and `reuseExistingServer: false`; it does not launch a backend or silently attach to a pre-existing server. The separate API-mode gate uses loopback port 5202.

### Setup and regression validation

- Installed Playwright Test and Chromium; TypeScript E2E type-check passed.
- `npm test`: passed, 35 files / 170 tests.
- `npm run build:web`: passed.
- `npm run build:api`: passed; Prisma client generation/build did not connect to a database.
- `npm run lint`: exited successfully with existing warnings.
- `npm run test:e2e:auth-gate`: passed, 1/1.
- `npm run test:e2e`: failed as expected for this audit, exit code 1; 41 passed and 10 failed.
- Playwright installation reported three high-severity npm audit findings; dependencies were not automatically changed to remediate them.

## Route-by-route results

The route smoke suite asserted response status, expected heading and demo-workspace indicator (where applicable), and attached a full-page screenshot. Route smoke success means the route rendered in the configured demo harness; it does not certify backend behavior or authenticated access control.

| Route | Access / load | Functional result | Visual / browser result |
|---|---|---|---|
| `/` | Public; passed | Landing page rendered; detailed marketing conversion flow not audited | Screenshot attached; no route-smoke error |
| `/auth` | Public alias; redirected to `/auth/login` | Alias behavior passed | Screenshot attached |
| `/auth/login` | Public; passed | Local required-field/invalid-input validation passed; real login blocked | Screenshot attached |
| `/auth/signup` | Public; passed | Local validation only; registration/email verification blocked | Screenshot attached |
| `/auth/forgot-password` | Public; passed | Page render only; reset email workflow blocked | Screenshot attached |
| `/auth/recovery` | Public; passed | Page render only; recovery token workflow blocked | Screenshot attached |
| `/auth/confirm` | Public; passed | Page render only; real confirmation callback blocked | Screenshot attached |
| `/design-system` | Public; passed | Showcase loaded; comprehensive control behavior not audited | Screenshot attached |
| `/dashboard` | Demo workspace; passed | **Fail:** empty-data KPI fallbacks show nonzero values; **fail:** past interview appears in upcoming list | Desktop/mobile screenshots; no unexpected browser exceptions in health check |
| `/applications` | Demo workspace; passed | Board/list, search, status update, local persistence passed; server persistence and full CRUD blocked | Desktop/mobile screenshots; overflow at mobile widths |
| `/companies` | Demo workspace; passed | **Fail:** company drawer quick-create submit is blocked by overlay hit testing | Desktop/mobile screenshots; overflow at mobile widths |
| `/contacts` | Demo workspace; passed | **Fail:** follow-up reminder submit is blocked by overlay hit testing | Desktop/mobile screenshots; overflow at mobile widths |
| `/tasks` | Demo workspace; passed | Create, complete, reopen, reload persistence passed in local demo storage | Desktop/mobile screenshots; overflow at mobile widths |
| `/calendar` | Demo workspace; passed | Month navigation, month/week toggle, seven-column grid passed; event CRUD untested | Desktop/mobile screenshots; overflow at mobile widths |
| `/planner` | Demo workspace; passed | **Fail:** “Add Milestone” opens an Add Task flow | Desktop/mobile screenshots; overflow at mobile widths |
| `/settings` | Demo workspace; passed | Theme preference toggle and local persistence passed; other settings unverified | Screenshot attached; overflow at mobile widths |
| `/profile` | Demo workspace; passed | Render only; profile mutation unverified | Screenshot attached; overflow at mobile widths |
| `/vault` | Demo workspace; passed | Page render only; file operations blocked | Screenshot attached; overflow at mobile widths |
| `/vault/resumes` | Demo workspace; passed | Page render only; upload/preview/download/delete blocked | Screenshot attached |
| `/vault/jobs` | Demo workspace; passed | Page render only; file operations blocked | Screenshot attached |
| `/vault/all` | Demo workspace; passed | Page render only; file operations blocked | Screenshot attached |
| `/vault/trash` | Demo workspace; passed | Page render only; restore/delete blocked | Screenshot attached |
| `/vault/matcher` | Demo workspace; passed | Page render only; document matching unverified | Screenshot attached |
| `/features` | Not registered; app not-found UI | Expected fallback rendered; marketing features are reached via landing-page anchors | Screenshot attached; HTTP 200 is not a route-success signal |
| `/about` | Not registered; app not-found UI | Expected fallback rendered | Screenshot attached |
| `/pricing` | Not registered; app not-found UI | Expected fallback rendered; pricing is reached via landing-page anchors | Screenshot attached |
| `/overview` | Not registered; app not-found UI | Expected fallback rendered; sidebar “Overview” points to `/dashboard` | Screenshot attached |
| `/notifications` | Not registered; app not-found UI | Notifications are exposed as a shell popover, not a route | Screenshot attached |

**Authentication enforcement:** Workspace routes were exercised through the local demo harness and therefore were not evidence of real protected-route enforcement. The separate API-mode test with blank Supabase configuration passed its gate check; it does not test a real signed-in account or server-side authorization.

**Navigation state:** Sidebar navigation to Applications worked, collapse preference persisted, and mobile navigation opened, navigated, and closed. Active-state correctness was not asserted across every route.

## Functional defect inventory

| ID | Severity | Module | Description and reproduction | Expected / actual | Source and evidence |
|---|---|---|---|---|---|
| F-01 | P2 | Dashboard metrics | In demo mode, clear the local application dataset and load `/dashboard`. | Expected empty-state metrics (zero); actual fallback values include 34 applications, 12 active, 3 interviews, and 2 offers. | [Dashboard.tsx](../src/pages/Dashboard.tsx#L140); failing test screenshot under `test-results/defects-known-regressions--1cee5-t-a-genuinely-empty-dataset-chromium/` |
| F-02 | P2 | Dashboard interviews | Load `/dashboard` with the seeded interview data. | Expected future interviews only; actual “Upcoming Interviews” includes a 2020 event. | [Dashboard.tsx](../src/pages/Dashboard.tsx#L71); failing screenshot under `test-results/defects-known-regressions--ff1db-he-upcoming-interviews-list-chromium/` |
| F-03 | P2 | Career Planner | On `/planner`, click “Add Milestone”. | Expected a milestone-specific workflow; actual dialog is “Add Task”. | [PlannerPage.tsx](../src/pages/PlannerPage.tsx#L85); failing screenshot under `test-results/defects-known-regressions--4f625-milestone-specific-workflow-chromium/` |
| F-04 | P2 | Companies | On `/companies`, open Northstar, choose “Add application”, enter a title, and click “Create”. | Expected the application to be created and shown in the company drawer; actual submit click times out because the existing overlay intercepts pointer input. | [NetworkingPages.tsx](../src/pages/NetworkingPages.tsx#L101); [index.css](../src/index.css#L729); screenshot and trace under `test-results/modules-workflows-company--35f4f-cally-persisted-application-chromium/` |
| F-05 | P2 | Contacts | On `/contacts`, open Maya Chen’s details, choose “Add follow-up”, and submit “Create reminder”. | Expected a linked task to be created; actual submit click times out because the existing overlay intercepts pointer input. | [NetworkingPages.tsx](../src/pages/NetworkingPages.tsx#L195); [index.css](../src/index.css#L729); screenshot and trace under `test-results/modules-workflows-contact--736f2--open-a-follow-up-task-form-chromium/` |

Each failure above was reproduced by its dedicated test in the final suite. Findings were recorded only; no application fixes were applied.

## Visual and accessibility findings

See [CAREEROS_VISUAL_DEFECTS.md](./CAREEROS_VISUAL_DEFECTS.md) for viewport measurements and screenshot references.

- **V-01 / P2:** At 430×932, 390×844, and 375×812, 10 audited workspace routes overflow horizontally; measured document widths range from 465px to 510px. Affected routes: dashboard, applications, companies, contacts, tasks, calendar, planner, vault, settings, and profile.
- **V-02 / P2:** At 1024×768, dashboard document/body width is 1107px, 83px wider than the viewport.
- At 1920×1080, 1440×900, 1366×768, and 768×1024, the 13-route responsive sample had no measured horizontal overflow.
- A visible-control scan found **12 native buttons without an accessible-name source**: six on Dashboard and six on Planner. The scan does not constitute a complete WCAG audit.
- Keyboard interaction verified: sidebar collapse, profile menu Escape-close, Ctrl+K command palette and Escape-close, mobile navigation, and theme toggle. No automated color-contrast audit or third-party accessibility library was added.

## Browser and network health

- The browser-health test passed across its selected core routes: no uncaught page exceptions or unexpected local HTTP errors were observed.
- API requests and off-origin requests were blocked by design to preserve isolation. Resulting blocked external requests are expected test-harness behavior, not evidence that production integrations work or fail.
- The audit did not exercise a live backend, Supabase Auth, production storage, OAuth, or third-party integrations.

## Cross-module data integrity

Verified in browser-local demo storage:

- Task creation survives reload; completion and reopening update the task view.
- Application board/list switching, search, status change, and reload persistence work.
- Calendar month/week navigation and a seven-column grid render correctly.
- Theme preference survives reload.

Not verified against an API or database: server-side persistence, dashboard metric refresh after backend CRUD, interview-to-calendar relationships, company/contact relationship persistence in a server, deletion cascades, account isolation, and document ownership. The contact-follow-up relationship could not be completed because submission was blocked by the overlay.

## Test coverage gaps

- No dedicated isolated Supabase project, accounts, PostgreSQL database, or storage bucket was available. Authenticated CRUD, actual auth sessions and callback flows, OAuth, cross-user access, Vault upload/download/deletion, and server-side authorization remain **BLOCKED**.
- Company create/edit/delete, contact create/edit/delete, task edit/delete/filter/sort, calendar event CRUD, planner milestone CRUD/progress, dashboard metric accuracy against an API, notification read/navigation, global Add New, export, and full profile/settings persistence were not comprehensively tested.
- The test fixture intentionally used local demo storage and intercepts APIs; results cannot be generalized to backend workflows.
- Screenshots document observed layouts, not pixel-perfect baselines. No approved design screenshot set was supplied; visual comparisons are limited to measurable overflow and observed UI behavior.
- No penetration test or code security review was performed. No security assurance should be inferred from this QA run.

## Prioritized recommendations

1. **P2:** Correct the nonzero dashboard fallbacks and exclude past events from “Upcoming Interviews”.
2. **P2:** Correct Planner “Add Milestone” to launch the intended milestone workflow.
3. **P2:** Investigate stacking/hit-testing for nested company and contact dialogs; verify submit and data linkage after correction.
4. **P2:** Eliminate mobile workspace overflow and dashboard overflow at 1024×768; retain the current responsive measurements as regression checks.
5. **P2:** Add accessible names to the 12 icon/checkbox-style buttons and re-run keyboard and assistive-technology checks.
6. Provision a **dedicated isolated** backend/database/storage/auth environment before exercising authenticated CRUD, authorization, and Vault security tests.
7. Review the three high-severity npm audit advisories separately before release; no dependency remediation was performed in this audit.

## Evidence and report artifacts

- Playwright HTML report: `playwright-report/index.html` (60 screenshot attachments).
- Failure artifacts: `test-results/` (10 failure screenshots, 10 videos, 10 traces).
- Test code: `e2e/`; default setup: `playwright.config.ts`; API-mode gate: `playwright.auth-gate.config.ts`.
- Route details: [CAREEROS_ROUTE_INVENTORY.md](./CAREEROS_ROUTE_INVENTORY.md).
- Control behavior: [CAREEROS_INTERACTION_INVENTORY.md](./CAREEROS_INTERACTION_INVENTORY.md).
- Responsive findings: [CAREEROS_VISUAL_DEFECTS.md](./CAREEROS_VISUAL_DEFECTS.md).
