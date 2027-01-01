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

Unattended run (user, 2027-01-01): Task 327, then 335 (Phase 72, its own session and ledger). The work plan of 327 has the user's go-ahead; every later stop is taken as `run-task`'s `unattended.md` and the user's night order say; nothing is accepted, pushed or merged, and the database is not reset.

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 327 | [proposal] The look of the 11 scenes, built without the user's look | Home with projects made Favorites by their card's menu | — |
| 327 | [proposal] A Favorite in view has the lime disc of every entry; the board has a paler lime square with an ink edge | a press on a Favorite | `parts.css`, The Favorites |
| 327 | [proposal] The drawer stands on the Grid's first line, 14px from the rail (board: 8px), and its open button and the row in view are lime without an ink edge | six Favorites or more, "+1" | `favorites-drawer.tsx`; `parts.css` |
| 327 | [proposal] The drawer shows six and a half rows, then scrolls with 아래에 더 있어요; a long title takes more lines and is never cut | twelve Favorites at 1024×640 | `--drawer-max-height`; `parts.css` |
| 327 | [proposal] A press outside the drawer closes it and also does what it does there, as at the theme list; the `+` menu only closes | the drawer open, a press on a card | `favorites-drawer.tsx` |
| 327 | [proposal] 즐겨찾기에서 제거 has the star crossed out; the board draws only the star of 추가 | a Favorite's card, right-click | `ICONS` in `item-menu.tsx` |
| 327 | [proposal] Words: 즐겨찾기 {n}개 더 보기 / More favorites, {n}; Remove from favorites; Pin the projects you open often to your favorites | the drawer's button, a card's menu, a dotted slot, in English | `ko-copy.tsv`, `sidebar.ts`, `menu.ts` |

Away order (user, 2027-01-01, 90 minutes from 17:10; `/Users/jwk/Documents/docs/plans/2027-01-01-away-order.md`): Task 328 fixes the findings of its last review, passes the whole gate again and is then accepted without asking, unless a fix changes the accepted look or behavior, something is left for the user to decide, or a finding of medium or higher is left. Then Task 329 in its own session.

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 329 | [proposal] The pictures show five of the demo's projects moved to the first cells, since a crop does not reach where they stand; Korean titles in one, English ones in the other | 테마, in each language | `PREVIEW_PROJECTS` in `run.mjs`, then `previews` |
| 329 | [proposal] The rail says Appearance in English, where the accepted rail said Theme (the decision of 2026-12-14) | the rail in English | 사이드바-28, `sidebar.ts` |
| 329 | [proposal] An arrow moves the focus and chooses nothing; `↑` `↓` go by a row | 테마 by key, with five themes in the catalog | `Previews` in `theme-window.tsx` |
| 329 | [proposal] The crops: 356, 330 and 280px wide by the window's width, 250 and 178px high by its height | 테마 at 1280×720 and 1024×640 | `--theme-preview-*` in `globals.css` |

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
- Open: none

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
- mi-2 [Closed, user, 2027-01-01; built in Task 327] (low): a balloon of an entry with the keyboard's focus stays when the wheel scrolls the rail — cause: `sidebar-entry.tsx` keeps it on any scroll — fix: only on the scroll that the focus caused; Task 327, whose Favorites make the rail long enough to show it.
- mi-3 [Closed, user, 2026-12-29; built in Task 332] (low, older, wider since this task): beside a path longer than the window, a segment that its end hides still takes a dropped card, about 100px at 1024 (28 before); the move is asked about first — fix: no segment where the pointer is outside the path's visible box; Task 332, which changes where a drop is found.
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
- Status: Accepted
- Next: Task 325
- Open: none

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
- mi-4 [Closed, user, 2026-12-31; built in Task 325] (medium, older than this task): closed with `Esc`, the account window and the backup window leave the focus on nothing, where 테마 gives it back to its entry; seen with and without this task's `tabIndex` — cause: both open without a trigger that Radix knows — fix: give the focus to the entry in `onCloseAutoFocus`; Task 325, which gives the backup window's focus to 계정 anyway.
- Review (Finish): 1 to fix now, medium (the rail took the focus from `Go to Home` as a project went away under a focused `+`) → fixed; the three cases seen right in the browser. Its own review: nothing to fix now.
- mi-5 [Closed, user, 2027-01-01; built in Task 327] (medium for Task 327, low today): an entry that goes while the browser's window is in the background passes on the stop but not the focus — cause: the window's own blur makes `use-rail-focus.ts` forget that the entry has the focus — fix: ignore a blur while `document.activeElement` is still that entry and it is not disabled, with a test; Task 327, whose Favorites can go in another tab.
- Check for a later browser test: with the focus on `+`, trash the project in another tab; `Go to Home` has the focus. jsdom passes it on the old code when `+` is only disabled.

- Decision: the three checks of the checkpoint are right; the disc of the page in view comes with motion when an entry is clicked (user, 2026-12-29). First built as a disc that grew out of the icon, which broke off from the pointer's circle; then, as the user asked, on the pattern of Home's landing: the full circle turns lime and a ring spreads, on every page alike. Then (user, 2026-12-29): the ring on 테마, 백업 and 계정 as they open, and on 홈 when a tab opens there. Before, only the pages of the Grid's layout faded, since the others draw the rail anew (`use-arrival.ts`, `sidebar-arrive`).

- Decision: an entry whose list or window is open is lime without an edge, as the page in view, for `+`, 테마, 백업 and 계정; and the motion is A of three shown: the colour and the ring go together and end together in 0.5s (user, 2026-12-29). SPEC and DESIGN_TOKENS follow.

- Review (the motion and the open look): nothing to fix now. Notes: the arrival on 홈 waited for the path's landing (low), no test held the look to its hook (low) → fixed; left, low: "a reload on Home plays the motion again"; behind the veil of 백업 and 계정 it shows only faintly.
- mi-6 [Closed, user, 2027-01-01; built in Task 327] (medium for Task 327, low today): the mark of an arrival stays on for the whole visit, so a current entry that is drawn anew or moved in the document plays the motion again: the drawer's row each time it opens, the project in view as it becomes a Favorite, a Favorite moved — fix: end it after its `animationend`, and count no key that appears late on a settled page; Task 327.
- Decision: Task 332 accepted, the proposals of the unattended run with it; mi-3 and Phase 60 mi-40 are closed; mi-4 goes to Task 325, mi-5 and mi-6 to Task 327 (user, 2026-12-29).

### Checkpoint
- Changed: `use-rail-focus.ts`, `dnd-sight.ts`, `use-arrival.ts` (new); the look of an open entry and the motion of the disc; the rail, its entries and their menu; `grid-dnd.ts`, `drop-answer.ts`, `drag-announcements.ts`, `use-dnd.ts`, `grid-runtime.tsx`; the jiggle and Grid-40 are gone; SPEC and DESIGN_TOKENS.
- Verified: the gate without `test:db` and `check:edge`; each guard taken away once; in the browser the Tab order with the path shown, hidden and the stop below 홈, drags over the rail by mouse and touch with the requests read, by key, on the Calendar, 1024×400 and 1024×500, forced colours; Back, a held `Enter` and the menus on the production build.
- Please check: 캠핑 dragged over the rail and let go there; `Tab`, then `↓` to 계정; 아이디어's menu left open over Back.
- Decided without asking: the list in the header; every entry dims, 홈, `+`, 백업 and 계정 too, as SPEC says — undo: `isDragging` in `sidebar-entry.tsx`; a card let go left of the window goes back too — undo: `isOverRail()`.
- Unresolved: mi-4, mi-5, mi-6; low: "a built-in entry's menu stays open when only `?bit=` changes"; "the theme list stays between Grids and between the Calendar views, and the account window stays between Grids" (Tasks 329, 325); "the toolbar has no accessible name, and the path's buttons lie inside it"; "the rail can be left with no Tab stop when its own `.focus()` does nothing"; "'Focused' stays in the memory when an entry is drawn anew under the same key", no path found for either; past the other edges of the window the nearest cell still takes a card.
- Not checked: "A toast labelled 열기 itself, a menu opened by key under a toast, and a page change by a link under an open menu"; "Drags of items already placed on a Calendar day, and Calendar drags by touch"; "English, reduced motion, the time picker beside the path, real touch hardware, Safari and Firefox"; mi-3 with real long titles (the path was cut by CSS).
- Lesson: a part that passes the focus on by what it remembers takes it from whoever got it meanwhile → ask `document.activeElement` at that moment. A test for it passed on the old code, since jsdom sends a blur that the browser does not → run a new test once without its fix.
- Review: 1 no stop left when `+` is disabled (medium, plan) → fixed. 2 a card let go left of the window (medium, plan) → fixed. 3 the focus taken from `Go to Home` (medium, fix now) → fixed. 4 the window in the background (medium for 327, note) → mi-5.

## Task 325 — The marks of the rail, and backup from the account window

### Current state
- Status: Accepted
- Next: Task 326
- Open: none (mi-7 and mi-8 deferred)

### Log
- Work plan:
  - **Stage 1, 아이디어 and 캘린더** (`User looks at or decides: the badge and the mark at three sizes; the words of 사이드바-35 to 37`).
    - `src/components/ui/count.tsx` and `signal.tsx` (`data-part`), look in `parts.css`, tokens in `globals.css`, measured on the board. Their size follows the button's step, by width and height; they are placed from the button, no more from the icon. The badge's spring goes; a real edge holds each mark in forced-colours mode.
    - `sidebar-entry.tsx`: `markedName`, the name for assistive technology while a mark shows; the balloon keeps the plain one. The spoken number is the real one, beyond 99 too.
    - `src/lib/forced-rail-marks.ts`, a seam like `forced-backup.ts`, with buttons in the State switch: the number of ideas and the level.
    - Badge specimens; `grid.json`: 9 scenes.
  - **Stage 2, 계정 and backup** (`User looks at or decides: the marks of 계정; the row Backup, with the fixture's signed-in account; the words of 사이드바-4, 5 and 38`).
    - `account-button.tsx` owns both windows. The backup's mark at the bottom right; its words, then the connection's sentence, are in the name, and the description goes. The connection badge takes the board's place, amber and red.
    - `account-modal.tsx`: for an account a row `Backup` above `Delete account` and `Sign out`. It closes this window and opens the other in one step, so `isElsewhere()` always sees a layer. 계정 stays lime through both.
    - mi-4: both give the focus to 계정, scrolled into view, only when nothing else has it. A held key runs nothing twice in either (`dropKeyRepeats`).
    - Both close when the page changes, and start again at their first step. While a deletion is pending or a restore runs, the window takes the new page as its own; a rail drawn anew during this tab's restore, or with its reason waiting, starts with the backup window open.
    - Goes: `backup-button.tsx` and its test, whose guards move to `account-button.test.tsx`; the arrow's motion; the guest's variant of the dialog with its copy and tests; the key `backup`; `CONNECTION_SENTENCE`.
    - The catalog draws one rail alone by address, at the window's height, with its own `ready`; `grid.json`: 7 scenes, `acct-guest` on Home.
    - SPEC (Sidebar, Account icon, Account backup, Connection states, State switch, copy, file table), DESIGN_TOKENS (tokens, slots, SA-2, SA-6, BK-1 to BK-3, BK-5, Inbox Badge, urgency), `ko-copy.tsv`.
  - **Verification:** tests first for the plan's list, a window closed by the page and opened again, a restore and a deletion that fail after the page changed, a typed time beside the path. Each guard taken away once. The gate without `test:db` and `check:edge`. The 16 comparisons before each look. In the browser, with the hold file: the plan's list, a held `Enter` on 계정, the row and `Close`, the focus at each step of the change of windows, 1920×700, 1024×400.
  - **Not in it:** a mark on the row Backup; a deletion that fails after a change between Grid, Calendar and Trash, whose line is lost as today; the look of the windows (account phase); mi-5, mi-6.
  - Learnings: Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 5 to fix now, all medium (a window closed by the page opens again on its last question; the reason of a restore lost after a page change; a held `Enter` opens the window again and again; the connection's sentence outside the name; the account scenes paired with the guest's rail) → in the plan. Notes, all low → in the plan.
- Decision: go-ahead on the work plan (user, 2026-12-31).
- Side effect outside the task: Docker was off, so it was started; the local Supabase came up by itself, nothing was reset. Phase 71 is merged (PR #114), so no other phase uses it, and its migrations are in this database.
- Stage 1 built. The 9 comparisons show no visible difference but the board's own data; a deadline that comes near and passes while the page is open changes the mark by itself.
- Review (stage 1): 1 to fix now, medium (today's connection badge was cut off by a narrow rail, since marks are placed from the button now) → fixed. Notes, all low: no test of the State switch's buttons, two scenes that could not fail → fixed; "99+" covers the top of the 아이디어 icon on small rails, as the board draws it at 1920 → the user's look; no automated check of the size steps → measured at six windows.

- The user's look at stage 1 (2026-12-31): the look is good; two points under discussion, nothing decided: (1) the colours from 8 and 15 make a written idea feel like an alarm; (2) the icon of 아이디어 is too like that of 아카이브. Options shown at http://127.0.0.1:8325/opt/; recommended: one quiet grey badge at every number, and a light bulb. Either changes DESIGN_TOKENS, SPEC (The marks) and the board's look.
- Decision: the look and the words of stage 1 accepted, with one quiet grey badge at every number and a light bulb for 아이디어, on the rail alone (user, 2026-12-31). Reflected in the plan, SPEC, DESIGN_TOKENS and the real-use DECISION, in the commit of stage 1.
- mi-7 [Deferred, user, 2026-12-31: the 아이디어 phase] (low): the Ideas page still draws the tray in four places, beside a light bulb on the rail — fix: with the redraw of that page; the 아이디어 phase (map 10).
- Stage 2 built. The 7 comparisons show no difference but the balloon's width, which is the tooltip part's (one line where the board breaks it). mi-4 is built.
- Review (stage 2): 1 to fix now, medium (the reason of a restore, already read, opened the window again on every rail drawn anew) → fixed, with a test. Notes: no test of a scheduled run that ends in the open window, old words in comments and SPEC (low) → fixed; the lost failure of a deletion → mi-8; left, low, probably older: "After a restore that fails quickly, the focus is on nothing in the reopened backup window" (answers within 0.2s).
- mi-8 [Deferred, user, 2026-12-31: the account phase] (low to medium, older): a deletion of the account that fails after a change between the Grid, the Calendar and Trash is told to nobody, and the new rail offers `Delete account` while the first request still runs — cause: the request lives in the account window, which goes with its rail — fix: keep it outside the window and tell its failure by a toast when the window has gone; proposed for the account phase (map 11).
- Review (Finish): nothing to fix now. Notes, all low: a test for the clearing of a told reason, one for the count's one look and the bulb, the marked names in SPEC, a word in SCHEMA → fixed; the rest in the Checkpoint.
- The user's look at stage 2 (2026-12-31): good but for two points, nothing decided. (1) A dot does not tell that it is the backup, and connection, sign-in and backup stand apart; one combined sign is wanted, as Apple's status icon of the iPhone Duo. (2) The account's window lists its parts without an order.
- Question: which sign, and how much of the window now? Recommended: 가, a ring around the person (dashed for a guest) with one badge whose drawing names the matter, the more urgent one alone when two meet (offline, failed backup, unstable, old backup), and a balloon that lists all in words; trade-off: the second matter shows in the balloon alone. And A, today's window put in order (name and × on top, Backup as a row with its state, Delete account and Sign out below), its content to go into the board's new window in the account phase.
- Decision: the account's sign is 가 (the ring, dashed for a guest, with one badge whose drawing names the matter, and the balloon in words), for three matters alone: offline, a failed backup, no backup check in 7 days; an unstable connection shows nothing, since the amber would be seen too often. The account's window is A, today's put in order (user, 2026-12-31).
- Decision: when two meet, offline shows and the backup waits; unstable is silent for screen readers too; the options are shown in the whole rail as well (user, 2026-12-31).
- Built: the ring and the one badge, the balloon in lines, the window in order; the guest's window takes the `×` too, as its frame is the same. `getAccountDetail()` gives the email and the provider.
- Decision: the look of the account's sign, its balloon and its window accepted; to be committed once the review is done (user, 2026-12-31).
- Review (the account's sign and window): 1 to fix now, high (the Calendar's mark had lost its colours and its pill, cut out by mistake with the old rules of the connection) → fixed, with a test that names each mark's ground. Notes: a long name under the `×`, the lamp between two lines, four cases without a test, the scene for two matters, the words on an unstable connection (low) → fixed; left: "while such reads keep failing, the page can show old data with no sign at all" (medium by the reviewer, rare, read in the code, follows from the decision on unstable); "the balloon has no edge in forced-colours mode" (low, older).
- Decision: Task 325 accepted; mi-4 closed, mi-7 deferred to the 아이디어 phase and mi-8 to the account phase (user, 2026-12-31).

### Checkpoint
- Changed: `count.tsx`, `signal.tsx`, `forced-rail-marks.ts` (new); the rail and its entries; `account-button.tsx` with both windows, `account-modal.tsx`, `backup-dialog.tsx`; `useClosesWithPage()`; `backup-button.tsx`, its motion and the guest's dialog are gone; the State switch, `/dev/parts/sidebar?rail=`, 16 scenes; copy, SPEC, SCHEMA, DESIGN_TOKENS, the plan and the real-use DECISION.
- Verified: the gate without `test:db` and `check:edge`; each guard taken away once; the 16 comparisons; in the browser the marks at six windows, forced colours, a deadline that comes and passes, held `Enter`, the focus at each step at 1920×960, 1920×700, 1024×640 and 1024×400, Back during and after a restore with faked answers on the production build.
- Please check: seen and accepted by the user (2026-12-31): the account's sign in the whole rail, its balloon, its window.
- Decided without asking: both windows close when the page changes — undo: `useClosesWithPage`; the sentence of offline is in the name — undo: `markedName` in `account-button.tsx`; the guest's window has the `×` too — undo: the last part of `account-modal.tsx`; the return from offline is told, unstable is not.
- Unresolved: mi-7, mi-8 (deferred); an old page without a sign while the snapshot cannot be read (above); low: "a reason can vanish almost unseen" (an answer 10 to 60ms before a page change); "the reopened backup window can have the focus on nothing" (older); "'99+' hides the upper right of the light bulb"; "the balloon has no edge in forced-colours mode" (older); `derived.running` has no reader left but tests.
- Not checked: "A real restore or a real backup function answer: all of mine were faked"; "A drag with all marks showing, touch, reduced motion, Safari and Firefox"; "a screen reader".
- Lesson: a block cut out of a stylesheet between two markers took three rules of another part with it, and the pictures looked only at the changed part → read the diff's removed lines, and look at the neighbours once more. A filtered test run showed every test green while the run had failed on a rejection outside a test → print the exit code beside the count. A mark placed from another box moves every mark that shares the place → look at the neighbours' marks too.
- Review: 1 the connection badge cut off (medium, stage 1) → fixed. 2 a read reason comes back on every new rail (medium, stage 2) → fixed. 3 a failed deletion told to nobody (low to medium, older) → mi-8.

## Task 326 — The `+` menu, the same on every page and never disabled

### Current state
- Status: Accepted
- Next: Task 327
- Open: none

### Log
- Work plan:
  - **Stage 1, the menu** (`User looks at or decides: the menu open, on a full Grid, at the deepest level, at an unavailable address; the English of 사이드바-8 and 9, which the table lacks: "Jot down, place it later", "Place it now", the user's words of 11-14`).
    - `entry-surface.tsx` becomes the menu part (`DropdownMenu`), mounted once in `quick-capture-overlays.tsx`, open while the store says `entry`. It hangs from an unseen box over the `+`, named 추가, measured as it opens and as the window changes its size.
    - `menu-part.tsx`: a group named by its words, `data-part="head"`; look in `parts.css`, measured on the board; a specimen.
    - Dimmed rows: `useLauncherPage()` and `launcherText().reason`. The menu is drawn once the page is read; the hook no longer waits for Home's cells when a project is gone, or an open menu would vanish.
    - The launcher's request for the create window moves to `launcher-results.ts`, for both. A row runs once the menu has closed and the `+` has the focus, as in a card's menu.
    - `sidebar-rail.tsx`: one `+`, opening and closing by the store, which remembers whether a key did it: then the first row has the focus.
    - It closes in the same drawing in which the page or `?bit=` changes, with the account's frame, and before a toast's 열기 (`use-open-item.ts`). The `+` gets the focus back unless something else has it or a Grid or task window on its way wants it. A press elsewhere only closes it, as in every menu of the app.
    - An idea removed elsewhere: its panel waits under the menu, as under the idea window (`isCovered`).
    - `launcher-open.ts`: the surface's branch goes; the menu is one of the small layers.
    - Goes: `calendar-add-button.tsx`, the `+` props of the rail and its catalog, `isDim`, the surface and its effect in `grid-runtime.tsx`, `GRID_UNAVAILABLE.addRestricted`.
    - `grid.json`: the 4 scenes. A guest's limit leaves 22 tasks, so the tool fills the Grid a scene names in the answer of `get_snapshot`; nothing is written.
  - **Stage 2, the rest** (`User looks at or decides: none`): the 15 scenes and the part `create-title-field` that press the `+`, by a row's position; SPEC (Quick Capture, Launcher, create window, Unavailable Grid, routes, files, the disabled `+`), DESIGN_TOKENS, the recipe as history, the maps' README, `ko-copy.tsv`.
  - **Verification:** tests first for the plan's list: every row of SPEC's table on every page beside the launcher's answer; a Grid that fills up, is trashed, comes back, is deleted for good under the open menu; the focus in each way out; `Cmd+K`; a typed time beside the path. The create tests of `grid-runtime`, the rail and the Calendar go through the real menu, not the store. Each guard taken away once. The gate without `test:db` and `check:edge`. In the browser, with the hold file: the plan's list (a Grid that fills up: the Full folder of `inbox-triage.js`); a double click on each row, and on the `+`, which opens and closes; held `Enter`; an idea removed elsewhere; a toast over it, with 되돌리기 and 열기; 1024×400; the size changed while open; Back on the production build.
  - **To correct in the plan** (Verification of Task 326): the focus "kept by a press elsewhere" becomes "given back too after a press elsewhere, which only closes the menu".
  - Learnings: React Patterns, Radix UI, Visual Verification, Accessibility, Testing.
- Review (work plan): 2 to fix now (high: a guest's limit cannot fill a Grid for the comparisons; medium: "kept by a press elsewhere" does not fit a modal menu) → in the plan, the second for the user's word. Notes → in the plan, but for this, low: if a read of the page fails, the store says "open" with nothing drawn until the `+` is pressed again.
- Decision: go-ahead on the work plan, with a press elsewhere that only closes the menu (user, 2026-12-31). The plan's line is corrected.
- Stage 1 built. The 4 comparisons show no difference but the tokens of the app's menu (its grey, the reason's 12px, the icon's gap by margin). Taken along: 열기 on a toast left the focus on the `+`, since the rail stays from one Grid to the next (older; `use-open-item.ts`).
- Review (stage 1): 1 to fix now, medium, rare (the deepest-level notice could open over the create window in the moment between the menu and its window) → fixed in `deepest-notice.tsx`, with a test. Notes: the focus after 열기 (low to medium, older) → fixed; "a failed page read leaves the `+` pressed with no menu" (low) → left; old words → stage 2.
- The user's look at stage 1 (2026-12-31): two points. (1) The menu's upper left corner does not meet the line beside it: it lies 3px over the rail's line. (2) Its icons are not the ones used on the board, and should be one set.
- Question: where the menu stands, and which icons. Options at http://127.0.0.1:8326/. Recommended: 가, its left edge on the rail's line, the same on every page and size, for the menus of the built-in entries too; it changes SPEC's 8px from the button. And A, the light bulb for 아이디어 wherever an idea is made (this menu, the launcher, the idea window); 프로젝트 and 할 일 keep the square and circle with a plus, which the empty cell's menu, the launcher and the create window share.
- The user asked to see 다 (the menu starts on the first line of the Grid, 14px from the rail, on every page) and B (light bulb, the 2×2 of a project, the circle of a task), since 가 looked cramped (2026-12-31). Built in the app, the menus of the built-in entries by key and the launcher, the empty cell's menu, the create window and the idea window with them (`rail-edge.ts`, `kind-icons.ts`).
- Question: 상태-40, "이 프로젝트는 열 수 없어요", stands under the rows 프로젝트 and 할 일 and reads as if it were about the row; it means the project at this address. Recommended: "여기에는 만들 수 없어요" / "Can't add here", in the launcher too.
- Decision: stage 1 accepted, with 다, B and the English words of the two groups; at an unavailable address the rows are only dimmed, without words, since the screen says "Couldn't open this Grid." (user, 2026-12-31). The launcher and the create window keep 상태-40. The documents went along in stage 1's commit.
- Stage 2 done: the 15 scenes and the part that go through the `+`, 0 failed steps; Back and Forward with the menu open on the production build.
- Review (Finish): nothing to fix now. Notes, all low: a test for the menu's place, one source of the icons, five sentences of SPEC and the plan → fixed; the rest in the Checkpoint.
- Decision: Task 326 accepted, the unavailable address seen in the prepared window (user, 2026-12-31).

### Checkpoint
- Changed: the `+` menu in `entry-surface.tsx`, one `+` in the rail, a group's words in the menu part; `rail-edge.ts` and `kind-icons.ts` (new) with the icons of the launcher, the empty cell's menu, the create window and the idea window; `deepest-notice.tsx`, `use-open-item.ts`; the Calendar's own `+` and the disabled `+` are gone; the comparison tool can show a full Grid; SPEC, DESIGN_TOKENS, the plan and the real-use DECISION.
- Verified: the gate without `test:db` and `check:edge`; each guard of the menu taken away once; the 4 comparisons and every scene through the `+`; in the browser nine pages at three windows, each kind made from each page to its toast, a second press, double click, held keys, touch, `Cmd+K`, a Grid filled and trashed in another tab, an idea removed elsewhere, forced colours, reduced motion, both languages.
- Please check: seen and accepted by the user (2026-12-31) but for the unavailable address, whose two rows are now dimmed without words.
- Decided without asking: the menus of the built-in entries by key start on the same line — undo: `sidebar-page-entry.tsx`; ideas in the launcher's results have the light bulb too — undo: `ITEM_ICONS` in `launcher-row.tsx`; 상태-40 stays in the launcher and the create window; 열기 on a toast gives the focus to the Grid — undo: the blur in `use-open-item.ts`.
- Unresolved, all low: "`Cmd+K` over the `+` menu can lose the launcher to the deepest-level notice", very rare; "a failed page read leaves the `+` pressed with no menu", where `Esc` does not clear it and the Grid's keys do nothing until the `+` is pressed again; a toast can cover the menu's first words beside a shown path; "the theme popover starts on the rail's own edge" (Task 329 replaces it).
- Not checked: "I did not press the sign-out button in the app"; Safari and Firefox, a real touch screen, a screen reader.
- Lesson: a layer that closes first and opens its window a moment later leaves a gap in which whatever waits for "nothing is open" comes → look for such waiters when a surface becomes a menu. In jsdom a guard of one test (a swallowed second press) can eat the first press of the next → press at another place.
- Review: 1 a guest cannot fill a Grid for the comparisons (high, plan) → fixed. 2 "kept by a press elsewhere" (medium, plan) → the plan's line changed by the user. 3 the notice over the create window (medium, fix now) → fixed. 4 the focus stays on the `+` after 열기 (low to medium, older) → fixed. 5 `Cmd+K` and the notice (low, note) → open.

## Task 327 — The Favorites on the rail: slots, drawer, the row in a card's menu

### Current state
- Status: Accepted
- Next: Task 333
- Open: none (mi-9 closed, mi-10 deferred at the close)

### Log
- Work plan:
  - **Stage 1, what lies under it** (`User looks at or decides: none`).
    - `use-rail-focus.ts`: a stop has an id of its own (`data-rail-stop`; a slot's is its place), since entries share the keys `favorite` and `slot`. When a stop of the Favorites goes, what now stands at its place has the focus, else the last one there; today it can jump to 휴지통. mi-5: a blur counts only when the entry is no longer `document.activeElement` or is disabled; passing the focus on also sets the memory.
    - `use-arrival.ts`, mi-6: the mark ends with its `animationend`; a late entry counts only if the drawing before was still unread.
    - `sidebar-entry.tsx`: takes a drawing for an icon; mi-2: only the scroll in the frame after the focus keeps the balloon.
    - `afterSmallLayersClose()`: asks again when a balloon took the `Esc` (older; `Cmd+K` then did nothing).
    - `use-favorites.ts`: also the account's Nodes, from which the Favorites above the page are found as it is drawn; `add`, `move`, `remove` as plain functions, so that a card reads nothing.
    - `item-menu.ts`, `item-menu.tsx`, `menu.ts`: the row after Edit, with the board's star. The map's `keyMap` for the missing row goes with it.
  - **Stage 2, the Favorites** (`User looks at or decides: the 11 scenes; the drawer's place and height; a card's menu; the words below`).
    - `src/components/layout/favorites/`: the part, a Favorite, the drawer, the window's height. Until they are read only the short line shows; if they blink on a rail drawn anew, the account's last ones are kept.
    - `aria-current` for the page, `data-inside` for a Favorite above it. A closed drawer marks nothing, and `Tab` then enters at 홈.
    - The drawer is a named popover, not a menu, since Task 333 opens a menu over it and 328 drags its rows. It starts on the Grid's first line, as the rail's menus since Task 326 (board: 8px). At most six and a half rows, then it scrolls with its cue.
    - Its rows are one Tab stop by the rail's hook, from the current row, else the first; held keys press once; no browser menu. A row gives the focus to the button, closes the drawer, then goes to its Grid.
    - Closed, also by a press outside, the button has the focus, or with the last row gone the last Favorite, unless something else has it or a Grid or task window wants it.
    - Copy: 사이드바-14 "Remove from favorites"; 안내-104 "Pin the projects you open often to your favorites"; 사이드바-34 즐겨찾기 {n}개 더 보기, "More favorites, {n}".
    - `grid.json`: 11 scenes, two at two more sizes, with an entry for Favorites; a scene names its Favorites, set through `set_favorite()` as the guest.
  - **Stage 3, the rest** (`User looks at or decides: none`): SPEC, DESIGN_TOKENS, the setting "Favorites overflow", the maps' README, `ko-copy.tsv`; every scene with the rail or a card's menu.
  - **Verification:** tests first, by the plan's list, with the fifth of 5, 6 and 7 Favorites going, a height that changes with the drawer open, `Cmd+K` with a balloon open, page and entry read together. Each guard taken away once. The gate without `test:db` and `check:edge`. In the browser, with the hold file: the plan's list, the leave question from a drawer row, the wheel at 1024×500, the stored order, Back on the production build.
  - **Not in it:** the press of a slot and a Favorite's menu (333); dragging (328), so the Favorites dim with the rail until then.
  - Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 5 to fix now, all medium (the focus jumps to 휴지통; a press outside the drawer leaves it on nothing; `Cmd+K` under a balloon; no height and cue for the drawer; mi-6 worded so that the motion could go) → in the plan. Notes, low → in the plan.
- Decision: go-ahead on the work plan (user, 2027-01-01).
- Stage 1 built; each guard taken away once, one that no test held was simplified away.
- mi-9 [Closed, user, 2027-01-01: a game ran on the machine during that run, and none has since; no entry in the gate watch] (low): 19 cases of `entry-surface.test.tsx` passed their time limit in one whole run while a browser and a second server were at work; the file passes alone. Compared by name at the next gate.
- Review (stage 1): 1 to fix now, medium (the comparison scene `menu-node-danger` pointed at 아카이브 since the new row) → fixed. Notes, all low: the arrival's rule could loop on an account read again, a Favorite left out of a menu gave no type error, no specimen of 제거 → fixed.
- Stage 2 built. Found in its tests: the drawer's button was drawn twice as it came and lost the focus → no Radix trigger. The Favorites blinked for a frame on a rail drawn anew → the next rail starts with what the last one read. The 15 comparisons show no difference but the ones in the maps' README.
- Review (stage 2): 2 to fix now, medium (on the Ideas page an editor that saved late took the focus and shut the drawer; 열기 on a toast left the focus on "+2") → fixed at one place, `launcher-open.ts`. Notes: another account's Favorites could show for a moment (low), a drawer that fades out took a key (low), a typed time saved without its question (low, as a menu does; now a sentence in SPEC) → fixed.
- mi-10 [Deferred, user, 2027-01-01: the checks before the link, PROMOTION_MAP §3.15] (low, probably older, seen once by the reviewer): a task opened by 열기 with the focus on the page itself leaves the focus on nothing as its window closes; cause not traced.
- Stage 3 done: 37 older scenes of the rail and of a project's card menu, 0 failed steps; Back and Forward with the drawer open on the production build.
- Review (Finish): 1 to fix now, medium (the open drawer's button kept its ink edge, against the decision of 2026-12-29) → fixed, with a test of the stylesheet; styling alone, so no further review. Notes: two rows of SPEC, the checks named here → fixed; the rest in the Checkpoint.
- The user's look (2027-01-01): all good but one. A project added by its menu takes the lowest of the five places; the user thinks it should be the top one.
- Question: what that means. Recommended: by the menu a project always comes first, the others move down one, and with five shown the lowest goes to the front of the drawer; a dotted slot (Task 333) still fills its own place and a drag (Task 328) goes where it is let go. Reason: today a second add sends the one just added into the drawer. Trade-off: each add moves every Favorite down one. Not recommended: the new one takes the top place and the old top one goes to the drawer, where a second add does the same again. It changes SPEC Favorites and the real-use DECISION of 2026-12-26.
- Decision: by the menu a project comes first and the others move down one, with room left too; with all places taken the lowest shown goes to the front of the drawer. A dotted slot fills its own place, a drag goes where it is let go (user, 2027-01-01). Reflected in 36af6231 and 9c8da566.
- Review (the add that comes first): nothing to fix now. Notes, all low: Task 333 has to ask for the last place itself (in its plan entry now), a word in DECISION, a leftover in a test → fixed; one older case in the Checkpoint.
- Decision: Task 327 accepted, with the seven proposals of the unattended run; mi-2, mi-5 and mi-6 are closed, mi-9 and mi-10 stay open (user, 2027-01-01).

### Checkpoint
- Changed: `src/components/layout/favorites/` and `last-favorites.ts` (new); the rail, its entries, its focus and the motion of its disc; the row in a project's menu; `launcher-open.ts` and `menu-part.tsx` (layers that close first); `user-change.ts`; the comparison tool sets a scene's Favorites; the catalog's rails with 0 to 12; SPEC, DESIGN_TOKENS, the copy table.
- Verified: the gate without `test:db` and `check:edge` (the tests in three parts); each guard taken away once; the 15 comparisons and 37 older scenes, 0 failed steps. In the browser: the acceptance lines, the order against the stored rows, a refusal, an unknown outcome kept and not kept, offline, the drawer by pointer, key and touch, `Esc`, a press outside, `Cmd+K` under a balloon, 보기 on a toast, twelve Favorites at 1024×640 and 1024×500, the wheel, a removal in another tab, the leave question, a late save on the Ideas page, forced colours, reduced motion, Back and Forward on the production build, seven adds in a row by the menu. After the change of the add the whole gate ran again.
- Please check: the seven choices in the header's table; 즐겨찾기에 추가 in a card's menu; the lighter mark in a project inside a Favorite; the drawer. A slot's press and a Favorite's own menu come with Task 333, dragging with Task 328, so the Favorites dim while a card is dragged.
- Decided without asking: the list in the header; 즐겨찾기에서 제거 on the last one shown brings the drawer's first in its place, with the focus — undo: `placesOf` in `use-rail-focus.ts`; the next rail starts with the Favorites that the last one read — undo: `last-favorites.ts`.
- Unresolved: mi-9, mi-10; low: "an added project can vanish from the rail without a word" until the next read, when another device has just added the same one and this window has not read it (very unlikely, older, Task 323); "A drawer closed and reopened by mouse while it still fades has the focus on its button, not on a row", and by key `Enter` within about 150 ms of `Esc` does nothing; "The drawer stays open when only `?bit=` changes", as a built-in entry's menu; "A mouse press on a project's card with the drawer open leaves the focus on '+2' in the new Grid"; "In forced-colours mode, the current row's 2px border moves its content by about 2px".
- Not checked: "English on screen (the tests cover the words), a real screen reader, and Safari or Firefox"; "A real change of account in the browser"; "A Favorite moved, archived or deleted for good in another tab"; "mi-5 with a real window in the background".
- Lesson: a comparison with the board passes a look that the user has decided against → give each kept difference a test of its own. A popover is a layer that code asking for "the launcher or a window" does not know → open it, then let a save and a toast on the page answer late. Radix draws a trigger anew when the popover has an anchor of its own.
- Review: 1 the focus jumps to 휴지통 (medium, plan) → fixed. 2 `Cmd+K` under a balloon (medium, plan, older) → fixed. 3 a late save shuts the drawer (medium, fix now) → fixed. 4 the focus after 열기 (medium, fix now) → fixed. 5 the edge of the open button (medium, fix now) → fixed. 6 another account's Favorites for a moment (low, note) → fixed.

## Task 333 — The chooser, and a Favorite's own menu

### Current state
- Status: Accepted
- Next: Task 328
- Open: none

### Log
- Work plan:
  - **Stage 1, what lies under it** (`User looks at or decides: none`).
    - `parent-list.ts`, `use-parent-list.ts`: a list for the Favorites. It leaves them out, calls nothing full, gives `›` only to a project that directly holds one that can be chosen, and tells "no project" from "none left".
    - `rail-menu.tsx` (new): the menu of a rail entry, taken out of `sidebar-page-entry.tsx`, for a built-in entry, a Favorite and a drawer row. Every row runs once the menu has closed and the entry has the focus back. If the entry went meanwhile, what stands at its place has the focus, in the drawer's own list for a row. Held, `Esc` closes only the menu.
    - `dialog-layer.ts`: `isDialogLayerOpen()` can leave out the layer that the asker lies in, so that a menu key works on a drawer row.
    - `item-menu.tsx`: what a row writes becomes one function for the card and the rail; the `⌫` can be left out.
    - `use-send-project.ts` (new, `hooks/`): Archive and Move to Trash of a project, for the path's later menu too. When the page in view is the project or lies under it, all at the press: the drawer closes, the entry gives the focus up, the address is replaced, the write goes. `grid-runtime.tsx` holds the unavailable screen back for the page being left. The Grid above takes the focus (`enterGrid()`, now to Home too). Offline only the toast. A second press sends nothing.
    - `quick-capture-store.ts`, `create-dialogs.tsx`: `openEditWindow()` takes an opener, for the rail the stop's id. It has the focus back before card and cell, also after a change of the page, but after an open task window; gone, the rail's stop of now has it.
  - **Stage 2, the chooser and the menus** (`User looks at or decides: the chooser beside a slot; the menu of a Favorite and of a row; the words of 사이드바-33 and the English ones`).
    - `favorites/slot-chooser.tsx`: one popover for both slots, by the proposal (title, field, list, no strip of keys), from the field and list of `parent-field.tsx`. When another tab fills its slot it hangs from the next one; with none left it closes, and the rail's stop has the focus. A choice gives the focus to the slot, closes, then adds at the last place shown, so the focus ends on what stands there. `Esc` in an open syllable ends only that.
    - The layers of `launcher-open.ts` know the chooser as they know the drawer.
    - A drawer row: 열기 as a click; 수정 closes the drawer, and its button has the focus afterwards; the other rows leave it open while the page stays.
    - Copy: 사이드바-32 "Project to add to favorites"; 사이드바-33 모든 프로젝트가 즐겨찾기에 있어요, "All projects are in your favorites".
    - SPEC, DESIGN_TOKENS, `ko-copy.tsv`.
  - **Verification:** tests first, by the plan's list; each guard taken away once. The gate without `test:db` and `check:edge`. In the browser, with the hold file: the plan's list; a typed time beside the path with each layer; Back on the production build; the time between the press and the new page there; the launcher's and the Parent field's list before and after.
  - **Question, a step back:** replacing the address takes only the page in view out of the history. From 집안일 › 이사 › 짐 싸기, one step back after sending 이사 still shows 이사's unavailable screen, which SPEC excludes. Recommended: accept it and correct SPEC. Otherwise that screen leads on to the level above.
  - **Not in it:** dragging (328).
  - Learnings: React Patterns, Radix UI, Visual Verification, Accessibility, Testing.
- Review (work plan): 4 to fix now, all medium (the Grid above did not get the focus; the write waited for the new page; SPEC's promise on a step back changed without asking; no focus once the chooser's slot is gone) → in the plan, the third as its question. Notes, low → in the plan, but for one: an emptied folder in the chooser says 찾는 항목이 없어요 (very unlikely).
- Decision: go-ahead on the work plan; a step back may end on the unavailable screen of the project that was sent, when it was opened on the way, and SPEC says so (user, 2027-01-01).
- Stage 1 built. What a row of the card writes stayed in the card: the rail shares the rows (`menuRows`, `ItemMenuRows`) and sends by `use-send-project.ts`, so a common function had one caller for each of its rows.
- Review (stage 1): 1 to fix now, medium (in the chooser a project inside a Favorite named the wrong place) → fixed; it also showed in the browser. Notes, low → fixed, but for the one in the Checkpoint.
- Stage 2 built; its own review was made with the Finish review. Found on the way: a drawer row dropped the right-click that its menu hands it; the chooser's cue was in English.
- Review (Finish): 2 to fix now, medium (a press on the other dotted slot opened a chooser without the focus; the focus was lost when an edit window closed because its project went in another tab) → fixed. Notes, low → fixed or in the Checkpoint.
- Review (the fixes, first): 2 to fix now, medium (the first fix lost the focus to a quick ⌘K; the closing chooser jumped to the corner of the window) → fixed. Second: 1 to fix now, the same jump in the build it had read, already fixed by then; seen gone on a later build.
- The user's look (2027-01-01): a Favorite whose menu is open has to show which one it is; an add and a removal should have a motion. Dragging into the Favorites was asked after: Task 328.
- Question: how. Recommended for the menu: by right-click it opens beside the rail, as by key, since at the pointer it covers the icon, and the entry keeps the grey disc of the pointer while it is open, the built-in entries too; changes SPEC Opening for the rail; a drawer row stays as it is. Recommended for the motion, about 0.2s: an added Favorite grows into its place while the others slide to make room, a removed one shrinks away and the others close up, a refusal plays it back; no movement under reduced motion, none at the first drawing or a change of page. Trade-off: the motion is built before Task 328, which moves the same entries and has to reuse it.
- Decision: both as recommended (user, 2027-01-01).
- Review (the mark and the motion): nothing to fix now. Notes, all low: a removed Favorite in view lost its lime at once, a sentence of SPEC → fixed; the drop of Task 328 has to start from where it was let go → in its plan entry; the rest in the Checkpoint.
- Decision: Task 333 accepted, its words and what was decided without asking with it; the low items of the Checkpoint stay as they are (user, 2027-01-01).

### Checkpoint
- Changed: `use-favorite-motion.ts` (new), a menu of the rail beside its entry, which keeps a grey circle; `favorites/slot-chooser.tsx`, `favorite-menu.tsx`, `rail-menu.tsx`, `rail-stop.ts`, `use-send-project.ts`, `leaving-page-store.ts` (new); the Favorites and their drawer; `parent-list.ts`, `use-parent-list.ts`, `parent-field.tsx`; the edit window's way back; `grid-runtime.tsx`; `launcher-open.ts`; SPEC, DESIGN_TOKENS, the copy table.
- Verified: the gate without `test:db` and `check:edge`; each new guard of the Favorites taken away once. In the browser: the acceptance lines; the chooser by mouse, touch and key, an open syllable with `Esc`, 1920×960 to 1024×340, forced colours, English; the menus on the rail and in the drawer; sending from the project, from inside it and from other pages, with Undo, a refusal, an unknown outcome kept and not kept, offline; 수정 with an earlier deadline; a typed time beside the path; a project trashed in another tab under its edit window; on the production build Back with each layer open, and about 0.13s from the press to the level above.
- Please check: a dotted slot's chooser; the menu of 캠핑 and 이사; 휴지통으로 이동 from inside the project; the drawer's row menu; the words of 사이드바-33 and the English ones.
- Decided without asking: the chooser has no strip of keys, as the proposal — undo: `forFavorites` in `parent-field.tsx`; it goes at once, without a fade — undo: `slot-chooser.tsx`; a drawer row keeps its grey while its menu is open — undo: `data-hot` in `favorites-drawer.tsx`; 사이드바-33 and the two English rows [proposal] — undo: `sidebar.ts`, `ko-copy.tsv`.
- Unresolved, all low: "a project sent while its own page is still on its way" shows the unavailable screen; "a double click on 휴지통으로 이동 can act on what lies under the menu" (older, the cards' menu too); "A double click on a dotted slot opens and closes the chooser at once"; an emptied folder in the chooser says 찾는 항목이 없어요 (very unlikely); "a refusal that arrives within 0.2s flashes"; "a rail that scrolls jumps when its content gets shorter" (older, only in a low window).
- Not checked: the comparison scene `sidebar-sys-menu`, whose new difference is in the maps' README; the menu's mark and the motion in forced-colours mode; "A real Korean input method: I only simulated an open syllable"; "Safari, and a real touch device"; 모든 프로젝트가 즐겨찾기에 있어요 "and the no-project message on screen"; "The Ideas page's leave question, a toast's 열기 over the chooser, and the pulling window's answer for the project alone"; "A project deleted for good in another tab"; the launcher's own list on screen (its code is unchanged but for the empty message).
- Lesson: a list with something left out still has to name it in the paths of the rest → look at a path, not only at which rows there are. `cn()` keeps `animate-none` beside `animate-out`, and jsdom reads no stylesheet → look at a layer's last frames in the browser.
- Review: 1 the wrong place of a project inside a Favorite (medium, fix now) → fixed. 2 the other dotted slot (medium, fix now) → fixed. 3 the focus after an edit window that closes by itself (medium, fix now) → fixed. 4 a quick ⌘K after a choice (medium, fix now) → fixed. 5 the closing chooser jumps (medium, fix now) → fixed.

## Task 328 — Dragging into, inside and out of the Favorites, and moving by key

### Current state
- Status: Accepted
- Next: Task 329
- Open: none

### Log
- Work plan:
  - **Stage 1, a project's card into the Favorites** (`User looks at or decides: none`; seen with stage 2).
    - `utils/favorites.ts`: the place from a height over the rows, measured at each move; on the rail capped at the last one shown. A place in the open drawer counts after those on the rail: above its first row is the drawer's front.
    - `grid-dnd.ts`, `drop-answer.ts`: one unseen drop target for each place, outside the Favorites' own context; the answer `favorite` with its place, none for a task, a Favorite, a built-in Node or one that has gone. `use-dnd.ts` sends one `add`.
    - The Favorites: lit with their words, the line, the slot as target, "+1" one higher; dim when the Grid's answer has no use for them, and on the Calendar. Nothing moves under the pointer as they light up.
  - **Stage 2, a Favorite's own drag** (`User looks at or decides: both kinds of drag, three pictures that nothing draws, the words, the proposals`).
    - `favorites/favorite-drag.tsx`, `use-favorite-drag.ts` (new): a context of its own in the part, with the Grid's sensors. By key the place is a number that the drag keeps. It sets `useEscapeLayer` and `dragActive`, cleared as the part goes.
    - Drawn and spoken: the strip of keys, 즐겨찾기에서 제거 at the pointer, `accessibility` with new rows.
    - The rail's arrows, the menu keys and the touch hold stand aside during a drag; a modifier lifts and drops nothing.
    - A press on a Favorite no longer closes the open drawer, its click does. `Esc` ends the drag alone, as in `chunk-pool.tsx`. Only a drawer that the move opened closes, at every end but a drop in it. The drawer's box and the gap before it never remove.
    - The old place stays empty until the new order shows or the write has ended. The focus follows the Favorite between rail and drawer, after a refusal too.
    - Nothing is sent when the Favorite has gone, the address has changed or the place is its own.
    - `use-favorite-motion.ts` starts from where it was let go.
    - `grid.json`: the 8 scenes, compared before the look.
  - **Stage 3, the rest** (`User looks at or decides: none`): SPEC, DESIGN_TOKENS, `ko-copy.tsv`, the maps' README.
  - **Proposals, shown at stage 2:** what is held stands beside the rail, not over it, card and Favorite alike (board: a Favorite partly over it). On its own place the empty place turns lime, as on a Grid. Inside the drawer, what is held by key stands at the drawer's right.
  - **Words, proposed:** '{이름}', 즐겨찾기 {n}번째, with 들었어요, 에 놓았어요 and 로 돌아왔어요 as on a Grid; '{이름}', 즐겨찾기에서 제거; '{이름}', 즐겨찾기 {n}번째에 추가. The English at the look.
  - **Verification:** tests first, by the plan's list; each guard taken away once; a mounted drop of a card again after stage 2. The gate without `test:db` and `check:edge`. In the browser, with the hold file: the plan's list, a typed time beside the path, twelve Favorites at 1024×640 with the drawer scrolling, a page change in mid-drag, Back on the production build.
  - Learnings: React Patterns, Radix UI, dnd-kit, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 9 to fix now, all medium (the drawer's front; the keys without cells; `Esc` and the drawer; how a drag is registered; an old place empty for good offline; the card's targets; parts not named; a near miss at the drawer; going back outside the window against the decision of 2026-12-27) → in the plan, the last proposal dropped. Notes → in the plan.
- Decision: go-ahead on the work plan (user, 2027-01-01).
- Stage 1 built; each guard taken away once; seen in the browser at 1920×960 with no, three and five Favorites.
- Review (stage 1): 3 to fix now, two medium (a card moved by key lit the Favorites, which no key reaches; no line in forced-colours mode), one low to medium (the held card covered the words) → fixed. Notes, low → the lit edge at 48px, the words as the rail scrolls, a mounted test of the card beside the rail → fixed; SPEC Sidebar on the Calendar's drags → stage 3.
- Stage 2 built; each guard taken away once, one that no test held was taken out. Found in the browser: the library scrolled the rail sideways during a drag → only up and down. The 8 comparisons show no difference but the ones in the maps' README.
- Review (stage 2): 1 to fix now, medium (by touch the open drawer closed when a Favorite went in or out, since a finger gives no focus) → fixed. Notes, all low: the menu keys beside the open drawer, the focus as the drawer empties, a drawer left open offline, a step back with the button held, a row out of sight after a cancelled move, the held one past the window's end, a right-click that dropped → fixed; the rest in the Checkpoint.
- The user's look (2027-01-01): a card held beside the rail does not go in, a Favorite does not stay at the pointer, and with all five taken none is added. Cause of the three: what was held stopped beside the rail, so it was let go with the pointer still outside (fails 12px outside, works inside), and under the last of five nothing took it.
- Decision: what is held by pointer stays at the pointer; the proposal to hold it beside the rail is dropped (user, 2027-01-01). Over the rail a card goes on as its icon, and the Favorites take in one more row under the last; the line is drawn over what is held. Shown again.
- The user's look, second round (2027-01-01): a card still slips behind the rail before the pointer is on it, and so does a Favorite's own card; 안으로 옮기기 did not show on Home (as decided: each demo project holds two levels, so none can take another; the toast says it); what takes a Favorite out is unclear, to be thought about together.
- Decision: the others make way for what is held, as apps do on a phone, in place of the line of reordering (user, 2027-01-01). It replaces DECISION "Visual stage bundle 6" of 2026-12-27 and SPEC Favorites, Dragging; both follow in stage 3. Built for a card, a Favorite, the drawer and the keys alike; outside the rail the others close up. A card over the rail is drawn whole over it (`card-over-rail.tsx`).
- Question: how a Favorite held outside says that it is taken out. Recommended: a minus at its corner and the words 놓으면 제거, in place of 즐겨찾기에서 제거 (http://127.0.0.1:8291/remove.html, B). Trade-off: still words, but they say when. Others: the minus alone (A), paler alone (C).
- Decision: a Favorite held outside has a minus at its corner and the words 놓으면 제거 (B; user, 2027-01-01). Built.
- Decision: a card from Home can go into the drawer (user, 2027-01-01). Built so: held on its button for a moment, by pointer, the drawer opens and its rows make way; let go on the button, it comes first in the drawer, where SPEC has it take the last place shown; the drawer closes as the pointer leaves, and a second after a drop in it.
- Question: the look of the drawer's button, in place of a circle with "+3". Recommended: a folder with the drawer's first four icons and the count at its corner (http://127.0.0.1:8291/drawer.html, A). Trade-off: the small icons are 13px, and the button changes as the drawer does. Others: stacked cards (B), a number with an arrow (C).
- The user rules out C and asks for more (2027-01-01): six at http://127.0.0.1:8291/drawer2.html. Recommended now: E, a grey folder of three icons at 16px with "+4" in its fourth cell, or four icons when there are four.
- Decision: the drawer's button is D, a grey folder of its first four icons without a number, which the balloon says (user, 2027-01-01). Built; shown at the next look.
- The user's look (2027-01-01): D is less good on the rail than in its picture; the choice is open again. All of them at real size with the whole rail: http://127.0.0.1:8291/rail.html, with one more, I: a line icon of a tray with the count, as 아이디어 has its badge. Recommended: I. Trade-off: it does not show what is inside, and its tray is near the box of 아카이브.
- The user rules out all of them (2027-01-01): this theme has large, plain icons that read at once, and the options crowd small things together. Drawn anew as one drawing of 36px in the style of the project icons: http://127.0.0.1:8291/big.html. Recommended: 1, a chest of two drawers. Trade-off: in colour it can be taken for a sixth Favorite; the count is in the balloon alone.
- The user leans to the three large dots, but finds them too loosely tied to the Favorites (2027-01-01): five with a star or the slot's shape at http://127.0.0.1:8291/dots.html. Recommended: a large star, the sign of the Favorites in the menus, with the three dots in it. Trade-off: 별 is also one of the project icons.
- The user wants the three dots themselves to say Favorites, with no new shape around them (2027-01-01): five at http://127.0.0.1:8291/dots2.html. Recommended: larger dots in the colours of the drawer's first three projects, with the ink edge of their icons. Trade-off: the colours change with the drawer, and two projects can share one.
- The user wants the three dots put to use, not only set in a row (2027-01-01): five drawings made of them, 36px, in the colours of the drawer's first three projects, at http://127.0.0.1:8291/dots3.html. Recommended: A1, three large dots close together.
- The user likes the three dots in the shape of a slot (I had read it the other way round) and wants it to say "these are Favorites, and there are more" (2027-01-01): five made from it at http://127.0.0.1:8291/box.html. Recommended: 마1, the box with its dots and a yellow star at its corner. Trade-off: two things in one drawing, and a mark at a corner as the badges of 아이디어 and 캘린더.
- The user asks for 마2 without its colour (2027-01-01): two white boxes, the front one with three dots. Built in place of D, to be seen in the app.
- Decision: the drawer's button is 마2 without colour (user, 2027-01-01). The drawer opened too late under a held card: it waits 0.1s now, not 0.45s.
- Decision: stage 2 accepted, with the words of 사이드바-41 to 사이드바-51 (user, 2027-01-01). The user asks whether a card of the Grid has to go over the rail as far as the window's edge; answered with a proposal: one that the Favorites cannot take stops at the rail.
- Decision: what is held never parts from the pointer, so no card stops at the rail; on the rail every card goes on as its icon, pale and with the forbidding pointer when the Favorites cannot take it, a task as its circle (user, 2027-01-01). Built, to be seen.
- Decision: a card shrinks into its icon as the pointer comes on the rail, and grows back beside it, in 0.18s; not under reduced motion (user, 2027-01-01). Built, to be seen.
- Decision: the icon of a card on the rail and its motion accepted (user, 2027-01-01).
- Stage 3 done: SPEC, DESIGN_TOKENS, DECISION, the plan's entry, the copy table, the maps' README.
- Review (Finish): 2 to fix now, medium (the drawer that opened by itself closed while it was in use; in a window under about 620px of height the reach under the Favorites went over 휴지통) → fixed. Notes, low → the drawer after an Esc, a test's name → fixed; the rest in the Checkpoint.
- Review (the fixes): nothing to fix now. Notes, low: two sentences of SPEC, a test by pointer, a test's reset → fixed; the rest in the Checkpoint.
- Decision: Task 328 accepted by the away order, whose conditions hold: the fixes change no accepted look or behavior, the gate passes, no finding of medium or higher is left (user, 2027-01-01).

### Checkpoint
- Changed: `favorites/favorite-drag.tsx`, `favorite-signals.tsx`, `use-favorite-drag.ts`, `favorite-dnd.ts`, `favorite-places.ts`, `follow-pointer.ts`, `card-over-rail.tsx`, `card-landing-store.ts` (new); the Favorites, their drawer, its button and their motion; `grid-dnd.ts`, `drop-answer.ts`, `use-dnd.ts`; the rail's keys and menus; the comparison map with 8 scenes; SPEC, DESIGN_TOKENS, DECISION, the copy table.
- Verified: the gate without `test:db` and `check:edge` (6189 tests on the last change of the app's code; after it only a test, documents and the map); each guard taken away once. In the browser, by mouse, touch and key: the acceptance lines on Home, a Grid, the Calendar, Trash and the Ideas page; twelve Favorites at 1024×640; 1366×600 and 1366×560; a refusal, an unknown outcome, offline; another tab; a typed time beside the path; Back in mid-drag on the production build; English; the drags of the Grid, the Calendar, the Ideas page and the task window. Forced colours and reduced motion were seen before the others made way.
- Please check: seen and accepted by the user over several rounds on 2027-01-01.
- Decided without asking: one more row under the last one takes in — undo: `REACH_BELOW`; the open drawer and the gap before it never remove — undo: `favoritePlaceAt`; a press on a Favorite leaves the open drawer open, its click closes it — undo: `onInteractOutside` in `favorites-drawer.tsx`; a drawer that opened by itself stays once it is used — undo: `onUse`.
- Unresolved, all low: a Favorite dropped on the drawer's button before it opens, then refused, "returns to the rail, but the focus stays on the drawer's button"; a card held over five Favorites and cancelled can leave the Tab stop on that button; a screen reader hears that something was added or dropped before the toast says that it failed, as with a card on a Grid; a Favorite that another tab removed while it is held by pointer is announced as dropped or removed; the wheel does not count as use of the drawer; "something let go outside within 0.3s of leaving the drawer" keeps it open for about a second; `Space` `↓` `Space` with no time between them opens the project.
- Not checked: "Real touch hardware, Safari and Firefox", a real screen reader; "a second finger pressing in the drawer while the first still holds something"; the gap, the icon of a card and the drawer's button in forced colours after the last changes of the gap; the one corrected selector of the comparison map, since the database went back to the other phase.
- Lesson: a held thing that stops short of the pointer is let go where nothing takes it, and a script that moves the pointer itself never notices → let the user drag early, with the first rough build. A picture of a part alone misled the choice of the drawer's button → show an option on the whole rail at real size from the first sheet. (skill) three sheets of one button came before the user's own rule for the theme was asked for.
- Review: 1 a card moved by key lit the Favorites (medium) → fixed. 2 no line in forced colours (medium) → fixed. 3 the drawer closed by touch (medium) → fixed. 4 the drawer closed while in use (medium) → fixed. 5 휴지통 in a low window (medium) → fixed.

## Task 329 — The theme window

### Current state
- Status: Accepted
- Next: none, the phase is closed (below)
- Open: none

### Log
- Work plan:
  - **Stage 1, the window and its previews** (`User looks at or decides: the window in Default light, its two previews, the small windows`).
    - `layout/theme-window.tsx` (new) in place of `color-theme-toggle.tsx`: the rail's entry, and the window as a view that takes its themes, the one in use and `onChoose`, so that the catalog draws one, two and five (a theme without a picture shows its empty ground). `dialog.tsx` gets the kind `theme`; the window draws its own `×` for the balloon.
    - The previews are a radio group with one Tab stop, not `choice.tsx`, where an arrow chooses at once: the arrows only move the focus (`←` `→` by one, `↑` `↓` by a row of three, stopping at the ends); a click, `Enter` or `Space` chooses, the one in use too. Opening, moving and closing write nothing, so a stored hidden theme stays.
    - Keys and presses: it starts on the theme in use; a held `Enter` or `Esc` acts once, at opening and at closing; the second press of a double click on 테마, `×` or outside reaches nothing (`swallowSecondPress`). The first `Esc` closes the window with the balloon of `×` open too. It closes with the page; the focus goes back when it is free and no Grid or task window waits for it.
    - Entry and window carry `data-presentation-toggle`, in place of the rule for `button[aria-pressed]` in `breakdown-panel.tsx`, so that a draft on the Ideas page is not sent.
    - `launcher-open.ts`: `closeRailLayers()` closes this window before a toast opens something. `Cmd+K` and the path's `isElsewhere()` see it already: a test each.
    - Sizes from the board: 1180px; crops 356 wide, 330 under 1440, 280 under 1152; 250 high, 178 under 760. The picture stands at the top left at a fixed 80 %. The ring lies outside the crop; the window scrolls, not the list.
    - `run.mjs previews` (new command, no board): a new guest at 1920×960, 712×500 WebP, one for each visible theme and language. The demo's cards start outside the crop, so the script first moves a few of this guest's projects to the first cells: those with Korean titles for Korean, with English titles for English. Tests: both files exist, have that size and differ.
    - Copy in `sidebar.ts`: 테마-10, 테마-13; the names 테마-5 to 테마-9 are `COLOR_THEME_LABELS`, tied to their rows by `copy-table.test.ts`.
    - **Corrected:** 사이드바-28 and the rail say Theme in English; SPEC, the user's decision of 2026-12-14 and this task's acceptance say Appearance.
    - `grid.json`: the 4 scenes; the board has the pointer on Ink and the focus on 3D Clay, so those looks are checked on the specimen of five.
  - **Stage 2, the rest** (`User looks at or decides: none`): the swatches leave `globals.css`, `theme-transition.test.ts` and DESIGN_TOKENS; token rows; the passages of SPEC (Theme window, Architecture Decision 17, file tables) and DESIGN_TOKENS on today's picker.
  - **Verification:** tests first, by the plan's list, with one, two and five visible themes; `sidebar.test.tsx` and `sidebar-names.test.tsx` follow; each guard taken away once; the gate without `test:db` and `check:edge`. With the hold file: the previews, the 4 comparisons, the previews beside the app at 80 %, and the plan's browser list.
  - Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 5 to fix now, one high (the previews would show no card), four medium (a toast's 열기 under the window; a refused draft sent again and again; a held key at closing; double clicks) → in the plan. Notes → in the plan. Older, medium: the account and backup windows share the toast's 열기 and the refused draft → mi-11.
- mi-11 [Deferred, user, 2027-01-01: the account phase] (low, older): 열기 on a toast opens a task behind the open account window when its Grid is already on screen (reproduced; the backup window by reading), and opening the account window saves an open row draft of the Ideas page once; the browser's Forward can open a task window under it too — cause: `closeRailLayers()` and the blur rule of `breakdown-panel.tsx` do not know these windows — fix: as Task 329 does for its own; proposed: the account phase.
- Decision: go-ahead on the work plan, by the away order (user, 2027-01-01), since the review left nothing for the user.
- Stage 1 built, with stage 2 in the same commit, since the documents and the swatches belong to the code that changed. The pictures show five projects each, moved by the script. The 4 comparisons show no difference but those in the maps' README; the window is the app's own (corners, edge, shadow).
- Review (stage 1): nothing to fix now. Notes, all low: the closing window still took a choice, so `Esc` `Enter` could write over a stored Ink → fixed, with a test; a theme without a picture had no edge in forced colours → fixed; the browser's Forward → mi-11; the focus after a right-click outside → Checkpoint; the status columns of the copy rows stay as in the rows moved before. These fixes are seen by the review at Finish.
- Decision: stage 1 accepted as shown, with the four [proposal] choices: the moved projects in the pictures, Appearance on the rail, the arrows, the crops (user, 2027-01-01).
- Review (Finish): nothing to fix now. Notes, all low: in forced colours the focus took the place of the ring of the theme in use → fixed, styling alone; mi-11 is narrower than written → corrected, its deferral agreed; "the 'Toggle theme' exception in `breakdown-panel.tsx` matches an English label" of the hidden dark switch, older → Checkpoint.
- Decision: Task 329 accepted; mi-11 goes to the account phase (user, 2027-01-01).

### Checkpoint
- Changed: `theme-window.tsx`, `theme-previews.ts`, `public/theme-previews/` (new) in place of `color-theme-toggle.tsx`; the dialog part's kind `theme`; `launcher-open.ts` and `menu-part.tsx` (a toast closes the window); the blur rule of `breakdown-panel.tsx`; `run.mjs previews`; the comparison map; the swatches are gone; SPEC and DESIGN_TOKENS.
- Verified: the gate without `test:db` and `check:edge` (6213 tests); each guard taken away once; the 4 comparisons. In the browser: every way to close and where the focus goes, held keys, double presses, `Cmd+K`, touch, forced colours, reduced motion, both languages, a picture that fails, no picture in the first load, one, two and five themes at four window sizes, Back on the production build, a stored Ink. The reviewer: toasts, a draft and a refused save on the Ideas page, a typed time beside the path.
- Please check: seen and accepted by the user on 2027-01-01: the window on Home, in Korean and in English; its picture; the pointer on it; the window at 1280×720 and 1024×640.
- Decided without asking: the four [proposal] lines of the away order's table.
- Unresolved: mi-11; low: "a right-click outside leaves the window open with the focus on the page body", where `Tab` and `Esc` still work; "the 'Toggle theme' exception matches an English label", for when the dark switch returns; "the pictures go out of date without a sign when the rail or the cards change".
- Not checked: "Safari, where a clicked button does not take the focus. The draft exception depends on that focus"; Firefox; "Whole-page switching between themes is covered only by unit tests", since one theme is visible.
- Lesson: a part's new styles fail the stylesheet's own test only in the whole suite → run `src/app/parts-css.test.ts` with the first look. A crop of a real page can miss what it is to show → look at the region before planning the picture.

## Close — 2027-01-01

- Phase 70 closed through `/end-phase`. Tasks 323 to 329, 332 and 333 accepted (user, 2026-12-28 to 2027-01-01); the phase detail is in `docs/execution-plan/archive/phase-70.md`.
- `origin/main` taken in (`f089648a`, up to `77b934af`): Phase 71 (a step's place with its date, the last lock passes; two migrations, on production since its close) and the plans of Phases 72 to 79. In `src/` both phases changed `supabase-store.ts`, `datastore.ts` and `schema.ts`, at other places; they merged by themselves. Four documents conflicted, and both sides stand: SPEC (a step back after a project is sent, the `+` table, the titles of the tabs, the file table), PROMOTION_MAP §3.10, the copy table, `Issues_Deferred.md`. The gate passed right after it: `pnpm test` 6252, `pnpm test:db` 1713.
- Diff read against the plan and this ledger: no change without a reason in one of them. `calendar-task-create.test.tsx` went with the Calendar's own `+` (Task 326).
- Conformance (PLANNING_STANDARD §6): no Blocking finding. No edit in `supabase/` and no new `DataStore` method (`setFavorite()` takes a place); no store import outside `src/hooks` (lint); no theme id read outside the theme window; nothing new in browser storage; copy in the resources. Advisory: none.
- Items at the close: mi-9 closed, since a game ran on the machine during that run, so it joins no gate watch (user, 2027-01-01); mi-10 deferred to the checks before the link (user, 2027-01-01). Deferred in all: mi-7 (Phase 78), mi-8 and mi-11 (the account phase), mi-10; rows in `Issues_Deferred.md` and in PROMOTION_MAP §6. The low findings of the Checkpoints stay there, with no item.
- Added for the user (2027-01-01): PROMOTION_MAP §3.15, before the link, the way of someone who signs up for the first time.
- Gate watch for the next phases: the tests in the header; none was added.
- Lessons: fifteen new entries in `LEARNINGS.md` (React Patterns five, Radix UI one, dnd-kit one, CSS two, Visual Verification four, Testing two) and two older ones extended (Testing: the exit code, the test of a fix). No new rule for `CLAUDE.md` or the planning standard; no older entry became obsolete.
- Workflow finding to file: "run-task: a look is drawn in sheet after sheet before the user's own rule for it is asked" — `needs-test` (from the `(skill)` lesson of Task 328: eight sheets of one button, three of them before the user's rule for this theme, large plain icons that read at once, was known).
- Trials and holds: #28 (hold): half met; the phase has no browser tests, and two checks were written here as candidates (Task 324, a click under a balloon; Task 332, the focus on `Go to Home`). #32 (trial): runs after the merge; its result goes on the issue before the removal.
- Close review (`expert`, 2027-01-01, on `9870ab04`, in its own browser): passes, nothing to fix now.
  - Part 1, low, Task 329: the file table of SPEC left the theme window out of what closes before a toast opens something → fixed.
  - Part 2, low, seen once, Task 329: "`Enter` pressed right after `Esc` on the theme window does nothing, because the window is still fading", as at the drawer → not fixed.
  - Part 3: nothing found.
  - Part 4, low, three: the row of Phase 57 mi-1 still named the sidebar; Phase 72 had three states in the plan; mi-7 stood twice in PROMOTION_MAP §6 → fixed.
  - Not checked by it: a time typed beside the path before a layer of the rail opens; touch, Safari, Firefox, a screen reader, forced colours, a real Hangul keyboard; a real backup or restore; a second account with Favorites of its own.
- Close gate (2027-01-01, on `docs: record the Phase 70 close review`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 3 warnings (baseline); `pnpm typecheck` pass; `pnpm test` 6252 passed (310 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1713 passed (59 files; under the hold file, after Phase 72 had let it go; the local database is back at the migrations of `main`, so Phase 72 resets before it uses it again).

## After the close — 2027-01-01

- Merged as PR #119 (`85ff0cc1`); the production deployment completed and the user's signed-in check of its six steps passed (user, 2027-01-01).
- Five points of that check, in a pull request of their own, branch `fix/sidebar-feedback` from `85ff0cc1`:
  - Decision: the dotted slots stay as they are (user, 2027-01-01). Not chosen: one fewer with each Favorite from the first on.
  - Decision: `Esc`, `Close` and `Cancel` in the account's windows go back one step at a time; the first step no longer shows as a window fades out. Cause of that flash: the step went back to the first one as the window closed (`use-held-while-closing.ts`).
  - Decision: the drawer's balloon and name say 즐겨찾기 더 보기, without the number.
- Review: 1 a double click on a backup could start its restore (high, older, fix now) → fixed. 2 `Sign out` worked in a fading window (medium, older, fix now) → fixed. 3 quick presses of `Enter` on `Cancel` could restore (low to medium, from the first form of the fix) → the confirmation starts on `Cancel` (user, 2027-01-01). 4 other buttons of a fading window (low) → fixed. 5 the focus after a failure (low, older) → mi-12. Second review: nothing to fix now; its one note → fixed. The same flash is in the "Move to Trash?" window of the Ideas page and, by reading, in the Calendar's "Deadline conflict", both replaced by planned tasks (Phases 78 and 75).
- mi-12 [Deferred, user, 2027-01-01: the account phase] (low, older): after a deletion of the account that fails, and after a restore that fails while its window still fades out, nothing in the window has the focus.
- Gate (app lane, on `d5196880`): `git diff --check` pass; `pnpm test` 6266 passed (310 files); `pnpm lint` 0 errors, 3 warnings (baseline); `pnpm typecheck` and `pnpm build` pass. `pnpm test:db` and `pnpm check:edge` left out: nothing in `supabase/` changed. Each new guard was taken away once.
- Look accepted by the user (2027-01-01).
