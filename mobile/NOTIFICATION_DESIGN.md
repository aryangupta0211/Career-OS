# CareerOS Mobile — Notification Design

## 1. Supported Capabilities
- **In-App Notification Centre (`app/notifications/`):** Derives actionable alerts from real user data (overdue tasks, tasks due today, upcoming interviews within 48h, follow-up deadlines) with read/unread tracking persisted locally.
- **Local Reminders (`expo-notifications`):** Schedules on-device Android notifications for upcoming interviews and due tasks when the user grants notification permission.
- **Android Notification Channels:** Dedicated `interviews` and `tasks` channels configured on Android 8+.

## 2. Remote Push Notifications (Future Backend Work)
- Remote push notifications are **not yet implemented** because the backend has no device-token registration endpoint or Expo Push dispatch worker.
- `mobile/src/services/notifications/` isolates permission requests and channel setup so remote push token registration can be added cleanly once a backend endpoint exists.
