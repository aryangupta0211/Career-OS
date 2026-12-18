# CareerOS Mobile — Implementation Roadmap

- **Phase 0 (Discovery):** Git/API/Prisma inspection and mobile architecture documentation — **Complete**.
- **Phase 1 (Mobile Foundation):** Expo Router SDK 58 setup, design tokens (`#09090F` / `#885CF6` + Light/System), reusable UI primitives, TopHeader, BottomTabs (`Home`, `Applications`, `Tasks`, `Calendar`, `More`), expandable ProfileDrawer, QuickAddSheet, Global Search modal, API client, and Auth/Theme/Query providers — **In Progress**.
- **Phase 2 (Authentication):** Email/password login, signup, forgot-password, SecureStore persistence, `/api/auth/provision`, and sign-out cleanup.
- **Phase 3 (Core Workspace):** Minimal Home dashboard, Applications list/detail/form, Tasks, Calendar, More hub, Companies, Contacts, Profile, Settings, Help, Security.
- **Phase 4 (Career Vault):** Document browser, search, `expo-document-picker` upload, signed-URL preview/download, trash/restore.
- **Phase 5 (Notifications):** In-app notification centre + `expo-notifications` local scheduling.
- **Phase 6 (Offline & Sync):** `expo-sqlite` local cache + pending operation queue.
- **Phase 7–8 (Android & Release):** Hardware back polish, EAS Build profiles (`eas.json`), device profiling, signed APK/AAB.
