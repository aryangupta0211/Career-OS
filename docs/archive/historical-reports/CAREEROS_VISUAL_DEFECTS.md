# CareerOS Visual and Responsive Findings

Visual testing used Chromium full-page screenshots at eight viewport sizes and measured `documentElement` and `body` widths for 13 representative routes. No approved pixel-perfect baseline was available, so this report treats measured overflow and clearly reproducible behavior as defects and does not infer a design from arbitrary pixel differences.

## Findings

| ID | Severity | Viewport | Page/component | Observation | Evidence / investigation area |
|---|---|---|---|---|---|
| V-01 | P2 | 430×932, 390×844, 375×812 | Workspace page frame; 10 routes | Horizontal overflow on `/dashboard`, `/applications`, `/companies`, `/contacts`, `/tasks`, `/calendar`, `/planner`, `/vault`, `/settings`, and `/profile`. Measurements remain consistent across the three mobile viewports: document/body widths range 465–510px while viewport widths are 375–430px. | `test-results/visual-responsive-responsive-layout-audit-mobile-430x932-chromium/`, `...mobile-390x844.../`, `...mobile-375x812.../`; full-page images and per-route layout JSON are attached to the HTML report. Investigate shared workspace sizing and responsive rules in `src/index.css`. |
| V-02 | P2 | 1024×768 | Dashboard | Dashboard document/body width is 1107px, causing 83px horizontal overflow. | `test-results/visual-responsive-responsive-layout-audit-tablet-1024x768-chromium/`; dashboard screenshot, layout JSON, video, and trace attached. Investigate dashboard grid/container sizing and responsive rules in `src/index.css`. |

### Mobile route measurements

The same document widths were observed at each of 430×932, 390×844, and 375×812:

| Route | Document/body width |
|---|---:|
| `/dashboard` | 498px |
| `/applications` | 496px |
| `/companies` | 510px |
| `/contacts` | 497px |
| `/tasks` | 509px |
| `/calendar` | 497px |
| `/planner` | 489px |
| `/vault` | 465px |
| `/settings` | 476px |
| `/profile` | 466px |

These widths mean some content is off-screen without horizontal scrolling on typical mobile displays. The measurement does not identify a single root CSS rule; inspect page-specific content as well as shared containers before changing layout.

## Passing viewport checks

| Viewport | Result | Routes sampled |
|---|---|---:|
| 1920×1080 | PASS; no measured horizontal overflow | 13 |
| 1440×900 | PASS; no measured horizontal overflow | 13 |
| 1366×768 | PASS; no measured horizontal overflow | 13 |
| 768×1024 | PASS; no measured horizontal overflow | 13 |

At 1024×768, overflow was limited to the Dashboard in the measured route set. At mobile sizes, landing page, auth login, and design system did not exceed the viewport width.

## Screenshot and browser evidence

- Full-page screenshots for all 28 route smoke URLs and four representative routes at each of eight viewport sizes are attached to `playwright-report/index.html` (60 image attachments).
- Failed-run artifacts include 10 screenshots, 10 videos, and 10 Playwright traces in `test-results/`.
- The HTML report and local evidence directory are ignored test outputs; preserve them locally when sharing audit evidence.

## Accessibility-related visual/interaction note

The control inventory found 12 native buttons without an accessible-name source across Dashboard and Planner. See [the interaction inventory](./CAREEROS_INTERACTION_INVENTORY.md). No automated contrast measurement was run, and the absence of an approved design baseline limits judgments about colors, typography, spacing, or intended theme appearance.

## Not evaluated

No visual regression baseline comparison, loading-state screenshot review, modal/dropdown measurement matrix, color-contrast audit, full keyboard-only traversal, or screen-reader assessment was completed. Real-user theme settings and authenticated views were unavailable.
