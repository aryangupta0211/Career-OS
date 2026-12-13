# CareerOS Interaction Inventory

This inventory reports tested interactions and important untested controls. It is not a claim that every visible control was clicked: controls with destructive or external effects were not blindly activated. A machine-collected visible-control inventory is attached as `interaction-inventory.json` in the Playwright HTML report.

**Result classifications:** PASS = expected behavior observed in the isolated demo; FAIL = observed behavior differed; BLOCKED = could not safely verify because the necessary isolated resource was unavailable or the interaction was outside the tested scope; NOT IMPLEMENTED = visible control leads to a placeholder or has no functional implementation established by the audit; NOT APPLICABLE = intentionally non-interactive.

| Element / interaction | Page | Expected behavior | Actual behavior | Result |
|---|---|---|---|---|
| Sidebar route link to Applications | Workspace shell | Navigate to Applications | URL and page changed correctly | PASS |
| Collapse / expand sidebar | Workspace shell | Toggle sidebar and preserve preference | Toggled; collapsed state survived reload | PASS |
| Profile dropdown | Workspace shell | Open menu, expose actions, dismiss by Escape | Menu opened and closed by Escape | PASS |
| Command palette Ctrl+K | Workspace shell | Open searchable command dialog; Escape closes | Open/close behavior verified | PASS |
| Mobile navigation menu | Workspace shell | Open, navigate, close | Verified at 390×844 | PASS |
| Theme toggle | Settings | Change theme and persist after reload | Preference persisted in isolated context | PASS |
| Notifications control | Dashboard shell | Open notifications | Empty-state panel appears; no notification data/read workflow verified | PASS trigger; read/navigation workflow BLOCKED (no notification test data/service) |
| Auth required-field/invalid form checks | Login/signup | Reject invalid or incomplete inputs locally | Local validation observed | PASS locally; real auth BLOCKED |
| Application Board/List toggles | Applications | Switch between board and table | Both view states and table render verified | PASS |
| Application search | Applications | Filter results and show empty state | Search and empty state verified | PASS |
| Application status selector | Applications | Update status and preserve state | Status changed to Interview and survived reload in local storage | PASS locally |
| Add Application from company drawer | Companies | Create application associated with selected company | Submit is pointer-blocked by overlay; no creation verified | FAIL |
| Add Contact from company drawer | Companies | Create company-associated contact | Not submitted; no evidence collected in this audit | BLOCKED (not exercised) |
| Company create/edit/delete controls | Companies | CRUD and related-data behavior | Not comprehensively exercised | BLOCKED (not exercised) |
| Contact detail and Add Follow-up | Contacts | Create reminder linked to contact/company | Dialog opens; Create click is pointer-blocked by overlay | FAIL |
| Contact create/edit/delete and filters | Contacts | CRUD, search, filter, relationship updates | Not comprehensively exercised | BLOCKED (not exercised) |
| Task create | Tasks | Add a task | Task appears and is written to browser-local demo storage | PASS locally |
| Task complete / reopen | Tasks | Toggle completion state | Both state transitions verified | PASS locally |
| Task edit/delete/filter/sort | Tasks | Modify or remove and filter tasks | Not comprehensively exercised | BLOCKED (not exercised) |
| Calendar previous/next month | Calendar | Change displayed month | Navigation verified | PASS |
| Calendar Month/Week controls | Calendar | Change calendar view | Month and Week views verified | PASS |
| Calendar date grid | Calendar | Display seven weekday columns | Computed grid has seven columns | PASS |
| Calendar event create/edit/delete | Calendar | Manage events and linked tasks | Not exercised | BLOCKED (not tested) |
| Add Milestone | Planner | Open milestone creation flow | Opens an Add Task dialog instead | FAIL |
| Planner progress/completion controls | Planner | Update a milestone and reflect progress | Not separately exercised; visible task toggles have no accessible names | BLOCKED (not exercised) |
| Vault file upload/preview/download/delete | Vault | Safely manage isolated test files | No isolated storage bucket/account; not attempted | BLOCKED |
| Vault unauthorized/cross-user access | Vault | Prevent access to another user's documents | No isolated identities/storage; not attempted | BLOCKED |
| Profile edits and account settings | Profile / Settings | Persist user changes | Backend account unavailable; not verified | BLOCKED |
| Data export and notification preferences | Settings | Export data / persist preferences | Not exercised | BLOCKED (not tested) |
| Logout and session persistence | Auth / workspace | End and restore a real authenticated session | No test account or auth service | BLOCKED |
| Global Add New action | Workspace shell | Create selected object from shell | Not exercised | BLOCKED (not tested) |
| Help/support link | Workspace shell | Open configured support target | No external navigation attempted | BLOCKED (not tested) |
| Landing-page CTA and marketing anchors | Landing | Navigate to intended sections or signup | Route smoke only; full conversion journey not audited | BLOCKED (not tested) |
| 12 visible unnamed native buttons | Dashboard / Planner | Expose a useful accessible name to assistive technology | Inventory found 6 unnamed buttons on Dashboard and 6 on Planner | FAIL (accessibility) |

## Control-inventory finding

The test queries visible buttons, links, inputs, selects, textareas, and selected ARIA widget roles across all 23 registered routes, then checks common accessible-name sources. Twelve visible native buttons failed that check:

- Dashboard: two icon/action buttons and four task-toggle buttons.
- Planner: six task-toggle buttons.

The scan does not evaluate color contrast, semantic heading hierarchy for every route, screen-reader announcements, or every dialog's focus trap. No third-party accessibility library was installed.

## Safe-testing boundaries

The test context uses browser-local demo records and does not call `/api/**` or external origins. CRUD assertions therefore demonstrate only demo-mode UI and local storage behavior. Real authentication, data isolation, file storage, notifications, and backend cross-module integrity remain unverified.
