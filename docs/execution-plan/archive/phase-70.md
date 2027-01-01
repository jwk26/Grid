# Phase 70 — Sidebar, Favorites and the theme window

## Completion-time scope

Closed 2027-01-01. Tasks 323–329, 332 and 333 are user-accepted (2026-12-28 to 2027-01-01), in the order
323, 324, 332, 325, 326, 327, 333, 328, 329. App lane, on branch `phase-70/sidebar`, beside the DB lane's
Phase 71, which merged first, and Phase 72, which is open. No migration.

323: a Favorite is added, moved and removed at once, each write in its turn, with its own toast; by touch,
closing one toast no longer stops the clock of the others.

324: one rail on every page in its final order, three sizes and the device's language, with a balloon for
each entry and a lime disc for the page in view.

332: the rail is one Tab stop, an entry's menu goes with its page, and nothing is trashed by a drop on it.

325: one quiet badge for the number of ideas, under a light bulb; a mark for the Calendar's deadlines; one
sign for the account (offline, a failed backup, an old one); backup opens from the account window.

326: one `+` menu on every page, never disabled; what cannot be made is dimmed, with the reason.

327: up to five Favorites on the rail (four in a low window), dotted slots, a drawer for the rest, and the
row in a project's menu, which puts the project first.

333: a dotted slot chooses a project, a Favorite has its project's menu, and a project sent away from its
own page leads to the level above.

328: a project's card is dragged into the Favorites, a Favorite inside and out of them, by mouse, touch and
key; the others make way for what is held, and the drawer opens for it.

329: the theme window with a picture of the app for each visible theme.

Tasks 332 and 327 ran unattended, 327 up to the user's look; 328 was accepted and 329 begun by the away order
of 2027-01-01. mi-7, mi-8, mi-10 and mi-11 have their rows in `Issues_Deferred.md`; the other items are closed.
What the close itself found is in the ledger, Close.

## Task contracts at close

App lane, branch `phase-70/sidebar`, after Phase 68 and beside Phase 71. The rail in its final order, size and
language on every page, its marks, the `+` menu, the Favorites with their drawer and dragging, and the
theme window. 53 scenes (PROMOTION_MAP §5: `sidebar/*`, `menu/full-*` and `theme/*` of phase 6). No migration.

**Task order:** 323 at any point once the phase is open, before 327; 324 → 332 → 325 → 326 → 327 → 333 → 328 → 329, each
waiting for the one before. Nine tasks, eight user visual judgments planned (325: 2; 324, 326, 327, 333, 328 and 329: 1
each), 58 comparisons (324: 11, 325: 16, 326: 4, 327: 15, 328: 8, 329: 4). Tasks 332 and 333 were parts of 324 and 327,
too large for one session (flow review, 2026-12-27).

### Shared rules for every Phase 70 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both
  once, after merging `main`, holding the hold file.
- **Database:** no task edits `supabase/` or adds a `DataStore` method. A task that finds it needs SQL stops and
  reports to the user.
- **Hold file:** as "Lanes and phase waits", for browser checks, comparisons, `expert` reviews and the user's
  window alike.
- **Look, copy:** as Phase 67's shared rules ([archive](phase-67.md)). Everything on the rail
  speaks the device's language on every page, beside pages that are not redrawn yet, whose own names stay.
- **The comparison map** pairs the rail's entries by `data-sidebar-key` from Task 324, so that no later change of a
  name breaks it (Phase 57 mi-1).
- **Every page with the rail,** where a task says so: Home, a Grid of each level, Ideas, Archive, Trash, both
  Calendars, an unavailable Grid.
- **Reused, not built again:** the menu part with its dimmed rows, the tooltip part, the launcher's parent list
  (`parent-list.tsx`, `use-parent-list.ts`), its table of where a new item goes (`launcher-results.ts`), the drag
  sensors (`dnd-sensors.ts`), the strip of keys, `drop-answer.ts`, the overflow cue, the dialog part.
- **A time typed beside the path** (Phase 68, `breadcrumb-deadline.tsx`) is finished by the press that closes its small
  window, and may then ask through the pulling window. When that press opens a layer of the rail (the `+` menu, an entry's or a
  Favorite's menu, the drawer, the chooser, the account, backup or theme window), its `isElsewhere()` has to see that
  layer, so that the time is saved and no question lies over it; when it leads to another page, `saveDeadlineLeft()` saves it. Each
  task that adds such a layer tests this (324, 325, 326, 327, 333, 329), and 328 that a question waits for a Favorite's drag to end.
- **Presentation settings:** "Navigation shell" and "Favorites overflow" get Default's value as a custom property,
  and nothing reads them yet (DESIGN_TOKENS).
- **Kept differences**, known before the first comparison: no 도움말, so 계정 and what stands over it lie one place lower;
  the English names of seed items (Reading list, Travel) where the board has Korean ones; `cal-2`;
  `add-open` and `add-full` without 추가; `drag-node-full` with the older place; the board's Favorites are other
  projects than the ones that the map adds.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: the rail on Home, a
  Grid, the Calendar and Trash; a test project made a Favorite by its menu, moved, removed; the `+` on Trash; the
  backup window opened from the account window; the theme window; the test project sent to Trash; no console error.

### Task 323: [x] A Favorite in the store: shown at once, in turn, with its toast

**Files and actions:**
- `src/lib/utils/favorites.ts` (new, pure, with tests): from the account's Nodes the Favorites in their order, without a
  Node that is, or lies below one that is, in Trash or in the Archive; a list with one added, moved or removed at a
  place; how many show and how many dotted slots there are for a number of places (5 or 4).
- `src/lib/db/snapshot-store.ts`, `supabase-store.ts`, `datastore.ts` (its comment) and tests: `setFavorite()` shows its
  effect at once (`favoriteOrder` 0, 1, 2 … on every Node whose place changes, as the function renumbers them), in one
  chain for the account's Favorites beside the Node's own, so that two in a row go in the order they were made.
  - A pending effect is a fixed patch today, made when the write is queued. This one keeps what was meant (after which
    Favorite, first, at the last place shown, or out), and both what shows and the place that is sent are computed from the rows
    below it each time, so a first write that fails takes nothing of the second with it. For "after which" it remembers the
    Favorites that stood above: when the nearest is gone the next one above counts, else first; the verdict below uses the same rule.
    `send` gets no rows today; here it is given those below its entry.
  - After an unknown outcome an add or a removal is judged by whether the Node is a Favorite, a move by whether it stands
    after the same neighbour, not by every row's place, which another tab can have changed.
  - `softDeleteNode()` and `archiveNode()` that take a Favorite along join that chain, since the server counts places without
    it from then on.
- `src/lib/dev/state-switch.ts`: `setFavorite` joins the injectable writes, with `invalid_target` as its refusal.
- `src/components/feedback/app-toaster.tsx` and test: by touch, closing one toast no longer stops the clock of the others
  (Phase 67 mi-13, which waited for the next work on the toasts).
- `src/lib/db/write-failure.ts`, `src/lib/feedback/write-failure-toast.ts`, `src/lib/copy/feedback.ts` and tests: the kinds
  added, removed and moved with 알림-25 to 알림-27, in the device's language; what an offline attempt says is the
  toast that every write has.
- `src/hooks/use-favorites.ts` (new, with tests): the Favorites, live, and `add`, `remove` and `move`. `add` without a
  place gives the last place shown (from Task 327 the first; user, 2027-01-01; SPEC Favorites, "Adding and removing").
- `ko-copy.tsv`: 영문 확정 of the three rows.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SPEC Favorites (What shows, Adding and removing), Write feel (group 1, Unknown outcome), Feedback copy;
SCHEMA Favorites; CLAUDE.md Rules 2 and 6; PLANNING_STANDARD §6 (one action, one call; Snapshot discipline).

**Visual reference:** none; nothing on screen calls it yet.

**Observable acceptance:** none on screen. From a test on the real store: 캠핑 added to three Favorites stands fourth at
once and one request goes; added with five, it stands fifth and the old fifth sixth; two moves in a row reach the server in
that order; a refusal puts every place back and raises one toast that names it; a project sent to Trash is no Favorite
in the same moment, and neither is a project inside it.

**Verification:** gate; tests of the pure functions for 0 to 12 Favorites, places at both ends and past them, gaps and a Favorite
without its parent in the view; of the store: each of add, move, remove at once, answered, refused (`invalid_target`,
`not_found`), unknown (kept, not kept, unsettled) and offline; of a first write that fails with a second one queued behind
it; of a refetch between the two; of an answer that carries the other Nodes' new places with higher versions; of a trash, an
archive, their refusal and the Undo of a trash (`undoTrashNode()`, Phase 69) with a Favorite, one inside it and one two levels down; of one request for each
action; of the three toasts in both languages, with the particle after a name; of an add in another tab while one here is
unknown; of a move after one whose add is then refused; of a trash of a Favorite with an add queued behind it; the agent's isolated-browser check, by touch emulation, of
two toasts of which one is closed. The first call from a screen is Task 327's.

**Commit message:** `feat(favorites): a Favorite is added, moved and removed at once, in turn, with its own toast`.

### Task 324: [x] The rail: order, sizes, names, the current place

**Files and actions:**
- `src/components/layout/sidebar.tsx`, `sidebar-icon-button.tsx`, `home-button.tsx`, `account-button.tsx` and tests: the three zones in
  their order (SPEC Sidebar), with today's Backup button left between 테마 and 계정 until Task 325; the entries as one
  part with `data-sidebar-key` and the zones with `data-sidebar-zone`; the Calendar between the two built-in entries,
  with their menu; no left bar, no hover dot, no `title`. The files are split where `sidebar.tsx` holds several parts today.
- **Names** from a new resource (`src/lib/copy/sidebar.ts`, 사이드바-1 to 사이드바-3, 사이드바-6, 사이드바-25 to
  사이드바-30, with 아이디어 / Ideas as the screen's name): the balloon on the pointer and on focus, none on Home where it
  reveals the path, none during a drag or while the entry's menu is open; on a Mac the launcher's key is ⌘K, elsewhere Ctrl K.
- **The current place** on every entry, in both Calendar views, `aria-current="page"`; the lighter mark comes with Task 327.
- **Sizes:** `--sidebar-width` with its three steps and the height's steps in `globals.css`; what stands beside the rail reads
  it: `grid-runtime.tsx`, `calendar/layout.tsx`, `trash/page.tsx` (`ml-12`), the path's slot (`left-[3.75rem]`,
  `4.5rem`) and its own width in `breadcrumbs.tsx` (`100vw-5.5rem`), `use-toast-anchor.ts` (60px) and `entry-surface.tsx`
  (60px) until Task 326. In a window too low for the rail it scrolls, without a scrollbar. What reaches past the rail (the path, a child of
  today's `aside`, the badges, later the label and the line of a drag) is placed so that the scrolling part does not cut it off, for
  example `position: fixed`, and the path stays after Home in the document.
- `src/app/parts.css`, `globals.css`: the rail's part and its tokens, measured; the hidden themes' rail styles go with today's.
- `src/app/dev/parts/`: the rail as a specimen, for the states that a guest cannot have.
- `scripts/visual-compare/maps/grid.json`: its `sidebar-button` pairs by key; its steps that press `Add item` and `Trash` by name
  (`aside button[…]`) press by key; the 7 scenes. `src/app/parts-css.test.ts` reads the rail's layer from where it now stands.
- `ko-copy.tsv`: 영문 확정 of the rows moved.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SPEC Sidebar (zones, Names, Size, The current place, Menus), Breadcrumb reveal and Home button, Item menus and Grid
keyboard (Opening), Toasts (Position); DESIGN_TOKENS "Parts (Phase 70)"; DECISION R1, "Visual stage bundle 6".

**Visual reference:** `grid-final-board@d32fc5f` — `#/sidebar/default/cur-home`, `cur-inbox`, `cur-calendar`, `cur-trash`, `name-tip`,
`focus-key`, `sys-menu` at 1920×960 = 7; `#/grid/default/home` and `project` at 1920×960 and 1024×768, now beside a rail of the
board's width = 4; 11 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Sidebar.

**Observable acceptance:** on every page with the rail the entries stand as 홈 · 추가 · 런처 / 아이디어 · 캘린더 · 아카이브 /
휴지통 · 테마 · 계정, in Korean, 68px wide at 1920, 56 at 1280 and 48 at 1024; the page in view has the lime disc, 캘린더 in both of
its views; the pointer on 런처 shows 런처 ⌘K, and on 홈 inside 사이트 개편 the path alone; right-click on 캘린더 shows 열기; in a window of
1024×400 the rail scrolls to 계정 (without the Favorites it is about 427px high, so 1024×500 shows no scroll until Task 327; user, 2026-12-28).

**Verification:** gate; tests of the order on every page, of the names in both languages, of the current place on every route, of
the balloon's cases (Home with and without a path, a drag, the entry's own menu or window open); the three steps of
width and height by the measured tokens, with nothing pressable under 24px; the comparison tool on the 11, and once on every scene whose steps press the rail, 0
failed steps; the agent's isolated-browser checks of each observable line, on every page with the rail at 1920×960, 1440×900, 1280×720,
1024×768 and 1024×640, of the toasts and a long path beside the rail, with its deadline chip, which every project has since Phase 68 (without a deadline its icon alone), of the quick-add field and the cards of the Grid at the new cell width,
of the rail in a window of 1024×400, of the path shown whole at 1920×960 and at 1024×500, of menu keys and held keys; forced-colours mode; reduced motion;
touch emulation; Korean and English; the Ideas page's leave question from every entry; the user's stage judgment.

**Commit message:** `feat(sidebar): one rail in its final order, sizes and language on every page`.

### Task 332: [x] The rail as one Tab stop, and no place to delete on it

**Files and actions:**
- **One Tab stop** (new hook, for example `src/hooks/use-rail-focus.ts`, on the pattern of `use-grid-roving-focus.ts`): `↑`, `↓`, the entry that
  `Tab` enters at, the entry in view when the rail scrolls, a toolbar to assistive technology. The path stays after Home in the document.
- **During a drag:** no "Drop here to delete": the target, `grid-delete-drop` in `grid-dnd.ts`, the answer `trash` in
  `drop-answer.ts`, its spoken words in `move.ts` with their copy row, the end of the drag in `grid-runtime.tsx`, the jiggle (`globals.css`) and the
  `builtIn` flag go. Every zone dims as today's entries do, on the Calendar's drags too. A card let go over the rail goes back: while
  the pointer is over it no cell is found, by key as before.
- **What is open closes when the page changes** (Phase 60 mi-40): an entry's menu here; the later tasks follow the same rule.
- Phase 70 mi-3: a segment that the end of a long path hides takes no card.

**Dependencies:** Task 324.

**Authority:** SPEC Sidebar (Keyboard, Menus, While a card is dragged), Breadcrumb reveal and Home button, Move to Trash and Undo (No confirmation), Grid
cards (Moving a card); DECISION R3, "Visual stage bundle 6".

**Visual reference:** none of its own: the entries dim as they do today. `drag-bit` is compared in Task 328.

**Observable acceptance:** `Tab` enters the rail once and `↓` walks it to 계정; 캠핑 dragged over the rail dims it without a red X, and let go there
it is back in its cell; so is a task dragged from 캠핑 › 장비; the menu of 아이디어 left open is gone after a step back.

**Verification:** gate; tests of one stop with `↑` and `↓` at both ends, of the stop when an entry goes away, of `Tab` and `Shift+Tab` with the stop on Home, below
it and with the path shown and hidden, of `Enter` held; of a drag that finds no cell over the rail by pointer, on every height of it, and still finds one by
key; of no reference left to the delete target and its words; of a menu open while the page changes by a link, a toast's 열기 and Back; the
agent's isolated-browser checks of each observable line on every page with the rail, by mouse, touch emulation and key, Back on the production build, the
Grid's and the Calendar's drags before and after, a window of 1024×500; forced-colours mode; reduced motion; Korean and English; the ways to Trash that stay (the menu,
`Delete`, the task window's menu). The user sees it at acceptance; no stage of its own.

**Commit message:** `feat(sidebar): the rail is one Tab stop, and nothing is trashed by a drop on it`.

### Task 325: [x] The marks of the rail, and backup from the account window

**Files and actions:**
- The count badge as a part (`data-part="count"`, `src/components/ui/`) with its specimen, used by 아이디어: one quiet grey at every
  number, without the tones from 8 and 15 (user, 2026-12-31).
- The icon of 아이디어 becomes a light bulb, on the rail alone; the trays inside the Ideas page wait for its phase (user, 2026-12-31).
- The Calendar's mark (`data-part="signal"`): `near` and `soon` as a dot with an ink edge, `overdue` as the red pill with "!", from
  `useGlobalUrgency()` as it is; an edge in forced-colours mode (Phase 67, Task 310).
- `account-button.tsx`: the person in a ring, dashed for a guest, with one badge whose drawing names what needs attention: offline, a failed
  backup (from `use-backup.ts`), no backup check in 7 days; offline goes first; an unstable connection shows and says nothing (user, 2026-12-31).
  The balloon says every one in words (사이드바-13, 사이드바-39, 사이드바-40), the name too (사이드바-4, 사이드바-5), and 사이드바-38 is only spoken; no motion.
- **The account's window in order** (user, 2026-12-31): name, email and provider with a `×` on top, the row `Backup` with its state, `Delete account` and `Sign out`
  below. The board's new window, with the backup inside, stays the account phase's.
- **The way to backup:** `account-modal.tsx` gets the row `Backup` for an account, in English as the window is, which closes the window and
  opens `backup-dialog.tsx`; closed, that one gives the focus to the account button. The restoring screen still sets it aside
  and brings it back. `backup-button.tsx` with its test, its motion (`globals.css`), the guest's variant of the dialog and the copy
  only that used go; `use-backup.ts` stays the one owner.
- **Names for assistive technology:** each mark is part of its entry's name: 사이드바-4, 사이드바-5, 사이드바-35, 사이드바-36,
  사이드바-37, set with the user at the stage, 사이드바-38 too.
- `src/lib/dev/state-switch.ts` and its panel: the number of ideas and the Calendar's level can be forced, for the scenes.
- `ko-copy.tsv`: 확정 of the rows above as set, 영문 확정; `maps/grid.json`: the 16 scenes.

**Stages:** two: the badge and the Calendar's mark (9 scenes), then the account with the way to backup (7).

**Dependencies:** Task 332.

**Authority:** SPEC Sidebar (The marks), Account icon and modal, Account backup, Connection states; SCHEMA Key Queries (Global urgency);
DESIGN_TOKENS "Parts (Phase 70)", `DP-BACKUP-01`; DECISION "Visual stage bundle 6" (Backup until the new account window).

**Visual reference:** `grid-final-board@d32fc5f` — `#/sidebar/default/badge-0`, `badge-3`, `badge-8`, `badge-15`, `badge-120`, `cal-none`, `cal-1`,
`cal-3`, `cal-over`, `acct-guest`, `acct-signed`, `acct-unstable`, `acct-offline`, `acct-backup-failed`, `acct-backup-stale`, `acct-both` at
1920×960 = 16 comparisons (those that need an account on the specimen of the parts catalog). `cal-2` is not used.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Sidebar, The marks.

**Observable acceptance:** the seed's guest sees 7 on 아이디어 and the red "!" on 캘린더, which becomes a dot or goes once the tasks past their
deadline are done; signed in, a failed backup shows a cloud on red at the account, offline a crossed Wi-Fi in its place, and the balloon says both; the
account window has a row Backup that opens today's backup window, and `Esc` there gives the focus to 계정; a guest's has none, and no Backup button
is on the rail.

**Verification:** gate; tests of the badge at 0, 1, 7, 8, 14, 15, 99, 100, of the mark for each level and none, of the names with each
mark and with two at once, in both languages; of the row for an account and none for a guest; of the dialog opened, set aside by a restore,
brought back with its reason and closed; of a scheduled run that ends while the window is open; no reference left to what was removed; the
comparison tool on the 16; the agent's isolated-browser checks of each observable line, of every mark by the state switch at the
three sizes of the rail, of a deadline that passes while the page is open, of the sign-in error that opens the account window by itself,
of `Tab` and `Esc` in both windows, forced-colours mode, reduced motion, touch emulation, Korean and English; `main` at 1024×768 and
1024×640; the user's judgment of each stage.

**Commit message:** `feat(sidebar): the marks of ideas, the Calendar and the account; backup opens from the account window`.

### Task 326: [x] The `+` menu, the same on every page and never disabled

**Files and actions:**
- `src/components/quick-capture/entry-surface.tsx` becomes a menu of the menu part beside the `+`, with a line of words over each of its two
  groups (`data-part="head"`, new in `src/components/ui/menu-part.tsx`), 아이디어 · 프로젝트 · 할 일, no launcher line; it stands over every page from
  one place (`quick-capture-overlays.tsx`), so the Calendar's own popover in `sidebar.tsx` and the `+` props of the rail go.
- **What is dimmed** comes from the launcher's table (`src/lib/utils/launcher-results.ts`, `use-launcher-page.ts`), not from a second
  judgement: full, deepest, unavailable. What a row opens is what the launcher's row opens: the idea window, or the create window
  with that Grid or without a parent.
- The `+` opens on Trash, on the Calendar and over an unavailable Grid; `addDisabledReason` and `GRID_UNAVAILABLE.addRestricted` go, and so does the effect
  of `grid-runtime.tsx` that closes the surface as soon as the Grid is unavailable: the menu stays and its two rows dim.
- `launcher-open.ts` and `dialog-layer.ts`: the menu closes first when the launcher opens, as the surface does; a change of the page
  closes it.
- Copy: 사이드바-8, 사이드바-9, 사이드바-25, 공통-39, 공통-40, 메뉴-14, 공통-34; the launcher keeps 공통-9, 공통-12, 공통-13 and 상태-40.
- `maps/grid.json`: the 4 scenes, and the steps that press "New Node" and "New Bit".

**Dependencies:** Task 325.

**Authority:** SPEC Quick Capture (From Phase 70 it is a menu), Launcher (Where a new item goes), Route `/grid/[nodeId]` (Unavailable Grid), Item menus
and Grid keyboard; DECISION P4-1, "Visual stage bundle 6"; mockup DECISION "Sidebar states".

**Visual reference:** `grid-final-board@d32fc5f` — `#/sidebar/default/add-open`, `add-full`, `#/menu/default/full-point`, `full-keys` at 1920×960
= 4 comparisons, with the names as decided.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Quick Capture.

**Observable acceptance:** the `+` opens the same menu on every page with the rail; in 캠핑 › 장비 › 쿨러 프로젝트 is dimmed with 이미 가장 깊은
층이에요 and 할 일 makes a task there; on the Calendar and on Trash 프로젝트 makes one on Home and 할 일 asks for a parent; in a full Grid both are
dimmed with 빈 칸이 없어요 and 아이디어 opens; at the address of a deleted project both are dimmed without words, since the screen says why (user, 2026-12-31); a dimmed row takes the focus and
`Enter` does nothing.

**Verification:** gate; tests of every row of SPEC's table on every page, for a Home that is full and one that is not, of the same answer from
the launcher and the menu for each, of a Grid that fills up or goes away while the menu is open, of a second press on the `+`, of `Enter` held on it, of the focus given
back, after a press elsewhere too, which only closes the menu, and taken by the window that opens, of `Cmd+K` with the menu open; the comparison tool on the 4 and on every
scene whose steps go through the `+`, 0 failed steps; the agent's isolated-browser checks of each observable line, by pointer, by key and by
touch, at 1920×960, 1024×768 and 1024×640; Back with the menu open on the production build; forced-colours mode; reduced motion; Korean and
English; a create of each kind from each page to its toast; the user's stage judgment.

**Commit message:** `feat(sidebar): one + menu on every page, with what cannot be made dimmed and why`.

### Task 327: [x] The Favorites on the rail: slots, drawer, the row in a card's menu

**Files and actions:**
- New parts under `src/components/layout/` (for example `favorites/`): the Favorites part, a Favorite's button, a dotted slot, the drawer
  and its button; with specimens for 0 to 12 Favorites. They read `use-favorites.ts` (Task 323) and the window's height.
- A Favorite: the project's drawing in its colour (`data-c`), its whole title in the balloon, a click and `Enter`; the current place, and the
  lighter mark on every Favorite above the page in view; the drawer's rows alike.
- **The menu row:** `src/lib/menus/item-menu.ts` (`favorite`: add or remove, after Edit), `src/components/grid/item-menu.tsx`, `src/lib/copy/menu.ts`
  (공통-15, 사이드바-14) and tests: on every project's card of Home and of a Grid; not on the built-in entries.
- A dotted slot has its balloon, 안내-104; its press comes with Task 333, as does a Favorite's own menu, and the user is told so at the stage.
- The drawer is a small layer: closed by `Esc`, a press outside, the launcher and a change of the
  page, before the path (`use-escape-layers.ts`, `dialog-layer.ts`, `launcher-open.ts`).
- Copy: 사이드바-14, 사이드바-34, 안내-104; the open one set with the user at the stage; `maps/grid.json`: the 11 scenes, with a step or a
  fixture call that makes Favorites through the app's own write.
- Phase 70 mi-2: the balloon of the entry with the focus goes when the wheel scrolls the rail.

**Dependencies:** Tasks 323 and 326.

**Authority:** SPEC Favorites (What shows, Adding and removing), Sidebar (The current place, Keyboard, Size), Item menus and Grid
keyboard; SCHEMA Favorites; DECISION "Visual stage bundle 6".

**Visual reference:** `grid-final-board@d32fc5f` — `#/sidebar/default/fav-0`, `fav-2`, `fav-3`, `fav-4`, `fav-5`, `full-8`, `drawer`, `drawer-open`, `fav-long`,
`fav-current`, `fav-sub` at 1920×960 = 11, `full-8` and `drawer` at 1280×720 and 1024×640 (`/w1280`, `/w1024`) = 4; 15 comparisons. By eye: proposal
`#/options/b6-slot` (A), `#/options/b6-drawer` ("지금"). One stage of 11 scenes, one over the usual ten: `drawer` and `drawer-open` are one part, closed and open.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Favorites.

**Observable acceptance:** a new guest has two dotted slots; the pointer on one says 자주 여는 프로젝트는 즐겨찾기에 고정해 두세요; 즐겨찾기에 추가 in the menu of 캠핑 puts it first and
the row then reads 즐겨찾기에서 제거; 이사, added next, comes first and 캠핑 second (user, 2027-01-01); a press on 캠핑 there opens its Grid and marks it; in 캠핑 › 장비 it has the lighter mark; with six, "+1" opens the
drawer; at 1024×640 four show and "+2"; the same order is there after a reload.

**Verification:** gate; tests of what shows for 0 to 12 Favorites at both heights and while the height changes with the drawer open; of the menu's rows
for a project that is one and is none, in both languages; of add by menu with 0, 4, 5 and 6; of the lighter mark with two Favorites on the path; of a Favorite renamed, given another
icon or colour, moved, trashed, archived, deleted for good and removed in another tab, with the drawer open too, and the focus on the one that goes; of the current place in the drawer; the
comparison tool on the 15; that the order in the view is the one that local Supabase stored; in the browser, with an injected refusal and an unknown outcome, an add and a removal by the
menu, and offline; the agent's isolated-browser checks of each observable line, by pointer, by key alone and by touch; the drawer
with `Esc`, a press outside, `Cmd+K`, a toast's 열기 and Back on the production build; a long title; the longest rail at 1024×640 and in a window of 1024×500; a drawer of 12 at 1024×640 with
its cue; forced-colours mode; reduced motion; Korean and English; the menus of cards before and after; the user's stage judgment.

**Commit message:** `feat(favorites): Favorites on the rail with a drawer and a row in the project's menu`.

### Task 333: [x] The chooser, and a Favorite's own menu

**Files and actions:**
- **The chooser** on a dotted slot (`src/components/layout/favorites/`): the launcher's search field and `parent-list.tsx`, under 사이드바-32 and with 공통-11 in the
  field. `src/lib/utils/parent-list.ts` and `use-parent-list.ts` get a list that leaves some projects out: the Favorites here; `›` only on a project that holds one
  that can be chosen; nothing dimmed. With nothing to choose, 사이드바-33, or 런처-40 without any project. A choice asks for the last place shown itself (`lastOf`), since
  `addFavorite()` without a place puts a project first (user, 2027-01-01).
- **A Favorite's menu,** and a drawer row's over the open drawer: the rows of the card's menu, taken out of the card so that both open the same ones, by the
  ways of a built-in entry (right-click, menu keys, a hold), without `⌫`; `Delete` and `Backspace` do nothing on them. A menu key does nothing while a dialog layer is
  open, and the open drawer is one: over it the rule leaves the drawer itself out.
- **Edit** from there opens the one edit window (`quick-capture-store.ts`, `create-dialogs.tsx`): what opened it gets the focus back, also when the project's card is on
  the page; after a drawer's row, the drawer's button. Today an edit gives it to the item's card or cell.
- **Archive and Move to Trash** from there: when the page in view is the project or lies under it, the address is replaced by the
  level above the project that was sent, at the press; offline nothing is sent and the page stays. The way up is one function
  that the path's menu of a later phase can use too.
- The chooser and these menus are small layers, by the rule of Task 332; `Cmd+K` closes them first (`launcher-open.ts`).
- Copy: 사이드바-32, 사이드바-33; `maps/grid.json`: nothing new.

**Dependencies:** Task 327.

**Authority:** SPEC Favorites (Adding and removing, A Favorite's own menu), Item menus and Grid keyboard, Launcher (Parent list), Create and edit windows (Closing), Move to Trash and
Undo; SCHEMA Favorites; DECISION "Visual stage bundle 6"; PLANNING_STANDARD §6 (a late answer).

**Visual reference:** none on the board; by eye: proposal `#/options/b6-slot`, B. The Favorite's menu is the menu part as on a card.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Favorites.

**Observable acceptance:** a press on a dotted slot opens the chooser; 캠핑 chosen there stands last among the Favorites and is gone from the list, and 장비, typed, is found; in 집안일 › 이사 ›
짐 싸기, 휴지통으로 이동 from the Favorite 이사 leads to 집안일 with its Undo toast, and after 되돌리기 이사 is back in 집안일 and no Favorite; in 캠핑 › 장비, 아카이브로 이동 from the
Favorite 캠핑 leads to Home; from another project's Grid the page stays; `Delete` on a Favorite does nothing; a Favorite's 수정 opens the edit window and gives the focus back to it,
also after an earlier deadline whose pulling window was answered there.

**Verification:** gate; tests of the list without the Favorites, of what is inside one found by typing, of `›` on a project that holds only Favorites, of a full Grid that dims nothing, of no
project and of none left; of the menu's rows on a Favorite, a row of the drawer and a card, in both languages; of `Shift+F10` on a row of the drawer; of the focus after 즐겨찾기에서 제거, after a trash and an
archive that stay on the page and that leave it, and after the drawer's last row; of the level above for the project in view, one a level and two
levels under it, a project on Home, another page, the Ideas page with its leave question, a refusal, an unknown outcome, offline, a second press; of a Favorite renamed, given another icon or
colour, moved, trashed, archived, deleted for good and removed in another tab with its menu, the chooser or its edit window open; of the edit window opened from a Favorite with an earlier
deadline, its pulling window answered each way and given up, saved, refused, and left, and the focus after each, with the project's card on the page and on a page without it; in the browser, with an injected refusal and an unknown
outcome, an add by the chooser and a trash and an archive from the menu; the agent's isolated-browser checks of each observable line, by pointer, by key alone and by touch; each layer
with `Esc`, a press outside, `Cmd+K`, a toast's 열기 and Back on the production build; Hangul in the chooser's field with `Enter` and `Esc`; `main` at 1024×768 and 1024×640; forced-colours
mode; reduced motion; Korean and English; the launcher's and the Parent field's list before and after; the user's stage judgment.

**Commit message:** `feat(favorites): a dotted slot chooses a project, and a Favorite has its project's menu`.

### Task 328: [x] Dragging into, inside and out of the Favorites, and moving by key

**Files and actions:**
- **A card into the Favorites:** a drop zone of the Favorites in the Grid's drag context (`grid-dnd.ts`, `drop-answer.ts`: the answer `favorite` with its
  place, or none for a task, a Favorite and a project that cannot be one); the place from the pointer's height over the rows, by a pure function
  with tests; `use-dnd.ts` sends the one `add` of Task 323 with that place, and the card goes back to its cell.
- **What it shows** (`drag-signals`): the part lit with 즐겨찾기에 추가; the others making way (user, 2027-01-01, in place of the line of reordering); the dotted
  slot as the target; with all places taken the drawer's number one higher.
- **A Favorite's own drag** in a context of its own around the part, on every page, so that no cell, card or segment of the path can ever take it: the
  sensors of the Grid, the place that opens, the drawer's button, which opens the drawer, and its rows as places, 놓으면 제거 beside the pointer
  outside the rail. On the rail outside the Favorites it goes back to its place. The built-in entries and zones A and C dim. `isDragActive()` and the balloon's rule
  know it; it does not reveal the path.
- **The motion** of `use-favorite-motion.ts` (Task 333) is reused for a new order, but it measures without a drag's transform: a Favorite
  that is dropped starts from where it was let go, not from its old place.
- **By key:** `Space`, `↑`, `↓`, `Esc`, the strip of keys (Grid-31, Grid-32, 공통-27), on into the drawer and back, `GridKeyboardSensor`'s ways to end; the
  focus stays on the Favorite that moved. The sensor ends a move when the focus leaves the lifted element, so the drawer that opens for a move takes no focus and the
  lifted one keeps its element until the drop.
- **Spoken words** (`drag-announcements.ts`): lifted, moved, dropped, put back and removed, with the title and the place; new rows of `ko-copy.tsv`, set with
  the user at the stage.
- `maps/grid.json`: the 8 scenes with the tool's `drag` step.

**Dependencies:** Task 333.

**Authority:** SPEC Favorites (Dragging), Sidebar (While a card is dragged), Grid cards (Moving a card), Item menus and Grid keyboard (Touch); SCHEMA
Favorites; DECISION "Sidebar zone B", "Visual stage bundle 6".

**Visual reference:** `grid-final-board@d32fc5f` — `#/sidebar/default/drag-bit`, `drag-node`, `drag-node-over`, `drag-node-done`, `drag-node-full`,
`drag-node-full-done`, `drag-fav-out`, `drag-fav-reorder` at 1920×960 = 8 comparisons; `drag-node-full` with its older place kept as a difference. By
eye: proposal `#/options/b6-favmove`, A. **Not drawn, and shown to the user at the stage (user, 2026-12-27): a project held between two Favorites with
the line of reordering, with room left and with all five places taken.**
Copy: 공통-15, 사이드바-14 and the new rows · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Favorites, Dragging.

**Observable acceptance:** with 캠핑, 이사 and 운동 as Favorites, 건강검진 dragged from Home between 이사 and 운동 opens a place there and becomes the third,
and its card is where it was; on a dotted slot it becomes the last; with five, one held between the second and the third shows the drawer's button and, let go, stands
third with the old fifth first in the drawer; a task lights nothing; a Favorite dragged onto an empty cell says 놓으면 제거 and leaves the rail, and
its project has not moved; one let go on 휴지통 is back in its place and nothing is trashed;
one dragged above the first becomes the first, on the Calendar and on Trash too; `Space` `↓` `Space` moves one down a place.

**Verification:** gate; tests of the place for every height over 0 to 5 rows, the slots, the drawer's button, the gaps and the edges, at the three sizes; of
the answer for a task, a Favorite, a built-in Node, a project trashed in another tab during the drag; of one request for one drop and none for a drop
on its own place; of the drop at the end of a full part and over the drawer's button; of a Favorite's drag that meets a cell, a card, the path, a toast, the window's
edge and every other entry of the rail; of the drag of a row out of and into the drawer, and of the drawer that empties, of the focus after a removal; of the keys at both ends, across the drawer's edge and with a
press by pointer, a lost focus and Back meanwhile; of a refusal after the drop, and of a second drop before the first is answered; in the browser, with an injected refusal and an unknown
outcome, a drop, a move, a removal and two moves in a row; the comparison
tool on the 8; the agent's isolated-browser checks of each observable line with `scripts/dev-fixtures/drag.js`, by mouse, by touch emulation (a hold let go
in place opens the menu) and by key, on every page with the rail, at 1920×960, 1280×720 and 1024×640; a wide task card and a project card let go
on every part of the rail; `Esc` in each drag; what a screen reader is told; forced-colours mode; reduced motion; Korean and English; the drags of the Grid,
the Calendar, the Ideas page and the task window's steps as before; the user's stage judgment, with the two pictures that nothing draws.

**Commit message:** `feat(favorites): Favorites take a dropped project where it is let go, and move by mouse, touch and key`.

### Task 329: [x] The theme window

**Files and actions:**
- `src/components/layout/theme-window.tsx` (new, with tests and a specimen for one, two and five themes) in place of `color-theme-toggle.tsx` and its test:
  the dialog part with `data-kind="theme"`, one preview for each theme of the visible list, a group of choices with one Tab stop, the one in use from
  `useAppliedColorTheme()`; it reads no theme id but as the list gives it (CLAUDE.md Rule 8: the theme picker).
- **The previews:** `public/theme-previews/<theme>-<language>.webp`, at twice the size, loaded when the window opens, with a script of the
  comparison tool (`scripts/visual-compare/`) that takes them from the running app with a new guest, so that they can be taken again; a test that
  every visible theme has both files.
- `launcher-open.ts` knows the window: `Cmd+K` does nothing while it is open.
- 테마 on the rail opens it; `×` has its balloon (테마-13 with Esc); the swatches (`--color-theme-swatch-*`) and their rows go with the last reader.
- `src/lib/copy/sidebar.ts` or a resource of its own: 테마-5 to 테마-10, 테마-13; `ko-copy.tsv`: their 영문 확정; `maps/grid.json`: the 4 scenes.

**Dependencies:** Task 328, since the previews show the finished rail.

**Authority:** SPEC Theme window, Architecture Decisions 10 and 17; DESIGN_TOKENS Theme set, "Parts (Phase 70)"; DECISION P5-1, "Visual stage bundle 6";
mockup DECISION "Sidebar states" (Appearance previews).

**Visual reference:** `grid-final-board@d32fc5f` — `#/theme/default/modal`, `hover`, `focus`, `close` at 1920×960 = 4 comparisons, with one theme and without
the light and dark choice as kept differences. By eye: proposal `#/options/b6-theme/a`, and for later themes `b6-theme/five` and `five/w1024` against the
specimen. `theme/picked` and `theme/hidden` are checked by tests.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Theme window.

**Observable acceptance:** 테마 opens a wide window over the page with one preview of Grid at the left, its ring and 사용 중, no light and dark choice;
the pointer lifts the preview and moves nothing else; `Esc`, `×` and a press outside close it and 테마 has the focus; in English it is Appearance and the
preview is the English one; a device that stored Ink shows Grid in use and still has Ink stored after the window is closed.

**Verification:** gate; tests with one, two and five visible themes: the arrows and their ends, a choice by click, `Enter` and `Space`, the window that stays
open, the whole page's theme and the stored value, a hidden one stored, a storage that fails; of no flash on a reload; of both files for each visible
theme; the comparison tool on the 4; the previews against the running app at 80 %; the agent's isolated-browser checks of each observable line at 1920×960,
1280×720, 1024×768 and 1024×640, of Back with the window open on the production build, of a preview that does not load, of the files' weight in the
first load (none); forced-colours mode; reduced motion; touch emulation; Korean and English; the user's stage judgment.

**Commit message:** `feat(theme): the theme window with a preview of each theme`.
