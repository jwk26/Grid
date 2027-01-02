# Phase 75 — The Calendar's rules

## Completion-time scope

Closed 2027-01-02. Tasks 360–365 and 377 are user-accepted (2027-01-01 and 2027-01-02), in the order 360, 361, 362,
377, 363, 364, 365. App lane, on branch `phase-75/calendar-rules`, beside the DB lane's Phase 72, which merged first,
and Phases 73 and 77, which are open. No migration.

360: a day of the month draws only what its width holds, "+N" counts the others and opens the day's list; every place
that an item is dragged from has an id of its own; the month does not scroll by itself during a drag.

361: one read for the Calendar's page; weeks from Sunday; the left list by date, without ideas and built-in Nodes; the
sidebar's mark counts no idea. Beyond the plan, today's mark moves at midnight, and a week opened from a month and
not turned goes back to that month (user).

362: the store chooses a step's neighbour as the request goes out, and a date with a place waits for right rows after an
earlier write without an answer. Beyond the plan, the answer of any write brings back no row that has gone meanwhile.

377: a step's date and its place are one call from the task window, through one queue for each task that outlives the
window; 알림-23 is gone.

363: what a drop comes to is a pure rule, and `use-calendar-drop.ts` its one owner; a day without a time is all day; a
step past its project's deadline is refused with 알림-42. A Favorite let go on a day leaves the Favorites (user).

364: a drop asks with the deadline question and the pulling window; the older question window is gone; a date that waits
shows, and can be taken back, replaced or cleared. Every clear of a step goes through its queue.

365: a cleared date is told and can be put back (알림-36 to 41), from any page.

Tasks 363 to 365 ran unattended in the night of 2027-01-02; their choices, each with its undo, are in the table of the
ledger's header (user, 2027-01-02). Closed: Phase 57 mi-9, Phase 60 mi-24, Phase 64 mi-4, Phase 67 mi-1 and mi-3, Phase
68 Task 315 mi-2 and Phase 71 mi-1, of Phase 67 mi-20 the late 취소, and mi-2. Deferred: mi-1 and mi-3, to Phase 76 Tasks 376 and 372. What
the close itself found is in the ledger, Close.

## Task contracts at close

App lane, branch `phase-75/calendar-rules`, after Phase 70. On today's screens: no press changes a day it was not meant for; the left list, the days and the sidebar's mark hold what they should, in their order; a drop gives the day and asks what it has to; a step's date and its place are one save, in the task
window too; a cleared date can be put back. No new look, no scene, no migration.

In the examples 사이트 개편 is a project on Home, 홈페이지 문구 쓰기 a task in it with the steps 후기 3개 고르기 and 문구 교정하기.

**Task order:** 360 → 361 → 362 → 377 → 363 → 364 → 365. 360 first (user, 2026-12-26). By what they lean on, 361 and 362 stand alone, 377 leans on 362, 363 on 360, 364 on 377 and 363, 365 on 363 and 377. Seven tasks, no user visual judgment. (377 was a part of 362, too large for one session: flow review, 2027-01-01.)
Between 363 and 364 a task without a date, dropped on the day its project is due at a time, is refused as later ones are today; 364 makes it a question.

The create window with a day is no task here: it takes one since Phase 65 (`CreateDialogRequest.due`, tested), and what opens it with a day is a look (Task 373).

### Shared rules for every Phase 75 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both once, after merging `main`, on the second local database, under its hold file.
- **Database:** no task edits `supabase/`. A task that finds it needs SQL stops and reports to the user.
- **Today's look stays:** what a rule needs on screen is an existing part (the deadline question, the pulling window, the toast). Today's English words on the Calendar stay until Phase 76; windows and toasts speak the device's language.
- **Needs of the user:** nothing in any task; all words are settled (user, 2027-01-01). The user sees the result at acceptance.
- **Tests first for a rule that protects a date:** each such test is proven once by taking out the line it protects.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test task without a date dropped on a day (all day), on a day past its project's deadline (the question, 취소), a date cleared and brought back, a step dated in the task window; the test items sent to Trash; no console error.

### Task 360: [x] No press on a narrow month changes a day that it was not meant for

**Files and actions:**
- `month-grid.tsx` and a new test: what a day draws stays inside it at every width. Of the up to four tiles and dots as many show as fit, and "+N" counts the others, by a pure function with tests (`src/lib/utils/month-fit.ts`) from the cell's measured width; nothing reaches into the next day, Sunday's count included.
- `src/lib/calendar-dnd.ts`, `node-pool.tsx`, `items-pool.tsx`, `day-column.tsx`, `month-grid.tsx`, `compact-bit-item.tsx` and tests: each place an item can be dragged from has a prefix of its own (`placed:`, `pool:`, `node-pool:`), its real id only in `data`; `isDraggedFromDay()` stays the one judgement. Until now one item in both pools has one id twice.

**Dependencies:** this phase's lifecycle gate and "Before Phase 75 starts".

**Authority:** SPEC Calendar (A month; Dragging, An item can be on screen several times); PLANNING_STANDARD §6; Phase 67 mi-3, mi-6, mi-8.

**Visual reference:** none; today's tiles, fewer of them where they do not fit.

**Observable acceptance:** at 1024 wide a day with six items shows what fits and the right "+N", and a tile pressed at its right edge, dragged 12px away and back and let go where it was pressed writes nothing; the same task dragged from either pool lands on the day under the pointer.

**Verification:** gate; tests of the fit for 0 to 12 items at every width from 60 to 300px; of the ids, with one item in both pools and on a day; of a card lifted and let go inside its own list, in the other one, on its day, over the edge of two days; the agent's isolated-browser checks at 1024, 1152, 1280, 1370 and 1920 wide, by mouse and touch emulation: every tile of a full day pressed at each of its four edges, dragged 12px away
(a drag starts after 8) and back to the point of the press, and let go there, by touch after the hold, with the number of writes counted (none); the same run once on the code before the fix, where it has to write; each item dragged to the day left and right of it.

**Commit message:** `fix(calendar): what a day of the month draws stays inside it, and each card is dragged as its own`.

### Task 361: [x] What the Calendar holds, and in which order

**Files and actions:**
- `src/lib/utils/calendar-items.ts` (new, pure, with tests): the items of a day in SPEC's order; the whole weeks of a month and of a week from Sunday; the month or months a week lies in; which week or month is looked at after a change of the view.
- `src/lib/utils/calendar-list.ts` (new, pure, with tests), by SCHEMA Key Queries, Left list: Past, the projects of a place, the tasks, the finished ones, a task's open steps, the search.
- `use-calendar-data.ts` and tests: reads through both; no Scratch with its steps and no built-in Node anywhere; one read for the page in place of one for each pool; the lists are made again only when their data, the day or a deadline's moment changes (`use-now.ts`). `use-global-urgency.ts` and tests: no Scratch counts.
- `calendar-store.ts`, `month-grid.tsx`, `weekly/page.tsx`: weeks from Sunday, from one place. `node-pool.tsx`, `items-pool.tsx`: today's pools draw the new order, without the built-in Nodes and ideas; the group 마감지남, the finished apart and the folded steps have no reader until Phase 76, so until then the Items pool begins with the tasks of Past, then Tasks, each with its open steps after it, and ends with the finished. `calendar/layout.tsx`: the one read, since the pools live there and the days in the pages.

**Dependencies:** this phase's lifecycle gate (after 360 by order alone).

**Authority:** SCHEMA Key Queries (All calendar items, Left list, Deadline urgency, Global urgency, Text search); SPEC Calendar (A week, A month, The head, The left list); CLAUDE.md Rules 2, 4 and 7; Phase 64 mi-4.

**Visual reference:** none.

**Observable acceptance:** the week begins on Sunday in both views; the Items pool begins with the task due first, whatever its priority, and holds no idea; an idea with a date of today is on no day and the sidebar's mark does not count it.

**Verification:** gate; tests over trees of three levels: an idea with a date and dated steps, built-in Nodes, finished, archived and trashed items, a project past its deadline with everything done; equal deadlines, all day and timed on one day, a timed one passing while the page is open; undated tasks over several projects; a week over two months, over a new year, over a change of the clock; February of four weeks, a month of six; midnight; the change of the view both ways; the
search by the rule of `text-match.ts`, a step found under its task, one title found twice; a task of Past once in today's pool; a loop of parents; the seed's 206 tasks and 85 steps, and an account of the largest size, with the time of each function in the ledger; that a change elsewhere in the account does not make the lists again; the agent's isolated-browser check of both views and the sidebar's mark, before and after.

**Commit message:** `feat(calendar): weeks from Sunday, a list by date, and no ideas among the tasks`.

### Task 362: [x] The store places a step as its request goes out

**Files and actions:**
- `supabase-store.ts`, `datastore.ts` and tests: `updateChunk()` is given the rule of the place and not a finished neighbour: what shows and what is sent are computed from the rows below the entry (the `rule` of Task 323), so the neighbour is chosen as the request goes out, after every earlier write of the task's steps that the view knows. The server's argument is the one of Phase 71. The finished neighbour `{ after }` stays accepted beside the rule, and `orderAfter()` and `stepOrder()` stay exported: two suites in `supabase/tests/` use the first two, which this lane does not edit, and the queue uses the third until Task 377.
- `src/lib/utils/step-place.ts` and tests: for one step its neighbour, or that no row moves, from the list with its new date and with those that still wait counted as undated.
- `snapshot-store.ts` and tests: a write can ask for right rows, and waits for a read after an earlier write of its chains without an answer; an answer brings back no row that has gone meanwhile. `schema.ts`: the option.
- `use-chunk-actions.ts` passes the option on. Nothing calls it with a place until Task 377.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA Hook 3, A step's place with its date; SPEC Bit Detail Popup (A step's place), Write feel (Unknown outcome, waiting writes); PLANNING_STANDARD §6 (Snapshot discipline); Phase 71 mi-1 (the neighbour; two places; a late answer; an unknown outcome).

**Visual reference:** none; nothing calls it yet.

**Observable acceptance:** none on screen. From a test on the real store: of 25일, 27일 and 31일 the third, given 26일, shows second at once, and the request names the first.

**Verification:** gate; tests proven once: a step whose delete is on its way is never the neighbour, also when the delete is refused or unknown; two places on their way with the first refused, answered late and unknown, and the order that the test's server then holds; a neighbour deleted in another tab; the unknown outcome kept, not kept and unsettled; a call given up unsent after twice the time limit; an answer after another tab turned the task into a project; a date that extends its
task; a list with gaps and with equal numbers; every call without a place as before.

**Commit message:** `feat(steps): a step's neighbour is chosen as its date is sent`.

### Task 377: [x] A step's date and its place in one save

**Files and actions:**
- `src/lib/step-queue.ts` and tests: a date waits with its place; the holds stay as they are; `track()` covers a call with a place, so that a new step gets its number (`placeAfter()`) only once that call has settled; a move by hand lets the date go without a place. **The queue sends without a window:** its reader and its write come from whoever gives it a date, and a window adds only what it shows and holds (today nothing is sent for a task whose window was never open). **One choice waits for each
  step:** a newer date, or a clear, takes its place. Whoever gives a date says whether it takes a place. `forget()`, and the order sent after a date, go.
- `use-step-dates.ts`, `chunk-pool.tsx`, `waiting-due.ts` and tests: the chosen date shows while it waits; closing the window in any way sends it; one that moves its task's deadline carries the place too.
- `create-refusal.ts`, `copy/feedback.ts`, `copy-table.test.ts`: `reportStepOrderFailure()` and 알림-23 go with their only caller.
- `PLANNING_STANDARD.md` §6: the second exception to "one action, one call" ends; `Issues_Deferred.md`: Phase 71 mi-1.

**Dependencies:** Task 362.

**Authority:** SPEC Bit Detail Popup (A step's place, From Phase 75), Write feel; SCHEMA Hook 3; PLANNING_STANDARD §6 (one action, one call); every note of Phase 71 mi-1 (`Issues_Phase_71.md`).

**Visual reference:** none; the row slides and is marked as today.

**Observable acceptance:** with the steps 25일, 27일 and 31일 the third, given 26일, stands second at once, and one request goes; with the small window of its time open the row stays until it closes, and then the date, the time and the place are saved together; the window closed by `Esc` meanwhile saves them too.

**Verification:** gate; each note of mi-1 that Task 362 does not hold as a test on the real store and queue, proven once: three steps that waited together (days 1, 3, 5; the third 2, then the second 2: `a b c`); a step moved by hand while the date waits, and while it is on its way; a new step beside a place in a list with gaps (0, 4, 9), the place refused too; a step being deleted here while another is dated; a new step made and deleted while a place is on its way, whose late answer must not bring it back, and a date after a new step without an answer (the store's date with a place does not wait for it; both found in Task 362). A date given while no window of the task was ever open, with it closed and with it open; a
newer date and a clear while one waits. Each hold (the two small windows, the question, a drag, a title being typed, a press) opened before and during; a date that moves no row sent at once, and without a place, since a place also closes gaps; the window closed by `×`, `Esc`, a press outside, Back and a task trashed elsewhere; offline; the account left; one request for each date that is sent, counted; the agent's isolated-browser checks of the acceptance by pointer, key and touch, at 1920×960 and 1024×640, the order read from local Supabase afterwards, also with two places on their way and the first refused by an injected answer; the task
window's dates, deletes, new steps and reorder before and after.

**Commit message:** `feat(steps): a step's date and its place are saved together`.

### Task 363: [x] A drop on the Calendar, judged apart

**Files and actions:**
- `src/lib/utils/calendar-drop.ts` (new, pure, with tests): what a drop comes to, from the item, the day or the left list, and the live rows, by every row of SPEC's table "What a drop does": nothing; a day with or without the item's time; the question about the parent; the pulling window; both; refused; cleared.
- `src/hooks/use-calendar-drop.ts` (new, with tests): the one owner of a drop on the Calendar, by pointer and later by key. The Calendar's part leaves `use-dnd.ts` with its `ConflictState`; what stays there is the Grid's. `calendar/layout.tsx` has a drag context of its own hook.
- **All day** for a task and a step without a time; what had a time keeps it, also over a change of the clock. A step that was cleared and has `time_all_day` left is all day.
- **Refused:** a step later than its task's deadline and than its project's too (`judgeStep()`, as the task window and the server judge) writes nothing and 알림-42 says why, in `copy/feedback.ts` and the copy table. Until Task 364 a drop that has to ask does what it does today.

**Dependencies:** Task 360.

**Authority:** SPEC Calendar (What a drop does, Dragging), Toasts (Use 2); SCHEMA Hook 2; CLAUDE.md Rules 2 and 6; Phase 67 mi-1.

**Visual reference:** none.

**Observable acceptance:** 접근성 점검 without a date, dropped on Friday, stands there without a time; a task at 15:00 keeps 15:00 on its new day; a step dropped past its task's deadline and 사이트 개편's too goes back and the toast says why.

**Verification:** gate; tests of the pure function for each kind × with a time, all day, without a date × earlier, the same day, later × fits, later than the parent, than the one above it, with later items inside and without × from a day and from a list; a parent without a deadline; a step past its project's deadline whose task has none, or one that is later itself; a task without a date on the very day its project is due at a time (all day ends later, so it has to ask); a day of 23 and of 25 hours; of the hook: one request or none for each, an item that another tab trashed, finished, moved or dated during the drag, an account left; the Calendar cases of
`use-dnd.writes.test.ts` and `calendar-drop-target.test.tsx` kept, moved to the new owner; the Grid's drags unchanged (its suites untouched); a Favorite let go on a day; the agent's isolated-browser checks with `scripts/dev-fixtures/drag.js` in both views, mouse and touch.

**Commit message:** `feat(calendar): a drop gives the day itself, and says why it cannot`.

### Task 364: [x] What a drop asks

**Files and actions:**
- `use-calendar-drop.ts`, `calendar/layout.tsx` and tests: the deadline question (`deadline-question.tsx`) for a task and, in its words, for a step; the pulling window (`pull-window.tsx`, `listPull()`, `pullOf()`); first the one, then the other; the answer as one call (`extendParent`, `pull`, a step's place) after `readAccountAgain()` where a parent moves.
- A step's drop goes through `stepQueue()` of its task, whether its window is open, closed or was never opened (Task 377), so that it waits for what the window waits for. While it waits it shows on its new day. A day that the step shows already is not given to the queue but takes back what waits (`takeBack()`), as the window does, or its refusal is told to nobody (Phase 75 mi-2). `calendarDrop()` judges by the stored rows alone: a step without a stored date whose first one still waits, let go on the left list, gives `none` and would be saved all the same (Task 363's review). After 취소 the focus is on the item and not on nothing, as it is after the older window.
- `deadline-conflict-modal.tsx` goes, and `handleConflictUpdateParent` and `handleConflictKeepChild` with it.
- The question closes with the press, keeps its words while it fades, and is not answered by a key or a second press that was meant for the drop.
- `state-switch.ts`: the refusal `deadline_exceeds_parent` can be forced for a task and a step. `Issues_Deferred.md`: Phase 57 mi-9, Phase 60 mi-24, Phase 67 mi-1 and its part of mi-20, Phase 68 Task 315 mi-2.

**Dependencies:** Tasks 377 and 363.

**Authority:** SPEC Calendar (What a drop does), Create and edit windows (A deadline later than the parent's; Editing), The pulling window; SCHEMA Hook 2, scenarios 1 to 3; DECISION "Visual stage bundle 5" and "bundle 7"; PLANNING_STANDARD §6 (one action, one call).

**Visual reference:** none new: the windows as Phases 65 and 68 built them, over the Calendar.

**Observable acceptance:** 접근성 점검, dropped after 사이트 개편's deadline, asks; 취소 leaves it on its day, 함께 조정 moves both in one save; 홈페이지 문구 쓰기, dropped before 문구 교정하기's day, opens the pulling window; 후기 3개 고르기, dropped on a later day than its brother and answered with 함께 조정 when that is past its task's deadline, stands under it when the task is opened.

**Verification:** gate; tests of each answer for a task, a project and a step, by pointer and by key; both questions one after another, each given up; the parent's deadline moved in another tab before the answer, during the read and before the server's answer; the item moved, finished, trashed or dated meanwhile; the read that fails; refused, unknown (kept, not kept, unsettled), offline; one request for one answer; a second drop while the first is on its way; a step's drop with its task's window never opened, closed and open; two steps of one task dropped one after the other on a slow answer, each on its new day meanwhile; a drop with its
task's window open and a small window in it, and with a delete of its neighbour on its way; the last words while the question fades; the launcher, Back and a toast's 열기 with a question open; the agent's isolated-browser checks of the acceptance in both views, by mouse, touch and key, at 1920×960 and 1024×640, in Korean and English, with injected refusals; what the server holds afterwards; the three other places of both windows before and after.

**Commit message:** `feat(calendar): a drop asks about the parent's deadline and about what is later inside`.

### Task 365: [x] A cleared date can be put back

**Files and actions:**
- `use-calendar-actions.ts` and tests, the one owner of clearing, for the `×` and the bin of today's cards and a drop on the left list, later for the menu: the write, the toast once the server has confirmed it, 되돌리기, and every outcome. Plain functions behind the hook, as `use-move-to-trash.ts`, so that Undo works from any page.
- 되돌리기 writes the day and whether it was all day, without a pull, an extension or a place, only while the item still has no date: it reads the account again first (`readAccountAgain()`), since another device may have given one. A step's clear and its Undo go through `stepQueue()` too, so that no older date comes after them; 되돌리기 sends nothing while a date of the step waits, takes no place, and is judged again as it goes out. Refused with `deadline_exceeds_parent` it has its reason, without 재시도; another failure has 재시도.
- `use-calendar-drop.ts` calls it. `copy/feedback.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 알림-36 to 알림-41 with their 영문 확정.

**Dependencies:** Tasks 363 and 377.

**Authority:** SPEC Calendar (Clearing a date), Toasts (Use 5, Timing, Bursts), Write feel; DECISION "Visual stage bundle 7" (user, 2026-12-31 and 2027-01-01); PLANNING_STANDARD §6 (Feedback rules, a late answer).

**Visual reference:** none; the toast with Undo of Phase 60.

**Observable acceptance:** 접근성 점검 dragged onto the left list loses its day and '접근성 점검'의 마감을 지웠어요 shows with 되돌리기, which brings back Friday 15:00; for a task due later than its project it says 프로젝트 마감보다 늦어 … and the task stays without a date.

**Verification:** gate; tests for a project, a task and a step, timed and all day, by each way: answered, refused, unknown (kept, not kept, unsettled), offline, an account left; the Undo with each of these, refused by the project and by the task, twice, from another page, after the item was dated here and in another tab that this one has not read, moved, finished, trashed, archived or renamed meanwhile; a step's clear while an earlier date of it waits, and its 되돌리기 while a newer one waits in the open task window; after its parent's deadline moved; that what is later inside is not asked about; a step's order unchanged by both; two items cleared in a row;
both languages with the particles; the agent's isolated-browser checks of the acceptance by mouse, touch and key, with injected outcomes; the toasts of a trash, a create and a Favorite before and after.

**Commit message:** `feat(calendar): clearing a date is told and can be undone`.

### Before Phase 75 starts: matched again

A step of `/run-phase 75`, before the first task; what it changes in this plan is shown to the user and committed first. The plan was written on 2027-01-01 with Tasks 323 to 327 and 332 of Phase 70 done and 333, 328 and 329 open.

- **Git:** Phase 70 and this plan are both on `main`, and no other app phase is open unless the user has decided it.
- **The one drag hook.** What Tasks 328 and 332 left in `use-dnd.ts`, `grid-dnd.ts`, `drop-answer.ts` and `drag-announcements.ts`; that a Favorite's drag has a context of its own, so that no day can take it; that `isDragActive()` still knows the Calendar's drag.
- **The Calendar's page:** `src/app/calendar/layout.tsx` after Tasks 324 and 326, and its six tests (`src/app/calendar/*.test.tsx`).
- **The store's `rule`** (Task 323, `snapshot-store.ts`): its name and what `send` is given; Task 362 stands on it. `PlaceOption` of Phase 71 is beside it on `main`.
- **The Calendar's mark** reads `use-global-urgency.ts` (Task 325), which Task 361 changes.
- **Numbers:** every file that the tasks name still exists; the rows of `Issues_Deferred.md` for these phases are those in PROMOTION_MAP §6, "Bundle 7", and what 70 added.
- **If Phase 73 has closed before:** the tables above, read again as facts.
