# CareerOS Mobile — Product Requirements

## 1. Product Goal
Deliver an Android-first native mobile client for CareerOS using React Native + Expo Router that integrates with the existing Express API (`backend/`), Supabase Auth, PostgreSQL database (`prisma/`), and private Supabase Storage Career Vault.

## 2. Core User Flows
- **Authentication:** Email/password sign-in, sign-up, password recovery, SecureStore session persistence, bearer token refresh, and account-isolated sign-out.
- **Home (Minimal):** Time-of-day greeting using authenticated profile name, **Next Up** priority card, **Quick Metrics** (Total Applications, Active Applications, Upcoming Interviews), and **Upcoming Activities** list with helpful empty states.
- **Applications:** Searchable/filterable application list, stage indicators, detail view (company, role, status, interview details, exact preserved `resumeReference`, notes, activity history), create/edit/stage update, and delete.
- **Tasks:** Organized into Today, Upcoming, Overdue, and Completed; create/edit/toggle/delete with priority, due date, category, and linked company/application.
- **Calendar:** Monthly calendar + agenda list for interviews, assessments, networking events, and task deadlines with timezone-safe formatting.
- **More Hub & Profile Drawer:**
  - **Top Header:** Profile avatar (opens overlay drawer) | Global Search | Quick Add (context-aware) | Notification Bell.
  - **Bottom Tabs:** Home | Applications | Tasks | Calendar | More.
  - **Profile Drawer:** Profile, Companies, Contacts, Career Vault, Career Intelligence, Settings & Preferences, Security & Privacy, Help & Support, Sync Status, Sign Out.
- **Career Vault:** Browse active/trashed files, search, upload via Android document picker, signed-URL download/preview, trash/restore, and immutable resume version display.
- **Career Intelligence:** Honest status for `/api/intelligence/*` capabilities; no fabricated AI outputs.
