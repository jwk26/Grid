# Phase 57 — Foundation: tokens, parts catalog, Korean groundwork, comparison tool

## Completion-time scope

Closed 2026-12-20. Tasks 277–282 are user-accepted (2026-12-19 to
2026-12-20). App lane, on branch `phase-57/visual-foundation`, beside the
DB lane's Phase 58 (merged first; this close took `main` and ran every gate,
`pnpm test:db` and `pnpm check:edge` included). The board comparison tool
`scripts/visual-compare/` and the board-data fixture
`scripts/dev-fixtures/board-data.js` (a fresh local guest per run, whose first
`ensure_account` copies the seed; PLANNING_STANDARD §5.4 amended), with
`playwright` 1.61.1 (277); the five known colour themes with only `griddo` on
the visible list, light only (the dark switch hidden, stored or system dark
never applied) and `devIndicators: false` (278, mi-3); the `DP-VIS-01`
Default values in `:root`, Hanken Grotesk with Pretendard at 96 %, body
`keep-all`, the ink toast, and the development-only parts catalog
`/dev/parts` (`page.dev.tsx`, an extension only `next dev` reads) (279);
Korean first — the copy resources for 공통 and 날짜 · 숫자 with an English
column, the particle helper, the date formatter, the screen-language
boundary, the development language switch and the IME composition guard on
every text field (280; mi-6 fixed the all-day past-deadline reading of Grid
cards and SPEC gained the all-day overdue sentence, Q8); the action and
overlay parts (button, field and reason, dialog, alert, popover, tooltip) on
fixed `data-*` slots in `src/app/parts.css` (281); the menu, toast, status
loader, date picker and scroll parts (282). Today's screens keep their
structure on the new values. Six user visual judgments, as planned
(279: 2, 281: 2, 282: 2). Deferred: mi-1 (comparison map duty, from
PROMOTION_MAP phase 2), mi-2 (board-only demo rows), mi-4 (awkward contrast
kinds on today's screens), mi-5 (English device sees Korean until
hydration), mi-7 (`getUrgencyLevel` all-day), mi-8 (a) (Inbox reliability
button), mi-9 (Grid confirms), mi-10 (folded toast stack); rows in
`Issues_Deferred.md`. Workflow trials: ledger, Close.

## Task contracts at close

App lane, branch `phase-57/visual-foundation`. The new default theme becomes
the only theme on screen; today's screens keep their structure on the new
values ("mixed, not broken"); the copy resources, particles, dates and the
composition guard arrive; the comparison tool and the board-data fixture
serve every later visual task. No scenes of its own (PROMOTION_MAP §5).

**Task order:** 277 → 278 → 279 → 280 → 281 → 282, each waiting for the one
before (277's tool serves
279–282; 278 must make the hidden themes unreachable before 279 switches the
values; 279's fonts come before 280's Korean strings; 281–282 restyle parts
on 279's tokens and 280's resources; all of them touch `globals.css` or
`layout.tsx`).

### Shared rules for every Phase 57 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge`
  on every task; the close runs both once under the Local Supabase rule,
  after merging `main`.
- **Database:** no task edits `supabase/`; the board-data fixture writes
  through the app's own functions; a task seeds again after a DB-lane reset.
  A task that finds it needs SQL stops and reports to the user.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4);
  the hidden themes and dark mode are not checked. Visual tasks name their
  answer key with the multiplied total (§5.4 "Task format") and run the
  comparison tool before every user stage. Mixed, not broken: after the
  switch, a finding that blocks use (clipped text, a control out of reach,
  body text below the contrast minimum) is fixed in that task with the
  smallest change; one that only looks awkward goes to the ledger, handed to
  the phase that redraws the screen (DESIGN_TOKENS token rule 6); an old
  screen is never redesigned here.
- **Hidden themes:** Task 278 makes them unreachable first; Tasks 281–282
  remove the hidden themes' CSS and the theme-only assertions of the tests
  of the parts they rebuild, keeping behavior and role checks without a theme
  (DECISION "Visual stage bundle 1" (B)).
- **Copy:** a task moves only the strings it names into the resources.
- **Checks:** the agent runs every functional check in the isolated
  Playwright browser on local Supabase (`scripts/dev-fixtures/`); user visual
  checks happen in the prepared window (CLAUDE.md Test data). The ledger
  counts the user visual judgments and the first-judgment pass rate (§5.4).
- **Review:** trial #8 above; an `expert` review of every task's finish
  before acceptance.
- **Production:** no migration, so the merge is the deploy. After the merge,
  a short production check signed in: Home, a Grid, the Calendar and a Bit
  popup load with the new values, Korean text renders in Pretendard, and no
  console error appears; the session that merges records it.
- **Daily-use findings:** a bug the user finds in real use during the phase
  goes into the Phase 57 ledger; the user decides by its size whether it joins
  this phase or is deferred.
- **Next.js advisory:** `/run-phase 57` reads the Next.js security advisory
  (when it is out) and writes one ledger line: applies or not, severity, why,
  by the test in [Phase 59](../../EXECUTION_PLAN.md#phase-59--nextjs-security-release-only-if-needed);
  a later advisory is read when it comes. Only an applying high or critical
  one creates Phase 59; Phase 57 itself holds no Next.js task.

### Task 277: [x] Comparison tool and board-data fixture

**Files and actions:**
- `scripts/visual-compare/` (standalone Node and Playwright, never in the app
  bundle; the board is served from a local checkout of
  `jwk26/grid-final-board` at `d32fc5f`, named by an environment variable,
  not committed): a **screen mode** that renders a board scene and a `main`
  URL 1:1 at one viewport and theme, and a **part mode** that compares one
  element of a board scene with one element of a `main` page (a catalog part
  against the same part in a scene). It applies the board traps of
  PLANNING_STANDARD §5.4 (about:blank between scenes, 2.4 s wait, pointer
  parked, fonts ready, scaled stages measured by `offsetWidth`), pairs
  elements by their fixed `data-*` slots or a per-surface mapping file
  (`scripts/visual-compare/maps/`), reports unpaired elements instead of
  dropping them, and lists computed-style differences (colour, size,
  spacing, border, radius, shadow, type) with side-by-side crops into a
  git-ignored output folder. `playwright` becomes a development dependency
  (`cross-lane`); for the `main` side the tool installs `board-data.js` and
  reuses its signed-in session.
- `scripts/dev-fixtures/board-data.js`: gives the browser a fresh local
  guest, whose first `ensure_account` copies the guest seed
  (`supabase/migrations/20261038000000_demo_seed.sql`, read, not changed)
  exactly as a first visit does, ages, "n일 전", archived and trashed times
  and consumed Breakdown rows included (user, 2026-12-18, Task 277 Q1; it
  replaces a labelled fixture user written function by function, which could
  not backdate server `mtime` and `createdAt`). The `ko-demo.tsv`
  corrections bring the board to the seed, so the seed is the world; the
  board-only items (휴지통's invented rows, 아카이브's projects, the invented
  아이디어 rows) are added by the phase that redraws those screens. Every run
  starts from a new guest. It refuses non-local page and Supabase URLs as
  `inbox-triage.js` does; usage in its header (install, seed, the ids it
  returns).
- `.gitignore`: the tool's output folder.

**Dependencies:** Phase 57's lifecycle gate.

**Authority:** real-use DECISION "Visual task size" 1; PLANNING_STANDARD
§5.4 ("Comparison tool and task size", "Same data before comparing",
"Measuring the board"); CLAUDE.md Test data and References.

**Observable acceptance:** after the fixture seed, `main`'s Home shows the
board's Home names in the board's cells; a screen-mode run of
`#/grid/default/home` against `/` at 1920×960 lists its differences by
category with crops, and names unpaired elements; a part-mode run compares the
board's create-dialog title field with `main`'s; a second run gives the same
list; the fixture refuses a non-local URL.

**Verification:** gate; the agent's runs on 3 scenes (`#/grid/default/home`,
`#/grid/default/project`, `#/task/default/open`) × Default × 2 widths
(1920×960, 1024×768) = 6 screen comparisons plus 1 part comparison, with the
difference counts per category in the ledger (a board row drawn only at 1920,
such as `#/task/default/open`, is compared at 1024 with `main` at 1024×768
against the board's 1920 picture, inside its window only, marked "board at
1920"; Tasks 281 and 282 use the same rule and set their counts in their work
plans; user, 2026-12-18, Task 277 Q2); a test or run that the fixture
refuses a non-local URL.

**Commit message:** `feat(dev): add the board comparison tool and the board-data fixture`.

### Task 278: [x] Five themes, the visible list and light only

**Files and actions:**
- `src/lib/color-themes.ts` and test: the five known ids (`griddo`, `ink`,
  `retro-mac`, `neumorphism`, `claymorphism`), the visible list (`griddo`
  only), the labels in one place ("Grid", "Ink", "Retro Mac", "New Morphism",
  "3D Clay"), and the applied-theme rule: a stored id applies only when
  visible, otherwise `griddo`, and storage is never rewritten by it;
  `buildNoFlashScript()` follows the rule.
- `src/stores/color-theme-store.ts`, `src/components/layout/color-theme-provider.tsx`
  and tests: keep the stored value, apply the visible theme.
- `src/components/layout/color-theme-toggle.tsx` and test: lists visible
  themes only, labelled "Grid"; with a hidden theme stored, it marks the
  applied theme (Grid) as current and focuses it on open, and choosing Grid
  writes `griddo`.
- `src/app/providers.tsx`, `src/components/layout/theme-toggle.tsx`,
  `src/components/layout/sidebar.tsx` and tests: light only (a stored dark
  choice and a system dark preference leave no `.dark`); the dark switch is
  not rendered.
- No CSS for `ink` yet (not visible).

**Dependencies:** Task 277.

**Authority:** DESIGN_TOKENS Visual Stage Contract "Theme set"; CLAUDE.md
Rule 8; SPEC Architecture Decisions 10 and 17; real-use DECISION "Visual
stage bundle 1" (theme ids).

**Observable acceptance:** a device with `griddo-color-theme` set to
`retro-mac` shows Grid and still holds `retro-mac`; a stored dark choice and
an OS dark preference both show light; the sidebar has no dark switch; the
theme picker offers only "Grid".

**Verification:** gate; unit tests of the no-flash script and the store for a
visible, a hidden and an unknown stored id (storage unchanged in each); a
test that `.dark` is never applied; the agent's isolated-browser check of the
stored-hidden, stored-dark and emulated-OS-dark cases at 1920×960.

**Commit message:** `feat(theme): five known themes, a visible list and light only until the link`.

### Task 279: [x] The new default values and fonts (`DP-VIS-01`)

**Files and actions:**
- Stage 1, `DP-VIS-01`: a served sheet renders, side by side in `main`
  parts, the measured candidates of each scattered Default role (token
  inventory "Conflicts" 9–15 and 20: placeholder greys, search-field radii,
  dialog radius and shadow, focus-ring shapes, secondary greys, veil blur,
  toolbar button heights), each colour with its contrast on the surfaces it
  sits on and the minimum its role needs (4.5:1 for body, secondary and
  placeholder text; every measured placeholder candidate is below it, so the
  sheet adds the nearest passing value beside them and the user chooses,
  any exception recorded as the Ink contrast exception is); the user picks one per role; the picks are committed into
  DESIGN_TOKENS (a `DP-VIS-01` record) and the ledger. A picked value that
  fails its minimum goes back to the user, never changed silently
  (PLANNING_STANDARD §2). Stage 2 starts only after that record is
  committed.
- Stage 2: `src/app/globals.css` default values by DESIGN_TOKENS token rules
  1–5 (existing names keep their roles; `--selection-*` and the other new
  roles added; the bridge only where utilities need it); `src/app/layout.tsx`
  fonts: Hanken Grotesk through `next/font/google`, and Pretendard Variable
  from the `pretendard` package's dynamic-subset files (split by
  `unicode-range`, so every Hangul syllable a user types renders while only
  the used chunks load; `package.json` and `pnpm-lock.yaml`, `cross-lane`;
  its SIL OFL licence text kept with the files), Pretendard at 96 % beside Hanken everywhere in Default (corrected from "the 96 % Grid-card face", user 2026-12-19, Task 279 Q5),
  `keep-all`; the token table's Default rows written into DESIGN_TOKENS;
  `src/app/dev/parts/` created, development only (absent from the production
  build), with a token page (swatches, type scale, radius and shadow
  samples).
- Stage 3, the mixed-screen check below, with fixes only for findings that
  block use.

**Dependencies:** Task 278.

**Authority:** DESIGN_TOKENS Visual Stage Contract (token rules 1–6, fonts,
parts catalog); the token inventory; SPEC Routes (parts catalog).

**Visual reference:** stage 2's token page against crops from
`grid-final-board@d32fc5f` `#/grid/default/home`, `#/grid/default/project`,
`#/task/default/open`, `#/create/default/bit-new`, `#/menu/default/node-point`,
`#/toast/default/restored`, `#/ideas/default/rest`, `#/trash/default/rest`
(Default; 1920×960) = 8 × 1 × 1 = 8 comparisons.

**Observable acceptance:** the user's `DP-VIS-01` picks are in DESIGN_TOKENS;
the app shows the new Default colours and fonts, Latin text in Hanken Grotesk
and Korean in Pretendard (rendered faces, not only declared); the token page
matches the board crops or each difference has its reason; no finding that
blocks use remains on the 16 checked screens; `/dev/parts` answers not found
in a production build.

**Verification:** gate; the user's two judgments (the `DP-VIS-01` sheet; the
token page against the 8 crops); the agent's mixed-screen check of 16 screens
(Home Grid, a project Grid, the Bit popup, create Bit, create Node, edit
Node, Calendar weekly, Calendar monthly, Trash, Archive, Inbox, the account
dialog, the backup dialog, the search overlay, the command palette with the
quick capture, the loading screen) × 2 widths (1920×960, 1024×768) = 32
checks for overflow and contrast, findings counted by "blocks use" and
"awkward" in the ledger; the rendered-font check (CDP platform fonts) on one
Korean, one rare-syllable Korean (for example `똠똡`) and one Latin text
node; a production-build check that `/dev/parts` answers not found and that a
catalog-only marker string is absent from `.next/static` (as the state
switch's `STATE_SWITCH_MARKER` check does).

**Commit message:** `feat(theme): the new default values and fonts`.

### Task 280: [x] Korean groundwork

**Files and actions:**
- `src/lib/locale/` and tests: language ids (`ko`, `en`), default `ko`, the
  storage key, the no-flash part that sets `<html lang>` before hydration; the
  particle helper (을/를, 이/가, 은/는, 과/와 … from the last Hangul syllable;
  the paired form after a Latin letter, digit or symbol); the date and time
  formatter for both languages (SPEC Copy and Localization "Dates and
  times"; the English forms are today's English outputs, except the ago
  forms in plain words and the 12-hour time after Today and Yesterday — user,
  2026-12-19, Task 280 Q4–Q5), wired only into
  the restyled parts and the catalog (W5); the composition guard.
- `src/stores/locale-store.ts` and test; `src/app/layout.tsx` (`lang`).
- `src/lib/copy/`: the resource shape (one interface per module, a Korean
  and an English value per key) and the shared groups 공통 and 날짜 · 숫자 of
  `ko-copy.tsv`. A row moves only with a 확정 value; the task writes its
  English into the table's 영문 확정 column by SPEC Copy and Localization
  "English copy" (from the Korean's meaning, never the old 영문 원문; the
  names on screen) and asks the user only about the rows that rule cannot
  settle (Korean-first DECISION "English copy follows the Korean", user
  2026-12-14); other rows wait for their screen's phase. The existing
  English-only modules `src/lib/copy/feedback.ts` and
  `src/lib/copy/inbox-triage.ts` stay as they are; the new shape applies to
  the modules this task creates for the moved groups, and those two move in
  the phases that redraw their screens (plan fix at the start, user,
  2026-12-18). They are used only in the parts Tasks 281–282 restyle and
  in the catalog; today's screens keep their English until redrawn (W5,
  user 2026-12-14).
- The development language switch in the development state switch panel
  (`src/components/dev/state-switch-panel.tsx`), development only.
- The composition guard on every text field: the inventory at the task's
  start (today 27 field elements in 18 files — `scratch-modal`,
  `command-palette`, `items-pool`, `node-pool`, `archive-view`,
  `bit-detail-popup` (2), `chunk-pool` (2), `chunk-item`, `search-overlay`,
  `grid-explorer-search-results`, `hierarchy-explorer`, `breakdown-panel`
  (2), `date-first-deadline-picker` (2), `scratch-pool`, `create-bit-dialog`
  (5), `edit-node-dialog` (2), `create-node-dialog` (2) — and the implicit
  form submits of the create and edit dialogs, the quick capture, the
  Calendar layout and the Grid runtime) is listed in the work plan by field
  and Enter action; every field whose Enter submits, commits, moves focus or
  navigates gets the guard; a field with no Enter action is listed as not
  applicable with its reason.

**Dependencies:** Task 279.

**Authority:** SPEC [Copy and Localization](../../SPEC.md#copy-and-localization)
"Locale"; Korean-first DECISION (default language; round ②-가 4, 8, 9);
real-use DECISION "Visual stage bundle 1" (language); SPEC Architecture
Decision 17 (presentation preservation).

**Observable acceptance:** a new device opens with `<html lang="ko">`; the
resources hold the moved 공통 and 날짜 · 숫자 rows in Korean and English, shown from
Task 281 in the restyled parts and the catalog while today's screens keep
their English (W5, user 2026-12-14); the development switch shows English and back
without losing an open draft or selection; `'캠핑'을`, `'세금 신고'를`,
`'Grid'을(를)`, `'2025'을(를)` come from the helper; dates read `11월 28일`,
`2일 전 추가`, `오후 5:00` in Korean and the English forms in English; in
every listed field, Enter during Korean composition does nothing and the
Enter after composition acts once.

**Verification:** gate; unit tests for the helper's table (Hangul with and
without a final consonant, Latin, digit, symbol endings), the formatter in
both languages and the guard; one composition test per listed field (the
count from the inventory, every field named) plus the implicit form submits;
the agent's isolated-browser check of the language switch and draft
preservation; Korean and English checked with the development switch for the
strings this task moved; every moved row has its 영문 확정 value in the copy
table (the count in the ledger), and the rows the rule could not settle are
listed with the user's answers.

**Commit message:** `feat(locale): Korean first, copy resources, particles, dates and the composition guard`.

### Task 281: [x] Parts catalog: action and overlay parts

**Files and actions:**
- `src/app/dev/parts/`: pages per part group, every state its slots allow,
  Default light, the development language switch.
- `src/components/ui/button.tsx`, `input.tsx`, `textarea.tsx`, `dialog.tsx`,
  `alert-dialog.tsx`, `popover.tsx`, `tooltip.tsx` and tests: the new tokens
  and the fixed slots of DESIGN_TOKENS (button: `data-part="button"`,
  `data-variant` `normal`/`default`/`danger`, `data-small`, states; field
  and reason; dialog and alert `data-surface`, `data-tone`, `data-kind`;
  tooltip `data-surface="balloon"`, `data-tail`; the popover takes the new
  tokens only, its surface name coming with its first composite user); the
  strings they own from the resources, read through `useScreenCopy` (the
  screen-language boundary, SPEC Copy and Localization "Resources"), so today's
  screens keep their English.
- The hidden themes' CSS and theme-only test assertions of these parts are
  removed; behavior and role checks stay.

**Dependencies:** Task 280.

**Authority:** DESIGN_TOKENS Visual Stage Contract (fixed slots, parts
catalog); real-use DECISION "Part inventory" (tier 1); PLANNING_STANDARD
§5.4.

**Visual reference:** stage 1 (actions: button, field, reason) — board parts
in `#/create/default/bit-new`, `#/grid/default/home-qa-ask-esc`,
`#/trash/default/empty-dlg`, `#/launcher/default/find` (Default; 1920×960,
1024×768) = 4 × 1 × 2 = 8 comparisons; stage 2 (overlays: dialog, confirm,
popover, tooltip) — `#/task/default/open`, `#/task/default/deadline`,
`#/ideas/default/trash-confirm`, `#/account/default/signed`,
`#/calendar/default/week` (its key tip) = 5 × 1 × 2 = 10 comparisons.

**Observable acceptance:** the catalog shows each part in each state, and
the comparison tool's part runs show no difference left without a reason;
the parts carry their slots; today's screens that use them keep working.

**Verification:** gate; the comparison tool on every catalog part page at
1920×960 and 1024×768 (18 comparisons above); the user's two stage
judgments; the slot tests; the agent's isolated-browser check of every
catalog part page in Korean and English with the development switch (the
strings these parts own); the production-build marker check of Task 279
again; the mixed-screen check repeated on the screens
that use these parts (create Bit, create Node, edit Node, the account
dialog, the Bit popup) × 2 widths = 10 checks.

**Commit message:** `feat(parts): the parts catalog with action and overlay parts`.

### Task 282: [x] Parts catalog: menu, toast, status and date picker

**Files and actions:**
- `src/components/ui/dropdown-menu.tsx`, `src/components/feedback/app-toaster.tsx`
  (and the toast CSS), `status-icon.tsx`, `pending-loader.tsx`,
  `src/components/ui/calendar.tsx`, `src/components/shared/date-first-deadline-picker.tsx`,
  `src/components/ui/scroll-area.tsx` and tests: the new tokens and slots
  (menu `data-surface="menu"`, `data-part` `item`/`reason`, `data-dim`;
  toast `data-surface="toast"`, `data-tone`, `data-part` `close`; loader
  `data-part="loading"`); the toast keeps its place and behavior (the line
  timer and Undo come with the menus phase); catalog pages for each; strings
  and dates through the screen-language boundary (`useScreenCopy`,
  `useScreenLanguage` with the Task 280 formatter; SPEC Copy and Localization
  "Resources"), and a toast raised outside rendering takes the language from
  its caller, so today's screens keep their English.
- The hidden themes' CSS and theme-only test assertions of these parts are
  removed; behavior and role checks stay.

**Dependencies:** Task 281.

**Authority:** as Task 281.

**Visual reference:** stage 1 (menu, toast) — `#/menu/default/node-point`,
`#/menu/default/bit-danger`, `#/toast/default/restored`,
`#/toast/default/trash-one` = 4 × 1 × 2 = 8 comparisons; stage 2 (loader,
date picker, overflow) — `#/states/default/loading`, `#/task/default/deadline`,
`#/create/default/due-conflict`, `#/task/default/long` = 4 × 1 × 2 = 8
comparisons.

**Observable acceptance:** as Task 281 for these parts; a toast, a menu and
the date picker on today's screens keep their behavior.

**Verification:** gate; the comparison tool on every catalog part page at
1920×960 and 1024×768 (16 comparisons above); the user's two stage
judgments; the agent's isolated-browser check of every catalog part page in
Korean and English with the development switch; the production-build marker
check of Task 279 again; the mixed-screen check repeated on the screens that
use these
parts (Home Grid card menu, the Bit popup with its date picker, the create
Bit dialog's date picker, a toast on Home, the loading screen) × 2 widths =
10 checks.

**Commit message:** `feat(parts): menu, toast, status and date picker parts`.
