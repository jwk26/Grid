# Phase 60 — Menus and Grid keyboard

## Completion-time scope

Closed 2026-12-23. Tasks 285–290 are user-accepted (2026-12-22 to
2026-12-23). App lane, on branch `phase-60/menus-grid-keyboard`, with no
phase beside it and no migration. The toast with Undo or Retry, the line
timer and the Undoing state, a close on every toast, and a folded stack as
wide as its front toast (285; Phase 57 mi-10); Move to Trash without a
confirmation from every entry, with one owner of the move and its Undo, the
count of what is inside a Node, and every toast closed when the account is
left (286; Phase 51 mi-1's test); one menu per item kind and state, by
right-click, the card's `…` or a held touch, with Edit, Move to Archive (a
Node only) and Promote in it (287; ISSUE-19-01, Phase 57 mi-5); the Grid as
one Tab stop with arrow keys, `Enter`, `Delete`, the menu keys (`Ctrl+Enter`
too) and a `Space` drag that moves cell by cell (288); the empty cell's menu
by pointer and by key, edit mode, its Pencil and the create chooser gone, and
a late answer kept to the dialog that asked (289); the task window's menu,
one `Esc` for one layer, typed text kept until its save is answered, the
built-in entries' Open menu without "Remove from L0 Grid", and the Trash
confirmations in the device language (290). Eight user visual judgments, as
planned (four passed at the first judgment), and 48 comparisons. Deferred:
mi-1 to mi-3 (toast stack, kept as they are), mi-6, mi-9, mi-14, mi-16,
mi-17, mi-18, mi-24, mi-26, mi-29, mi-32 to mi-35 and mi-37 to mi-41; rows,
each with its phase, in `Issues_Deferred.md`. Workflow trials: ledger, Close.

## Task contracts at close

App lane, branch `phase-60/menus-grid-keyboard`. One menu per item kind and
state, opened by right-click, the card's `…`, the keyboard or a touch press;
the Grid as one Tab stop with arrow keys; edit mode retired; Move to Trash
without a confirmation, with an Undo toast and the line timer. 43 scenes
(PROMOTION_MAP §5: `menu/*` 32, `grid/*-focus` 5, `task/menu`,
`task/promote-long`, `task/promote-deep`, `toast/trash-one`,
`toast/trash-many`, `toast/undoing`). No migration.

**Task order:** 285 → 286 → 287 → 288 → 289 → 290, each waiting for the one
before: 285's toast serves 286's Undo; 286's Move to Trash serves the menu
row of 287; 287's menus serve 288's keyboard opening; 288's empty-cell stops
serve 289's empty-cell menus; edit mode goes (289) only once Edit, Move to
Trash and the empty-cell create are in menus; 290 puts the same parts into
the task window, the sidebar and Trash. Six tasks, eight user visual
judgments planned (285: 1, 287: 2, 288: 2, 289: 1, 290: 2), 48 comparisons.

### Shared rules for every Phase 60 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge`
  on every task; the close runs both once under the Local Supabase rule,
  after merging `main`.
- **Database:** no task edits `supabase/` or adds a `DataStore` method (Task
  286 changes only how the store reports an existing restore's unknown
  outcome; Task 287 does the same for the promotion, user, 2026-12-22); every write is an existing one (`softDeleteNode`/`Bit`, `restoreNode`/`Bit`,
  `archiveNode`, the completion toggle, `promoteBitToNode`, the create
  dialogs). A task that finds it needs SQL stops and reports to the user.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the
  hidden themes and dark mode are not checked. Visual tasks name their answer
  key (`grid-final-board@d32fc5f`, routes `#/<screen>/<theme>/<state>`) with
  the multiplied total and run the comparison tool on the stage's scenes
  before every user stage (Task 285's stage and Task 290's stage 1 have
  fewer than 5 scenes: small surfaces taken whole); scenes drawn at 1920 only are compared at
  1920 ("board at 1920"), and `main` is checked at 1024×768 for overflow
  where the board has no 1024 drawing. Every new or changed part is also
  checked in the real screen and in forced-colours mode for its hot, open
  and focus states. Later decisions beat earlier drawings
  (§5.4): the Bit menu has no Archive, the Node menu no Add to Favorites (user,
  2026-12-21), the single-item toast names the item; each comparison lists
  such differences with their reason.
- **Mixed, not broken (R4):** a stage that changes a part used on today's
  screens shows the screens of its task's mixed-screen list before and
  after; a finding that blocks use is fixed in that task with the smallest
  change, one that only looks awkward goes to the ledger for the phase that
  redraws the screen.
- **Hidden themes:** a task removes the hidden themes' CSS and theme-only
  test assertions of the parts it rebuilds, keeping behavior and role checks
  without a theme (DECISION "Visual stage bundle 1" (B)).
- **Copy:** a task moves only the rows it names into the resources (Korean
  from 확정, English from 영문 확정, which the task writes into
  `ko-copy.tsv` by the English copy rule and shows the user only where the
  rule cannot settle it); a string the table lacks is set with the user under
  #14. **Phase 57 mi-1 (user, 2026-12-20):** a task that moves a string of
  today's screens into the resources fixes `scripts/visual-compare/maps/grid.json`
  in the same commit, so the map still finds the element.
- **Comparison maps:** each visual task adds its scenes to
  `scripts/visual-compare/maps/grid.json` or `parts.json` with the steps that
  reach each state (the maps hold none of Phase 60's scenes today); Task 287
  gives `scripts/visual-compare/run.mjs` a right-click step, which the tool
  lacks.
- **Language:** the menus, the toasts and the confirm windows Phase 60 draws
  show the device language through the screen-language boundary placed at
  the overlay (`RedrawnScreen` around the menu or confirm content; the
  device language passed to `showToastIn`), even over a screen not yet
  redrawn (SPEC Copy and Localization; DECISION "Visual stage bundle 2").
  Accessible names and tooltips on cards and cells (a card's `…`, an empty
  cell's place) follow the screen language instead, English until the card
  family phase, with their Korean rows written now (D4).
  Every task that moves copy checks Korean and English with the development
  switch.
- **Phase 55 mi-1:** a task that rewrites a component carrying a Phase 55
  `eslint-disable-next-line` (Tasks 286, 289 and 290 rewrite
  `grid-runtime.tsx` and `bit-detail-popup.tsx`) removes that disable and
  checks the component in the browser, since the React Compiler then starts
  compiling it.
- **Checks:** the agent runs every functional check in the isolated
  Playwright browser on local Supabase, seeded by `scripts/dev-fixtures/`
  (`board-data.js` for comparisons, `inbox-triage.js` for flows, `drag.js`
  for drags); failures and unknown outcomes are forced with the development
  state switch's injections (`softDeleteNode`/`Bit`, `restoreNode`/`Bit`),
  armed last. User visual checks happen in the prepared window (CLAUDE.md Test
  data). The ledger counts the user visual judgments and the first-judgment
  pass rate (§5.4).
- **Review:** trial #8 above; an `expert` review of every task's work plan
  before the go-ahead, of every logic stage and of every task's finish before
  acceptance.
- **Production:** no migration, so the merge is the deploy. After the merge,
  a short production check signed in, without writing: Home and a Grid load,
  a card's menu opens by right-click and by `…` and closes with `Esc`, the
  Grid takes Tab and the arrow keys, no Pencil shows, and no console error
  appears; the session that merges records it.
- **Daily-use findings:** a bug the user finds in real use during the phase
  goes into the Phase 60 ledger; the user decides by its size whether it joins
  this phase or is deferred.
- **Deferred items it owns (`Issues_Deferred.md`):** ISSUE-19-01 closes in
  Task 287 (R9's `…`); Phase 57 mi-10 closes in Task 285; Phase 57 mi-5 closes
  in Task 287 with SPEC's reason (an overlay renders only when opened, and no
  Phase 60 surface is server-rendered); Phase 57 mi-1 stays a standing rule
  (above); Phase 57 mi-9: the Grid's Move to Trash confirm leaves in Task 286,
  the rest stays with the card family and task window phases (DESIGN_TOKENS
  "Parts (Phase 60)"; the row's "the Grid phase" is updated to say so at the
  close); Phase 55 mi-3 stays deferred (the empty-cell create still opens the
  dialog that says "first empty cell"); Phase 55 mi-1 as above.
- **Next.js advisory:** a Next.js security advisory published while Phase 60
  is open is read when it comes and recorded in one ledger line by the test
  in [Phase 59](../../EXECUTION_PLAN.md#phase-59--nextjs-security-release-only-if-needed).

### Task 285: [x] The toast with Undo and the line timer

**Files and actions:**
- `src/components/feedback/toast-part.tsx`, `app-toaster.tsx`, the toast CSS
  in `src/app/parts.css`, and tests: the action button inside the toast
  (`data-part="button"` in `[data-surface="toast"]`, the board's lime Undo),
  the line timer (`data-part="timer"`, one shared part: Default a rounded 3px
  line in the colour of the text where it sits, shrinking over 6 seconds, not
  moving under reduced motion), the Undoing state (the loader, no buttons,
  the timer stopped), the success toast's close as the board draws it, and
  the folded stack's look settled with the user on a rendered stack (Phase 57
  mi-10). The toaster places the stack through the "Toast place" setting,
  whose Default value (top-left of the working area) this task writes
  (DESIGN_TOKENS Theme presentation settings).
- `src/lib/feedback/toast.tsx` and tests: a row may carry an action (label,
  handler) and an Undoing state; a toast with an action stays 6 seconds,
  shows the line timer, stops it while paused (hover, focus, hidden tab) and
  never merges with another; an inform-only toast keeps its close and no
  timer; the helper exposes the toast's id so a caller can switch it to
  Undoing and close or replace it.
- `src/lib/copy/feedback.ts`: the toast part's own strings for the action and
  the Undoing state (알림-1 되돌리기, 알림-4 되돌리는 중…; 공통-33 is the same
  되돌리기 already in `common.ts`) in Korean and English.
- `src/app/dev/parts/menus/menus-catalog.tsx`: specimens of the toast with
  Undo, with Retry, Undoing, and the folded stack; the "raise into the stack"
  buttons gain an Undo toast, so the real `sonner` stack is checked before
  Task 286 gives it a caller.
- DESIGN_TOKENS token table: rows for the timer, the action button and the
  folded stack, measured on the probes below. `scripts/visual-compare/maps/parts.json`:
  the new toast pieces.

**Dependencies:** Phase 60's lifecycle gate.

**Authority:** SPEC Toasts (Phase 60 lines); DESIGN_TOKENS "Parts (Phase 60)"
(the toast with an action, the folded stack, Toast place); mockup DECISION
"Inbox changes to main" (line timer, 6 seconds); Phase 57 mi-10.

**Visual reference:** stage 1 — `#/toast/default/trash-one`,
`#/toast/default/trash-many`, `#/toast/default/undoing` (Default; board at
1920) = 3 × 1 × 1 = 3 comparisons, the catalog specimens against the
board's toasts; plus the folded stack in the real stack (no board drawing:
shown as a proposal).
Copy: 알림-1, 알림-4 · Tokens: DESIGN_TOKENS Visual Stage Contract ·
Behavior: SPEC Toasts.

**Mixed-screen list (R4):** a restore success toast on the Trash page, the
rolled-back move failure toast on a Node's Grid, the offline warning toast on
Home × 1920×960 and 1024×768 = 6 pictures before and after.

**Observable acceptance:** in the parts catalog, a toast with Undo shows the
lime Undo button and a line that shrinks over 6 seconds and stops while the
pointer is over the stack; pressing Undo turns it into "되돌리는 중…" with the
loader and no buttons; two Undo toasts raised one after the other stay two
toasts; an inform-only toast shows its close and no line; with reduced motion
the line does not move; today's toasts keep working with the success close.

**Verification:** gate; helper tests (action rows, 6 seconds, pause and
resume of the timer, no merge for action rows, the Undoing switch, inform-only
rows unchanged, the language kept with the toast); part tests for the slots;
the comparison tool on the 3 comparisons at 1920×960 and the catalog page at
1024×768 for overflow; the real `sonner` stack raised from the catalog
(computed font, width and folded look of the real toasts, not only the
specimens); forced-colours mode for the action button's hot and focus states
and the close; reduced motion; Korean and English with the development
switch; `Alt+T` focusing the stack with the Undo toast and stopping its
timer; the 6 R4 pictures; the user's stage judgment (1).

**Commit message:** `feat(toast): the Undo toast with the line timer`.

### Task 286: [x] Move to Trash with Undo

**Files and actions:**
- One owner for every Move to Trash (a hook such as
  `src/hooks/use-move-to-trash.ts`, used by `use-grid-actions.ts` and
  `use-bit-detail-actions.ts`) and tests: hides the item at once (Write feel
  group 2), raises the toast when the server confirms, with the count, and
  runs Undo, by SPEC Move to Trash and Undo: 알림-2 for an item with nothing
  live inside, 알림-3 with `{n}` from a pure counting function in
  `src/lib/utils/` (live Nodes and Bits at every depth that go with it, from
  the snapshot before the move; Chunks and items already in Trash or Archive
  not counted); after an unknown outcome, by `WriteOutcomeUnknownError.kept`
  (`true` the Undo toast, `false` the rolled-back failure toast, unsettled no
  toast and no restore by the app). Undo calls `restoreNode`/`restoreBit`,
  switches the toast to Undoing, closes it on success, and compares the
  restored row's cell with the cell the item kept in Trash to raise the
  "went to the nearest free cell" toast; failures: `grid_full` 휴지통-11 with
  no Retry, another failure 휴지통-4 with 재시도 (상태-2) and the line timer,
  with no answer the toast stays Undoing until the snapshot refetch settles
  (back: closed, with the nearest-free-cell toast if the cell changed; still
  in Trash: 휴지통-4 with 재시도; a refetch that settles nothing, failed or
  answered while the request was still open: closed with nothing);
  offline, the offline toast and the toast back to the button that was pressed (Undo or 재시도),
  starting a new 6 seconds with its line timer (user, 2026-12-22); never
  resent (D3); an item no longer in the snapshot sends nothing and closes the
  toast (user, 2026-12-22). The owner refuses a built-in Node
  before any write (D2).
- `src/lib/db/supabase-store.ts` and tests: a restore (a group 3 command)
  with an unknown outcome waits for the snapshot refetch, as group 2 writes
  do, and throws `WriteOutcomeUnknownError` carrying whether the item came
  back (`kept` judged from the base row: live `true`, in Trash or gone
  `false`, unsettled `null`); it never resends and adds no `DataStore`
  method. The Trash screen's own restore (`trash-group.tsx`) reads nothing
  new and keeps today's toast until the Trash phase, with two known effects:
  its Restore button stays busy until the refetch settles (not only until the
  timeout), and an item that did come back still shows today's "Couldn't
  restore" message.
- `src/components/grid/grid-view.tsx` and `src/hooks/use-dnd.ts`
  (`DragActiveItem`): a Node card's drag data carries its built-in flag
  (today it carries no `systemRole`), and `src/components/layout/sidebar.tsx`
  shows no "Drop here to delete" target while a built-in card is dragged
  (D2).
- `src/components/layout/grid-runtime.tsx`: the edit-mode delete X and the
  sidebar's "Drop here to delete" target move the item to Trash directly
  through the owner (no dialog); `src/components/grid/delete-confirm-dialog.tsx`
  and its uses are removed. The Phase 55 mi-1 disables of `grid-runtime.tsx`
  in the code this task rewrites go.
- `src/components/bit-detail/bit-detail-popup.tsx`: the window's Move to
  Trash goes through the owner (the window closes at once, as today; the
  toast follows the confirmation); the Scratch exception stays. Its Phase 55
  mi-1 disables in the rewritten code go.
- `src/lib/copy/feedback.ts`: the rows this flow raises move into Korean and
  English (알림-2, 알림-3, 휴지통-4, 휴지통-11, 상태-2, the rolled-back trash
  row, and the new "nearest free cell" row set with the user after 휴지통-7);
  `ko-copy.tsv` 영문 확정 for them; `scripts/visual-compare/maps/grid.json`
  where a moved string was a pairing label.
- `src/lib/feedback/write-failure-toast.ts`: the rolled-back trash toast,
  which the store raises, is raised with the device language (`showToastIn`)
  under its own row key, so it never merges with today's English
  rolled-back rows.
- `src/lib/dev/state-switch.ts`: a restore injection can also answer
  `rejected` with `not_found`, so "another failure" can be forced (today only
  `grid_full`).

**Dependencies:** Task 285.

**Authority:** SPEC Move to Trash and Undo, Write feel, Toasts; real-use
DECISION P2-5 and "Visual stage bundle 2"; mockup DECISION "Trash, bundle 9"
(Undo and failures); SCHEMA Hook 5 (a restore brings back only what went to
Trash together).

**Visual reference:** none of its own (behavior; the toast was judged in
Task 285). Copy questions (the rolled-back trash row, the nearest-free-cell
row) go to the user with the toast rendered at a URL (#14).

**Observable acceptance:** with edit mode on, the X on a Bit titled 보고서
makes it vanish with no dialog and a toast "'보고서'를 휴지통으로 옮겼어요 ·
되돌리기" appears (the particle chosen by the helper); a Node with 3 items inside gives "'<title>' 외 3개를 휴지통으로
옮겼어요"; Undo shows "되돌리는 중…" and the card returns to its cell; if
another card took that cell meanwhile, the card returns to the nearest free
cell and a toast says so; dropping a card on "Drop here to delete" and Move to
Trash in a Bit's window behave the same; a forced restore failure shows
휴지통-4 with 재시도, a full Grid shows 휴지통-11 with no Retry; a forced
unknown outcome that the refetch shows as kept gives the Undo toast, one
shown as not kept brings the card back with the failure toast, and an
unsettled one shows nothing and the app restores nothing; an Undo with no
answer stays "되돌리는 중…" until the refetch, then closes (card back) or
shows 휴지통-4 with 재시도 (still in Trash); Undo while offline shows the
offline toast and the Undo button again with a new 6 seconds; dragging the 아이디어 card shows no
"Drop here to delete" target.

**Verification:** gate; unit tests of the counting function (nested Nodes,
Bits, Chunks not counted, items already in Trash or Archive not counted) and
of the owner (toast only after confirmation; failure rollback with no Undo
toast; unknown outcome with `kept` true, false and unsettled; Undo success in
the old cell and in another cell; `grid_full`; another failure with Retry;
Undo never resent; the Undo toast not merged; an offline Move to Trash shows
only the offline toast, the item staying and no Undo toast; the particle
helper's choice in both toast rows; Undo with no answer settled by the
refetch as back, still in Trash and unsettled; Undo offline, with the new 6
seconds; a built-in Node
refused before any write); store tests of the restore's unknown outcome
(`kept` true, false and null; never resent); a regression check that the
Trash screen's restore with an unknown outcome shows the same toast as today,
after the refetch, its Restore button busy until then; the target absent while a built-in card is
dragged; the agent's isolated-browser checks of
each observable line on local Supabase, with the development state
switch's injections on `softDeleteNode`/`Bit` and `restoreNode`/`Bit` (armed
last), Undo pressed after navigating to another page, Undo pressed with the
create dialog open and with a card's `⋯` menu open (Undo runs, both stay open
and the dialog keeps its typed text; Task 285's advisory review), Move to Trash from a
window opened on the Calendar with Undo putting the Bit back in its Grid,
and the Scratch exception in a Scratch's window; the browser check of `grid-runtime.tsx` and
the Bit popup after their Phase 55 mi-1 disables are removed (Grid create,
moves and confirmations; the popup's fields); Korean and English with the
development switch for every moved row.

**Commit message:** `feat(trash): Move to Trash without a confirmation, with Undo`.

### Task 287: [x] Card menus opened by pointer

**Files and actions:**
- A pure menu model (for example `src/lib/menus/item-menu.ts`) and tests: the
  rows of each kind and state of SPEC Item menus and Grid keyboard (Node, Bit
  active, Bit complete, built-in Node, empty cells, the task window, a
  trashed item), with the dimmed rows and their reasons (Promote: title over
  100, 메뉴-16 with `{n}` 100; parent at level 2, 공통-34); no Archive for a
  Bit; Add to Favorites absent until the sidebar phase.
- `src/components/ui/context-menu.tsx` (new, Radix context menu) and
  `src/components/ui/dropdown-menu.tsx`, with tests: one menu content
  rendered by both on the menu part's slots, with an icon on every row and
  the faint key chips `↵` and `⌫`; one menu open at a time.
- A card menu component (for example `src/components/grid/item-menu.tsx`)
  and `src/components/grid/node-card.tsx`, `bit-card.tsx`, `grid-view.tsx`
  and tests: right-click opens the menu at the pointer (no browser menu over
  cards); the `…` entry (`data-part="more"`, 24×24px, hidden at rest, shown on
  pointer, focus, while its menu is open and while its loader runs; pressed
  only while the menu it opened is open, right-click and keyboard leaving it
  unpressed as the board draws; on a layer that does not move with the lift; the pointer moving to it keeps the card's pointer
  state) opens it under the `…`, right edges aligned; the menu moves inside
  the window. A built-in card still on a Grid mounts the Open-only menu the
  same way. The `inbox-explorer` presentation of the shared cards shows no
  `…`, opens no menu and takes no part in Phase 60's keyboard rules (SPEC
  Direct Archive, Task 169), with a regression test.
- `src/app/(grid)/page.tsx`, `src/components/layout/node-grid-body.tsx` (the
  Edit Node dialog's hosts, fed by the menu's Edit instead of the edit-mode
  click) and `src/components/bit-detail/bit-detail-popup.tsx` (the small
  intent that focuses the title field). The rows run the existing actions: Open; Edit (a Node the Edit
  Node dialog; a Bit its task window with focus in the title field, through
  a small intent the popup reads); Mark as complete / active; Promote
  (server-confirmed: the menu closes at once, the card's `…` shows the loader
  and stays visible while it runs, and the card is busy until the answer: its
  menu does not open again, it does not start a drag, and Task 288's
  `Delete`/`Backspace` will do nothing on it; D1);
  Archive (a Node only); Move to Trash (Task 286's owner). Today's Archive-only card menu
  goes. Until Task 289 the menus stay hidden in edit mode, as today's does.
- Touch: first, a short check that the drag library's touch drag and the
  menu can share the press (SPEC: hold lifts; a release that never passed
  5px opens the menu; a move drags), covering Radix's own touch long-press
  on the context menu and the browser's `contextmenu` event on a long press;
  if they cannot, the task stops for the user, the fallback on record being
  the `…` shown at all times where there is no hover. Touch emulation does not
  reproduce a real device: the user confirms on a touch device if one is at
  hand, otherwise the ledger records the limit.
- The Unavailable Grid's close list includes an open menu (SPEC Unavailable
  Grid); an open menu stays a layer of the dialog layer in the `Esc` order
  (`isDialogLayerOpen` in `grid-runtime.tsx` already counts `[role="menu"]`).
- Copy: 공통-2, 5, 6, 42, 4 (in `common.ts` since Phase 57), 메뉴-10,
  메뉴-16, 공통-34; the Node menu's Archive label and the `…`'s accessible name
  (공통-17 has no 확정) set with the user; `ko-copy.tsv` 영문 확정 for the rows
  moved here. The card menu's old label (`{title} options`) is no pairing key
  in `grid.json`; `More options` there is the task window's `…` (Task 290).
- Catalog specimens of each menu kind; `parts.json` entries.

**Dependencies:** Task 286.

**Authority:** SPEC Item menus and Grid keyboard (one menu per kind, what
each row does, opening); DESIGN_TOKENS "Parts (Phase 60)" (menu rows, the `…`
entry); real-use DECISION P2-2, P2-4, "Unavailable actions", "Promote to
Node", "Visual stage bundle 2"; mockup DECISION "Card menu entry, R9", "Menus
and toasts, bundle 4", "Archive, R18". ISSUE-19-01 closes here.

**Visual reference:** stage 1 (what each kind shows) —
`#/menu/default/node-point`, `node-danger`, `bit-point`, `bit-danger`,
`bit-done-point`, `bit-done-danger`, `promote-long`, `promote-deep`
(Default; board at 1920) = 8 × 1 × 1 = 8 comparisons; stage 2 (where it
opens) — `#/menu/default/open-right`, `open-dots`, `span-s1-dots`,
`span-s2-dots`, `span-s3-dots`, `span-s4-dots` (Default; board at 1920) =
6 × 1 × 1 = 6 comparisons. The span scenes compare the menu's place against
the `…` on today's one-cell Bits; the card's width stays a difference until
the Bit span (card family phase). Kept differences: no Archive in the Bit
menu, no Add to Favorites in the Node menu.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior:
SPEC Item menus and Grid keyboard.

**Mixed-screen list (R4):** a Home Node card and a Node's Grid Bit card at
rest, with the pointer over them (the `…`) and with the menu open ×
1920×960 and 1024×768 = 12 pictures before and after (before: today's
Archive-only `…`).

**Observable acceptance:** right-clicking a Node card shows 열기 · 수정 ─
아카이브(the label set with the user) · 휴지통으로 이동 at the pointer, the
last in red; a Bit card's menu shows 열기 · 수정 · 완료로 표시 · 프로젝트로
올리기 ─ 휴지통으로 이동 with no 아카이브, and 완료 취소 on a complete Bit;
a Bit with a 101-character title shows 프로젝트로 올리기 dimmed with "제목을
100자 이하로 줄여 주세요", and a Bit in a level 2 Node's Grid with "이미 가장
깊은 층이에요", and pressing either does nothing; pointing at a card shows its
`…`, which opens the same menu under it; each row does its action; on a
touch screen at 1024px a press released in place opens the menu and a press
moved drags the card.

**Verification:** gate; model tests (every kind and state, dimmed reasons,
no Archive for a Bit, no Favorites row); component tests (right-click, the
`…`, one menu at a time, `Esc` returning focus to the `…` or the card,
dimmed rows focusable and inert); the comparison tool on the 14 comparisons
at 1920×960 and `main` at 1024×768 for overflow; the agent's isolated-browser
checks of each row's action on local Supabase (Promote under a slow answer:
the menu closed, the loader in the visible `…`, the card's menu not opening
by right-click or `…` and the card not dragging until the answer; after a
right-click the `…` shows unpressed; under reduced motion the loader in the
`…` does not turn; Archive hiding the Node, Mark as complete, Edit on a Node and on a
Bit); the menu closing when the Unavailable Grid appears; `Esc` with the
breadcrumb shown closing only the menu; a touch emulation check (Playwright
`hasTouch`: a press released in place opens the menu, a press moved past 5px
drags); forced-colours mode for the rows' hot, focus and dimmed states and
the `…` pressed state; reduced motion (the menu opens and the `…` shows
without animation); the built-in card's Open-only menu and the Explorer
cards' absence of a menu; Korean and English with the development switch;
the 12 R4 pictures; the user's two stage judgments.

**Commit message:** `feat(menus): card menus by right-click and the card's … entry`.

### Task 288: [x] The Grid keyboard

**Files and actions:**
- A pure movement function (for example `src/lib/utils/grid-roving.ts`) and
  tests: the arrow keys over the 18×9 cells, empty cells included, the focus
  staying at an edge, the last focused cell of the page remembered, the
  top-left cell first; a multi-cell Bit as one stop is written against a
  span argument the card family phase will fill (today every Bit holds one
  cell).
- A roving-focus hook (for example `src/hooks/use-grid-roving-focus.ts`) and
  `src/components/grid/grid-view.tsx`, `grid-cell.tsx`, `node-card.tsx`,
  `bit-card.tsx`, with tests: the Grid is one Tab stop (one stop at
  `tabIndex` 0, the rest −1; the drag library's own `tabIndex` on each card
  gives way); a card's stop is its outer focusable, one element per card, and
  the card's inner button, its `…`, the overdue overlay's buttons and the
  Newly Undo slot take `tabIndex` −1 (the `…` is reached by `Shift+F10` or the
  pointer); each stop has an accessible name (a card its title; an empty
  cell its place, wording set with the user); the focus ring (one ink
  line after a gap) on a card or a cell, drawn above neighbouring cards, the focused card
  showing its `…`; the focus staying on the cell when its card leaves.
- Keys on a focused card: `Enter` opens it (the Bit card's own handler is no
  longer swallowed); the context-menu key, `Shift+F10` or `Ctrl+Enter` (user, 2026-12-23) opens its menu under
  the card, left edges aligned, focus on the first row; `Delete` or
  `Backspace` moves it to Trash through Task 286's owner (nothing on a
  built-in card or on a busy card, a Promote waiting: D1). On a focused empty cell the keys arrive with Task 289.
- `src/hooks/use-dnd.ts`: the keyboard drag starts with `Space` only
  (`keyboardCodes.start`); while a card is dragged the arrow keys move the
  drag and the roving focus stands aside; `Esc` cancels the drag only; after
  the drop the focus is on the moved card.

**Dependencies:** Task 287.

**Authority:** SPEC Item menus and Grid keyboard (Grid keyboard, keyboard
drag, opening by keyboard), Architecture Decision 12; real-use DECISION P2-4
and shared rule 2; DESIGN_TOKENS "Parts (Phase 60)" (the focused stop).

**Visual reference:** stage 1 (the focused stop) —
`#/grid/default/home-cell-focus`, `home-node-focus`, `project-bit-focus`,
`project-cell-focus`, `project-node-focus` (Default; 1920×960, 1024×768) =
5 × 1 × 2 = 10 comparisons; stage 2 (menus opened by keyboard) —
`#/menu/default/node-keys`, `bit-keys`, `bit-done-keys`, `promote-keys`,
`open-keys`, `span-s1-keys`, `span-s4-keys` (Default; board at 1920) =
7 × 1 × 1 = 7 comparisons (`span-s4-keys` as in Task 287; `node-keys`
focuses the Favorites row the Node menu does not have yet: a kept
difference).
Copy: the empty cell's accessible name (set with the user) · Tokens:
DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Item menus and Grid
keyboard.

**Mixed-screen list (R4):** (Home with the focus on a card, Home on an empty
cell, a Node's Grid on a card, a Node's Grid on an empty cell, a Grid where a
wide Bit card covers part of the next cell with the focus on that cell) × 2
widths (1920×960, 1024×768) = 10 pictures before and after.

**Observable acceptance:** on Home one Tab from the last sidebar control (on
a Node's Grid, after the breadcrumb's segments) puts the focus on the Grid's
top-left cell with the ink ring; the arrow keys move it cell
by cell over empty cells and cards and stop at the edges; Tab out and back
returns to the same cell; `Enter` on a Node card opens its Grid and on a Bit
card its window; `Shift+F10` or `Ctrl+Enter` on a card opens its menu under it with the
first row focused; `Delete` or `Backspace` on a Bit card sends it to Trash
with the Undo toast; `Space` starts a keyboard drag, the arrows move it,
`Space` drops it and the focus is on the moved card, `Esc` cancels it; a
cell partly under a wide Bit card is still a stop and its ring shows.

**Verification:** gate; tests of the movement function (every direction,
edges, memory, first entry) and of the hook (one `tabIndex` 0, the drag's
`tabIndex` overridden, focus kept on the cell after a card leaves); keyboard
paths in the agent's isolated-browser checks (Tab, the four arrows, the
context-menu key, `Shift+F10`, `Ctrl+Enter`, `Enter`, `Delete`, `Backspace`, `Esc`, a
`Space` keyboard drag and its edge with the roving focus, `Esc` during the
drag); where the focus goes after an Undo by keyboard: `Delete` on a card,
`Alt+T`, Tab to Undo, `Enter`, checked while undoing, once the card is back
(in its cell, and in another cell when its own was taken) and with a second
toast still showing (user, 2026-12-22); `Delete` and `Backspace` doing nothing
on a card whose Promote is waiting; Tab passing the Grid in one press on Home and on a Node's Grid that
holds an overdue Bit and a Newly card; the focus ring of a cell partly
covered by a wide Bit card, checked visible above the card; the comparison
tool on the 17 comparisons and `main` at 1024×768 for the board-at-1920
scenes; forced-colours mode for the focus ring on a card and on an empty
cell; the screen-reader names read in the accessibility tree; Korean and
English with the development switch; the 10 R4 pictures; the user's two
stage judgments.

**Commit message:** `feat(grid): the Grid as one Tab stop with arrow keys`.

### Task 289: [x] Empty-cell menus and edit mode retired

**Files and actions:**
- `src/components/grid/grid-cell.tsx`, `grid-view.tsx` and tests: an empty
  cell's menu by right-click (at the pointer), the context-menu key,
  `Shift+F10`, `Ctrl+Enter` (Task 288) and `Enter` on the focused cell (under the cell, left edges
  aligned) and a long press on touch: 여기에 새 프로젝트 on Home, both rows in
  a level 0 or 1 Node's Grid, 여기에 새 할 일 in a level 2 Node's Grid; the
  open-cell look (a faint face with a faint `+`) while its menu is open.
- `src/components/layout/grid-runtime.tsx` and
  `src/components/layout/add-flow-context.tsx`: New Node here / New Bit here
  open the create dialog of that kind placed in that cell (the edit-mode `+`
  path, which keeps its cell; the kind comes from the row, so the chooser
  does not open); edit mode's state, overlay, `Esc` layer,
  delete path and click-to-edit go. The Phase 55 mi-1 disables of the code
  this task rewrites go.
- Removed: `src/stores/edit-mode-store.ts`, `src/components/grid/edit-mode-overlay.tsx`,
  the sidebar Pencil (also the Calendar's disabled one) in
  `src/components/layout/sidebar.tsx`, the jiggle, the delete X and the
  edit-mode hiding of the menus in `node-card.tsx` and `bit-card.tsx`, the
  edit-mode step of the `Esc` order in `src/hooks/use-breadcrumb-reveal.ts`
  and `grid-runtime.tsx` (the Phase 55 disables of `use-breadcrumb-reveal.ts`
  lie outside that code and stay), and their tests' edit-mode cases. The sidebar's
  "Drop here to delete" target keeps its look (the sidebar phase's).
- Copy: 메뉴-66, 메뉴-67 (`ko-copy.tsv` 영문 확정). `grid.json` needs no fix
  here: its `Add item` is the sidebar's `+`, which stays, and the Pencil is
  not in it.

**Dependencies:** Task 288.

**Authority:** SPEC Item menus and Grid keyboard (the empty-cell rows, edit
mode retired), the Esc order in Breadcrumb reveal, Quick Capture placement
(the empty-cell create keeps its cell); real-use DECISION P2-1, P2-2.

**Visual reference:** stage 1 — `#/menu/default/cell-l0-point`,
`cell-l0-keys`, `cell-l1-point`, `cell-l1-keys`, `cell-l2-point`,
`cell-l2-keys` (Default; board at 1920) = 6 × 1 × 1 = 6 comparisons (the
one-row menus at `--menu-width-one-row`, Q4 C).
Copy: 메뉴-66, 메뉴-67 · Tokens: DESIGN_TOKENS Visual Stage Contract ·
Behavior: SPEC Item menus and Grid keyboard.

**Mixed-screen list (R4):** Home, a Node's Grid and the Calendar's sidebar,
before (with the Pencil) and after × 1920×960 and 1024×768 = 6 pictures
before and after.

**Observable acceptance:** right-clicking an empty cell on Home shows only
여기에 새 프로젝트, and in a level 2 Node's Grid only 여기에 새 할 일; choosing
it opens the create dialog and the new item lands in that cell; on a focused
empty cell `Enter`, `Shift+F10` or `Ctrl+Enter` opens the same menu; no Pencil shows on any
page, cards never jiggle, and `Esc` no longer has an edit-mode step; Edit and
Move to Trash are reached from the card menus.

**Verification:** gate; component tests of the three empty-cell menus and
the open-cell look; the agent's isolated-browser checks: a create from each
menu landing in its cell on Home, in a level 1 and a level 2 Node's Grid,
the keyboard and touch openings, no Pencil on Grid and Calendar pages, the
`Esc` order with the breadcrumb, a menu open and the Unavailable Grid (the
menu closes); touch emulation (`hasTouch`: a long press on an empty cell
opens its menu); the browser check of `grid-runtime.tsx` after its Phase 55
mi-1 disables are removed (create, moves, ancestor-move confirmations,
deadline conflict); the comparison tool on the 6 comparisons and `main` at
1024×768; forced-colours mode for the open-cell look; Korean and English
with the development switch; the 6 R4 pictures; the user's stage judgment.

**Commit message:** `feat(grid): empty-cell menus replace edit mode`.

### Task 290: [x] Task window, built-in and Trash item menus, and the two confirms

**Files and actions:**
- `src/components/bit-detail/bit-detail-popup.tsx` and tests: the window's
  `…` opens the shared menu with 프로젝트로 올리기 ─ 휴지통으로 이동; Promote is
  dimmed with its reason (not hidden) and, when run, closes the menu and
  shows the loader in the `…` as today and as the card menu does (D1); Move to
  Trash goes through Task 286's owner; no menu for an Inbox-parented Bit.
  The Phase 55 mi-1 disables of the code this task rewrites go.
- `src/components/layout/sidebar.tsx` and tests: the built-in entry's
  right-click, the context-menu key, `Shift+F10` and `Ctrl+Enter` (Task 288) open the shared menu with
  열기 only, and `Enter` navigates as today; its hidden-state look and its
  "Right-click for options" tooltip stay until the sidebar phase redraws the
  entry; "Remove from L0 Grid",
  "Show on L0 Grid" and `handleGridVisibilityToggle` go, with the Home-full
  toast row in `src/lib/copy/feedback.ts`; a built-in card still on a Grid
  shows the same Open-only menu. The context menu part's `touchHold` default
  (`context-menu.tsx`), which nothing pressed uses after Task 289, is settled
  here: kept if the entry takes it, otherwise removed (Phase 60 mi-23).
- The Trash item menu (Restore ─ Delete permanently) in the menu model and
  as a catalog specimen, for the Trash screen phase to mount.
- `src/components/trash/trash-group.tsx`, `trash-list.tsx` and tests: the
  Delete permanently and Empty trash confirmations on the alert part
  (`data-tone="stop"`, the danger button filled red, focus on Cancel), copy
  from the resources (메뉴-9, the body 메뉴-15 for a Node, 휴지통-12 for a Bit,
  휴지통-13 for a Scratch, 메뉴-17, 18, 19, 20, 공통-27 취소); `ko-copy.tsv`
  영문 확정; `grid.json` where these labels were pairing keys, and its
  `More options` (the window's `…`) if this task changes that name.

**Dependencies:** Task 289.

**Authority:** SPEC Item menus and Grid keyboard (the task window row, the
built-in row, the trashed-item row), Bit Detail Popup, System Node Routing,
Route `/trash` (from Phase 60); real-use DECISION P2-2, "Visual stage bundle
2" (Q3, Q8); DESIGN_TOKENS "Parts (Phase 60)" (confirms).

**Visual reference:** stage 1 (the task window) — `#/task/default/menu`,
`#/task/default/promote-long`, `#/task/default/promote-deep` (Default; board
at 1920) = 3 × 1 × 1 = 3 comparisons, the menu only (the window's redraw is
the card family phase's); stage 2 (Trash) — `#/menu/default/trash-point`,
`trash-danger`, `trash-keys` (the menu specimen against the board's menu)
and `#/menu/default/confirm-delete`, `confirm-empty` (the real confirms on
today's Trash page) (Default; board at 1920) = 5 × 1 × 1 = 5 comparisons.
The built-in Open-only menu has no scene in this phase (the sidebar phase's
`sidebar/sys-menu`): it follows the menu part and is shown as a proposal.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC
Item menus and Grid keyboard, Route `/trash`.

**Mixed-screen list (R4):** a Bit's window with its menu open, the sidebar
built-in entry's menu, the Trash page with each confirmation open ×
1920×960 and 1024×768 = 8 pictures before and after.

**Observable acceptance:** in a Bit's window the `…` shows 프로젝트로 올리기 ·
휴지통으로 이동, and for a long title the first is dimmed with its reason;
right-clicking 아이디어 in the sidebar shows only 열기; on the Trash page,
Delete permanently and Empty trash open confirmations with the focus on
취소 and a red danger button, in Korean; the Trash item menu appears in the
parts catalog.

**Verification:** gate; component tests (the window menu's two rows and the
dimmed Promote, no menu for a Scratch; the built-in Open-only menu; the
confirms' focus and tone); the agent's isolated-browser checks of Promote
from the window (server-confirmed, with its loader), Move to Trash from the
window with the Undo toast, the built-in menu in the sidebar and on a Grid
card, both confirmations (Cancel focused, Enter on open cancels, the danger
button deletes); the browser check of the Bit popup after its Phase 55 mi-1
disables are removed (title, deadline, priority, steps); the comparison tool
on the 8 comparisons and `main` at 1024×768; forced-colours mode for the
confirms' danger button and focus; Korean and English with the development
switch; the 8 R4 pictures; the user's two stage judgments.

**Commit message:** `feat(menus): task window, built-in and Trash item menus, and the Trash confirms`.
