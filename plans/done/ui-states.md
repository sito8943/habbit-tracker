# UI states plan — Focus Habit (web)

Status: **done** (2026-12-21, branch `feat/ui-states-rest`; first part 2026-12-20, PR #81). Items 1–9 done. Leftovers done: habits/logs are `undefined` until loaded; `HabitListSkeleton` for the grid view; load errors show Retry + error ID with copy (`X-Request-Id` from sito-habits-server `feat/request-id`; `ApiHttpClient` carries it, lost on non-JSON error bodies); `ca` locale (incl. suggested category names); skeletons shaped like each view, with a visible `--color-skeleton` token. Not-verified audit: HabitDialog validates on blur/submit with the error at the top and values kept; Calendar, HabitDetail and Categories got loading and error states; totals guard missing values; `_zero` for category habit counts. Left: `CategoriesProvider` still defaults categories to `[]` (uses `loadError` instead); the error ID is lost on non-JSON error bodies (`@sito/app-core` `HttpClient` drops headers; clean fix there); pre-existing ~270px gap on mobile Today (`basis-80` on `.today__titles` in a column flex; try `xl:basis-80`).

Date: 2026-12-17

Summary: the optimistic toggle is solid, but the Today screen shows "No habits yet" while loading and hides load errors behind it; there are no skeletons, no Retry, and no delayed spinner. The web app is online-only (no sync, no recovery code); "long operations" here are backup import/export and password-recovery email.

## Top gaps

1. Today list shows the first-use empty state while habits load, and when loading fails (habits default to `[]`, `isEmpty` ignores loading and error).
2. No skeleton or per-box loading anywhere; only the full-screen `SplashScreen` for auth. Refetch disables every check (`isSyncing`), which fights the optimistic toggle.
3. Errors show raw `error.message` with no Retry and no error ID; toggle rollback is silent (only a Notice in the list that may be hidden).
4. First-use empty state has text but no button; "no match" has no query/clear; "all done" is not celebrated in the list.
5. Backup import/export has no progress or phases beyond a disabled button.
6. Submit buttons change label (width jumps) instead of an inline spinner; no delayed spinner.
7. Overflow: no wrap/clamp rules for long habit names or category names (`overflow-wrap`, `line-clamp`, `min-w-0` found nowhere in CSS).

## Checklist

| #   | Check                        | Status                   | Evidence                                                                                             | Fix                                                                           |
| --- | ---------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Shell stays while loading    | Partial                  | `RequireAuth.tsx:12` full-screen splash (auth only, ok); Today keeps shell                           | Keep; add per-box loading in list                                             |
| 2   | Delayed spinner              | Missing                  | no delay logic found                                                                                 | `useDelayedFlag` hook (shared, see Reuse)                                     |
| 3   | Long ops explain themselves  | Partial                  | `DataSettings.tsx:37-47` disabled button only; `ImportBackupDialog` `isImporting`                    | Phase text ("Reading file", "Merging 120 logs")                               |
| 4   | Skeletons                    | Missing                  | none (`grep skeleton` empty)                                                                         | `HabitListSkeleton` same row/card size                                        |
| 5   | Optimistic toggle + rollback | Has                      | `useToggleLogMutation.ts:23-46`                                                                      | Add visible rollback toast (see 9); delete is not optimistic (correct)        |
| 6   | Refetch keeps old data       | Partial                  | TanStack keeps data, but `HabitsProvider.tsx:155` `isSyncing` disables checks via `HabitList.tsx:35` | Drop `habitsQuery.isFetching` from `disabled`; fade list with `data-fetching` |
| 7   | Empty states                 | Partial                  | `HabitList.tsx:63-69` text only; `list.noMatch`/`nothingDue` text only                               | (a) add "Create habit" button; (b) show query + Clear; (c) "All done" message |
| 8   | null vs []                   | Missing                  | `HabitsProvider.tsx:131,160` `?? []`; `useHabitList.ts:98`                                           | Expose `undefined` until loaded; `isEmpty` only when loaded without error     |
| 9   | Plain errors + Retry + ID    | Missing                  | `HabitList.tsx:80` `error.message`; no `refetch` anywhere                                            | `ErrorState` with Retry, then error ID + copy                                 |
| 10  | Partial failures isolated    | Partial                  | habits and logs errors merged (`HabitsProvider.tsx:145`)                                             | Separate habits error vs logs error; logs failure must not blank the list     |
| 11  | Submit buttons               | Partial                  | `Recovery.tsx:19` label swaps; `HabitDialog.tsx:125` disabled but no spinner                         | Use `@sito/ui` Button `loading` (exists: `Button.tsx:52`)                     |
| 12  | Failed save keeps values     | Has (not fully verified) | `saveError` in `HabitsProvider.tsx:149`; dialog stays open                                           | Verify error is at top of dialog; add retry-free resubmit                     |
| 13  | Validate on blur/submit      | Partial                  | `useRecovery.ts:22` on submit (ok); other forms not verified                                         | Audit HabitDialog and SignIn                                                  |
| 14  | Not color only / a11y        | Partial                  | `AuthField.tsx:20-29` aria-invalid + describedby (good); `Notice` has no icon                        | Add icon to `Notice`                                                          |
| 15  | Imperfect data               | Has                      | `HabitTile.tsx:10` letter fallback                                                                   | Not verified: totals with missing goals                                       |
| 16  | Big numbers                  | N/A                      | counts are small                                                                                     | none                                                                          |
| 17  | Overflow                     | Missing                  | no wrap/clamp CSS                                                                                    | `overflow-wrap:anywhere`, 2-line clamp, `min-w-0` on row title                |
| 18  | Plurals                      | Partial                  | `_one/_other` used (`categories.json:12`, `auth.json:10`); list heading counts not verified          | Add `_zero` where "0 habits" reads badly                                      |

## Reuse first

- `lib/ui` (@sito/ui) has `Spinner` and `Button loading`, but no `Skeleton`, `EmptyState` or `ErrorState`, and no delayed spinner. Add once there: `useDelayedLoading(isLoading, {delay:500, min:200})`, `Skeleton`, `EmptyState` (headline, hint, one action), `ErrorState` (message, Retry, error ID + copy). Then pin the new @sito/ui version here (exact version rule). Notes and Wallet benefit too.

## Work items

1. (M) Loading vs empty vs error in Today. Files: `HabitsProvider.tsx`, `useHabitList.ts`, `HabitList.tsx`, `useTodayView.ts`, `habits.json` (en/es/ca). Accept: while loading the list box shows a skeleton and header/title stay; a failed load shows an error with Retry, never "No habits yet". Test: mock API delay and 500; assert text and Retry calls refetch.
2. (S) Keep data on refetch. Files: `HabitsProvider.tsx` (`isSyncing`), `HabitList.tsx`, `list styles.css`. Accept: checks stay enabled during refetch; list fades. Test: toggle while `isFetching`.
3. (S) Toggle failure feedback. Files: `HabitsProvider.tsx` `toggleLog` (the `() => {}` swallow), `habits.json`. Accept: on failure the check rolls back and a toast says "Couldn't save, try again". Test: mockApi 500 on POST log.
4. (M, in @sito/ui first) Skeleton, EmptyState, ErrorState, delayed loading. Files: `lib/ui/src/components/...`, then bump here. Accept: spinner appears after 500 ms, stays at least 200 ms.
5. (S) Empty states a/b/c. Files: `HabitList.tsx`, `habits.json`. Accept: first-use has one "New habit" button (opens dialog); no-match shows active filters and Clear; all-done shows a done message.
6. (S) Submit buttons with `loading`. Files: `Recovery.tsx`, `SignIn.tsx`, `UpdatePassword.tsx`, `HabitDialog.tsx`. Accept: constant width, repeat clicks ignored. Test: double submit calls API once.
7. (S) Overflow. Files: `HabitRow`, `HabitCard`, `HabitTile` `styles.css`. Accept: 80-char unbroken name wraps, clamps to 2 lines. Test: story/visual.
8. (S) Backup progress text. Files: `useImportBackup`, `ImportBackupDialog`, `DataSettings.tsx`. Accept: phase and counts shown during import/export.
9. (S) `Notice` icon for tone. Files: `shared/components/Notice`. Accept: error/success have an icon plus text.

Not verified: HabitDialog validation timing, Calendar/HabitDetail/Categories loading states, totals with missing values.
