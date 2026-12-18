# CareerOS Mobile — API Integration Map

All endpoints are served by the Express API (`backend/src/app.ts`) and require `Authorization: Bearer <supabase_access_token>` except `GET /api/health`.

## 1. Health & Auth
| Method | Path | Auth | Request / Body | Response | Mobile Readiness |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | — | `{ status, service, mode, database }` | Ready |
| `POST` | `/api/auth/provision` | Bearer JWT | — | `200 { user: { id, name, email } }` / `409` conflict | Ready (call after sign-in/session restore) |

## 2. Workspace Data (`/api/data`)
| Method | Path | Auth | Request / Body | Response | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/data` | Bearer JWT | — | `{ companies, applications, contacts, tasks, events, activities }` | Returns all owner-scoped records; mobile caches in SQLite & renders via `FlatList` |
| `POST` | `/api/data/:kind` | Bearer JWT | `:kind` in `company\|application\|contact\|task\|event`, Zod-validated body | `201 { id }` | Owner derived from JWT; related IDs verified server-side |
| `PATCH` | `/api/data/:kind/:id` | Bearer JWT | `:kind` + `:id`, full Zod-validated record payload | `204 No Content` | Requires full record payload matching `backend/src/features/data/routes.ts` |
| `DELETE` | `/api/data/:kind/:id` | Bearer JWT | `:kind` + `:id` | `204 No Content` | Transactional unlink + delete |

## 3. Profile (`/api/profile`)
| Method | Path | Auth | Request / Body | Response | Mobile Readiness |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Bearer JWT | — | `{ profile: { displayName, email, firstName, lastName, phone, location, headline, bio, currentRole, skills, linkedinUrl, githubUrl, portfolioUrl } }` | Ready |
| `PATCH` | `/api/profile` | Bearer JWT | Profile fields (strict Zod) | `{ profile }` | Ready |

## 4. Career Vault (`/api/vault`)
| Method | Path | Auth | Request / Body | Response | Mobile Readiness |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/vault/files` | Bearer JWT | Query: `category`, `status`, `q` | `{ files }` | Ready |
| `POST` | `/api/vault/files/upload` | Bearer JWT | `multipart/form-data` (`file`, metadata) | `201 { file }` | Ready via `expo-document-picker` + `FormData` |
| `GET` | `/api/vault/files/:id/preview-url` | Bearer JWT | — | `{ url, expiresIn }` | Ready (signed URL; never public) |
| `GET` | `/api/vault/files/:id/download-url` | Bearer JWT | — | `{ url, expiresIn }` | Ready |
| `PATCH` | `/api/vault/files/:id` | Bearer JWT | Rename / metadata | `{ file }` | Ready |
| `DELETE` | `/api/vault/files/:id` | Bearer JWT | Query `permanent=true` optional | `200/204` | Ready (soft-trash & permanent delete) |
| `POST` | `/api/vault/files/:id/restore` | Bearer JWT | — | `{ file }` | Ready |
| `GET` | `/api/vault/resumes` | Bearer JWT | — | `{ groups }` (with immutable `versions`) | Ready |
| `GET` | `/api/vault/job-descriptions` | Bearer JWT | — | `{ jobDescriptions }` | Ready |
| `GET` | `/api/vault/storage/summary` | Bearer JWT | — | Quota & usage summary | Ready |
| `GET` | `/api/vault/search` | Bearer JWT | Query `q`, `category` | `{ results }` | Ready |

## 5. Career Intelligence (`/api/intelligence`)
- `POST /api/intelligence/jd/extract`, `GET /api/intelligence/applications/:id/resume-matches`, `POST /api/intelligence/applications/:id/preparation/generate`, `POST /api/intelligence/applications/:id/preparation/create-tasks`, `GET /api/intelligence/search`, `GET /api/intelligence/insights`.

## 6. Missing Backend Capabilities (Not Modified)
1. **Remote Push Token Registration:** No `/api/notifications/devices` or push dispatch endpoint exists yet. Local reminders via `expo-notifications` work on-device; remote push is documented for future backend work.
2. **Server-Side Pagination on `/api/data`:** `GET /api/data` returns all collections at once. Mobile mitigates UI cost via SQLite caching and virtualized `FlatList`s.
3. **Unified Cross-Entity Search Endpoint:** Global search queries cached `/api/data` collections locally and optionally `/api/vault/search` when online.
