# habbit-tracker

Before changing code: load skill `sito-web` (releases: `sito-release`). This file only holds what is specific to this repo; it wins over the skill.
Habit tracker web app. Auth: sito-auth (`VITE_AUTH_URL`, session in `focus_habit_session`); data: REST API of `servers/habits` (`VITE_API_URL`, contract in `mobile/FocusHabit/docs/sync-api.md`), online-only.

## Hard rules (always)

- Workspace `../ARCHITECTURE_RULES.md` applies in full, including Tailwind CSS for styling.
- Styling: Tailwind through semantic classes (`className="habit-card"`), styles in a `styles.css` next to the component with `@reference "<path>/index.css";` + `@apply`. No utility lists inline in JSX. BEM names prefixed by the component (`habit-card__title`, `habit-card--done`).
- Don't add `*.module.css` files.
- Tailwind CSS 4, CSS-first: tokens in `@theme static` in `src/index.css` (no `tailwind.config`). Preflight is off (styles are written without it).
- Tokens are the FocusHabit design system roles (https://claude.ai/artifact/JeGmkQgD4axPYpVW8GKxxz): `background`, `surface`, `on-surface-variant`, `primary`, `tertiary`, `outline`… with a dark theme (system, or `data-theme` on `<html>`). Keep contrast ≥ 4.5:1 text, ≥ 3:1 borders/icons.
- Primitives come from `@sito/ui` (exact version; CSS in the `sito-ui` layer, themed in `src/index.css`): Button, IconButton, Dialog, Toast… Don't hand-roll them.
- `@apply` uses tokens (`bg-primary`, `bg-surface`, `text-text-muted`), not arbitrary values; variants via modifier classes + `clsx` or `data-*`/`aria-*`; `prettier-plugin-tailwindcss` sorts `@apply`.
- Env: `VITE_AUTH_URL` (sito-auth, default http://localhost:8081), `VITE_API_URL` (habits API, default http://localhost:8085) in `.env` (see `.env.example`); never commit `.env`.

## Context (always)

- Design artifacts (`read_artifact`, `read_file`, `list_files` on claude.ai designs) are read only by a subagent that returns a short spec (layout, tokens, texts, states); never in the main session.
- Implementation, exploration (`cat` of folders) and test/build runs go to subagents (`Agent`, model `sonnet`); the main session plans, reviews diffs and decides.

## On-demand docs

- `../ARCHITECTURE_RULES.md`: MUST read before any code change that adds/moves files, features, providers or routes.
- `docs/TROUBLESHOOTING.md`: read when startup, env or API errors appear.

## Stack

- React 19, TypeScript 5.9, Vite 7 (SWC), React Router 7, TanStack Query 5
- Tailwind CSS 4 (`@tailwindcss/vite`; semantic classes with `@apply`), `@sito/ui` 0.12.0, Font Awesome 7, fontsource (Roboto, Bebas Neue)
- ESLint 9 + Prettier 3, depcheck, Vitest 4 + Testing Library (jsdom), husky
- npm, Node 22.18 (`.nvmrc`); deploy: Firebase Hosting site `sito-focus-habit` (project `sitonotas`, https://habit.sito8943.com) via `.github/workflows/ci.yml` or `npm run deploy`

## Commands

- Dev: `npm run dev`; build: `npm run build 2>&1 | tail -40` (`tsc -b && vite build`)
- Lint: `npm run lint 2>&1 | tail -40`; format: `npm run format` / `npm run format:check`; all checks: `npm run lint:all`
- Test all: `npm test -- --reporter=dot`; single: `npx vitest run --reporter=dot path/to/file.test.tsx`

## Structure

- `src/App.tsx`, `src/main.tsx` composition root; `src/config/env.ts` env access
- `src/features/{auth,calendar,habits,sync}` feature slices (`components`, `hooks`, `views`, `providers`, `entities`, `utils`)
- `src/shared` components, hooks, `layouts/View`, `lib/{api,http,query}`, providers (`AppProviders`, `Api`), `utils/constants.ts`
- `src/test` setup, `renderWithProviders`, `mockApi` (fake servers/habits over fetch)

## Don't read

- `node_modules`, `dist`, `coverage`, `package-lock.json`, `public` binaries
