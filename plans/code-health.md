# Code health plan — Habbit Tracker

Date: 2026-12-21

Status: **in progress** (steps 1-4 and 6 done on `chore/code-health`; step 5 pending, cross-repo)

Summary: The code is in good shape: no TODOs, tests (79 files), one-command setup, CI with lint/test/build. Gaps are small: one boolean-flag helper, a service-worker update hook copied in three apps, `lint` without `--max-warnings 0`, Node 20 actions and no `packageManager`. Read was grep-based plus `jscpd` (5 clones, 0.52%); UI loading/empty states live in `plans/ui-states.md`.

## Top gaps

1. Wrong abstraction: `renderItems(habits, showCategory, other)` takes two booleans and is called as `renderItems(group.rows, !isGrouped, false)` / `renderItems(others, true, true)` (`src/features/habits/components/HabitList/HabitList.tsx:50,171,177`).
2. Copied code across apps: `useServiceWorkerUpdate` + `UpdateDialog` exist in this repo (`src/shared/components/UpdateDialog/`), wallet and period-calendar (the last two are byte-identical), and notes has `PwaUpdateDialog`: 4 copies, past the "3 times" rule. `@sito/ui`/`@sito/app-core` have no equivalent yet.
3. CI uses Node 20 actions (`actions/checkout@v4`, `actions/setup-node@v4`, `.github/workflows/ci.yml:28,31,75,79,130,134`).
4. `lint` is `eslint .` without `--max-warnings 0` (`package.json:9`); no TODO-needs-ticket rule; no jscpd in CI.
5. Silent fallbacks: `.catch` returns an empty `Map` with no log (`src/shared/lib/icons/lazy.ts:28,40`); `habits ?? []` / `logs ?? []` (16 sites, e.g. `useDayPanel.ts:34-43`, `useCalendarMonth.ts:22`) make "loading" look like "empty" (see `ui-states.md`).
6. No `packageManager`/`engines` (only `.nvmrc` 22.18.0); `CLAUDE.md` has no "search before writing a helper" line.

## Checklist

| #   | Check                     | Status  | Evidence                                                                                                                                                                                                                                                                                                                 | Fix                                                                                            |
| --- | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 1   | TODO/FIXME without ticket | OK      | 0 matches in `src` (grep `TODO\|FIXME\|HACK\|XXX`); no blame needed                                                                                                                                                                                                                                                      | Add `no-warning-comments` rule so it stays 0                                                   |
| 2   | Wrong abstraction         | Partial | `HabitList.tsx:50,171,177`; other 4+ boolean types are state shapes (`HabitsContextType`, `UseHabitListResult`), not behaviour switches                                                                                                                                                                                  | Split into `renderGroupItems` / `renderOthersItems` or pass `{ showCategory, isOther }` object |
| 3   | Duplicated helpers        | Partial | `useServiceWorkerUpdate.ts` copied in 3 apps; `formatDate` (`features/habits/utils/habits.ts:14`) and `downloadTextFile` (`backup/utils/file/utils.ts:7`) are own helpers (deck has `downloadText`, `downloadFile`); `useLocalStorage` own hook; jscpd: `CategoryDialog.tsx` vs `DeleteCategoryDialog.tsx` (10-12 lines) | Move SW update hook + dialog to a shared lib (see Steps); keep the rest, below 3 copies        |
| 4   | Silent fake success       | Partial | storage-read catches returning `null`/`false`/`[]` are fine for localStorage (`privacy/utils.ts:8`, `useDayCelebration/utils.ts:6,14`, `guest/utils.ts:19,47`, `GuestStore.ts:18`); `lazy.ts:28,40` returns empty `Map`; `console.error` only in `useServiceWorkerUpdate.ts:14`; no mock data outside `src/test`         | Log in `lazy.ts`; keep the rest                                                                |
| 5   | Lint guard                | Partial | `eslint.config.js` uses `js.configs.recommended` (includes `no-empty`); no `--max-warnings 0`; no TODO rule; no jscpd                                                                                                                                                                                                    | Add `--max-warnings 0`, `no-warning-comments`; optional jscpd job                              |
| 6   | One-command setup         | Partial | README commands all exist in `package.json`; `.env.example` covers all `VITE_*` read (`VITE_API_URL`, `VITE_AUTH_URL`, `VITE_USAGE_URL`, `VITE_USAGE_KEY`); `.nvmrc` 22.18.0; no `engines`/`packageManager`                                                                                                              | Add `engines.node` and `packageManager` (or note npm in README)                                |
| 7   | CI                        | Partial | `ci.yml`: `npm ci`, `lint:all`, `test`, `build`, deploy jobs; Node 20 actions at lines 28,31,75,79,130,134                                                                                                                                                                                                               | Bump `checkout`, `setup-node` to current majors (see notes/wallet CI: v7/v6)                   |
| 8   | Agent docs                | Partial | `CLAUDE.md` 51 lines with Commands + Structure; no "search before writing a helper"; Stack line says Vite 7, `^7.3.8` matches today                                                                                                                                                                                      | Add 2 lines: shared code in `src/shared` + `@sito/*`; search before adding a helper            |

## Steps

1. **S** — ✅ done — CI + lint hygiene: bump actions, `--max-warnings 0`, `no-warning-comments` (error unless ticket). Files: `.github/workflows/ci.yml`, `package.json`, `eslint.config.js`.
2. **S** — ✅ done — `HabitList.tsx`: replace the two boolean params with named render helpers. Files: `HabitList.tsx` (+ test if any).
3. **S** — ✅ done — `lazy.ts`: log the failed icon load. File: `src/shared/lib/icons/lazy.ts`.
4. **S** — ✅ done — Add `engines`/`packageManager`; add the "search before writing a helper" line to `CLAUDE.md`.
5. **M** — ⏳ pending — Extract `useServiceWorkerUpdate` + `UpdateDialog` to one shared package (new `@sito/app-core` export or `@sito/ui`), then replace the 4 copies (one PR per app). Files: here `src/shared/components/UpdateDialog/*`.
6. **S** — ✅ done — Optional: `npx jscpd@4 --min-lines 10 src` as a non-blocking CI step.

Notes: the repo stays on npm (`packageManager: npm@10.9.3`, `engines.node: ^22.13.0`), so CI keeps `npm ci` and needs no `pnpm/action-setup`. jscpd in CI is non-blocking; first run: 9 clones (css 4, tsx 3, ts 2), 0.84% duplicated lines.
