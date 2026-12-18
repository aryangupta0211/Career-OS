# CareerOS Mobile — Architecture

## 1. Stack
- **Framework:** React Native + Expo SDK 58 + Expo Router (file-based navigation) + TypeScript (`strict: true`)
- **JS Engine:** Hermes (default in Expo SDK 58)
- **Server State:** `@tanstack/react-query`
- **Auth:** `@supabase/supabase-js` with `expo-secure-store` session adapter
- **Local Cache / Offline Queue:** `expo-sqlite`
- **Notifications:** `expo-notifications` (local reminders + Android notification channels)
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Icons:** `@expo/vector-icons` (Ionicons / MaterialCommunityIcons) + `lucide-react-native` (if installed, or `@expo/vector-icons` built-in with Expo!)
- **Builds:** EAS Build (`mobile/eas.json`) for Android APK / AAB

## 2. Directory Layout
```text
mobile/
├── app/                      # Expo Router screens & layouts
│   ├── _layout.tsx           # Root providers (Theme, Query, Auth, Drawer, QuickAdd)
│   ├── index.tsx             # Auth redirect gate
│   ├── (auth)/               # Login, Signup, Forgot Password
│   ├── (tabs)/               # Bottom tabs: Home, Applications, Tasks, Calendar, More
│   ├── companies/            # Company list & detail
│   ├── contacts/             # Contact list & detail
│   ├── vault/                # Vault browser, upload, detail
│   ├── intelligence/         # Career Intelligence overview
│   ├── notifications/        # Notification centre
│   ├── profile/              # Profile view & edit
│   ├── settings/             # Appearance, notifications, cache, sync
│   ├── security/             # Session & auth security info
│   └── help/                 # FAQs & support
├── src/
│   ├── theme/                # Design tokens matching CareerOS web (#09090F, #885CF6, etc.)
│   ├── components/           # Reusable UI, TopHeader, ProfileDrawer, QuickAddSheet, SearchModal
│   ├── features/             # Domain hooks/views if needed
│   ├── services/             # api/, auth/, storage/, notifications/, sync/
│   ├── database/             # Expo SQLite schema & cache helpers
│   ├── providers/            # ThemeProvider, AuthProvider, QueryProvider, AppOverlayProvider
│   └── types/                # TypeScript domain models aligned with backend DTOs
└── eas.json                  # Android preview APK & production AAB profiles
```
