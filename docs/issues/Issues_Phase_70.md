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

Phase 71 (db, branch `phase-71/step-place`) is open beside this one since 2026-12-28: in `src/` the shared files are `src/lib/db/supabase-store.ts`, `datastore.ts` and their tests; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: Phase 71 is open, so the hold file `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (browser checks, comparisons, `expert` reviews, the user's window) and let go right after it; while the other phase holds it, this one waits. This phase seeds each time it takes it (plan, "Lanes and phase waits").
Workflow trial: #32 end-phase: the session removes its own worktree before the deployment check and the close report, so both can be lost with the window — rule: after the merge and before anything is removed, the close confirms the Vercel deployment, gives the user the steps of the production check (plan, Phase 70 shared rules, Production) and the full close report, and puts that report on the PR as a comment; it then lists every worktree and branch that is to go, the extra ones named in this header included, with what is left in each, and removes them only after the user's "ok" to that list, as its very last act, this worktree last of all, with the result put on the PR by the same command that removes — when: the close, from the merge on — by: close — worked if: the user has the report and the production check before the window can go, and the PR shows what was removed
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if a defect is found that only the browser shows: this project has no browser tests, so write its check in this ledger as a candidate; if this phase gives the project browser tests, the check stays there as a test

Drift check (2026-12-28, `origin/main` `e8067a9b`): the files, hooks, store methods, copy rows and seed items that the tasks name exist, and the code behaves as the plan describes where it was read; no plan fix. PR #113, merged after the plan, changed the words of questions and toasts, none of them a row of this phase. Tests that a task changes though the plan does not name them: `src/app/calendar/calendar-node-creation.test.tsx` and `calendar-late-answer.test.tsx` read the rail's `onNodeCreate` (Task 326); `src/app/theme-transition.test.ts` expects `--color-theme-swatch-griddo` (Task 329).
Next.js stays at 16.5.1: the move to 16.5.3 that the Phase 68 close had left for the time before this phase was dropped (user, 2026-12-28; DECISION "Next.js is not checked any more").
Board checkouts, both clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-6` at `e77e248` (the proposals).
Left from a closed phase: `/Users/jwk/Documents/grid-phase-53`, empty folders only, no worktree of Git; not touched.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-28, `origin/main` `e8067a9b`, app lane): `git diff --check` pass; `pnpm test` 5762 passed (296 files); `pnpm lint` 0 errors, 3 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).

Unattended run (user, 2026-12-29): Task 332, alone. The go-ahead on its work plan and every other planned stop are taken as `run-task`'s `unattended.md` says; nothing is accepted, pushed or merged.

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 332 | [proposal] The work plan, built without the user's go-ahead | Task 332, Work plan | — |
| 332 | [proposal] The entry that `Tab` comes back to is remembered for one visit of a page, not for the life of the tab as on a Grid | Home: `↓` to 테마, `Tab` out, `Shift+Tab` back | `use-rail-focus.ts` |
| 332 | [proposal] A menu left open goes with the page, and its entry gets the focus back unless the new page gave it away | 아이디어, right-click, then Back | the effect in `sidebar-page-entry.tsx` |

## Task 323 — A Favorite in the store: shown at once, in turn, with its toast

### Current state
- Status: Accepted
- Next: Task 324
- Open: none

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
- mi-1 [Closed, user, 2026-12-28; `73110a72`] (medium, unlikely, older than this phase): two moves on their way can show two projects each inside the other, and code that walks up or down the parents then never ends. The tab freezes in `use-breadcrumb-chain.ts`, `buildNodeTitlePath()` (`read-helpers.ts`) and `hasLeftOfMove()` (`trash-move.ts`). These throw: `getNodeCounts()` and `getNodeCompletions()` (`completion.ts`), and through it `listPull()` (an earlier deadline on any project, an unrelated one too); `idsInside()` (a trash of one of the two); `getAgingInputs()`. The loop is in the base too, after both answers, when the first move was saved but its answer lost, until the read ends, which has no time limit. Seen in throw-away tests and by reading, not in the app — cause: no stop at a repeated id — fix: each walk stops at one, as `wayUp()` in `favorites.ts`; a stop at the pending moves alone is not enough. Its test needs the fake server's `update_node` in `supabase-store.favorites.test.ts` to read `parent_id`, where it writes the raw `p_changes` today. In a commit of its own before Task 324. Built: a stop in each of the eight walks, `pullKept()` in `supabase-store.ts` included, which was not listed; `parent-loop.test.ts`, `use-breadcrumb-chain.test.ts` and two cases on the store, each seen failing first.
- Review (advisory, 2026-12-28, Task 323 acceptance): approve with changes; no change to the task's code. Apply: (1) mi-1 is wider than written: `idsInside()` (a trash of one of the two), `listPull()` through `getNodeCompletions()` (an earlier deadline on any project, an unrelated one too) and `getAgingInputs()` throw, and `hasLeftOfMove()` never ends (all run in a throw-away test); the loop is also in the base, after both answers, when the first move was saved but its answer lost, until the read ends, which has no time limit, so a stop at the pending moves alone is not enough. Its test needs the fake server's `update_node` to read `parent_id`; today it writes the raw `p_changes`. (2) Checkpoint, "the wait for the read ends after 15 seconds": counted from the end of the lost request; a trash or an archive that takes a Favorite along waits too; what is unsent 30 seconds after it queued is not sent and ends with its failure toast. (3) Ledger header: Phase 71 is open, so the hold file is taken for every use of the local database. Not applied: none.
- Decision: mi-1 is fixed in a small commit of its own before Task 324, not inside it (user, 2026-12-28).
- Decision: Task 323 accepted (user, 2026-12-28).
- Review (mi-1's fix): nothing to fix now. Left, all low: "the calendar's walk has no stop at a repeat" (`use-calendar-data.ts`; ends on a loop that is there from the start, and "I found no real sequence" for the other case); one of the two projects can look finished while the loop lasts; "the launcher repeats the loop in a path", but ends; "the Undo toast can show a wrong number". "Not checked on screen."

### Checkpoint
- Changed: `favorites.ts`, `use-favorites.ts` (new); `snapshot-store.ts`, `supabase-store.ts`, `datastore.ts`, `schema.ts` (`setFavorite()` takes a place, not only a number); the three toasts and their English; `state-switch.ts`; `app-toaster.tsx`; SPEC Write feel (the wait for the read, a move that is not sent) and its file table.
- Verified: the gate without `test:db` and `check:edge`; each guard taken away once; in Chromium with touch emulation, one of two toasts closed by a tap while `:hover` stayed on the stack, the other gone in time; with a resting mouse it stays.
- Please check: nothing on screen; no screen calls the Favorites until Task 327.
- Decided without asking: the English of 알림-25 to 알림-27 — undo: `ko-copy.tsv` and `FAVORITE_TOAST_COPY`; a move whose add failed is not sent and ends with 알림-27 — undo: `isLost` in `setFavorite`; after a lost answer or a refusal the next Favorite write, or a trash or an archive that takes a Favorite along, waits for the read, 15 seconds at most from the end of that request; what is still unsent 30 seconds after it queued is not sent and ends with its failure toast — undo: `readAfter()`.
- Unresolved: low: "Two Favorites can swap for a moment" until the second answer; "after a lost answer and a read longer than 15 s, the next place is counted from old rows. It can land one off"; "the fake server is simpler than the SQL, with no effect on these tests"; a second failed add replaces the first one's name; the offline toast is English.
- Not checked: "The real SQL, its locks, and the known deadlock with a move (Phase 71, Task 331)"; a real touch screen or pen, Safari; "`use-favorites.ts` has no caller on screen until Task 327".
- Lesson: a rule that walks up the parents meets a loop while two moves are on their way → test it with two projects each inside the other.
- Review: 1 a loop of parents crashes the store and can lose an edit (medium, fix now) → fixed; its own review found nothing to fix now. 2 the same loop in older code (medium, note) → mi-1. 3 no test of the lost edit on the store (low, note) → added. 4 the file table of SPEC (low, note) → fixed.

## Task 324 — The rail: order, sizes, names, the current place

### Current state
- Status: Accepted
- Next: Task 332
- Open: mi-2 (Task 327), mi-3 (Task 332)

### Log
- Work plan:
  - **Stage 1, the rail** (`User looks at or decides: the rail in Default light, its places, names and three sizes`).
    - `sidebar.tsx` keeps the data and the ways out (`navigate()`, the leave question) and hands them to a new view, `sidebar-rail.tsx`: three zones with `data-sidebar-zone`, inside one scrolling part. `sidebar-entry.tsx` replaces `sidebar-icon-button.tsx`: the one button with `data-sidebar-key`, name, balloon, `aria-current`; Home, `+`, launcher, Backup, theme and account use it; a held key presses once. An open `+`, list or window is a state of its own (`aria-expanded`), never the disc or `aria-current`. `sidebar-page-entry.tsx`: the built-in entry with its menu, now with an address instead of a Node, so that the Calendar takes it. The built-in entries hold their places before the account's Nodes are read, and do nothing until then.
    - Balloon: by pointer, and by focus only when it is `:focus-visible`; it stays when the focus scrolls the rail; none during a drag (Grid, Calendar, Ideas), none while the entry's menu or window is open, none on Home with a path. It lets the pointer through to the card under it (`disableHoverableContent`).
    - The path stays after Home in the document, `position: fixed`; only entries dim, never a zone around it, since `filter` would hold it in the scrolling part.
    - `copy/sidebar.ts` with 영문 확정 and `copy-table.test.ts`, read by `useLanguage()`, so that the path and the account's windows stay as they are; Ideas is 안내-18, the Backup button 계정-3 (백업). `isMac()` moves to a shared file: ⌘K, elsewhere Ctrl K. The account's sentences and the theme's list stay English until 325 and 329.
    - `globals.css`: `--sidebar-width` and the button, icon, gap and padding tokens in steps by width (1440, 1152) and height (760, 700); `parts.css`: the look. Readers of the width: `grid-runtime.tsx`, `calendar/layout.tsx`, `trash/page.tsx`, the path's slot and row, `use-toast-anchor.ts` (a `calc()`), `entry-surface.tsx`.
    - Found by name today, and broken by a Korean one: `triage-workspace.tsx` (focus on `Add item` after the last idea goes) reads `ADD_BUTTON`; `breakdown-panel.tsx` (the theme button keeps a draft open) reads `data-presentation-toggle`.
    - The delete target takes the launcher's place alone; the disabled `+` keeps its reason as its wrapper's `title` until 326. Badge, dot and account marks keep today's look until 325.
    - `/dev/parts/sidebar`: the rail with an account. `grid.json`: pairs, steps and the one `ready` by key, the 7 scenes.
    - Tests first for the balloon, the current place, the order, the Calendar's menu, the two finds by name.
  - **Stage 2, the rest** (`User looks at or decides: none`): token rows and the passages of DESIGN_TOKENS and SPEC that describe today's rail; every scene whose steps press the rail; what the look changed.
  - **Verification:** focused tests and `typecheck`, then the gate without `test:db` and `check:edge`; each guard taken away once. The 11 comparisons before the user looks. In the browser, with the hold file: the plan's list of pages, windows, languages, forced colours, reduced motion and touch; 1600×900, where the cards take their small form as on the board; the Ideas page at 1440 and 1280, which loses 20 and 8px; a typed time beside the path while the Calendar's menu opens.
  - **To correct in the plan:** the rail is about 427px high until the Favorites come, so at 1024×500 nothing scrolls yet: the acceptance line becomes 1024×400 here, and 1024×500 stays for the path and for Task 327.
  - **Not in it:** one Tab stop, no delete target, menus that close with the page (332); marks (325); the `+` menu (326).
  - Learnings: Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 5 to fix now, all medium (the scroll check at 1024×500 proves nothing; balloons take the click of the card under them; an open `+` could look like the current page; Ctrl K missing; the English names settled after the look) → in the plan. Notes → in the plan, but for these, low: a first `Esc` closes an open balloon alone; a balloon lies behind the open `+` surface and a toast; the archive box's drawing is compared by eye; a step lifted by key may keep a balloon that was open.
- Decision: go-ahead on the work plan, with the scroll checked at 1024×400 here and at 1024×500 in Task 327 (user, 2026-12-28).
- Stage 1 built: the rail as planned; `calendar-add-button.tsx` (the Calendar's own `+`) stands apart until 326. Found on the way and fixed, older than this phase: a long path pushed its deadline chip out of the window. A built-in entry whose menu is open keeps its resting look, as on the board.
- Differences kept: a height of 768 has the wide spaces by the rule of 760, where the board's 1024 drawing has the narrow ones; the focus ring is the app's one ring (`DP-VIS-01` 5), not the board's double one; no line stands between the zones B and C, as on the board, where SPEC says "a line between them": the user decides at the stage.
- Review (stage 1): 3 to fix now, all medium (a balloon that was held back stays after the pointer has gone; the page in view loses its disc under the pointer; a balloon takes the click on the cell under it) → fixed, each with a test but the last, which only the browser shows. Notes: Home's landing ring now stays inside the rail → fixed; stale texts → fixed; left, all low: "a balloon after a touch"; "a balloon after closing by key"; "the count badge may jump" in a very low window (the badge is drawn anew in 325).
- Trial #28: check for a later browser test: with 아이디어 focused by key, a click on the empty cell under its balloon opens the quick-add field.
- Decision: stage 1 accepted, with no line between the zones B and C (SPEC corrected), and with two changes: the disc of the page in view has no edge, on every entry, and a right-click on the rail opens no browser menu, the path excepted (user, 2026-12-29).
- Stage 2: token rows and passages of DESIGN_TOKENS and SPEC; 25 scenes whose steps press the rail or show it, 0 failed steps.
- mi-2 [Open] (low): a balloon of an entry with the keyboard's focus stays when the wheel scrolls the rail — cause: `sidebar-entry.tsx` keeps it on any scroll — fix: only on the scroll that the focus caused; Task 327, whose Favorites make the rail long enough to show it.
- mi-3 [Open, built in Task 332] (low, older, wider since this task): beside a path longer than the window, a segment that its end hides still takes a dropped card, about 100px at 1024 (28 before); the move is asked about first — fix: no segment where the pointer is outside the path's visible box; Task 332, which changes where a drop is found.
- Review (Finish): 1 to fix now, medium (the deadline chip broke into lines beside a long path) → fixed, measured at five windows; styling alone, so no further review. Notes: the wheel (low) → mi-2; the hidden segment (low) → mi-3; passages on the old rail (low) → corrected.
- Decision: Task 324 accepted; mi-2 goes to Task 327 and mi-3 to Task 332 (user, 2026-12-29).

### Checkpoint
- Changed: the rail in one view with one entry part, its copy, sizes and look; what stands beside it reads `--sidebar-width`; the path's row beside its chip; the comparison map pairs by key; `/dev/parts/sidebar`; SPEC and DESIGN_TOKENS.
- Verified: the gate without `test:db` and `check:edge`; each guard taken away once; the 11 comparisons and every scene whose steps press the rail, 0 failed steps; in the browser every page at 7 windows, balloons, menus, held keys, drags, touch, forced colours, reduced motion, both languages, the leave question of the Ideas page from four entries.
- Please check: the disc without its edge, which was changed after stage 1 was accepted; a right-click on the rail.
- Decided without asking: the disc has no edge on every entry, not on 홈 alone — undo: the `aria-current` rule in `parts.css`; 아카이브 has the board's archive box — undo: `icon` in `sidebar-rail.tsx`; Home no longer shrinks when pressed — undo: its class in `home-button.tsx`; the path and the windows keep the browser's menu — undo: `refuseBrowserMenuOnRail`.
- Unresolved: mi-2, mi-3; low: "a balloon after a touch"; "a balloon after closing by key"; "the count badge may jump" (drawn anew in 325); a first `Esc` closes an open balloon alone.
- Not checked: "The path's fold and unfold motion with a long path"; "The chip's own small window by right-click"; "Real touch hardware, Windows or Linux, Safari and Firefox".
- Lesson: a check that read only the edges of a row passed while the text in it was broken → read each part's height and look at the picture too. A test's pressed menu key refused the browser's menu in the tests after it → send its `keyup`.
- Review: 1 a held-back balloon stays (medium, fix now) → fixed. 2 the disc goes under the pointer (medium, fix now) → fixed. 3 a balloon takes the click under it (medium, fix now) → fixed. 4 the chip breaks beside a long path (medium, fix now) → fixed. 5 the wheel (low, note) → mi-2. 6 the hidden segment (low, note) → mi-3. 7 old passages (low, note) → fixed.

## Task 332 — The rail as one Tab stop, and no place to delete on it

### Current state
- Status: In Progress
- Next: Finish: the full gate, then its review
- Open: mi-4 (Task 325)

### Log
- Work plan:
  - **Stage 1, the drag** (`User looks at or decides: none`; seen at acceptance).
    - Goes: the target and the `dragActiveItem` prop (`sidebar-rail.tsx`), `grid-delete-drop` (`grid-dnd.ts`), the answer `trash` (`drop-answer.ts`, `drag-announcements.ts`, `use-dnd.ts`, the end of the drag in `grid-runtime.tsx`), `overTrash` with Grid-40, whose row is marked unused as earlier ones, `builtIn` of the drag (`use-dnd.ts`, `grid-view.tsx`; the menus' own `builtIn` stays), the jiggle (`globals.css`), its selector in `parts.css`.
    - Dim: `sidebar-entry.tsx` already reads the store's `dragActive`, which the Grid and the Calendar set and the Ideas page does not; every entry dims by it, 홈, `+`, 백업 and 계정 too. `isDim` stays for a `+` that takes nothing.
    - No cell over the rail: `gridCollisionDetection` finds nothing while the pointer lies left of the right edge of `[data-part="sidebar"]`, outside the window too, read at each step; without a pointer (by key) as before. No droppable there: 328 adds the Favorites' own.
    - mi-3: the Calendar's `isInSight()` moves to `src/lib/dnd-sight.ts`; a segment counts only where it shows, else what lies under the pointer takes the card.
  - **Stage 2, the focus and the menus** (`User looks at or decides: none`; seen at acceptance).
    - `src/hooks/use-rail-focus.ts`: the stop is the entry that has or had the focus on this visit of the page (`pathname`; forgotten when it changes), else the current place, else 홈; a context hands each entry `tabIndex` 0 or -1. `↑`/`↓` without a modifier go over the enabled entries in document order and stop at the ends; only an entry's own key counts, not one from its window (React hands those up) or from the path. The focus scrolls the rail by itself. Each entry tells the hook when it comes, goes or is disabled, since a child may draw alone (327). When the remembered entry is gone or disabled, the next in its place is the stop, else the one above, and takes the focus if that one had it; when the page changed with it, it does not.
    - `sidebar-rail.tsx`: `role="toolbar"`, vertical, on the scrolling part; one `currentKey` for the disc and the stop.
    - `sidebar-page-entry.tsx`: a menu remembers the page it opened on and closes when that is no longer in view, by `afterSmallLayersClose()`, since Radix gives a context menu no way to be closed from outside; the focus goes back to the entry unless something else has it.
  - **Documents:** SPEC (Move to Trash, Sidebar with the visit, Moving a card, Breadcrumb reveal for mi-3, Grid-40, file table), DESIGN_TOKENS (jiggle, three places).
  - **Verification:** tests first for the collision, the hook, the menu; each guard taken away once; the gate without `test:db` and `check:edge`. In the browser, with the hold file: the plan's list, by mouse, touch and key; the drop on the rail at several heights with the requests read; Back on the production build; the tab order with the path shown and hidden; 1024×500 and 1024×400.
  - **Decided without asking:** the remembered entry lasts for one visit of a page, not for the life of the tab as on a Grid; the toolbar has no name of its own, since it is the only one of the page.
  - **Not in it:** the wheel and the balloon (mi-2, Task 327); a new look.
  - Learnings: dnd-kit, Radix UI, Accessibility, Testing, React Patterns.
- Review (work plan): 2 to fix now, both medium (no stop left when `+` is disabled while the focus is elsewhere; a card let go left of the window) → in the plan. Notes → in the plan, but for these, low: a menu does not close when only `?bit=` changes under it; `ThemeToggle`, hidden while the app is light only, would be a second Tab stop; "Firefox may make a scrolling box a Tab stop of its own" (not proven).
- Go-ahead on the work plan taken as [proposal] (unattended run, 2026-12-29).
- Stage 1 built. In the browser, before: a card let go over the rail went to the first column or, on the red X, to Trash; now it goes back at five heights with nothing sent, and all ten entries dim.
- Review (stage 1): nothing to fix now. Notes, all low: a test that no longer reached the built-in guard, the rail's name that no test held, a sentence of SPEC → fixed; left, older: past the right, top or bottom edge of the window the nearest cell still takes a card.
- mi-3 is built: a segment counts only where it shows (`dnd-sight.ts`). mi-40 of Phase 60 is built: a built-in entry's menu closes when the page changes.
- Stage 2 built. Each guard taken away once; one that no test held was simplified away, another got its test.
- mi-4 [Open] (medium, older than this task): closed with `Esc`, the account window and the backup window leave the focus on nothing, where 테마 gives it back to its entry; seen with and without this task's `tabIndex` — cause: both open without a trigger that Radix knows — fix: give the focus to the entry in `onCloseAutoFocus`; Task 325, which gives the backup window's focus to 계정 anyway.
