# Issues — Phase 67: Cards

Branch: phase-67/cards · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-67 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 310: Phase 55 mi-4 and mi-7, Phase 57 mi-7.
- Closes in Task 312: ISSUE-20-02, Phase 60 mi-6 (its project card part in Task 311).
- Task 312 closes only the width of Phase 48 mi-5, Phase 55 mi-6, Phase 60 mi-38 and Phase 65 mi-8. The cells that a card covers stay open until the Bit span, so the four rows stay in `Issues_Deferred.md`, reworded to what is left (user, 2026-12-26; plan, Task 312).
- Closes in Task 313: Phase 60 mi-18, Phase 65 mi-14.
- Closes in Task 314: Phase 61 mi-11 and Phase 65 mi-6, both as they are (user, 2026-12-25); Phase 65 mi-5, mi-7, mi-9, mi-10 and mi-11.
- Closes in part, the row then names what is left: Phase 57 mi-4 (the cards, Tasks 311 and 312), Phase 57 mi-9 and Phase 60 mi-24 (the two move questions, Task 313), Phase 64 mi-3 (the cards, Tasks 311 and 312), Phase 64 mi-4 (a project of Home, Task 309; the built-in Nodes in the pool stay).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 65's close review found a medium defect in Task 305 after its acceptance (fixed, `4017ae4f`): `/advise 309` is recommended before Task 309 is accepted.
Gate watch: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인") and `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…", Task 309 mi-7) each passed their 5 seconds once on a loaded machine (Phase 65 mi-12, closed as it is). A failure is compared with these by name, then run again alone.

Calendar problems found in this phase wait for the Calendar phase unless a date or other data is lost (user, 2026-12-26; Task 309).

No other phase is open. Phase 66 (db) may open beside this one: no shared file in `src/` or `supabase/`; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database and let go right after it; this phase seeds each time it takes the file (plan, "One local Supabase, one hold file").
Next.js: no advisory published since 2026-12-15 (read 2026-12-26), so Phase 59 is not created.
Workflow trials and holds: none. The one open finding, #9, is met only in a `/craft-docs` run.
Workflow note: (run-task; user, 2026-12-26) defects that unit tests cannot see were found and fixed in the browser (Task 309's drag, Task 311's title over the progress, Task 312's `…` over the title), but each check ended as a throw-away script, so nothing stops them from coming back → run-task: where the project has browser tests, leave the check there; where it has none, write it in the ledger as a candidate. needs-test; trial condition: a phase of a project that has browser tests.

Drift check (2026-12-26, `origin/main` `a30ac228`): the main files, functions, copy rows and the 11 board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. One plan fix (user, 2026-12-26): Task 310 may take the removed overlay's name out of a comment in `src/lib/db/write-errors.ts`. The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-5` at `3aabf08` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `a30ac228`, app lane): `git diff --check` pass; `pnpm test` 4917 passed (259 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).

Unattended run (user, 2026-12-26): Tasks 308, 314, 310, then 311
Extra worktree: /Users/jwk/Documents/grid-phase-67-night, branch phase-67/cards-night (Task 311, accepted and brought into phase-67/cards by `--ff-only`, 2026-12-26; `/end-phase` removes both)

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 314 | [accepted, user, 2026-12-26] The end of the quick-add field where the caret stands does not fade, the left end included: the fade hid the caret | Home, an empty cell, a long title, then the arrow keys | `caretOf` and its two uses in `quick-add-field.tsx`, one clause in SPEC |
| 310 | No [proposal]. After its last review, without one of their own: a read counter in `use-global-urgency.test.ts`, one SPEC sentence, one line each in Tasks 311 and 312 of the plan | the last commit of Task 310 | revert that commit |
| 311 | [accepted, user, 2026-12-26] In a cell too low for the whole card (windows about 840 to 955px high) the drawing gets smaller and the text keeps its size; the board has no such size | Home at 1920×880 | `project-card-drawing` in `parts.css` |
| 311 | [accepted, user, 2026-12-26] The progress and a plain date in the decided darker grey (`DP-VIS-01` 6), not the board's | Home, under each title | `--muted-foreground` in the two rules of `parts.css` |
| 311 | [accepted, user, 2026-12-26] On the Ideas page's maps a project card takes the drawing, the mark and the aging, but no progress and no finished look | the Ideas page, Grid Explorer | `node-card.tsx` |
| 311 | [accepted, user, 2026-12-26] On a small card the `…` stands on the Grid's colour over the end of the mark | Home at 1024×768, the pointer on 팀 워크숍 | `--more-ground` in `globals.css` |

## Task 309 — The comparison maps' days, and a project on Home with a deadline

### Current state
- Status: Accepted
- Next: Task 310
- Open: mi-9 (before the phase closes)

### Log
- Work plan:
  - **Stage 1, the comparison tool's days.** User looks at or decides: none.
    - `plan.ts` and its test: two pure rules, the day a number of days from now in the run's time zone, and how many months the picker must turn to it. Tested on 30 and 31 December and 2 January.
    - `run.mjs`: a step `{ "day": 1 }` turns the open picker to that month and presses the day that is not dimmed, in `outline` too. A step it does not know stops the run.
    - `maps/grid.json`: the nine scenes that pick a day. Eight take tomorrow, as the board does; `create-due-conflict` takes 17 days from today, three after 사이트 개편's deadline (14 days after the seed), as the board does. So `board-data.js`, which Phase 66 edits, stays as it is.
    - The date button and the picker's days (today, chosen, outside, the rest) get entries of kind `item`: a date's text and place count as data, a wrong colour still as a colour. All 16 scenes with `item-pill` get the date entry. Known differences: the width of a date, what stands beside it, today dimmed on a month's last day, a month of six weeks.
    - `maps/README.md` tells the step. `expert` (medium).
  - **Stage 2, a project on Home with a deadline.** Failing tests first. User looks at or decides: none (no new look).
    - `item-form.ts`, `item-window.tsx`: `hasDeadline()` goes, and with it the second argument of `valuesOf()`. Tests: the ones that say Home has none are turned round; made, edited and cleared on Home, the toggle with a date, a late date without a question, a task later than its Home project with the question naming it.
    - `use-calendar-data.ts`, `use-global-urgency.ts`: `level !== 0` becomes `systemRole === null`. Both old tests are turned round, with complete rows; week, month, the dot, the built-in Nodes left out.
    - mi-1 for projects, `use-dnd.ts` (not in the plan's list): a project without a date, dropped on a day, gets it all day.
    - mi-2, `use-calendar-data.ts`: the month gives the items of every day it draws.
    - The Calendar's press, drop and `×` need nothing else, by reading; tests hold them for a Home project.
    - Documents: SCHEMA `nodes.deadline`, All calendar items, Global urgency; SPEC Fields, `/calendar/weekly`, `/calendar/monthly`; Phase 64 mi-4 in `Issues_Deferred.md` keeps the built-in Nodes alone.
    - `expert` (high: it writes user data).
  - **Until Task 310, on this branch only:** a Home project with everything done still counts for the dot.
  - **Verify.** Focused tests and `typecheck`; the nine scenes, 0 failed steps; with the hold file, in the isolated browser at 1920×960 and 1024×768, Korean and English: each line of the acceptance, the drop from the pool and on another day in both views, `×` in the week (the month has none; there a press opens the day's list, whose row opens the Grid), the dot with a seeded guest whose other deadlines are cleared first; the app-lane gate; `expert` at Finish (high). The user's look at Finish: 마감일 on Home, and a project made there on its day in both views.
  - Learnings: React Patterns, Visual Verification, Testing.
- mi-1 [Closed, user, 2026-12-26; items without a date but projects deferred] (medium for a project, low for the rest; older; by reading): an item without a date dropped on a day of the Calendar gets that day at 00:00 as a time, not all day, though SPEC says "on a day" — cause: `use-dnd.ts` sends `deadline` without `deadlineAllDay` — fix: in this task a project without a date gets the day all day, and every item keeps the time it has; a task or a step without a date waits for the Calendar phase, since all day also changes what is later than its parent.
- mi-2 [Closed, user, 2026-12-26] (medium, older; by reading): the month draws the days of its neighbours without their items, so on 26 December a project due in a week is not in view, and a drop on such a day vanishes — cause: `monthlyItems()` keeps only the shown month — fix: in this task, if the user agrees.
- Review (work plan): 1 mi-1's reason to wait did not hold for projects (medium, fix now) → in the plan; 2 the month's neighbouring days are empty (medium, fix now) → mi-2; 3 the date button lost in seven scenes (medium, fix now) → all 16; 4 widths and places are not data (medium, fix now) → kind `item`, the rest known; 5 an old test that stays green (medium, fix now) → turned round; notes → in the plan.
- Decision: go-ahead on the work plan, with mi-1 for projects and mi-2 fixed in this task (user, 2026-12-26).
- Review (stage 1): 1 the date button's place was not compared (medium, fix now) → fixed; 2 a step with two actions lost one without a sign (medium, fix now) → fixed, the run stops; 3 two dates of the question and the month's name not listed as data (medium, fix now) → fixed; notes: the README's known differences, warnings of five scenes → fixed; "`create-due-conflict` compares the board's 오후 5:00 with `main`'s empty 시간" (low, older) → open; "turning the picker has no unit test" (low) → open, the run turns it.
- Review (stage 2): 1 a project with a time loses it when dropped on a day (medium, fix now) → the question below; notes (all low): the week missed Sunday's last hour when the clocks go back, no test of that → fixed; the Calendar drop named in SCHEMA Hook 2, the plan's list, a comment → fixed; "the neighbouring months' items are drawn faint" and what is left of mi-1 → a deferred row at the close of the task; "Two quick drops can leave 00:00 as a time" → open.
- Verified on screen (stage 2): each line of the acceptance, drops from the pool, on another day and back in both views, `×`, the question naming the Home project, the dot on and off with one Home project; English at 1024×768.
- Question (2026-12-26): should a project that has a time keep it when it is dropped on another day? Today 17:00 becomes 00:00, on Home too from this task. Recommended: yes, as another day keeps the time in the windows. It replaces, for projects, the go-ahead's "items with a time wait for the Calendar phase", whose reason (the parent's date) does not hold for them: the parent is not looked at in this drop. Tasks and steps still wait.
- Decision: a project dropped on another day keeps its time; tasks and steps wait for the Calendar phase (user, 2026-12-26). Reflected in SPEC, `/calendar/weekly`.
- mi-3 [Deferred to the Calendar phase, user, 2026-12-26] (medium, older, more visible with this task): on the monthly Calendar narrower than about 1370px a day's tiles run into the next day, and Sunday's "+N" is cut off — cause: `month-grid.tsx` draws up to four 24px tiles and the count without clipping or wrapping — fix: the Calendar phase, which redraws the month.
- mi-4 [Deferred to the Calendar phase, user, 2026-12-26] (low, older): the week shows no time for a project, though SPEC has "time on right" — cause: `CompactNodeItem` and `PlacedNodeCard` in `day-column.tsx` draw none — fix: the Calendar phase.
- mi-5 [Deferred to the Calendar phase, user, 2026-12-26] (medium, older; seen by the user): a project on the monthly Calendar is an icon without a name, by eye or on hover, so what is dragged cannot be told — cause: `DraggableNodeTile` in `month-grid.tsx` has its name for screen readers alone — fix: the Calendar phase. The day's list opens an item and is not a place to drag from (SPEC, `/calendar/monthly`): as designed.
- mi-6 [Closed, user, 2026-12-26] (medium, older; reproduced): an item of the Items pool dragged a little and let go inside the pool loses its date without a word — cause: the pool is the target that takes a date away, for what lies in it too (`items-pool.tsx`, `use-dnd.ts`) — fix: a drag that starts in a pool and ends on a pool writes nothing (Items pool and Node pool).
- Question (2026-12-26): the user saw that any drag in the week resets an item to 12:00. Reproduced for tasks and steps, also when let go on their own day; projects keep their time. Recommended: tasks and steps that have a time keep it, now and not in the Calendar phase. What is then later than its parent on that day is asked about (a step) or refused (a task), by the rules of today. An item without a date stays as it is until the Calendar phase.
- Decision: a task and a step keep their time when dropped on a day, now; mi-3 to mi-6 wait for the Calendar phase; the three things to look at are right as seen (user, 2026-12-26). Reflected in SPEC, `/calendar/weekly`.
- mi-7 [Closed as it is, user, 2026-12-26] (low, tests): `hierarchy-explorer.test.tsx` "defines static reduced-motion parity and all eight Newly rail theme families" passed its 5 seconds once, while the gate, a build and a review ran together (load 21); it passes alone — cause: load (unconfirmed), as Phase 65 mi-12 — fix: proposed to close as it is and to name it in the header's gate watch.
- Review (the drop that keeps a time): nothing to fix now; a drop beside the pointer in the week (medium, older, note) → Phase 60 mi-9; a refusal without a reason (low to medium, note) → the row of mi-1; no test of an all-day step (low) → added; the rest (low) → the Checkpoint.
- Review (advisory, 2026-12-26, Finish): approve with changes. Apply: 1 mi-6 now, for both pools (medium): the Node pool is the same kind of target (`node-pool.tsx`), so a project dragged 8px and let go there loses its deadline too, which the user had not been told; a drag that starts in a pool and ends on a pool writes nothing, an item dragged from a day (`placed:` ids) still loses its date there; tests of both; the deferred row of mi-6 goes (by reading and by `closestCorners` on an estimated layout, not on screen: check it there). 2 The row of Phase 60 mi-9 also names the month's Node pool: by the same calculation an icon of its two right columns, dragged a little, lands on the day beside it and takes that date. 3 mi-7 closes as it is, its test named in the header's gate watch. 4 "Not checked" also names a task or a step dropped on another day of the month, on screen. Not applied: none.
- Decision: mi-6 is fixed now, for the Items pool and the Node pool, in place of its deferral; mi-7 closes as it is (user, 2026-12-26).
- Review (the pool fix): nothing to fix now in the diff; a card on a narrow Monday still loses its date (medium, high in effect, older, note) → mi-8; in the month an icon or a row dragged inside or between the pools can land on a day and take its date (medium, older) → mi-8, seen on screen; "One task can be in both pools under the same drag id" (low to medium, by reading) → open; no test of the drag ids of `node-pool.tsx` and `month-grid.tsx` (low) → open; the pool lights up for its own rows (low) → open.
- mi-8 [Closed with Phase 60 mi-9, user, 2026-12-26] (high, older; the cause of Phase 60 mi-9): in the week, while Monday is not the wide day, a card on Monday dragged 10px and let go where it was loses its date without a word (reproduced, 8 of 8 at 1920×960); in the month a row of the Items pool dragged to the Node pool took 7 December — cause: `closestCorners` in `src/app/calendar/layout.tsx` takes the target whose corners are nearest to the dragged card, not the one under the pointer.
- Question (2026-12-26): fix mi-8 in this task? Recommended: yes. The target is the one under the pointer, and beside every target nothing happens; without a pointer (keyboard) the one the card covers most. It closes Phase 60 mi-9, and mi-16 for the date that is lost.
- Decision: mi-8 is fixed in this task, and nothing more of the Calendar: a problem found from here on waits for the Calendar phase unless a date or other data is lost. The session checks the drags itself and calls the user only when there is something to look at (user, 2026-12-26). Reflected in SPEC, `/calendar/weekly`.
- Review (the drop target): 1 a day scrolled out of sight in a window under about 1088px still took a drop beside every target (medium, a date changed, fix now) → fixed: only what shows counts; 2 `Space` twice on a month tile that sticks out moved it to the next day (medium, a date changed, fix now) → fixed: a drop by key lands nowhere, since no key moves a card on the Calendar; this replaces "the one the card covers most" of the last question. Notes: the documents → fixed; pressing the part of a month tile that sticks out over the next day and letting go there lands on that day (by reading) → the row of mi-3; no test of the line in `layout.tsx` (low) → open.
- Review (the fixes to the drop target): nothing to fix now; "One unaimed date change remains" (medium, low likelihood, older, by reading): a month tile pressed on the part that sticks out over the next day, in a window under about 1148px → question; no test of the line in `layout.tsx` (low) → open.
- Question (2026-12-26): does mi-3 stay deferred although it can change a date? Recommended: yes. It needs a narrow window, a full day and a press on the part that sticks out, and its fix changes how the month looks, which the Calendar phase redraws; put first there.
- mi-9 [Open] (low, tests): no test holds that the Calendar page uses `calendarCollisionDetection`: its tests replace dnd-kit with fakes that still name `closestCorners`, so they would pass if `src/app/calendar/layout.tsx` went back to it — fix: a test that fails then, before Phase 67 closes (user, 2026-12-26).
- Decision: Task 309 accepted; mi-3 stays with the Calendar phase, first there (user, 2026-12-26).

### Checkpoint
- Changed: the comparison tool's day step and its map; the create and edit windows; the Calendar's days, its drops, the dot; SPEC, SCHEMA, the plan, deferred rows.
- Verified: the app-lane gate (4954 tests, lint 0 errors, typecheck, build, `git diff --check`); 16 comparisons, 0 failed steps; each line of the acceptance in the browser, Korean and English, 1920×960 and 1024×768, by the session and by the Finish review.
- Please check: 마감일 in the project window on Home; a project made there on its day in the month and in the week; seen and right (user, 2026-12-26). New since then, checked by the session: a dragged item keeps its time; a drop lands on what is under the pointer; a drag inside the pools changes nothing.
- Decided without asking: a card lifted and put down by key stays, since no key moves one on the Calendar — undo: the pointer check in `calendar-dnd.ts`; the week keeps Sunday's last hour when the clocks go back — undo: `weeklyItems()` in `use-calendar-data.ts`; `create-due-conflict` takes 17 days from today, not a date read from the project — undo: the step in `grid.json`.
- Unresolved: mi-3 to mi-5 deferred; low: "\"Update parent\" can fail without a reason" → the row of mi-1; two cases where an own-day drop still writes, neither in Korea; "Two quick drops can leave 00:00 as a time" if the server refuses the first; "`create-due-conflict` compares the board's 오후 5:00 with `main`'s empty 시간"; "turning the picker has no unit test"; until Task 310 a Home project with everything done counts for the dot.
- Not checked: "The 30 December and 2 January rule rests on its unit tests"; "Clocks going back, only by the author's test"; "A refused or failed write for a project drop, a second tab"; "A real touchscreen and browser zoom"; "Very fast drops on the month header"; "drops on the first and last visible pixels in a narrow window"; "Forced colours, reduced motion, and the production build".
- Lesson: a comparison entry of kind `item` does not compare the place → use `chrome` with `"text": "data"` for a date that has a fixed place.
- Review: stages 1 and 2 in the Log. Finish: nothing to fix now; 1 month tiles run into the next day (medium, note) → mi-3 | 2 a refused task drop gives no reason (low to medium, note) → the deferred row of mi-1 | 3 the week shows no project time (low, note) → mi-4 | 4 a SCHEMA sentence in the wrong place (low, note) → fixed.

## Task 314 — What quick add and its toasts have left

### Current state
- Status: Accepted
- Next: Task 311 (after Task 310 is accepted)
- Open: none (mi-11 fixed in Task 312)

### Log
- Work plan:
  - **Stage 1, what is told, and the fade.** User looks at or decides: none. Failing tests first.
    - `create-refusal.ts`, `toast.tsx`: 알림-13, 상태-42 and 알림-15 each get a toast of their own, 6 seconds, three at most, for every caller. The same refusal of the same title renews its toast, so pressing outside at the limit does not stack equal ones (SPEC "never merged" gets this exception). 알림-14 and `failedMany` go; its row in `ko-copy.tsv` stays with a note.
    - `quick-add-field.tsx`, `quick-add-leave.ts`: a field that goes under the same address with text in it raises 알림-13 only while the session's phase is `ready`; an account that is gone tells nothing.
    - `parts.css`, `quick-add-field.tsx`: `data-more` while text lies beyond the right end (1px allowed, none for the placeholder), also measured when widths change; one mask for both ends; specimens; DESIGN_TOKENS.
    - `expert` (medium).
  - **Stage 2, the create's owner** (`use-create-item.ts`). User looks at or decides: none. Failing tests first.
    - The place: the field is left at `pointerdown`, the page asked for at the click, the address changed later. A new `src/instrumentation-client.ts` (Next's `onRouterTransitionStart`) notes the last path asked for. A Grid is in view when the address and that path both name it, at the start and at the answer. The toast, not the outcome, waits for a press in progress to end; the press state moves to `press.ts`. Nothing is told if the account was left meanwhile.
    - The taken cell: a request with `cell` refused with `cell_taken` waits for `getSessionController().store.refetch()`. First the account's epoch: changed, nothing is sent or told. Then, only on `applied`, and only if the named cell does not hold an item of the same kind and title (an earlier unsettled create may have made it), the placing step runs once more with a new id. A failed read, a second refusal and a full Grid are told as today; nothing follows an unknown outcome. Offline at the second send: the first refusal is told too, so the title can be read.
    - `onPlaced` runs again: the focus follows only from the cell of the first placing; `arriving` moves with it, holds until the outcome and never replaces a newer one.
    - `expert` (high: it stores data).
  - **Documents:** SPEC Toasts (the exception) and Quick add or the create window (its named cell too); `Issues_Deferred.md`: Phase 65 mi-5 to mi-7 and mi-9 to mi-11, Phase 61 mi-11 to its resolved table.
  - **Verify.** Focused tests and `typecheck` per stage; the plan's list with held answers, each guard removed once to see its test fail. Isolated browser, hold file, seeded, 1920×960 and 1024×768, Korean and English: three refusals, a fourth, the limit; a project trashed in a second tab with text, without, mid-syllable; a sign-out in the second tab; 우유 left by a press on 사이트 개편 with a fast, a slow and a held press; a cell taken in the second tab while the first one's `get_snapshot` is held, with two requests of different ids seen; the focus after it; `Home` in a long title; the launcher's and the window's creates; `×` over an open field; reduced motion; forced colours. Then the app-lane gate and `expert` (high).
  - Learnings: React Patterns, Visual Verification, Testing.
- Review (work plan): 1 a stale note of the page asked for (medium, fix now) → Next's hook; 2 a second item after an unsettled create (medium, fix now) → the same-title guard; 3 a left account told (medium, fix now) → the epoch first; 4 equal toasts pile up (medium, fix now) → renewed; 5 and 6 two browser checks that prove nothing (medium, fix now) → changed; notes → in the plan; "a pasted text of thousands of characters makes a very tall toast" (low) → open.
- Decision: go-ahead on the work plan, with the renewed toast of an equal refusal as an exception in SPEC (user, 2026-12-26).
- Review (stage 1): nothing to fix now; notes (all low): a renewed toast was still the first to be pushed out → fixed; three documents without the exception → fixed; "A restore in another tab can still name the title" (by reading; it goes when the account is entered again) → open; "The tests simulate both sides of the new rule" → open, the browser check drives the real ones; "An equal refusal gives no new sign" and "Failed creates now push out other toasts sooner" → as decided; "the caret in the new right fade" → checked on screen.
- Review (stage 2): nothing to fix now; notes (all low): the React Compiler skipped `QuickAdd` for one operator → fixed; SPEC lines for the guard, the failed read, the two toasts offline and the held press → written; "between the refusal and the second placing, the first cell can be opened again", "the second placing can land under a field the user has just opened", "nothing shows during that wait", "the same-title guard holds for one press only" (older), "`gridOnScreen()` has the same fault you fixed for the toast" in `use-open-item.ts` (older) → open; "no test joins the parts" → the browser check does.
- Work plan corrected: `arriving` does not hold until the outcome, since an older rule frees the cell once its card has moved away; the second placing sets it again.
- Verified on screen: each acceptance line with two tabs, two requests with different ids for a taken cell from quick add and from the create window, the focus on the new cell; a fast, a slow and a held press; a syllable in progress and the open question when the project goes; an expired session, which tells nothing; the launcher; `×` over an open field; English at 1024×768 with forced colours and reduced motion. A caret at a faded end could not be seen → the end with the caret does not fade.
- mi-10 [Closed, user, 2026-12-26] (low): when 우유, 빵 and 우유 again are refused within 6 seconds, the toast in front says 빵; and by touch the stack does not open, so the older titles are read only by closing the ones in front — cause: `sonner` keeps a renewed toast in its old place and opens the stack on hover (`toast.tsx`) — fix: the stack is never folded, so each name shows whatever its place.
- mi-11 [Closed, user, 2026-12-26, Task 312] (low, older; seen by the reviewer): a refused title longer than its cell comes back with its start in view and no caret until the next key — cause: the focus and `setSelectionRange()` do not scroll the field (`quick-add-field.tsx`) — fix: `scrollLeft = scrollWidth` there; Task 312, which works on the same cells (user, 2026-12-26).
- Review (Finish): nothing to fix now; notes in the Checkpoint.
- Decision: the toast stack is never folded, for every toast and without an exception, a drag included; what merges today still merges, and at most three show. The place, the title that is told and the fade are right as seen (user, 2026-12-26). Reflected in SPEC, Toasts, and DESIGN_TOKENS.
- mi-13 [Deferred, user, 2026-12-26] (low to medium, older): by touch, closing one toast with its `×` stops the clock of the others until the next tap elsewhere — cause: `recheck()` in `app-toaster.tsx` still reads `:hover` as true after a tap — fix: trust `:hover` only after a mouse; the phase that next works on the toasts.
- Review (the open stack): nothing to fix now; notes: 1 the clock by touch (low to medium, older) → mi-13; 2 "in a narrower window the open stack hides the field being typed in" (low): the launcher and the create window at 1024×768, for the user to see → shown at acceptance; 3 documents and catalog names of the folded stack (low) → fixed; 4 "the newest first" (low) → fixed; the rest (low) → the Checkpoint.
- Decision: Task 314 accepted, with the end that holds the caret not fading, and the open stack left over the launcher and a window in a narrow window (user, 2026-12-26).

### Checkpoint
- Changed: the toasts of a failed create; quick add (a project that goes, the place, the second placing, the fade); the create's owner; `src/instrumentation-client.ts` (new); SPEC, DESIGN_TOKENS, the copy table's note, the deferred rows.
- Changed after the Finish review: the toast stack is never folded (`app-toaster.tsx`, `globals.css`).
- Verified: the app-lane gate, again after the open stack (5031 tests, lint 0 errors, typecheck, build, `git diff --check`); 17 guards each removed once, a test failed each time; each acceptance line in the browser by the session and again by the reviewer.
- Please check (no window is prepared): on Home type 우유 in an empty cell and press 사이트 개편: "'우유'를 홈에 만들었어요" with 열기. Type a long title and press `Home`: the right end fades; with the arrow keys the caret stays in sight. With 사이트 개편 open and a title half typed, move it to Trash in a second tab: the toast names the title.
- Decided without asking: the end with the caret does not fade — undo: `caretOf` and its two uses. The title is told beside the offline toast when the connection goes before the second send — undo: the last `catch` in `use-create-item.ts`. The create toast waits for a held press — undo: `whenPressIsOver()` in `use-create-item.ts`.
- Unresolved: mi-11, mi-13; low: "a renewed toast blinks when a fourth one arrives"; "`Alt+T` now gives no visible sign" until `Tab`; "a resting pointer holds the stack more often"; "A restore in another tab can still name the title" (SPEC says none does); "between the refusal and the second placing, the first cell can be opened again"; "the second placing can land under a field the user has just opened"; "nothing shows during that wait"; "the same-title guard holds for one press only" (older); "`gridOnScreen()` has the same fault you fixed for the toast" in `use-open-item.ts` (older); "the caret can stand in a fade while the mouse button is down"; "`CARET_ROOM` (16) repeats the 14px of `--quickadd-fade` by hand"; "a pasted text of thousands of characters makes a very tall toast"; "an equal refusal gives no new sign"; "No automated test joins the field, the create owner and the toast".
- Not checked: of the open stack "swiping a toast away from the middle", "a failed Undo turning into Retry inside a stack of three", "the full-window blocking screens over an open stack"; "A real restore in a second tab, since a guest cannot restore"; "The page-change hook in a production build" (the stage 2 reviewer ran it in a small production app, not in this one); "Real touch hardware, a real macOS Hangul keyboard, Safari and Firefox"; "An unknown outcome after the second send on screen (unit tests only)".
- Lesson: a mask that fades the end of a text field hides the caret there too → walk the caret through a long text and take the pictures with the caret drawn (Playwright hides it by default). `&&=` makes the React Compiler skip a component without a word → write it out.
- Review: stages 1 and 2 in the Log. Finish: 1 a renewed toast stays behind the newer one (low, note) → mi-10 | 2 only the newest title shows until the stack is opened (low, note) → mi-10 | 3 a returned long title has its caret out of view (low, older, note) → mi-11 | 4 the caret in a fade during a press (low, note) → open | 5 documents (low, note) → DESIGN_TOKENS fixed, the restore line of SPEC open | 6 open findings without an owner (low, note) → mi-10, mi-11, the rest above

## Task 310 — The rules of the new cards

### Current state
- Status: Accepted
- Next: Task 311
- Open: none

### Log
- Work plan:
  - **Stage 1, what is counted, and the text.** Failing tests first. User looks at or decides: none.
    - `completion.ts`: one pass gives each live Node how many of its counted items are complete, of how many, and `allDone` (at least one, every one complete), at level 0 too. `computeNodeCompletions()` reads it; level 0 stays never complete.
    - New `src/hooks/use-card-counts.ts`: one live read. Progress and `allDone` of every Node; steps of the shown Grid's Bits only, none without a Grid (8 ms per change at the account limits, not 90 to 115). No screen reads it until Tasks 311 and 312.
    - `format-date.ts`: `formatDeadlineMark()` gives the date from eight days on.
    - Removed with their tests: `use-node-urgency.ts`, `deadline-conflict-overlay.tsx`, its name in the comment of `write-errors.ts`; `--urgency-badge`, which nothing reads.
    - `expert` (medium).
  - **Stage 2, two levels and the clock.** Failing tests first. User looks at or decides: none.
    - `urgency.ts`, `constants.ts`, `types/index.ts`: `getUrgencyLevel(deadline, allDay, now)` gives `near` (7 to 4 local calendar days), `soon` (3 to 0), `overdue` or none, in an explicit order. `now` is a required argument, in `isPastDeadline()` and `resolveAgingState()` too.
    - New `src/hooks/use-now.ts`: `useNow(moments)` changes at local midnight, 1 ms after the next moment, and on the return to the tab. The next moment is the first after the kept time, not after the clock, so a deadline that arrives already past counts at once. One timer looks at the wall clock at least once a minute (a sleeping computer) and also redraws when the clock was set back.
    - `grid-view.tsx` and each column of `hierarchy-explorer.tsx` call it once, with the shown deadlines and `waitUntil`, and pass `now` on.
    - `bit-card.tsx`: no new colour. `near` blinks slowly, `soon` and `overdue` fast, so until Task 312 tasks due in 4 to 7 days blink too.
    - `use-global-urgency.ts`: the level at render with `useNow`; a Node with `allDone` is left out, Home included.
    - `sidebar.tsx`, `globals.css`: `--urgency-near` (`#ffb02e`), `--urgency-soon` and `--urgency-overdue` (`#ff4b2e`), read from the pills on `grid/home` and `grid/project`. `--urgency-1` to `-3` go here with the dot, their only reader; the blink animations stay until Task 312.
    - `expert` (medium), the clock first.
  - **Documents, with the code:** EXECUTION_PLAN Tasks 310 and 312 (steps of the shown Grid; the tokens) and three register rows; SCHEMA Deadline urgency; SPEC Architecture Decision 6 and the file table; DESIGN_TOKENS token rule 1, rows, "The deadline mark", listings and sidebar example; the rows of Phase 55 mi-4, mi-7 and Phase 57 mi-7 in `Issues_Deferred.md`.
  - **Before the code:** compared again with what Task 314 changed.
  - **Verify.**
    - Unit: every edge between two levels at 00:00 and 23:59, all day and timed, over a month, a year and both New York clock changes; the plan's list of counts; the mark at 0, 1, 7, 8 days and past, both languages.
    - Clock: `GridView`, the Explorer and the dot mounted, only the fake clock moved: midnight, a deadline, sleep, return, a deadline that arrives past, a waiting project whose item's deadline passes; no store read, no timer left. The sidebar drawn at each level.
    - Isolated browser, with the hold file, 1920×960 and 1024×768, before and after: Home, a Grid, the Ideas page, both Calendar views; 4/18 counted from the seeded rows of 사이트 개편; the dot's two colours, off with a finished Home project and on with a new task in it; a card and the dot changing by themselves, the clock started behind the real time.
    - App-lane gate; `expert` at Finish (high).
  - Learnings: React Patterns, CSS / Tailwind, Visual Verification, Testing.
- Review (work plan): 1 the clock's next moment named the wrong case (medium, fix now) → in the plan; 2 clock tests that pass while the screens stand still (medium, fix now) → `GridView`, the Explorer and the dot mounted; 3 the steps and the old tokens depart from the plan (medium, fix now) → the user's yes; 4 no check of 4/18 (medium, fix now) → on the seeded rows; notes → in the plan. "the Calendar's \"today\" marking and Trash's days left do not change at midnight on an untouched screen" (low, older) → the Checkpoint.
- Decision: go-ahead on the work plan, with steps counted for the shown Grid only and `--urgency-1` to `-3` removed in this task (user, 2026-12-26).
- Compared with Task 314 (2026-12-26): it changed no file that this plan changes but documents and the ledger; the plan stands.
- The run stood still from 2026-12-26 03:37 to 05:51 at the usage limit, in stage 1 before its review.
- Review (stage 1): nothing to fix now; "Not read yet" looks the same as "nothing there" (low now) → mi-12; a date in another year shows no year (low, known) → the row of Phase 65 mi-4 names Task 316; "The hook takes one Grid, but the Ideas page's map shows up to four" (low) → Task 312, if that page gets steps.
- mi-12 [Closed, user, 2026-12-26, Tasks 311 and 312] (low now): a card drawn before `useCardCounts()` has answered would show a finished Home project's past deadline as 마감지남 and could start its opening blink; today both arrive in one render, but nothing guarantees it — cause: the hook gives empty maps until its first read — fix: Task 311 reads a missing `nodes.get(id)` as unknown, without urgency, with a test where the counts come after the cards; Task 312 does the same for a task without an entry in the steps, which after a change of the Grid are the former one's until the next read. Both are in the plan.
- Review (stage 2): nothing to fix now; notes (all low): "the screen tests leave out some cases that the work plan names" → added, on both screens; "some document sentences are out of date" → fixed; "aging can show up to 24 hours late on an untouched screen", as SPEC has it → the Checkpoint; "a deadline that arrives already past can be drawn wrong for a moment" (D-DAY before 마감지남, the opening blink) → mi-12, for Task 311; "a return to the tab can redraw the Grid twice" → measured with Task 312's 162 cards.
- Verified on screen (stage 2): ten screens before and after, in which only the dot changed (and "n minutes ago"); the dot at every level and with a finished Home project; a card turning overdue by itself with no request; 4/18 counted from the seeded rows.
- Decision: Task 310 accepted; mi-12 is for Tasks 311 and 312, and the dot in forced colours and its faint amber wait for the sidebar's redraw (user, 2026-12-26).

### Checkpoint
- Changed: the urgency levels, the clock hook and its users (the cards, their aging, the Calendar's dot); the counts of progress and steps, not read by a screen yet; the deadline mark's date; three colour tokens; two unused files gone; SCHEMA, SPEC, DESIGN_TOKENS, the plan, deferred rows.
- Verified: the app-lane gate (5033 tests, lint 0 errors, typecheck, build, `git diff --check`); after it only one test, documents and the ledger changed, that test, typecheck and lint run again; in the browser as the Log says, and by the Finish review with real writes, two tabs and over midnight.
- Please check: the Calendar's dot in the sidebar: amber from seven days before a deadline, red from three days and once it has passed, none for a project with everything done, on Home too. Nothing else has a new look; until Task 312 tasks due in 4 to 7 days blink slowly on this branch.
- Decided without asking: aging that turns by its own days (7 and 14) shows at the next midnight or return to the tab, as SPEC has it, and no longer at any write — undo: add those moments to `getCardMoments()` in `aging.ts`.
- Unresolved: mi-12 → Tasks 311 and 312. Low, deferred to the sidebar's redraw: "the Calendar's dot disappears in forced colours" (older); "the yellow dot is faint", about 1.6:1, the board's own colour. Low: the Calendar's "today" marking and Trash's days left do not change at midnight on an untouched screen (older); "an old design page still shows the three removed levels" (`docs/design-system-preview.html`); "a bright cyan block in the weekly Calendar", not proven, a component this task does not touch.
- Not checked: "the production build in a browser"; "a refused write … the moment in between"; "a computer that really slept"; "a time zone change while the app is open"; touch, and a keyboard drag over midnight.
- Lesson: a colour moved to a new token came out transparent in the dev server until `.next/dev` was removed, as LEARNINGS (CSS / Tailwind) says; the class-name test passed meanwhile → read the computed colour once in the browser.
- Review: stages 1 and 2 in the Log. Finish: nothing to fix now; 1 a check of a test that could not fail (low, note) → fixed | 2 a SPEC sentence too broad (low, note) → fixed | 3 mi-12 names half of the case (low, note) → fixed | the rest under Unresolved.

## Task 311 — The Grid's ground and the project card

### Current state
- Status: Accepted
- Next: Task 312
- Open: mi-15 and mi-16 (for Task 313)

### Log
- Work plan (can be thrown away; branch `phase-67/cards-night`):
  - **Measured** on `grid/home` (1920, `-w1440`, `-w1152`, `/w1024`), `home-node-focus`, `project`, `project-aging-due`: lines, crosses, the three card sizes, marks, tint, check, aging, the lift.
  - **Stage 1, the ground.** User looks at or decides: the user stage, once, at Finish.
    - `grid-view.tsx`: the padding on an outer element; the host inside it carries the top and left line, so the quick-add field keeps its place by percent. No gap. Each cell draws its right and bottom line and its cross. The Grid stands in the screen-language boundary; the heading's fallback is `APP_NAME`. A right-click on the frame opens no menu.
    - `grid-cell.tsx`: the minimum height goes; today's dashed target fills its cell until Task 313.
    - `globals.css`, `parts.css`: `--grid-gap`, `--grid-inset` and the scoped `--grid-node-*` go; the fixed `--grid-node-*` stay for the Explorer's cards. The ring, the open cell and the field on the lines; `quick-add-width.ts` and the catalog's specimens lose the gap.
  - **Stage 2, the project card.** Failing tests first. User looks at or decides: as above.
    - `node-card.tsx`: one component, two presentations. On a Grid: a plain button as large as its cell, `ProjectIcon`, title, progress, the mark (`data-part="due"`, `data-urgency`), `data-done`, `data-aging`, the tint. In the Explorer: today's layout with the new icon and the mark, no progress, no finished look, no blink.
    - One pure function gives what a card shows of its deadline and completion from the Node, its count and `now`. No count: a plain date, no urgency. Everything done: a plain date; the finished look below Home only.
    - `useCardCounts()` is read once by `GridView` and once by the Explorer.
    - The blink: `GridView` fixes, once per opened Grid and only when items and counts are both there, which cards blink. The whole list ends by time, and a card that unmounts leaves it, so one that turns urgent, moves, comes back or arrives later never blinks. No list under reduced motion.
    - Opening: items of the first read do not grow in, though they come after the first drawing (tested with the real `motion`). Under reduced motion no growing, no blink, no lift. The lift moves the card's face, not its press area, over the next cells.
    - `aging.ts`: no filter for a project; tokens for line, faces and dash. The task card keeps its filter.
    - Two smaller forms by container queries on the cell (84 × 90, 56 × 72); in both the `…` has a ground of its own over the mark.
    - `animations/`: the hover and drag scales go.
  - **Stage 3, the tooltip.** Failing tests first. User looks at or decides: as above.
    - `explorer-title-tooltip.tsx` becomes `cut-title-tooltip.tsx`, for both. On a Grid it opens by the pointer on the title and by the focus of the card's stop; it stays inside the window; silent in a drag, with the card's menu open and under a dialog layer (`isDialogLayerOpen`). It takes no pointer events: a click, press or right-click on it reaches the card under it.
  - **Documents and maps, with the code:** DESIGN_TOKENS (token rows, "Responsive Grid Node Tokens", Motion Language, Node Card, Grid Cell); SPEC's sentences on the full-bleed Grid, the space between cells, the tooltip and the blink; the maps' selectors, labels and the scenes `home-w1440` and `-w1152`; deferred rows of Phase 60 mi-6, Phase 64 mi-3, Phase 57 mi-4.
  - **Kept until its task:** the task card's look and its endless blinks (312), the drag's look and spoken words (313).
  - **Verify.** The plan's list for this task, whole. Beside it: the Grid opened with counts held back, switched to another Grid during the blink, a card moved during it; 4 comparisons; the Ideas page before and after. App-lane gate; `expert` after stages 2 and 3 (medium) and at Finish (high). The hold file for each use of the database.
  - Learnings: React Patterns, dnd-kit, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 1 the tooltip takes the presses meant for the neighbouring cards (medium, fix now) → in the plan; 2 "leaves the list when its animation ends" cannot keep a moved card from blinking (medium, fix now) → in the plan; notes → in the plan, but for two: "one `Esc` closes a focus-opened tooltip and hides the path together", "a screen reader hears neither 4/18 nor 마감지남" (SPEC sets the name) → the Checkpoint. "A moved card still shrinks at its origin and grows in at its target, as today" → stays, proposed for Task 313.
- Decision: go-ahead on the work plan by the `expert`'s review, as the user ordered for this run (user, 2026-12-26).
- mi-12, its project card part: a project without a count is unknown, with a plain date and no urgency; a test where the counts come last. Open for Task 312.
- Review (stages 2 and 3, one review, since both change the project card): 1 two greys that `DP-VIS-01` 6 had replaced (medium, fix now) → `--muted-foreground`; 2 two titles open at once, one by the focus and one by the pointer (medium, fix now) → one on the page at a time; notes: open while quick add is used → fixed, a lifted overdue card looks muddy → fixed; "Grid lines run through finished and aged task cards" → mi-14; "the balloon can lie over a toast", "`Esc` does not hold after the focus leaves and returns", "a very fast A → B → A may skip the opening" (not in the app, whose Grid page mounts anew) → the Checkpoint.
- mi-14 [Closed, user, 2026-12-26, Task 312] (low): the Grid's lines run through a finished or aged task card, which is half transparent, and in forced colours a line crosses its title — cause: the cells touch now, and the task card keeps its old look until Task 312 — fix: the new card at full contrast on an opaque ground; Task 312 checks this case by name.
- Verified on screen: 4 comparisons and the plan's list, on a guest whose snapshot was altered on its way for the finished, overdue and midnight states.
- mi-15 [Open, for Task 313] (low, older): a moved card shrinks at its origin and grows in at its target, though it is not new — cause: each cell has its own `AnimatePresence` in `grid-view.tsx` — fix: with the new look of a drag.
- mi-16 [Open, for Task 313] (low): a screen reader hears a project card's title alone, neither 4/18 nor 마감지남 — cause: SPEC makes the title the name of the stop, and the button's content is hidden by it — fix: a description of the stop, with Task 313's spoken words.
- Merged `phase-67/cards` (Tasks 310 and 314 accepted); the gate again: 5054 tests, lint 0 errors, typecheck, build, `git diff --check`.
- Decision: Task 311 accepted with its four proposals, without the user's look at the screen; its cards are seen beside Task 312's at that task's stage (user, 2026-12-26). It counts as no user visual judgment.

### Checkpoint
- Changed: the Grid's frame, lines and crosses; the project card on Home and in a project, in three sizes; the project card of the Ideas page's maps (drawing, mark, aging); the tooltip of a cut title, one part for both; the Grid in the device language; the opening of a Grid (two blinks, no growing in); SPEC, DESIGN_TOKENS, three deferred rows, the comparison map.
- Verified: the app-lane gate on the last code (5056 tests, lint 0 errors, typecheck, build, `git diff --check`); in an isolated browser the plan's list; four comparisons, `grid/default/home` at 1920×960 and 1024×768, `home-w1440`, `home-w1152`, and 13 window sizes for overlap; a production build in the browser by the reviewer.
- Kept differences from the board: the sidebar and so the cells' width; the darker grey; a project with a deadline does not fade; the shade of a project's Grid by its level (Task 279); one line in the focus ring (`DP-VIS-01` 5); dates, drawings and counts from the seed; the check's icon in the small sizes, which runs over its edge on the board.
- Please check: Home and 사이트 개편 at 1920×960 and 1024×768: the lines and crosses, each project's drawing, name, 4/18 and date; a card under the pointer (up by 2px, its `…`); a cut name read whole on the pointer and with the arrow keys; the two blinks when a Grid opens; a finished and an overdue project. The user's window is not prepared yet.
- Decided without asking: the four [proposal] lines of the list in the header — undo: there.
- Unresolved: mi-12 to mi-16. Low: "The launcher is the one exception": closed by `Esc` it gives the focus back but the cut title stays closed until the focus moves; "one `Esc` closes a focus-opened tooltip and hides the path together"; "`Esc` does not hold after the focus leaves and returns"; "the balloon can lie over a toast"; "NEW and the \"Overdue\" pill overlap by 3px" and "two tooltips at once" (a title and another card's Undo), both on the Ideas page, for its phase; "a very fast A → B → A may skip the opening", not in the app. Several demo projects show Folder, since the seed stores icon names without a drawing (`Palette`, `FileText`).
- Not checked: "Safari and Firefox": "Look once in Safari at about 1920×880: the drawing should stay square and centred"; "a real touch device"; counts that arrive after the cards, in the app (by a test only).
- Lesson: four comparisons passed while the title ran over the progress in every window between their heights → measure the text of a card in a row of window heights around each step, not only at the board's sizes. An old section left under a rewritten one passed every gate → read a rewritten document section to its end.
- Review: work plan and stages in the Log. Finish: 1 title and progress drawn over each other between the steps (high, fix now) → fixed | 2 the old "Responsive Grid Node Tokens" still under the new (medium, fix now) → fixed | notes on the focused title, touch, the tint of the `…`, dead CSS, the map → fixed. Fixes, first review: `Esc` over one title opened another (medium, fix now) → fixed, with three notes. Fixes, second review: nothing to fix now.

## Task 312 — The task card

### Current state
- Status: Accepted
- Next: Task 313
- Open: mi-15, mi-16 and mi-17 (for Task 313)

### Log
- Work plan:
  - **Measured** on the board's scenes and `b5-span` A: sizes, forms, lift, NEW.
  - **Stage 1, the rules.** Failing tests first. User looks at or decides: none.
    - `cell-span.ts` replaces `quick-add-width.ts`: the cells that a needed width takes, for the field and the card.
    - New `use-card-spans.ts`: one pass before the paint reads what each task card needs: the wider of title and marks, never the bar, corrected for a card that grows in, a pixel spare. Again on content, language, the Grid's size and `loadingdone`, never on a drag's drawings. The cells are counted at render from the taken ones.
    - New `new-items-store.ts`: id and Grid of what `use-create-item.ts` makes, written before the write; dropped on a refusal, not on an unknown outcome; when the item is in Trash or in another Grid; and by a Grid that is left, for what it has drawn.
    - `use-grid-opening.ts`: urgent tasks blink too.
    - mi-12: until the steps of all its tasks are read a Grid counts as loading, for its opening and focus too; a failed read ends the wait. Later a task without an entry shows no bar.
    - `expert` (medium).
  - **Stage 2, the card.** Failing tests first. User looks at or decides: the user stage, once, at Finish.
    - `bit-card.tsx`, two presentations as in `node-card.tsx`. On a Grid: card, face (it alone lifts and blinks), circle, title, mark, priority (its first letter in the smallest form), bar. Gone: icon, parent colour, `Done?`, `opacity-50`, the aging filter, the endless blinks.
    - One-cell card: the marks start under the circle, and a priority without room takes the next line (A).
    - The circle: a button without a Tab stop, 공통-6 or 메뉴-10, the menu row's write, a few pixels wider to press; nothing while promoting.
    - The shell stays as large as the face, for the ring, the `…` and the menu; only the press reaches the edges of the covered cells.
    - Finished and aging at full contrast on an opaque ground (mi-14; on the board lines show through a neglected card).
    - The `…` on the card's own ground; its two rules in `parts.css` go.
    - NEW (알림-5) on both cards. With a deadline a project's mark moves to the right, under the `…`; small forms keep NEW's dot alone.
    - Tooltip, forced colours, reduced motion.
    - The Ideas page: no icon, the deadline as the mark; the rest stays.
    - `expert` (medium).
  - **Stage 3, checks and documents.** User looks at or decides: as above.
    - DESIGN_TOKENS, SPEC (its file table too), deferred rows, map selectors, new scenes.
  - **Verify.** The plan's list, whole, in an isolated browser under the hold file; 6 comparisons, with `project-bit-focus` and `menu-bit-point` beside them; `b5-span` by eye; one-cell cards at four sizes; 13 window sizes; a touch context; 162 cards; the Ideas page before and after. App-lane gate; `expert` at Finish (high).
  - Kept for Task 313: the drag's look, mi-15, mi-16 (tasks too).
  - Learnings: React Patterns, dnd-kit, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 1 a task card of one cell has no decided form, and 마감지남 runs over its edge (high, fix now) → the user's choice, on a rendered sheet; 2 the ring, the `…` and the menu would leave the card's face (medium, fix now) → in the plan; 3 holding the drawing alone breaks the opening and the focus (medium, fix now) → in the plan; 4 NEW under the `…` on a project with a deadline (medium, fix now) → the mark moves instead, [proposal]; notes → in the plan or its tests.
- Question (user): the form of a task card in one cell. A (recommended): the marks start under the circle, and a priority without room takes the next line; nothing is left out, at the cost of a third line in small windows. B: as A, but a priority without room is not shown. C: the deadline on the card's top edge, where NEW stands too.
- Decision: go-ahead on the work plan, with form A for a task card of one cell, a new project's deadline mark at the right beside NEW (the dot alone in the small forms), and the Grid's colour behind a neglected card (user, 2026-12-26).
- Review (stage 1): nothing to fix now; notes (all low) → fixed: NEW of what lies inside a trashed project, the opening's blink and the wait after a failed read, the width read from a card that fades out. "The `--task-*` tokens must be plain `px` values", "`content` should hold the item ids", "the wiring in `grid-view.tsx` has no test for NEW" → stage 2.
- mi-11, from Task 314: the field that comes back scrolls to its caret, with a test; seen in the browser. It was missing in the work plan and found by the review of stage 2.
- mi-12, its task card part: a Grid waits for the steps of its tasks (stage 1). mi-14: every card stands on an opaque ground.
- Review (stage 2): nothing to fix now but mi-11 (low) → fixed; notes (all low): a drag cancelled by `Esc` → mi-17; "the title's tooltip covers NEW right after a quick add", "a press that slips off the circle opens the window", "WebKit draws no focus ring on the first arrow key after a press" (older) → the Checkpoint; a wrong file name in a comment → fixed.
- mi-17 [Open, for Task 313] (low): the circle pressed, moved just past the drag's distance, `Esc`, and let go over the circle completes the task — cause: the click after a cancelled drag still arrives, on a card's body too, where it opens the window (older) — fix: with the drag, drop the click that follows a cancelled one.
- Review (Finish): 1 the `…` cuts off the end of a title that no tooltip shows whole (medium, fix now) → a title that reaches the corner takes a second cell; its end fades, and the tooltip has it whole; documents out of date (low) → fixed. "two open tabs can show a different state for the same task after the circle is pressed in both" (not looked into) → the Checkpoint.
- Review (fix of 1, first): the title shortened on hover vanished in small windows, its tooltip blinked or stayed (high, fix now) → that fix is gone: the title no longer moves, and the card's shell tells where the pointer is; the loader over the title (medium, fix now) → fixed by the same.
- Decision: the user looks at the stage now, without waiting for the second review of that fix, and looks again only at what it changes (user, 2026-12-26).
- Review (fix of 1, second): "The `…` cuts titles through horizontally on every task card without a deadline or priority" (medium, fix now; the build before the fix has it too), and SPEC says the fade too widely (low) → open, for the user, since it is the second review of these fixes.
- Question (user): on a card without a deadline and a priority the `…` gets no ground, so the title under it stays whole (recommended; shown before and after). What it leaves: with the pointer on the `…` itself, its square covers the tops of the last letters. Asked with the look at the stage.
- Decision: on a new project with a deadline the deadline keeps the top left corner and NEW stands at the right, in place of the other way round, since the left corner is the deadline's (user, 2026-12-26, at the look). Of the seven things to look at the user named no other fault; the aged cards were asked for again. The `…` without a ground on a card without a deadline and a priority: applied as proposed, for the next look.
- Decision: NEW stands at the right only beside a deadline or a date; without one it keeps the left corner, as the board draws it (user, 2026-12-26). In a large cell it is its dot alone beside 마감지남, whose length leaves no room.
- Question (user): 1 the first step of aging on a task's card is too faint (user's remark): A as the board, B a darker grey, C the card loses its white and takes the Grid's colour inside a grey line, which the second step makes dashed (recommended). 2 with the pointer on the `…` of a card without a deadline and a priority: its square lets the letters show through (recommended) or covers them. Both shown on a page of the app's own pictures.
- Decision: B for the first step of aging, a darker grey with a lighter edge; the `…` on a card without a deadline and a priority as shown, its square letting the letters through; the look of the cards is settled (user, 2026-12-26).
- Decision: NEW keeps its word beside 마감지남 too, smaller if needed, since a dot on that card alone looks odd (user, 2026-12-26). It is smaller beside every deadline alike, down to cells of 74px; under that the dot alone, for all.
- Found while showing the Ideas page: its aged tasks had a darker edge than fresh ones, against "the longer neglected, the less it draws the eye" → the ground fades instead, the edge stays light.
- Decision: Task 312 accepted; mi-15, mi-16 and mi-17 are for Task 313, in its plan (user, 2026-12-26).

### Checkpoint
- Changed: the task card of a Grid (circle, mark, priority, step bar, three forms, one to four cells, the form for one cell); NEW on both cards; the task card of the Ideas page's maps (no icon, the mark, aging without a filter); the tooltip of a cut or covered title; the opening's blink for tasks; the wait for the steps; a refused title back at its caret (mi-11); SPEC, DESIGN_TOKENS, seven deferred rows, the comparison map with four new scenes.
- Verified: the app-lane gate on the last code (5097 tests, lint 0 errors, typecheck, build, `git diff --check`); in an isolated browser the plan's list, 13 window sizes, touch, forced colours, reduced motion, 156 cards in the build (opened in 0.11s, before 0.08s, and dragged as before); the 6 comparisons, `project-bit-focus` and `menu-bit-point`; by the reviewers offline, refused and unknown answers, midnight, English, WebKit and Firefox in part.
- Kept differences from the board: those of Task 311; the darker grey text; a task with a deadline does not fade; the first step of aging a step darker and the second on an opaque ground (user); a title takes the cells it needs, where the board cuts it at two; one line in the focus ring.
- Please check: seen by the user in the prepared window on 2026-12-26 and settled there; what came after it was chosen from pictures of the app, but for the smaller NEW beside a deadline and the aged tasks of the Ideas page's map, shown now.
- Decided without asking: a title that reaches the corner of the `…` in one cell takes a second one — undo: `corner` in `use-card-spans.ts`; the count of a trashed project's inside also ends its NEW — undo: `forgetNew` in `use-move-to-trash.ts`.
- Unresolved: mi-15, mi-16 (its words count for tasks too) and mi-17 → Task 313. Low: "a press that slips off the circle opens the window"; "the title's tooltip covers NEW right after a quick add" of a cut title; "WebKit draws no focus ring on the first arrow key after a press" (older); "no tooltip while the pointer is on the part of the `…` outside the title's box"; "two open tabs can show a different state for the same task after the circle is pressed in both", its cause not looked into.
- Not checked: in English and windows under about 1350px, NEW's dot beside Overdue lies 4px over its end (a project made past its deadline; left as it is); "a real touch device"; "a real screen reader"; "Scroll: nothing on the Grid scrolls"; "NEW from a create window opened outside a Grid"; "WebKit and Firefox beyond the wide cards, the circle and the first arrow key"; `pnpm test:db` and `pnpm check:edge`, which the phase runs at its close.
- Lesson: a part that comes up under the pointer (the `…`) takes the pointer's events from what it covers, so a tooltip there blinks or stays → decide by the pointer's place and the box, not by enter and leave. A check that a text "is cut" passed on a box 0px wide → look at the picture at the smallest window too. An open item given to a task by another task's ledger section was missed in the work plan → search the ledger for the task's number at the start.
- Review: work plan and stages in the Log. Finish: 1 the `…` cuts a title (medium, fix now) → fixed | documents (low) → fixed. Fixes, first review: two highs and a medium → that fix replaced. Fixes, second review: 1 the `…` cuts titles without marks under them (medium, fix now) → fixed with the user, by CSS alone and not reviewed again | 2 SPEC too wide (low) → fixed.

## Task 313 — Moving a card

### Current state
- Status: In Progress
- Next: stage 3, the words: the announcements, the move question, a late task's question, the comparison tool's drag
- Open: mi-15 and mi-17 (fixed, seen in the browser), mi-16 and mi-19 (stage 3), mi-18 (proposed for other phases)

### Log
- Work plan:
  - **Measured** first: the three scenes for the lifted card, the origin and the target; `b5-keymove` B and `b5-onto` A from the proposal's source.
  - **Stage 1, the one answer.** Failing tests first. User looks at or decides: none.
    - `grid-dnd.ts`: the collision gives the delete target, else the segment or project under the pointer (never the dragged card), else the cell under the card's first cell; by key always that cell. `nodeInCell` goes.
    - New pure `drop-answer.ts`: `move`, `origin`, `into`, `taken`, `refused` (full, itself, too deep), `trash`, `none` (a task over Home, silent as today; a card or target that has gone). What stands in a cell comes from the data.
    - The facts, read only during a drag: every Node, trashed and archived too, since the server counts them for the depth (by parent links), and the active Bits; Home without its hidden Nodes.
    - New `use-drop-answer.ts`: one answer for the Grid and the path, by context from `GridRuntime`. `endDrag` asks the same function on a fresh read; the Calendar's part stays.
    - `refused` only raises its toast. One `pendingMove` in place of two; 이동 asks again: `refused` raises its toast, a card or target that has gone the rolled-back move toast.
    - mi-17: after a real lift that was cancelled, the click is dropped, until the release or the next press, as `press.ts` does.
    - `expert` (medium).
  - **Stage 2, the signals.** User looks at or decides: the user stage, once, at Finish.
    - New `drag-signals.tsx`, a layer placed by row and column, its parts at their own heights: origin, target, hatching, pill, strip. `GridCell` loses its dashed target. A task's target is as wide as its card will be there, its own old cell counted as free. A project's drawing stays on the lime; over a covered cell the target lies over the wide card.
    - The other cards are not dimmed; a task that refuses fades. Over its origin the card has no shadow.
    - By key the face is lifted by 22 and -20px with its ring and overdue tint, under reduced motion too.
    - Pill and strip stay inside the Grid and over the lifted card: under it the pill, then the strip; on the last row both above [proposal].
    - A segment that refuses shows nothing, and the card over it stays opaque.
    - mi-15: an item that only changed its cell does not animate; the leaving card stays for one drawing, for the focus.
    - `expert` (medium).
  - **Stage 3, the words.** User looks at or decides: as above, the words rendered.
    - The Grid's `accessibility`: each announcement asks the function with its own event's target; lifted, moved, dropped and put back have texts of their own; the first report over the own cell says nothing (tested with the real `DndContext`). Instructions and role description in the device language.
    - mi-16: `aria-describedby` on the deadline and progress, added to the library's id.
    - New `move-question.tsx` on the alert part, as `discard-question.tsx`; keeps `returnToGrid`, closes when the Grid becomes unavailable, in `RedrawnScreen`.
    - The three refusal toasts in the device language. New words as proposals, then in `ko-copy.tsv`.
    - Comparison tool: a step `drag` that holds the card during the capture; three scenes. SPEC, DESIGN_TOKENS, deferred rows.
  - **Verify.** The plan's list, whole; 3 comparisons; app-lane gate; `expert` at Finish (high).
  - Learnings: React Patterns, Radix UI, dnd-kit, Visual Verification, Accessibility, Testing.
- Review (work plan): eight to fix now (medium): the target's width, the spoken place a step behind, the words of the lift overwritten, the lift lost under reduced motion, the instructions replaced by mi-16, pill and strip at the edges, 이동 checking only for room, a dropped click that eats a later one → all in the plan, the notes too. By reading only: nothing was checked on screen. "The same click elsewhere" (the Ideas page, the task window's steps; low, older, not proven) → mi-18.
- mi-18 [Open, proposed for the phases of the Ideas page and the task window] (low, older, by reading): a click can follow a drag cancelled by `Esc` there too — cause: both use the library's plain sensors — fix: as mi-17.
- Decision: go-ahead on the work plan, and the three refusal toasts of a move (full, into itself, too deep) in the device language in place of "today's words" (user, 2026-12-26).
- Decision: the diff approved. The words of the refusals start from settled ones: a full Grid from 빈 칸이 없어요 (메뉴-14), too deep from 이미 가장 깊은 층이에요 (공통-34) (user, 2026-12-26). For the stage: a project with projects inside can be too deep for a target that is not itself the deepest level, where 공통-34 alone would not be true.
- Stage 1 is built: `dropAnswer` for the drop, the path and what stage 2 draws; the three refusals ask nothing; 이동 asks again; mi-17. Nothing of it was seen in a browser: stage 2 looks at it.
- Review (stage 1; by code and tests, the database was off): 1 "a task whose deadline is later than the project's is still asked about, then fails" (medium, fix now; the failure is older) → mi-19; 2 three writes of the drop without a test (medium, fix now) → fixed; 3 nothing checked that the answer reaches the app (medium, fix now) → fixed, with the real drag; both checked by breaking the code. Notes (all low) → fixed: an item trashed during a drag got a date on the Calendar; a false failure when another tab had moved the card there already. For stage 3: "the full-Grid toast lost its counted form". For the Checkpoint: "the 'into itself' toast is almost unreachable"; "a touch drag cancelled by `Esc` can still leave a click" (older, by reading).
- mi-19 [Open] (medium, older): a task due later than the project it is dropped on is asked about, goes, and comes back without a reason — cause: the server refuses such a move (`deadline_exceeds_parent`), and neither SPEC's refusals nor `dropAnswer` name it; a project is not checked by a move (SCHEMA Hook 2) — fix: as the user decides.
- Question (user): what such a drop does. A (recommended): it can go in; after 이동 the deadline question of the edit window asks, and 상위 마감일 늦추기 moves the task and the project's deadline in one call; 취소 leaves both. It is what the edit window does for the same move, at the cost of a second question, only in this case. B: it is refused like a full Grid, with a toast that names the reason; simpler, but the user has to change a date first.
- Decision: A for mi-19: after 이동 the deadline question asks, and its button moves the task and the project's deadline in one call (user, 2026-12-26).
- Decision: the words of that question: 할 일 for 이 할 일; the project by its name alone, without (상위), in its row and in "**{이름}**의 마감일도 함께 늦출까요?"; the button 함께 늦추기 (user, 2026-12-26).
- Question (user): 1 the pair of words for a deadline moved later and earlier, 늦추기 and 당기기 today: 늦추기 and 앞당기기 (recommended), 미루기 and 앞당기기, or 맞추기 for both; it changes 할일창-43, -51 and -52 of Phase 68's window. 2 the question's first sentence, which names 상위 프로젝트 too: "할 일의 마감일이 **{이름}**보다 늦어요." 3 이 프로젝트 becomes 하위 프로젝트. 4 the create and edit windows, which share the question, change with it.
- Decision, in place of the words above (user, 2026-12-26, on rendered pages): 조정 for a deadline moved either way, in both windows: 함께 조정, {이름}만 조정, "{이름} 마감일이 {날짜}로 조정돼요."; the items by their real titles, never 할 일, 하위 프로젝트 or 상위, so Phase 68's window has no group headings and says "짐 싸기 외 4개"; the project's row shows its old date, an arrow and the new one; the titles in a middle tone and the old date lighter and struck through (B; the session had recommended it lighter alone). Set by the session and shown: 새 할 일 or 새 프로젝트 while there is no title, a long title cut, on the same day the time alone after the arrow.
- The question's part is built with it, not committed yet; the create and edit windows change with it. The move of a late task itself (mi-19) comes with stage 3's question.
- Decision: the documents' diff approved, with a "Replaced" note in the real-use DECISION (bundle 5, and by the session the same words in bundle 4) and the question's difference from the board in the comparison tool's README (user, 2026-12-26). The question's code is committed; no reviewer has seen it yet: stage 2's review does.
- Stage 2 is built. Set by the session and to be shown: the strip under the pill where both show; in the first row a card by key is lifted by 10px, not 20, which small windows cut off; both go above where there is no room below, not only in the last row.
- Review (stage 2, on screen, with stage 1 and the deadline question): 1 a size without a token fails a style test, from the question's commit (medium, fix now) → fixed. For stage 3: "the 'too deep' toast can say something untrue" (medium; known) → words of its own. "The plan's acceptance example cannot be followed with 콘텐츠" (low) → names 사이트맵 정리. For the Checkpoint: "the focus is lost when another tab moves the card you are dragging" (low, rare, older cause); "a cut title in the question leaves a gap before the next word" (low). Not tried there, for the next review: a full project or segment, `Alt+T` with a toast showing, a step back during a drag by key.
