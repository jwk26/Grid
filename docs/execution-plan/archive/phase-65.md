# Phase 65 — Create and edit windows

## Completion-time scope

Closed 2026-12-25. Tasks 303–305 are user-accepted (2026-12-25), in that order. App
lane, on branch `phase-65/create-edit-windows`, after Phases 63 and 64. No migration.

303: one window makes a project or a task (`src/components/item-window/`, shown by its
one host, `create-dialogs.tsx`), with the kind toggle, the priority row and the colour
swatches as parts, the icon button, and a date picker whose date and time each have
their own `×`; a refusal is a line in the window and keeps what was typed.

304: the parent field with the launcher's list, the question about a deadline later
than the parent's, answered by one save for both, and the ways out: a question before
text is lost, a toast's 열기, and a step back, over which the window stays while it
holds something. Create Node, Create Bit and the Calendar's parent selector are gone.

305: the same window edits a project or a task and sends only what was changed; a task
can be moved from it, which a toast tells. The Edit Node dialog and `dialog-fit` are
gone. Fixed with it: a card dropped on a taken cell could not be dragged again (mi-13).

16 comparisons, four user visual judgments. Task 304 ran unattended in the night of
2026-12-25, and Task 305 beside it on a branch of its own that could be thrown away. mi-2,
mi-3, mi-12 and mi-13 closed; mi-1, mi-4 to mi-11 and mi-14 have their rows in
`Issues_Deferred.md`, mi-5 to mi-11 from a check of quick add (Phase 61) that is no part
of these tasks. Workflow trials: ledger, Close.

## Task contracts at close

App lane, branch `phase-65/create-edit-windows`, after Phases 63 and 64. One window
creates and edits projects and tasks, in place of three dialogs. 16 scenes
(PROMOTION_MAP §5: `create/*` without `scratch`). No migration.

**Task order:** 303 → 304 → 305, each waiting for the one before. Three tasks, four
user visual judgments planned (303: 2, 304: 1, 305: 1), 16 comparisons.

### Shared rules for every Phase 65 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every
  task; the close runs both once, after merging `main`. The hold file is not needed
  while no DB-lane phase is open; `/run-phase 65` says which holds.
- **Database:** no task edits `supabase/` or adds a `DataStore` method. A task that
  finds it needs SQL stops and reports to the user.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the hidden
  themes and dark mode are not checked. Each visual task names its answer key and runs
  the comparison tool before its user stage. Every new part is also checked in the real
  screen, in forced-colours mode and under reduced motion.
- **Drawings:** only the drawings themselves come from the board, as Grid's own assets
  (CLAUDE.md References); its components, CSS and class names do not.
- **Copy:** a task moves only the rows it names into the resources (Korean from 확정,
  English from 영문 확정, which the task writes into `ko-copy.tsv` by the English copy
  rule). A row the table lacks takes the user's chosen wording, or is set with the
  user, rendered. A task that moves or renames a pairing label fixes
  `scripts/visual-compare/maps/` in the same commit (Phase 57 mi-1).
- **Reused, not built again:** the refusal line, the question before text is lost and
  the module that asks an open window (Task 302); the icon picker's content, the icon
  component and the colour function (Task 301); the parent list and its model
  (`use-parent-list.ts`, `parent-list.tsx`, Phase 61); `useCreateItem()`; the store's
  options (Task 299).
- **The store's options** (`CreateItemOption`, `UpdateNodeOption` and `updateBit`'s in
  `datastore.ts`): the task that first passes one widens the option type of its hook,
  `use-grid-actions.ts` (304), `use-node-actions.ts` or `use-bit-detail-actions.ts` (305).
  A project's edit window always names `parentDeadline`, with `report: false`; the
  breadcrumb's date and a drag do not. The only refusal that the development switch forces
  on these writes is `cell_taken`. For a deadline refused by the server, delay the write
  with the switch (5 seconds) and change the parent's date in a second tab meanwhile;
  coming back to a tab refetches, so the window would otherwise ask by itself.
- **A create tried again:** with the same id, an item that was already made can look
  like a failure (`cell_taken`, or `23505` in another cell), so a window that keeps the
  id for a second try must not tell it as one (Phase 63 close review; user, 2026-12-24).
- **Language:** the window, its questions and lines speak the device language over
  screens not yet redrawn.
- **Kept differences**, known before the first comparison: `create/node-new` and
  `node-icon` show Folder as the default where it is the 2×2 icon now; the second
  deadline button reads 일주일 뒤; the scenes with a deadline row draw a 종일 button and no 시간
  pill; a parent's name has 에 after it; `esc-confirm` has 이어서 작성 where it is 취소;
  `parent-change` has 현재 at the right end; the page behind the window.
- **One save for one press:** a create, an edit, a move and an extension are one call
  each; a task never sequences two.
- **Production:** no migration, so the merge is the deploy. After it, a short check
  signed in: a task made and edited in the window, a project edited, the test items sent
  to Trash, no console error.

### Task 303: [x] The create window

**Files and actions:**
- The window (for example `src/components/item-window/`) and tests: the frame, the kind
  toggle, the title with its count, the icon button with its popover around Task 301's
  picker, the colour swatches, the priority row, the deadline row, the foot; one form for
  both kinds that keeps what belongs to each; the buttons dimmed but focusable, for which
  `pendingButton()` (`use-pending-action.ts`), whose `blocked` is a real `disabled` today,
  gets a dimmed state that takes the focus (Phase 60 mi-34); its other callers stay.
- New parts in `src/components/ui/`: the segmented toggle, the radio row and the swatches,
  with catalog specimens.
- `src/components/shared/date-first-deadline-picker.tsx` and tests: 일주일 뒤 (공통-31:
  the table's row, `COMMON_COPY` and `copy-table.test.ts` in one commit; 캘린더-4 with
  it), the date button with its word, the 시간 pill that comes with a date, a `×` on the
  date and one on the time (user, 2026-12-25; the time's keeps the date, all day again; there is no 종일 button), and the calendar beside
  the window when there is no room below, with 28px cells in a low window. The task window and the breadcrumb
  use the same picker: they get the button's new name and nothing else.
- `src/components/grid/create-dialogs.tsx` (the host), `quick-capture-store.ts`,
  `launcher.tsx` and `use-create-item.ts`: the host shows the window for a project and for
  a task whose parent is known. A request also carries the Grid it was opened on, apart from the
  parent, which `⌘Enter` can have changed, so that the project side always knows its own target.
- The line that says where a project goes, whenever that is not the Grid behind the window
  (SPEC Fields, Where a project goes; user, 2026-12-24): one pure function of the target and the
  page in view, read live. Two stopgaps on this branch only, both removed by Task
  304: a task asked for without a parent still gets today's Create Bit dialog, and in a
  window where no parent is known the 할 일 side of the toggle is dimmed; a deadline past the
  parent's gets the refusal line instead of the question.
- `src/lib/feedback/create-refusal.ts`, `feedback.ts`: every line of SPEC Feedback copy
  that a create can get, in the device language, on the refusal line (Phase 61 mi-5 and
  mi-6, the create part).
- Copy: 만들기-1, 만들기-3, 만들기-11, 만들기-13 to 만들기-19, 만들기-22, 만들기-28, 만들기-30,
  만들기-32, 만들기-34, 만들기-36, 만들기-41 to 만들기-46, 공통-27, 공통-34, 공통-39, 공통-40,
  캘린더-3 and the date rows they need; 만들기-89 (시간), 만들기-90 (시간 지우기), the refusals
  만들기-92, 만들기-93, 만들기-95 and 만들기-96, and 공통-20 (홈; 만들기-2 and 만들기-4 are the bare
  name); the project title's placeholder and the reason when the Grid a project goes into is
  full, which the table lacks; 공통-35 (마감 지우기, the accessible name of the deadline row's `×`).
  만들기-41 to 만들기-46 and 공통-35 have no 확정: the user reads their 제안 at the stage, and they
  get one. 만들기-12 is in place since Phase 61.
- Closes Phase 3 Issue 5 (the icon picker's keys) and Phase 55 mi-2 (an empty title gives an
  answer in view: the button is dimmed and the foot never scrolls away).
- `maps/grid.json`: the stage's scenes.
- The icon button's popover: the `Enter` that chooses closes it and gives the focus back to the
  button, so the button drops the repeats of a key that is still held; the picker cannot (Task 301's
  review). Tried in Safari too, which gives a clicked button no focus.

**Dependencies:** Phase 65's lifecycle gate.

**Authority:** SPEC Create and edit windows (Opening, Frame, Kind toggle, Fields, Creating
and saving), Quick Capture (Placement, One host), Feedback copy; DESIGN_TOKENS "Parts
(Phases 64 and 65)"; real-use DECISION P4-2, P4-3 and "Visual stage bundle 4".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1 (at rest): `#/create/default/`
`bit-new`, `bit-filled`, `node-new`, `node-icon`, `deep`, `too-long` (Default; 1920×960) =
6; stage 2 (the date picker): `calendar` (1920×960), `size-1024`, `size-1024-calendar`
(1024×640) = 3; 9 comparisons. By eye, proposal `#/create/default/`: `refused` (the refusal
line above the buttons), `edit-node-time` (the time window).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Create and
edit windows.

**Observable acceptance:** `+` → 할 일 on 사이트 개편 opens the window with the cursor in the
title and 할 일 만들기 dimmed; 저작권 표기 확인, 높음, a date and `Enter` make the task with its
toast; the same window switched to 프로젝트 keeps the title and shows icon and colour, and
back again the priority is still 높음; in a level 2 Node's Grid the project side is dimmed
with its reason; 208 letters show 제목은 200자까지 쓸 수 있어요 and nothing is cut; a forced
refusal leaves everything typed with a line above the buttons; on Home a project has no
deadline field; `+` → 프로젝트 on the Calendar shows 홈 where a task has its parent, and on 사이트
개편 no such line; a date alone has 시간 beside it and is all day, and after a time its `×` leaves
the date.

**Verification:** gate; tests of the form (both kinds, what a switch keeps, the dimmed side, the line of a project's
target on Home, in a Grid of each level, on the Calendar, Trash, the Ideas page and Archive, and gone
with the kind, every limit,
trimmed and pasted text with line breaks, composition's `Enter`, `Enter` in the title,
`⌘Enter` from each field, held keys, an opener's `Enter` not submitting it, `Tab` to a dimmed button, which does nothing by key or by press), of the
picker's button and popover, of the deadline row (each button, 시간 with and without a date, a time given, left
out and cleared, clear) and of each outcome (made; every refusal class; unknown with `kept` true, false
and unsettled; offline; an answer after it closed); the agent's isolated-browser checks from
`+`, the empty-cell menu and `⌘Enter` in the launcher, and of a project's window on each of those
pages; `Tab` and the arrows through the whole
window; focus given back; Hangul typed with real composition events; the task window's and
the breadcrumb's picker before and after; `main` at 1024×768 in every state; forced-colours
mode, reduced motion and touch emulation; Korean and English; the comparison tool on the 9
comparisons; the user's two stage judgments.
A row of the Ideas page that is added late, under the open window, leaves the typing and
its caret in the window (Phase 64 mi-5; `idea-window.tsx` and `passLauncherOpener()`
have the way).

**Commit message:** `feat(create): one window for projects and tasks`.

### Task 304: [x] The parent field, the deadline question and the ways out

**Files and actions:**
- The parent field and tests: the line with 변경, and in its place the launcher's search
  field with `ParentList` and `useParentList` in the window's words; the tag 현재 beside the
  present parent's name, in 최근 and 둘러보기 alike; a full parent (the danger edge, its line, the
  title's `↵ 만들기` hidden); `Esc` closing the list only; the overflow cue over the fields.
  `parent-list.tsx` and `use-parent-list.ts` gain only what the field needs (the mark, the
  words); the launcher's list looks as before.
- The deadline question as an alert part, and its rule as a pure function with tests: when
  it comes (a date or a parent chosen, a time cleared with its `×`, a time once its small window closes, which
  `date-first-deadline-picker.tsx` now reports; what is still uncovered at 만들기), what it shows
  (times, or 종일, when the day is the same), what 취소
  takes back, when an agreement lapses, a server refusal that brings it. `use-create-item.ts`
  passes `extendParent`, and its own check of a project's deadline gives way to the question.
  It draws its last values while it closes (Phase 60 mi-24, for this question only; the older ones
  keep their row).
- Task 303's two stopgaps go: every task is made in the window, and the toggle works
  everywhere but in a level 2 Node's Grid.
- With another parent the cell of the empty-cell menu is dropped, and after the create the
  focus goes back to that cell (`create-dialogs.tsx` takes the new item's cell today).
- `src/components/launcher/launcher-row.tsx`: 자세히 설정… names 마감 · 중요도 for a task without
  a parent too, whose window has a deadline now.
- Leaving (SPEC Closing): `Esc`, `×`, 취소, a press outside and a toast's 열기 or 보기 ask
  through Task 302's parts (Phase 61 mi-8); an unavailable Grid closes it. **A step back**
  (SPEC Closing, "The page under it changes"; user, 2026-12-24): one rule, "is there
  something to lose", which the question uses too, decides in the host
  (`create-dialogs.tsx`, which closes on every page change today) whether the window stays.
  Its target is the request's, not the page's; a cell or an opener that went with the page
  is not asked for the focus; a project's window then says its target (Task 303's line).
  The unavailable-Grid screen (ST30) closes the window only when its item would go into that Grid. Task 305's form gives the same rule its own answer.
- The Calendar's `+` opens with no parent and the focus in the field
  (`src/app/calendar/layout.tsx`); a request can carry a deadline, which the Calendar phase
  will use for a day's cell.
- Removed: `create-node-dialog.tsx`, `create-bit-dialog.tsx`,
  `src/components/calendar/parent-node-selector.tsx`, their tests, and what only they used
  (`classifyCreateRefusal()` and its lines).
- Closes Phase 55 mi-3: the window has no line about the first empty cell, and its parent
  field says where a task goes.
- Copy: 만들기-6, 만들기-20 (the word in the deadline question only), 만들기-21, 만들기-23,
  만들기-25, 만들기-26, 만들기-29, 만들기-91 (a full parent), 만들기-98 (the question for a
  project), 공통-8, 공통-11, 공통-20 (만들기-24, 만들기-27 and 메뉴-14 are in place since Phase 61, 만들기-38 and 만들기-40 since Task
  302; 만들기-39 is 공통-27 now); for the deadline question 할일창-1 to 할일창-3, 할일창-10 to
  할일창-13 and 날짜-34 (만들기-37 is 할일창-3's); for a project the words 이 프로젝트,
  which the table lacks. 만들기-9 is 런처-23, in place since
  Phase 61.
- `maps/grid.json`: the stage's scenes.

**Dependencies:** Task 303.

**Authority:** SPEC Create and edit windows (Parent, A deadline later than the parent's,
Closing), Launcher (Parent list), Quick Capture (Outside a Grid); SCHEMA Hook 2; real-use
DECISION P4-4 and "Visual stage bundle 4"; PLANNING_STANDARD §6 (one action, one call; a
late answer).

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/create/default/`
`from-calendar`, `parent-change`, `due-conflict`, `esc-confirm` (Default; 1920×960) = 4;
`low`, `low-end` (1280×600) = 2; 6 comparisons. By eye: proposal `#/create/default/parent-full`,
`#/create/default/parent-full-list`, `#/options/b4-current` (A), `#/options/b4-discard`.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Create and
edit windows.

**Observable acceptance:** on the Calendar `+` → 할 일 opens with the project list and the
cursor in its search, whatever the Pool shows; `Enter` in the title without a parent goes to
the list; a date after 사이트 개편's asks, 취소 brings the old date back, 상위 마감일 늦추기 keeps
it, and only 만들기 changes both, in one request; closing the window instead leaves the project
as it was; `Esc` with a title asks, without one closes; 열기 on a toast asks and then goes;
a step back from 사이트 개편 with a title typed shows Home behind the window, the title still
there, and `Enter` makes the task in 사이트 개편 with the toast that names it, while without a
title the window is gone; a
project whose Grid is full is dimmed in the list with 빈 칸이 없어요, and one that fills up while it is
the parent gets the red edge with 빈 칸이 없어요. 다른 프로젝트를 골라 주세요.

**Verification:** gate; tests of the question's function (every order of choosing date, time
and parent; a time typed digit by digit, asked about once; all-day against timed; a parent without a deadline; a kind switched; the parent's
deadline changed in another tab, both ways), of one request for one press with and without
the extension, of a refused, an unknown and an offline extension, which leaves the parent as it
was, of the parent chosen and then trashed, archived, moved or filled in another tab, of `Esc` with
no parent chosen, of a title and three `Enter` presses on Home making one task, of a create from a cell with another parent,
of the toggle switched to 할 일 on Home, and of
every way out with and without text, and while a save runs, and of a page changed under the
window (by a step back, twice, forward again; a task window under it gone; with the list, a
picker or a question open; to the Ideas page, the Calendar and Trash; to a Grid that was trashed in
another tab; a project's window, whose item still goes into the Grid it was opened on, and its line; a
switch to 프로젝트 after the step back, and after `⌘Enter` on Home with a parent chosen, which goes to
Home; the opened Grid gone while the task goes elsewhere; an answer that comes after it; the focus staying
in the window and, once it closes, going to what is on the page then); the agent's isolated-browser checks of each observable
line from Home, a Node's Grid, the Ideas page, the Calendar and Trash; `Esc` in each layer
(picker, calendar, list, question, window); Back on the production build; the launcher's parent
list before and after; `main` at 1024×768; Hangul in the parent search with real composition
events; forced-colours mode and reduced motion; Korean and English; no reference left to the
removed files; the comparison tool on the 6 comparisons; the user's stage judgment.

**Commit message:** `feat(create): the parent field, the deadline question and the ways out`.

### Task 305: [x] The edit windows

**Files and actions:**
- The window in its edit form and tests: 프로젝트 수정 and 할 일 수정, no toggle, 저장; the
  fields of each kind filled from the item; only what was changed is sent (Phase 60 mi-35), and
  nothing when nothing was; the question before a change is lost, for any change; it closes when
  its item is no longer available.
- One owner of the save (for example `src/hooks/use-edit-item.ts`) and tests: a project by one
  `updateNode`, a task by one `updateBit`, its new parent, cell (Placement, as a new task),
  deadline and extension included; the outcomes as for a create; the moved toast with 열기
  (`create-toast.ts`).
- `quick-capture-store.ts` and the host: a request to edit, beside the one to create;
  `src/app/(grid)/page.tsx`, `src/components/layout/node-grid-body.tsx` and
  `src/components/grid/grid-view.tsx`: 수정 of both cards asks for it, and the task window's
  title-focus wish (`bit-window-focus.ts`) goes with its last caller.
- `src/lib/auth/user-change.ts` and test: a request to edit ends with the account, as one to
  create does.
- `edit-node-dialog.tsx`, its tests and `dialog-fit` removed (Phase 55 mi-1, its last disable
  in these dialogs).
- An item that stays where it is can be saved in a full Grid, and its own project chosen again
  (SPEC Creating and saving): `use-parent-list.ts`, which passes over every full project today,
  and `parent-list.tsx` except that one.
- Copy: 만들기-5, 만들기-10 (no 확정: read at the stage), 만들기-35, 아이디어-52 (저장), 공통-5; 만들기-88 (프로젝트
  수정), the question for an edit 만들기-100 to 만들기-103, the moved toast 알림-17 (만들기-97, a
  refused save, is in place since Task 302); the line over the limit when saving and a refusal
  because the new parent went away (만들기-95 says 만들 수 없어요), which the table lacks.
- `maps/grid.json`: the stage's scene; the deferred rows this phase closes.

**Dependencies:** Task 304.

**Authority:** SPEC Create and edit windows (Editing, Closing), Item menus and Grid keyboard
(Edit), Toasts (Moved toast), Write feel; SCHEMA Hook 2 (Nodes), Hook 8; real-use DECISION
P4-2 and "Visual stage bundle 4".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/create/default/edit-bit`
(Default; 1920×960) = 1 comparison. By eye: proposal `#/create/default/edit-node`,
`#/create/default/edit-node-esc`, `#/toast/default/moved`.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Create and edit
windows.

**Observable acceptance:** 수정 on a task opens its window with its values; a new title and
`Enter` change the card and nothing else; another project chosen with 변경 and 저장 take the task
there, with a toast whose 열기 opens it; a project's colour changed here while its title is
changed in another tab leaves the new title; a project given a date after its parent's asks,
and one that is already later is not asked about when only its title changes; `Esc` after a
colour was changed asks 바꾼 내용을 버릴까요?, with 취소 and 버리기; a project's old icon stays until another is chosen.

**Verification:** gate; tests of what is sent for each changed field and for none, of a field
changed back, of a move alone and with every other change, of the full, taken and vanished
target, of a title changed in a full Grid and the item's own project chosen again there, of one
message for one refusal, of the extension on an edit and on a move, of a project's date moved before its tasks', saved
without a question, of each outcome with the typed values kept,
of the moved toast in both languages with its particle, of an item trashed, archived or
moved in another tab while its window is open, and of every way out (`Esc`, `×`, 취소, a press
outside, 열기 on a toast), each with a change, with none, with a change taken back and
while a save runs, and of a step back: with a change the window stays and saves its item, now out
of view, without a toast, with none it closes; Task 304's page-change tests run again on the
changed host; the agent's isolated-browser checks of 수정 by
the menu's three ways (pointer, `…`, key) on Home and in Grids of each level, of every way out,
Back on the production build, of the focus given
back to the card, or to the cell it left, of a forced refusal, a forced unknown outcome and
offline, and of a description and an icon that stay as they were; a description still editable
in the task window; Hangul; forced-colours mode; Korean and English; `main` at 1024×768; no
reference left to the removed files; the comparison tool on the 1 comparison; the user's stage
judgment.

**Commit message:** `feat(edit): edit projects and tasks in the create window's form`.
