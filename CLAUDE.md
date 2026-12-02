# habbit-tracker

Before changing code: load skill `sito-web` (releases: `sito-release`). This file only holds what is specific to this repo; it wins over the skill.
Habit tracker web app. Backend: Supabase (auth + data).

## Hard rules (always)

- Workspace `../ARCHITECTURE_RULES.md` applies in full, including Tailwind CSS for styling.
- Styling is migrating from CSS Modules to Tailwind: new or touched components use Tailwind utilities in `className`; don't add `*.module.css` files; when you touch a component, migrate it and delete its module.
- Tailwind CSS 4, CSS-first: tokens in `@theme static` in `src/index.css` (no `tailwind.config`). Preflight is off until the CSS Modules are gone. Unlayered legacy CSS beats utilities on conflict.
- Use tokens (`bg-primary`, `text-text-muted`), not arbitrary values; no interpolated class names; classes sorted by `prettier-plugin-tailwindcss`.
- Env: `VITE_SUPABASE_CO`, `VITE_SUPABASE_ANON` in `.env` (see `.env.example`); never commit `.env`.

## On-demand docs

- `../ARCHITECTURE_RULES.md`: MUST read before any code change that adds/moves files, features, providers or routes.
- `docs/TROUBLESHOOTING.md`: read when startup, env or Supabase errors appear.

## Stack

- React 19, TypeScript 5.9, Vite 7 (SWC), React Router 7, TanStack Query 5, Supabase JS 2
- Tailwind CSS 4 (`@tailwindcss/vite`; legacy CSS Modules being migrated), Font Awesome 7, fontsource (Roboto, Alice)
- ESLint 9 + Prettier 3, depcheck, Vitest 4 + Testing Library (jsdom), husky
- npm, Node 22.18 (`.nvmrc`); deploy: GitHub Pages (`.github/workflows/deploy-pages.yml`)

## Commands

- Dev: `npm run dev`; build: `npm run build 2>&1 | tail -40` (`tsc -b && vite build`)
- Lint: `npm run lint 2>&1 | tail -40`; format: `npm run format` / `npm run format:check`; all checks: `npm run lint:all`
- Test all: `npm test -- --reporter=dot`; single: `npx vitest run --reporter=dot path/to/file.test.tsx`

## Structure

- `src/App.tsx`, `src/main.tsx` composition root; `src/config/env.ts` env access
- `src/features/{auth,calendar,habits,sync}` feature slices (`components`, `hooks`, `views`, `providers`, `entities`, `utils`)
- `src/shared` components, hooks, `layouts/View`, `lib/{query,supabase}`, providers (`AppProviders`, `Supabase`), `utils/constants.ts`
- `src/test` setup, `renderWithProviders`, `mockSupabaseManager`

## Don't read

- `node_modules`, `dist`, `coverage`, `package-lock.json`, `public` binaries
