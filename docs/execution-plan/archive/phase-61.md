# Phase 61 — Launcher and quick add

## Completion-time scope

Closed 2026-12-24. Tasks 291–295 are user-accepted (2026-12-24), in the order
291, 292, 294, 295, 293. App lane, on branch `phase-61/launcher-quick-add`,
beside the DB lane's Phase 62, which merged first. No migration.

291: one owner of every project and task create (`use-create-item.ts`), one
host of the create dialogs over every page, the create toasts with 열기 and
보기, and one way to open a project, a task or an idea from any page.

292: the launcher (`Cmd+K` and the sidebar's magnifier) finds, opens and
creates; the command palette and the Search overlay are gone (Phase 60 mi-17,
mi-14 but for the idea window, mi-29 for the `+`).

293: an action becomes a chip with `Tab`; a task made outside a Grid asks for
its project in the input, with no third chip, over a parent list that the create
dialog phase can mount. The search leaves spaces out of account, and titles that
hold the text as typed come first (user, 2026-12-24).

294: a click, a tap or `Enter` on an empty cell opens a title field there, up to
4 cells wide for a task, stored in the one cell; the hints of an empty Home are
gone; no browser menu between two cells (Phase 60 mi-37).

295: every way out of that field makes the item once, closes it or holds it with
its reason; `Esc` with text asks; a rolled-back create brings the text back; the
notice on the first level 2 Grid, once per device; a create whose outcome did
not settle says so (알림-16).

44 comparisons; the two stages of 292 and of 294 were each judged together. mi-1
to mi-4 and mi-7 closed; mi-5, mi-6 and mi-8 to mi-14 have their rows in
`Issues_Deferred.md`. Workflow trials: ledger, Close.

## Task contracts at close

App lane, branch `phase-61/launcher-quick-add`. One launcher in place of the
command palette and the Search overlay; a title field in an empty cell; a toast
after every create; the deepest-level notice. 39 scenes (PROMOTION_MAP §5:
`launcher/*` without `command` 13, `grid/*-cell-hover`, `*-qa-*` and
`project-deep-tip` 24, `toast/created` and `created-in` 2). No migration.

**Task order:** 291 → 292 → 293 → 294 → 295, each waiting for the one before:
291's create owner and toasts serve every create of the others; 293's chips
stand in 292's window; 294's field uses 291's default project look; 295
finishes the ways out of 294's field. Five tasks, seven user visual judgments
planned (291: 1, 292: 2, 293: 1, 294: 2, 295: 1), 44 comparisons.

### Shared rules for every Phase 61 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on
  every task; the close runs both once under the Local Supabase rule, after
  merging `main`.
- **Database:** no task edits `supabase/` or adds a `DataStore` method;
  `searchAll()` changes its result (Task 292). Every create is `createNode` or
  `createBit`, one call for one action, never resent. A task that finds it needs
  SQL stops and reports to the user.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the
  hidden themes and dark mode are not checked. Each visual task names its answer
  key (`grid-final-board@d32fc5f`) with the multiplied total and runs the
  comparison tool on the stage's scenes before every user stage. Scenes drawn at
  1920 only are compared there, and `main` is checked at 1024×768 for overflow.
  Every new part is also checked in the real screen and in forced-colours mode
  for its hot, selected, dimmed and focus states, and under reduced motion.
- **Kept differences**, known before the first comparison: no Undo in
  `toast/created`; a check icon and a close in `launcher/made`; no 단축키 보기 in
  `launcher/typing`; no step in 최근 (`launcher/open`, `reopen`, `dim-deep`,
  `outside`); the page behind the launcher; the new project's icon in
  `home-qa-made`; the made task's card width in `project-qa-made`.
- **Copy:** a task moves only the rows it names into the resources (Korean from
  확정, English from 영문 확정, which the task writes into `ko-copy.tsv` by the
  English copy rule). A row the table lacks is set with the user, rendered. A
  task that moves or renames a pairing label fixes
  `scripts/visual-compare/maps/grid.json` in the same commit (Phase 57 mi-1).
- **Language:** the launcher, the quick-add field with its question, the notice
  and the toasts speak the device language (`RedrawnScreen`, `showToastIn`) over
  screens not yet redrawn; the sidebar button's name keeps the screen language.
  Korean and English are checked with the development switch.
- **Checks:** the isolated Playwright browser on local Supabase, seeded by
  `scripts/dev-fixtures/` (`board-data.js` for comparisons, `inbox-triage.js` for
  flows); failures, unknown outcomes and offline forced with the development
  state switch, armed last (it has injections for `createNode` and `createBit`).
- **Production:** no migration, so the merge is the deploy. After it, a short
  check signed in: `Cmd+K` opens the launcher and finds an item, a click on an
  empty cell opens and `Esc` closes the field, and no console error appears; the
  session that merges records it.
- **Deferred items it owns:** Phase 60 mi-14 (all but the idea window), mi-17
  and mi-29 (the `+`) close in Task 292.

### Task 291: [x] One owner for creates, with its toasts

**Files and actions:**
- One hook (for example `src/hooks/use-create-item.ts`) and tests: it takes a
  kind, a target and the values, picks the cell (`findCreateCell`, or
  `findNearestEmptyCell` for a given cell), writes, and reports the outcome
  (`classifyCreateRefusal`). `src/components/layout/grid-runtime.tsx` and
  `src/app/calendar/layout.tsx`, which hold two copies of this today, use it; the
  dialogs behave as today, the Calendar's without a deadline field included.
- One host for the create dialogs that any page can open with a kind, a title
  and a parent filled in (for example `src/components/grid/create-dialogs.tsx`,
  mounted beside the quick-capture overlays): the Trash page mounts none today,
  and the launcher opens them everywhere (Task 292). With a parent filled in, the
  task dialog is the one of that parent's Grid, deadline field included. The host
  keeps what the pages do today: a dialog closes, creating nothing, when the page
  under it changes and when its Grid becomes unavailable. The task dialog's title
  takes 200 characters (`create-bit-dialog.tsx` stops at 100 today).
- `src/stores/triage-store.ts`, `src/components/triage/triage-workspace.tsx` and
  tests: a request of its own to open an idea, for 보기 and the launcher, that
  outlives the navigation to the Ideas page and ends if the user goes to another
  page first. On the page itself it does what pressing that idea in the list does.
  `requestScratchSelection`, which the idea window sends after every capture,
  keeps its rule (nothing unless the page is mounted: SPEC Scratch Pool, New
  capture), so an idea captured on Home does not take the selection of a later
  visit.
- `src/lib/feedback/offline-write.ts` and the store's `ReportOption`
  (`datastore.ts`, `supabase-store.ts`): the store raises the offline toast
  itself, in English, whatever `report` says; a create now asks for the device
  language, and exactly one toast shows.
- `src/lib/feedback/create-toast.ts` and tests: the three create toasts of SPEC
  Toasts, raised after the server confirms or a refetch that finds the item
  (`kept` true), none for an unsettled outcome (Task 295's mi-4 gave it a warning of
  its own); the Grid on screen judged when
  the toast is raised; 열기 opens the item (a project's Grid, a task's window)
  and 보기 the Ideas page with that idea selected, through the Ideas page's leave
  question, from any page.
- `src/lib/feedback/toast.tsx`, `toast-part.tsx` and tests: a toast with a
  button and no line timer (6 seconds, never merged); an inform-only create toast
  whose repeat shows the newest name.
- `src/lib/copy/feedback.ts`: 알림-6, 알림-7, 런처-8, 런처-9, 상태-42,
  상태-41 for the offline write attempt ("네트워크가 연결되어 있지 않아 내용을
  저장할 수 없어요") and one row the table lacks, set with the user, rendered: the
  rolled-back create (proposal "'{이름}'을(를) 만들지 못했어요."). 공통-32 (열기) is
  in `common.ts` since Phase 60 and is used from there. The device language, under
  their own keys, for what the create owner raises.
- `src/lib/constants/node-icons.ts`: `Cells`, drawn with Lucide's `LayoutGrid`;
  `src/lib/utils/default-project-look.ts` and tests: the default icon and the
  next colour, and a task's icon (SPEC Quick add, Default look).
- Catalog specimens of the two toasts; `maps/parts.json`.

**Dependencies:** Phase 61's lifecycle gate.

**Authority:** SPEC Toasts (Create toasts), Feedback copy, Write feel, Quick add
(Default look), Quick Capture (Placement, One host for the create dialogs); real-use DECISION P4-5 and
"Visual stage bundle 3".

**Visual reference:** stage 1 — `#/toast/default/created`, `created-in`
(Default; board at 1920) = 2 × 1 × 1 = 2 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Toasts.

**Observable acceptance:** creating 우유 사기 with the dialog in the Grid on
screen shows "'우유 사기'를 만들었어요" with no button, gone after 4 seconds; the
same from the Calendar into 장보기 shows "'우유 사기'를 장보기에 만들었어요" with
열기, which opens its window over 장보기's Grid; a refused create shows the dialog
line as today and no create toast; 보기, pressed on Home, opens the Ideas page
with that idea selected; a create dialog opened on the Calendar is gone after a
step back; one offline attempt gives one toast, in Korean.

**Verification:** gate; tests of the owner (both kinds, `auto` and a given cell,
full Grid, each refusal class, an answer after the dialog closed, `kept` true,
false and unsettled) and of the toasts (which of the three, the button's action
from another page, no merge with a button, the newest name without one, the
particle helper, English); tests of the default look (palette order, wrap-around,
no Node yet, system Nodes left out, a colour outside the palette), of the host (the
page changed, an unavailable Grid, an answer after it closed) and of the idea
request (from another page; a capture on Home and then a visit, which keeps the
restored selection; another page visited first; on the page with an open editor, an Add draft and a
held lock; an idea trashed meanwhile), and of the account-limit toast, which the
state switch cannot force; the agent's isolated-browser checks of
creates from Home, a Node's Grid, the Ideas page and the Calendar, with a forced
refusal, a forced unknown outcome and offline, and of each repaired path above
(Back with a dialog open from Trash, the Calendar and a Grid; 보기 from Home and
on the Ideas page with an open editor); the comparison tool on the 2
comparisons; a create toast over an open dialog and under the revealed
breadcrumb; today's create dialogs on Home and on the Calendar before and after;
Korean and English; the user's stage judgment.

**Commit message:** `feat(create): one owner for creates, with its toasts`.

### Task 292: [x] The launcher: find, open and create

**Files and actions:**
- `src/lib/utils/launcher-results.ts` and tests, pure: the groups in order with
  5 rows and 더 보기, the first selection, the recently edited query, the
  shortened path, the dimmed rows with their reasons, and the targets of the
  table "Where a new item goes".
- `src/lib/db/supabase-store.ts`, `datastore.ts` (`searchAll()`),
  `src/hooks/use-search.ts` and tests: a Scratch as its own type, system Nodes
  left out, and the fields the order and the rows need (icon, colour, `mtime`).
  The Ideas page's Explorer search stays apart (PLANNING_STANDARD §6).
- `src/components/launcher/` and tests: the window (dialog, combobox, list), its
  rows, footer, overflow cue (one shared part) and keys; a hook for the page it
  was opened on (the routed Node, an unavailable Grid, full target Grids); opening a result;
  `Enter` on an action (the idea window or Task 291's dialogs, on the Calendar
  with no parent); the add rows (an idea through `createScratchBit` in
  `use-inbox.ts`, which registers its id, so that the Ideas page does not take it
  for one from elsewhere; a project, and a task inside a Grid, through Task 291's
  owner; a task outside one waits for Task 293 and until then opens the create
  dialog with its title). It closes when the page under it changes or its Grid
  becomes unavailable.
- `src/lib/bit-window-focus.ts`, `src/lib/grid-stop.ts` and the task window: a
  wish for one step, and the focus when what is chosen is already on screen (the
  window reads a wish only when its Bit changes today, and a Grid entered from
  itself reads none).
- Replaced and removed: `command-palette.tsx`, `search-overlay.tsx`,
  `search-store.ts`, their tests, their animation variants and their width token
  (`--search-overlay-width` and `--container-search-overlay` in `globals.css` and
  DESIGN_TOKENS; no theme has CSS of its own for them);
  `quick-capture-store.ts`, `quick-capture-overlays.tsx`,
  `src/lib/dialog-layer.ts` and `grid-runtime.tsx` follow.
- `src/components/layout/sidebar.tsx`: the magnifier button opens the launcher,
  named Launcher (사이드바-27); `maps/grid.json`'s `Search` key in the same commit.
- `Cmd+K` by SPEC Launcher, Opening and closing (mi-17): `src/lib/dialog-layer.ts`
  tells a modal dialog or a blocking screen from a task window and a small popover
  (`isLayerDrawn()` counts all of them alike today), and a drag on the Ideas page
  counts (`isTriageDragActive()`). Closed without a choice, the launcher and the
  `+`, the Calendar's popover included, give the focus back (mi-14); an `Enter`
  held on either opens it once (mi-29, `dropKeyRepeats`). The `+` surface's footer
  names the launcher, not "Command palette".
- `src/lib/copy/launcher.ts`: 런처-1 to 런처-5, 런처-7, 런처-17, 런처-34, 런처-35,
  런처-37, 런처-38, 안내-3, 안내-4, 안내-5, 안내-73; 메뉴-14, 메뉴-16, 공통-34 and 상태-40 as
  reasons; the accessible names the table lacks set with the user.
- Catalog specimens of the rows and the overflow cue; `maps/grid.json` scenes.

**Dependencies:** Task 291.

**Authority:** SPEC Launcher, Toasts, Quick Capture (Focus and held keys);
SCHEMA Key Queries (Text search, Recently edited); DESIGN_TOKENS "Parts (Phase
61)"; real-use DECISION P3-1 to P3-5, P4-5, P4-6.

**Visual reference:** stage 1 (the empty input) — `#/launcher/default/open`,
`reopen`, `dim-deep`, `outside` (Default; board at 1920) = 4 × 1 × 1 = 4; stage 2
(typing and creating) — `#/launcher/default/find`, `create`, `typing`, `made`
(Default; board at 1920) = 4 × 1 × 1 = 4. `inside`, `opened` and `pack` are
checked as steps of the flow, not compared.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Launcher.

**Observable acceptance:** `Cmd+K` on 사이트 개편's Grid opens the window with
아이디어 추가 selected and five recent items, none a step; typing 정리 lists the
matching tasks with the letters marked, and `Enter` opens the first in its own
Grid with its window; typing a name nothing has shows 찾는 항목이 없어요 and the
three add rows; `Enter` on the project row closes the launcher and the project
stands in the Grid with its toast; the idea row gives the toast with 보기; in a
level 2 Node's Grid 프로젝트 추가 is dimmed with 이미 가장 깊은 층이에요 and `↓`
passes it; `Esc` gives the focus back to the card that had it; with a create
dialog open `Cmd+K` does nothing; a step back in the history closes the launcher
and makes nothing; an idea chosen on Home opens the Ideas page on that idea; `1`
typed in the launcher is a 1.

**Verification:** gate; tests of the pure functions (every group, order and tie,
each target of the table, full Grids, long titles, equal `mtime`, a Scratch, a
step under a trashed Bit, Hangul), of `searchAll()` and of the window (keys,
dimmed rows skipped, chosen by pointer, composition, `Esc` and a press outside,
focus given back, accessible names); the agent's isolated-browser checks:
`Cmd+K` from a card, an empty cell, a task window, an open menu, the `+` surface,
the Calendar's `+`, the breadcrumb's date picker, each modal dialog and blocking
screen, and during a drag on a Grid, the Calendar and the Ideas page; every result
kind opened from Home, a Node's Grid, the Ideas page with an unsaved draft, the
Calendar and Trash; a step of the window open under the launcher, and the Grid in
view, chosen as results; Back and a toast's 열기 with the launcher open, over a task window too; `Enter`
pressed at once after typing and held through to the window it opens; Hangul typed
with real composition events, its `Enter` and its arrows; creates of
each kind from each page, with a forced refusal, a forced unknown outcome and
offline; the toast stack and the revealed breadcrumb beside the open launcher;
an unavailable Grid; a long list at 1024×768; the `+` surface's focus and a held
`Enter`; forced-colours mode and reduced motion; Korean and English; the
comparison tool on the 8 comparisons; the sidebar and the `+` surface before and
after; no reference left to the removed files; the user's two stage judgments.

**Commit message:** `feat(launcher): one launcher in place of search and the palette`.

### Task 293: [x] Launcher chips and the parent list

**Files and actions:**
- `src/components/launcher/` and tests: the chips (action, title; the third is gone, user, 2026-12-24), `Tab`
  on an action row, the preview row, 자세히 설정… with `⌘Enter` into Task 291's
  dialogs with the title and the parent filled in, `Backspace` and `Esc` on an
  empty input, the task outside a Grid from its chip and from its add row (Task
  292's stopgap goes).
- The parent list as its own component and pure model, with tests: the 3 recent
  projects, 둘러보기, `→` and `←`, search at every level, full Grids dimmed; the
  rule of what may be a parent stays `selectableParentIds`. It takes no launcher
  state, so the create dialog phase can mount it.
- `src/lib/copy/launcher.ts`: 런처-10 to 런처-16 but 런처-14, 런처-23,
  런처-40, 런처-41 (in place of 런처-14 and 공통-11), 만들기-12, 만들기-24 (둘러보기 · 홈), 만들기-27.

**Dependencies:** Task 292.

**Authority:** SPEC Launcher (Actions, Parent list); real-use DECISION P3-6,
P4-4; mockup DECISION "Command input, parent picker and create dialog, bundle 5".

**Visual reference:** stage 1 — `#/launcher/default/chip`, `chip-parent`
(Default; board at 1920) = 2 × 1 × 1 = 2 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Launcher.

**Observable acceptance:** on 사이트 개편's Grid, `↓` to 할 일 추가, `Tab`, a title
and `Enter` make the task there; on Home the same `Enter` turns the title into a
chip and lists projects, `→` goes into 사이트 개편, `←` comes back to it, and
`Enter` makes the task in the chosen project with the toast and 열기; `Backspace`
on the empty input brings the title back; `⌘Enter` opens the create dialog with
the title and the project filled in.

**Verification:** gate; tests of the chips (every path in and out, composition)
and of the parent list (levels 0 to 2, system, trashed and archived Nodes and
those below them left out, a full Grid, no project at all, the selection after
`←`); the agent's isolated-browser checks from Home, the Ideas page, the Calendar
(with its Pool in a Node too: the parent is asked all the same) and Trash; a project deleted in another tab
while it is chosen; a chip create with a forced refusal, a forced unknown outcome
and offline; `⌘Enter` held through to the dialog it opens; Hangul typed with real
composition events in the title and the search; forced-colours mode; Korean and English; the comparison tool
on the 2 comparisons and `main` at 1024×768; the user's stage judgment.

**Commit message:** `feat(launcher): action chips and the parent list`.

### Task 294: [x] Quick add: the field in an empty cell

**Files and actions:**
- `src/components/grid/quick-add-field.tsx`, `grid-view.tsx`, `grid-cell.tsx` and
  tests: a click, a tap and `Enter` on an empty cell open the field; one field
  for the whole Grid, not one for each of its 162 cells (Phase 60: a menu in each
  cell drew the Grid 40 % slower); the hover look by CSS, for a device with hover
  and not during a drag; the long press, the right-click and the menu keys keep
  the menu; the press that closes a menu or dialog opens nothing.
- `src/hooks/use-grid-roving-focus.ts`: `Enter` on an empty cell opens the field.
- `src/lib/utils/quick-add-width.ts` and tests, pure: how many cells the field
  takes from its text's width, the cells to its right and the edge.
- Creating through Task 291's owner in that cell: the card at once, the focus on
  it, the toast after the confirmation; a new project and a new task with their
  default look. Until Task 295 a press outside closes the field and makes nothing.
- `src/components/grid/onboarding-hints.tsx`: removed with its use on Home and its
  mock in `grid-page-trash.test.tsx` (user, 2026-12-24: the drawing Work · Personal ·
  Hobbies says nothing to a reader and would lie under the field; an empty Home is an
  empty Grid until the first-visit guide phase); SPEC Route `/` (Empty Home) and File
  Organization follow.
- Copy: Grid-5, Grid-6.

**Dependencies:** Task 293.

**Authority:** SPEC Quick add (Opening, What it makes, The field, `Enter`), Item
menus and Grid keyboard; DESIGN_TOKENS "Parts (Phase 61)"; real-use DECISION
"Visual stage bundle 3" (the interim width).

**Visual reference:** stage 1 (opening) — `#/grid/default/home-cell-hover`,
`project-cell-hover`, `home-qa-point`, `project-qa-point`, `home-qa-empty`,
`project-qa-empty`, `home-qa-live`, `project-qa-live` (Default; 1920×960) =
8 × 1 × 1 = 8; stage 2 (typing) — `#/grid/default/home-qa-typing`,
`project-qa-typing`, `home-qa-long`, `project-qa-long`, `home-qa-proj`,
`project-qa-w1`, `project-qa-w2`, `project-qa-w4`, `project-qa-block` (Default;
1920×960) = 9 × 1 × 1 = 9, and `home-qa-typing`, `home-qa-long`, `project-qa-w1`,
`-w2`, `-w4`, `-block` at 1024×768 = 6; 23 comparisons.
Copy: Grid-5, Grid-6 · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior:
SPEC Quick add.

**Observable acceptance:** pointing at an empty cell on Home shows a faint `+`;
a click opens a field with 프로젝트 이름; 여름 휴가 and `Enter` put a project with
the default icon in that cell, and the next one gets another colour; inside a
project the field reads 할 일 이름, widens from 1 to 4 cells while typing a long
title, stops at 2 before a card two cells away, and `Enter` makes one task in the
clicked cell; a right-click and a long press still open the menu; arrows to an
empty cell and `Enter` do the same by keyboard.

**Verification:** gate; tests of the width function (1 to 4 cells, a taken cell,
the right edge, shrinking) and of the field (each opening, composition's `Enter`,
an empty `Enter`, the cell taken meanwhile, a level 2 Node's Grid); the agent's
isolated-browser checks: mouse, keyboard and touch emulation (a tap opens, a long
press opens the menu, a card's drag ending on a cell opens nothing); the first
press with a menu, a task window and the launcher open; a cell partly covered by a
wide Bit card; a centre cell of an empty Home; Hangul typed with real composition
events; the time to draw a full Grid before and after; forced-colours mode
and reduced motion; Korean and English; the comparison tool on the 23
comparisons; Home and a Node's Grid at rest before and after; the user's two stage
judgments.

**Commit message:** `feat(grid): quick add in an empty cell`.

### Task 295: [x] Quick add: the ways out, and the deepest-level notice

**Files and actions:**
- `src/components/grid/quick-add-field.tsx` and tests: leaving the field (a press
  outside, `Tab`, `Cmd+K`, a step back in the history) creates once or closes; a
  press on another empty cell only finishes; `Esc` with text asks (the alert part,
  focus on 취소); while nothing can be created (too long a title, offline) the
  field holds: every way out but `Esc` and a step back shows the reason, keeps the
  focus and does nothing else, a press on a toast excepted; a rolled-back create puts the field back with its
  text, or only its toast when a condition of SPEC Failure does not hold.
- `src/hooks/use-breadcrumb-reveal.ts`: the field in the `Esc` order; the
  unavailable Grid closes it with nothing created.
- The deepest-level notice (for example `src/components/grid/deepest-notice.tsx`)
  and its device mark (`localStorage`, one key, read and written in one module)
  with tests, mounted by the Grid shell; closed, it gives the focus to the Grid's
  stop.
- Copy: Grid-1, Grid-2, Grid-25, Grid-26, Grid-27, Grid-4, 공통-27, 메뉴-16.

**Dependencies:** Task 294.

**Authority:** SPEC Quick add (`Esc`, Leaving, Too long a title, Failure),
Deepest-level notice, Breadcrumb reveal (the `Esc` order); CLAUDE.md Rule 1;
PLANNING_STANDARD §6 (a late answer keeps to what it was asked about).

**Visual reference:** stage 1 — `#/grid/default/home-qa-made`, `project-qa-made`,
`home-qa-esc`, `project-qa-esc`, `home-qa-ask-esc`, `project-qa-ask-esc`,
`project-deep-tip` (Default; 1920×960) = 7 × 1 × 1 = 7, and `project-qa-ask-esc`
and `project-deep-tip` at 1024×768 = 2; 9 comparisons. The line under a field with
too long a title has no scene: shown as a proposal.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Quick add, Deepest-level notice.

**Observable acceptance:** with 치과 typed, a press on another empty cell makes the
task and opens no field there; a press on a card makes it and opens that card; an
empty field closes and leaves nothing; `Esc` with text asks, 취소 returns to the
text and 지우기 leaves nothing; a project title of 101 letters shows 제목을 100자
이하로 줄여 주세요, and a press on the sidebar's Home then leaves the field, its
text and the page as they are; a forced refusal brings the field back with
its text; the first visit to a level 2 Node's Grid shows the notice once, and not
again after a reload or with another account on that device.

**Verification:** gate; tests of each way out, valid, too long and offline
(`Enter`, a press on a cell, a card, a button and a toast, `Tab`, `Cmd+K`, Back),
of an empty field offline, of one
item from an `Enter` followed by the field's own blur, of the failure paths
(refused, `cell_taken`, unknown with `kept` true, false and unsettled, the page
changed, another field, a dialog, a task window or the launcher open, a card
dragged) and of the mark (once, storage blocked, waiting for a
dialog or a task window); the agent's isolated-browser checks of each observable
line, of a forced refusal, a forced unknown outcome and offline, of a press outside and
`Cmd+K` in the middle of a syllable (real composition events), of `Cmd+K` and
browser Back with text (Back on the production build, Phase
48 mi-3), of another browser tab chosen and left, and of the notice reached
through a launcher result with a task window; the `Esc` order with the breadcrumb
shown; forced-colours mode; Korean and English; the comparison tool on the 9
comparisons; the user's stage judgment.

**Commit message:** `feat(grid): quick add's ways out and the deepest-level notice`.
