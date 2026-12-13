# Coding Conventions

- **TypeScript Strictness:** `strict: true`, `noUnusedLocals: true`, and `noUnusedParameters: true` are enabled on the frontend; `strict: true` and `noUncheckedIndexedAccess: true` on the backend. Avoid `any`.
- **Linting:** Run `npm run lint` (`oxlint`) before finishing changes.
- **Backend Imports:** `backend/tsconfig.json` uses `"module": "NodeNext"`, so relative imports in `backend/src/` must use `.js` extensions.
- **Data Validation:** Validate all API payloads with Zod (`backend/src/features/`).
- **Security:** Never trust client-supplied `userId` or `ownerId`; always derive the owner from `request.auth.userId`.
