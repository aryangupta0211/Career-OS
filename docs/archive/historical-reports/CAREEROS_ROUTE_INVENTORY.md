# CareerOS Route Inventory

Routes were identified from the application router and tested in the isolated Playwright demo harness. A successful smoke check means the expected page rendered; it does not validate real authentication, API behavior, or every control. See [the full QA report](./CAREEROS_PLAYWRIGHT_QA_REPORT.md) for test environment and limitations.

**Summary:** 23 registered paths; all 23 rendered in smoke tests. Five additional expected paths rendered the in-app not-found page. Every route smoke case attached a full-page screenshot to `playwright-report/index.html`.

| Path | Registered | Access mode | Load result | Primary behavior tested | Active nav / browser notes |
|---|---|---|---|---|---|
| `/` | Yes | Public | PASS | Landing page render | No unexpected error reported by route smoke |
| `/auth` | Yes (alias) | Public | PASS; redirects to `/auth/login` | Redirect | Auth behavior limited to local forms |
| `/auth/login` | Yes | Public | PASS | Local form validation | Real login blocked |
| `/auth/signup` | Yes | Public | PASS | Local form render/validation | Real registration blocked |
| `/auth/forgot-password` | Yes | Public | PASS | Render | Email reset blocked |
| `/auth/recovery` | Yes | Public | PASS | Render | Recovery callback blocked |
| `/auth/confirm` | Yes | Public | PASS | Render | Confirmation callback blocked |
| `/design-system` | Yes | Public | PASS | Render | Control-by-control showcase not tested |
| `/dashboard` | Yes | Demo workspace | PASS | Dashboard render; metrics and interview list defect repros | Mobile/tablet overflow; unnamed controls |
| `/applications` | Yes | Demo workspace | PASS | Board/list, search, status persistence | Sidebar navigation exercised; mobile overflow |
| `/companies` | Yes | Demo workspace | PASS | Drawer opens; quick-create submit fails | Mobile overflow |
| `/contacts` | Yes | Demo workspace | PASS | Detail/follow-up dialog opens; submit fails | Mobile overflow |
| `/tasks` | Yes | Demo workspace | PASS | Create, complete, reopen, local persistence | Mobile overflow |
| `/calendar` | Yes | Demo workspace | PASS | Month/week navigation; seven-column grid | Event CRUD untested; mobile overflow |
| `/planner` | Yes | Demo workspace | PASS | Milestone action defect repro | “Add Milestone” opens task dialog; mobile overflow; unnamed controls |
| `/settings` | Yes | Demo workspace | PASS | Theme preference persistence | Other settings unverified; mobile overflow |
| `/profile` | Yes | Demo workspace | PASS | Render | Profile mutations unverified; mobile overflow |
| `/vault` | Yes | Demo workspace | PASS | Render | Storage operations blocked |
| `/vault/resumes` | Yes | Demo workspace | PASS | Render | Upload/download blocked |
| `/vault/jobs` | Yes | Demo workspace | PASS | Render | Storage operations blocked |
| `/vault/all` | Yes | Demo workspace | PASS | Render | Storage operations blocked |
| `/vault/trash` | Yes | Demo workspace | PASS | Render | Restore/delete blocked |
| `/vault/matcher` | Yes | Demo workspace | PASS | Render | Matching workflow unverified |
| `/features` | No | App not-found | PASS (expected fallback) | Not-found page | Marketing features are landing-page anchors |
| `/about` | No | App not-found | PASS (expected fallback) | Not-found page | No registered route |
| `/pricing` | No | App not-found | PASS (expected fallback) | Not-found page | Pricing is a landing-page anchor |
| `/overview` | No | App not-found | PASS (expected fallback) | Not-found page | Sidebar Overview targets `/dashboard` |
| `/notifications` | No | App not-found | PASS (expected fallback) | Not-found page | Notifications are a shell popover |

## Authentication and navigation qualification

Workspace routes were loaded only in browser-local demo mode. This does not prove that the real application enforces authentication on these routes. The separate API-mode gate test with blank Supabase configuration passed, but no real account, token, session, callback, or backend authorization was available.

Sidebar navigation to Applications, sidebar collapse persistence, profile-menu keyboard dismissal, command palette open/close, and mobile navigation were exercised. Active navigation styling was not asserted on every route.

## Route-level limitations

- Browser health checks covered selected core routes and found no uncaught page errors or unexpected local HTTP errors.
- API and off-origin network requests were blocked by the isolated fixture; integrations are therefore unverified.
- HTTP 200 responses for unregistered paths indicate SPA fallback delivery only; the rendered not-found content is the route result.
