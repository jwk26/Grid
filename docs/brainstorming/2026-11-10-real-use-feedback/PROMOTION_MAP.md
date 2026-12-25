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
  closed (user, 2026-12-24); every `/craft-docs` updates this map (§9).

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
| 5 | Card family and task window (aging look, two urgency levels, icons) | 19 | built-in Nodes off the Grid before it (Phase 62); Bit span measured here | 2, 4 |
| 6 | Sidebar, Favorites and Appearance | 53 | Calendar Node after it (client learns the role first) | 5 |
| 7 | Calendar screen | 30 | Calendar Node before it if its route moves | 4, 6 |
| 8 | Archive screen | 20 | Bit-only archive retired before it | 2, 5 |
| 9 | Trash screen | 53 | restore beside an archived parent before it | 8 (Archive first, user 2026-12-14) |
| 10 | 아이디어 screen (may become two phases) | 65 | type change command before it; Scratch Archive and `reconcile_*` retired after it | 3, 5 |
| 11 | State screens, account, narrow window, breadcrumb (may split) | 79 | guest items into the account | 6 |
| 12 | First-visit guide and help | 36 | demo data checks; guide "seen" storage if it is account data | 2–11 (what it teaches) |
| 13 | Feature guides (아이디어 · 캘린더 · 아카이브 · 런처) and first-entry invites | 29 | demo Archive cover | 12, 7–10 |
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
- **Next.js security release** (DECISION "After Phases 55 and 56", replaced
  2026-12-14): `/run-phase 57` reads the advisory and records it; an
  advisory that applies (App Router or RSC request handling, a dynamic
  render path) with high or critical severity ships at once as Phase 59
  (Task 276), even while Phase 57 is open, and merges first; anything else
  waits for the checks before the link (§3.15). Phase 57 holds no Next.js
  task.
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

### 3.5 Card family and task window

- **Decisions:** DECISION P1 and its aging look; DTC "Card information",
  "Aging and urgency channels", "Urgency levels change" (two levels land
  here, DECISION "Phases 55 and 56 promoted"), "Node signal", Node progress,
  the NEW mark, motion (urgent cards blink only when the Grid opens),
  "Dragging back to the origin cell" (no tilt), small and wide window steps;
  the task window joins this phase (DECISION addition 3; DTC "Grid screens and
  Bit detail").
- **First built here:** the card family (Grid card, wide Explorer card,
  Staging card).
- **A cut title can be read in full** (user, 2026-12-24; DECISION "Two wishes
  from the look at quick add"): a tooltip on the card, projects and tasks alike,
  only when the title is cut, on the pointer and on keyboard focus.
- **DB:** `grid/home` draws no built-in cards, so the built-in Nodes leave
  the Grid before or with this phase (§4); the Bit span is measured on these
  cards and lands after.

### 3.6 Sidebar, Favorites and Appearance

- **Decisions:** DECISION R1, R4, R5, R6, P5, "Sidebar zone B"; DTC "Sidebar,
  Appearance and built-in cards, bundle 3" (five Favorites then the drawer,
  backup inside Account, the current-place mark, badge tones, the Appearance
  dialog, "Grid"), `+` menu groups and a `+` never disabled (with the `menu/full-*` scenes,
  moved from phase 2, user 2026-12-21); Add to Favorites joins the Node
  menu here (hidden until then, shared rule 4).
- **DB:** Favorites storage exists (Phase 56); `set_favorite` gets its first
  caller here (Phase 56 mi-1). The client learns the `calendar` role here; a
  DB phase creates the Calendar Node after it.
- **Interim:** the 아이디어 badge counts every idea until the 아이디어 phase
  adds the Done state; the Calendar dot has two levels (the decision beats
  the drawn `cal-1/2/3`).

### 3.7 Calendar screen

- **Decisions:** DTC "Calendar Pool" (v3), "Calendar card menu and creating
  from Calendar", "Calendar weekly view", weeks from Sunday, 주간 · 월간,
  Remove from Calendar with Undo, the completed view; KF narrow rule (마). The
  quarterly view waits for after the link.
- **DB:** the Calendar Node (R5) before it if its route moves (§7 N7).

### 3.8 Archive screen

- **Decisions:** DTC "Archive, R18", "Archive by theme"; KF ⑥-다 B-1 and B-2;
  Nodes-only archive, the read-only reading view (archived Nodes become
  readable), the Archive menu, the "all done · Archive" suggestion toast.
- **DB before it:** retire Bit-only archive and settle existing archived Bits
  (§7 N13); check the restore cell rule and Move to Trash from Archive
  against today's functions.

### 3.9 Trash screen

- **Decisions:** DTC "Trash, bundle 9"; DECISION "Trash" (T-1 to T-3).
- **DB before it:** restore beside an archived parent (`parent_inactive`
  today), unless Phase 58 takes it.
- **Before it:** the Archive screen (user, 2026-12-14), since `trash/restored-archive`
  and the restore-to-Archive toasts follow the Archive rules (05 §5.3 item 7).

### 3.10 아이디어 screen

- **Decisions:** DTC "Inbox/Triage status display" (B), "Inbox, bundle 7",
  "Inbox changes to main", "Inbox without Archive", "Staging type change",
  the Explorer heads 홈 · 1층 · 2층 · 3층; KF real-width rules.
- **Canonical rules that change:** CLAUDE.md Rules 1, 6, 7 and 9; SPEC F08 and
  Decision 11.
- **DB:** the one-step type change command before it (unless Phase 58 takes
  it) and the Keep as done write path (§7 N8); after it (contract) the Scratch
  Archive command, Archive eligibility and the `reconcile_*` functions go.
- **Size:** 6–8 tasks; its `/craft-docs` may split it in two.

### 3.11 State screens, account, narrow window and breadcrumb

- **Decisions:** DECISION P7, P8; DTC "Account, state screens and first visit,
  bundle 10" (account dialog with backup inside, one state-screen frame,
  error and not-found screens, the narrow-window picture and Share link); KF
  account copy, restore list, guest privacy info, guest items move into the
  account on the first sign-up (12-04, A'), the duplicate pre-restore save
  skipped (12-04).
- **DB:** guest items into the account (SQL; the identity link is app work).
  The pre-restore skip is Phase 62's.
- **Size:** 79 scenes, mostly restyles (account 36, states 27, narrow 12,
  breadcrumb and wide window 4); its `/craft-docs` may split it.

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
- **DB:** the demo Archive cover (§7 N14).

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
data and backups are checked with the user, Next.js moves to the latest
patch of the time (user, 2026-12-14), and the menus are tried on real touch
and pen devices (Phase 60 mi-41; user, 2026-12-23), as are quick add and the
launcher, with a real Hangul keyboard, a screen reader, Firefox and Safari
(Phase 61 mi-12, mi-13).

## 4. DB work windows

"Earliest" follows the expand rule (today's screens must not need to know);
"latest" is the phase that needs it.

| DB work | Earliest | Latest | Decision still needed | Phase 58 candidate |
|---|---|---|---|---|
| One-step staging type change command (new, revision-checked, own operation id) | now: no caller | before 아이디어 (10) | none (DTC "Staging type change") | **chosen** (user, 2026-12-14) |
| Restore beside an archived parent (`parent_inactive` today) | weak: today's Trash restore would succeed, but the item stays out of sight until the Archive phase | before Trash (9) | restore placement details checked against DTC "Trash, bundle 9" | not chosen |
| Skip a pre-restore save that equals a kept backup (Edge Function) | now: server only | **Phase 62** (bundle 3) | none (KF 12-04) | not chosen |
| Keep as done / Reopen write path | now: Phase 58 reads and records today's behaviour only | before 아이디어 (10) | N8, settled by phase 10 | record only |
| The parent's deadline extended by a create or a project's edit (`create_bit()`, `create_node()`, `update_node()`) | now: today's calls behave as before | **Phase 63** (bundle 4), before Create and edit dialog (4) | none (user, 2026-12-24) | no |
| Built-in Nodes off the Grid (`hiddenFromGrid` always true; `ensure_account()` stops placing them) | after phase 2 removes Move to Grid / Show on Grid (the cards stay on the Grid until then, menu Open only; user 2026-12-21); planned with bundle 3, with the pre-restore skip | **Phase 62** (bundle 3), before Card family (5) | none: a built-in Node's `x` and `y` mean nothing, a new one gets 0, 0 | no |
| Calendar Node (R5) | after Sidebar (6) | before Calendar (7) | N7 | no |
| Bit span (R10) | after Card family (5) | — (quick add's interim rule until then) | the span rule | no |
| Retire Bit-only archive (contract) | after Menus (2) | before Archive (8) | N13 | no |
| Retire Scratch Archive, Archive eligibility, recovery classify (contract) | after 아이디어 (10) | before the link | none | no |
| Retire `reconcile_*` (contract) | after 아이디어 (10) | none | N12 | no |
| Guest items into the account on the first sign-up | now for SQL; the app links the identity | before the link (11) | N15, N16 | no (open decisions) |
| Demo Archive cover | — | before guides (12–13) | N14 | no |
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
10 = 65, 11 = 79, 12 = 36, 13 = 29; after the link 2; board only 1; total 486.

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

## 7. Open decisions, by the phase that settles them

| Phase | Open (06 §7 numbers where they exist) |
|---|---|
| 1 | decided (user, 2026-12-14): N4 the language is a device preference, Korean first; its switch lives in the account dialog (drawn in phase 11), with a development switch in the catalog until then; N5 `griddo` stays the id of "Grid", Ink is `ink`, the other three keep their ids; (A)–(F) of the canonical draft (DECISION "Visual stage bundle 1"). Open for Phase 57's token task: Default's scattered values (`DP-VIS-01`; token inventory "Conflicts" 9–15, 20) |
| 3 | decided (user, 2026-12-24): the Bit span interim rule (§3.3); N10, the default icon's stored value is `Cells` |
| 4 | decided (user, 2026-12-24): DECISION "Visual stage bundle 4"; Phase 55 mi-3 has nothing left to word. The 2×2 default glyph, a project's edit window, a full parent, the lines for a refusal, the questions before text is lost and the moved toast are chosen too, on rendered proposals (user, 2026-12-24; same entry). Set at their stage (user, 2026-12-25; Phase 65 ledger): the placeholders, the accessible names, the deadline question's words for a project, the line over the limit when saving, the reason when a project's Grid is full and the refusal of an edit whose new parent went away |
| 5 | the keyboard drag's spoken instructions and look (today's keyboard drag stays, started by `Space` from Phase 60; user 2026-12-21); N9 stored description and icon of existing Bits; a time tick for aging (Phase 55 mi-7); the Node badge hook (mi-4); whether and how an item whose deadline is later than its project's is marked on the cards (SCHEMA Hook 2, scenario 2, describes a mark that no screen draws; the unused `deadline-conflict-overlay.tsx` goes or gets its use then; user, 2026-12-24) |
| 6 | Favorites of a trashed or archived Node; the `set_favorite` lock order; the `+` menu labels (the user's 2026-11-26 line drops 추가; the copy table's 공통-9, 12, 13 and the board keep "… 추가") |
| 7 | N7 Calendar Node route and role name; N3 where "완료 보기" is remembered |
| 8 | N6 reading-view address; N13 existing archived Bits; where the suggestion toast remembers it was shown; the copy row 아카이브-21 ("메뉴에서 아카이브를 선택해 주세요") against the menu row it points to, 아카이브로 이동 since Phase 60 (메뉴-68, user 2026-12-23) |
| 9 | the Trash screen's restore with an unknown outcome: today it shows "Couldn't restore" (휴지통-4) even when the refetch settles that the item came back; after Phase 60 Task 286's store change the toast comes only after the refetch, at the moment the row leaves the list, so the wrong message overlaps the item's return (user, 2026-12-21; the Trash phase reads `WriteOutcomeUnknownError.kept` as Task 286's Undo does) |
| 10 | N1 Retry reuses the operation id (proposal: yes); N8 Keep as done command form (Phase 58 reading: today a Scratch's status changes through `update_bit`, last write wins with no expected version, and through its Chunk writes, which recompute it under Hook 3 (`internal.settle_bit`); either moves the Scratch `version` + 1, so a pending Add Breakdown, Save Scratch title, Archive or Trash Scratch at the old version ends in `conflict`; rows and candidates untouched, no Inbox command reads the status; Phase 58 ledger, Task 283); N12 retiring `reconcile_*` |
| 11 | N15 the "untouched" test and its function; N16 guest seed changes; the privacy policy form; where the language switch is drawn, if not in 1 |
| 12–13 | N2 guide "seen" storage; N14 demo Archive cover; check that a reader who cannot read Korean finds the English switch (Grid is a portfolio; Korean first with no browser detection stays, KF 12-03) (user, 2026-12-14) |
| 14–17 | each theme's token questions (dialog title sizes, retro-mac Korean face and 520 vs 480 confirm width, neumorphism toast cap, Ink Archive greys, claymorphism field colours) |

## 8. Gone, after the link, board only

- **Gone** (no scene; not planned again): built-in Grid cards; the Calendar
  Pool and Node pool as they are; Scratch Archive and the Archive completion
  card; Bit-only archive; edit mode; Move to Grid and Add to sidebar; per-row
  Inbox states and Check again; drag tilt.
- **After the link:** dark mode in five themes; the quarterly calendar; the
  tree view in ordinary projects; the mobile companion; the read-only backup
  preview; Scratch aging; Grid Note; the DECISION "After the link" list.
- **Decided, no scene:** the "all done · Archive" suggestion toast (8);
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
