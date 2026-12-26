# Phase 67 — Cards

## Completion-time scope

Closed 2026-12-26. Tasks 309–314 are user-accepted (2026-12-26), in the order 309, 314,
310, 311, 312, 313. App lane, on branch `phase-67/cards`, beside the DB lane's Phase 66,
which merged first. No migration.

309: a project on Home can have a deadline and stands in the Calendar on its day; the
comparison tool picks a day by its distance from today. Found with it and fixed: an item
dropped on another day keeps its time, a drop on the Calendar lands on what shows under the
pointer, and a drag inside the pools changes nothing.

310: progress, a project with everything done, two urgency levels by local calendar day, and
a clock that redraws the cards and the Calendar's dot by time alone.

311: the Grid's lines, crosses and frame, and the project card with its drawing, progress
and deadline mark in three sizes; the tooltip of a cut title, one part for both cards.

312: the task card with its circle, mark, priority and step bar, one to four cells wide by
what it needs; NEW on what was made in this tab.

313: one answer (`drop-answer.ts`) for what a drag shows, says and does, by pointer, touch
and key; refusals without a question; one move question, and after it the deadline question
for a task that is due after its new project.

314: each failed create has a toast of its own, in a stack that is never folded; a create
whose named cell was taken is sent once more, into the nearest empty cell; both ends of a
long quick-add title fade.

Tasks 314, 310 and 311 ran unattended in the night of 2026-12-26. mi-1 for tasks and steps,
mi-3 to mi-5, mi-13, mi-18, mi-20 and mi-21 have their rows in `Issues_Deferred.md`; the other
items are closed. What the close itself found is in the ledger, Close.

## Task contracts at close

App lane, branch `phase-67/cards`, beside Phase 66. The cards of Home and of a project's Grid
as the board draws them, the rules behind them, moving a card, a project on Home with a
deadline, and what quick add and its toasts have left. 11 scenes (PROMOTION_MAP §5: `grid/*` of
phase 5). No migration.

**Task order:** 309 → 310 → 311 → 312 → 313, each waiting for the one before, and 314 at any
point once the phase is open. Six tasks, three user visual judgments planned (311: 1, 312: 1,
313: 1), 13 comparisons.

### Shared rules for every Phase 67 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the
  close runs both once, after merging `main`, holding the hold file.
- **Database:** no task edits `supabase/` or `src/lib/db/`. A task that finds it needs either
  stops and reports to the user.
- **Hold file:** as "Lanes and phase waits", for browser checks, comparisons, `expert` reviews
  and the user's window alike.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the hidden themes and
  dark mode are not checked. Each visual task names its answer key and runs the comparison tool
  before its user stage. Every new part is also checked in the real screen, in forced-colours
  mode and under reduced motion. A task that rebuilds a part removes that part's hidden-theme CSS
  and the theme-only assertions of its tests.
- **Copy:** a task moves only the rows it names into the resources (Korean from 확정, English from
  영문 확정, which the task writes into `ko-copy.tsv` by the English copy rule). A row the table
  lacks takes the user's chosen wording, or is set with the user, rendered. A task that moves or
  renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit (Phase 57 mi-1).
- **The Ideas page** uses the same card components (`presentation="inbox-explorer"`): each task
  that changes one shows that page's Explorer before and after; its layout, its own rules and its
  staging cards stay.
- **Reused, not built again:** the project icon component and the colour function (Task 301); the
  tooltip of a cut title (`cut-title-tooltip.tsx`); the width rule of the quick-add field
  (`cell-span.ts`); the alert part; the comparison tool.
- **Kept differences**, known before the first comparison: the sidebar's width, so the cells are a
  little wider; cards with a deadline do not fade (`project-aging-due`, 스페인어 and 캠핑 in
  `home`); the Calendar's dot; dates that follow the seed's moment. A project's progress is
  no such difference: 4/18 on 사이트 개편 is the count of its direct items in the seed.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: Home
  and one project's Grid look as accepted, a card dragged and one moved by key, a task completed by
  its circle and brought back, a Home project given a deadline and cleared again, no console error.

### Task 309: [x] The comparison maps' days, and a project on Home with a deadline

**Files and actions:**
- `scripts/visual-compare/run.mjs`, `plan.ts`, `maps/README.md` and tests, `maps/grid.json`: a step can
  name a day by its distance from today (or from an item's own deadline), and every step that picks
  one by its number (`data-iso$='-29'`, `[data-slot=calendar-day] >> nth=20`) takes that form. What
  such a step shows in the picture is listed as a data difference, as other dates are.
- `src/components/item-window/item-form.ts`, `item-window.tsx` and tests: 마감일 for a project
  wherever it goes, Home included, in a create and an edit; the kind toggle keeps it.
  `hasDeadline()` and its callers go when every kind has the field.
- `src/hooks/use-calendar-data.ts`, `use-global-urgency.ts` and tests: the two `node.level !== 0`
  filters of Phase 10 go; a system Node stays out.
- What the Calendar does with an item is checked for a project of Home: its press opens its Grid, its
  drop on another day and its `×` write its date. `Issues_Deferred.md`: Phase 64 mi-4 keeps the
  built-in Nodes in the pool alone.
- Added (user, 2026-12-26): an item dropped on a day keeps its time, and a project without a
  date gets the day all day; one dragged from a pool and let go on a pool keeps its date
  (`src/hooks/use-dnd.ts`); a drop lands on what is under the pointer (`src/lib/calendar-dnd.ts`,
  `src/app/calendar/layout.tsx`), and the month shows the items of every day it draws.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SPEC Create and edit windows (Fields), Route `/calendar/weekly`; SCHEMA `nodes`
(`deadline`), Key Queries (All calendar items, Global urgency); real-use DECISION "Visual stage bundle
5" (a project on Home; the maps); Phase 65 ledger, Task 304 Checkpoint.

**Visual reference:** none; no new look: the field, the Calendar's items and the dot are the ones of
today.

**Observable acceptance:** `+` → 프로젝트 on Home shows 마감일, empty; 캠핑 made there with 일주일 뒤 stands
on its day in the weekly and the monthly Calendar, and its press opens it; 프로젝트 수정 on 사이트 개편 shows
its deadline and can clear it; with the only near deadline of the account on a Home project the
Calendar's dot shows; the comparison tool runs its date scenes today, and its rule for a day
gives the right one on 30 December and on 2 January.

**Verification:** gate; tests of a Home project created, edited and cleared, of the toggle on Home with
a date, of a date later than nothing (no question on Home) and of a task's date later than its Home
project's (the question, naming it), of both Calendar views, of the dot with one Home project, of the
built-in Nodes left out; tests of the step's day at a month's and a year's end; the tool run on every
scene whose steps pick a day, 0 failed steps, on the real date only: with the browser's clock moved
the sign-in reads as expired; the agent's isolated-browser checks of each observable line, of a drop of a
Home project from the Calendar's pool and of its `×`, Korean and English, `main` at 1024×768.

**Commit message:** `feat(deadline): a project on Home can have a deadline; comparison maps pick days by distance`.

### Task 310: [x] The rules of the new cards

**Files and actions:**
- `src/lib/utils/urgency.ts`, `src/lib/constants.ts`, `src/types/index.ts` and tests: near, soon and
  overdue by local calendar days (SCHEMA Key Queries, Deadline urgency), an all-day deadline until the
  end of its day (Phase 57 mi-7).
- `src/lib/utils/completion.ts` and tests: beside the completion of a Node, how many of its counted
  items are complete, of how many, and whether all are, on Home too, where that never means complete
  (user, 2026-12-25).
- One hook for what the cards need from the snapshot, beside `use-aging-inputs.ts`, so that no card reads
  by itself: progress and all done for the whole account, a task's steps for the shown Grid alone, since
  reading every task's steps costs about 90 ms per change at the account limits (user, 2026-12-26).
- One hook that makes its users draw again at local midnight, when the next shown deadline passes and
  when the tab is looked at again (Phase 55 mi-7); the cards, the aging and the Calendar's dot use it.
- `src/lib/locale/format-date.ts` and tests: `formatDeadlineMark()` gives the date from eight days on.
- `src/hooks/use-global-urgency.ts`, `src/components/layout/sidebar.tsx` and tests: the dot in two levels,
  overdue in the upper one's colour until the sidebar phase; a project with everything done, Home
  included, does not count.
- `--urgency-near`, `--urgency-soon` and `--urgency-overdue` in `src/app/globals.css`, measured on `grid/home`
  and `grid/project`, as rows of the token table, read by the Calendar's dot; `--urgency-1` to `-3` go with it, their only
  reader. Today's task card has no urgency colour: until Task 312 redraws it, it blinks by the two levels
  (user, 2026-12-26).
- Removed, with their tests: `src/hooks/use-node-urgency.ts` (Phase 55 mi-4),
  `src/components/shared/deadline-conflict-overlay.tsx`.
  The comment in `src/lib/db/write-errors.ts` that names the overlay loses that name: the one
  exception to this phase's rule on `src/lib/db/`, a comment only (user, 2026-12-26).

**Dependencies:** Task 309 (both write `use-global-urgency.ts`).

**Authority:** SCHEMA Key Queries (Deadline urgency, Global urgency, Node completion check, Aging state),
`nodes` Completion; SPEC Grid cards (The deadline on a card, Time alone redraws the cards); mockup
DECISION "Urgency levels change", "Completion rule"; real-use DECISION "Visual stage bundle 5".

**Visual reference:** none; the dot's two colours are measured as above.

**Observable acceptance:** a task due in four days is near and one due in three is soon, at any hour of
the day; one due today all day is soon until midnight and overdue after it, on a screen that nobody
touched; a finished task and a project with everything done light no dot, a Home project included, and a
new task in it lights it again; 사이트 개편 counts its direct items alone, without its empty projects.

**Verification:** gate; tests of every edge between two levels, at 00:00 and 23:59, all day and timed, over
a change of month and year and, with the time zone set, over a change to summer time; of progress for
an empty project, one that holds only empty ones, a finished one inside, trashed and archived items; of
a Home project with nothing, something and everything done; of the redraw with a faked clock at midnight,
at a deadline's moment and on coming back to a tab that slept, with no fetch and no timer left behind; of
the text at 0, 1, 7 and 8 days, past, in both languages; no reference left to the removed files; the
Calendar, the Ideas page and today's cards before and after in the agent's isolated browser.

**Commit message:** `feat(cards): two urgency levels by calendar day, progress and steps counted once`.

### Task 311: [x] The Grid's ground and the project card

**Files and actions:**
- `src/app/globals.css`, `src/app/parts.css`, `src/components/grid/grid-cell.tsx`, `grid-view.tsx` and
  tests: cells that touch, their lines and crosses, the Default frame's padding (DESIGN_TOKENS, "The
  Grid's ground"); the quick-add field, the open cell, the focus ring and the drop target sit on the same
  lines; today's drag still finds its cells.
- `src/components/grid/node-card.tsx` and tests: `ProjectIcon` with its face in the project's colour (Phase
  64 mi-3), the title, the progress, the deadline mark with the tinted cell once it has passed, the
  finished look; the 2px lift; the two smaller forms by the cell's size, the `…` over the mark in the
  second (Phase 60 mi-6, its part here). A Home project with everything done shows its date plain and no
  finished look.
- Aging as a state, not a filter, for the project card: `src/lib/utils/aging.ts`, the tokens for its drawing.
  The task card keeps the filter until Task 312.
- The tooltip of a cut title for a card on the Grid: `explorer-title-tooltip.tsx` becomes one part for both, takes
  the focus of the card's shell, stays inside the window and is silent during a drag, with a menu open and
  under a window.
- The Grid, its cells and its cards inside the screen-language boundary: `src/lib/copy/grid.ts`, the names that
  assistive technology reads; the maps' labels.
- `src/lib/animations/`: the hover and drag scales go; a new card grows in, a trashed one shrinks and sinks,
  cards already there do not move when a Grid opens.
- `docs/DESIGN_TOKENS.md`: "Responsive Grid Node Tokens" rewritten with what the steps keep of it.
- `src/components/triage/hierarchy-explorer.tsx` only where a card's props change.
- The counts of `useCardCounts()` (Task 310) can come after the cards: a Node without an entry is unknown, so its
  deadline shows no urgency and no blink starts yet; a test where the counts come last (Task 310 mi-12).
- Copy: Grid-24, Grid-28, 공통-17, 날짜-1 to 날짜-4.

**Dependencies:** Task 310.

**Authority:** SPEC Grid cards (A project's card, The deadline on a card, Aging, A cut title, Small windows,
Where else the parts appear), Item menus and Grid keyboard (the `…`, the focus look); DESIGN_TOKENS "Parts
(Phases 67 and 68)", "Project icons"; mockup DECISION "Motion", "Frame", "Small windows".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/home` (1920×960 and 1024×768) =
2, `home-w1440` (1440×900) = 1, `home-w1152` (1152×720) = 1; 4 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** Home shows each project's drawing in its colour, its name, 4/18 under 사이트 개편 and its own
date or mark; a project past its deadline stands in a tinted cell with 마감지남; the same project with
everything in it done shows the date alone; a cut name is read whole on the pointer and on the arrow keys;
at 1024×768 every name is still there and the `…` lies over the mark while it shows; nothing shows
`Box` or a drawing in pale colour on white.

**Verification:** gate; tests of the card in every state (no deadline, date, near, soon, overdue, finished,
a Home project with everything done, empty, stagnant, neglected, with a menu open, focused, dragged), of a
stored icon without a drawing and a stored colour outside the eight, of the tooltip's rules, of the
language; the agent's isolated-browser checks of the arrows over a whole Grid with the ring at each edge,
of the menu's three ways, quick add in the first and last cell, a drag and a drop at each edge, the tooltip
at each edge of the window; of a page left open while its clock moves over midnight and past a
deadline, whose card changes by itself (the clock starts behind the real time and moves up to it at most,
since a sign-in reads as expired under a clock ahead); of a Home project whose items are all done, on its card and in the
dot, and then given a new task; the blink once at opening and not under reduced motion; `main` at 1024×768
and 1024×640 for overflow; forced-colours mode; touch emulation; Korean and English; the Ideas page's
Explorer before and after; the comparison tool on the 4 comparisons; the user's stage judgment.

**Commit message:** `feat(cards): the Grid's lines and the project card`.

### Task 312: [x] The task card

**Files and actions:**
- `src/components/grid/bit-card.tsx`, `grid-view.tsx` and tests: the circle that completes, the title, the
  deadline mark, the priority, the step bar with the real count; no icon; no `Done?`; the finished look at
  full contrast in place of `opacity-50` (Phase 57 mi-4); aging as a state; the two smaller forms, the
  priority as its first letter in the second; the tooltip of a cut title. The two `…` rules of `parts.css`
  (Phase 60 mi-6), the aging filter and the three endless blink animations go
  with their last reader.
- **The circle:** a press completes or brings back, once, by the same write as the menu's row, and does not
  open the window; a press that moves past the drag's distance drags; by touch, a held press lifts the card
  and never completes.
- **The width:** one pure function for the cells a card takes, shared with the quick-add field
  (`quick-add-width.ts`): as many as its content needs, at most four, stopping before a taken cell and at the
  edge. One measuring pass for the Grid, again when a font has loaded, the window or the content changes, or
  a card in the way comes or goes.
- **NEW:** a store for this tab of what was made here and not yet left behind, written by
  `src/hooks/use-create-item.ts`, cleared for a Grid when it is left; the mark on both cards.
- `src/app/globals.css`, `parts.css`: the tokens of the card, of its aging and of NEW, measured.
- Closes ISSUE-20-02, Phase 60 mi-6, Phase 57 mi-4 for the cards, Phase 64 mi-3 for the cards; for the width
  Phase 48 mi-5, Phase 55 mi-6, Phase 65 mi-8 and Phase 60 mi-38, whose covered cells wait for the Bit span.
- `src/components/triage/hierarchy-explorer.tsx` only where a card's props change.
- A task without an entry in the steps of `useCardCounts()` is unknown, not without steps: neither its bar nor its
  width jumps when the Grid changes (Task 310 mi-12).
- Copy: 공통-1, 공통-24 to 공통-26 and their first letters, 공통-6 and 메뉴-10 for the circle's two names,
  알림-5 (NEW).

**Dependencies:** Task 311.

**Authority:** SPEC Grid cards (A task's card, Width, NEW, Small windows), Bit Detail Popup (what a click opens);
SCHEMA `bits` (`icon`, Progress bar), Key Queries; DESIGN_TOKENS "Parts (Phases 67 and 68)"; mockup DECISION
"Card information", "Small windows"; footprint DECISION; real-use DECISION "Visual stage bundle 5".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/project` (1920×960 and 1024×768) =
2, `project-newly`, `project-aging-due` (1920×960) = 2, `project-w1440` (1440×900) = 1, `project-w1152`
(1152×720) = 1; 6 comparisons. By eye: proposal `#/options/b5-span` (A), `#/options/b5-span/w1024`.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** in 사이트 개편 the circle of 접근성 점검 completes it without opening it, and brings it back;
홈페이지 문구 쓰기 shows 1/3 as its window does; a title of 54 letters takes four cells and ends in "…", takes
two when a card stands in the third cell, and four again once that card is moved away; one in the last column
stays in it; a task made by quick add carries NEW until another Grid is opened, and one made for another
project carries it there; a task past its deadline says 마감지남 and nothing covers it.

**Verification:** gate; tests of the width (one to four cells, a taken cell, the edge, a title of 200 letters, an
unspaced one, each mark and priority beside it), of the circle (pressed, pressed twice, held, refused,
offline, unknown outcome, while promoting), of the bar at 0, some and all steps, of the card in every state
as for the project card, of NEW through every way of making, a refused create, one that landed in another
cell than it named, an undone trash, a reload and a step back; the agent's isolated-browser checks of the circle by pointer and by touch against a drag, a
click and the menu's row, of a press and a right-click on a covered cell, of a card dropped on one and
taken away again, of a wide card's focus ring and tooltip at each edge, of the window resized with the Grid
open, of a deadline given and cleared from the window behind which the card changes; reduced motion;
`main` at 1024×768 and 1024×640; forced-colours mode; Korean and English; the Ideas page's Explorer before
and after; a Grid of 162 cards, in a signed-in local account since a guest's limits do not hold it, opened and dragged in
without a visible delay; the comparison tool on the 6
comparisons; the user's stage judgment.

**Commit message:** `feat(cards): the task card, up to four cells wide, with its circle and its steps`.

### Task 313: [x] Moving a card

**Files and actions:**
- `src/lib/grid-dnd.ts`, `src/hooks/use-dnd.ts` (`endDrag`, which decides the drop today),
  `src/components/grid/grid-cell.tsx`, `grid-view.tsx` and tests: one answer to "what takes
  this card here", for the pointer and for the keys, which the drop and the signals both use: the delete target, a
  segment of the path or a project under the pointer, else the cell under the card's first cell, else the
  project that stands in that cell (Phase 65 mi-14).
- A project, or a segment of the path, that cannot take the card asks nothing: the card goes back and a toast says
  why: the full Grid, the move into itself or the move below the deepest level, all three in the device language, in
  words set at the stage (user, 2026-12-26).
- A task due after the project it is moved into (this phase's mi-19; user, 2026-12-26): once the move is confirmed the
  question of the edit window asks (`deadline-question.tsx`), and 함께 조정 sends the move with `extendParent`. The
  question gets its new words and look here, for the create and edit windows too: 할일창-1, 할일창-2, 할일창-11,
  할일창-13, 만들기-111; 할일창-3 and 만들기-37 go.
- The signals: the faint origin, the target, the origin as the target when the card is back over it, without
  the card's shadow; a project that takes the card with 안으로 옮기기, one that cannot without it; a task's cell with 할 일이 있는 칸이에요;
  a cell that a wide card only covers as the empty cell it is.
- The keyboard drag: the further lift, the strip of keys that follows the card and stands above it on the last
  row (proposal `b5-keymove`, B).
- `src/components/layout/grid-runtime.tsx` and tests: what a screen reader hears at each step, in the device
  language, by title and place (Phase 60 mi-18); the two move questions as alerts at `--grid-confirm-width`
  with the focus on 취소, which keep their words while they close (Phase 57 mi-9, Phase 60 mi-24, their part).
- From this phase's ledger (user, 2026-12-26): a moved card neither shrinks at its origin nor grows in at its target,
  since it is not new (mi-15); a card's stop is described by what the card says besides its title, a project's
  progress and mark, a task's too (mi-16); no click follows a cancelled drag, so it neither completes nor opens a task
  (mi-17).
- Copy: Grid-29 to Grid-32, 공통-8, 공통-27. The words of the two questions, of the spoken steps and of the three
  refusals, which the table lacks, are set at the stage.

**Dependencies:** Task 312.

**Authority:** SPEC Grid cards (Moving a card), Item menus and Grid keyboard (Keyboard drag, Touch); mockup DECISION
"Dragging back to the origin cell"; real-use DECISION "Visual stage bundle 5"; DESIGN_TOKENS "Parts (Phases 67 and
68)".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/` `project-drag-away`,
`project-drag-back`, `project-drag-bit-back` (1920×960) = 3 comparisons. By eye: proposal
`#/options/b5-keymove` (B), `#/options/b5-onto` (A).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** 사이트맵 정리 dragged over 디자인 lights it with 안으로 옮기기 and the drop asks; over a task it says
할 일이 있는 칸이에요 and the drop writes nothing; back over its own cell that cell is lit and the drop writes
nothing; `Space` and four arrows show the target beside the lifted card and the keys under it, on the last row
above it; a wide card held at its right end over an empty cell says 안으로 옮기기 when its first cell is over a
project, before it is dropped; a screen reader hears "'콘텐츠', 2행 6열".

**Verification:** gate; tests of the one answer for every place of the pointer and of the card, one cell wide and
four, by pointer and by key, at each edge and corner; of the signal and the drop agreeing in each; of a
target that is trashed, filled or moved in another tab during the drag; of a full, a too deep and an own
project, where nothing is asked or written; of what is spoken when a card is
lifted, moved, dropped, refused and put back, in both languages; of the questions answered once, held keys,
their words while they close; the agent's isolated-browser checks with `scripts/dev-fixtures/drag.js`, by mouse,
by touch emulation and by key, of `Esc`, a pointer press, a step back and `Alt+T` during a drag by key, of the
toasts during a drag, of a drop on the path and on the delete target; the Calendar's and the Ideas page's own
drags before and after, since they share the library's sensors; reduced motion; forced-colours mode; `main` at
1024×768; Korean and English; the comparison tool on the 3 comparisons; the user's stage judgment.

**Commit message:** `feat(cards): a dragged card says where it goes, by pointer and by key`.

### Task 314: [x] What quick add and its toasts have left

It leans on no other task of this phase, and on no look of the cards: it can run before, between or after them.
With Task 312 it shares `use-create-item.ts`, with 311 and 312 `parts.css`: whichever comes second starts from the
other's commit, and of 312 and 314 the second one tests that NEW follows a create sent once more into another cell.

**Files and actions:**
- `src/lib/feedback/toast.tsx`, `src/lib/copy/feedback.ts`, `src/lib/feedback/create-refusal.ts` and tests: a create
  that failed (알림-13) or met the account's limit (상태-42, 알림-15) has a toast of its own with its title, at most
  three in view, as the unsettled one (알림-16) has; 알림-14 goes with its last reader (Phase 65 mi-5).
- `src/components/grid/quick-add-field.tsx`, `src/lib/quick-add-leave.ts` and tests: a project that becomes
  unavailable while a title is typed into it: the field closes, nothing is created, and 알림-13 names the title
  (Phase 65 mi-7). The same code also runs when the app goes with its account: then nothing is told.
- `src/lib/feedback/create-toast.ts` and its callers: "the Grid on screen" is the one where the title was typed and
  which is still in view, judged when the create starts and again at the answer; leaving for another page gives
  the toast with the place and 열기 (Phase 65 mi-9).
- `src/hooks/use-create-item.ts` and tests: a create that names a cell and is refused because the cell is taken
  (`cell_taken`) waits for a fresh read of the account (`getSessionController().store.refetch()`, as
  `use-backup.ts` does, which joins a read already under way) and is sent once more, with a new id, into the
  nearest empty cell; a second refusal,
  a full Grid and an unknown outcome are told as today, and nothing is sent again after an unknown one (Phase 65
  mi-10).
- `src/app/parts.css`: the field's fade at its right end while text lies beyond it (Phase 65 mi-11).
- `src/components/feedback/app-toaster.tsx`, `src/app/globals.css` and tests: the toast stack is never folded, for every
  toast and without an exception, a drag included (user, 2026-12-26).
- `Issues_Deferred.md`: Phase 65 mi-6 and Phase 61 mi-11 closed as they are (user, 2026-12-25).
- Copy: none new.

**Dependencies:** this phase's lifecycle gate only.

**Authority:** SPEC Quick add (What it makes, The field, Failure, a toast over the field), Toasts (Create toasts,
Bursts), Feedback copy, Write feel (Unknown outcome); PLANNING_STANDARD §6 (One action, one call, and its one
exception); real-use DECISION "Visual stage bundle 5".

**Visual reference:** none; the fade is the left one's, turned.

**Observable acceptance:** 우유, 빵 and 계란 refused one after another leave three toasts, each with its name; a title
half typed in 사이트 개편 while another tab trashes it is named in a toast; 우유 typed on Home and left by a press on
사이트 개편 says 홈에 만들었어요 with 열기, however fast the answer comes; a title typed into a cell that another tab
has just taken lands in the next empty one; `Home` in a long title fades its right end.

**Verification:** gate; tests of three, four and mixed failures, of the limit's toasts for both kinds, of the counted
form gone, of an unavailable Grid with text, without text and during a composition, of a sign-out, an expired
session and a restore with text in the field, which tell nothing, of the place judged for a
slow, a fast and a late answer, of a cell taken once, twice and with the Grid full, of a refetch that fails, of an
unknown outcome after the second send, offline between the two, of `onPlaced` and the focus following the second
cell; the agent's
isolated-browser checks with two tabs and with the development state switch for each observable line, of the
launcher's and the window's creates, which share the owner, before and after; a toast closed by its `×` over an
open field, which keeps its text; Hangul typed with real composition events; reduced motion; forced-colours mode;
Korean and English; `main` at 1024×768.

**Commit message:** `fix(quick-add): every failed title can be read, and a taken cell gives the next one`.
