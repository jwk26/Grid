# Flow-Trace Review — Phase 60 (Visual Stage Bundle 2)

**Reviewed:** 2026-12-21 (pass 1, `expert`, independent of the plan author)

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (`git diff`): the header note, the Phase Index row, "Visual Stage Bundle 2 — Phase 60" through Task 290, the Shared-File Writer Register rows, Next Numbers. Format compared with `docs/execution-plan/archive/phase-57.md` and PLANNING_STANDARD §5.4.
- Canonical commit `5a8b5b0d`: SPEC, DESIGN_TOKENS, PLANNING_STANDARD §5.2 (the Phase 60 row), SCHEMA Hook 4, CLAUDE.md, real-use DECISION ("Visual stage bundle 2"), PROMOTION_MAP §2/§4/§5/§7/§9, Korean-first DECISION, `ko-copy.tsv`.
- Mockup DECISION: R9, bundle 4, R18, "Inbox changes to main", "Trash, bundle 9". Real-use DECISION: P2-1 to P2-5, "Unavailable actions".
- `docs/issues/Issues_Deferred.md`: ISSUE-19-01; Phase 55 mi-1 and mi-3; Phase 57 mi-1, mi-5, mi-9, mi-10.
- The code listed in the request. Board `grid-final-board@d32fc5f`: `src/final/table.ts`, `src/menus/menus-data.ts`, `src/menus/Menus.tsx`.

**Decision prerequisites:** 4 open (DP-60-1 to DP-60-4, below). Seven "set with the user" items are legitimate phase-local questions, listed in the Summary.

---

## Facts checked against the code

1. **Sensors.** `src/hooks/use-dnd.ts:1050-1060`: Mouse `distance: 8`, Touch `delay: 250, tolerance: 5`, `KeyboardSensor` with dnd-kit's default codes (start Space and Enter) and `sortableKeyboardCoordinates`. The plan's `keyboardCodes.start` premise is correct.
2. **Enter is swallowed today.** `bit-card.tsx:115-124`: the card's own Enter/Space handler runs only if the dnd listener did not `preventDefault`. dnd-kit prevents its start codes, so today Enter starts a drag (the plan's "no longer swallowed" is correct). From Phase 60, Space will start a drag instead of opening the window.
3. **Today's card menus.** Archive only. Node: `node-card.tsx:77,179-198` (hidden for the explorer, edit mode and system Nodes). Bit: `bit-card.tsx:275-294`.
4. **Several focusables per card today.**
   - Each Node card is a dnd wrapper `div` that carries `tabIndex` (`grid-view.tsx:111-121`), around a native `<button>` (`node-card.tsx:89`), plus the `…` button.
   - The Bit card has overdue-overlay buttons "Mark as done" and "Dismiss" (`bit-card.tsx:233-257`), the `…` (`:275`) and `NewlyUndoSlot`.
5. **Delete path.**
   - `grid-runtime.tsx:480-499` and `:622-626`: the confirm dialog.
   - `use-dnd.ts:1201-1207`: a drop on `grid-delete-drop` returns a delete request for any Node, system Nodes included.
   - `sidebar.tsx:60-79`: the drop target.
   - `supabase/migrations/20261029000000_trash_writes.sql:387-388`: `soft_delete_node` rejects a system Node.
6. **Esc and menus.** `grid-runtime.tsx:66-75` (`isDialogLayerOpen`) already counts `[role="menu"]` as the dialog layer. `src/hooks/use-escape-layers.ts` is the Inbox layer registry and has no edit-mode layer. The edit-mode step lives in `use-breadcrumb-reveal.ts:310-328` and `grid-runtime.tsx:212-226`.
7. **Unavailable Grid close effect.** `grid-runtime.tsx:265-278`. Phase 55 disables sit at `:267`. More Phase 55 disables: `bit-detail-popup.tsx:131,580` and `use-breadcrumb-reveal.ts:199,220,236`, the last three outside the Escape code.
8. **Edit Node dialog and empty-cell create.**
   - The Edit Node dialog is hosted in `src/app/(grid)/page.tsx:4-28` and `src/components/layout/node-grid-body.tsx:4-47` (`onNodeEditClick`).
   - The empty-cell create goes `add-flow-context.tsx` → `openAdd` (`grid-runtime.tsx:280-295`), which opens the chooser on a level 0 or 1 Node's Grid.
9. **Toast helper today.** `src/lib/feedback/toast.tsx:96-139`: one entry per `row.key` (a repeat merges); at most 3, and the oldest closes. `showToast` speaks English. `toast-part.tsx:49`: a success toast has no close.
10. **Rolled-back trash toast.** Raised by the store through `src/lib/feedback/write-failure-toast.ts:9-31` with `showToast` (English), under the shared key `ROLLED_BACK` (`feedback.ts:291-295`). The Move to Trash owner never raises it.
11. **Write paths.**
    - `softDeleteNode/Bit`: group 2 with effects, so an unknown outcome carries `kept` from the refetch (`supabase-store.ts:610-615,701-709,784-791`).
    - `restoreNode/Bit`: commands. An unknown outcome throws `WriteOutcomeUnknownError(null)` at once, without awaiting the refetch, and the methods return `void` (`:611,710-712,793-795`).
12. **Today's Trash-page restore** reports an unknown outcome as "Couldn't restore" (`trash-group.tsx:131-146`).
13. **State switch.** Restore injections offer `real`, `unknown-before-send`, `unknown-after-commit` and `rejected`, and the forced rejection is `grid_full` only (`state-switch.ts:150-155,168-191`). No injection produces a restore failure other than `grid_full`.
14. **Popup.** Promote closes the menu and puts the loader in the `…` trigger (`bit-detail-popup.tsx:245-258,381-414`). Promote is hidden, not dimmed (`:261-266`). Move to Trash closes the popup at once unless offline (`:227-236`).
15. **Sidebar built-in entry.** A Radix `DropdownMenu` with Remove/Show (`sidebar.tsx:150-248`). The hidden-state look (`opacity-40`, dashed outline) is at `:207,228-233`; the tooltip reads "Right-click for options".
16. **Trash confirms** already use `AlertDialogContent tone="stop"` with a danger action (`trash-group.tsx:179-207,326-351`).
17. **Comparison tool.** Steps are only `click`, `hover`, `press`, `waitFor` and `wait`; there is no right-click (`scripts/visual-compare/run.mjs:190-197`). `grid.json` has 3 scenes (home, project, task-open); `parts.json` has none.
18. **Copy table.** `휴지통-12` (a Bit's permanent-delete body) and `휴지통-13` (a Scratch's) exist. `공통-17` has no 확정. `메뉴-10` and `상태-2` have no 영문 확정. There is no rolled-back-trash row and no Node-menu "Archive" verb row; `아카이브-21` and `안내-134` both say "메뉴에서 아카이브".
19. **Board.** All 43 routes exist in `table.ts`. The 5th column (1280/1024 drawn) is true only for the five `grid/*-focus` rows. `menu/*` has 34 rows, `full-point` and `full-keys` included. `Menus.tsx:603`: a menu opened by right-click shows no pressed `…`.
20. **Breadcrumb in Tab order.** On a Node's Grid the breadcrumb stays in Tab order between the sidebar and the Grid (`breadcrumbs.tsx:60-62`, `sidebar.tsx:314-320`).

---

## Flow-Trace Table

| # | Flow / source | Entry / actor | States and data effects | Task / files | Observable acceptance | DP / record | Boundary cases | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Card menu by right-click (SPEC Item menus "Opening"; P2-4) | user, mouse, Node/Bit card | no write; no browser menu; one menu at a time; kept inside the window | 287 · `context-menu.tsx`, `item-menu`, cards | right-click → rows at the pointer | — | the pressed `…` after a right-click differs from the board (W15) | ✅ |
| 2 | Card menu by `…` (R9) | pointer, focus | hidden at rest; shown on pointer, focus and while open; pressed; right edges aligned; no flicker | 287 | `…` opens the same menu under it | ISSUE-19-01 closes | the built-in card's `…` (W11) | ✅ |
| 3 | Menu by keyboard on a card | context-menu key, `Shift+F10` | focus on the first row; left edges aligned | 288 | `Shift+F10` → menu, first row focused | — | Mac: `Shift+F10` | ✅ |
| 4 | Menu by touch (hold lifts; release under 5px → menu; a move drags) | touch ≥1024px | a gesture check first; stop and fallback on record | 287 | `hasTouch` check | user decision on record | the emulation cannot reproduce a real device's `contextmenu` on long press (W22) | ✅ |
| 5 | Inside a menu: `↑↓` over dimmed rows, `Enter`, `Esc` returns focus, `⌫` inert | keyboard | — | 287 | component tests | — | — | ✅ |
| 6 | Open row | user | navigate / `?bit=` | 287 | each row's action | — | — | ✅ |
| 7 | Edit row, Node → Edit Node dialog | user | no write until Save | 287 | browser check | — | the dialog's hosts are not in Files (W12) | ⚠️ |
| 8 | Edit row, Bit → window with title focus ("small intent") | user | UI-only | 287 | browser check | user 2026-12-21 | `bit-detail-popup.tsx` missing from 287's Files (W12) | ⚠️ |
| 9 | Mark as complete / active | user | group 1, rollback toast | 287 | browser check | — | — | ✅ |
| 10 | Promote row: enabled, pending, dimmed (long, deep), server refusal | user | group 3 | 287 | loader under a slow answer | **DP-60-1** | the pending behaviour differs from the window (290) | ⚠️ |
| 11 | Archive row (Node only; none for a Bit) | user | group 2 | 287 | Archive hides the Node | label is a legitimate copy question | existing archived Bits ⏸ N13 | ✅ |
| 12 | Move to Trash from the card menu | user | group 2 via 286's owner | 287 + 286 | — | — | — | ✅ |
| 13 | Edit-mode X, no dialog (286–288 window) | user | group 2 | 286 · `grid-runtime.tsx` | X → vanish + toast | — | — | ✅ |
| 14 | Drop on "Drop here to delete", ordinary card | drag | group 2 | 286 | same as X | — | — | ✅ |
| 15 | Drop on "Drop here to delete", **built-in card** | drag | optimistic hide, then server `rejected` | none | none | **DP-60-2** | SCHEMA Hook 4 | ❌ G1 |
| 16 | `Delete` / `Backspace` on a focused card | keyboard | group 2; nothing on a built-in card | 288 | Bit → Trash + Undo toast | — | focus stays on the cell | ✅ |
| 17 | Move to Trash from the task window; Scratch exception | user | popup closes; toast follows the answer | 286, 290 | browser checks | — | opened from the Calendar (W23) | ✅ |
| 18 | Toast after confirmation: 알림-2 / 알림-3 with `{n}` | system | pure count over the snapshot before the move | 286 · `src/lib/utils/` | "외 3개" | 알림-2 corrected | particle helper (W17) | ✅ |
| 19 | Move failure → rolled-back toast | system | the store reports it | 286 | forced `rejected` | — | file and language source not named (W8) | ⚠️ |
| 20 | Move unknown outcome: `kept` true / false / unsettled | system | refetch; never resent | 286 | three forced cases | user 2026-12-21 | "leaves the item in Trash" is wrong for unsettled (W16) | ✅ |
| 21 | Move while offline | system | offline toast; nothing hidden | 286 | none | — | not in the owner's tests (W3) | ⚠️ |
| 22 | Undo success, same cell or nearest free cell (+ toast) | user | `restore_*`, group 3 | 286 | card back; a toast when moved | wording is a legitimate copy question | the restore returns `void` (read the snapshot) | ✅ |
| 23 | Undoing state | user | loader, no buttons, timer stopped | 285, 286 | "되돌리는 중…" | — | text at once vs loader after `DISPLAY_DELAY_MS` (W20) | ✅ |
| 24 | Undo failures: `grid_full` (no Retry), another failure + 재시도 | system | — | 286 | 휴지통-11, 휴지통-4 | — | "another failure" cannot be forced (W4) | ⚠️ |
| 25 | Undo unknown outcome; Undo while offline | system | the command gives `kept = null` | none | none | **DP-60-3** | the toast can stay stuck in Undoing | ❌ G3 |
| 26 | Undo after navigating | user | module-level DataStore | 286 | checked | — | — | ✅ |
| 27 | Stack: no merge, push-out, pause, reduced motion, inform-only close, success close | system | helper | 285 | catalog + real `sonner` | mi-10 | — | ✅ |
| 28 | Keyboard reach of the Undo button within 6 s | keyboard / SR | — | none | none | — | sonner's default `Alt+T` not stated (W10) | ⚠️ |
| 29 | Roving: one Tab stop, arrows, edges, memory, first entry, names | keyboard | — | 288 | Tab, arrows, return | empty-cell name is a copy question | inner focusables (W6); breadcrumb Tab order (W21) | ⚠️ |
| 30 | Cell partly under a wide Bit card stays a stop; ring above | keyboard | — | 288 | acceptance, R4 | user 2026-12-21 | #10 wording (T2) | ✅ |
| 31 | Keyboard drag by `Space`; roving aside; `Esc` cancels; focus after the drop | keyboard | group 1 move | 288 · `use-dnd.ts` | listed | AD 12 | the card remounts in its new cell | ✅ |
| 32 | `Esc` order: menu, breadcrumb, drag | keyboard | — | 287, 289 | breadcrumb + menu check | — | wrong file named (W18) | ✅ |
| 33 | Unavailable Grid closes open menus | system | menus unmount with the Grid | 287, 289 | checked | — | the sidebar built-in menu is not a create surface | ✅ |
| 34 | Empty-cell menus per level (pointer, keyboard, long press); create in the cell; open-cell look | user | create dialog; `findNearestEmptyCell` | 289 | Home / L1 / L2 creates | — | `add-flow-context.tsx` (W12) | ✅ |
| 35 | Edit mode retired: Pencil, Calendar pencil, jiggle, X, click-to-edit, `+`, `Esc` step, each replaced | user | — | 289 | no Pencil, no jiggle | P2-1 | stale DESIGN_TOKENS rows (W19) | ✅ |
| 36 | "The card whose menu is open counts as selected" (SPEC line) | — | undefined | none | none | not in any DECISION | §5.2 asks for a forced-colours "selected" check | ❌ G2 |
| 37 | Task window `…`: two rows, Promote dimmed, no menu for a Scratch | user | Promote group 3 | 290 | listed | Q3 | Promote pending differs from 287 (DP-60-1) | ⚠️ |
| 38 | Built-in Open-only menu, sidebar | right-click | Remove/Show and `homeFull` gone | 290 | only 열기 | DECISION | keyboard; hidden-state look (W11) | ✅ |
| 39 | Built-in Open-only menu on a Grid card | right-click | — | 290 (acceptance) | checked | — | no task lists `node-card.tsx` for it (W11) | ⚠️ |
| 40 | Trash item menu built, not mounted | — | catalog specimen | 290 | in the catalog | Trash phase mounts it | — | ✅ |
| 41 | Two Trash confirms: focus on Cancel, red, copy | user | group 3 | 290 | listed | — | 휴지통-12/13 exist (W13) | ⚠️ |
| 42 | Device-language boundary for overlays | system | `RedrawnScreen`, `showToastIn` | shared rule | KO/EN switch | DECISION | language of strings on the card (W9 / DP-60-4) | ⚠️ |
| 43 | Copy moves incl. rows the table lacks (#14) | session | `ko-copy.tsv` 영문 확정 | every task | KO/EN | — | — | ✅ |
| 44 | Comparison maps: mi-1 pairing labels; the 43 scene entries | session | — | shared rule | — | mi-1 | scene entries and a right-click step have no owner (W7) | ⚠️ |
| 45 | R4 mixed-screen lists | session | — | 285, 287–290 | pictures | trial #8 | 288's count (F2) | ✅ |
| 46 | Inbox Explorer cards unaffected (no `…`, menu, right-click or roving) | — | — | not stated | none | Task 169 amendment | shared `NodeCard`/`BitCard` (W14) | ⚠️ |
| 47 | Deferred-item dispositions | close | `Issues_Deferred` | partly | — | — | mi-3, mi-5, mi-9 not stated (W5) | ⚠️ |
| 48 | Production check after the merge | merging session | read-only | Shared rules | listed | — | — | ✅ |
| 49 | Toast place setting (Default value) | — | DESIGN_TOKENS | 285 | — | — | — | ✅ |
| 50 | Folded-stack look settled on a real stack | user | — | 285 | proposal | mi-10 | — | ✅ |
| 51 | Hidden-theme CSS of rebuilt parts removed | — | — | shared rule | — | bundle 1 (B) | — | ✅ |
| 52 | Phase 55 mi-1 disables in rewritten code | — | — | 286, 289, 290 | browser checks | mi-1 | `use-breadcrumb-reveal.ts` (W18) | ✅ |
| 53 | Phase 59 interplay / Next.js advisory | — | — | Shared rules | — | — | — | ✅ |
| 54 | Existing archived Bits; `archive_bit` | — | — | Archive phase (N13, map §4) | — | approved | — | ⏸️ |
| 55 | Add to Favorites row | — | — | sidebar phase | — | user 2026-12-21 | — | ⏸️ |
| 56 | Keyboard drag's spoken instructions and look | — | — | card family (map §7) | — | user 2026-12-21 | — | ⏸️ |
| 57 | Bit span as one stop | — | — | card family (span argument) | — | approved | — | ⏸️ |
| 58 | Built-in Nodes off the Grid | — | — | next DB phase | — | user 2026-12-21 | — | ⏸️ |
| 59 | Edit Bit dialog; Phase 55 mi-3 wording | — | — | create/edit dialog phase | — | user 2026-12-13 | — | ⏸️ |
| 60 | Left-click quick add; `Enter` quick add; the hover `+` | — | — | launcher phase | — | P2-1, map §3 | — | ⏸️ |
| 61 | The remaining Grid confirms as alerts (mi-9) | — | — | later phases | — | user 2026-12-20 | owner text conflicts (W5) | ⏸️ |

---

## Gaps Found

| # | Flow | Gap type | Description (severity · confidence · marked) | Recommended resolution |
|---|---|---|---|---|
| G1 | 15 | Missing boundary owner | **medium · high · marked.**<br>**Path:** `use-dnd.ts:1201-1207` returns a delete request for any dragged Node; 286 routes it to the owner with no dialog.<br>**Trigger:** drag the Inbox or Archive card (still on Home until the DB phase) onto "Drop here to delete".<br>**Consequence:** the card hides at once, then `soft_delete_node` rejects it (`trash_writes.sql:387`) and comes back with "Couldn't move 'Inbox' to Trash". The UI offers Trash for a system Node, against SCHEMA Hook 4. Today the confirm dialog hides this. | **SPEC Move to Trash, "No confirmation" bullet**, append: "A built-in card dropped on the target does nothing (no write, no toast), as `Delete` does on it." (Or hide the target while a built-in card is dragged: user's choice, DP-60-2.)<br>**286 Files:** "the owner refuses a built-in Node before any write".<br>**286 Verification:** "a built-in card dropped on the target: no write, no toast, the card back in its cell". |
| G2 | 36 | Orphan canonical line, and a §5.2 check with no owner | **low-medium · high · marked.**<br>**Path:** SPEC "Opening", last bullet: "the card whose menu is open counts as selected".<br>No DECISION says it, DESIGN_TOKENS Phase 60 parts defines no such look, and the board draws none. Yet the §5.2 row asks for forced-colours checks of "selected" states.<br>**Consequence:** the implementer invents a look, or the #10 check cannot be run. | Smallest fix: delete the clause from SPEC.<br>Otherwise define it in DESIGN_TOKENS "Parts (Phase 60)" (slot such as `data-selected`, the look, a probe) and add to 287's Files and Verification: "forced-colours mode for the selected card while its menu is open". |
| G3 | 25 | Missing user-visible states | **medium-high · medium · marked.**<br>**Path:** the owner's Undo handler. `restoreNode/Bit` are commands, so an unknown outcome throws `WriteOutcomeUnknownError(null)` before the refetch settles (fact 11). Offline throws `WriteOfflineError`.<br>**Trigger:** the `unknown-after-commit` injection on `restoreBit`, or Undo pressed while offline.<br>**Consequence:** neither SPEC nor the plan says what the toast does. A toast in Undoing has no buttons and a stopped timer (285), so it can stay on screen forever, or the item comes back with no word. | **SPEC Move to Trash, "Undo" bullet**, replace "an unknown outcome follows Write feel (refetch, never resent)" with: "with no answer the toast stays Undoing until the snapshot refetch settles: the item back closes it (and the nearest-free-cell toast shows if its cell changed); not back shows 휴지통-4 with 재시도; a failed refetch closes it with nothing (the user checks Trash). Offline: the offline toast, and the Undo toast returns to Undo with its timer running. Never resent." (DP-60-3, user approval.)<br>**286 owner tests and browser checks:** add these three cases plus offline. |

## Weak items

Numbered by severity.

| # | Flow | Severity · confidence · marked | Line to change and the proposed text |
|---|---|---|---|
| W6 | 29 | medium · high · marked | **Trigger:** Tab through the Grid. Every card's native `<button>`, the dnd wrapper, the `…`, the overdue-overlay buttons and `NewlyUndoSlot` are each a Tab stop (fact 4), so "one Tab stop" fails.<br>**288 Files, the roving bullet**, add: "the stop is the card's outer focusable (one element per card); the card's inner button, its `…`, the overdue overlay's buttons and the Undo slot take `tabIndex` −1 (the `…` is reached by `Shift+F10` or the pointer)".<br>**288 Verification**, add: "Tab from the last sidebar control passes the Grid in one press on Home and on a Node's Grid with an overdue Bit". |
| W7 | 44 | medium · high · marked | **Trigger:** the first stage of 287. The comparison tool has no right-click step (`run.mjs:190-197`), and `grid.json` and `parts.json` hold none of the 43 scenes, so the comparisons cannot run as written.<br>**Each visual task's Files**, add: "`scripts/visual-compare/maps/*.json` scene entries for its N scenes, with the steps that reach the state; `run.mjs` gains a right-click step (287)".<br>**Register row `visual-compare-maps`**: add "scene entries" and `run.mjs`. |
| W8 | 19 | medium · high · marked | **Trigger:** a forced trash rejection on a Korean device. The rolled-back trash toast comes from `write-failure-toast.ts` via `showToast` (English) under the shared `ROLLED_BACK` key, so the "Korean and English" check fails or mixes languages in the counted form.<br>**286 Files**, add: "`src/lib/feedback/write-failure-toast.ts`: the `trash` kind is raised with the device language (`showToastIn`), in its own row key so it never merges with English rolled-back rows". |
| W4 | 24 | medium · high · marked | **Trigger:** 286's check "a forced restore failure shows 휴지통-4". The switch can force only `grid_full` on restores (fact 13).<br>**286 Files**, add `src/lib/dev/state-switch.ts`: "a restore `rejected` code choice `not_found`". Or reword the check: "permanently delete the item in a second tab, then press Undo". |
| W12 | 7, 8, 34 | medium · high · marked | Files missing from tasks:<br>• **287:** add `src/app/(grid)/page.tsx` and `src/components/layout/node-grid-body.tsx` (the Edit Node dialog hosts, fed by the menu instead of the edit-mode click), and `bit-detail-popup.tsx` (the title-focus intent; the register already lists 287 there).<br>• **289:** add `add-flow-context.tsx` (`openAddAtCell` takes the kind, so the chooser no longer opens).<br>• **Register:** add a row for `page.tsx` and `node-grid-body.tsx` (287, 289). |
| W9 / DP-60-4 | 42 | medium · medium · unmarked | The `…` accessible name (공通-17), each empty cell's name and the stops' names sit on the Grid, which is not an overlay. The Language rule covers only menus, toasts and confirms, so whether they follow the device language or stay English is a hidden decision.<br>**Shared rule "Language"**, add one sentence. Recommended: "names on cards and cells follow the screen language (English until the card family phase); their Korean rows are written now". |
| W10 | 28 | medium · medium · unmarked | A keyboard or screen-reader user who presses `Delete` must reach Undo within 6 s.<br>**SPEC Move to Trash "The toast"**, add: "keyboard users reach it with `sonner`'s hotkey (`Alt+T`, the Toaster default), and the polite announcement names Undo".<br>**285 Verification**, add: "`Alt+T` focuses the Undo toast; the timer stops on focus". |
| W11 | 2, 38, 39 | low-medium · high · marked | **Trigger:** 290 accepts "a built-in card on a Grid shows the same Open-only menu", but no task lists `node-card.tsx` for it (register: 287–289 only), and SPEC does not say whether the built-in card shows the `…`.<br>**287 Files**, add: "the built-in Node card mounts the Open-only menu (right-click, keyboard; the `…` shown as on other Node cards)".<br>**290**, also state: keyboard on the sidebar entry (`Enter` navigates; `Shift+F10` opens), whether the hidden-state look (`sidebar.tsx:207,228-233`) stays, and the tooltip text. |
| W5 | 47 | low-medium · high · unmarked | **Add a "Deferred items" bullet to the Shared rules:**<br>• ISSUE-19-01 closes in 287; Phase 57 mi-10 in 285; mi-1 stays a standing rule.<br>• mi-5 closes in 287 with SPEC's reason (overlays render only when opened; cards are never server-rendered).<br>• Phase 55 mi-3 stays deferred: the empty-cell create still opens the dialog that says "first empty cell".<br>• mi-9: the Trash confirm leaves in 286, and the owner text is aligned. `Issues_Deferred` says "the Grid phase"; DESIGN_TOKENS says the card family and task window phases. |
| W3 | 21 | low · high · marked | **286 owner tests**, add: "offline Move to Trash: the offline toast only, the item stays, no Undo toast". |
| W13 | 41 | low · high · marked | **290 Files**: replace "a body the table lacks, such as a Bit's, set with the user" with "휴지통-12 (Bit), 휴지통-13 (Scratch), 메뉴-15 (Node)". Same in SPEC Route `/trash` "From Phase 60". |
| W14 | 46 | low · medium · unmarked | **287** (`node-card.tsx`, `bit-card.tsx` share the explorer presentation), add: "the `inbox-explorer` presentation shows no `…`, opens no menu and keeps no roving (SPEC Direct Archive, Task 169); a regression test". |
| W15 | 1, 2 | low · high · unmarked | Board `Menus.tsx:603` draws no pressed `…` for a right-click-opened menu. SPEC says the `…` shows while its menu is open. List this in 287's "Kept differences" (later SPEC wins), or ask the user. |
| W16 | 20 | low · high · marked | **286 acceptance:** replace "an unsettled one shows nothing and leaves the item in Trash" with "an unsettled one shows nothing and the app restores nothing". After a failed refetch the item's place is unknown. |
| W17 | 18 | low · high · unmarked | **286 acceptance:** write the particle as the helper renders it, for example "'보고서'를 휴지통으로 옮겼어요". Add "the particle helper" to the owner's tests. |
| W18 | 32, 52 | low · high · unmarked | **287:** "an open menu is a layer of the dialog layer (`use-escape-layers.ts`)" names the wrong file. Menus already count through `isDialogLayerOpen` (`grid-runtime.tsx:66-75`); say "kept in `isDialogLayerOpen`".<br>**289:** "`use-escape-layers.ts`" has no edit-mode layer; the step is in `use-breadcrumb-reveal.ts` and `grid-runtime.tsx`. Note that `use-breadcrumb-reveal.ts`'s Phase 55 disables lie outside the code 289 rewrites. |
| W19 | 35 | low · high · unmarked | Stale canonical lines after the retirement: DESIGN_TOKENS "Jiggle (edit mode)" row, "Sidebar pencil drag target" row, the `<SidebarButton icon={Pencil}>` sample; SPEC Technology table "Jiggle mode", Decision 13. The jiggle keyframe stays (the drop target uses it). Add "(edit mode until Phase 60; the drop target keeps the jiggle)". |
| W20 | 23 | low · medium · unmarked | **SPEC Write feel group 3**, Undo note: say whether "되돌리는 중…" switches at once with the loader after `DISPLAY_DELAY_MS` (as `PendingLoader`), or both at once. |
| W21 | 29 | low · high · unmarked | **288 acceptance:** "one Tab from the sidebar" is true on Home only; on a Node's Grid the breadcrumb segments come first (fact 20). Reword: "on Home one Tab…; on a Node's Grid after the breadcrumb segments". |
| W22 | 4 | low · medium · unmarked | **287 touch bullet**, add: "the check covers Radix ContextMenu's own 700 ms touch long-press and the browser's `contextmenu` on long press; `hasTouch` does not reproduce a real device, so the user confirms on a touch device if one is at hand, otherwise the ledger records the limit". |
| W23 | 17 | low · medium · unmarked | **286 checks**, add: "Move to Trash from a window opened on the Calendar; Undo puts it back in its Grid". |
| DP-60-1 | 10, 37 | — | See the decision prerequisites below. |

## The #10 test (PLANNING_STANDARD §5.2, Phase 60 row)

| Check named by the row | Task Verification | Result |
|---|---|---|
| User judges each stage | 285 (1), 287 (2), 288 (2), 289 (1), 290 (2) | ✅ |
| Comparison tool before every stage, 48 total | 3 + 14 + 17 + 6 + 8 = 48 | ✅ (means: W7) |
| `main` at 1024×768 for overflow where the board has no 1024 drawing | 285 catalog plus R4 at 1024; 287–290 ✅ | ✅ |
| Real screen: a real `sonner` stack, a menu on a real card, the focus ring on a real Grid | 285, 287, 288 | ✅ |
| Forced colours: hot, **selected**, open, focus | hot, focus, open covered; "selected" in none | ❌ (G2) |
| R4 before/after from the mixed-screen list | 285, 287–290 | ✅ |
| KO/EN for every moved string | all six | ✅ |
| Keyboard paths incl. `Space` drag and its edge with roving | 288 | ✅ |
| Reduced motion | 285 only. 287's menu open and the `…` show are not checked (T1) | ⚠️ |
| Touch: release opens, move past 5px drags, long press on an empty cell | 287 (two), 289 ("touch openings") | ✅ (T3) |
| `menu/span-s2/s3/s4` against the `…` on one-cell Bits | 287 Visual reference; 288 `span-s4-keys` | ✅ |
| Focus ring of a stop partly covered by a wide Bit card, checked visible | 288 acceptance and R4, not in the Verification list (T2) | ⚠️ |
| 286: tests and agent checks only | ✅ | ✅ |

- **T1.** 287 Verification, add: "reduced motion: the menu opens and the `…` shows without animation". Or state that the menu part has no motion.
- **T2.** 288 Verification, add: "the focus ring of a cell partly covered by a wide Bit card, checked visible above the card".
- **T3.** 289 Verification: say "`hasTouch`: a long press on an empty cell opens its menu".

## Task format check (§5.4)

| Task | Answer key multiplied | Copy | Tokens | Behavior | Notes |
|---|---|---|---|---|---|
| 285 | 3 × 1 × 1 = 3 ✓ | 알림-1, 알림-4 ✓ | ✓ | ✓ | stage of 3 scenes (< 5) |
| 286 | none (behavior) ✓ | rows listed ✓ | — | ✓ | — |
| 287 | 8 + 6 = 14 ✓ | ✓ | ✓ | ✓ | — |
| 288 | 10 + 7 = 17 ✓ | empty-cell name ✓ | ✓ | ✓ | R4 total not multiplied out (F2) |
| 289 | 6 ✓ | ✓ | ✓ | ✓ | — |
| 290 | 3 + 5 = 8 ✓ | W13 | ✓ | ✓ | stage 1 of 3 scenes (< 5) |

Totals:
- **Comparisons:** 48 = 5 × 2 + 38 × 1 ✓.
- **Scenes:** 43 = `menu/*` 32 + `grid/*-focus` 5 + `task/*` 3 + `toast/*` 3. This matches PROMOTION_MAP §5 after its 2026-12-21 change (`full-point` and `full-keys` moved to 6; per-phase sum 486 ✓). Every route exists at `d32fc5f`.
- **User judgments:** 8 ✓.

Format findings:
- **F1 (low).** No Visual reference line names the answer key as "`grid-final-board@d32fc5f` —" (§5.4 example). Add it to each line, or once in Shared rules "Look".
- **F2 (low).** 288's R4 "= 6" does not multiply out. As read, it is (Home card, Home cell, Grid card, Grid cell, wide-Bit cell) × 2 widths = 10. Write the factors, or reduce the list to 3 × 2.
- **F3 (low).** Stages under 5 scenes (285, 290 stage 1). Acceptable for small surfaces; say so once.
- **Authority line:** add SPEC Architecture Decision 14 (the empty-cell create) to the phase Authority.
- **Dependencies:** the order is coherent. The only cross-task needs are 287 → `bit-detail-popup.tsx` (W12) and 290 → `node-card.tsx` (W11).

---

## Summary

- Flows traced: 61
- Fully owned: 36
- Weak: 14 (flows 7, 8, 10, 19, 21, 24, 28, 29, 37, 39, 41, 42, 44, 46, 47 carry them; some share a W item)
- Gaps: 3 (G1, G2, G3)
- Deferred: 8 (54–61, each with an approved owner)
- Decision prerequisites: 4 open / 0 closed / 0 scoped out
  - **DP-60-1 (user):** Promote pending in menus. 287 keeps the card menu open with the row's loader ("a proposal at stage 1"); 290 keeps the window "as today" (the menu closes and the `…` shows the loader). That is a behavior choice, not a look, and the two menus would differ for one kind (shared rule 1). It also needs what `Esc` or an outside click does while pending. Resume: one sentence in SPEC "Promote to Node". Blocks: 287's Promote-pending slice and 290's window Promote.
  - **DP-60-2 (user):** what a built-in card dropped on the delete target does (G1). Blocks the 286 drop-target slice.
  - **DP-60-3 (user):** what the Undo toast shows on an unknown outcome or offline (G3). Blocks 286's Undo-failure slice.
  - **DP-60-4 (user):** which language the names on cards and cells follow (W9). Blocks 287's `…` name and 288's empty-cell names.
- **Legitimate phase-local questions, no hidden decision:**
  - the Node menu's Archive label (no row; 아카이브-21 and 안내-134 point to "아카이브");
  - 공통-17 (no 확정);
  - the empty-cell names (wording only, once DP-60-4 is set);
  - the nearest-free-cell row (after 휴지통-7; SPEC owns it);
  - the rolled-back trash row (absent from the table);
  - the folded-stack look (mi-10, handed over by name);
  - the touch fallback (already a recorded user fallback with a stop).
  - The "Bit body" question is not needed (W13).
- **Flow ownership: GAPS FOUND**
- **Implementation readiness: BLOCKED_PENDING_USER_DECISIONS.** Task 285 has no open edge and could start once G1–G3 are resolved in the plan. 286 waits on DP-60-2 and DP-60-3 (with G3). 287 waits on DP-60-1 and DP-60-4 for those slices. 290's window Promote waits on DP-60-1.

**What I checked and found sound:**
- The task order and its stated reasons.
- No `supabase/` edit and no new `DataStore` method needed: the count can use `getAllActiveNodes/Bits`, and the restored cell can be read from the snapshot.
- Keyboard drag `Space`-only via `keyboardCodes.start`.
- `isDialogLayerOpen` already covers menus.
- The Unavailable Grid: menus unmount with the Grid.
- The 43-scene and 48-comparison arithmetic against the board and the map.
- SPEC, CLAUDE.md rule 7, SCHEMA Hook 4 and the System Node Routing edits are consistent. SPEC sentences about edit mode and the delete confirmation are marked "until Phase 60", except the stale rows in W19.
- The unknown-outcome rule for Move to Trash matches the store's `kept` semantics (fact 11).

Relevant files: `/Users/jwk/Documents/grid/docs/EXECUTION_PLAN.md`, `/Users/jwk/Documents/grid/docs/SPEC.md`, `/Users/jwk/Documents/grid/docs/DESIGN_TOKENS.md`, `/Users/jwk/Documents/grid/src/hooks/use-dnd.ts`, `/Users/jwk/Documents/grid/src/lib/db/supabase-store.ts`, `/Users/jwk/Documents/grid/src/lib/feedback/write-failure-toast.ts`, `/Users/jwk/Documents/grid/src/lib/dev/state-switch.ts`, `/Users/jwk/Documents/grid/scripts/visual-compare/run.mjs`, `/Users/jwk/Documents/grid/src/components/grid/grid-view.tsx`, `/Users/jwk/Documents/grid/supabase/migrations/20261029000000_trash_writes.sql`.

---

## Pass 2 (2026-12-21)

**Reviewed:** 2026-12-21 (pass 2, `expert`). **Inputs:** the uncommitted working tree on `docs/visual-stage-bundle-2`: `git diff 5a8b5b0d` for SPEC, DESIGN_TOKENS, PLANNING_STANDARD and the real-use DECISION ("Flow review answers" D1–D4, user 2026-12-21); `git diff 5a8b5b0d -- docs/EXECUTION_PLAN.md`; and the code named below.

### New premises checked against the code

1. **A restore can wait for the refetch.** `snapshot.command()` goes through the same `enqueue`/`send` as `write()` (`src/lib/db/snapshot-store.ts:370-372`), and an unknown outcome returns `refetched` for commands too (`:484-487`, `:508`). `refetched` yields a result only from a read sent after the request ended; otherwise `"unsettled"`. Today `supabase-store.ts:611` throws `WriteOutcomeUnknownError()` before awaiting it, because `keptAfterRefetch` (`:533-555`) judges only pending effects. A restore check reads the base row instead: live means `true`, in Trash means `false`. No `DataStore` signature changes, since `kept` already exists on the error (`write-errors.ts:36-44`). **Premise holds.**
2. **The Trash screen stays on today's path.** Restores pass no `failure`, so the store never marks their error reported (`supabase-store.ts:578-583,710-712`). `trash-group.tsx:131-146` has no `WriteOutcomeUnknownError` branch, so every unknown outcome, whatever its `kept`, still lands on `restoreFailed`. **Premise holds**, with one timing change (N6). The only callers of `restoreNode`/`restoreBit` are `trash-group.tsx` through `use-trash-actions.ts`.
3. **Hiding the target for a built-in card needs a source.** `DragActiveItem` carries only `id`, `type`, `parentId` and `title` (`use-dnd.ts:44-49`). The drag data set in `grid-view.tsx:88-96` has no `systemRole`. The sidebar switches between the target and Search on `dragActiveItem.type` alone (`sidebar.tsx`, the drop target).

### Pass-1 items

| Item | Status | Line that closes it |
|---|---|---|
| G1 built-in card on the delete target | Closed | SPEC Move to Trash, "No confirmation" bullet: "While a built-in card is dragged the target does not appear, and the Move to Trash path refuses a built-in Node before any write (D2)". Plan 286: Files (owner refusal; `use-dnd.ts` or `sidebar.tsx`), acceptance ("dragging the 아이디어 card shows no … target"), Verification. Implementation premise in N7. |
| G2 "counts as selected" | Closed | SPEC "Opening", last bullet, now ends at "the open-cell look". PLANNING_STANDARD Phase 60 row lists "hot, open and focus". Residue in the plan's Shared rule in N3. |
| G3 Undo unknown outcome and offline | Closed | SPEC Move to Trash "Undo" (D3). Plan 286 owner bullet, `supabase-store.ts` bullet, acceptance, Verification (owner and store tests, Trash regression). Wording in N5. |
| W3 offline Move to Trash | Closed | 286 Verification: "an offline Move to Trash shows only the offline toast…" |
| W4 forcing "another failure" | Closed | 286 Files: `state-switch.ts` `not_found`; register row `state-switch`. |
| W5 deferred-item dispositions | Closed | Shared rules: "Deferred items it owns". |
| W6 one Tab stop vs inner focusables | Closed | 288 Files ("a card's stop is its outer focusable … take `tabIndex` −1") and Verification ("Tab passing the Grid in one press … overdue Bit and a Newly card"). |
| W7 comparison maps and right-click step | Closed | Shared rule "Comparison maps"; register `visual-compare-maps` (incl. `run.mjs`). |
| W8 rolled-back trash toast language and key | Closed | 286 Files: `write-failure-toast.ts`; register `toast-helper`. |
| W9 / DP-60-4 names on cards | Closed | SPEC Copy and Localization "Resources" (D4); Shared rule "Language". |
| W10 keyboard reach of Undo | Closed | SPEC "The toast" (`Alt+T`); 285 Verification. |
| W11 built-in card menu owner, sidebar keyboard | Closed | 287 ("A built-in card still on a Grid mounts the Open-only menu the same way"); 290 sidebar bullet (context-menu key, `Shift+F10`, `Enter` navigates, hidden-state look and tooltip stay). |
| W12 missing Files | Closed | 287 (`page.tsx`, `node-grid-body.tsx`, `bit-detail-popup.tsx`); 289 (`add-flow-context.tsx`); register `grid-page-hosts`. |
| W13 Bit confirm body | Closed | 290 Files and SPEC Route `/trash` (메뉴-15 / 휴지통-12 / 휴지통-13). |
| W14 Explorer cards | Closed | 287 Files and Verification. |
| W15 pressed `…` after a right-click | Changed | SPEC "Opening" and DESIGN_TOKENS adopt the board: pressed only while the menu the `…` opened is open. 287's `…` bullet was not updated (N4). |
| W16 unsettled wording | Closed | 286 acceptance: "the app restores nothing". |
| W17 particle | Closed | 286 acceptance ("'보고서'를"); Verification (the particle helper). |
| W18 Esc files | Closed | 287 (`isDialogLayerOpen`); 289 ("the edit-mode step … in `use-breadcrumb-reveal.ts` and `grid-runtime.tsx`"; its Phase 55 disables stay). |
| W19 stale rows | Closed | DESIGN_TOKENS jiggle and pencil rows, Pencil sample; SPEC Technology table. |
| W20 Undoing text vs loader | Closed | SPEC Undo: "switches at once … its loader appears after `DISPLAY_DELAY_MS`". |
| W21 Tab acceptance on a Node's Grid | Closed | 288 acceptance. |
| W22 touch emulation limits | Closed | 287 touch bullet. |
| W23 window opened on the Calendar | Closed | 286 Verification. |
| T1 reduced motion in 287 | Closed | 287 Verification ("the menu opens and the `…` shows without animation"); the loader's reduced motion in N4. |
| T2 wide-card focus ring | Closed | 288 Verification. |
| T3 touch on an empty cell | Closed | 289 Verification (`hasTouch`). |
| F1 board@commit | Closed | Shared rule "Look": "`grid-final-board@d32fc5f`". |
| F2 288 R4 count | Closed | 288 R4: (5 situations) × 2 = 10; Verification "the 10 R4 pictures". |
| F3 small stages | Closed | Shared rule "Look": 285 and 290 stage 1 are "small surfaces taken whole". |
| Authority Decision 14 | Closed | The phase Authority names "Decisions 12, 14 and 15". |

### Flows re-traced for D1–D4

| # | Flow | States and data effects | Task / files | Acceptance / check | Status |
|---|---|---|---|---|---|
| 10 | Promote from the card menu (D1) | the menu closes; the loader shows in the `…`, which stays visible; the card is busy (no menu, no `Delete`); success makes a Node in the same cell; failure gives the failure toast | 287 (Files, Verification) | "Promote under a slow answer: the menu closed, the loader in the visible `…`…" | ⚠️ N1, N2 |
| 37 | Promote from the window (D1) | as today: the menu closes and the `…` loader shows (`bit-detail-popup.tsx:381-391` already disables the `…` while busy) | 290 | "Promote from the window (server-confirmed, with its loader)" | ✅ |
| 15 | Dragging a built-in card (D2) | no target, so Search stays in its place; a drop lands on a cell as an ordinary move; the owner refusal is a second guard | 286 | "dragging the 아이디어 card shows no target"; "target absent"; "a built-in Node refused before any write" | ⚠️ N7 |
| 25 | Undo with no answer, refetch failure, offline (D3) | Undoing until `refetched`; back closes (+ nearest-cell toast); in Trash gives 휴지통-4 + 재시도; `null` closes with nothing; offline gives the offline toast, then the Undo button and the timer | 286 owner and store | owner tests (back, in Trash, unsettled, offline); store tests (`kept` true, false, null; never resent) | ⚠️ N5 |
| 62 | Trash screen restore after the store change (new) | same `restoreFailed` toast; now after the refetch rather than at the timeout | 286 (regression check) | "the Trash screen's restore with an unknown outcome behaves as today" | ⚠️ N6 |
| 42 | Names on cards and cells (D4) | the `…` name, the empty-cell names and the stops' names in the screen language (English until the card family phase); Korean rows written | Shared rule "Language"; 287, 288 copy | KO/EN with the switch | ✅ |

Consistency check across SPEC, plan, DESIGN_TOKENS and DECISION: D1–D4 read the same in all four, except N3 and N4 (plan wording left behind). The #10 test: the only change to the §5.2 row is that "selected" was removed. No new check was added. The new loader-in-`…` state is covered by 287's browser check, and its reduced-motion form by N4.

### New or remaining items

| # | Flow | Severity · confidence · marked | Line to change and the proposed text |
|---|---|---|---|
| N1 | 10 | medium · high · marked | **Path:** 288's `Delete`/`Backspace` handler on a focused card.<br>**Trigger:** press `Delete` on a Bit whose Promote (started from its menu) is still waiting.<br>**Consequence:** D1 says the busy card ignores `Delete`, but that rule sits only in 287, where no `Delete` key exists yet (it arrives in 288). 288's Keys bullet says "nothing on a built-in card" only. A Move to Trash would hide the Bit mid-promotion; after the promote, the `soft_delete_bit` on the same chain fails and the rolled-back toast shows.<br>**288 Keys bullet:** "nothing on a built-in card or on a busy card (a Promote waiting, D1)".<br>**288 Verification:** add "`Delete` and `Backspace` on a card whose Promote is waiting do nothing".<br>**287 Verification:** reword the check to "the card's menu not opening by right-click or `…` until the answer". |
| N2 | 10 | low · medium · marked | **Trigger:** drag a Bit card while its Promote waits.<br>**Consequence:** D1's busy rule names the menu and `Delete`, not the drag. The move queues on the same `bits:<id>` chain, then fails against the promoted Bit, giving the rolled-back move toast.<br>Add to SPEC "Promote to Node" (D1 sentence) and 287: "a busy card does not start a drag either" (the smallest reading of "busy"). If the user prefers otherwise, record it. |
| N3 | — | low · high · unmarked | Shared rule "Look" still says "forced-colours mode for its hot, selected, open and focus states", against the amended §5.2 row and SPEC. Delete "selected,". |
| N4 | 2 | low · high · unmarked | 287's `…` bullet still reads "shown on pointer, focus and while open, pressed while open".<br>Replace with: "shown on pointer, focus, while its menu is open and while its loader runs; pressed only while the menu it opened is open (right-click and keyboard leave it unpressed, as the board draws)".<br>287 Verification, add: "after a right-click the `…` shows unpressed; under reduced motion the loader in the `…` does not turn". |
| N5 | 25 | low · high · unmarked | SPEC Undo and 286 say "a failed refetch closes it with nothing". The store's `kept = null` also covers a refetch that answered while the timed-out request was still open (`snapshot-store.ts:484-487`).<br>Reword: "a refetch that settles nothing (it failed, or it answered while the request was still open) closes it with nothing".<br>286's store bullet, add: "`kept` from the base row: live `true`; in Trash or gone `false`". |
| N6 | 62 | low · high · unmarked | **286 store bullet:** "keeps today's behaviour" holds for the toast, but the Trash row's Restore stays busy until the refetch settles, not just to the timeout. A `kept: true` still shows today's "Couldn't restore" (an existing wrong message, unchanged until the Trash phase).<br>Say both, and add to the regression check: "the same toast, after the refetch; the Restore button busy until then". |
| N7 | 15 | low · high · unmarked | **286 Files:** "`use-dnd.ts` or `sidebar.tsx`". Neither knows the dragged Node is built-in (fact 3 above).<br>Name the source: "`grid-view.tsx` adds the Node's built-in flag to its drag data (and `DragActiveItem`), or the sidebar reads the Node by id from the snapshot". Add the chosen file to 286's Files and the register (`grid-shell` or `saas-dnd`). |

### Summary (pass 2)

- Flows traced: 62 (pass 1's 61, plus 62: the Trash screen restore after the store change)
- Fully owned: 49
- Weak: 5 (flows 2, 10, 15, 25, 62: N4, N1 and N2, N7, N5, N6); one consistency item outside the flows (N3)
- Gaps: 0
- Deferred: 8 (54–61, unchanged)
- Decision prerequisites: 0 open / 4 closed (DP-60-1 to DP-60-4: real-use DECISION "Flow review answers" D1–D4, user 2026-12-21) / 0 scoped out
- Pass-1 items: G1–G3, W3–W14, W16–W23, T1–T3, F1–F3 and the Authority line Closed; W15 Changed (rest in N4)
- **Flow ownership: PASS**
- **Implementation readiness: READY.** No open prerequisite. N1 (medium, marked) should be applied to the plan now, and at the latest before Task 288 starts. N2–N7 are wording and file-list items the plan author can apply in the same edit. None blocks Task 285 or 286.

## Applied after pass 2 (plan author, 2026-12-21)

Not a review pass: the plan author's record of how pass 2's items were applied.

| # | Where it was applied |
|---|---|
| N1 | Task 288 Keys bullet ("nothing on a built-in card or on a busy card, a Promote waiting: D1") and Verification (`Delete`/`Backspace` on a card whose Promote is waiting); Task 287's check reworded (menu not opening by right-click or `…`) |
| N2 | SPEC "Promote to Node" (a busy card does not start a drag), Task 287 Files and Verification, DECISION D1 (marked as N2, shown to the user with the plan); register `saas-dnd` |
| N3 | Plan Shared rule "Look": "hot, open and focus states" |
| N4 | Task 287's `…` bullet (shown while its loader runs; pressed only for its own menu) and Verification (unpressed after a right-click; the loader still under reduced motion) |
| N5 | SPEC Undo bullet, Task 286 owner and store bullets ("a refetch that settles nothing, failed or answered while the request was still open"; `kept` judged from the base row), DECISION D3 |
| N6 | Task 286 store bullet (the Trash screen's two known effects) and its regression check (the same toast after the refetch, the Restore button busy until then) |
| N7 | Task 286 Files (`grid-view.tsx` drag data and `DragActiveItem` carry the built-in flag; `sidebar.tsx` hides the target); register `grid-shell`, `saas-dnd`, `saas-sidebar` |

Flow ownership stays PASS with Gap 0; implementation readiness READY.
