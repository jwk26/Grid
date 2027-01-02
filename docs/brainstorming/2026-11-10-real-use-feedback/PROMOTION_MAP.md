# Visual Stage — Promotion Map

## Metadata

- Created: 2026-12-14
- Status: draft, for approval at the visual stage's first `/craft-docs`
  (bundle 1). The map holds no tasks: each bundle's `/craft-docs` plans its
  own phases, assigns their numbers and updates this map.
- Route: `/craft-docs` promotion route, branch `docs/visual-stage-bundle-1`
  from `origin/main` `acf959e1`.
- Sources (the authority within their scope): this topic's `DECISION.md`
  (Frame and Part inventory; Phases, with "After the mockup", "Before the
  first visual phase" and "After Phases 55 and 56");
  `2026-11-10-default-theme-concept/DECISION.md` (DTC below; "For the control
  tower", "Round 2 before the first visual phase");
  `2026-11-17-korean-first/DECISION.md` (KF below) with `copy/ko-copy.tsv` and
  `copy/ko-demo.tsv`. All three stay `draft`: they are promoted one bundle at a
  time (DECISION "The visual stage is promoted one bundle at a time", user,
  2026-12-13). `NOTES.md` files are context only.
- Visual reference: the final board, private repository `jwk26/grid-final-board`,
  branch `main` at `d32fc5f` (appearance only; DTC "Boards in Git"). The old
  versioned board, branch `theme-board` at `ced637d`, holds the kit results
  (reference only).
- Start material (outside Git, never authority): the promotion preparation of
  2026-12-12 — 04 token inventory, 05 scene coverage, 06 canonical impact, 07
  answer-key draft — and the visual `/craft-docs` handoff (25th).
- Workflow trial: claude-workflow #13 (promote a large decision set in
  bundles, guided by a map). It is judged after the first two or three
  bundles: a decision changed during a bundle touches only this map and
  unplanned bundles; every board scene stays assigned; no rework traces to an
  early phase settling something a later one needed; the user finds the
  planning load acceptable.

## Table of Contents

1. Direction
2. Phase order
3. Phases in detail
4. DB work windows
5. Scene assignment (486 rows)
6. Deferred items
7. Open decisions, by the phase that settles them
8. Gone, after the link, board only
9. Map log

## 1. Direction

- **Four layers, bottom up** (DECISION "Frame", "Part inventory"): tier-0
  tokens and the parts catalog first; shared parts; surfaces assembled from
  them; then one skin phase per theme. A shared part is built by the first
  phase that uses it, with every fixed `data-*` slot of the kit tables from
  that first build, and joins the parts catalog then (user, 2026-12-14;
  the inventory says when tier 0 and the catalog come, not when each tier-1
  part is built).
- **The new default theme is the only theme on screen from the first visual
  phase** (DECISION "Before the first visual phase", user, 2026-12-12): the
  old `griddo`, `retro-mac`, `neumorphism` and `claymorphism` skins are
  hidden, each theme returns to the list when its skin phase closes, and the
  dark switch is hidden. So the "switch of the default theme" in the
  2026-11-11 order happens in the first visual phase, not before the skins
  [reading of that rule: it replaced "the production default stays `griddo`
  until the switch"]. Until the link only the user sees the mixed screens of
  the rebuild weeks.
- **Hidden themes are not maintained** (user, 2026-12-14, (B)): once Phase 57 makes a
  hidden theme unreachable (tested), a phase that rebuilds a part removes
  that part's hidden-theme CSS and the theme-only assertions of its tests;
  behaviour and role checks (`data-*` slots, accessibility) stay, without a
  theme. The first skin phase removes what is left before it draws.
- **Light mode only until the link** (DTC "Dark mode after the launch";
  PLANNING_STANDARD §5.2 "Dark mode until the link").
- **Korean first** (KF "Default UI language"): Korean by default with an
  English switch. The first phase builds the copy resource and locale; each
  later phase moves the strings of the screens it rebuilds into the resource
  (Korean from `ko-copy.tsv` column 확정; English from its column 영문 확정,
  written from the Korean by SPEC "English copy", user 2026-12-14); screens
  that a later phase redraws are not translated first (user, 2026-12-14).
- **The board is the answer key for appearance only** (07 draft, promoted to
  PLANNING_STANDARD §5 in bundle 1): behavior, data and copy come from the
  DECISION entries and the copy table. The first task of the first phase
  builds the comparison tool and the board-data fixture; after it a task is
  one surface and a stage is 5–10 scenes (DECISION "Visual task size").
- **Database changes expand first** (CLAUDE.md §Workflow Production): a DB
  change that today's screens do not know runs early, beside an app phase; a
  change the screens must learn first waits for that app phase; removals
  (contract) come after the last caller is gone.
- **One bundle at a time:** a bundle is planned once the one before it has
  closed (user, 2026-12-24); every `/craft-docs` updates this map (§9). One exception
  (user, 2026-12-26): Phase 69, the DB phase for Trash and the Archive (§3.9a), is planned
  while bundle 5 is built. A second one (user, 2026-12-27), in place of "the sidebar bundle
  keeps the rule": bundle 6 is planned while Phase 68 is open, on three conditions. Only the
  plan is made now; it is merged and built once Phase 68 has closed, so two app phases are
  never open together; before the merge it is matched again with Tasks 317 and 318 and with
  what Phase 68's close changes (the execution plan keeps that as a step of its own).
  A third one (user, 2026-12-28): bundle 8 (the Archive, the Trash and the DB phase before them, §3.8 to §3.9b)
  is planned while Phase 70 is open, and before the Calendar. Only the plan is made; two screen phases are
  still never open together; the Archive's phase starts after Phase 70 and the new DB phase have closed, matched
  with 70 first; the DB phase runs beside 70. Whether the Archive or the Calendar is built first is open
  (DECISION "Visual stage bundle 8").
  A fourth one (user, 2026-12-31): bundle 7 (the Calendar, §3.7) is planned before bundle 8 is built. Only the plan is made;
  its code starts after Phase 70 has closed, matched with it first; and it is right whether Phase 73 comes before or after it
  (DECISION "Visual stage bundle 7").
  A fifth one (user, 2027-01-01): bundle 9 (the Ideas page, §3.10 and §3.10a) is planned before bundles 7 and 8 are built. Only the plan is made; its screens
  start after Phase 73 has closed, matched with the code first; the order is 75, 73, 76 (user, 2027-01-01; DECISION "Visual stage bundle 8").
  A sixth one (user, 2027-01-01): bundle 10 (the account, the state screens, the narrow and the wide window, the path, §3.11) is planned before bundles 7, 8 and 9 are built. Only the plan is made; two screen
  phases are still never open together; the plan names the phases it waits for (73 for the path's menu, 74 for the frame of the questions) and is matched with the code when it starts (DECISION "Visual stage bundle 10").

## 2. Phase order

The app order is the DECISION's (2026-11-11, with the four additions of
2026-12-12); merges and splits are proposals for each phase's `/craft-docs`.
"Scenes" counts Default rows of the final board (each also has its Ink row and
a pair in the retro-mac, neumorphism and claymorphism boards).

| # | App phase | Scenes | DB work it needs (window in §4) | Must come first |
|---|---|---:|---|---|
| 1 | **Foundation**: tokens, parts catalog, Korean groundwork, comparison tool and fixture (Phase 57) | 0 | none; Phase 58 beside it: the one-step staging type change command (user, 2026-12-14) | Phases 55–56 ✓; workflow #3 applied (claude-workflow `967055e`, 2026-12-13), confirmed in Phases 57–58 |
| 2 | Menus and Grid keyboard: option menu, roving focus, edit mode removed, Move to Trash with Undo (Phase 60) | 43 | none (user, 2026-12-21: no DB phase beside it) | 1 |
| 3 | Launcher and quick add (Phase 61) | 39 | Phase 62 beside it: built-in Nodes off the Grid and the pre-restore skip; the Bit span comes later (interim rule, user 2026-12-24) | 2 |
| 4 | Create and edit dialog, in two phases: the idea window, icons and colours (Phase 64), then the windows (Phase 65) | 17 | Phase 63 beside 64 and before 65: the parent's deadline extended in the same save | 3 |
| 5 | Card family and task window, in two phases: the cards (Phase 67), then the task window and the window that pulls deadlines (Phase 68) | 19 | built-in Nodes off the Grid before it (Phase 62); Phase 66 beside 67 and before 68: the deadlines inside pulled in the same save, the demo seed, the promoted project's icon; Bit span measured here | 2, 4 |
| 6 | Sidebar, Favorites and Appearance (Phase 70) | 53 | none for its screens (no Calendar Node, user 2026-12-26); Phase 71 beside it, for phase 7 | 5 |
| 7 | Calendar screen, in two phases: its rules (Phase 75), then its screens (Phase 76) | 30 | Phase 71 (§3.6a): a step's date and its place in one save | 4, 6; before or after 8: open (user, 2026-12-31) |
| 8 | Archive screen (Phase 73) | 20 | Phase 69 (§3.9a); Phase 72 (§3.9b) | 2, 5, 6; before or after 7: open (user, 2026-12-28) |
| 9 | Trash screen (Phase 74) | 53 | Phase 69 (§3.9a); Phase 72 (§3.9b) | 8 (Archive first, user 2026-12-14) |
| 10 | 아이디어 screen, in two phases: writing and splitting (Phase 78, 37), then placing and finishing (Phase 79, 28) | 65 | Phase 77 (§3.10a): before the trash task of 78 and before 79; `reconcile_*` retired after it | 3, 5, 8 (its Archive leaves), 9 (the frame of the questions) |
| 11 | State screens, account, narrow window, breadcrumb, in two phases: the frame and the notices (Phase 81, 35), then the account (Phase 82, 44) | 79 | Phase 80 (§3.11a): before 82 | 8 (the path's menu), 9 (the frame of the questions) |
| 12 | First-visit guide and help | 36 | demo data checks; guide "seen" storage if it is account data | 2–11 (what it teaches) |
| 13 | Feature guides (아이디어 · 캘린더 · 아카이브 · 런처) and first-entry invites | 29 | the demo Archive cover for accounts without the seed (guests have it from Phase 66) | 12, 7–10 |
| 14 | Ink skin | 483 pairs | none | 13 (parts frozen) |
| 15 | retro-mac skin | 483 + 11 own | none | 14; its Rule 8 settings check |
| 16 | neumorphism skin | 483 + 6 own | none | 14 |
| 17 | claymorphism skin | 483 + 9 own | none | 14 |
| 18 | R22 sign-in branding, then the link | — | — | all |

Size: 18 app phases and 6–8 DB phases, about 60–80 tasks before R22 (05,
counting Ink and 아이디어; the 2026-11-11 estimate was 14 phases and 55–70
tasks).

## 3. Phases in detail

### 3.1 Foundation (bundle 1: Phase 57, app) and its DB side (Phase 58, db)

- **Decisions:** DECISION "Part inventory" (tier 0 and the catalog first; the
  catalog renders light only until the link, 2026-12-13); "Before the first
  visual phase" (old themes hidden, dark switch hidden; addition 1, Korean
  groundwork); "Visual task size" (comparison tool and fixture first; first
  judgment pass rate measured); DTC "Round 2" (board drawings may be imported
  as assets; `CLAUDE.md` References); DTC "For the control tower": Rule 8
  amendment (listed theme presentation settings, never a theme id), five
  themes, the label "Grid"; DTC fonts (Default: Hanken Grotesk + Pretendard
  at 96 %, `keep-all`); KF Korean default with an English switch, particles
  after a typed name (②-가 4), date forms (②-가 9), Enter during Korean
  composition never submits (DECISION addition 1).
- **Scenes:** none of its own (board checklist 7.1). Token values were
  measured on 16 scenes per theme (04); the catalog's parts are compared with
  the parts as drawn in those scenes.
- **Canonical:** CLAUDE.md Rule 8 and References; DESIGN_TOKENS token table
  (names for all five themes, Default values; the other columns are filled
  by their skin phases), presentation settings list, fonts; SPEC copy and
  localization (`D-LOCALE` leaves the deferred list), themes (Decisions 10,
  17), the dev-only catalog route; PLANNING_STANDARD §5 answer key and §5.2
  rows.
- **Mixed, not broken:** the merge changes every screen the user works in
  daily, since the new Default values replace today's `griddo` values. A
  token keeps its existing name when its role is the same and only its value
  changes; new names go only to new roles; an alias exists only for a renamed
  token and goes when its last consumer does (user, 2026-12-14, (A)). After the
  switch, today's main screens are checked for overflow and contrast, with
  the count of screens × widths in the task's Verification. Today's theme
  picker and sidebar hide the old themes and the dark switch and show the
  name "Grid"; their redraw is phase 6.
- **Hidden themes unreachable:** a device whose stored theme is hidden keeps
  its stored value, but `data-color-theme` carries the visible theme
  (`griddo`); a stored dark mode shows light (no `.dark`) until the link.
  Both the no-flash script and the theme store hold this, with tests
  (user, 2026-12-14).
- **Parts catalog:** the tier-1 parts that exist in the code today (button,
  text input, dialog and confirm dialog, popover, tooltip, dropdown menu,
  toast, status icon and loader, date picker, scroll area) take the new
  tokens here and appear in the catalog, compared with the board; the
  tier-1 parts not in the code (segmented toggle, check, searchable select,
  context menu, count badge, overflow cue) and every tier-2 part are built by
  their first user. One user visual
  judgment = one stage where the user judges a rendered result against the
  board (one group of catalog parts, one render check of the token table);
  trial #8 is judged at Phase 57's close whatever the count, which the
  close reports; continuing into phase 2 is discussed then if the count fell
  short of the planned six (user, 2026-12-14; DECISION "After Phases 55 and
  56").
- **DB:** none: theme and language stay device preferences (user,
  2026-12-14). Phase 58 runs beside it.
- **Trials (ledger-header lines written by `/run-phase`):** Phase 57: #8
  continued with safeguards (a)–(d), #11, #3 confirmation. Phase 58: #12
  two tracks, run in the #8 way (one session with `worker` and `expert`
  subagents and the same safeguards; #12 "builds on #8"), #3 confirmation. This `/craft-docs` is the test of #10: every
  check a PLANNING_STANDARD §5.2 row names is in the task's Verification.

### 3.1a Phase 58 (db): the one-step staging type change command

- **Decisions:** DTC "Staging type change" (user, 2026-11-16): one new atomic,
  revision-checked command with its own operation id (Rule 9). Chosen for
  Phase 58 (user, 2026-12-14): no caller until the 아이디어 phase, so no
  screen changes.
- **Tasks:** the SQL command with its tests; the client side (DataStore
  method, types), with no caller, as `set_favorite` in Phase 56.
- **Not decided here:** N8 (Keep as done / Reopen). Phase 58 only reads and
  records how today's functions treat a status change on a Scratch, as input
  for phase 10 (user, 2026-12-14).

### 3.2 Menus and Grid keyboard

- **Done (2026-12-23):** Phase 60, app, Tasks 285–290 (execution plan
  "Visual Stage Bundle 2 — Phase 60"); 43 scenes; no DB phase beside it.

- **Decisions:** DECISION P2 (one menu per item kind; shared rules 1–2),
  P2-1 (edit mode retired), R9; DTC "Card menu entry, R9", "Menus and toasts,
  bundle 4", Move to Trash in danger red without a confirmation and with Undo,
  the Bit menu without Archive (DTC "Archive, R18"), the system Node menu
  without Add to sidebar / Move to Grid.
- **First built here:** context menu and option menu; the toast with Undo and
  the line timer (first user: Move to Trash).
- **Boundary scenes:** `menu/trash-*` are built here and mounted by the Trash
  screen; `task/menu` and `task/promote-*` show this menu inside the task
  window.
- **DB:** none (`archive_bit` stays until its contract, §4).

### 3.3 Launcher and quick add (bundle 3: Phase 61, app)

- **Decisions:** DECISION P3 (R21, Tab chips) and "Visual stage bundle 3"
  (user, 2026-12-24); DTC "Command input, parent picker and create dialog,
  bundle 5", "⌘K / Search renamed" (런처), left-click quick add (11-20, 11-22,
  11-24), the deepest-level notice, the create toast (without Undo, user
  2026-12-24).
- **First built here:** the launcher input and its result row (reused by the
  아이디어 Explorer search, DTC "Explorer search"); the parent list
  (`launcher/chip-parent`; the create dialog phase mounts it); the overflow
  cue 아래에 더 있어요 (`launcher/typing`); the default icon's stored value and
  the colour order of new projects (N10; the drawing comes in phase 4, on the
  cards in phase 5).
- **Interim Bit span rule (user, 2026-12-24):** the quick-add field of a task
  grows up to 4 cells, but the task is stored in the clicked cell alone and
  its card is drawn as today; the span phase gives existing Bits their span.
- **Not here:** 단축키 보기 and the guide command (phase 12, with
  `launcher/command`); the `+` menu's redraw (6); the create and edit dialogs
  and the idea window (4); the NEW mark (5).

### 3.3a Phase 62 (db): built-in Nodes off the Grid, and the pre-restore skip

- **Decisions:** DTC "Built-in Nodes in the sidebar only" (user, 2026-11-22);
  KF "Restore: skip a pre-restore save that equals an existing backup" (user,
  2026-12-04); DECISION "Visual stage bundle 2" (one DB phase for both) and
  "Visual stage bundle 3".
- **Found at the bundle 3 `/craft-docs`:** the skip needs the account
  fingerprint without `version` (a restore raises it on every row) and never
  counts today's daily file, which the next run of the day overwrites (SCHEMA
  §Account backup).
- **Client part:** the sidebar's dimmed and dashed look for a hidden built-in
  entry goes in the same phase, since every entry is hidden from then on. The
  built-in card, its menu row and its drag flag have nothing left to draw; the
  card family phase removes their code (contract).

### 3.4 Create and edit dialog (bundle 4: Phases 64 and 65, app)

- **Decisions:** DECISION P4 (P4-2 to P4-6, R24) and "Visual stage bundle 4"
  (user, 2026-12-24); DTC "Create and edit dialog layout", "Command input,
  parent picker and create dialog, bundle 5", "Node icons" (37 icons and the 2×2
  default glyph), "Calendar card menu and creating from Calendar" (the `+` asks
  for the parent); a Bit without description and icon; the quick idea window in
  the launcher's place.
- **Phase 64, beside Phase 63:** a lint rule for the hook boundary (Phase 61
  mi-14), the project icons with the picker as a part, the eight colours, the idea
  window with the refusal line and the question before text is lost.
- **Phase 65, after both:** the create window, the Parent field and the deadline
  question, the edit windows.
- **A bundle of three phases** is this bundle's exception (user, 2026-12-24).
- **First built here:** icon picker, refusal line, the question before text is lost
  (64); segmented toggle, choice row,
  colour swatches, the Parent field around the parent list of Phase 61, the
  deadline question as an alert (the task window, the Calendar and the
  breadcrumb take it with their phases).
- **Icons:** the board's 37 drawings come in as assets and are used in these
  windows, the parent list and the launcher; the cards and the other screens take
  them with their phases, the cards in phase 5. The 2×2 glyph, which the board does not
  draw, is the chosen proposal B (user, 2026-12-24).
- **Proposals:** what the board does not draw was chosen in `grid-final-board@956ef7a`,
  branch `proposals/bundle-4` (DECISION "Visual stage bundle 4", "Chosen on the
  proposals"). Its scenes are compared by eye and are not among the 17 below.
- **Scenes:** all 17: `create/scratch` in Phase 64, the other 16 in Phase 65; the
  picker of `create/node-icon` is compared as a part in Phase 64 already. `create/from-calendar` needs the Calendar's `+` and a date
  chosen by hand here; the day cell that fills the date is the Calendar phase's.
  `create/size-1024-calendar` is the date picker at 1024×640, not the Calendar
  screen, and is finished here.

### 3.4a Phase 63 (db): the parent's deadline in the same save

- **Decisions:** DECISION "Visual stage bundle 4" (user, 2026-12-24).
- **Found at the bundle 4 `/craft-docs`:** the map said "none", but only
  `update_bit()` can extend the parent; `create_bit()` and `create_node()` only
  refuse, and `update_node()` does not look at the parent's deadline at all.
- **Closes before Phase 65 starts,** and runs beside Phase 64: an open phase takes
  `main` only at its own close.
- No screen changes; the store's options have no caller until Phase 65.

### 3.5 Card family and task window (bundle 5: Phases 67 and 68, app)

- **Decisions:** DECISION P1 and its aging look, "Two wishes from the look at quick
  add" and "Visual stage bundle 5" (user, 2026-12-25); DTC "Card information", "Aging
  and urgency channels", "Urgency levels change" (two levels land here, DECISION
  "Phases 55 and 56 promoted"), "Node signal", Node progress, the NEW mark, motion
  (urgent cards blink only when the Grid opens), "Dragging back to the origin cell" (no
  tilt), the Default frame of the Grid ("Frame": its lines and padding), small-window
  steps, "Grid screens and Bit detail" (the task window; DECISION addition 3), "New
  requirement" of 2026-11-26 (a step's date).
- **A bundle of three phases** again, with Phase 66 (user, 2026-12-25).
- **Phase 67, beside Phase 66, in this order:**
  1. The comparison maps mended; a project on Home with a deadline (windows, Calendar
     dot, today's Calendar screens).
  2. The rules without a look: the two urgency levels and the deadline mark, a finished
     project and a project on Home whose items are all done; progress and steps counted;
     the redraw at midnight; code without a caller removed.
  3. The Grid's ground and the project card.
  4. The task card, with NEW.
  5. Moving: by mouse, back to the origin, over a taken cell, by keyboard; the two move
     questions.
  6. What quick add and its toasts have left (Phase 65 mi-5, mi-7, mi-9 to mi-11).

  The first two were one task; it was too large for one session (user, 2026-12-25).
- **Phase 68, after both:** the task window; its deadline row and a step's date; the
  window that pulls deadlines, in the breadcrumb, the edit windows and the task window.
- **For a night without the user** (user, 2026-12-25; `/run-task`, `unattended.md`):
  - Phase 66's two tasks share no function, source file or migration, have no look and ask
    nothing, so both can run in one night, in either order.
  - Phase 67's first two tasks have no new look, and its sixth does not lean on the look
    of the cards: each needs only the phase to be open. The sixth can run before, between
    or after the others. It shares `use-create-item.ts` with NEW and `parts.css` with the
    card tasks, never at the same time in one phase.
  - Tasks of 66 and of 67 never run at the same time without the user: 66 resets the
    shared local database. Once 66's tasks are done, 67 can go on in the same night. In a
    night of 67, at most one task sets a new look, and none builds on a screen the user
    has not seen.
- **The comparison maps** (Phase 65 ledger, Task 304 Checkpoint, Unresolved):
  `scripts/visual-compare/maps/grid.json` picks a day by its number (`data-iso$='-29'`,
  `nth=20`), which breaks when the month changes. The first task lets a step name a day
  by its distance from today, before any task that compares a screen.
- **First built here:** the card family (Grid card, and with it the Ideas page's map
  card, the same part), the check (the pulling window's rows), the step's date control.
  The staging card is the 아이디어 phase's: its code stands apart and its screen is
  redrawn soon.
- **A cut title can be read in full** (user, 2026-12-24): a tooltip on the card,
  projects and tasks alike, only when the title is cut, on the pointer and on keyboard
  focus. The task window's title uses the same part.
- **Proposals** (PLANNING_STANDARD §5.4): all chosen, in `grid-final-board@3aabf08`, branch
  `proposals/bundle-5` (DECISION "Visual stage bundle 5"). Not drawn, and set at the stage
  in Phase 68: a third level of projects in the pulling window (the same line, one step
  further in), the words of the question about a step's date, and the line for a date that
  passes the project's deadline too.
- **Scenes:** all 19: the 11 of `grid/*` in Phase 67 (project card `home`, `home-w1440`,
  `home-w1152`; task card `project`, `project-newly`, `project-aging-due`,
  `project-w1440`, `project-w1152`; moving `project-drag-away`, `project-drag-back`,
  `project-drag-bit-back`), the 8 of `task/*` in Phase 68. The proposals are
  compared by eye and are not among them.
- **Kept differences:** the sidebar's width (phase 6), so cells are a little wider than
  on the board; cards with a deadline do not fade; `이번 주` is 일주일 뒤, and from Task 321 (2026-12-27) both are
  in the date's list; the date and the time each have a `×`; the title of `task/*` in one line.
- **DB:** `grid/home` draws no built-in cards (Phase 62). The Bit span is measured on
  these cards and lands after: until then a card up to four cells wide covers cells that
  are empty in the data, so Phase 48 mi-5, Phase 55 mi-6, Phase 60 mi-38 and Phase 65
  mi-8 close for the width and stay open for the covered cells.

### 3.5a Phase 66 (db): what is inside pulled in the same save, and the demo seed

- **Decisions:** DECISION "Visual stage bundle 5" (user, 2026-12-25); DTC "One cover, as
  real data" (user, 2026-12-02).
- **Two tasks that do not lean on each other:**
  1. `update_node()` and `update_bit()` take what is pulled (projects, tasks and steps)
     as one more argument; the store's option for it, without a caller until Phase 68.
     The unused `GRID_FULL` branch of `ensureSystemNodes` (Phase 62 mi-1) goes with it,
     since it stands in the same file, and `update_bit()` takes the ids that its lock
     statement returns (its part of Phase 63 mi-1, which waited for the next phase that
     changes the function).
  2. The demo seed: the two tasks archived on their own go, the archived project 집
     구하기 comes; a promoted project gets the default icon.
- **Why an argument and not a function of its own:** an edit window saves the title and
  the date in one press, and two calls could save only one of them.
- **Closes before Phase 68 starts,** and runs beside Phase 67. No screen changes, but for
  a new guest's Archive, which today's screen lists row by row.

### 3.6 Sidebar, Favorites and Appearance (bundle 6: Phase 70, app)

- **Decisions:** DECISION R1, R3, R6, P5, "Sidebar zone B" and "Visual stage bundle 6" (user,
  2026-12-25 to 2026-12-27); DTC "Sidebar,
  Appearance and built-in cards, bundle 3" (five Favorites then the drawer,
  backup inside Account, the current-place mark, badge tones, the Appearance
  dialog, "Grid"), "Small windows" (the sidebar's steps), `+` menu groups and a `+` never disabled (with the `menu/full-*` scenes,
  moved from phase 2, user 2026-12-21); KF "One sidebar on every screen" (the order); Add to Favorites joins the Node
  menu here (hidden until then, shared rule 4).
- **Nine tasks, in this order:** the Favorites in the store (no look); the rail (order,
  sizes, names, the current place); its one Tab stop and the end of the delete target (no look); the marks
  on it (badge, Calendar, account) with the way to backup; the `+` menu; the Favorites shown (drawer, the
  row in a card's menu); the chooser and a Favorite's own menu; dragging and the keyboard's order; the theme
  window. (Seven at first; two were too large for one session: flow review, 2026-12-27.)
- **For a night without the user:** the first task has no look and leans on no other; the third has none either
  and needs only the one before it.
- **First built here:** the count badge, the drawer, the chooser around the launcher's parent
  list, the theme window with its preview.
- **Scenes:** all 53: 45 of `sidebar/*`, `menu/full-point` and `menu/full-keys`, 6 of `theme/*`.
  Three are not compared: `cal-2`, a colour that is not used; `theme/picked` and
  `theme/hidden`, which need a second theme (checked by tests). `drag-node-full` and
  `add-open` draw rules that later decisions replaced; the difference is kept.
- **Proposals** (PLANNING_STANDARD §5.4): all chosen, in `grid-final-board@e77e248`, branch
  `proposals/bundle-6`. Not drawn, and shown at the stage of the dragging task: a project
  dropped between two Favorites, by the line that reordering has (user, 2026-12-27).
- **DB:** none for these screens. Favorites storage exists (Phase 56); `set_favorite` gets its first
  caller here, and what was left of its locks is Phase 71's (§3.6a). There is no Calendar
  Node (R5 changed, user 2026-12-26).
- **Interim:** the 아이디어 badge counts every idea until the 아이디어 phase
  adds the Done state; the Calendar dot has two levels (the decision beats
  the drawn `cal-1/2/3`); 도움말 is hidden until phase 12; backup opens from a row in today's
  account window until phase 11 draws the new one.
- **Kept for later phases:** the page's own name (Ideas, Archive, Trash, Calendar in the tab
  title and on the page) stays as it is until its phase, beside a sidebar in the device's language.

### 3.6a Phase 71 (db): a step's date and its place in one save

- **Decisions:** DECISION "Visual stage bundle 6" (user, 2026-12-27) and "After the look at the
  task window" (a dated step takes its place by time).
- **Two tasks that do not lean on each other:**
  1. `update_chunk()` takes the step's new place as one more argument, and the store an option for it,
     without a caller until the Calendar phase, which places a step dated by a drop and moves
     the task window to the same option (§3.7).
  2. What is left of the lock items (user, 2026-12-27), a migration of its own: `internal.lock_bit_and_node()`,
     which every step's save goes through, a move by `update_node()` and `promote_bit_to_node()` let their
     first locks go before they try again, as the other functions do since Phases 63 to 69. It closes Phase
     56 mi-1 and Phase 63 mi-1. No signature changes.
- **Why now:** the Calendar phase needs the first before it starts, and nothing else is in the
  DB lane. The second waited for the first caller of `set_favorite`, which is Phase 70, and for
  the next phase that touches a step's save, which is this one.
- **Waits for** Phase 68's close (it rebuilt the step's saves in the client) and runs beside
  Phase 70. No scene and no screen change; both tasks can run in one night.
- **Not in it:** the Bit span, whose rule is still open (§4).

### 3.7 Calendar screen (bundle 7: Phases 75 and 76, app)

- **Decisions:** DECISION "Visual stage bundle 7" (user, 2026-12-27 to 2027-01-01); DTC "Calendar Pool" (v3), "Calendar card menu and creating
  from Calendar", "Calendar weekly view", weeks from Sunday; KF "Calendar design two" and the narrow rule (마). The quarterly view waits for after the link.
- **Two phases** (user, 2027-01-01), since 25 scenes and every part of the page are too much for one:
  - **Phase 75, the rules, without a new look:** first the month in which a date can change (Phase 67 mi-3; user, 2026-12-26); what the left list and the days hold and their order; what a drop does, with its
    questions and the pulling window ("From bundle 5"); a step's date with its place in one call, here and in the task window ("From Phase 68", "From bundle 6"), with every condition of Phase 71 mi-1 as a test; clearing a date with Undo. The create window takes a day since Phase 65, so what opens it with one is a look and belongs to 76.
  - **Phase 76, the screens:** the cards, the week, the month, the left list with its search and its steps, dragging, the keys, the narrow window, the balloon of a chip.
- **Waits for:** 75 for Phase 70, closed and merged, with which the plan is matched first; 76 for 75. Phase 73 is open beside 75 and comes before 76 (user, 2027-01-01); what they share stands in the execution plan.
- **The balloon of a chip** (user, 2026-12-27 and 2026-12-29; drawn in `grid-final-board@27d8668`, `#/options/b7-chip/…`) is built here or in Phase 73, whichever comes first, as one part: the Calendar's cards, lists and search; the launcher's search, where a
  chip takes the place of the path at the right end of a task's and a step's row; the task window's chip, whose balloon then says the whole path in place of the cut name. A chip is for a task only.
- **The row card** is built here; the Ideas page's map (§3.10) and the rows of Trash (§3.9) take it in their phases, or bring it if Trash should come first. (§3.5 calls the map's card the Grid card's part; DECISION R15 makes it the Calendar's, so
  the 아이디어 phase changes it over.)
- **Scenes:** all 30, of which 25 are compared: `create`, `create-typing`, `create-in`, `create-out` and `create-scroll` were built by Phases 65 and 68. The steps, the chip, the group 마감지남 and the arrow follow the proposals
  (`grid-final-board@65e8013`, branch `proposals/bundle-7`).
- **DB:** none left; Phase 71 (§3.6a) did it. No Calendar Node (R5 changed, user 2026-12-26): the address stays `/calendar/weekly`.

### 3.8 Archive screen (bundle 8: Phase 73, app)

- **Decisions:** DECISION "Visual stage bundle 8" (user, 2026-12-28 to 2026-12-31); DTC "Archive, R18",
  "Archive by theme"; KF ⑥-다 B-1 and B-2; Nodes-only archive, the read-only reading view, the Archive menu, the
  suggestion to archive.
- **Waits for** Phases 70 and 72, closed and merged, and is matched with 70 first: the address of an archived
  project (70's `+` menu treats it as one that cannot be opened), the one owner of 아카이브로 이동 on a card and on a
  Favorite, the sidebar's width. Git does not show the first as a conflict.
- **Without a look, first:** what a cover, its contents, its counts, a search and the place of an item are; the toast with two
  buttons and a bold path, and the archive with its toast and Undo, the same from the card's menu, a Favorite's and later the path's
  (§3.11); the suggestion; where the address of an archived project leads; the Ideas page without its [Archive].
- **Then the screen:** covers; list and search; the reading view as a grid; as a tree.
- **The chip and its balloon** (user, 2026-12-29) are built here if this phase comes before the Calendar's, and used here if not. The
  part itself (`project-chip.tsx`) exists since Task 322; what is missing is the balloon with the whole path and the look without
  a colour.
- **Scenes:** all 20, of which 18 are compared: `read-path-long` and `read-path-tip` draw a task archived on its own and the
  shortened path, which both went.
- **The guide** (§3.13): its start window has the line that now stands under the title (안내-133, 아카이브-1); settle there that the
  two do not stand one over the other (user, 2026-12-29).

### 3.9 Trash screen (bundle 8: Phase 74, app)

- **Decisions:** DECISION "Visual stage bundle 8" and "Trash" (T-1 to T-3); DTC "Trash, bundle 9".
- **Before it:** the Archive screen (user, 2026-12-14), since `trash/restored-archive` and the restore-to-Archive toasts follow the
  Archive rules (05 §5.3 item 7), and it uses the toast, the place of an item, the mark of a found word and the chip built there.
- **Without a look, first:** the list, the tree, the counts and the search; the outcomes of a restore, a delete and Empty Trash with their
  toasts. Then the two columns, the tree, the search, restoring, deleting, the keys.
- **위치 of a task as a chip with its tooltip** (user, 2026-12-27; `#/options/b7-chip/trash/tip`, `grid-final-board@27d8668`): one task,
  the last. Phase 73 has the part by then, so this phase does not wait for the Calendar.
- **From Phase 68** (MI-5; user, 2026-12-27): when the answer of Empty Trash, a delete or a restore is lost, here and in
  the Archive, the screen follows the store's verdict (Phase 72) and never says that nothing happened when that is not known.
- **Scenes:** all 53, of which 52 are compared: `restored-moved` draws a sentence that went.
- **The questions of the whole app** (user, 2027-01-01; DECISION "Visual stage bundle 9"): two tasks added here build their one frame and move the ones that the app has. The Ideas
  page (§3.10) and the account screens (§3.11) use it.

### 3.9a Phase 69 (db): what Trash and the Archive keep

- **Decisions:** DECISION "Trash and Archive, a DB phase of its own" (user, 2026-12-26) and
  T-3; DTC "Archive, R18" (Restore) and "Trash, bundle 9". SCHEMA Hooks 4 to 7, 10, 11 and
  Favorites hold the rules.
- **Two tasks:**
  1. Sending and deleting: a project archived on its own stays in the Archive when the one
     above it is trashed or deleted for good, in one migration; Trash and Archive clear
     the Favorites; an archive of what is in Trash is refused; what had gone along is put back
     once, counted first.
  2. Coming back: a project archived on its own to Home, alone, when the project above is in
     Trash or in the Archive; from the Archive, the left half's first free cell; from Trash,
     no siblings; no cell for what goes to the Archive. The Undo of a project's move to Trash
     is a function of its own, with two sentences for its toast (user, 2026-12-27).
- **Waits for** Phase 67's close (the one local database, not the code) and runs beside Phase
  68. No scene and no screen change; phases 8 and 9 draw what it makes possible.
- **Not in it:** Bit-only archive (N13; §3.9b).

### 3.9b Phase 72 (db): undoing a restore, and nothing archived on its own

- **Decisions:** DECISION "Visual stage bundle 8" (user, 2026-12-29 and 2026-12-31); Phase 71 mi-2 (user, 2026-12-28).
- **Six tasks (335–340), what the Archive waits for first:**
  1. The Undo of a restore, from Trash and from the Archive, with the original dates.
  2. The Undo of an archive, also when the project above was archived meanwhile.
  3. Tasks and ideas archived on their own go, once by the migration and from every backup that is restored.
  4. The store's verdict after a lost answer for a restore from the Archive, a permanent delete and Empty Trash.
  5. The board's covers and Trash rows as local test data, since the app's functions cannot make old dates and an app-lane phase does not edit
     `supabase/`.
  6. The locks of the three placement functions. No other task leans on it, so it could be left out (user, 2026-12-31); it was done.
- **Closed** on 2027-01-01. It waited for Phase 71 and ran beside Phase 70. No scene and no screen change but that such tasks
  and ideas are gone from today's Archive. All six can run at night, one after the other.
- **Not in it:** `archive_bit()`, `unarchive_bit()` and the Scratch Archive command, which go with the contract of §4; a cleared deadline
  put back (§7, 7).

### 3.10 아이디어 screen (bundle 9: Phases 78 and 79, app)

- **Decisions:** DECISION "Visual stage bundle 9" (user, 2027-01-01); DTC "Inbox/Triage status display" (B), "Inbox, bundle 7", "Inbox changes to main",
  "Inbox without Archive", "Staging type change"; KF real-width rules.
- **Two phases** (user, 2027-01-01), cut between the upper and the lower half:
  - **Phase 78, writing and splitting** (37 scenes: `rest`, `row-actions`, `row-locked`, `sort-old`, `collapsed`, `arrival`, `empty-*` 3, `search*` 3, `title-edit`, `title-empty`,
    `row-edit`, `row-empty`, `row-delete`, `departure`, `trash-confirm`, `trash-confirm-rows`, `trash-toast`, `staging-new`, `stage-*` 3, `retype-*` 4, `unstage-*` 2,
    `add-*` 5, `removed-elsewhere`): the list, the head, the rows, the candidates, moving to Trash with Undo.
  - **Phase 79, placing and finishing** (28: `ex-*` 7, `trash-why`, `node-targets`, `bit-targets`, `place-*` 4, `confirm-full`, `undo-why`, `direct-*` 5, `title-shorten`,
    `title-over`, `complete-choice`, `done-*` 3, `reopened`): the map, its search, placing, the finished ideas, the narrow window, moving by key last.
- **Without a look, first:** what became of a request without an answer is judged from the account read again, for the whole page at once, since both halves share one lock; then the
  copy, the old themes' CSS, the scene map with its data, the drag and focus defects.
- **Waits for:** 78 for Phases 73 and 74, closed and merged, and is matched with both first; its trash task for Phase 77 too. 79 for 77 and 78.
- **The map's search** shows a task's project as a chip with its balloon in place of the path (user, 2026-12-27; `#/options/b7-chip/ideas/tip`, `grid-final-board@27d8668`), by the part
  of Phase 73 or 76; a project's row keeps its path as text. **The map's cards** take the row card of Phase 76 when it is there.
- **The page's own icon:** a light bulb in place of its trays, as on the rail (user, 2026-12-31; Phase 70 mi-7; Phase 78).
- **Canonical rules that change:** CLAUDE.md Rules 6, 7 and 9; SPEC F08, F11 and Decisions 11 and 12.
- **Proposals:** `grid-final-board@a63d4b3`, branch `proposals/bundle-9`, `b9-done`, `b9-edit`, `b9-keys`, `b9-changed`, `b9-set`.

### 3.10a Phase 77 (db): an idea kept as done, and candidates that stay

- **Decisions:** DECISION "Visual stage bundle 9" (user, 2027-01-01). Closes N8.
- **Two tasks:** (1) Keep as done and Reopen, each checked against the version, and nothing else changes a finished idea; (2) an idea in Trash keeps its candidates, so that the restore that
  exists brings them back, for 되돌리기 too. No function of its own for that Undo.
- **Closed** on 2027-01-02. It waited for Phase 72 alone (user) and ran beside Phase 75, after which it is deployed (user, 2027-01-02). No scene and no screen change.
- **Not in it** (user): what §3.10b holds.

### 3.10b The DB phase after Phase 73 (Phase 80, §3.11a)

The first DB-lane phase that is **opened after Phase 73 is deployed**, whatever else it does: Phase 80, which waits for that deploy (2027-01-01). Phase 77 is not it, also when it should be deployed later than 73 (user, 2027-01-01). It takes:
1. the cleaning of SCHEMA Hook 10, "No Bit archived on its own", once more for every account; its close counts first and asks by the same rules as Phase 72 (user, 2027-01-01);
2. the contract of `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and `classify_archive_scratch_recovery()`, whose last callers go with Phase 73.

When it is opened after Phase 79 is deployed it takes the `reconcile_*` functions of §4 too; otherwise a later DB phase does.

### 3.11 State screens, account, narrow window and breadcrumb

- **Decisions:** DECISION P7, P8; DTC "Account, state screens and first visit,
  bundle 10" (account dialog with backup inside, one state-screen frame,
  error and not-found screens, the narrow-window picture and Share link); KF
  account copy, restore list, guest privacy info, guest items move into the
  account on the first sign-up (12-04, A'), the duplicate pre-restore save
  skipped (12-04); the path's current project with its icon, `▾` and menu
  (DECISION "The path's deadline and menu", user, 2026-12-26).
- **`Esc` and a step's own button go back one step at a time** (user, 2027-01-01; built for today's windows after Phase 70).
- **A failed deletion is always told** (Phase 70 mi-8; user, 2026-12-31): the request outlives the window, and a toast says its failure when the window has gone.
- **DB:** Phase 80 (§3.11a). The pre-restore skip is Phase 62's.
- **Settled** (user, 2027-01-01): DECISION "Visual stage bundle 10".
- **Two phases**, cut at "does it touch the sign-in or the account's data":
  - **Phase 81, the frame and the notices** (35 scenes: `states/*` but for `grace*` and `restoring*`, 19; `narrow/*`, 12; `grid/home-w2560`, `project-w2560`, `project-crumb`, `project-crumb-drag`).
  - **Phase 82, the account** (44: `account/*`, 36; `states/grace`, `grace-zero`, `grace-busy`, `grace-fail`, `restoring`, `restoring-other`, `restoring-lost`, `restoring-lost-fail`): the window, its steps, the language, the guest's window in a
    task of its own, signing in from a guest last.
- **Not compared:** `account/dot-red`, `dot-yellow`, `states/toast-limit`.
- **Waits for:** 81 for Phase 73; 82 for 74, 80 and 81. Each is matched with the code first.
- **Put off:** the way of a first sign-up (§3.15). When its direction is there before the guest's window is built, that task changes; otherwise the window is built as the board draws it.

### 3.11a Phase 80 (db): the demo items at a first sign-up, and what a backup holds

- **Decisions:** DECISION "Visual stage bundle 10". Closes N15.
- **What it does:** the marks of the demo items, their clearing at the first entry as an account, and the number of a guest's items; the backup function's mode `contents`; the alert about a first backup counted from the day a guest became an account, and Phase 62 mi-2 and mi-3; what §3.10b holds. The daily cleanup also takes sign-ins that never became an account (user, 2027-01-01; Task 427).
- **Waits for** the deploy of Phase 73, and for 72 and 77 by order (one DB phase at a time). No scene and no screen change. The identity link was measured before it (2027-01-01).

### 3.12 First-visit guide and help

- **Decisions:** DTC bundle 10 first visit (guide v17), the demo reveal, the
  Guide button, the shortcuts sheet; DECISION "System Nodes in the first-run
  guide", "Gaps closed" (keyboard-first flow), P5-1 (단축키 보기 and the guide
  as launcher actions, `?`), which the launcher shows from here
  (`launcher/command`, moved from phase 3, user 2026-12-24).
- **DB:** the guide's demo Nodes exist in the seed (verify); the "seen" state
  (§7 N2).

### 3.13 Feature guides

- **Decisions:** the four feature guides stay before the link (DECISION
  "Before the first visual phase", user, 2026-12-12); the first-entry invites
  (DTC bundle 10).
- **DB:** the demo Archive cover (§7 N14) for accounts that get no seed; a guest has it
  from Phase 66.

### 3.14 Skins: Ink, retro-mac, neumorphism, claymorphism

- One phase each (DECISION "Frame"; Ink first, addition 4). Each fills its
  token column from the 04 measurements and its own questions (§7), pairs
  every live row and its own rows, and returns its theme to the list at its
  close.
- At the start of the first skin phase (Ink), whatever is left of the hidden
  themes' CSS and theme-only tests is removed, so every skin starts on the
  new parts' fixed slots (user, 2026-12-14, (B)).
- retro-mac: before its plan, the Rule 8 presentation settings for its menu
  bar and windows and the read-only "one component tree" check (DTC "For the
  control tower", retro-mac stage 2).

### 3.15 R22 and the link

R22 (sign-in branding) comes last (DECISION "Publish line"). Before the link:
the free-plan pause (Phase 48 mi-6) and the growth of never-cleaned Archive
data and backups are checked with the user, and the menus are tried on real touch
and pen devices (Phase 60 mi-41; user, 2026-12-23), as are quick add and the
launcher, with a real Hangul keyboard, a screen reader, Firefox and Safari
(Phase 61 mi-12, mi-13). The theme window's previews are pictures of the app, so
they are taken again then, in both languages, for every theme (Phase 70).
Which repository and documents stay public is discussed with the user then
(topic `2026-12-19-repository-visibility`; user, 2026-12-31).
The way of someone who signs up for the first time is discussed with the user then
too: today there is no sign-up screen, and a first sign-in makes the account at
once. Whether it is made smoother, as other SaaS products do, is open (user, 2027-01-01; beside
N15 and N16 of §7).
The user looks at real SaaS products and gathers references first, and brings a rough direction to
that discussion (user, 2027-01-01; DECISION "Visual stage bundle 10"). It may come before the guest's window is built.
Whether Grid is released for real users, with a page that explains it before the app, and when, is discussed there too (topic
`2027-01-01-public-release`; user, 2027-01-01).
A task's window that is opened by 열기 on a toast and closed again is tried by
key, since the focus was once left on nothing (Phase 70 mi-10; user, 2027-01-01).

## 4. DB work windows

"Earliest" follows the expand rule (today's screens must not need to know);
"latest" is the phase that needs it.

| DB work | Earliest | Latest | Decision still needed | Phase 58 candidate |
|---|---|---|---|---|
| One-step staging type change command (new, revision-checked, own operation id) | now: no caller | before 아이디어 (10) | none (DTC "Staging type change") | **chosen** (user, 2026-12-14) |
| ~~Restore beside an archived parent (`parent_inactive` today)~~ | — | — | none: today's functions restore it into the parent already (corrected 2026-12-26); **Phase 69** adds the test for a project | not chosen |
| A restore from Trash without the siblings (T-3; in no list until 2026-12-26) | now: today's Trash screen restores only top items | **Phase 69**, before Trash (9) | none | no |
| From the Archive: the left half's first free cell; Home, alone, when the parent is in Trash or in the Archive | now | **Phase 69**, before Archive (8) | none (user, 2026-11-14 and 2026-12-26) | no |
| Trash and Archive clear `favorite_order` | now: no screen adds a Favorite yet | **Phase 69**, before Sidebar (6) | none (user, 2026-12-26) | no |
| A step's date and its place in one save (`update_chunk()`) | now: today's calls behave as before | **Phase 71** (bundle 6), before Calendar (7) | none (user, 2026-12-27) | no |
| The last lock passes out of order (`internal.lock_bit_and_node()`, a move by `update_node()`, `promote_bit_to_node()`) | now: no signature changes | **Phase 71** (bundle 6), beside Phase 70, the first caller of `set_favorite` | none (user, 2026-12-27) | no |
| Skip a pre-restore save that equals a kept backup (Edge Function) | now: server only | **Phase 62** (bundle 3) | none (KF 12-04) | not chosen |
| Keep as done / Reopen write path | now: no screen asks | **Phase 77** (bundle 9), before Phase 79 | none (N8 closed, 2027-01-01) | record only |
| An idea in Trash keeps its candidates (`trash_scratch()`, `undo_restore()`) | after Phase 72: today's screens read the candidates of open ideas alone | **Phase 77** (bundle 9), before the trash task of Phase 78 | none (user, 2027-01-01) | no |
| The parent's deadline extended by a create or a project's edit (`create_bit()`, `create_node()`, `update_node()`) | now: today's calls behave as before | **Phase 63** (bundle 4), before Create and edit dialog (4) | none (user, 2026-12-24) | no |
| Built-in Nodes off the Grid (`hiddenFromGrid` always true; `ensure_account()` stops placing them) | after phase 2 removes Move to Grid / Show on Grid (the cards stay on the Grid until then, menu Open only; user 2026-12-21); planned with bundle 3, with the pre-restore skip | **Phase 62** (bundle 3), before Card family (5) | none: a built-in Node's `x` and `y` mean nothing, a new one gets 0, 0 | no |
| ~~Calendar Node (R5)~~ | — | — | none: the Calendar is no stored project (user, 2026-12-26) | no |
| The deadlines inside a project or a task pulled in the same save (`update_node()`, `update_bit()`) | now: today's calls behave as before | **Phase 66** (bundle 5), before the task window (Phase 68) | none (user, 2026-12-25) | no |
| A promoted project's default icon (`promote_bit_to_node()`) | now: the screens know `Cells` since Phase 64 | **Phase 66** (bundle 5) | none (user, 2026-12-25) | no |
| Bit span (R10) | after Phase 67: not in Phase 71, whose tasks need no open rule; a candidate for the DB phase after it | — (quick add's interim rule until then; from Phase 67 a card covers up to 3 empty cells) | the span rule, and the right edge again (footprint DECISION) | no |
| The Undo of a restore and of an archive (new functions; the restores also answer what they changed) | now: no screen asks | **Phase 72** (bundle 8), before Archive (8) | none (user, 2026-12-29 and 2026-12-31) | no |
| What was archived on its own (tasks, ideas) deleted, and left out of a restored backup | now: today's Archive screen only loses rows | **Phase 72** (bundle 8), before Archive (8) | none (user, 2026-12-29; N13), but for what stops the close and asks (SCHEMA Hook 10; user, 2027-01-01) | no |
| The same cleaning once more, for ideas archived between Phase 72's close and Phase 73's deploy | after Phase 73 is deployed | **Phase 80** (bundle 10), not Phase 77 (§3.10b) | none (user, 2027-01-01), but for what stops its close and asks, as in Phase 72 (SCHEMA Hook 10; user, 2027-01-01) | no |
| The locks of the three placement functions (Phase 71 mi-2) | now: no signature changes | **Phase 72** (bundle 8), its last task | none (user, 2026-12-28) | no |
| Retire Bit-only archive: `archive_bit()`, `unarchive_bit()` (contract) | after Phase 73: no caller is left (until then today's Archive screen) | with the next row (§3.10b) | none (N13 closed, user 2026-12-29) | no |
| Retire Scratch Archive, Archive eligibility, recovery classify (contract) | after Phase 73, which removes the last caller | the DB phase of §3.10b, before the link | none | no |
| Retire `reconcile_*` (contract) | after Phase 79 is deployed | before the link | none (N12 closed, 2027-01-01) | no |
| Guest items into the account on the first sign-up: the demo items' marks, their clearing, the number of a guest's items | now: no guest can become an account yet | **Phase 80** (bundle 10), before Phase 82 | none (N15 closed, user, 2027-01-01) | no |
| What a backup holds (Edge Function, mode `contents`) | now: no caller | **Phase 80** (bundle 10), before Phase 82 | none (user, 2027-01-01) | no |
| Demo Archive cover | now, with the seed | **Phase 66** (bundle 5) for guests; before guides (12–13) for the other accounts | none for guests (user, 2026-12-02 and 2026-12-25) | no |
| An archived project inside a trashed one (`soft_delete_node()` and the permanent deletes) | now | **Phase 69** | none: it stays (user, 2026-12-26) | no |
| Guide "seen" state, Archive suggestion "shown once" | — | 12, 8 | N2 and the toast's storage | no |
| Supabase CLI v4 | revisit condition (`Issues_Deferred.md`) | — | — | no |

## 5. Scene assignment (486 rows)

Every row of `src/final/table.ts` @ `d32fc5f` (05 §4 lists them one by one).
Rows are assigned by screen; a screen split across phases lists its exceptions.

| Screen (rows) | Phase |
|---|---|
| `menu/*` (34) | 6: `full-point`, `full-keys` (2; the `+` menu, user 2026-12-21) · 2: the other 32 |
| `grid/*` (44) | 2: `home-cell-focus`, `home-node-focus`, `project-bit-focus`, `project-cell-focus`, `project-node-focus` (5) · 3: `*-cell-hover`, `project-deep-tip`, `*-qa-*` (24) · 11: `home-w2560`, `project-w2560`, `project-crumb`, `project-crumb-drag` (4) · 5: the other 11 |
| `task/*` (11) | 2: `menu`, `promote-long`, `promote-deep` (3) · 5: the other 8 |
| `toast/*` (6) | 2: `trash-one`, `trash-many`, `undoing` · 3: `created`, `created-in` · 9: `restored` |
| `launcher/*` (14) | 12: `command` (1; user 2026-12-24) · 3: the other 13 |
| `create/*` (17) | 4 |
| `sidebar/*` (48) | 12: `guide`, `guide-focus`, `guide-hover` (3) · 6: the other 45 |
| `theme/*` (8) | after the link: `dark`, `system` (2) · 6: the other 6 |
| `calendar/*` (30) | 7 |
| `archive/*` (21) | 13: `after` (1) · 8: the other 20 |
| `trash/*` (53) | board only: `due-a` (1) · 9: the other 52 |
| `ideas/*` (68) | 13: `invite`, `invite-focus`, `invite-hover` (3) · 10: the other 65 |
| `account/*` (36), `states/*` (27), `narrow/*` (12) | 11 |
| `guide/*` (57) | 12: `welcome/*` (31), `shortcuts` (1) · 13: `ideas/*`, `calendar/*`, `archive/*`, `launcher/*` (25) |

Per phase: 2 = 43, 3 = 39, 4 = 17, 5 = 19, 6 = 53, 7 = 30, 8 = 20, 9 = 53,
10 = 65 (78: 37, 79: 28; §3.10 lists them), 11 = 79 (81: 35, 82: 44; §3.11 lists them), 12 = 36, 13 = 29; after the link 2; board only 1; total 486.

Rows only the skin boards have: retro-mac's menu bar (`grid/menu-grid`,
`menu-file`, `menu-file-deep`, `menu-go`, `menu-special`) → 15; the narrow
widths of 아이디어 (`rest-1024`, `rest-w1024`, `title-over-1024`, clay
`rest-w1280`, `place-confirm-w1024`) → 10, and of Calendar (`week-1512`,
`week-1280`, `week-1280-drawer`, `week-1024`, clay `month-w1024`) → 7, each
also checked in Default at those widths; kit and option pages (`kit/*`,
`options/*`, `opt/*`) → board only, read as the input of their skin's values.

## 6. Deferred items

Every active row of `Issues_Deferred.md` on 2026-12-14:

| Row | Phase |
|---|---|
| Phase 55 mi-1 (lint disables; the three create and edit dialogs), mi-2, mi-3; Phase 3 Issue 5 (icon picker keys); ISSUE-16-02 (idea window focus trap) | 4 |
| Phase 55 mi-4, mi-6, mi-7; Phase 48 mi-5 (Bit width, with the Bit span); ISSUE-20-02 | 5 |
| ISSUE-19-01 (`…` too subtle; R9 settles it) | 2 |
| Phase 56 mi-1 (Favorites locks) and the Favorites-in-Trash/Archive question | 6 |
| Phase 14 popup `focus-visible`; ISSUE-21-03 (week header) | 7 |
| Phase 51 mi-6 (gone with status display B); P29-01; ISSUE-18-08, ISSUE-18-09, ISSUE-18-16 | 10 |
| Phase 56 mi-2 (restore list; Default redraw here, retro-mac rechecked in 15); Phase 48 mi-1 (account Close; neumorphism buttons in 16); Phase 51 mi-4 (look at `tryFocus` when the unavailable screen is redrawn) | 11 |
| Phase 48 mi-4 (SPEC ghost hints) | 12 (the first-visit guide phase rewrites the onboarding hints; the row itself names the footprint follow-up) |
| Phase 34 MI-6, Phase 45 MI-24, Phase 48 mi-2 | 15 |
| Phase 50 mi-7 | 16 |
| Phase 14 `toSorted()` note | after the link (DECISION "Publish line") |
| Phase 48 mi-6 (free-plan pause) | risk check before the link |
| ISSUE-18-22, Phase 48 mi-3, Phase 50 mi-10, Phase 53 mi-4, Phase 56 Task 273 | no phase (their own conditions) |

Added 2026-12-24 (bundle 3), the rows of Phases 57 and 60. ISSUE-19-01 and
Phase 51 mi-1 closed in Phase 60.

| Row | Phase |
|---|---|
| Phase 60 mi-14 (all but the idea window), mi-17, mi-29 (the `+`) | 3 (Phase 61) |
| Phase 60 mi-14 (the idea window), mi-26, mi-34 (create and edit dialogs), mi-35 | 4 |
| Phase 57 mi-4 (cards, task window), mi-7, mi-9; Phase 60 mi-6, mi-18, mi-24, mi-33, mi-37, mi-38, mi-39 | 5 |
| Phase 60 mi-40 | 6 |
| Phase 57 mi-4 (Calendar); Phase 60 mi-9, mi-16 | 7 |
| Phase 57 mi-2 | the first of 8, 9 and 10, each for its own screen |
| Phase 60 mi-29 (Show children), mi-32 | 9 |
| Phase 57 mi-4 (아이디어), mi-8 (a); Phase 60 mi-29 (the Inbox's delete questions) | 10 |
| Phase 60 mi-34 (account and backup dialogs) | 11 |
| Phase 57 mi-1 (the map rule) | every phase that moves a string |
| Phase 60 mi-41 | risk check before the link (§3.15) |
| Phase 60 mi-1, mi-2, mi-3 | none: kept as they are (user, 2026-12-22) |

Added 2026-12-24 (the Phase 61 close). Closed there: Phase 48 mi-4, Phase 60
mi-17 and mi-37.

| Row | Phase |
|---|---|
| Phase 61 mi-5, mi-6 (create dialogs, idea window), mi-8, mi-14 (a lint rule) | 4 |
| Phase 61 mi-11; Phase 62 mi-1 | 5 |
| Phase 61 mi-6 (Ideas page), mi-9 | 10 |
| Phase 61 mi-10 | 12 |
| Phase 61 mi-12, mi-13 | risk check before the link (§3.15) |
| Phase 62 mi-2, mi-3 | the next DB phase that changes the backup function or these suites |

Added 2026-12-24 (the Phase 64 close). Closed there: ISSUE-16-02, Phase 60 mi-14
and mi-26, Phase 61 mi-14, and the idea window's part of Phase 61 mi-5 and mi-6.

| Row | Phase |
|---|---|
| Phase 64 mi-5 | 4 (Phase 65) |
| Phase 64 mi-3 (cards), mi-7, mi-8 | 5 |
| Phase 64 mi-3 (Calendar), mi-4 | 7 |
| Phase 64 mi-6 | 10 |
| Phase 63 mi-1 | the next DB phase that changes these functions |

Added 2026-12-25 (the Phase 65 close). Closed there, and with them all that phase 4
had: Phase 3 Issue 5, Phase 55 mi-2 and mi-3, Phase 60 mi-35, Phase 61 mi-5 and mi-8,
Phase 64 mi-5, and the create and edit windows' part of Phase 55 mi-1, Phase 60 mi-34
and Phase 61 mi-6.

| Row | Phase |
|---|---|
| Phase 65 mi-1 (task window), mi-5 to mi-11, mi-14 | 5 |
| Phase 65 mi-1 (breadcrumb) | 11 |
| Phase 65 mi-4 (a date in another year) | the next change of the date formatter |

Bundle 5 (2026-12-25): the rows of phase 5, by the phase that takes each. Phase 65 mi-6
and Phase 61 mi-11 close as they are (user, 2026-12-25).

| Row | Phase |
|---|---|
| Phase 62 mi-1; Phase 63 mi-1 for `update_bit()` (`internal.lock_tree()` and `internal.lock_purge()` wait on, with Phase 56 mi-1) | 66 |
| Phase 55 mi-4 and mi-7; Phase 57 mi-7; Phase 60 mi-6 and mi-18; Phase 57 mi-4 (cards) and mi-9 (the two move questions); Phase 60 mi-24 (the move questions); Phase 64 mi-3 (cards); Phase 65 mi-5 to mi-7, mi-9 to mi-11 and mi-14; Phase 61 mi-11; ISSUE-20-02 | 67 |
| Phase 48 mi-5, Phase 55 mi-6, Phase 60 mi-38, Phase 65 mi-8 | 67 for the width; the covered cells with the Bit span |
| Phase 57 mi-4 (the window's title) and mi-9 (its deadline question); Phase 60 mi-24 (deadline questions), mi-33 and mi-39; Phase 64 mi-7 and mi-8; Phase 65 mi-1 (the breadcrumb's part too) and mi-4 | 68 |
| Phase 64 mi-4 (a deadline that no day shows) | 67 for a project of Home; the built-in Nodes in the pool stay with 7 |
| The comparison maps' days (Phase 65 ledger, Task 304; in no list until now) | 67, its first task |

Added 2026-12-26 (the Phase 66 close). Closed there: Phase 62 mi-1, and Phase 63 mi-1 for
`update_bit()`; `internal.lock_bit_and_node()` waits on with the two functions above.

| Row | Phase |
|---|---|
| Phase 66 mi-3 | 5 (Phase 68, Task 317) |
| Phase 66 mi-4 | 8 |

Added 2026-12-26 (the Phase 67 close). Closed there: ISSUE-20-02, Phase 55 mi-4 and mi-7,
Phase 57 mi-7, Phase 60 mi-6, mi-9 and mi-18, Phase 61 mi-11, Phase 65 mi-5 to mi-7, mi-9 to
mi-11 and mi-14, and the cards' or the move questions' part of Phase 57 mi-4 and mi-9, Phase
60 mi-24 and Phase 64 mi-3 and mi-4.

| Row | Phase |
|---|---|
| Phase 67 mi-21; the gap after a cut name (Task 313) | 5 (Phase 68, Tasks 318 and 316) |
| Phase 67 mi-18, mi-20 | 5 (Phase 68, the task window), 7 (the Calendar, mi-20 alone) and 10 (the Ideas page) |
| Phase 67 mi-1 (tasks and steps), mi-3 (first there), mi-4, mi-5 | 7 |
| The Calendar's dot in forced colours, and its faint amber (Task 310) | 6 |
| Phase 67 mi-13 | the phase that next works on the toasts |

Added 2026-12-27 (the Phase 69 close). Closed there: Phase 63 mi-1 for `internal.lock_tree()`
and `internal.lock_purge()`; `internal.lock_bit_and_node()` waits on.

| Row | Phase |
|---|---|
| Phase 69 mi-1 (a), mi-3, mi-5, mi-6 | 8 |
| Phase 69 mi-1 (b), mi-2 | 9 |

Added 2026-12-28 (the Phase 68 close). Closed there: Phase 60 mi-33 and mi-39, Phase 64 mi-7 and
mi-8, Phase 65 mi-1 and mi-4, Phase 66 mi-3, Phase 67 mi-21 and the gap after a cut name, and the
task window's or the path's part of Phase 57 mi-4 and mi-9, Phase 60 mi-24 and Phase 67 mi-18 and mi-20.

| Row | Phase |
|---|---|
| Phase 68 MI-1 | 7 (the Calendar) and 10 (the Ideas page) |
| The place of a step dated by a drop on the Calendar (Phase 68 mi-2) | 7 |
| Phase 68 MI-5 | 8 and 9 |
| Phase 68 mi-11 | none: when it is met in real use (user, 2026-12-28) |

Bundle 6 (2026-12-27): the rows of phase 6, by the phase that takes each.

| Row | Phase |
|---|---|
| Phase 60 mi-40; Phase 67 mi-13 (a toast's clock by touch); the Calendar's dot in forced colours and its faint amber (Phase 67, Task 310); Phase 57 mi-1 for the sidebar's names in the comparison map | 70 |
| Phase 56 mi-1 and what is left of Phase 63 mi-1 | 71 |
| Phase 68 Task 315 mi-2 (a step dated on the Calendar) | the save in 71, the rule in 7 |

Added 2026-12-29 (the Phase 71 close). Closed there: Phase 56 mi-1 and what was left of Phase 63 mi-1.

| Row | Phase |
|---|---|
| Phase 71 mi-1 (what the first caller of a step's place must keep) | 7 |
| Phase 71 mi-2 (the three placement functions and a restore) | the next DB phase, whatever it changes |

Bundle 8 (2026-12-31): the rows of phases 8 and 9, by the phase that takes each.

| Row | Phase |
|---|---|
| Phase 71 mi-2 | 72 |
| Phase 68 MI-5 | the verdict in 72, the screens in 73 and 74 |
| Phase 69 mi-2 (Empty Trash in a second tab) | the list read again in 72, the screen in 74 |
| Phase 66 mi-4; Phase 69 mi-1 (a), mi-3, mi-5, mi-6; Phase 57 mi-2 for 아카이브; ISSUE-18-09 for the Archive button, which goes | 73 |
| Phase 69 mi-1 (b); Phase 60 mi-29 (Show children) and mi-32; Phase 57 mi-2 for 휴지통 | 74 |

Bundle 7 (2027-01-01): the rows of phase 7, by the phase that takes each. All 17 are taken, each by a task of the execution plan.

| Row | Phase |
|---|---|
| Phase 67 mi-1 (tasks and steps), mi-3 (first); Phase 57 mi-9 and Phase 60 mi-24 (the older question, which goes); Phase 64 mi-4 (built-in Nodes in the list); Phase 67 mi-20 for the late 취소; Phase 68 mi-2; Phase 71 mi-1 | 75 |
| Phase 75 mi-1 (the week scrolls by itself during a drag) and mi-3 (a clear that no toast tells); ISSUE-21-03; Phase 14 popup `focus-visible` (there since Phase 21: closed by a check) and its `toSorted()` note, which waited for after the link and is measured here; Phase 57 mi-4 (the Calendar); Phase 60 mi-16; Phase 64 mi-3 (the Calendar); Phase 67 mi-4, mi-5 and mi-20 for the spoken words; Phase 68 MI-1 (the Calendar) | 76 |
| In no list until now, from the Phase 67 ledger: today's mark after midnight; one drag id for an item in two lists; a light blue block once seen in the week (not proven) | 75 (the id), 76 |

Bundle 9 (2027-01-01): the rows of phase 10, by the phase that takes each.

| Row | Phase |
|---|---|
| Phase 51 mi-6 and Phase 55 mi-1 for `use-triage-operation-lock.ts` (both go with the held lock); Phase 57 mi-2 for 아이디어 and mi-8 (a); Phase 60 mi-29 (the two delete questions); Phase 61 mi-6 (Ideas page) and mi-9; Phase 64 mi-6; Phase 67 mi-18 and mi-20 (Ideas page); ISSUE-18-08, ISSUE-18-09 (the Remove target) and ISSUE-18-16, which is built and closed by a check; Phase 70 mi-7 | 78 |
| P29-01 (the map's cards); Phase 57 mi-4 (finished ideas); Phase 68 MI-1 (the Ideas page) | 79 |

Added 2027-01-01 (the Phase 70 close). Closed there: Phase 60 mi-40, Phase 67 mi-13, the Calendar's dot of
Phase 67 Task 310 and the sidebar's part of Phase 57 mi-1. Phase 70 mi-7 stands with the rows of bundle 9.

| Row | Phase |
|---|---|
| Phase 70 mi-8, mi-11, mi-12 | the account phase (§3.11) |
| Phase 70 mi-10 | risk check before the link (§3.15) |

Added 2027-01-01 (the Phase 72 close). Closed there: Phase 69 mi-2, Phase 71 mi-2 and Phase 72 mi-3.

| Row | Phase |
|---|---|
| Phase 72 mi-2, mi-5, mi-7 | 8 (Phase 73 Tasks 342, 343 and 346) |
| Phase 72 mi-4 | 9 (Phase 74 Task 351) |
| Phase 72 mi-1 | when one of the three suites next grows |

Added 2027-01-02 (the Phase 77 close).

| Row | Phase |
|---|---|
| Phase 77 mi-2 | 10 (Phase 78 Task 394) |

Bundle 10 (2027-01-01): the rows of phase 11, by the phase that takes each. Phase 65 mi-1 has nothing left: its breadcrumb part closed in Phase 68.

| Row | Phase |
|---|---|
| Phase 51 mi-4 | 81 (Task 412) |
| Phase 48 mi-1 (the close alone; the neumorphism buttons stay with 16); Phase 56 mi-2 (Default; retro-mac again in 15); Phase 60 mi-34; Phase 70 mi-8, mi-11, mi-12 | 82 (Tasks 419, 420 and 418) |
| Phase 62 mi-2 and mi-3, which waited for the next DB phase that changes the backup function or its suites | 80 (Task 428) |
| No row yet: what Phase 82 leaves out, if the user takes out Task 426, or 425 with 429 and 426 | a new row then, with the text of the task |

## 7. Open decisions, by the phase that settles them

| Phase | Open (06 §7 numbers where they exist) |
|---|---|
| 1 | decided (user, 2026-12-14): N4 the language is a device preference, Korean first; its switch lives in the account dialog (drawn in phase 11), with a development switch in the catalog until then; N5 `griddo` stays the id of "Grid", Ink is `ink`, the other three keep their ids; (A)–(F) of the canonical draft (DECISION "Visual stage bundle 1"). Open for Phase 57's token task: Default's scattered values (`DP-VIS-01`; token inventory "Conflicts" 9–15, 20) |
| 3 | decided (user, 2026-12-24): the Bit span interim rule (§3.3); N10, the default icon's stored value is `Cells` |
| 4 | decided (user, 2026-12-24): DECISION "Visual stage bundle 4"; Phase 55 mi-3 has nothing left to word. The 2×2 default glyph, a project's edit window, a full parent, the lines for a refusal, the questions before text is lost and the moved toast are chosen too, on rendered proposals (user, 2026-12-24; same entry). Set at their stage (user, 2026-12-25; Phase 65 ledger): the placeholders, the accessible names, the deadline question's words for a project, the line over the limit when saving, the reason when a project's Grid is full and the refusal of an edit whose new parent went away |
| 5 | decided (user, 2026-12-25): DECISION "Visual stage bundle 5"; N9 stays stored and leaves the screen. Set at their stage in Phase 68 (user, 2026-12-27): the words of the question about a step's date (할일창-70), the line for a step's date that passes the project's deadline too (할일창-69 and 71), the names of the new buttons for assistive technology (할일창-66 to 68). Set at their stage in Phase 67: the words of the two move questions, of the spoken steps and of a move below the deepest level. The guest limits grow to 110 projects and 320 tasks with the archived demo project (user, 2026-12-26) |
| 6 | decided (user, 2026-12-25 to 2026-12-27): DECISION "Visual stage bundle 6". A project just placed from the Ideas page and then made a Favorite loses the Undo of that placement (Phases 55–56 flow review, A4): kept, without a word. Open, set at their stage in Phase 70: the names of the badge, the Calendar's mark, the account's marks and the drawer for assistive technology, the spoken words of a Favorite's move, the line of the chooser when nothing is left to choose |
| 7 | decided (user, 2026-12-26 to 2027-01-01): DECISION "Visual stage bundle 7". N7: no Calendar Node; N3: 완료 보기 is remembered by the device; a cleared deadline that the server refuses to put back is told with its reason, without database work; a step's date waits with its place. Open, set at their stage in Phase 76: a step at 1024 and while it is dragged, the names for assistive technology and the spoken words of a move |
| 8 | decided (user, 2026-12-28 to 2026-12-31): DECISION "Visual stage bundle 8". N6: the project's own address; N13: deleted. Open, set at their stage in Phase 73: the chip in the list and on the reading view's cover, the first page in a narrow window, the names for assistive technology |
| 9 | decided (the same entry). Open, set at their stage in Phase 74: the names for assistive technology |
| 10 | decided (user, 2027-01-01): DECISION "Visual stage bundle 9". N1: 재시도 sends the same command again, by a press only; N8: two commands that check the version (Phase 77); N12: `reconcile_*` goes after Phase 79. Open, set at their stage in Phases 78 and 79: the 29 names for assistive technology and the spoken words of a move, the open list over the page at 1024 |
| 11 | decided (user, 2027-01-01): DECISION "Visual stage bundle 10". N15: only what was edited stays; the privacy policy is a balloon until R22; the language stands in the account window and in the narrow notice. N16: a changed seed needs nothing here, since each guest's marks are made with its own copy. Put off: the way of a first sign-up (§3.15). Open, set at their stage in Phases 81 and 82: the look of the path's current project, the seven names for assistive technology (계정-42 to 46, 상태-44 and 45) |
| 12–13 | N2 guide "seen" storage; N14 for an account without the seed: made when the Archive guide is first watched, once per account; check that a reader who cannot read Korean finds the English switch (Grid is a portfolio; Korean first with no browser detection stays, KF 12-03) (user, 2026-12-14) |
| 14–17 | each theme's token questions (dialog title sizes, retro-mac Korean face and 520 vs 480 confirm width, neumorphism toast cap, Ink Archive greys, claymorphism field colours) |

## 8. Gone, after the link, board only

- **Gone** (no scene; not planned again): built-in Grid cards; the Calendar
  Pool and Node pool as they are; Scratch Archive and the Archive completion
  card; Bit-only archive; edit mode; Move to Grid and Add to sidebar; per-row
  Inbox states and Check again; drag tilt.
- **After the link:** dark mode in five themes; the quarterly calendar; the
  tree view in ordinary projects; the mobile companion; the read-only backup
  preview (but for the recent items in the restore's question, Phase 82; user, 2027-01-01); Scratch aging; Grid Note; the DECISION "After the link" list.
- **Decided, no scene on the board:** the suggestion to archive (8; drawn as a proposal, `#/options/b8-suggest/a`);
  Node completion on cards, Bit step progress and long-title ellipsis (inside
  the Grid scenes of 5); Calendar shortcuts (`calendar/key-tip`,
  `guide/shortcuts`).
- **Board only:** `trash/due-a` (a rejected candidate), option sheets, kit
  pages, comparisons, copy pages, checklists. The board's `#/checklist`
  Archive line is stale (05 §5.4); `table.ts` is the source.

## 9. Map log

- 2026-12-14 — created by the visual stage's first `/craft-docs` (bundle 1:
  Phases 57 and 58). Approved by the user with advisory review 1 (the
  Next.js condition and the #3 row corrected; mixed-not-broken, catalog
  contents, judgment count and trial lines added). The canonical draft's
  proposals (A)–(F) were decided as recommended with advisory review 3
  (the mixed-screen rule, the composition-guard field list, no local board
  address in the public repository). Flow review (three rounds, Gap 0)
  answered with advisory review 4: W5 (가), the Next.js handling replaced
  (Phase 59 only for an applying high or critical advisory, otherwise before
  the link), W12 and W13 approved.
- 2026-12-14 — before Phase 57 starts (post-55/56 review session, user):
  trial #8 is judged at Phase 57's close whatever its count of user visual
  judgments (the close reports the count; continuing is discussed then);
  English copy follows the Korean — names on screen (Ideas settled, the theme
  dialog Appearance), the English rule, the copy table's new 영문 확정
  column written by the phase that moves each row (Korean-first DECISION
  "English copy follows the Korean").
- 2026-12-21 — bundle 2 `/craft-docs` (Phase 60, app; user's answers in the
  real-use DECISION "Visual stage bundle 2"): no DB phase beside it, the next
  DB phase (with bundle 3) taking the built-in Nodes off the Grid and the
  pre-restore skip; `menu/full-point` and `menu/full-keys` moved to phase 6
  (2 = 43, 6 = 53); Add to Favorites hidden until phase 6; the `+` menu
  labels and moving cards by keyboard added to §7.
- 2026-12-21 — bundle 2 plan: Phase 60, Tasks 285–290 in six tasks (N = 6
  for trial #8); flow review two passes, Gap 0
  (`docs/reviews/phase-60-flow-review.md`); the user's D1–D4 (Promote
  pending, no delete target for built-in cards, Undo with no answer, names on
  cards and cells in the screen language) in the real-use DECISION.
- 2026-12-23 — Phase 60 closed. No scene moved. Its deferred rows name the
  phase of each in `Issues_Deferred.md`; bundle 3's `/craft-docs` carries them
  into §6. 아카이브-21 added to §7 for phase 8.
- 2026-12-24 — bundle 3 `/craft-docs` (Phase 61, app, and Phase 62, db, side
  by side; user's answers in the real-use DECISION "Visual stage bundle 3"):
  the "만들었어요" toast without Undo; `launcher/command` moved to phase 12
  (3 = 39, 12 = 36); the parent list, the overflow cue and the default icon's
  value moved here from phases 4 and 5; the interim Bit span rule; Phase 57
  and 60 deferred rows added to §6. The bundle was planned after Phase 60
  closed, not beside it.
- 2026-12-24 — bundle 3 plan: Phase 61, Tasks 291–295, and Phase 62, Tasks
  296–297; flow review two passes, Gap 0
  (`docs/reviews/phase-61-62-flow-review.md`).
- 2026-12-24 — at the acceptance of Phase 61 Task 294: the tooltip of a cut
  title joins phase 5 (§3.5), and the right-click between two cells (Phase 60
  mi-37), which waited for phase 5, is fixed in Phase 61.
- 2026-12-24 — Phases 61 and 62 closed. No scene moved; the board's third chip
  in `launcher/chip-parent` is replaced by a question in the input (user, Task
  293). Their deferred rows are in §6.
- 2026-12-24 — bundle 4 `/craft-docs` (Phase 63, db, beside Phase 64, app, then
  Phase 65, app: three phases as an exception; user's
  answers in the real-use DECISION "Visual stage bundle 4"): phase 4 needs a DB
  phase before it, against the map's "none"; `create/size-1024-calendar` is
  finished in phase 4; the 37 drawings come in with phase 4 and reach the cards
  in phase 5; a bundle is planned after the one before it has closed. The 17
  scenes of phase 4 were counted against `table.ts`; none moved. The deferred
  rows that §6 gives to phase 4 are Phase 64's (Phase 60 mi-14 and mi-26, Phase 61
  mi-14, ISSUE-16-02, the idea window's part of Phase 61 mi-5 and mi-6) and Phase
  65's (the others).
- 2026-12-24 — bundle 4 plan: Phase 63, Tasks 298–299, Phase 64, Tasks 300–302, and
  Phase 65, Tasks 303–305; flow review three passes, Gap 0
  (`docs/reviews/phase-63-65-flow-review.md`).
- 2026-12-24 — bundle 4 proposals chosen (user; `grid-final-board@956ef7a`): what the
  board does not draw, with its words. No 종일 button, so the check part is not first built
  in phase 4 but by its first user; 취소 in place of 이어서 작성; no 에 after a parent's name.
  No scene moved.
- 2026-12-24 — Phases 63 and 64 closed. No scene moved. Their deferred rows are in §6.
- 2026-12-25 — Phase 65 closed, and phase 4 with it. No scene moved. Its deferred rows
  are in §6.
- 2026-12-25 — bundle 5 `/craft-docs` (Phase 66, db, beside Phase 67, app, then Phase 68,
  app: three phases, the second exception; user's answers in the real-use DECISION "Visual
  stage bundle 5"): phase 5 needs a DB phase before the pulling window, which the map did
  not have; a step's date moves here from the Calendar phase; a project on Home gets a
  deadline; the Grid's lines and padding, which no phase had, are phase 5's; the demo
  Archive cover comes with the seed for guests. The 19 scenes were counted against
  `table.ts`; none moved. The next bundle's DB candidates: the Bit span, measured on the
  new cards.
- 2026-12-25 — bundle 5 plan: Phase 66, Tasks 307–308, Phase 67, Tasks 309–314, and Phase
  68, Tasks 315–318; flow review two passes, Gap 0
  (`docs/reviews/phase-66-68-flow-review.md`). Approved 2026-12-26 (user), with the new guest
  limits and the one exception to "one action, one call".
- 2026-12-27 — Phase 68 amended after the look at Task 315: Task 321 (one date button, suggested times, the priority's
  colour) before Task 316, and a dated step's place in Tasks 316 and 317.
- 2026-12-27 — Phase 68 amended after Task 316: Task 322 (the project as a chip, its deadline in words) before Task 317.
- 2026-12-26 — Phase 66 closed. No scene moved. Its deferred rows are in §6.
- 2026-12-26 — `/craft-docs` for Trash and the Archive (Phase 69, db, §3.9a; user's answers in
  the real-use DECISION "Trash and Archive, a DB phase of its own"): planned out of order, an
  exception to "one bundle at a time". Two entries of §3.9 and §4 said that the restore of an
  item whose parent is archived is refused; the code does it already. T-3's siblings and the
  Favorites join §4, where they were missing. No scene moved.
- 2026-12-26 — the plan of Phase 69: Tasks 319 and 320; flow review two passes, Gap 0
  (`docs/reviews/phase-69-flow-review.md`). Approved (user), with each project's own 30 days in
  Trash and a task that brings its project alone to Home.
- 2026-12-26 — Phase 67 closed. No scene moved. Its deferred rows are in §6.
- 2026-12-27 — Phase 69 closed, before Phase 68. No scene moved. Its deferred rows are in §6.
- 2026-12-27 — bundle 6 `/craft-docs` (Phase 70, app, with Phase 71, db, beside it; user's answers in the
  real-use DECISION "Visual stage bundle 6"), while Phase 68 is open, the second exception to "one bundle at a
  time". The Calendar Node goes from §2, §3.6, §3.7, §4 and §7. The DB phase that phase 7 needs is planned with this
  bundle. Where the chips and their tooltips are built is in §3.7, §3.9 and §3.10. The 53 scenes were
  counted against `table.ts`; none moved.
- 2026-12-27 — bundle 6 plan: Phase 70, Tasks 323–329, 332 and 333, and Phase 71, Tasks 330 and 331; flow review
  two passes, Gap 0 (`docs/reviews/phase-70-71-flow-review.md`). It stays on its branch until Phase 68 has closed and it
  has been matched with it (execution plan, "Before this plan is merged").
- 2026-12-28 — Phase 68 closed. No scene moved. Its deferred rows are in §6.
- 2026-12-28 — the bundle 6 plan matched with Phase 68 as it closed: no number and no scene moved; its
  mi-11 waits until it is met in real use (user). The checks of Next.js's version and advisories go from §3.1 and §3.15 (user; DECISION "Next.js is not checked any more").
- 2026-12-29 — Phase 71 closed, before Phase 70. No scene moved. Its deferred rows are in §6.
- 2026-12-31 — bundle 8 `/craft-docs` (Phase 72, db, then Phase 73, app, the Archive, then Phase 74, app, the Trash; user's
  answers in the real-use DECISION "Visual stage bundle 8"), while Phase 70 is open, the third exception to "one bundle at a
  time", and before the Calendar. "Retire Bit-only archive" is not needed before the Archive screen; its rows are deleted instead, and the
  functions go with the Scratch Archive's. Two decisions of §3.7 and §3.8 now depend on which phase comes first (the chip and
  its balloon). The 20 and 53 scenes were counted against `table.ts`; none moved, three are not compared.
- 2026-12-31 — bundle 8 plan: Phase 72, Tasks 335–340, Phase 73, Tasks 341–349 and 359, and Phase 74, Tasks 350–358; flow review two passes, Gap 0
  (`docs/reviews/phase-72-74-flow-review.md`). Approved 2026-12-31 (user). The board's items beside the seed, with their old dates, become local test data in Phase 72.
- 2027-01-01 — bundle 7 `/craft-docs` (Phase 75, then Phase 76, both app; user's answers in the real-use DECISION "Visual stage bundle 7"), while
  Phases 70 and 72 are open, the fourth exception to "one bundle at a time". Phase 7 becomes two phases. Where a step is drawn changes on the whole Calendar (proposal `b7-mark/b`). The 30 scenes were counted against
  `table.ts`; none moved, five are not compared.
- 2027-01-01 — bundle 7 plan: Phase 75, Tasks 360–365 and 377, and Phase 76, Tasks 366–376 and 378. What Phase 73 shares with each of them, files and behaviour, stands in the execution plan ("What Phase 73 and these phases share"). Flow review two passes, Gap 0
  (`docs/reviews/phase-75-76-flow-review.md`). Approved 2027-01-01 (user), with its three questions answered as recommended.
- 2027-01-01 — bundle 9 `/craft-docs` (Phase 77, db, then Phases 78 and 79, app; user's answers in the real-use DECISION "Visual stage bundle 9"), before bundles 7 and 8 are built, the
  fifth exception to "one bundle at a time". Phase 10 becomes two phases, 37 and 28 scenes, counted against `table.ts`; none moved. Phase 74 gets the frame of the app's questions. What waits for
  the deploy of Phase 73 in the database has a place of its own (§3.10b), since Phase 77 does not wait for it (user).
- 2027-01-01 — bundle 9 plan: Phase 77, Tasks 381 and 382, Phase 78, Tasks 383–394, 403 and 404, Phase 79, Tasks 395–402 and 405, and Tasks 379 and 380 in Phase 74. Flow review two passes, Gap 0 (`docs/reviews/phase-77-79-flow-review.md`). Approved 2027-01-01 (user), with the 17 new sentences. What they share with Phases 73 to 76, files and behaviour, stands in the execution plan ("What these phases share with Phases 73 to 76").
- 2027-01-01 — Phase 70 closed, after Phase 71. No scene moved. Its deferred rows are in §6; two checks join §3.15: the way of a first sign-up (user) and the focus of Phase 70 mi-10.
- 2027-01-01 — bundle 10 `/craft-docs` (Phase 80, db, then Phases 81 and 82, app; user's answers in the real-use DECISION "Visual stage bundle 10"), before bundles 7 to 9 are built, the
  sixth exception to "one bundle at a time". Phase 11 becomes two phases, 35 and 44 scenes, counted against `table.ts`; none moved. Phase 80 is the DB phase of §3.10b. The identity link was measured with the user before the plan. The way of a first
  sign-up is put off until the user has looked at other products.
- 2027-01-01 — bundle 10 plan: Phase 80, Tasks 406–409, 427 and 428, Phase 81, Tasks 410–416, and Phase 82, Tasks 417–426 and 429. The check of an account chosen the second time is a task of its own (426), which can be left out without the rest of signing in from a guest (user). What they share with
  Phases 72 to 79, files and behaviour, stands in the execution plan ("What these phases share with Phases 72 to 79").
- 2027-01-01 — Phase 72 closed, after Phase 70. No scene moved. Its deferred rows are in §6. Phase 80 counts and asks before its cleaning as Phase 72 did (user).
- 2027-01-02 — Phase 75 closed, after Phase 72. No scene moved. All eight rows of it in §6 are closed (of Phase 67 mi-20 the late 취소); its two deferred rows, Phase 75 mi-1 and mi-3, are there too.
- 2027-01-02 — Phase 77 closed, beside Phase 75 and deployed after it. No scene moved. Its deferred row is in §6.
