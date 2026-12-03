# Troubleshooting

## Missing env vars at startup

Symptom:

- App throws `Missing required environment variable...`

Fix:

1. Ensure `.env` exists in project root.
2. Define:
   - `VITE_SUPABASE_CO`
   - `VITE_SUPABASE_ANON`
3. Restart dev server after updating env values.

## Data does not match expected recovery code

Symptom:

- Errors while toggling logs or restoring data with a code.

Fix:

1. Verify the active code shown in the recovery modal.
2. Ensure the same code was used when habits/logs were created.
3. If migrating devices, use `Already have Code` in the recovery modal and apply the original code.

## Tests are failing locally

Baseline command:

- `npm run test`

Useful scoped commands:

- `npm run test -- src/App.test.tsx`
- `npm run test -- src/views/Home.test.tsx`

Checklist:

1. Run `npm ci` to avoid dependency drift.
2. Confirm Node version from `.nvmrc`.
3. Clear stale state and rerun tests: `npm run test`.

## Deploy issues on Firebase Hosting

Site `sito-focus-habit` in Firebase project `sitonotas`, served at https://habit.sito8943.com.

Symptom:

- Deploy job skipped, or routes other than `/` return 404.

Fix:

1. CI deploys need the `FIREBASE_SERVICE_ACCOUNT_SITONOTAS` repo secret; without it the deploy jobs are skipped with a warning.
2. Manual deploy: `npm run deploy` (build + `firebase deploy --only hosting:sito-focus-habit`).
3. SPA routes rely on the `**` → `/index.html` rewrite in `firebase.json`.
