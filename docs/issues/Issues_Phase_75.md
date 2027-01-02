# Issues — Phase 75: The Calendar's rules

Branch: phase-75/calendar-rules · Started: 2027-01-01
Session: `cd /Users/jwk/Documents/grid-phase-75 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 360: Phase 67 mi-3 (a tile of a narrow month reaches into the next day).
- Closes in Task 361, for what the pool holds: Phase 64 mi-4 (the built-in Nodes in the pool; the pool itself is Phase 76 Task 370).
- Closes in Tasks 362 and 377, a drop in 364: Phase 71 mi-1 (a step's place); each of its notes becomes a test.
- Closes in Tasks 363 and 364: Phase 67 mi-1 (its tasks and steps).
- Closes in Task 364: Phase 57 mi-9, Phase 60 mi-24, Phase 68 Task 315 mi-2, and of Phase 67 mi-20 the Calendar's late 취소 (its spoken words: Phase 76 Task 375).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 55 mi-1: a task that rewrites a component with a disabled lint rule removes the disable and checks the component in the browser.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- No ledger since Phase 68 records a medium or high defect found in a task after its acceptance, and no task here moves or deletes existing user data: `/advise` is the user's choice.
Gate watch: each failed or passed its time limit once on a loaded machine and passes alone: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…" and three more cases), `grid-view-refused-drop.test.tsx` ("lets a bit…" and "lets a node be dragged again after its move was refused"), `create-dialogs.deadline.test.tsx` ("asks when a parent is chosen, and 취소 brings the parent before it back"), `breakdown-panel.test.tsx` ("renders the Archive confirmation detail…"), `triage-workspace.test.tsx` ("keeps the workspace mounted and focus off BODY…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact"). A failure is compared with these by name, then run again alone. Added at this start: `entry-surface.test.tsx` ("/ with [null] full: 프로젝트 빈 칸이 없어요…"), over its 5 seconds once in the baseline runs, passed in the next run and alone. Added in Task 362: `favorites-drag.test.tsx` ("opens the drawer for what is held on its button a moment…" and "by touch: the open drawer stays open…"), failed once while both halves of the suite, lint and typecheck ran together; alone it passed three times. Added in Task 364: `calendar-page.test.tsx`, over its 5 seconds twice beside other heavy work; its limit is 20 now.
Workflow trial: #32 end-phase: the session removes its own worktree before the deployment check and the close report, so both can be lost with the window — rule: (1) after the merge and before anything is removed, the close session confirms the Vercel production deployment, gives the user the steps of the signed-in check on production (plan archive, Phase 75 shared rules, Production) and gives the full close report; (2) it puts the report on the pull request as a comment, and the trial's result on the issue, before the removal; (3) it lists every worktree and branch of this phase that is to go, extra ones named in this header included, with what is left in each, and removes them only after the user's "ok" to that list, as its very last act, its own worktree last of all; (4) the removal is a script that runs as a process of its own, started detached (`nohup … &`) from the integration worktree, with the script and its log outside the worktree that goes; the session names the path of the log to the user before it starts it, and the script posts what was removed on the pull request and on the issue as its last step — when: the close, after the merge — by: close — worked if: the user has the report and the production check before the window can go, and the pull request shows what was removed
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if a defect is found that only the browser shows: this project has no browser tests, so write its check in this ledger as a candidate
Workflow hold: #33 run-task: a look is drawn in sheet after sheet before the user's own rule for it is asked — open since 2027-01-01 — if the user rules out all options of a look, or reopens a chosen one: ask one question before drawing again, what is wrong in them for this theme or what it has to say at a glance, and write the answer in the task's Log as the rule

Trial #32 against the earlier ones: the rule is that of Phases 73 and 77, nothing changed or dropped; (4) was added at the close, as the newest comment of the issue asks (the removing script of Phase 72 was most likely cut off with the window).

Phase 72 (db, branch `phase-72/undo-restore`, `/Users/jwk/Documents/grid-phase-72`) is open beside this one; Tasks 339 and 340 and its close are left. This phase did not wait for it (user, 2027-01-01). Shared files in `src/`: `src/lib/db/supabase-store.ts`, `datastore.ts`, `src/lib/dev/state-switch.ts` and their tests, at other functions; from Task 362 `snapshot-store.ts` too, where 72 changes `command()`. At that merge `send()` in `supabase-store.ts` conflicts and needs both sides: `write({ key, effects, send: sendRequest, holds, needsRows })` and `command({ key, send: sendRequest, holds })`. The phase that merges second takes `main`, runs `pnpm install` and reruns its full gate. Tasks of this phase and of 72 never run at the same time without the user (plan, "Lanes and phase waits"). All remaining tasks of this phase may run beside 72's tasks (user, 2027-01-01). Task 377 may also run beside 72's close (user, 2027-01-01).
Local Supabase: this phase uses the second database (`screen-grid`, API 54421, database 54422) since before Task 361 (CLAUDE.md, Local Supabase; user, 2027-01-01): `main` merged, `pnpm db:screen` and `pnpm db:reset` run here, seeded with `supabaseUrl: "http://127.0.0.1:54421"`, the app's requests seen going to 54421 alone. Its hold file `/tmp/griddo-local-supabase-screen.hold` is taken for every use (browser checks, `expert` reviews that use the app, the user's window) and let go right after it. Task 360 was checked on the first, under that one's file. Dev server: port 3075.

Unattended run (user, 2027-01-02): Tasks 363 → 364 → 365, by the night order. 364 and 365 stop at "Implemented, awaiting acceptance". The fix of the Saturday tests is taken from `main` by `git cherry-pick -x` (`e97c7e34`, allowed by the order).

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 364 | The item stands on its new day from 함께 조정 on, while the account is still read | a task dropped after its project's deadline | `showTask()` in `use-calendar-drop.ts` |
| 364 | Back or forward with a question open takes it away, and nothing is written | the same, then the browser's Back | the `popstate` listener there |
| 364 | A late refusal asks again only when nothing else is open or dragged; else today's toast | only with a refused save | `canAskLate()` there |
| 364 | When the question before was about a deadline that changed since, it comes again with the new one, also when it would only be moved less far | a second device | `isAgreed()` there |
| 365 | The English of the six new toasts, such as "Cleared the due date of '{name}'" | a date cleared with the device in English | 알림-36 to 41 in `feedback.ts` and the copy table |
| 365 | The 되돌리기 of a project's deadline is not held to the project above it, as its drop is not | a project in a project, cleared, the outer one's deadline moved earlier, then 되돌리기 | `writeDue()` in `use-calendar-actions.ts`, with `parentDeadline: "refuse"` |
| 365 | A task or a step stands on its day again from the press on 되돌리기, while the account is still read | 되돌리기 on a slow connection | `showTask()` in `use-calendar-actions.ts` |
| 365 | A second clear of the same item takes its older toast away | a task cleared, dated and cleared again within 6 seconds | `lastToasts` there |

Order (user, 2027-01-01): Phase 75 is the next app phase after 70. The order of 73 and 76 is open; written so in the plan, SPEC, PROMOTION_MAP and DECISION.

Matched again ("Before Phase 75 starts", 2027-01-01, `origin/main` `85ff0cc1`, by reading): no drift, no change of a task.
- The drag hook: the Calendar's part and `ConflictState` are in `useDnd()` as the plan says. A drop of an item that left the page writes nothing on the Calendar. A Favorite's drag has a `DndContext` of its own (`favorites-part.tsx`), outside the Calendar's. `isDragActive()` reads the flag that `calendar/layout.tsx` sets; the owner that Task 363 makes has to keep setting it.
- The Calendar's page: `layout.tsx` has no `+` of its own any more; its six tests are there.
- The store's `rule`: `{ kind: "rule", table, id, patches(below), isKept(rows) }` in `snapshot-store.ts`; `send` is given `below()`, the base with the earlier pending writes, and `null` sends nothing. `PlaceOption` is beside it in `datastore.ts`; `updateChunk()` still computes the order from the view at the call.
- The Calendar's mark: `use-global-urgency.ts`, read by `sidebar.tsx`.
- Every file, function and copy row that the tasks name exists, and the new files do not. The plan of this phase is unchanged since its flow review but for one row on Phase 74's question windows.
- Tests that a task changes though the plan does not name them: `src/stores/calendar-store.test.ts` (weeks from Monday; Task 361); `calendar-node-creation`, `calendar-drop-target`, `calendar-late-answer`, `calendar-drag-flag` and `pool-collapse` (`src/app/calendar/*.test.tsx`), which name `deadline-conflict-modal` (Task 364).

Start check (#32, part 4): the worktree `/Users/jwk/Documents/grid-phase-70` and its branch, local and remote, are still there; the close session of Phase 70 waits for the user's "ok" to remove them. Not touched.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2027-01-01, app lane): on `85ff0cc1` `pnpm test` failed, twice at the same place: a test of `favorites-drag.test.tsx` (Phase 70, Task 328) that went through three scenes took 4.76 of its 5 seconds alone, went over them in a large run, and the four tests after it failed with it. Split into three tests with the same checks (user, 2027-01-01), a commit of its own; the longest takes 1.7 seconds. With it: `git diff --check` pass; the unit tests 6254 passed (310 files; run as two shards at once, four workers each); `pnpm lint` 0 errors, 3 warnings; `pnpm typecheck` pass. `pnpm build` and `pnpm check:edge` (42 files) passed before the split, which changes a test alone. `pnpm test:db` left out: Phase 72, which owns the local database, is open, and the app lane runs it only at its close (CLAUDE.md, Local Supabase).

## Task 360 — No press on a narrow month changes a day that it was not meant for

### Current state
- Status: Accepted
- Next: Task 361
- Open: none

### Log
- Decision: this task may run beside Phase 72's tasks; the two take turns on the local database by the hold file (user, 2027-01-01).
- Work plan:
  - **Stage 1, the code before the fix, and the drag ids.** User looks at or decides: none.
    - A throw-away browser script (git-ignored, `.txt`): Saturday and Sunday with six items each, four of them projects; every tile pressed at its four edges, dragged 12px away and back with 200ms at both ends, let go; by mouse, and by touch after the hold. It counts the lifts (every press has to lift) and the write requests. Run first on today's code, where it has to write at 1024; if the hold file is taken by then, the old `month-grid.tsx` and `layout.tsx` are put back for that run later.
    - `src/lib/calendar-dnd.ts`: one function makes a drag id from its place (`placed:`, `pool:`, `node-pool:`) and the item's id; `isDraggedFromDay()` stays the one judgement. Used by `node-pool.tsx` (its `DraggableRow` takes the item's id, since `data.id` is the drag id today), `compact-bit-item.tsx`, `day-column.tsx`, `month-grid.tsx`.
    - Tests with the real dnd-kit. Failing first: after Back in the Node pool its task still lifts from the Items pool; only the lifted card is drawn as dragged; the write has the real id. Kept right: a card let go in its own list, in the other one, on its day, in the gap between two days.
  - **Stage 2, what fits, and no scrolling by itself.** User looks at or decides: none (today's tiles, fewer where they do not fit).
    - `src/lib/utils/month-fit.ts` (new, pure): from the width of a day's row and its first four items, how many show and what "+N" says; the room for "+N" grows with its digits, and with no room for a tile "+N" alone counts all. Tests first: 0 to 12 items, tiles and dots mixed, cells of 60 to 300px.
    - `month-grid.tsx`: each day measures its row before paint and with a `ResizeObserver`; tiles, dots and gaps in px, as the function counts them. No clipping, which would cut a dragged tile.
    - `calendar/layout.tsx`: in the month the library does not scroll during a drag (`autoScroll` off, as on the Grid), with a test: in a low window it moved another week under a pointer that had come back.
    - New `month-grid.test.tsx`; `calendar-navigation.test.tsx` gets a `ResizeObserver` and a width.
    - SPEC (`/calendar/monthly`, the file table). The row of Phase 67 mi-3 closes at acceptance.
  - **Verification.** Focused tests and `typecheck` in each stage; each guard taken out once. In the browser, holding the hold file and seeding: the script at 1024, 1152, 1280, 1370 and 1920 wide, and in May 2027 (six weeks) at 1024×768 and 1024×640: no write, and every tile and "+N" inside its day; each item dragged to the day left and right; the same task from either pool onto a day. An `expert` review after each stage and at Finish; the app lane's full gate at Finish.
  - Learnings: dnd-kit, Testing, Visual Verification (helpers).
- Review (work plan): 1 the library's own scrolling still writes a wrong date in a low window (high, fix now) → in the plan, `autoScroll` off in the month; 2 the run on today's code needs Saturday and Sunday full (medium) → in the plan; 3 the script could pass without a lift (medium) → in the plan; 4 `data.id` of a Node pool row is the drag id (medium) → in the plan; 5 most drag tests pass on today's code (medium) → two that fail first added; 6 `calendar-navigation.test.tsx` has no `ResizeObserver` (low) → in the plan. Notes: the week → mi-1; sizes in `rem` → px; "one observer would be simpler" → not taken: a row of its own also holds today's thicker border.
- mi-1 [Deferred to Phase 76 Task 376, user, 2027-01-01] (medium, older; deferred as a calculation, reproduced by the Finish review at 1024×960, 2 of 2): in the week a short drag near the right edge of a narrow window can land on another day — cause: the library scrolls the days by itself during a drag, as in the month — fix: Task 376 (the narrow window): without that scrolling a day out of sight can be reached only by scrolling during the drag.
- Decision: go-ahead on the work plan, with the library's own scrolling off in the month; mi-1 waits for Task 376 (user, 2027-01-01).
- Review (stage 1, the drag ids): nothing to fix now. Notes: no test of the month's drag ids (low to medium) → added, each fails with a wrong id; the icon's prefix untested, a failing drag test could take the next ones down, a drag test did not check that the card was lifted (low) → fixed; Task 376 did not say what has to be true after mi-1 (low) → a line in its acceptance; "A screen reader probably hears the raw drag id" (low, older) → the deferred row of Phase 67 mi-20 (Phase 76 Task 375).
- Browser (2027-01-01), by mouse and by touch after the hold, every press lifted: on the code before the fix at 1024×960 a project of Saturday dragged 12px right and back took Sunday, and the fourth tile and "+2" lay outside their day; on the new code no write and nothing outside its day at 1024, 1152, 1280, 1370 and 1920 wide, and in May 2027 at 1024×768 and 1024×640. Each item went to the day left and right of it, and the same task from either pool to the day under the pointer. In a low window the month stays still during a drag and the wheel moves it. The development switch panel covers a day at the lower right: hide it for such a run.
- Candidate for a browser test (#28): at 1024 wide, with six items on Saturday and on Sunday, each tile pressed at its four edges, dragged 12px away and back and let go writes nothing.
- Trial #28: the check of this browser-only defect is written above as a candidate.
- Review (stage 2, what fits): nothing to fix now. Notes: 1 "A press on "+N" does nothing" (low to medium, older, met more often now) → fixed: it opens the day's list, as the rest of the day does; 2 "A window narrowed during a drag can lose the drag" (low, caused by this change; no date changes) → open; 3 in a very small window (390px, not yet at 640px) the count itself reaches over the edge (low; no date changes) → open; 4 "Long counts are given more room than they need" (low) → open.
- Decision: Task 360 accepted; mi-1, now reproduced, stays with Task 376; Phase 67 mi-3 closes (user, 2027-01-01).

### Checkpoint
- Changed: `month-grid.tsx`, `month-fit.ts` (new), `calendar/layout.tsx`, `calendar-dnd.ts`, the pools' and days' drag ids, their tests; SPEC (`/calendar/monthly`, the file table), Task 376 in the plan.
- Verified: the app lane's full gate on `af54c57e` (6284 tests); the browser checks in the Log, by mouse and touch.
- Please check: nothing needs the user's eye; the month at 1024 wide with a full day shows fewer tiles and the right "+N", and a press on "+N" opens the day's list.
- Decided without asking: a press on "+N" opens the day's list — undo: the `onClick` on the count in `month-grid.tsx`.
- Unresolved: mi-1, deferred and now reproduced. In the Finish review's words: "the empty strip beside the tiles still does nothing when pressed" (low, older); "narrowing the window during a drag drops the drag" (low, caused by this change; nothing is written); "the count reaches over the day's edge in a very small window" (low); "a screen reader is given the raw drag id" (low, older, Phase 67 mi-20); "at 1024 wide with a 32px root font, "May 1" and "Jun 1" reach over their day's edge" (low, older). Of stage 2: "Long counts are given more room than they need" (low).
- Not checked: "No Safari, Firefox or real touch device. Touch was Chromium's emulation"; "Another tab changing a day during a drag: not tried".
- Lesson: a plan's check on the code before the fix writes only where the scene makes it → work out first, by the sizes, at which width and with which items the old code has to fail.
- Review: 1 the week's short drag writes a wrong date (medium, older, note) → mi-1, its words corrected | 2 to 6 (low, notes) → Unresolved.

## Task 361 — What the Calendar holds, and in which order

### Current state
- Status: Accepted
- Next: Task 362
- Open: none

### Log
- Decision: this task may run beside Phase 72's tasks, on the second database (user, 2027-01-01).
- Work plan:
  - **Stage 1, the rules as pure functions.** User looks at or decides: none. Tests first.
    - `src/lib/utils/calendar-list.ts` (new): `calendarRows()` keeps the projects reached from Home through active ones, their tasks and steps: no built-in Node, no idea, nothing under a project on its way to Trash, no endless loop. On them, for Phase 76 too:
      - open tasks: dated ones by moment, equal ones by priority; then undated ones by project and cell, without priority. Projects read each with its own sub-projects after it. Last tie: the id.
      - Past: projects and tasks by deadline, equal ones projects first. Finished tasks: the same order, at the end; on a day after equal open ones. Every task keeps its open steps, a finished one too.
      - search by `comparable()`: projects, then tasks in the list's order; only spaces: everything.
    - `src/lib/utils/calendar-items.ts` (new): the items of each day, as one map; whole weeks from Sunday; the months of a week; the week or month after a change of the view (read from Task 367 on).
  - **Stage 2, one read and today's screens.** User looks at or decides: none (the result at acceptance).
    - `supabase-store.ts`, `datastore.ts` (not named by the plan): `getCalendarItems()`, which nothing calls, gives all active rows at once. Today three readers ask task by task, about 90 ms each in the largest account (a model of the store's read).
    - `use-calendar-data.ts`: a provider in `calendar/layout.tsx` reads once. Kept rows are compared field by field, since each look at the tab fetches new objects; equal ones keep the lists. Past changes only when its end moves (`useNow()`).
    - `use-global-urgency.ts`: no idea counts.
    - `calendar-store.ts`, `month-grid.tsx`, `weekly/page.tsx`: weeks from Sunday.
    - `items-pool.tsx`: the tasks of Past, the other open ones, the finished, each with its open steps; the new search. `node-pool.tsx`: projects by cell, tasks as above, finished ones last, the same search; when the open project is gone it shows the nearest one still there (today it sticks until a reload).
    - `day-column.tsx`, `date-cell-popover.tsx` (not named): their own sorting goes. `inRowOrder()` of the month stays until Phase 76.
    - SPEC's weekly and monthly routes; the store's test and the tests that mount the layout. Phase 64 mi-4 closes at acceptance, for what the pool holds.
  - **Visible without being asked for:** a finished step shows in the Items pool only in a search.
  - **Verification.** The plan's cases; the order against a second rule written from SCHEMA's sentences, on made-up trees that count ties, loops and empty dates; the hook over the real `SnapshotStore`, with a second fetch of equal rows and an optimistic date; the hook's Past at a timed deadline and at midnight, failing without `useNow()`; each guard taken out once. Times on the seed and the largest account in this ledger. In the browser, second database, before and after: both views, an idea dated today, the sidebar's mark, both pools, a drag from each to a Sunday. An `expert` after each stage and at Finish; the app lane's full gate.
  - Learnings: React Patterns, Testing.
- Review (work plan): 1 undated tasks sorted by priority (high, fix now) → in the plan; 2 a fetch at each look makes every row new (medium, fix now) → in the plan; 3 the checks of midnight could pass without `useNow()` (medium, fix now) → in the plan; 4 four orders left open (medium, fix now) → in the plan. Notes: the month of a week (medium, SPEC) → the question below; the stuck Node pool (medium, older), its search, the unnamed tests, `inRowOrder()`, Phase 64 mi-4 → in the plan; "the sidebar's mark and the Calendar can disagree briefly" while a trash is on its way (low, older) → left.
- Question: SPEC opens a month's first week, and goes from a week to the month with most of its days, so January 2027 → week of 27 December → December. Recommended: a week that was not turned goes back to the month it was opened from; once turned, the month with most of its days. Trade-off: one month more to remember. SPEC changes by one sentence, in a commit of its own.
- Decision: go-ahead on the work plan; a week opened from a month and not turned goes back to that month (user, 2027-01-01).
- Review (stage 1): nothing to fix now. Notes: 1 오늘 can be undone by the next change of view (medium, for Task 367) → a line in Task 367; 2 in a few time zones the days of a week begin at 01:00 (low) → fixed; 3 "a week turned away and back counts as not turned" (low) → accepted: it is the same week; 4 the second rule never checked projects, 5 nor the days (low) → both added.
- Times of one run of each function: on the seed's size (25 Nodes, 194 Bits, 81 Chunks held) under 1 ms together; on the largest account (500, 2,486, 4,964) the rows 2.2, what can be past 0.4, the lists 0.2, the days 4.6, a search 0.6 ms.
- Browser (2027-01-01, second database): both views from Sunday; the Items pool begins with the overdue task, holds no idea (177 rows before, 169 now) and ends with the finished; no built-in Node (7 icons before, 5 now); a task and a project dragged from their pools to Sunday 27 December each wrote that day once. With an overdue idea as the only date, no day had it and the sidebar had no mark; with an overdue task it had.
- Review (stage 2): 1 after midnight the month kept yesterday as today, since equal rows redraw nothing any more (medium, fix now) → fixed, both views follow `useNow()`, and the week, which never moved its mark, too. Notes: 2 no test held the provider in the layout, 3 nor the first week after a load (low to medium) → a test of the whole page over the real store; 4 "Back follows the old path after a project is moved" (low, older), 5 "A list that changes order during a drag moves the lifted card away from the pointer" (low; the day is right), 6 "Day keys do not follow a change of the computer's time zone" (low) → open; 7 the SPEC sentence on month and week apart → staged apart.
- Review (Finish): nothing to fix now; in the browser an idea's steps, a drag of a step, touch, a refused trash of the open project, sign-out and midnight held. Notes: 1 to 3 → Unresolved; 4 the open notes of stage 2 missing from the Checkpoint → there.
- Decision: Task 361 accepted; the SPEC sentence on month and week approved; Phase 64 mi-4 closes for what the pool holds (user, 2027-01-01).

### Checkpoint
- Changed: `calendar-list.ts`, `calendar-items.ts` (new), `use-calendar-data.ts` with its provider in `calendar/layout.tsx`, `use-global-urgency.ts`, `calendar-store.ts`, both pools, the week, the month, the day's column and list, `getCalendarItems()`, their tests; SPEC (both routes), Tasks 367 and 370 in the plan.
- Verified: the app lane's full gate on `6f21f10a` (6355 tests); the browser checks in the Log and of the Finish review.
- Please check: the week and the month begin on Sunday; the Items pool begins with what is due first; no idea and no Inbox or Archive in the pools.
- Decided without asking: a finished step shows in the Items pool only in a search — undo: the filter of `steps` in `leftList()`. A finished task's open steps stay with it — undo: the same place. Search results keep the list's order — undo: `searchRows()`. The Node pool goes to the nearest project when the open one is gone — undo: `path` in `node-pool.tsx`. Today's mark moves at midnight, planned for Phase 76 — undo: `useNow([])` in the two views.
- Unresolved, all low, none writes a wrong date: "The week's title names the wrong month in some weeks" (31 January to 6 February is headed January; Task 367); "After Saturday midnight an open week stays on the old one" (older); "A double click on a project in the Node pool goes two levels in" (older, Task 370); "Back follows the old path after a project is moved" (older, Task 370); "A list that changes order during a drag moves the lifted card away from the pointer"; "Day keys do not follow a change of the computer's time zone".
- Not checked: "Signing in directly from one account to another while the Calendar is open"; "The time to draw and scroll the Items pool with an account of the largest size"; "Safari, Firefox and a real touch device"; "`test:db` and `check:edge`, which the plan leaves to the close".
- Lesson: keeping equal rows equal took away a redraw that something else lived on (today's mark) → when a list stops being made again, look for what was drawn new only because of it, and cross midnight with the page mounted.
- Review: 1 undated tasks by priority, 2 rows new at each fetch, 3 midnight proven by nothing, 4 orders left open (high to medium, fix now, plan) → fixed in the plan | 5 yesterday marked as today (medium, fix now) → fixed (`6f21f10a`) | the low notes → Unresolved.

## Task 362 — The store places a step as its request goes out

### Current state
- Status: Accepted
- Next: Task 377
- Open: none

### Log
- Decision: this task and all later ones of the phase may run beside Phase 72's tasks (user, 2027-01-01).
- Work plan:
  - **Stage 1, the rule.** User looks at or decides: none. Tests first.
    - `step-place.ts`: `neighbourByDate(steps, id, waiting)` gives `{ after }`, or `null` when no row moves. `stepOrder()` is built on it and keeps its results.
  - **Stage 2, the store.** User looks at or decides: none. Tests first.
    - `datastore.ts`, `schema.ts`: `place` takes, beside `{ after }`, `{ by: "date", waiting }`: the steps whose own date still waits, as known at the call.
    - `supabase-store.ts`, `updateChunk()`: the order becomes a `rule` effect, computed from the rows below. By date, the neighbour is chosen again from `below()` as the request goes out; from then on the view and the verdict use what was sent, "no place" too. No row moves: no `p_place`. `{ after }` only shows by this path: it is always sent and waits for no read.
    - `snapshot-store.ts` (not named by the plan): today a write goes before the read that an unknown outcome of the earlier one starts, so a neighbour would come from old rows. The store remembers the chain keys of writes that ended unknown, or refused with a read after it; again when a timed-out request ends; a read that arrives, or a reset, clears them. A date with its place whose keys are among them is queued, starts a read if none is on its way, and waits for it before its send, one time limit at most, within its own two. Still behind: not sent, it ends as a failed write.
    - `snapshot-store.ts`: an answer does not bring back a row that was in the base as the request went out and is gone now (another tab turned the task into a project); one read follows. For every write.
    - `use-chunk-actions.ts`: the option's type.
    - Documents: SCHEMA (A step's place with its date, The client), SPEC (Decision 19, Write feel with the difference from Favorites, the file table), the plan (the files of this task, the `saas-snapshot` row).
  - **Settled, not asked:** a date whose place cannot be known is not sent alone, since SPEC saves both or neither (user, 2026-12-31). The exception of two places with the first refused (user, 2026-12-28) ends: the second shows right at once.
  - **Verification.** `supabase-store.place.test.ts`, real store, a server that commits and answers apart, whose answer carries the task and project too: every case of the plan's list, each rule proven once by taking out its line. Reads are held open, and nothing may have gone out yet. A delete on its way: applied, refused, unknown, its read failing and then a new one. Two places: the first refused, late, unknown; then what the server holds. Another task's lost write delays nothing; the account left while a date waits for the read; the Undo of a staged placement brings its candidate back. A random run, the same each time, on 3 to 6 steps with gaps, equal numbers and empty dates, against SPEC's rule written a second time, counting how often each case was met. Calls without a place: the present suites. An `expert` after stage 2 and at Finish; the app lane's full gate. No browser check: nothing calls it yet. The database suites run at the phase close.
  - Learnings: Testing, Planning.
- Review (work plan): 1 no new read after one that failed, 2 rows behind for the whole account instead of one task, 3 three moments of it left open, 4 two tests that would pass on wrong code (medium, fix now) → in the plan; 5 `{ after }` is always sent, 6 the question was settled already (low, fix now) → in the plan. Notes: the read after a dropped row, "no place" kept as sent, the unnamed files → in the plan; "a waiting step whose own date then fails leaves the other one wrong" (low; follows from SPEC) → Task 377; a step that arrives after the call and is being deleted here "can still be named" (low, very rare) → left.
- Decision: go-ahead on the work plan (user, 2027-01-01).
- Stage 1 committed. Stage 2: 27 new tests failed on the old code first; each guard was taken out once in copies of the code, and a test failed each time. Two lines that nothing needed went out again (no read for a write that was given up; the mark at the time limit, since the end of the request sets it).
- Review (stage 2): nothing to fix now; a random run of its own (2,500 rounds, several requests open at once) found every place right. Notes, all low: 1 a late answer can bring back a step that was made and deleted meanwhile, 2 a date does not wait for a new step without an answer → Task 377 in the plan; 3 the SPEC sentence too wide for refusals → corrected; 4 five wrong versions that no test noticed, so "each guard" above was too much said → tests for four, the fifth (a rejected read) left: the account screen replaces the app; 5 the random run compared the server with itself at its end → it compares before the read; 6 "after a dropped connection the read can come before the lost write commits" (very rare, the store's known limit) → left.
- Review (Finish): nothing to fix now; 27 wrong versions all caught, and the old and the new store alike in 1,500 random runs of ordinary writes. Notes: 1 the merge with Phase 72 conflicts in `send()` → the header; 2 a date can fail while other writes keep restarting the read → Unresolved; 3 the date that extends its task was not answered in its test, 4 a third cause missing in the SPEC sentence → both fixed.
- Decision: Task 362 accepted (user, 2027-01-01).

### Checkpoint
- Changed: `step-place.ts`, `updateChunk()` in `supabase-store.ts`, `snapshot-store.ts`, the option in `datastore.ts`, `schema.ts` and `use-chunk-actions.ts`, their tests; SCHEMA (A step's place with its date), SPEC (Decision 19, Write feel, the file table), the plan (Task 362's files, Task 377's verification, the `saas-snapshot` row).
- Verified: the app lane's full gate on `d0ffe2f9` (6407 tests, in two halves; the second passed when run again, see Gate watch); after it one test and one SPEC sentence changed, with that test file, lint and typecheck run again.
- Please check: nothing on screen; no caller until Task 377.
- Decided without asking: an answer of any write brings back no row that has gone meanwhile, and one read follows (the plan asked for the test) — undo: `withoutGone()` in `snapshot-store.ts`. `{ after }` shows by the same rule, so the limit accepted on 2026-12-28 (two places, the first refused) is gone — undo: the `rule` effect in `updateChunk()`.
- Unresolved, all low: "a date can fail although the reads answer", when other writes keep finishing during the read (very rare; it goes back and is told); "after a dropped connection, the read can come before the lost write is saved" (very rare, older, the store's known limit). For Task 377, in its plan entry: a step made and deleted while a place is on its way can come back from the late answer until the next read; a date does not wait for a new step without an answer.
- Not checked: "The real `update_chunk()` and the database suites, which the plan leaves to the phase close"; "Inbox commands and Undo were not part of the side-by-side run" (read, and covered by the present tests).
- Lesson: a check that takes guards out showed "a test fails" for all of them while one test failed already without any change → such a check runs the unchanged code first and stops when it fails.
- Review: no finding to fix now in the two code reviews | the plan's review: 6, fix now → fixed in the plan | the notes → fixed, in Task 377's entry, or Unresolved.

## Task 377 — A step's date and its place in one save

### Current state
- Status: Accepted
- Next: Task 363
- Open: none

### Log
- Decision: this task may run beside Phase 72's close (user, 2027-01-01).
- Side effect: a search of `.env.local` printed the two local OAuth secrets (GitHub, Google; development apps) into this session's output. Nothing of it is in Git. The user was told; new secrets are the user's to set.
- Work plan:
  - **Stage 1, the queue.** User looks at or decides: none. Tests first.
    - `step-queue.ts`: `give()` takes a step's date with the mark of `choose()`, its reader, its write, whether it takes a place, and what to do at its end (saved, refused, replaced). One choice waits for each step: a newer one or a clear replaces it; the stored date chosen again, typed or at the window's close takes it back; after 취소 or a refusal line the older one shows and goes. A cleared time keeps the place of the waiting date it replaces.
    - At once: a date without a place (a clear, or one that a move by hand overtook). Also one for which no row moves, but only while no other date waits and every write of the task's steps has a known answer. Every other one goes with `{ by: "date", waiting }`, tracked, in the order chosen, once no hold, new step, delete or press is left; the press is asked of the window open then. Two may be on their way; the store keeps their turn.
    - `track()` counts several calls; a new step takes its number inside `follow()`, after them (`lastPlace` stays).
    - It sends without a window. A step or task that is gone, or an account that was left, ends the choice without a word.
    - It says what each step shows until the answer: for a window opened again, and Task 364.
    - `forget()`, `saved()`, `stepOrder()`'s use and the order after a date go.
  - **Stage 2, the task window.** User looks at or decides: none (the result at acceptance).
    - `use-step-dates.ts`: both saves give to the queue. A date that moves its task's deadline carries the place, is judged again as it goes, and counts in `waiting-due.ts` from then.
    - `use-promote-bit.ts`, `use-move-to-trash.ts` (not named by the plan): what waits goes first, without its place.
    - `chunk-pool.tsx`: slide and mark for rows that move one after the other; the view follows the chosen row, not the focus; a refusal ends the mark.
    - 알림-23 goes: `create-refusal.ts`, `feedback.ts`, `copy-table.test.ts`, the copy table.
    - PLANNING_STANDARD §6, SPEC's file table, Phase 71 mi-1 in `Issues_Deferred.md` (a drop stays with Task 364).
  - **Settled, not asked:** while a date with a place is on its way, a new step (shown faint, as today) and a delete wait for its answer.
  - **Known limit:** a waiting step whose own date then fails can leave another beside it in the wrong place (Task 362; low). The old code did not have it: its one order came after every answer.
  - **Verification.** The fake server of `supabase-store.place.test.ts` becomes shared: it also creates, clears, and refuses an incomplete order and a missing step. On it `step-queue.store.test.ts` (new, real queue and store) runs the plan's list, each case proven once by taking out its line, the unchanged code first. `chunk-pool.dates.test.tsx` uses it too: each hold before and during, a list scrolled before the choice, a time closed by a drag, requests counted. In the browser, second database under its hold file: the acceptance by pointer, key and touch at both sizes; each way to close with a date waiting behind a delayed delete; two places, the first refused; the order read from the database; dates, deletes, new steps and reorder before and after. An `expert` after each stage and at Finish; the app lane's full gate.
  - Learnings: React Patterns, Radix UI, Testing, Planning.
- Review (work plan): 1 a date sent without a place can stand wrong for good after a refusal, 2 the moved row can slide out of view, 3 promotion or Trash loses a waiting date, 4 a cleared time loses the place of its new day, 5 a fake server that would pass wrong code, 6 a typed time must keep the moment its window closed (medium, fix now), 7 an older date under a newer one (low, fix now) → all in the plan. Notes, low: the mark after a refusal, the press of a reopened window, replaced dates, 함께 조정 judged again, Task 362's note → in the plan; "three or more places sent together on a slow line: the store gives up what is unsent after 30 seconds" and "a typed time that the server refuses at the close also loses the older date it replaced" → left; the date's small window "may jump" with its row (not proven) → looked at in the browser.
- Decision: go-ahead on the work plan (user, 2027-01-01).
- Stages 1 and 2 were built as one change, since the queue's only caller is the window and neither compiles without the other; one review covers both. The queue's tests ran first on the real store; each guard of it was taken out once in copies of the code, and a test failed each time. `chunk-pool.dates.test.tsx` keeps its own fake account, which now takes the place as the store does, since the shared server needs fake timers. `stepOrder()` had no caller left and is gone.
- Review (stages 1 and 2): 1 a date that moves no row could stand wrong for good after an order by hand that came late, or a pull that was refused (medium, fix now) → it goes by the store's rule too; a row can then move under an open small window when an earlier write is refused. Notes: 2 no test held the promotion and Trash wiring (medium) → tests; 3 lines of the window without a test (low) → tests for the time typed back, the yes, the slide; the scroll and the focus are looked at in the browser; 4 a project's Trash lost a waiting date (low) → fixed, an archived project's not; 5 "a toast can name a step the user has just deleted" (low, very rare), 6 "`run()` has no answer to a rejected read" (low), 7 "a date can outlive a sign-out", into the same account alone (low) → left; 8 two rules missing in SPEC (low) → written.
- Browser checks (second database, own test account; the order read from the database each time): the acceptance by pointer, key and touch at 1920×960 and 1024×640, one request for each date; a list scrolled to its end follows the row; a date waiting behind a slow delete goes after `Esc`, a press outside, Back and a typed time; the window has no `×`; two on their way with the first refused; a new step, a delete and a drag while one is on its way; a clear; Trash with a date waiting. The date's small window moves about 30px with its row while it fades out (low). Not compared with the old code side by side.
- Review (Finish): nothing to fix now; about 32,000 random rounds on the real queue and store found no step wrong when its date was saved. Notes, all low: 1 the known limit is new with this task → said above; 2 with a project's Trash a second waiting date goes out after it, no harm found → left; 3 the same date given twice → mi-2; 4 "a date given during a promotion can be lost" → left; 5 the SPEC sentence too wide → corrected.
- mi-2 [Closed in Task 364 (user, 2027-01-02)] (low): a date equal to one that is on its way is dropped by the queue, and the refusal of the first is then told to nobody. The task window cannot meet it (`choose()` takes back first); a drop on the Calendar needs the same guard. In Task 364's plan entry.
- Decision: Task 377 accepted (user, 2027-01-01).

### Checkpoint
- Changed: `step-queue.ts`, `use-step-dates.ts`, `chunk-pool.tsx`, `use-promote-bit.ts`, `use-move-to-trash.ts`, `step-place.ts` (`stepOrder()` gone), `create-refusal.ts`, `feedback.ts` and the copy table (알림-23 gone), their tests, a shared fake server (`step-server-test-utils.ts`); SPEC, PLANNING_STANDARD §6, `Issues_Deferred.md`, Task 364's entry.
- Verified: the app lane's full gate on `64bd802e` (6448 tests in two halves, lint, typecheck, build, diff check); only documents changed after it. The browser checks in the Log.
- Please check: in the window, the third step's date to 26 (달력에서 고르기…): it slides to second and is marked; then a time for it, by which it takes its place as the small window closes.
- Decided without asking: what waits is sent without its place before Trash or a promotion — undo: `sendWaitingDates()` in the two hooks. A new step and a delete wait for a date with its place that is on its way — undo: `track()` in `StepQueue.send()`. A date that moves no row waits while another waits or a write has no answer — undo: `isSettled` in `sendWhatMay()`.
- Unresolved, all low: the known limit of two dates, the first placed beside one that is then refused; "a toast can name a step the user has just deleted"; "`run()` has no answer to a rejected read"; "a date can outlive a sign-out" into the same account; an archived project's waiting date is lost without a word; "a date given during a promotion can be lost"; the date's small window moves about 30px as it fades.
- Not checked: "the real `update_chunk()` and the database suites" run at the phase close (the browser checks met the real function); "no test joins the window, the queue and the real store"; the side-by-side comparison with the old code that the plan asks for: only the new code was run in the browser.
- Lesson: (skill) a search of `.env.local` for addresses printed its secrets → name the exact keys wanted, never a prefix.
- Review: the plan's 7, fix now → in the plan | the code's 1 (medium, fix now) → fixed (64bd802e) | promotion and Trash without a test (medium, note) → fixed (64bd802e) | Finish: none to fix now.

## Task 363 — A drop on the Calendar, judged apart

### Current state
- Status: Accepted
- Next: Task 364
- Open: none

### Log
- Work plan: one stage, since the rule has no caller without the hook. User looks at or decides: none (the result at acceptance).
  - **The rule,** tests first. `src/lib/utils/calendar-drop.ts` (new, pure): from the item, the target (a day, or the left list with whether the card came from a day) and the live rows it gives `none`, `own-day` (apart, for Task 364's `takeBack()`), `clear`, `refused`, or `day` with the new date, the parent to ask about and the rows to pull; both can be there.
    - With a time it keeps it; without one, a leftover `time_all_day` included, it gets the day, all day. Its own day is the same local day, so that the second 01:30 of a repeated hour is not written. Nothing to clear gives `none`.
    - A project asks about no parent; a task is held to its project, a step by `judgeStep()`; the rows to pull by `listPull()`.
    - The live rows are what the Calendar holds (`calendarRows()` over `getCalendarItems()`), read as the card is let go.
    - "The new day with its own time" stands in `pull-deadlines.ts` too: one function for both, in `deadline.ts`.
  - **The owner.** `src/hooks/use-calendar-drop.ts` (new): the drag and today's question with `ConflictState`. One call or none; a date always with its all-day flag, in the old window's yes too; a clear as today. `refused` shows 알림-42 in the device's language. Until Task 364, as today: a step that has to ask opens the old window; a task is sent and refused by the server; what is later inside is not asked about; a step takes no place.
  - **Out of `use-dnd.ts`:** the Calendar's part. The sensors of both hooks move to `src/hooks/use-card-sensors.ts`. `calendar/layout.tsx` uses the new hook and goes on setting the flag that `isDragActive()` reads.
  - **Words:** 알림-42 in `feedback.ts`, `copy-table.test.ts` and the copy table, with its English: "Couldn't move the date of '{name}' past the project's due date".
  - **Documents:** SPEC (the week's drop, the toasts, the file table); what is left of Phase 67 mi-1 in `Issues_Deferred.md`.
  - **Verification.**
    - The rule: the plan's table by name, then a second, separately written rule on made-up accounts, with a count of each answer; a zone that changes its clock (`inZone()`); an all-day date ends there as in `deadline.ts`.
    - The hook: the Calendar's cases of `use-dnd.writes.test.ts` move, with whole rows, and each that writes nothing writes when dropped a day later. An undated step's yes sends the day, all day. An item trashed, finished, moved or dated during the drag; a change this tab has not read (one request, its refusal told); an account left.
    - `calendar-drag-sources.test.tsx` runs the real hook; the five page tests fake the new one. The Grid's cases stay. Each guard that protects a date is taken out once.
    - In the browser, second database under its hold file, both views, mouse and touch (a script of its own): a task and a step without a date, a task at 15:00, a step past both deadlines with its toast in both languages, a day to a pool, a Favorite let go on a day, a drag on a Grid; requests counted, rows read from the database.
    - An `expert` once it is built and at Finish; the app lane's full gate.
  - Learnings: dnd-kit, Testing.
- Review (work plan): 1 the old window's yes could still save 00:00 as a time, 2 moved "writes nothing" tests would pass on wrong code, 3 `none` covered its own day too (medium, fix now) → all in the plan. Notes, low: the repeated hour, a second clear, a change not read yet, the leftover flag, SPEC's toast table, `conflictState` left in `grid-runtime.test.tsx` → in the plan or done with the code; "two ends for an all-day date (older)", an hour apart on days of 23 and 25 hours → left; tasks and steps dropped before this change "keep 00:00 as a time and will carry it to each new day" → told to the user, left as they are.
- Decision: go-ahead on the work plan, with the English of 알림-42 and the older 00:00 left as they are (user, 2027-01-01).
- Built as one change; each of 18 guards was taken out once, and a test failed each time.
- Browser (2027-01-02, second database), in the week and the month, by mouse and by touch, every press lifted, each request counted: a task and a step without a date got the day, all day; 15:00 stayed on the new day; its own day sent nothing; a step past both deadlines sent nothing and said why, in Korean and English; a step past its task's alone asked, and yes moved both in one call, all day; a project of a day let go on a pool lost its date. The rows in the database agree. A Favorite let go on a day gave no date, but left the Favorites, which is the rule of Phase 70 (SPEC Favorites, "letting go there removes it"); SPEC Calendar says "writes nothing" of it. A Grid's card moved by mouse and touch as before.
- Review (the built code): nothing to fix now. Notes: 1 a step's date that still waits in the queue "can overwrite a drop" (low to medium, older, rare), 2 `calendarDrop()` "judges only the stored rows" (low) → both Task 364's, the second written into its entry; 3, 4, 6 test gaps (low) → tests; 5 "`overTargetId` in `useDnd()` has no reader any more" (low) → left, for a task that changes the Grid's drag; 7 "a time that the clock skips is changed for good" (low, older, not in Korea) → left; 8 the refusal on the day a project is due at a time, until Task 364 → as planned.
- Gate (2027-01-02, a Saturday): diff check, lint, typecheck and build pass; unit tests 6411 passed, 74 failed, all in the five files that the night order names (user, 2027-01-02). 59 do not find `일주일 뒤` or `In a week`; the other 15, in the same files, fail on another line (a question or 시간 not found), which the order's words do not cover and whose cause was not looked into. The code before this task fails the same 74 today, and with the clock two days on, a Monday, the five files pass (214). Their fix was not on `origin/main` yet, so they are left alone.
- Review (Finish): nothing to fix now; the acceptance seen on screen. Notes, all low: 1 SPEC "says two opposite things about a Favorite let go on a day" → proposed to the user; 2 "after "Cancel change" in the old question, the focus is on `body`" (older) → Task 364's entry; 3 "a task dropped past its project gets a toast without the reason", until Task 364 → as planned; 4 `overTargetId` of `useDnd()` → left.
- Decision: Task 363 accepted, with the 74 Saturday failures known; a Favorite let go on a day of the Calendar leaves the Favorites, and SPEC says so (user, 2027-01-02).

### Checkpoint
- Changed: `calendar-drop.ts`, `use-calendar-drop.ts`, `use-card-sensors.ts` (new); `use-dnd.ts` (the Calendar's part gone), `calendar/layout.tsx`, `deadline.ts`, `pull-deadlines.ts`, `feedback.ts` and the copy table (알림-42), tests; SPEC, `Issues_Deferred.md`, Task 364's entry.
- Verified: the gate on `9d8ff025` as in the Log, the five Saturday files apart; the browser checks in the Log.
- Please check: nothing needs the user's eye; on the Calendar a task without a date, dropped on a day, stands there without a time.
- Decided without asking: the older question keeps its words while it fades — undo: `closed()` in `use-calendar-drop.ts`. An item whose date another tab cleared sends nothing when let go on a pool — undo: the date's check in `calendarDrop()`.
- Unresolved, all low: "`overTargetId` in `useDnd()` has no reader any more"; "a time that the clock skips is changed for good" (not in Korea); a step's date that still waits in the queue "can overwrite a drop" (low to medium, older, Task 364).
- Not checked: "a switch to another signed-in account"; "a window narrower than 1920"; "No test joins the hook with the real store"; the Saturday files' repair.
- Lesson: in zsh a list of files in one variable is one argument, and vitest without a match ends with 0 → read the number of tests, not the exit code alone, before a guard counts as proven.
- Review: the plan's 3 (medium, fix now) → in the plan | the code: none to fix now | Finish: none to fix now.

## Task 364 — What a drop asks

### Current state
- Status: Accepted
- Next: Task 365 acceptance
- Open: none

### Log
- Work plan: two stages. User looks at or decides: none in either (the result at acceptance). Tests first.
  - **Stage 1, a date that waits, and the rule.**
    - `step-queue.ts`: what the steps of every task show, as one map to subscribe to. A date can have a check of its own, run once: until it ends, that date alone waits and counts as undated; its end goes, or says something, only while this very date still waits. Trash does not wait for it, a promotion does.
    - `waiting-due.ts`: the same for a task whose answered question still reads the account; it shows until the answer. The `×` of a task ends it (`use-calendar-actions.ts`).
    - `use-calendar-data.ts` draws by both, and gives the stored rows too, by which is judged.
    - `calendar-drop.ts` takes what the item shows. The day it shows: nothing. When what comes out, day and time, or no date, is stored already while another waits: `back`, and that one is taken back (mi-2, 363's review).
    - A step's day or clear goes through `stepQueue()`, a day with its place. The task window's `give()` moves to `src/hooks/give-step-date.ts`, for both.
    - `state-switch.ts`: a forced `deadline_exceeds_parent` for `updateBit` and `updateChunk`.
  - **Stage 2, the questions.**
    - `use-calendar-drop.ts`: `useDeadlineQuestion()`, then `PullWindow`; each closes with its press. The item gone closes it; one that fits by then is saved; a step past its project too gets 알림-42.
    - A yes that moves the parent reads the account first, the item on its new day meanwhile. Then, in this order: it fits, saved alone; the parent's deadline is the one shown, or one that a step gave it from this tab, sent; else asked again, the answer about what is inside kept. One call, `report: false`.
    - A step's drop is judged once its task's own waiting date has gone.
    - Asked again, after the read or a refusal, only when the page is open and no layer, question, drag or promotion is; else a toast (`tellDeadlineFailure()`). With a newer date of the same item only what was to move along is told.
    - `swallowSecondPress()` at the last place of the pointer; keys by `dropUnseenAnswers()`. A step in the history takes the question away unanswered.
    - Focus, when nothing has it: the card that was lifted (`data-drag-id`), else the item on its day, else that day's button.
    - `calendar/layout.tsx`; `deadline-conflict-modal.tsx` goes, with its mocks. `bit-detail-popup.tsx`: a date of its own that a drop replaced no longer shows. SPEC, `Issues_Deferred.md`.
  - **Left to Task 365:** the `×` of a step, which still writes past the queue.
  - **Verification.** The second rule of 363 gets what shows. The plan's list on the hook; on the real store and queue one request for each answer, and in the gap between a yes and its request each other action: clear, drag back, a second drop, Trash, promotion, the page left; two waiting dates of one task, one of them checked. The page with real dnd-kit: question, 취소, focus, a second press. Each guard taken out once. Browser, second database under its hold file: the plan's list. An `expert` after each stage and at Finish; the app lane's full gate.
  - Learnings: React Patterns, Radix UI, dnd-kit, Testing.
- Review (work plan): 1 reading the account inside the queue's read loses another step's date (high), 2 and repeats the read and holds others up, 3 a date taken back still counts as the newest, 4 a task's `×` during the read, 5 a step judged by its task's older date, 6 two rules for a changed deadline (medium), 7 to 10 the question after the read, older answers, the time of a stored date, the place of a release after a scroll (low), all fix now → all in the plan. Notes, low: Trash does not wait for a task's read, and "a failure toast follows" → made silent; the task window opened during the read "shows the old deadline" → left.
- Decision: go-ahead on the work plan by the night order: nothing to decide, every finding taken in (user, 2027-01-02).
- The usage limit stood the run still from about 00:45 to 02:00.
- Stages 1 and 2 were built as one change with one review, since a date that waits has no caller without the questions. Each guard was taken out once in copies of the code, and a test failed each time, but for `isAgreed()` in `answerInside()`: the check after the read does the same.
- Taken in beside the plan: a step's `×` takes back the date that waits, not left to Task 365; the newest deadline of a task is one map for the task window and the Calendar.
- Browser (second database, in the week and the month, drops by mouse and touch, answers by mouse, touch and key (no key moves a card here until Phase 76 Task 375), 1920×960 and 1024×640, Korean and English; requests counted, rows read afterwards): the three cases of the acceptance, each answer and each way to give up, the focus on the card afterwards; the order of the steps in the task window; a deadline moved in another tab before the answer and before the server's, and an injected refusal, each asked again; a drop back while the account is read; two steps on slow answers; keys pressed with the drop; Back from the month to the week; `⌘K` over a question.
- Review (the built code): 1 a step's late question could take another's place, 2 a step's `×` lost to the date that waited (medium, fix now) → fixed. Notes, low: 3 the newest date known separately to both screens, 4 the Calendar drew a date that the window had replaced, 5 a guard without a test, 6 no test with a real drag, 7 rows of `Issues_Deferred.md` → all done; 8 no defect.
- mi-2 (Task 377's): done; for the user to close.
- Gate on `1ed21e79`: all pass, the Saturday files among them (6548 tests). `calendar-page.test.tsx` passed its 5 seconds beside other heavy work, twice: it loads the whole page for each test, which is larger now; its own limit is 20.
- Review (Finish): 1 the task window kept a date that a drop had replaced, 2 a step dropped while its task's date waited could not be cleared or replaced, 3 a step's `×` did not go through the queue (medium, fix now) → fixed: the queue has the drop from its first moment, and every clear of a step. Notes, low: no key moves a card here → line above corrected; "`Esc`, `Enter` and `Space` do nothing for the first 0.5 seconds of a question" → by design; `isAskingNow` could stay true → set with every drawing.
- Review (the fixes, first): the window opened again before the answer still showed the replaced date (medium, fix now) → fixed. Notes, low: a step's `×` lost after a save without an answer, a step dropped while a promotion waits for its task's date sent after it (older) → both fixed.
- Review (the fixes, second): nothing to fix now; the fixes hold, on screen too. Three low notes → Unresolved.
- Gate on `4c52585e`: all pass (6558 unit tests, lint, typecheck, build, diff check).
- Decision: Task 364 accepted with the choices of the header's table, and mi-2 closed (user, 2027-01-02).

### Checkpoint
- Changed: `use-calendar-drop.ts`, `drop-questions.tsx`, `calendar-focus.ts`, `give-step-date.ts` (new: the one way of a step's date to its queue, for the task window too), `step-queue.ts` (a date with a check; what every task's steps show), `waiting-due.ts`, `use-calendar-data.ts`, `calendar-drop.ts`, `use-calendar-actions.ts`, `bit-detail-popup.tsx`, `use-promote-bit.ts`, `state-switch.ts`; the older question window is gone; tests; SPEC, `Issues_Deferred.md`.
- Verified: the gate and the browser checks in the Log.
- Please check, on the Calendar with a project due on Friday: its task dropped on Saturday asks, 취소 leaves it on its day, 함께 조정 moves both; a task dropped before one of its steps opens the pulling window; a step dropped after its task's day asks, and after 함께 조정 stands under the earlier one in the task window.
- Decided without asking: the four rows of Task 364 in the header's table, each with its undo.
- Unresolved, all low: "a task has the same hole that fix 2 closed for steps" (its 함께 조정 without an answer, dropped back on its day while the account is read again: it goes to the newer day without a word); "the task window has that hole for its steps too" (older); "the stub server of the Calendar tests does not hold a step to its task's deadline"; a second request of the same date in two rare orders, harmless.
- Not checked: "On screen: a lost answer, a promotion, Trash"; the pulling window in the task window and the edit window, and "the date beside the path" (none of their parts is changed); "whether an account read that never returns has a time limit"; a side-by-side run with the old code.
- Lesson: a date that waits outside the queue can be neither shown, replaced nor cleared → register a choice at its first moment and let what it waits for be a check of it; press the `×`, drop again and open the window in every gap.
- Review: the plan's 10 (1 high, 5 medium, 4 low; fix now) → in the plan | the code's 2 (medium, fix now) → fixed (1ed21e79) | Finish: 3 (medium, fix now) → fixed (4c52585e) | the fixes: 1 (medium, fix now) → fixed (4c52585e) | the last: none.

## Task 365 — A cleared date can be put back

### Current state
- Status: Accepted
- Next: the close of the phase (`/end-phase`)
- Open: none

### Log
- Work plan: one stage. User looks at or decides: none (the result at acceptance). Tests first.
  - **The owner, `use-calendar-actions.ts`:** plain functions behind the hook, with the actions of a step's queue as plain functions too, so that 되돌리기 works from any page.
    - **Clear,** for a card's `×` and bin and for a drop on the left list. What it can bring back is the day and the time that the clear takes from the account, a date on its way included, one that was never sent not. An item without one sends nothing and says nothing (the left list has a bin on undated rows too); a date that only waits is dropped. Sent with `report: false`: a refusal is told as today, but not once a newer date was chosen.
    - **The toast** once the server has confirmed it, a lost answer that the read shows as kept included; not when the item has gone, was trashed or has a date again by then.
    - **되돌리기:** registers itself at the press as the newest choice, a task's in `waitingDues` and a step's in its queue, so that the item stands on its day and a promotion waits; a date that waits already ends it. "되돌리는 중…", the account read again, then sent only when it is still the newest choice and the item is there (`calendarRows()`, as for a drop) without a date; else the toast just goes. One call with the day and its all-day flag: no pull, no extension, no place. Its end: saved, not known, the account left, or a newer date chosen since: the toast goes. Later than the parent: 알림-38 or 39, without a button. Offline: the same toast again for 6 seconds. Any other, a failed read too: 알림-40 or 41 with 재시도, which does all of it again, unless a newer date or clear was chosen since. An item gone by then, `not_found` too: no words. The toast keeps the name it began with; a second clear of an item takes its older toast away.
    - **A step** goes through `stepQueue()` both ways; its 되돌리기 is a date with a `check`: the read, a date of its task that is on its way, then whether the step still has none.
  - **`give-step-date.ts`:** `clearStepDate()` tells its caller of the confirmed clear. A date that the queue drops unsent has no `onEnd`, so 되돌리기 follows what the step shows, or its toast would stay for good.
  - **`use-calendar-drop.ts`** calls the owner; its own `clear()` goes.
  - **Words:** 알림-36 to 41 in `feedback.ts`, `copy-table.test.ts`, the copy table. English [proposal]: "Cleared the due date of '{name}'", "Cleared the date of '{name}'", "Couldn't bring back the due date of '{name}', as it's past the project's due date", "Couldn't bring back the date of '{name}', as it's past the task's due date", "Couldn't bring back the due date of '{name}'", "Couldn't bring back the date of '{name}'".
  - **SPEC:** the rows of the six toasts in the feedback table; "Clearing a date" where it is silent: [proposal] the 되돌리기 of a project's deadline is not held to the project above, as its drop is not (SCHEMA Hook 2, the argument left out; its list names this too).
  - **Leans on Task 364, not accepted yet:** `clearStepDate()` and `giveStepDate()`, `getShownTasks()`, `takeNewDue()` and `newestDues`, a step's `×` through the queue, the answer `back` of a drop. If 364 changes, these are looked at again.
  - **Verification.** On the real store, queue and toast helper over the made-up server, which first learns to refuse a step later than its task: the plan's list for each kind, timed and all day, each guard taken out once. Browser, second database under its hold file, seeded anew: the two cases of the acceptance, `×`, bin and drop, by mouse, touch and key, injected outcomes, from another page, both languages; the toasts of a trash, a create and a Favorite before and after. An `expert` on the built code and at Finish; the app lane's full gate.
  - Learnings: Testing, dnd-kit.
- Review (work plan): 1 a date that was never sent would be brought back in place of the stored one, 2 the bin of an undated row would say it was cleared, 3 a clear during the 되돌리기 would be written over, 4 a second look through `read` drops another step's date (medium, fix now) → all in the plan. Notes, low: the made-up server, what "there" means, SCHEMA's list, the English as a proposal, offline first, cases without an expected result → taken in; "the focus after `×` or 되돌리기 by key … probably ends on `body`" (older) → left, no `×` from Phase 76 on.
- Decision: go-ahead on the work plan by the night order: nothing to decide, every finding taken in (user, 2027-01-02).
- Each guard was taken out once in copies of the code, and a test failed each time. Found by the tests: a second press on the same clear took its toast away.
- Browser (second database, a new guest with the board's data; week and month, 1920×960 and 1024×640, Korean and English): both cases of the acceptance; `×` and 되돌리기 by mouse, touch and key, a drop on the left list by mouse; a step put back from Home, its place unchanged; refused, a lost answer kept and not kept, 재시도, offline and back; the bin of an undated row sends nothing; the toasts of a trash, its Undo, a create and a refused Favorite as before (the toast helper and their rows are unchanged, so no run on the old code).
- Review (the built code): 1 되돌리기 pressed while a newer day is on its way hid that day's refusal, 2 the older toast of an item wrote over a newer clear on its way, 3 a clear over a day on its way brought that one back although it was refused (medium, fix now) → fixed: it looks at the item first, and brings back what the account had. Notes, low: 4 the card jumped to the old day for a moment, 8 no `catch`, 9 Write feel, 10 tests → done; 5 to 7 → Unresolved.
- Gate on `b5f2af4b`: all pass (6654 unit tests, lint, typecheck, build, diff check).
- Review (Finish, on screen too): nothing to fix now. Six low notes: 1 재시도 did nothing after a press on the bin of the undated row → fixed; 2 to 6 → Unresolved.
- Review (the fix of 1): nothing to fix now. Its note, a date that waited and was dropped still ended the older toast's Undo → fixed as the reviewer had tried it in a copy, with a test; no review after that.
- Gate on that fix: all pass (6657 unit tests, lint, typecheck, build, diff check).
- Decision: accepted, with the four choices of the header's table, the English of the six toasts among them (user, 2027-01-02).

### Checkpoint
- Changed: `use-calendar-actions.ts` (the owner of a clear, its toast and its 되돌리기), `give-step-date.ts`, `read-account-again.ts` (what a clear took), `use-chunk-actions.ts` (a step's calls as plain functions), `use-calendar-drop.ts`, `feedback.ts` and the copy table (알림-36 to 41), the made-up server of the tests (it refuses a step later than its task), tests; SPEC, SCHEMA Hook 2.
- Verified: the gate and the browser checks in the Log.
- Please check, on the Calendar: 접근성 점검 dragged from its day onto the left list says '접근성 점검'의 마감을 지웠어요, and 되돌리기 brings its day and time back; a step cleared by its `×` says 날짜를; the English of the six toasts, in the header's table.
- Decided without asking: the four rows of Task 365 in the header's table, each with its undo.
- Unresolved, all low: "an older 되돌리기 of a step writes over a clear made since in the task window"; "`×` or a drop on the left list during '되돌리는 중…' leaves no way back"; "the task window does not show the date while the Undo reads the account"; "what is brought back is the last date this tab knew", when another device gives a day while the clear is on its way; "a double click on `×` clears two items" (older, each now with its 되돌리기); "the Undo is lost when a Move to Trash is refused"; "the edit window and the breadcrumb do not register their dates" (older), so 재시도 could write over a clear made there; the focus after `×` by key is on nothing (older, no `×` from Phase 76 on).
- Not checked: on screen "sign-out during an Undo, an answer that stays unknown"; the last fix on screen; a side-by-side run with the old code.
- Lesson: an Undo that registers itself as the newest choice before it has looked silences the choice that is really the newest → look first, register only what will be sent, and take "what it was" from the server's rows, not from what shows.
- Review: the plan's 4 (medium, fix now) → in the plan | the code's 3 (medium, fix now) → fixed (b5f2af4b) | Finish: none to fix now, 1 of 6 notes fixed | the fix: none, 1 note fixed.

## Close — 2027-01-02

- Phase 75 closed through `/end-phase`, by the day order up to the user's approval (user, 2027-01-02). Tasks 360 to 365 and 377 accepted (user, 2027-01-01 and 2027-01-02); the phase detail is in `docs/execution-plan/archive/phase-75.md`.
- `origin/main` taken in (`58354925`, up to `989a67c7`): Phase 72 (the Undo of a restore and of an archive, verdicts after lost answers; four migrations, on production since its close), the plans of Phases 80 to 82, the parked public release, and the Saturday tests, whose commit was here already. Conflicts, both sides kept: `send()` in `supabase-store.ts` as the header says, the forced refusals in `state-switch.ts` with its test, three documents. Nothing of it changes a screen of this phase; of its accepted areas the merge touches the store under every save (Task 362) and the forced refusals (Task 364). The gate passed right after it: `pnpm test` 6763 (323 files), `pnpm test:db` 2053 (64 files).
- Diff read against the plan and this ledger: no change without a reason in one of them. Documents put right here: SPEC and DESIGN_TOKENS still told what held until this phase; the plan, SPEC, DECISION and PROMOTION_MAP called the order of 73 and 76 open, which the user settled on 2027-01-01 (75, 73, 76; the words of Phase 73's branch taken); CLAUDE.md loses the paragraph on this phase's move to the second database, which is done.
- Conformance (PLANNING_STANDARD §6): no Blocking finding. No edit in `supabase/`; UI reads through hooks; each action one call, and the second exception to that has ended; no theme id read; nothing new in browser storage; copy in the resources and the copy table. Advisory: none.
- Items: mi-1 (Phase 76 Task 376) and mi-3 (Task 372) deferred, with rows in `Issues_Deferred.md` and PROMOTION_MAP §6 and a line in the task; mi-2 closed. The low findings of the Checkpoints stay there, with no item.
- Gate watch for the next phases: the tests in the header, and from this close `create-dialogs.pull.test.tsx` ("asks again at once when it is refused while the question is open" and "asks again with the true dates when that save is refused after the answer"), failed once at a load of 27 on 10 cores and passed alone and in two full runs after it. The Saturday tests are fixed (`e97c7e34`).
- Lessons: five new entries in `LEARNINGS.md` (React Patterns three, dnd-kit one, Planning one) and two older ones of Testing extended (Tasks 362 and 363). No new rule for `CLAUDE.md` or the planning standard; no older entry became obsolete.
- Workflow finding to file: "run-task: a search of a local config file for an address prints its secrets" — `apply-now` (from the `(skill)` lesson of Task 377: `secrets.md` covers writing a secret, not reading another value from the same file; the fix, naming the exact keys, was used in this close).
- Trials and holds: #28 (hold): half met; the phase has no browser tests, and one check was written here as a candidate (Task 360, a tile let go where it was pressed). #33 (hold): not met, no task had a look. #32 (trial): runs after the merge, with part (4); its result goes on the issue before the removal.
- Close review (`expert`, 2027-01-02, on `673a7c57`, in its own browser and by 1,500 random rounds on the real store over a made-up server): nothing to fix now, six low notes.
  - Part 2, low, rare, Task 365: "A confirmed clear can go untold, with no 되돌리기": when the clear's answer is still open, the next date is chosen and that one is refused or taken back, the old day and time are lost without a word → mi-3.
  - Part 2, low, Tasks 364 and 365: "되돌리기 works while the deadline question is open, and a later yes drops the time it restored"; the yes does what the question showed → not fixed.
  - Part 3, low, by reading, Tasks 377 and 362: "A step's date and the Trash of its project do not wait for each other in the store"; crossed on the network the date would be refused → not fixed.
  - Part 1, low, older (Phase 42): "The account read gives up after five restarts"; the next read puts it right. The cause behind Task 362's note on a date that fails although the reads answer → not fixed.
  - Part 4, low: two stale sentences (SCHEMA Hook 3, "Until now that is two calls"; DECISION and PROMOTION_MAP on the order of 75, 73 and 76) → fixed.
  - Part 2, low, older wording: "A refused step drop is told in English with 'deadline'", where the Korean says 날짜 → not fixed.
  - Held: the merge of both phases' store code, the last change of Task 365, the eight combinations but for the first note, the Blocking rules by search ("one action, one call" is touched by the dates that go out before a Trash or a promotion, and not broken).
  - Not checked by it: signing in to another existing account while something waits; a drop at the exact moment of a deadline; a list that re-sorts under a lifted card because of another tab; touch, Safari, Firefox; the merged store against the real functions.
- Close gate (2027-01-02; this line came after it, a change of the ledger alone). On `fb61cec4`: `git diff --check` pass; `pnpm lint` 0 errors, 3 warnings (baseline); `pnpm typecheck`, `pnpm check:edge` and `pnpm build` pass; `pnpm test:db` 2053 passed (64 files; on the second database, under its hold file, let go after it). `pnpm test`, as two shards of three workers: with the database suite and two other sessions beside it six tests failed, three of them of the gate watch; their four files passed alone (337). Again without the database suite one test of `breadcrumb-deadline.row.test.tsx` went over its 5 seconds and took the next with it: 3.6 seconds alone, on `main` too, for four scenes in one test. Its own limit is 20 now (`83962df8`, that line alone; no review), and with it `pnpm test` 6763 passed (323 files), typecheck again.
- mi-3 [Deferred to Phase 76 Task 372, user, 2027-01-02] (low, rare; found by the close review): a clear on the Calendar whose answer is still open, followed by another day that is refused or taken back, is told by no toast, so the old day and time are lost without 되돌리기 — cause: `clearDate()` and `clearStep()` tell a clear only while it is the newest choice — fix: tell it once the newer choice has ended without a date.
- Decision: push, pull request, merge and the workflow findings approved; mi-3 deferred (user, 2027-01-02).
