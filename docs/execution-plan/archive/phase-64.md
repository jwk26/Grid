# Phase 64 — Project icons and colours, the idea window

## Completion-time scope

Closed 2026-12-24. Tasks 300–302 and 306 are user-accepted (2026-12-24), in the
order 300, 306, 301, 302. App lane, on branch `phase-64/icons-idea-window`, beside
the DB lane's Phase 63, which merged first. No migration.

300: `pnpm lint` lets nothing in `src/` outside `src/hooks` import more than types
from the DataStore and its stores, but for tests, `src/lib/db/`, `session.ts` and
`state-switch.ts`; opening an item is a hook (`use-open-item.ts`).

306, added on 2026-12-24 from a trial in Task 300: `pnpm test` runs the code of
`src/` as the React Compiler compiles it; each idea has its own edit state; an open
editor on the Ideas page is left in the same way by another idea, a toast, the
launcher and the sidebar: typed text is saved first, and the same press goes on.

301: the board's 37 project icons and the 2×2 default, the icon picker's content as
a part (no product screen uses it before Phase 65), eight project colours, with any
other stored colour counted as the nearest of them; the launcher's rows show both.

302: the idea window in place of the Scratch capture modal, with the refusal line and
the question before text is lost as shared parts; quick add asks with the same part.

4 comparisons, two user visual judgments. mi-1, mi-2 and MI-1 closed; mi-3 to mi-6
have their rows in `Issues_Deferred.md`. Workflow trials: ledger, Close.

## Task contracts at close

App lane, branch `phase-64/icons-idea-window`, beside Phase 63. What the create and
edit windows need and no database change: a lint rule for the hook boundary, the
board's project icons with the picker as a part, the eight project colours, and the
idea window, with the refusal line and the question before text is lost as parts that
Phase 65 reuses. 1 scene (`create/scratch`). No migration.

**Task order:** 300 → 306 → 301 → 302. Only the order, but for 306, which follows from
300. Four tasks, two user visual judgments planned (301: 1, 302: 1), 4
comparisons.

### Shared rules for every Phase 64 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every
  task; the close runs both once, after merging `main`, holding the hold file.
- **Database:** no task edits `supabase/` or adds a `DataStore` method. A task that
  finds it needs SQL stops and reports to the user.
- **Hold file:** as "One local Supabase, one hold file" (`EXECUTION_PLAN.md`, bundle 4, "Lanes and
  phase waits"), for browser checks,
  comparisons, `expert` reviews and the user's window alike.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the hidden
  themes and dark mode are not checked. Each visual task names its answer key and runs
  the comparison tool before its user stage. Every new part is also checked in the real
  screen, in forced-colours mode and under reduced motion.
- **Drawings:** only the drawings themselves (paths and which face takes the colour)
  come from the board, as Grid's own assets (CLAUDE.md References); its components,
  CSS and class names do not.
- **Copy:** a task moves only the rows it names into the resources (Korean from 확정,
  English from 영문 확정, which the task writes into `ko-copy.tsv` by the English copy
  rule). A row the table lacks takes the user's chosen wording, or is set with the
  user, rendered. A task that moves or renames a pairing label fixes
  `scripts/visual-compare/maps/` in the same commit (Phase 57 mi-1).
- **Not touched here:** today's Create Node, Create Bit and Edit Node dialogs keep
  their look, their inline icons and their free colour field until Phase 65; the Grid
  cards keep Lucide's icons until the card family phase.
- **Production:** no migration, so the merge is the deploy. After it, a short check
  signed in: the launcher's rows show the new icons, an idea is saved and its toast's
  보기 opens it, no console error.

### Task 300: [x] A lint rule for the hook boundary

**Files and actions:**
- `eslint.config.mjs`: `src/components`, `src/app` and `src/stores` may import only
  types from `@/lib/db/datastore`, `supabase-store`, `supabase-calls`, `snapshot-store`
  and `supabase-client`; `connection`, `write-errors` and `write-failure`, which hold no
  data, stay allowed; tests are left out.
- `src/lib/open-item.ts`, `src/lib/feedback/create-toast.ts`,
  `src/components/launcher/launcher.tsx`, `src/hooks/use-create-item.ts` and tests:
  the one read left outside a hook (`getBit()` in `openItem`) moves into a hook that
  gives the function to its callers; the create toast gets it from the create owner.
  What opening does, and its order, stay as they are.
- What the rule finds beyond that is fixed when it is a line or two, otherwise shown to
  the user as an item.
- A trial, not a change of the gates: the component and hook tests run once on code
  compiled by the React Compiler, as the app is. The task reports how many fail and
  why, and how long it takes, with a recommendation; whether it joins a gate is the
  user's decision at the Finish, written into CLAUDE.md only then.

**Dependencies:** Phase 64's lifecycle gate.

**Authority:** CLAUDE.md Rule 2; PLANNING_STANDARD §6 "Hook API boundary"; Phase 61
mi-14.

**Visual reference:** none.

**Observable acceptance:** a component that calls `getDataStore()` fails `pnpm lint`
with a message that names the rule, and one that imports a type passes; 열기 on a
create toast and a task chosen in the launcher open as before, a task moved in another
tab at its present place.

**Verification:** gate; the rule proven by a file of each kind added and removed; the
tests of `openItem`, the toast and the launcher kept, and a test of a task moved
meanwhile; the agent's isolated-browser check of 열기 from Home, the Calendar and the
Ideas page with a leave question, and of a launcher result of each kind; the compiled
run's numbers in the ledger; PLANNING_STANDARD §6's line names the rule.

**Commit message:** `chore(lint): components import only types from the DataStore`.

### Task 306: [x] Tests on compiled code, the open editor on the Ideas page

Added on 2026-12-24 (user), from the trial of Task 300. It runs before Task 301; its
number is the next free one, not its place.

**Files and actions:**
- `vitest.config.ts`, `package.json` and the lockfile: `pnpm test` compiles the app's own
  files in `src/`, not the tests, with the React Compiler and the options that Next.js
  gives it, in place of the uncompiled run. Babel is a pinned development dependency of
  the project, not the copy inside Next.js. (+) One test that fails when the code it runs
  was not compiled.
- The 17 tests whose fakes differ from the real hooks (ledger, Task 300):
  `hierarchy-explorer`, `launcher`, `triage-workspace`, `breakdown-panel` and
  `status-announcement`. A fake tells React of its change, or gives a new object, as the
  real hook does; no check is dropped or weakened.
- MI-1: `src/hooks/use-scratch-breakdowns.ts`, `src/components/triage/triage-workspace.tsx`
  and tests: the holder of the "being edited" state takes the idea's id and keeps it, so
  that the compiled app makes one for each idea.
- mi-2: `src/hooks/use-triage-departure.ts` and what the ways out need
  (`breakdown-panel.tsx`, `scratch-pool.tsx`, `sidebar.tsx`), with tests: an open title or
  row editor is left in the same way wherever the focus is: typed text is saved first, and
  the same press then goes on by itself. Four ways out: another idea, 열기 on a toast, a
  launcher result, the sidebar. When the text cannot be saved, the page and the text stay
  (SPEC "Leaving an open editor"; user, 2026-12-24). (+) A reload or a closed tab with
  typed text in an editor asks first, as SPEC says. Not changed: the theme and
  language buttons and an idea's Move to Trash keep the editor open and unsaved.
- `CLAUDE.md` (Gates) and PLANNING_STANDARD: `pnpm test` runs the code as the React
  Compiler compiles it.

**Dependencies:** Task 300.

**Authority:** the user's decisions of 2026-12-24 and the advisory review (ledger, Task
300); Phase 61 mi-14 (tests on compiled code); PLANNING_STANDARD §6 "A late answer keeps
to what it was asked about"; SPEC's Inbox and Triage section.

**Visual reference:** none; no look changes.

**Observable acceptance:** on the Ideas page, after a title or a row is emptied and
another idea is pressed, a complete idea shows that it is complete, and Undo of a placed
item works; a title typed before a press on the theme button is not lost by any of the
four ways out; `pnpm test` passes on compiled code, and fails when Phase 61 MI-1's or this
MI-1's defect is put back, or when the compiling is taken out.

**Verification:** gate; the three failures above shown once each and taken back; tests of
each way out with the focus inside the editor and outside it, with typed, emptied and
unchanged text, a refused save, a conflict and offline; the agent's isolated-browser check
of MI-1 (title and row) and of mi-2 by the four ways; the time of `pnpm test` before and
after in the ledger, with the functions that the compiler skips.

**Commit message:** `test: run the unit tests on compiled code; fix(triage): one edit state per idea, no lost title`.

### Task 301: [x] Project icons, the icon picker as a part, the eight colours

**Files and actions:**
- `src/components/icons/project-icons.tsx` (or a folder) and tests: the board's 37
  drawings (`grid-final-board@d32fc5f`, `src/icons/default-node-icons.tsx`) and the
  2×2 default `Cells`, the chosen proposal B (`grid-final-board@956ef7a`,
  `src/icons/cells-candidates.tsx`, `b`), taken in as they are. One component takes a stored name
  and a colour and draws; a name without a drawing draws Folder and changes nothing
  stored. It reads the "Project icon set" setting (DESIGN_TOKENS), never a theme id.
- `src/lib/constants/node-icons.ts`: the picker's own list, `Cells` first and then the
  37 in the DECISION's order; the nine new names in Lucide's map, so that a card, which
  keeps Lucide's icons, can draw what the picker will offer. Today's four pickers (the
  three dialogs, the task window) keep today's names, and the dialogs' random default
  takes only an icon with a drawing, so that until Phase 65 a new project does not show
  Folder in the launcher.
- `src/components/ui/icon-picker.tsx` and tests: **the small window's content only** —
  the grid of eight in a row, one Tab stop with the arrow keys, `Home` and `End`,
  `Enter` or a click to choose, the chosen one marked, the name of the pointed or
  focused icon and the key hints in its foot. It takes a value and gives a choice; it
  opens nothing, saves nothing and stands in no window. **Not here:** the button that
  opens it, its popover, where it stands, `Esc` over a window, and any use in a product
  screen: Task 303.
- `src/lib/constants/color-palette.ts`, a pure `src/lib/utils/project-color.ts` and
  tests: the eight colours in the board's order, stored as today's HSL strings, and the
  nearest of them for any stored colour (perceived distance, lightness counted at a
  quarter: user, 2026-12-24, at the Finish; a tie takes the lower number).
- `src/lib/utils/default-project-look.ts` and tests: the next colour after the nearest
  of the last project's; `use-create-item.ts` as it is. Today's Create Node dialog takes
  its random colour from the eight.
- `src/components/launcher/launcher-row.tsx` and tests: the drawing in the tile, the
  tile painted by its number (`data-c`, always present) from `--node-color-1` to `-8`.
  The parent list has the same tile.
- `src/app/globals.css`, `src/app/parts.css`: the tokens and the parts, with their rows
  in DESIGN_TOKENS.
- Copy: the icon names 만들기-31 (기본), 만들기-33, 만들기-47 to 만들기-79, 만들기-85 and
  만들기-86, whose 제안 the user reads on the sheet and which then get a 확정; Folder's
  own name 만들기-87 (폴더).
- Catalog specimens of the icons and the picker; `maps/parts.json`.

**Dependencies:** Task 306.

**Authority:** DESIGN_TOKENS "Project icons", "Parts (Phases 64 and 65)" (the icon
picker), Theme presentation settings; SCHEMA `nodes` (`color`); SPEC Quick add (Default
look), Launcher (Rows); mockup DECISION "Node icons" and the default icon of
2026-11-24; real-use DECISION "Visual stage bundle 4".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1:
`#/create/default/node-icon` (the picker as a part), `#/launcher/default/open`,
`#/launcher/default/chip-parent` (Default; 1920×960) = 3 × 1 × 1 = 3 comparisons.
The 2×2 icon and the picker with the default first: proposal `#/options/b4-cells` (B) and
`#/create/default/node-cells`, by eye.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Launcher, Quick add.

**Observable acceptance:** the launcher shows 사이트 개편 with a drawn icon on its
colour's tile, and a project whose stored icon has no drawing with Folder; three
projects made by quick add in a row get three different colours of the eight; in the
catalog the picker is reached by one `Tab`, moves by arrows, names what it is on, and
`Enter` chooses it; the cards on Home look as before, but for a new project's colour.

**Verification:** gate; tests of the name-to-drawing rule (each of the 38, an unknown
name, an empty one), of the random default, of the picker (keys at each edge and in the short last row, one
Tab stop, the names in both languages), of the nearest colour (each of the eight, today's
ten, the demo's, white, black, a grey, a malformed string) and of the next colour (no
project yet, wrap-around, a colour outside the eight); the agent's isolated-browser
checks of the launcher and its parent list with the demo account, of quick add on Home,
of today's three dialogs opening and saving, and of a card with each of the nine new
names; the comparison tool on the 3 comparisons; the launcher, quick add and Home before
and after; `main` at 1024×768; forced-colours mode; Korean and English; the user's stage
judgment.

**Commit message:** `feat(icons): the board's project icons, the icon picker part and eight project colours`.

### Task 302: [x] The idea window

**Files and actions:**
- `src/components/quick-capture/` (`scratch-modal.tsx` gives way to the idea window),
  `quick-capture-overlays.tsx`, `src/stores/quick-capture-store.ts` and tests: the window
  of SPEC Quick Capture, "The idea window": the launcher's place and width, a veil, the
  focus held inside and given back to what had it, a task window under it included; one
  save for a held or repeated `Enter`; it closes when the server has answered. The
  success panel, its two buttons and the closing delay go with their tests. What a
  captured idea is, its registration (`use-inbox.ts`) and its selection on the Ideas page
  (`requestScratchSelection`, SPEC New capture) stay.
- **The refusal line**, a part in `src/components/ui/` with a catalog specimen: a reason
  that is announced when it comes and takes no space before. **The question before text
  is lost**, a part in `src/components/ui/`: the alert with a title, a body and two
  labels given by its window, the focus on the one that stays, the keys that answered it
  dropped. Quick add's own question uses it and behaves as before. Phase 65 reuses both
  and builds neither.
- `src/lib/feedback/create-refusal.ts`, `src/lib/copy/feedback.ts` and tests: the lines
  that this window needs in the device language, under their own keys: the account limit
  (만들기-94), an outcome that did not settle (as 알림-16), any other refusal (만들기-97); today's
  create dialogs keep their English lines until Phase 65.
- A small module that lets an open window be asked before 열기 or 보기 on a toast goes
  on (`create-toast.ts` asks it): with text it asks the question first, without text the
  window closes and the toast's action goes on. Phase 65's window registers with it.
- `showIdeaToast` after a save from here.
- `src/components/triage/triage-workspace.tsx` and test: the panel for an idea removed
  elsewhere takes no focus and does not count down while a window lies over it: the idea
  window, a create or edit dialog, or a question of theirs, never the panel itself, which is an
  `alertdialog` too and would be counted by `isLayerDrawn()` (today it
  takes the focus back whenever it leaves the panel, and goes on after 5 seconds).
- Copy: 만들기-7, 만들기-8, 공통-28; the refusal 만들기-94, 만들기-97 and 알림-16; the question
  만들기-99, 만들기-38, 만들기-40 and 공통-27 (취소); the placeholder and the accessible names,
  which the table lacks.
- `maps/grid.json`: `create/scratch`.

**Dependencies:** Task 301.

**Authority:** SPEC Quick Capture (The idea window), Scratch Pool (New capture), Toasts
(Create toasts), Feedback copy, Write feel; PLANNING_STANDARD §6 (a late answer keeps to
what it was asked about); real-use DECISION P4-6 and "Visual stage bundle 4"; ISSUE-16-02;
Phase 60 mi-14 and mi-26; Phase 61 mi-5 and mi-6.

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/create/default/scratch`
(Default; 1920×960) = 1 comparison. The refusal line and the question: proposal
`#/create/default/refused-idea`, `#/options/b4-refusal` (A) and `#/options/b4-discard`, by eye.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Quick
Capture.

**Observable acceptance:** `+` → 아이디어 opens a one-line window near the top; 세탁소에서 옷
찾아오기 and `Enter` close it with "'세탁소에서 옷 찾아오기'를 아이디어에 적었어요" and 보기,
which opens it on the Ideas page; a forced refusal leaves the window and the text with a
line under it; `Esc` with text asks 이 아이디어를 버릴까요?, 취소 returns to the text; 201 letters show why
nothing is saved; opened over a task window and closed, the focus is on that window; a
step back changes the page and leaves the window with its text; closed while the save
runs, it asks nothing and the toast tells the outcome.

**Verification:** gate; tests of each way in (`+`, the launcher's `Enter`) and out (`Esc`,
a press outside, a toast's 열기 and 보기, a sign-out), with and without text, of composition's
`Enter`, a held and a doubled `Enter`, of each answer (made; the account limit, which the
state switch cannot force; refused; unknown with `kept` true, false and unsettled;
offline), of an answer after the window closed, with nothing asked while a save runs, and
of the selection on the Ideas page after a capture (page mounted, an open editor, another
page), of an idea removed elsewhere under the open window (the focus stays, the panel's time stands
still, and both start once the window is closed), and of 보기 with text in the
window and an open editor on the page; tests of the two parts;
quick add's question unchanged; the agent's isolated-browser checks of each observable
line on Home, a Node's Grid, the Ideas page, the Calendar and Trash, over a task window and
with the launcher closed into it; the focus never leaving the window by `Tab`; `Cmd+K`
doing nothing over it; Back on the production build (Phase 48 mi-3); Hangul typed with real
composition events; the comparison tool on
the 1 comparison and `main` at 1024×768; the `+` surface and quick add's question before
and after; forced-colours mode and reduced motion; Korean and English; the user's stage
judgment.

**Commit message:** `feat(capture): the idea window, with the refusal line and the question before text is lost`.
