# Issues — Phase 70: Sidebar, Favorites and the theme window

Branch: phase-70/sidebar · Started: 2026-12-28
Session: `cd /Users/jwk/Documents/grid-phase-70 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 323: Phase 67 mi-13 (by touch, closing one toast stops the clock of the others).
- Closes in Task 332: Phase 60 mi-40 (a built-in entry's menu stays after a step back).
- Closes in Task 325: Phase 67, Task 310 Checkpoint (the Calendar's dot is gone in forced-colours mode).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit; from Task 324 the rail pairs by `data-sidebar-key`.
- Phase 55 mi-1: a task that rewrites a component with a disabled lint rule removes the disable and checks the component in the browser.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 56 mi-1 (`set_favorite()` can meet a move in a deadlock; one call then ends with an error): Phase 71 Task 331 closes it, not this phase, which gives the function its first caller.
- Phase 68's close review found two medium defects in Tasks 316, 317 and 334 after their acceptance (fixed, `065e2654`): `/advise 323` is recommended before Task 323 is accepted.
Gate watch: each failed or passed its time limit once on a loaded machine and passes alone: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…" and three more cases), `grid-view-refused-drop.test.tsx` ("lets a bit…" and "lets a node be dragged again after its move was refused"), `create-dialogs.deadline.test.tsx` ("asks when a parent is chosen, and 취소 brings the parent before it back"), `breakdown-panel.test.tsx` ("renders the Archive confirmation detail…"), `triage-workspace.test.tsx` ("keeps the workspace mounted and focus off BODY…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact"). A failure is compared with these by name, then run again alone.

No other phase is open. Phase 71 (db) may open beside this one: in `src/` the shared files are `src/lib/db/supabase-store.ts`, `datastore.ts` and their tests; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: the hold file `/tmp/griddo-local-supabase.hold` is not needed while Phase 71 is not open. Each session looks for a `phase-71/` branch (`git branch -a`) and for the file before it uses the local database; once Phase 71 is open, the file is taken for every use and let go right after it, and this phase seeds each time it takes it (plan, "Lanes and phase waits").
Workflow trial: #32 end-phase: the session removes its own worktree before the deployment check and the close report, so both can be lost with the window — rule: after the merge and before anything is removed, the close confirms the Vercel deployment, gives the user the steps of the production check (plan, Phase 70 shared rules, Production) and the full close report, and puts that report on the PR as a comment; it then lists every worktree and branch that is to go, the extra ones named in this header included, with what is left in each, and removes them only after the user's "ok" to that list, as its very last act, this worktree last of all, with the result put on the PR by the same command that removes — when: the close, from the merge on — by: close — worked if: the user has the report and the production check before the window can go, and the PR shows what was removed
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if a defect is found that only the browser shows: this project has no browser tests, so write its check in this ledger as a candidate; if this phase gives the project browser tests, the check stays there as a test

Drift check (2026-12-28, `origin/main` `e8067a9b`): the files, hooks, store methods, copy rows and seed items that the tasks name exist, and the code behaves as the plan describes where it was read; no plan fix. PR #113, merged after the plan, changed the words of questions and toasts, none of them a row of this phase. Tests that a task changes though the plan does not name them: `src/app/calendar/calendar-node-creation.test.tsx` and `calendar-late-answer.test.tsx` read the rail's `onNodeCreate` (Task 326); `src/app/theme-transition.test.ts` expects `--color-theme-swatch-griddo` (Task 329).
Next.js stays at 16.5.1: the move to 16.5.3 that the Phase 68 close had left for the time before this phase was dropped (user, 2026-12-28; DECISION "Next.js is not checked any more").
Board checkouts, both clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-6` at `e77e248` (the proposals).
Left from a closed phase: `/Users/jwk/Documents/grid-phase-53`, empty folders only, no worktree of Git; not touched.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-28, `origin/main` `e8067a9b`, app lane): `git diff --check` pass; `pnpm test` 5762 passed (296 files); `pnpm lint` 0 errors, 3 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).

## Task 323 — A Favorite in the store: shown at once, in turn, with its toast

### Current state
- Status: Implemented, awaiting acceptance
- Next: Task 323 acceptance
- Open: mi-1

### Log
- Work plan:
  - **Stage 1, the store** (`User looks at or decides: none`).
    - `src/lib/utils/favorites.ts`: `favoritesOf(nodes)` (walks up to the top; a missing, trashed or archived parent hides; two with one place: by id), the order with one added, moved or removed, `shownFavorites(count, places)`, `favoritePlaces(windowHeight)` (5, under 700px 4), and the aim: `after` (the Favorites that stood above, nearest first), `lastOf` places, or out; `placeOf(aim, others)`.
    - `snapshot-store.ts`: a third kind of effect, `rule`, whose patches and whose verdict are functions of the rows below it; `applyEffects` runs it in its turn. `send` is given a way to read the rows below its entry. A write can hold one of its chains after an unknown outcome or a refusal, until the read after it has ended, for `REQUEST_TIMEOUT_MS` at most: today the next one goes at once, on rows that may lack the first. SPEC Write feel gets the sentence.
    - `supabase-store.ts`: `setFavorite(id, number | { lastOf } | null)` on the chains `nodes:<id>` and `favorites`, with the rule; whether it is an add or a move is judged from the view at the press. The place is computed when it is sent. A move whose Node is no Favorite in the rows below (its add failed) shows nothing, is not sent, tells the connection state nothing, and ends with 알림-27. `softDeleteNode()` and `archiveNode()` join `favorites` when the Node is a Favorite or holds one, in the view, in the base or in a Favorite write still on the chain. These three hold `favorites` alone, never `nodes:<id>`. `datastore.ts` and the Zod place follow; no method is added.
    - `state-switch.ts`: `setFavorite`, refused with `invalid_target`.
    - Tests first, on the real store over a fake server that acts by the arguments it gets and keeps its commit and its answer apart (own place writes nothing, places capped, gaps after a trash): the plan's list, a read that never ends, and a refetch that already holds the write that still waits for its answer.
  - **Stage 2, what tells and what calls** (`User looks at or decides: none`).
    - Kinds `favorite-add`, `favorite-remove`, `favorite-move` with their own toast rows (알림-25 to 알림-27) in the device's language; 영문 확정: Couldn't add '{name}' to favorites. / Couldn't remove '{name}' from favorites. / Couldn't change the order of your favorites.
    - `use-favorites.ts`: `favorites` (`null` until read), `add(id, at?)`, `remove(id)`, `move(id, at)`; `at` counts among the other Favorites, without it the last place of `favoritePlaces(window.innerHeight)`. What the store reported ends there (`dropReportedFailure`).
    - `app-toaster.tsx`: `:hover` is read only after a mouse; else a removal leaves the pointer's pause to `pointerout`. The test stubs `:hover`.
  - **Verification:** each guard taken away once; focused tests and `typecheck`, then the gate without `test:db` and `check:edge`. Browser, with the hold file: two trashed cards by touch emulation, one toast closed, the other gone after its 6 seconds, and the same by mouse, where it stays while the pointer rests there; no screen calls the rest yet.
  - **Not in it:** any look; the call from a screen (Task 327). Learnings: Testing, React Patterns, Workflow.
- Review (work plan): 3 to fix now (a move after a failed add puts the project in anyway; a hold without a time limit; the writes that hold not named), all medium → in the plan. Notes → in the plan, but for two (low), as the task has them: a second failed add replaces the first one's name in the toast; the offline toast is English, as every write's.
- Decision: go-ahead on the work plan (user, 2026-12-28).
- Both stages were built in one go and have one review, at Finish; the code came before its tests, so each guard was taken away once and a test failed for it.
- mi-1 [Open] (medium, unlikely, older than this phase): two moves on their way can show two projects each inside the other, and code that walks up or down the parents then never ends: `use-breadcrumb-chain.ts` and `buildNodeTitlePath()` in `read-helpers.ts` freeze the tab; `getNodeCounts()` in `completion.ts` and, by reading, `maxMtime` in `aging.ts` throw, and card counts keep their old values. By reading and by copies of the loops, not in the app — cause: no stop at a repeated id — fix: stop at one, as `wayUp()` in `favorites.ts`; proposed for Task 324, which works on the path.

### Checkpoint
- Changed: `favorites.ts`, `use-favorites.ts` (new); `snapshot-store.ts`, `supabase-store.ts`, `datastore.ts`, `schema.ts` (`setFavorite()` takes a place, not only a number); the three toasts and their English; `state-switch.ts`; `app-toaster.tsx`; SPEC Write feel (the wait for the read, a move that is not sent) and its file table.
- Verified: the gate without `test:db` and `check:edge`; each guard taken away once; in Chromium with touch emulation, one of two toasts closed by a tap while `:hover` stayed on the stack, the other gone in time; with a resting mouse it stays.
- Please check: nothing on screen; no screen calls the Favorites until Task 327.
- Decided without asking: the English of 알림-25 to 알림-27 — undo: `ko-copy.tsv` and `FAVORITE_TOAST_COPY`; a move whose add failed is not sent and ends with 알림-27 — undo: `isLost` in `setFavorite`; the wait for the read ends after 15 seconds — undo: `readAfter()`.
- Unresolved: mi-1; low: "Two Favorites can swap for a moment" until the second answer; "after a lost answer and a read longer than 15 s, the next place is counted from old rows. It can land one off"; "the fake server is simpler than the SQL, with no effect on these tests"; a second failed add replaces the first one's name; the offline toast is English.
- Not checked: "The real SQL, its locks, and the known deadlock with a move (Phase 71, Task 331)"; a real touch screen or pen, Safari; "`use-favorites.ts` has no caller on screen until Task 327".
- Lesson: a rule that walks up the parents meets a loop while two moves are on their way → test it with two projects each inside the other.
- Review: 1 a loop of parents crashes the store and can lose an edit (medium, fix now) → fixed; its own review found nothing to fix now. 2 the same loop in older code (medium, note) → mi-1. 3 no test of the lost edit on the store (low, note) → added. 4 the file table of SPEC (low, note) → fixed.
