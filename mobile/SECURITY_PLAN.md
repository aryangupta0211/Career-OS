# CareerOS Mobile — Security Plan

1. **No Privileged Credentials in Mobile:** Only `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `EXPO_PUBLIC_API_BASE_URL` are bundled. `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` must never appear in `mobile/`.
2. **Secure Session Persistence:** Supabase Auth tokens are stored using `expo-secure-store` (Android Keystore-backed encrypted storage), never unencrypted `AsyncStorage`.
3. **Server-Verified Authorization:** Every API request sends `Authorization: Bearer <access_token>`. The Express backend verifies the JWT via `supabase.auth.getUser(token)` and resolves the internal `User.id`. Client-supplied user IDs are never used.
4. **Private Vault Storage:** Never construct public Storage URLs. Always request short-lived signed URLs from `/api/vault/files/:id/preview-url` or `/download-url`.
5. **Account Switching & Sign-Out Isolation:** Signing out clears SecureStore session tokens, resets TanStack Query cache (`queryClient.clear()`), and purges user-scoped SQLite cache tables.
6. **Lock-Screen Privacy:** Local notifications avoid exposing sensitive salary, recruiter email, or private notes on the Android lock screen.
