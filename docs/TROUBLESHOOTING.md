# Troubleshooting

## Cannot sign in or habits do not load

Symptom:

- Sign-in fails with a network error, or the habit list shows a request error.

Fix:

1. Ensure `.env` exists in project root (copy `.env.example`).
2. Check `VITE_AUTH_URL` (sito-auth, default `http://localhost:8081`) and `VITE_API_URL` (servers/habits, default `http://localhost:8085`) point to running servers.
3. Restart the dev server after updating env values.
4. A `401` after sign-in means the habits server does not trust the sito-auth token (check its `SITO_AUTH_JWK_SET_URI` / `SITO_AUTH_ISSUER`).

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
