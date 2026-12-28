# Phase 68 — Task window and the pulling window

## Completion-time scope

Closed 2026-12-28. Tasks 315–318, 321, 322 and 334 are user-accepted (2026-12-27 and 2026-12-28), in
the order 315, 321, 316, 322, 317, 318, 334. App lane, on branch `phase-68/task-window`, beside the DB
lane's Phase 69, which merged first. No migration.

315: the task window as the board draws it, with the title, the date row and one list of steps; the
focus kept in it and given back; steps moved by pointer, touch and key.

321: one date button that opens a list of suggested dates, five suggested times, and the priority in
its colour, in the task window and in the create and edit windows; the same date button beside the path.

316: the question about a date later than the project's, a date and a time on each step, and the place
that a dated step takes by its time; a date a year or more away names its year.

322: the project of a task as a chip above the title, with its deadline as the day in words; a step's
delete whose answer is lost no longer says that the step is still there.

317: an earlier deadline asks once what to pull along, beside the path and in the task window, in one
call with the date; a project without a deadline keeps its calendar icon beside the path.

318: the same question in the edit windows, answered before 저장; a save that moves the project's
deadline reads the account again first.

334: the same reading in the task window, so that a yes moves the deadline of the agreed project alone.

Task 321 came with the look at Task 315, Task 322 with the one at Task 316, and Task 334 with the
acceptance of Task 318. Tasks 318, 321 and 334 ran unattended. MI-1, MI-5, mi-11 and the place of a step
dated by a drop on the Calendar (mi-2) have their rows in `Issues_Deferred.md`; the other items are
closed. What the close itself found is in the ledger, Close.

## Task contracts at close

App lane, branch `phase-68/task-window`, after Phases 66 and 67. The task window as the board draws it,
a date on each step, and the window that asks what to pull along when a deadline moves earlier. 8 scenes
(PROMOTION_MAP §5: `task/*` of phase 5). No migration.

**Task order:** 315 → 321 → 316 → 322 → 317 → 318 → 334, each waiting for the one before. Seven tasks, five user visual judgments planned
(315, 321, 316, 322 and 317: 1 each), 8 comparisons, 4 more in Task 321: two of them again and two of Phase 65, and one of them again in Task 322. Task 321, and the place that a dated step
takes (Tasks 316 and 317), came with the look at Task 315 (user, 2026-12-27; real-use DECISION "After the look at the task
window"), and Task 322 after Task 316 (user, 2026-12-27; the same entry). Task 334 came with the acceptance of
Task 318 (user, 2026-12-28; ledger, mi-10); its number follows 323–333, which the plan of Phases 70 and 71 uses.

### Shared rules for every Phase 68 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both
  once, after merging `main`. The hold file is not needed while no DB-lane phase is open; `/run-phase 68` says
  which holds. While Phase 69 is open it is needed, by the rules of that phase's "Lanes and phase waits".
- **Database:** no task edits `supabase/` or adds a `DataStore` method. A task that finds it needs SQL stops and
  reports to the user.
- **Look, copy, maps:** as Phase 67's shared rules ([archive](phase-67.md)). The window, its questions and its lines speak the device
  language wherever the window opens.
- **Reused, not built again:** the date row of the create window (`date-first-deadline-picker.tsx`,
  without its older form from Task 321), the deadline question (`ui/deadline-question.tsx`, `utils/deadline-question.ts`), the refusal
  line, the overflow cue, the tooltip of a cut title, the store's options (Task 307).
- **What is stored stays:** no task writes or clears a task's `description` or `icon`.
- **Kept differences**, known before the first comparison: `이번 주` is 일주일 뒤, and from Task 321 neither it nor 오늘 stands in the row; the date
  opens a list first and the time shows suggestions (`deadline`, `time`); a `×` on the date and one on the time
  in place of the row's last one; the title of the scenes in one line; the page behind the window.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a task opened, a step
  added, dated and deleted, a project's date moved before a test task's with 함께 조정 and back, the test items
  sent to Trash, no console error.

### Task 315: [x] The task window

**Files and actions:**
- `src/components/bit-detail/bit-detail-popup.tsx`, `chunk-pool.tsx`, `chunk-item.tsx` and tests, `src/app/parts.css`:
  the head (title, circle, `…`; the row with the priority, the parent's deadline as a pill with its tooltip, the
  date row, the ring), the steps, the field for a new step as the last row, the cue; only the steps scroll.
- **The title** as a field of several lines: up to three when read, with "…" and the tooltip, whole while it is
  edited; `Enter` ends the edit; over 200 letters it is not cut and not saved, and a line says why (만들기-34); the
  same for a step.
- **The date row** in its window form, saving at once: a date, 오늘, 일주일 뒤 and each `×` when pressed, a time once
  its small window closes and never at a digit (`isTyping`, `onTimeDone`); another day keeps the time; the calendar
  opens on its month (Phase 65 mi-1) and finds its place beside this window too. Later than the parent's it still
  brings today's question until Task 316.
- Gone: the icon button and its picker, the description field with its draft, the lower deadline rows, the `New`
  button, the line "Loading…" as text (the loader part in its place).
- **A new step:** `Enter` adds it and stays; a step that is refused stays in the field; leaving the field adds nothing
  and keeps the text; the text goes with the window (SPEC; today leaving the field adds it).
- **Keys and focus:** `Tab` stays in the window and in each layer over it; an `Esc` that ends a composition ends
  nothing else (Phase 60 mi-39); closed, the focus goes to the card, by click or by key, also after the launcher or
  the idea window was over it (Phase 64 mi-7); a task that is gone leaves no wish for the focus (Phase 64 mi-8).
- What a screen reader hears when a step is moved: its title and place, not its id (Phase 67 mi-20, this window's part).
- A drag of a step that `Esc` cancels leaves no click behind (Phase 67 mi-18, this window's part), as `GridMouseSensor` in
  `src/lib/dnd-sensors.ts`.
- `maps/grid.json`: the stage's scenes. Closes Phase 60 mi-33 with the description field, Phase 57 mi-4 for the title.
- Copy: 할일창-5, 할일창-6, 할일창-14, 할일창-16, 할일창-17, 할일창-41, 할일창-42, 공통-7, 공통-18, 공통-23, 공통-36,
  만들기-34, 만들기-89, 만들기-90, 공통-31, 공통-35, 메뉴-10 and the date rows they need. Rows without a 확정 are read at the
  stage and get one.

**Dependencies:** Phase 68's lifecycle gate.

**Authority:** SPEC Bit Detail Popup, Create and edit windows (Deadline), Item menus and Grid keyboard (what `Enter`
opens), Write feel; mockup DECISION "Grid screens and Bit detail"; real-use DECISION "Visual stage bundle 5";
DESIGN_TOKENS "Parts (Phases 67 and 68)"; PLANNING_STANDARD §6 (a late answer).

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/task/default/` `open`, `empty`, `adding`, `reorder`, `long`
(1920×960) = 5 comparisons. By eye: proposal `#/options/b5-title` (2).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Bit Detail Popup.

**Observable acceptance:** 홈페이지 문구 쓰기 opens with its title, its circle, 높음, the parent's date, plain while it is 14
days away, its own date and time, 33% and its steps, and no icon and no description; three steps typed with `Enter` between them stand in
the list with the cursor still in the field; 17 on the time makes one write, 오후 5:00; a title of 200 letters
shows three lines and is whole while it is edited; with twenty steps the head and the field stay; closed, the
arrow keys go on from the card.

**Verification:** gate; tests of the title (one, three and more lines, edited, left, refused, unknown outcome, changed
in another tab, over the limit, pasted with line breaks), of the date row (one write for each finished choice, none
for a digit, a refused and an unknown one), of the steps (added in a row, refused, offline, over the limit, edited,
completed and brought back with the circle's name for each, reordered by pointer and by key, deleted, while another
tab changes them), of a half-typed step on every way out, of a stored description and icon untouched by all of it and still there after an edit, of every way in and
the focus given back; the agent's isolated-browser checks of every way in (the card by click and by key, the Calendar,
a toast's 열기, the launcher, an address opened directly) and every way out (`Esc`, a press outside, Back on the
production build, the task trashed in another tab), of `Tab` through the whole window and `Esc` in each layer, of held
keys, of a task of the Ideas page opened from the Calendar, whose `…` stays away, of a task with a stored
description turned into a project from the window and from its card: nothing is asked and the text goes with the task; Hangul typed with real composition
events in the title, a step and the new step; `main` at 1024×768 and 1024×640 in every state; forced-colours mode;
reduced motion; touch emulation; Korean and English; the Calendar and the edit window, which share the picker, before
and after; the comparison tool on the 5 comparisons; the user's stage judgment.

**Commit message:** `feat(task-window): the task window with its steps in one list`.

### Task 321: [x] One date button, suggested times, and the priority's colour

**Files and actions:**
- `src/components/shared/date-first-deadline-picker.tsx` and its tests: 오늘 and 일주일 뒤 leave the row; the date button opens a
  small window with the suggested dates and 달력에서 고르기…, which shows the calendar in its place (SPEC Create and edit
  windows, Deadline). The time's small window gets the suggested times under its two fields. The task window and the create and
  edit windows use it as it is.
  - A pure function with tests (for example `src/lib/utils/suggested-dates.ts`): the suggestions of a day, one row for each day.
  - `date-picker-place.ts` and tests: the place of the list and of the time's small window too, by their own height; a list that
    opened under its button may move beside the window when the calendar takes its place.
  - A suggestion is a finished choice: the small window closes, and the window that owns the row saves or keeps it once, as a day
    pressed in the calendar. A suggested time is told once, not as a digit and once more as the window closes.
- **The path's deadline** (`src/components/layout/breadcrumb-deadline.tsx` and tests) uses the same row in its own small window, so
  the picker's older form goes, with `variant`, `onClear`, its English names and `data-slot="deadline-icon"`; the catalog's
  specimens (`src/app/dev/parts/status/`) show the row that is left, the list and the suggested times. Read at the plan (2026-12-27): the older form has no other
  caller, and the part speaks English outside a redrawn screen, as the path does until its phase. What comes with the part:
  another day keeps the time, the calendar opens on its month (Phase 65 mi-1, closed), a time is saved once its small window
  closes. The small window stays open after a choice, so that a time can follow a date, and closes for today's question, which stays
  until Task 317. Until then a cleared date closes the small window and takes the chip with it, as today, and a deadline that comes
  back opens nothing by itself. A typed time is saved also when the Grid is left; nothing is asked then, and what is later inside stays as it is. The chip and its look stay.
- `src/components/item-window/item-window.tsx`, `src/app/parts.css`: the chosen priority in the create and edit windows in its
  colour, by the tokens that the task window uses.
- **The Grid's cards:** no colour yet. At the stage a drawing of a Grid with many tasks, today's cards beside the same with coloured
  priorities, at 1920×960 and 1024×768 = 2 pairs; the user decides on it (user, 2026-12-27). It is made over the real screen
  and never committed; the answer is recorded in DECISION. A yes would have become a task of its own before Phase 68 closes, with its own files,
  acceptance and flow check and the task card's scenes of Phase 67 compared again; a no closes it. The answer is no: the cards
  stay as they are (user, 2026-12-27).
- `maps/grid.json`: the entries and the steps of all nine `create-*` scenes that press the date or the time; `parts.json`: its eight pairs of
  the row, pointed at the row that is left or removed. Each changed scene runs once.
- Copy: 공통-31 (일주일 뒤, now a row); new: 이번 주말, 다음 주말, 달력에서 고르기…, and the names of the two small windows if
  만들기-45 and 만들기-89 do not fit. 내일 comes from the date formatter.

**Dependencies:** Task 315.

**Authority:** real-use DECISION "After the look at the task window"; SPEC Create and edit windows (Fields, Deadline), Bit Detail
Popup (Deadline), Breadcrumb reveal and Home button (the deadline chip); PLANNING_STANDARD §6 (a late answer).

**Visual reference:** none on the board, which draws 오늘 and 이번 주 in the row and the calendar right under the date. The list takes the
menu part's rows, the small windows keep their surface. Again, for the row in its new form: `grid-final-board@d32fc5f` `#/task/default/open`
and `empty`, `#/create/default/bit-filled` and `node-new` (1920×960) = 4 comparisons, whose differences are kept
by decision.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Create and edit windows.

**Observable acceptance** (on Friday, 1 January 2027, by a set clock): the date button of a task without a deadline lists 오늘 1월 1일 (금),
내일 1월 2일 (토), 일주일 뒤 1월 8일 (금) and 달력에서 고르기…, and no 이번 주말; on Saturday it lists 오늘, 내일 and 다음 주말, and no
일주일 뒤; on Sunday, 3 January: 오늘 1월 3일, 내일 1월 4일, 다음 주말 1월 9일 and 일주일 뒤 1월 10일. `↓` and `Enter` choose 내일 in one write; the time's window lists 오전 9:00, 오후 12:00, 3:00, 6:00 and 9:00
without a word beside them, one press on 오후 3:00 makes one write and closes it, and 14 and 30 typed make 오후 2:30. The same in the create
window writes nothing before 만들기. Beside the path a date and then a time are set without opening the chip twice.

**Verification:** gate; tests of the suggestions for each day of a week, over a month's and a year's end, at midnight while the list is open; of
one write for a suggestion by press, by key and by touch, after a typed digit too; of `Esc` in the list and in the calendar, of the focus after
each; of the time kept by another day; of a refused, an unknown and an offline write; of the path's question with each answer, and of the path
kept shown while either small window is open, of its date cleared and of a time typed as the Grid is left; the agent's isolated-browser
checks of the task, create and edit windows and the path at 1920×960, 1280×600, 1024×768 and 1024×640, where neither small window covers the
title or the parent, of `Tab`, `Esc` in each layer and the focus given back, held keys, touch emulation, forced-colours mode,
reduced motion, Korean and English; no reference left to what was removed; the comparison tool on the 4 comparisons; the user's stage judgment,
with the drawing of the cards.

**Commit message:** `feat(deadline): one date button with suggested dates and times`.

### Task 316: [x] The window's deadline question, and a step's date

**Files and actions:**
- `bit-detail-popup.tsx` and tests: a date or a finished time later than the parent's asks with the deadline question of
  Phase 65; 취소 or `Esc` brings the old date back, 함께 조정 saves both in one `updateBit`; the older modal leaves
  this window (Phase 57 mi-9, Phase 60 mi-24, their part) and stays for the Calendar and, until Task 317, the path.
- `chunk-item.tsx`, `chunk-pool.tsx`, `src/hooks/use-chunk-actions.ts` and tests: a step's date (SPEC Bit Detail Popup, "A
  step's date and time"; proposal `b5-step-a`): the calendar button at the end of a row without one, none on a finished
  step; the pills with their `×` and 시간 under the title of one that has a date. The part's two small windows (Task 321)
  are used apart from its row of buttons: first split out of `date-first-deadline-picker.tsx`, and `date-picker-place.ts` gets a
  place above the button, since at 1024×640 a step near the bottom has no room for them below or beside (Phase 68 mi-7).
  - Later than the task's deadline: the deadline question with the step's words, and one `updateChunk` with
    `extendParent`; a time asks once its window has closed.
  - Later than the project's deadline too: nothing is asked and nothing sent; a line under the step says why.
  - A deadline changed in another tab meanwhile: the server's refusal brings the question or the line, with no toast
    beside it (`report: false`, Task 307).
- **A dated step takes its place by time** (SPEC Bit Detail Popup, "A step's place"; user, 2026-12-27): a pure function with tests
  (for example `src/lib/utils/step-place.ts`) gives the new order, or none; `chunk-pool.tsx` sends it through `reorderChunks` once the
  date is known to be saved, by the queue that Task 315 has for a new order; `reorderChunks` gets the report option (`src/lib/db/datastore.ts`,
  `supabase-store.ts`), and an order that is refused or offline after a date says in a toast that the date is saved and the step kept its
  place; an unknown one gets the usual message. The moved row slides, is marked for a moment and stays in
  view; the focus goes to the step's 시간 or its time, moved or not.
- `src/components/ui/deadline-question.tsx` and its catalog specimen: the words for a step.
- **A long name that is cut in a question** (Phase 67 Task 313, the review of stage 2; user, 2026-12-26), in this one and in
  the one about a move (`src/components/grid/move-question.tsx`; both by their rules in `src/app/parts.css`): what follows
  the "…" stands as close as after a short name. Today the cut name keeps its whole width (`--due-name-width`), so a gap
  stays before the next word, and a particle such as (으)로 can start a line alone (Phase 67 close review): it stays with its
  name. Task 317's window cuts its names the same way from the start.
- `src/lib/locale/format-date.ts` and its users: a date a year or more away names its year (Phase 65 mi-4).
- `maps/grid.json`: the stage's scenes.
- Copy: 할일창-1 to 할일창-3, 할일창-10 to 할일창-13 (in place since Phase 65). Set at the stage, from the draft in the
  proposals' `CHOICES.md`: the question for a step, the line for a date past the project's deadline, the names of the
  calendar button and of a step's two `×`, and the toast of an order that failed after a date.

**Dependencies:** Task 321.

**Authority:** SPEC Bit Detail Popup, Create and edit windows (A deadline later than the parent's); SCHEMA Hook 2 (scenarios 1
and 3); mockup DECISION "New requirement" (2026-11-26); real-use DECISION "Visual stage bundle 5" and "After the look at the task
window"; PLANNING_STANDARD §6 (one action, one call, with its exception for a dated step; a late answer).

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/task/default/` `deadline`, `time`, `conflict` (1920×960) = 3
comparisons. By eye: proposal `#/options/b5-step-a` (its three states: a date being chosen, a time, at rest).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Bit Detail Popup.

**Observable acceptance** (on a task due on the 20th in a project due on the 27th, with steps that the agent makes
first): 디자인 팀에 넘기기 gets the 14th from its calendar button and shows it under its title, all day; 시간 there
and 10 make it 오전 10:00 in one write; its first `×` clears both; a step on the 22nd of a task due on the 20th asks, and
one answer moves both; the same past the project's 27th says why and writes nothing; the step stands in the Calendar on
its new day. With steps on the 14th and the 18th and one without a date after them, the 16th puts that one between the two, in view
and with the focus on its 시간; the 18th's changed to the 12th puts it first; its date cleared, or the 18th dragged over the 14th, it
stays where it is.

**Verification:** gate; tests of the question for a date, a time, a day changed under a time and a time cleared, against a
parent with a date, with a time on the same day and without one; of each answer, given once, by a held key too, and of an
answer that comes after the window, the task or the step has gone; of a step in every state (no date, a date, a time,
finished with and without one), under a task without a deadline and one on Home's project; of the place for a date before, between and
after others, the same day with and without a time, a list mixed by hand, steps without a date between them, a date changed, cleared and
set by 함께 조정, a time cleared, 29일 in 31, 25, 29, 30, 27, and after 27일 and two undated steps, where both stay; a second step
dated before the first has moved; of a drag, a scroll, typing in the new step and a closed window between the date and its answer, and of a
new step or a delete on its way and another tab's order; of a date saved whose order is refused, unknown or offline, and of no order
after a date that was refused or is unknown; of a refused, an unknown and an
offline write of each; of one message for one refusal; of a year ahead and behind; the agent's isolated-browser checks of
a long and a short name in both questions, in both languages, the space after the name measured; of
the calendar and the time window under the first, a middle and the last step, scrolled, at 1920×960, 1024×768 and
1024×640; `Tab`, `Esc` in each layer and the focus given back; a step dated here and moved on the Calendar, and the other way
round; the Calendar's own question as before; forced-colours mode; reduced motion; touch emulation; Korean and English; the
create and edit windows before and after; the comparison tool on the 3 comparisons; the user's stage judgment.

**Commit message:** `feat(task-window): a date on each step, and one question about a later deadline`.

### Task 322: [x] The project's chip above a task's title, and its deadline

Its number was once kept for a colour on the Grid's cards, which the user declined (Task 321); nothing of that is in it.

**Files and actions:**
- `src/components/bit-detail/parent-line.tsx`, `src/app/parts.css`, `src/app/globals.css` (`--taskwin-*`): the project's icon and
  name on one pale ground of the project's colour, without an edge, in place of the tile with its ink edge and the name beside
  it (proposal `b7-soft/c`). For a task only: a project's card and Grid get no chip of the project above them (the field
  상위 프로젝트 of its create and edit window stays). A long name is
  cut with "…" and keeps its tooltip, with the name alone; no path is shown.
- The chip is a shared part (for example `src/components/shared/project-chip.tsx`) with its catalog specimen
  (`src/app/dev/parts/`), since the Calendar phase uses it again (PROMOTION_MAP §3.7): eight colours, a long name, sizes by tokens,
  no branch on a theme.
- **The deadline** is always the day, "프로젝트 마감 1월 10일", as text alone, without a colour however near or past it is. Chosen at
  the stage on 3 looks × 8 states of the real window (user, 2026-12-27); it takes back the count of days ("D-7") planned that morning.
- `src/hooks/use-step-dates.ts` and tests: the line under a step past the project's deadline keeps its words (할일창-69, on the
  same day 할일창-71), since the head always shows the day; it goes also when a deadline has moved so that its date would be accepted
  (user, 2026-12-27).
- `src/lib/db/supabase-store.ts`, `src/components/bit-detail/chunk-pool.tsx`, `chunk-item.tsx`: `deleteChunk` gets its own
  verdict after the read, as `promoteBitToNode` has, and the step's delete follows it (Phase 68 MI-4; user, 2026-12-27).
  Gone counts as deleted; still there brings the toast; not known (the request still open after 15 seconds, or a read that
  failed) brings no toast, also none about its over-long title when the step goes later, and the step stays usable (SPEC
  Write feel). A delete that the server answers with `not_found` counts as gone.
- `maps/grid.json`: `task-parent-due`, if its label moves.
- Not here: the pulling window and the deadline beside the path (Task 317), the Calendar, and a chip on any other screen.
- Copy: 할일창-65, now 프로젝트 마감 {날짜} / Project due {date}.

**Dependencies:** Task 316.

**Authority:** real-use DECISION "After the look at the task window"; SPEC Bit Detail Popup (Head, A step's date and time),
Write feel (an unknown outcome); PLANNING_STANDARD §6 (a late answer).

**Visual reference:** by eye: proposal `#/options/b7-soft/c` of `grid-final-board-bundle-7@54b38de` (the Calendar's cards; the size
follows this window's line). The board has no such line; `grid-final-board@d32fc5f` `#/task/default/open` (1920×960) again = 1
comparison, whose difference here is kept by decision.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Bit Detail Popup.

**Observable acceptance:** a task of a project due on 1월 10일 shows its project's chip and "프로젝트 마감 1월 10일", the same in grey
when that is 7 days away, today or past; without a deadline the chip alone; an idea has no line. A step dated past the
project's deadline says "상위 프로젝트의 마감일보다 늦게 지정할 수 없어요", and the line goes once the project's deadline is moved
behind that date. A step whose delete loses its answer is not said to be still there when it is gone, or when that is not
known.

**Verification:** gate; tests of the deadline 7 days and 1 day away, today, past and in another year; of the refused line as
either deadline moves away and back, with the server's newer deadlines, and on the same day; of a step's delete refused, offline,
and with a lost answer, the step gone, still there or not known, and pressed again after it, with an over-long title typed in
it; the contrast of the chip's text for all eight colours (4.5:1 at least); the agent's isolated-browser checks at 1920×960 and
1024×640, the tooltip of a cut name by pointer (the line is to read only and no Tab stop), a forced unknown delete, forced-colours
mode, Korean and English; the comparison tool on the 1 comparison; the user's stage judgment.

**Commit message:** `feat(task-window): the project as a chip, and its deadline in words`.

### Task 317: [x] The pulling window, beside the path and in the task window

**Files and actions:**
- A pure function with tests (for example `src/lib/utils/pull-deadlines.ts`): from an item, its new deadline and the
  snapshot's rows, what the window lists, level by level, and each row's new date (SPEC The pulling window; SCHEMA Hook 2,
  "Which items the windows offer"): the chain of what is later; a time kept, or cut to the deadline right above; finished,
  undated and archived items left out; a project with everything done left out.
- The window (for example `src/components/shared/pull-window.tsx`) with its catalog specimen: the check part, its three
  states, the lines between the levels, 모두 on a long list, the cue, the two buttons; its keys; its list as it was when it
  opened; the last values while it closes.
- `src/components/layout/breadcrumb-deadline.tsx` and tests: the window in place of the older modal, whose words were about
  the opposite case; a time asks once its small window has closed (Task 321). The chip's look stays. **Without a deadline** it stays
  too, as its calendar icon alone, and opens the same small window; the path stays shown while it is open (user, 2026-12-26). After a clear
  the small window stays open with the focus on its date button, and closed it gives the focus to the chip; it closes when the pulling window
  comes (user, 2026-12-27). A time saved as the Grid is left asks nothing.
  With it go four faults of today's question (Phase 68 Task 321; user, 2026-12-27): `Cancel` while the answer is on its way closed it
  though the new date stayed, and nothing showed that it was on its way (mi-4); of two choices in a row whose first failed, the toast
  said that the previous one is back (mi-5); a question about a typed time could come over a task window or a surface opened by the
  press that ended the typing (mi-6); the second tap of a double tap more than 6px away answered it (mi-8, `DOUBLE_CLICK_PX` in
  `src/lib/press.ts`: wider for touch, for every caller).
- `bit-detail-popup.tsx`: the window for the task's own deadline and its later steps, saved at once, after the question about
  the parent. The steps pulled along keep their order (user, 2026-12-27).
- `src/hooks/use-node-actions.ts`, `use-bit-detail-actions.ts`: the store's `pull` option passed on, in a call that always
  names the item's deadline too (Phase 66 Task 307: what became of a lost answer is judged by it);
  `getChildDeadlineConflicts` goes with its last caller, in `src/lib/db/` too (a read; no method is added).
  `deadline-conflict-modal.tsx` stays for the Calendar.
- `src/lib/db/supabase-store.ts`: a save that extends its parent waits on the parent's send chain too, so that it and a pull
  of that parent reach the server in the order they were made (Phase 66 mi-3; user, 2026-12-26).
- Known (Phase 66 close review): a task that another tab turned into a project meanwhile is a deleted entry for the call,
  so the rest is written, the new project keeps its later date and nothing tells it.
- Copy: 할일창-43 to 할일창-45, 할일창-47 to 할일창-53, 공통-27; a new row for the icon alone, 마감일 추가 / Add due date.

**Dependencies:** Task 322.

**Authority:** SPEC The pulling window, Bit Detail Popup (Deadline), Breadcrumb reveal and Home button (the deadline chip);
SCHEMA Hook 2, scenario 2; real-use DECISION "Visual stage bundle 5"; PLANNING_STANDARD §6 (one action, one call; a late
answer).

**Visual reference:** none on the board. By eye: proposal `#/options/b5-pull` (its four states), `#/options/b5-pull-steps`
(both), but with SPEC's words, no headings over the groups and the old dates struck through (user, 2026-12-26). Not drawn, shown at the stage: a third level of projects, one step further in by the same line.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC The pulling window.

**Observable acceptance** (이사 of the seed is due in 14 days, 짐 싸기 in it in 6, with tasks in 4 and 6; the agent first adds
인터넷 설치 기사 방문 in 10 days at 15:00 and gives 우편물 전송 신청 a date in 12 days and a step in 11): 이사 moved beside the path
to 3 days from now lists three tasks (기존 인터넷 해지, due in 14 days, is the third), the step, 짐 싸기 and its two tasks, all
checked, and says the first one's title and 외 6개; `Enter` moves them all in one request, 인터넷 설치 기사 방문 to 15:00 on that
day; the same with that row unchecked leaves it in 10 days; 이사만 조정 moves the project
alone; its deadline cleared, the calendar icon stays in its place and sets one again; `Esc` leaves every date; 홈페이지 문구 쓰기 moved before two of its steps lists those two in its own window; a later date,
and an earlier one with nothing later inside, asks nothing; with 이사 all day on that day, 14 typed as its hour beside the path
asks once, when the time window closes, about what is later than 14:00, the task of 15:00 among it, and never about
01:00.

**Verification:** gate; tests of the list for every kind at every level down to a step in a task of a project of a project
of a Home project, for a first deadline, an earlier day, an earlier time on the same day, all-day against timed, a
sub-project without a deadline, a finished one, one that is early enough with something late in it, and items that were
already later before; of each row's new date with the time kept and cut; of checks passed down and 모두 in three states; of
the words for every mix of kinds, in both languages, with the particles after the name, after a day, an hour and a minute; of
one request for one press, with the list that was checked, from both places; of the question about the parent first and this
one after it; of an item moved, finished, trashed or pulled in another tab while the window is open and while the save runs,
the item itself among them; of a refused, an unknown and an offline save, everything rolled back together; the agent's
isolated-browser checks of each observable line, of `Tab`, `Space`, `Enter` and `Esc` in the window, held keys, the focus given
back to what opened it, a list of forty rows, the path revealed and hidden behind the window, Back on the production build;
`main` at 1024×768 and 1024×640; forced-colours mode; reduced motion; touch emulation; Korean and English; the Calendar's
drops as before; no reference left to what was removed; the user's stage judgment.

**Commit message:** `feat(deadline): an earlier deadline asks once what to pull along`.

### Task 318: [x] The pulling window in the edit windows

**Files and actions:**
- `src/components/grid/create-dialogs.tsx` (which holds the deadline question and its agreement today),
  `src/components/item-window/`, `src/hooks/use-edit-item.ts` and tests: in an edit, for a project and for a task with steps,
  Task 317's window when a date is chosen or a time finished, after the question about the parent.
  - Its answer is kept until 저장, goes in the same call as every other change, and lapses when the date is changed again or
    taken back.
  - `×` and `Esc` in it take the date back, and with it an agreement to move the parent's deadline that the same choice
    brought.
  - 저장 or `⌘Enter` before the question could come (the press that closes the time window, `item-window.tsx`; today
    `submit()` stops for the parent's question alone) brings it then: its two answers go on with that save, `×` and `Esc`
    save nothing. The parent's question at 저장 comes first here too.
  - A list with something checked counts as a change in `changesOf()`, so that 저장 sends it also when another tab has given
    the item the same date.
  - What 저장 sends is made from the rows as they are then: one that another tab moved, finished or took away is left out,
    and one that became late meanwhile is not pulled without being shown.
- A create asks nothing: nothing is inside a new item.
- Phase 67 mi-21 (user, 2026-12-26): an edit that moves the project's deadline too never gives it a later date than its
  question showed, also when another device changed the item's date meanwhile and this tab does not know: read again
  first, and ask again or send nothing, and send the item's date in the same call, as `use-dnd.ts` does for a move. The read alone
  is not enough: an earlier edit of the date can still be unanswered, and refused later (Phase 67 close review). SPEC Editing
  ("Only what was changed here is sent") gets this exception.
- Copy: none new.

**Dependencies:** Task 317.

**Authority:** SPEC The pulling window (Saving), Create and edit windows (Editing, A deadline later than the parent's, Closing);
SCHEMA Hook 2; real-use DECISION "Visual stage bundle 5"; PLANNING_STANDARD §6 (one action, one call; a late answer).

**Visual reference:** none; the window of Task 317 over the edit window, which has no scene.

**Observable acceptance:** in 프로젝트 수정 of 이사 a new title and a date in 3 days bring the window; 함께 조정 closes it and writes
nothing; 저장 writes the title, the date and what was checked in one request; another date before 저장 asks again; `Esc` in the
window brings the old date back and leaves the new title; closing the edit window with 버리기 leaves every date; in 할 일 수정 a task
moved before its steps lists them.

**Verification:** gate; tests of the answer kept, lapsed and sent, for a project and a task, with a title, a colour, a new parent
and the parent's extension in the same save; of 저장 by press, by `Enter` in the title and by `⌘Enter` with a time just typed and its
window still open, with and without the parent's question before it, and of each answer then; of the same date given by another tab
between the answer and 저장; of the two questions in a row and of each one's way back; of a refused, an unknown and
an offline save with the answer kept for the next press; of the question before a change is lost, which counts the date; of an item
inside moved, finished, added or trashed between the answer and 저장; of an item trashed while its question is open; the agent's
isolated-browser checks of each observable line on Home and in a Grid of each level, of `Tab`, `Esc` in each layer (the calendar, the
window, the edit window), held keys, the focus given back to the date button, a step back with the window open, a toast pressed over
it; `main` at 1024×768 and 1024×640; Hangul in the title before and after; forced-colours mode; reduced motion; touch emulation;
Korean and English; the create window and the task window before and after. The user sees it at acceptance; no stage of its own.

**Commit message:** `feat(edit): an earlier deadline in an edit window asks once what to pull along`.

### Task 334: [x] A yes in the task window moves the agreed project alone

A defect of Task 316's question, found by the Finish review of Task 318 and shown on screen (Phase 68 mi-10): while the
question about the project's deadline is open, another device moves the task to another project; 함께 조정 then moves that
project's deadline, about which nobody asked. The same can happen when an earlier move of the task is still unanswered and then
refused (by reading).

**Files and actions:**
- `src/components/bit-detail/bit-detail-popup.tsx` (`saveDue`), `src/hooks/use-bit-detail-actions.ts` and tests: a save that moves the
  project's deadline does what the edit window's does since Task 318 (`src/hooks/use-edit-item.ts`): read the account again first,
  judge the task, its project and the agreement as read, then send the date with the project that was judged, named only when
  the server may still hold another one. Naming the project without reading again is not enough: it would move the task back.
  - In another project by then, or that one's deadline is earlier: nothing is sent and the question comes again for the project
    as it is now, with the answer about the steps kept.
  - Gone, in Trash or in Archive, or the account cannot be read: nothing is sent, and the toast that a refused deadline has today
    tells it once; the offline toast when that is why. An account that was left meanwhile sends and tells nothing.
  - A date chosen meanwhile, or a change of it after the window was closed, is not written over.
  - A save that does not move the project's deadline reads nothing and goes as today.
- What both windows need is one part (the reading again and the project that the server holds, now inside `use-edit-item.ts`), not a
  copy. The edit window's behavior does not change.
- The chosen date shows at once, as today, and goes back when nothing is sent (SPEC Write feel).
- Not here: a step's date (`use-step-dates.ts`), whose yes moves its own task alone, and the Calendar's older question.
- SPEC Bit Detail Popup (Deadline) gets the rule. No new copy, look, SQL or `DataStore` method.

**Dependencies:** Task 318.

**Authority:** SPEC The pulling window ("Its yes holds for that project alone"), Bit Detail Popup (Deadline), Create and edit windows
(Editing); SCHEMA Hook 2; PLANNING_STANDARD §6 (one action, one call; a late answer).

**Visual reference:** none; nothing new is drawn.

**Observable acceptance:** the question about 사이트 개편 is open in the task window of 홈페이지 문구 쓰기; another device moves the task to
집안일, due earlier than the chosen date; 함께 조정 changes no deadline and the question comes again, now naming 집안일; 함께 조정 there
moves 집안일 and the task in one request, and 사이트 개편 keeps its date.

**Verification:** gate; failing tests first, through the real hooks and store to the server that counts requests
(`pull-server-test-utils.ts`): the task moved, made later, trashed or archived elsewhere while each of the two questions is open; an
earlier move unanswered and then refused; the project's deadline moved out of the way; a slow read with a newer date chosen
meanwhile, and with the window closed; a failed read, offline, an account that was left; with and without steps pulled along; each
guard taken away once; the edit window's tests unchanged; the agent's isolated-browser checks of the acceptance with a second
device imitated by requests, a slow read, the focus after the question that comes again, and the edit window as before. No stage
for the user; the user accepts by the checkpoint.

**Commit message:** `fix(task-window): a yes about the project's deadline moves that project alone`.
