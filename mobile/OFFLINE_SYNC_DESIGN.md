# CareerOS Mobile — Offline & Synchronization Design

## 1. Source of Truth
The Express API + PostgreSQL database remain the authoritative source of truth.

## 2. Local SQLite Storage (`expo-sqlite`)
- **Snapshot Tables:** `cached_records` (stores `user_id`, `kind`, `record_id`, `payload_json`, `updated_at`) for applications, companies, contacts, tasks, events, and profile.
- **Sync Metadata:** `sync_meta` (`user_id`, `last_synced_at`).
- **Pending Operation Queue:** `pending_ops` (`op_id`, `user_id`, `kind`, `method`, `endpoint`, `payload_json`, `created_at`, `retry_count`, `last_error`).

## 3. Synchronization & Conflict Rules
- **Idempotency:** Each queued operation carries a deterministic `op_id`. Successful replay removes the op; failed retries increment `retry_count` and surface status in Settings/Drawer.
- **User Isolation:** All SQLite queries filter by authenticated `user_id`, and `clearUserCache()` runs on sign-out or account switch.
- **Current Stage Scope:** Cache read/write + pending task/application mutation queue architecture is implemented in `src/database/` and `src/services/sync/`. Full automatic background conflict resolution for concurrent multi-device edits is documented as a follow-up enhancement.
