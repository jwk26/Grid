# Flow-Trace Review: Phases 63–65 (Visual Stage Bundle 4)

**Reviewed:** 2026-12-24 (pass 1), 2026-12-24 (pass 2, the repairs), 2026-12-24 (pass 3, the step-back rule and the repairs of N1, N2 and L1 to L8); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 298–305; Phase Index, Readiness, Dependency Graph and Register rows)
- Canonical commit `fa197dcd` (SPEC, SCHEMA, DESIGN_TOKENS, PLANNING_STANDARD)
- The DECISION, PROMOTION_MAP, deferred rows and `ko-copy.tsv` that the request names
- Pass 2: the working-tree diff of EXECUTION_PLAN, SPEC, SCHEMA and the real-use DECISION
- The code cited below, and the board checkout at `d32fc5f` (read only)

**Decision prerequisites:** W1, W2 and W12 are decided (user, 2026-12-24). One product question is left, whether a project's window names its target once another page is behind it (N3, needed by Task 304). None stops Phase 63, Phase 64 or Task 303, but N3's first point belongs in Task 303.

**Verdict: PASS WITH NOTES.** No Gap (pass 1: 4 Gaps, 15 Weak rows; pass 2: 3 Weak rows). All ten repairs of pass 2 are in place. The step-back rule has a task and checks; two medium points are open in it, N3 and N4. By reading only: no test, app, database or browser was run.

## 1. Facts checked against the code

1. **Latest SQL bodies.** True: no migration after `20261037000000` redefines `create_bit`, `create_node`, `update_bit` or `update_node`. `update_node` already has a third argument, `p_reserved_cells`, so the new one is its fourth.
2. **Refusal rows.** `create_bit` and `create_node` return the locked parent in `changes` when they refuse a deadline. `update_node` puts the parent in `v_rows` only when the parent changes, so a field edit has no parent row today.
3. **Lock settling.** `update_bit` repeats its row locks up to three times when the Bit moved meanwhile. A field edit in `update_node` locks only its own row and has no such loop.
4. **Store errors.** `rejectionError` (`supabase-store.ts:522`) already turns `deadline_exceeds_parent` into `DeadlineConflictError` for creates and for Nodes, not only for a Bit's update.
5. **Store options.** `createNode`, `createBit` and `updateNode` take `ReportOption`. `updateBit` takes only `ExtendParentOption` (`datastore.ts:291`), so it always reports a refusal itself. `updateNode` accepts `language` and does not pass it on (`supabase-store.ts:715`).
6. **Lint scope.** Outside tests, `src/components`, `src/app` and `src/stores` import only types from `datastore`. They do import values from `connection`, `write-errors` and `write-failure` in 12 files.
7. **Icons.** `NODE_ICON_MAP` has 66 names. 28 of them have a board drawing, `Cells` gets the new one, and 37 have none. The nine new names are the ones the DECISION lists. `NODE_ICON_NAMES` is `Object.keys(NODE_ICON_MAP)` and feeds four pickers: the three dialogs and the task window.
8. **Date picker.** `applyTime` runs on every keystroke and calls `onChange` as soon as hour and minute both parse (`date-first-deadline-picker.tsx`).
9. **`pendingButton(busy, blocked)`.** `busy` keeps the focus; `blocked` sets the real `disabled`, which cannot take it.
10. **Quick add and Back.** A step back creates the item from a valid title. The text is lost only when nothing can be created (SPEC Quick add).
11. **Breadcrumb date.** It asks when a shorter deadline leaves tasks later than their project (`getChildDeadlineConflicts`). Today's Edit Node dialog does not.
12. **Shared files of 63 and 64.** The claim holds: none in `src/` or `supabase/`. Phase 64 needs nothing from Phase 63.
13. **Scenes.** All 17 `create` rows exist in the board's `table.ts`. 1 + 9 + 6 + 1 = 17, and the sizes match §5.2.
14. **Copy rows.** Every 만들기 row is named by a task, apart from the demo names 만들기-80 to 84. 확정 is empty for 만들기-9, 10, 41 to 79, 85 and 86.
15. **Removal order.** Sound: `dialog-fit` stays until 305 for the Edit Node dialog, and `selectableParentIds` keeps a user (`parent-list.ts`).

16. **The removal panel on the Ideas page** (pass 2). `ExternalScratchRemovalTransition` (`triage-workspace.tsx`) listens to `focusin` on the document and takes the focus back whenever it goes outside the panel. Without drafts it moves on by itself after five seconds; with drafts it starts paused.
17. **Full projects in the parent list** (pass 2). `use-parent-list.ts` leaves every full project out of what the keys can select.
18. **What survives a page change** (pass 3). The dialogs' host stands in `providers.tsx`, above every page, so an open window and its form outlive a route change. Only `shown.page === page` in `create-dialogs.tsx` closes it today. `useOpening` follows the request, not the page, so a late answer still finds its window.
19. **What the request holds** (pass 3). A task's request has one `parentId`. Opened by `⌘Enter` in the launcher it is the project chosen there, not the Grid in view, and nothing keeps that Grid.

## 2. Flow-trace table

The Status column is the state after pass 3.

| # | Flow / source | Entry / actor | States and data effects | Task / files | Observable acceptance | Boundary cases | Status |
|---|---|---|---|---|---|---|---|
| 1 | Create past the parent's deadline (SCHEMA Hook 2) | `create_bit`, `create_node` with `true` | item and parent in one transaction; refused otherwise | 298 | 15th to 18th, both rows in one answer | full Grid, limit, Home, other account covered | ✅ Owned |
| 2 | A project's edit, three-valued argument | `update_node` | null: not looked at; `false`: refused; `true`: extended | 298 | an edit without the argument saves as today | settled again, parent's row returned (W3) | ✅ Owned |
| 3 | Old callers | deployed code, open tabs, rollback | today's answers | 298 | old arguments through REST; one signature per name | covered | ✅ Owned |
| 4 | Store: create with the option | hook | item shown at once, parent from `changes` | 299 | both in the snapshot after one call | refetch while waiting covered | ✅ Owned |
| 5 | Store: a task's edit from a window | hook | refusal told by the window only | 299, 305 | refused and offline update tested | one message for one refusal, in the given language (G1) | ✅ Owned |
| 6 | Unknown outcome of an extension | lost answer | refetch settles both; never resent | 299 | kept, not kept, unsettled | covered | ✅ Owned |
| 7 | Production close of 63 | owner | backup, one migration, merge | 63 shared rules | counts and short check in the ledger | covered | ✅ Owned |
| 8 | One local Supabase, two sessions | hold file | lock, wait, release | shared rules | a line in the file | every use held, the file belongs to the phase (W4; L2) | ✅ Owned |
| 9 | Hook-boundary rule | `pnpm lint` | error or pass | 300 | `getDataStore()` in a component fails | allowed modules named (W5) | ✅ Owned |
| 10 | 열기 and launcher results after the move into a hook | press, `Enter` | navigates; leave question | 300 | opens as before, a moved task too | covered | ✅ Owned |
| 11 | Project icons in launcher and parent list | open the launcher | read only; no drawing shows Folder | 301 | 사이트 개편 with its icon | random default only with a drawing (W6) | ✅ Owned |
| 12 | Icon picker as a part | catalog, keys | gives a choice, saves nothing | 301 | one `Tab`, arrows, `Enter` | short last row covered | ✅ Owned |
| 13 | Eight colours, next colour | quick add, launcher | stored value never rewritten | 301 | three in a row differ | grey and malformed covered | ✅ Owned |
| 14 | Idea window: open, save, toast | `+`, launcher | one create in Ideas; closes on the answer | 302 | 세탁소 case with 보기 | held and doubled `Enter` covered | ✅ Owned |
| 15 | Idea window: refused, unsettled, offline, too long | `Enter` | window and text stay; line or offline toast | 302 | forced refusal; 201 letters | covered | ✅ Owned |
| 16 | Idea window: leaving | `Esc`, outside, toast, sign-out | asks with text; focus back | 302 | `Esc` with text asks | closing while a save runs (W1); the removal panel waits (N2; L10) | ✅ Owned |
| 17 | New idea selected on the Ideas page | capture there | selection request | 302 | page mounted, open editor, other page | covered | ✅ Owned |
| 18 | Create window: ways in and defaults | `+`, cell menu, launcher | nothing written | 303 | cursor in the title, button dimmed | covered | ✅ Owned |
| 19 | Kind toggle | `←` `→` | title and deadline kept | 303 | back again, 높음 is still set | the 할 일 side dimmed until 304, tested there on Home (G2) | ✅ Owned |
| 20 | Title, count, `Enter`, `⌘Enter` | keys | nothing cut | 303 | 208 letters | dimmed button that takes the focus (W8; L6) | ✅ Owned |
| 21 | Icon, colour, priority | keys, pointer | form state only | 303 | project side shows both | covered | ✅ Owned |
| 22 | Deadline row and picker | keys, pointer | form state only | 303 | a date and `Enter` make the task | 종일, 28px cells, no room below covered | ✅ Owned |
| 23 | Create outcomes | button, `Enter` | one create; line or toast | 303 | forced refusal keeps everything | covered | ✅ Owned |
| 24 | Parent field | 변경, open list | form state only | 304 | full project dimmed | `Esc` with no parent (W10); focus to the title (N1) | ✅ Owned |
| 25 | Cell create with another parent | cell menu, then 변경 | cell must be dropped | 304 | a create from a cell with another parent | cell dropped, focus back to the opening cell (W11) | ✅ Owned |
| 26 | Deadline question in a create | date, time, parent, kind | nothing written until 만들기 | 304 | 취소 restores, 늦추기 keeps | asks once the time window closes; times on one day (W9; L4) | ✅ Owned |
| 27 | Save with the extension | 만들기 | one request | 304 | both change in one request | refused, unknown, offline covered | ✅ Owned |
| 28 | Leaving a create window | `Esc`, `×`, 취소, outside, toast, Back | asks with a title | 304 | each way out | while a save runs (W1); a page change is row 45 | ✅ Owned |
| 29 | Create from the Calendar's `+` | `+` → 할 일 | asks for the parent | 304 | list open, cursor in its search | covered but for W10 | ✅ Owned |
| 30 | `⌘Enter` in the launcher | chip | title and parent filled in | 303, 304 | window with both | the row names 마감 again (W13) | ✅ Owned |
| 31 | Open an edit window | 수정, three ways | read only | 305 | opens with its values | covered | ✅ Owned |
| 32 | Save an edit | `Enter`, 저장 | only what changed; one call | 305 | title only; colour only | title in a full Grid, own project again (G3; L5) | ✅ Owned |
| 33 | An edit's deadline past the parent's | date or parent | asks; one call | 305 | asked on a date, not on a title | covered | ✅ Owned |
| 34 | A project's deadline made earlier | date in 프로젝트 수정 | its tasks become late | 305 | saved without a question | decided (W2), tested (L7) | ✅ Owned |
| 35 | Move by 변경 in an edit | 저장 | one `updateBit`, Placement, toast | 305 | task moves; 열기 opens it | full, taken, vanished target covered | ✅ Owned |
| 36 | Leaving an edit window | `Esc`, `×`, 취소, outside, toast, Back | asks for any change | 305 | `Esc` after a colour | six ways out, four states each (G4) | ✅ Owned |
| 37 | Item gone while its window is open | other tab | window closes | 305 | trashed, archived, moved | covered | ✅ Owned |
| 38 | Copy rows | builder, user | rows into the resources | 301–305 | table test | one owner for each row, empty ones read at the stage (W14) | ✅ Owned |
| 39 | Deferred rows close | phase close | index updated | 302–305 | named in the tasks | mi-2 and Issue 5 in 303, mi-3 in 304 (W15) | ✅ Owned |
| 40 | Old dialogs removed | builder | no reference left | 304, 305 | search finds none | order is sound | ✅ Owned |
| 41 | Deadline question elsewhere | task window, Calendar, breadcrumb | today's question | — | — | their phases (Phase 57 mi-9) | ⏸ Deferred |
| 42 | Create on a Calendar day | day cell | date filled in | 304 leaves room | — | Calendar phase (PROMOTION_MAP §3.4) | ⏸ Deferred |
| 43 | Project icons on cards and other screens | — | Lucide until then | — | — | card family phase | ⏸ Deferred |
| 44 | A task's description | task window | stays there | — | still editable (305) | phase that redraws that window | ⏸ Deferred |
| 45 | The page changes under a create or edit window (SPEC Closing) | Back, Forward, a task window that goes away | stays with something to lose, closes without; target kept | 304, 305 | Back from 사이트 개편 with a title, `Enter` makes the task there | a project's target (N3), an unavailable page behind it (N4) | ⚠️ Weak |

**Counts after pass 3:** 40 Owned, 1 Weak, 4 Deferred, 0 Gap of 45 (pass 2: 37, 3, 4, 0 of 44; pass 1: 21, 15, 4, 4).

## 3. Gaps and Weak items (pass 1, as found)

### Gaps

**G1. The store cannot keep quiet about a refused task save. High. Mechanical.**
- Task 305 saves a task with one `updateBit` and shows a refusal in the window. `updateBit` takes no `report` or `language` (`datastore.ts:291`, `supabase-store.ts:799`).
- So each refused save would show the refusal line and also the store's English rolled-back toast. Offline, the toast is English for tasks and projects alike, since `updateNode` drops `language` too.
- Task 299 lists new options for `createNode`, `createBit` and `updateNode` only. Phase 65 says the store's options are "not built again", and the Register gives `datastore.ts` and `supabase-store.ts` to no Phase 65 task.
- Repair: in Task 299, `updateBit` also takes `ReportOption`, and both updates pass `language` to the offline toast. Test one refused and one offline update of each kind: no report, and the toast in the given language. Task 305 expects exactly one message.

**G2. Task 303 has no parent for a project window switched to 할 일. Medium. Mechanical.**
- Its stopgap covers a task *opened* without a parent. On Home, the Calendar, Ideas or Trash, `+` → 프로젝트 opens the new window, and the toggle then gives a task with no parent and no parent field until Task 304.
- Task 303 also has no answer for a deadline past the parent's: the old line goes and the question comes in 304. The user judges two stages in this state.
- Repair: until 304, the 할 일 side is dimmed where no parent is known, and a deadline past the parent's gets a plain refusal line. Name both as stopgaps in 303, and let 304 remove them and test the switch on Home.

**G3. An item in a full Grid cannot be edited. Medium. Mechanical.**
- SPEC "Creating and saving" dims the button while "the parent's Grid is full", and covers 만들기 and 저장 alike. A task in a full Grid could not even get a new title, and neither could a project.
- The parent list also dims the task's own project as full, so after 변경 the user cannot choose it again.
- Full Grids are rare (162 cells), but there it happens every time.
- Repair: SPEC says that a full Grid counts only for a create or for a *changed* parent, and that the item's own project can always be chosen. Task 305 tests a title edit and a return to the old parent in a full Grid.

**G4. The ways out of an edit window are not verified. Medium. Mechanical.**
- PLANNING_STANDARD §5.2 (Phase 65) requires "every way in and every way out, with and without text". Task 304 does this for creates. Task 305 names only `Esc` after a colour change.
- An edit asks by another rule (any difference from the opening values), so 304's tests do not prove it.
- Repair: add to 305 `×`, 취소, a press outside, 열기 on a toast, and Back, each with a change, with none, and with a change taken back.

### Weak items

**W1. Leaving while a save is on its way is unsaid. Medium. Product.**
- The windows stay open until the answer, up to 15 seconds or more. SPEC says that `Esc` asks before text is lost, but this text has already been sent.
- As written, a user could answer 지우기 and still get the item. It is also unsaid whether the fields can be edited meanwhile.
- Recommendation: as today, the window closes without asking while its save runs, the late answer is told by its toast, and the fields are read-only until the answer. Put it in SPEC for all three windows, and in Tasks 302, 304 and 305.

**W2. A project's earlier deadline asks nothing in its edit window. Medium. Product.**
- The breadcrumb's date asks when tasks inside would be later than the project (fact 11). The new window can make the same change, and SPEC does not mention it.
- Options: (a) no question, as in today's Edit Node dialog; (b) the breadcrumb's question here too.
- Recommendation: (a), written into SPEC. No date is lost, and (b) adds a second question to one save.

**W3. `update_node()` with the argument: two contract points are missing. Medium. Mechanical.**
- *The Node moves between the first read and the lock.* The call has then locked the old parent. The plan says it "reads both again under the lock", not what follows. Its concurrency tests name the *parent's* move, not the Node's own. Repair: settle again as `update_bit` does (three tries, then `40001`), and test the Node's own move in both orders.
- *A refused field edit returns no parent row today* (fact 2). The question after a server refusal must name the parent's present date. Repair: say in SCHEMA and Task 298 that `deadline_exceeds_parent` returns the parent in `changes`, and test it.
- Also state what `true` does under a trashed or archived parent. The tests list the case without an expected answer (low).

**W4. The hold file does not cover every use of the database. Medium. Mechanical.**
- Phase 63 takes it only for `pnpm test:db`. Task 299 also opens the app in a browser, and Phase 64's close can reset the database under it. A separate `supabase db reset`, which Task 298 needs before `pg_get_functiondef()`, is not covered either.
- "After it was held by Phase 63, Phase 64 seeds again" cannot be noticed when Phase 63 took and released it between two checks.
- "Only the one that wrote it deletes it" leaves a crashed session's file with no owner. The plan does not say that a new session of the same phase may remove it.
- After Phase 64's close resets the database without Phase 63's migration, Phase 63 has to reset before any single suite.
- Repair: hold it for every reset, single database suite and browser check in both phases; Phase 64 seeds each time it takes the file; the file belongs to the *phase* it names, so that phase's next session may delete it after checking that nothing of its own still runs.

**W5. The lint rule can be read two ways. Low. Mechanical.** "Nothing else from the store's own files" would also forbid `connection`, `write-errors` and `write-failure`, which 12 files import as values (fact 6). Repair: restrict `datastore`, `supabase-store`, `supabase-calls`, `snapshot-store` and `supabase-client`, and name the three others as allowed.

**W6. Between the merges of 64 and 65, many new projects show Folder in the launcher. Medium. Mechanical.**
- Today's Create Node dialog picks a random icon out of 66, and 37 of them have no drawing (fact 7). More than half of the projects made there would have one icon on the card and Folder in the launcher.
- If the nine new names simply join the map, all four pickers list 75 icons. If `NODE_ICON_NAMES` becomes the new list, today's dialogs and the task window lose 37.
- Repair: Task 301 gives the picker its own list, keeps `NODE_ICON_NAMES` at today's names, and lets the dialog's random default choose only icons with a drawing. An old icon chosen by hand still shows Folder, as decided.

**W7. A page's own question over an open window is unsaid. Low. Mechanical.** On the Ideas page an idea removed in another tab raises a panel. The launcher has a rule for it; the idea window, which now holds the focus, has none. 보기 with text can also ask twice: the window's question, then the page's leave question, after which the text is already gone. Repair: say in SPEC which one shows first, and add the removal case to Task 302.

**W8. `pendingButton` does not do what Task 303 says. Low. Mechanical.** Its `blocked` state is really `disabled`, so a dimmed button cannot take the focus (fact 9). Repair: Task 303 names the change to `use-pending-action.ts`, or sets `aria-disabled` itself, and tests `Tab` to a dimmed button.

**W9. The deadline question can interrupt typing and show one date twice. Medium. Mechanical.**
- The picker reports a time after the first minute digit (fact 8). With a parent due at 14:00, typing 15:30 raises the question at 15:03, and its focused 취소 takes the time back.
- When only the time conflicts, both dates in the question are the same day. 할일창-1 has no time in it.
- Repair: the question comes when the time popover closes (`Enter`, a press outside). With the same day on both sides it shows the times. Add both to Task 304's tests.

**W10. The parent list with no parent chosen. Medium. Mechanical.** SPEC says that `Esc` closes the list, and also that without a parent the list "is open from the start". On the Calendar the focus begins there, so the first `Esc` has no defined result. Where the focus goes after a parent is chosen is unsaid too. Repair: with no parent, `Esc` goes on to the window; after a choice the focus goes to the title when it is empty, otherwise to 변경. Test both in Task 304.

**W11. A create from a cell keeps that cell after its parent changed. Medium. Mechanical.** SPEC keeps the cell only "while the item goes into that Grid", but no task tests it. The host also returns the focus to the asked page with the new item's coordinates (`create-dialogs.tsx`, `landed.current`), which would be a stranger's cell. Repair: Task 304 drops the cell when the parent changes, returns the focus to the cell that opened the window, and tests it.

**W12. A SPEC sentence is not true. Low. Mechanical.** "The window goes with its text, as the quick-add field does": quick add *creates* the item on Back when its title is valid (fact 10). Repair: drop the comparison. The rule itself is the user's decision.

**W13. The launcher still says that a task without a parent has no deadline. Low. Mechanical.** `launcher-row.tsx` hides 마감 · 중요도 on 자세히 설정… when the parent is asked for. From Task 304 that window has a deadline. No task and no Register row names the file. Repair: add it to Task 304.

**W14. Copy rows. Low. Mechanical.** Tasks 303 and 305 name 만들기-41 to 46 and 만들기-10, whose 확정 is empty, without the step that Task 301 has for its own rows. 만들기-14 and 만들기-28 are named by both 303 and 304. 만들기-12, 24, 27 and 메뉴-14 are in the resources already. Repair: say that the user settles the empty rows at the stage, and give each row one owner.

**W15. Three deferred rows have no closing task. Low. Mechanical.** Phase 55 mi-2, Phase 55 mi-3 and Phase 3 Issue 5 belong to this bundle by PROMOTION_MAP §6, but no task names them. For mi-2, an empty title with the fields scrolled down needs a visible answer. Repair: 303 closes mi-2 (with that check) and Issue 5; 304 closes mi-3.

**Also noted (low).** Task 302 checks a step back but does not say "on the production build", which Phase 48 mi-3 requires.

## 4. Pass 2 — the repairs

### Disposition of pass 1's findings

| Finding | Repair | Disposition |
|---|---|---|
| G1 | Task 299: `updateBit` takes `ReportOption`, both updates pass `language`; refused and offline update tested; 305 tests one message | Closed |
| G2 | Task 303 dims the 할 일 side and gives a refusal line; 304 removes both and tests the switch on Home | Closed |
| G3 | SPEC counts a full Grid only for a create or a new parent; tested in 305 | Closed (L5) |
| G4 | Task 305 names six ways out, each in four states | Closed |
| W1 | SPEC and Tasks 302, 304, 305: closes without asking, fields read-only until the answer | Closed; user confirms |
| W2 | SPEC: saved without a question | Rule closed, user confirms; no check (L7) |
| W3 | SCHEMA and Task 298: lock set settled again, parent's row on a deadline refusal, inactive parent | Closed (L1) |
| W4 | Held for every use; owned by the phase; 64 seeds at each take | Closed (L2) |
| W5 | Restricted and allowed modules named | Closed |
| W6 | Own list for the picker; old names stay; random default only with a drawing | Closed |
| W7 | SPEC: the page's question waits below the idea window | **Open as N2**; the order of the two questions is closed |
| W8 | Task 303 gives `pendingButton()` a dimmed state that takes the focus | Closed (L6) |
| W9 | Asks when the time window closes; times on the same day | Closed (L4) |
| W10 | `Esc` is the window's when no parent is chosen | Closed (L3); the focus rule is **N1** |
| W11 | Cell dropped, focus back to the opening cell; tested in 304 | Closed |
| W12 | SPEC and DECISION say that quick add differs | Closed; user confirms |
| W13 | Task 304 names `launcher-row.tsx` | Closed |
| W14 | One owner for each row; empty 확정 read at the stage | Closed |
| W15 | 303 closes mi-2 and Issue 5, 304 closes mi-3 | Closed |

### What was judged in the repairs

- **Hold file.** One file, created atomically, so both phases cannot hold it at once. There is no second lock, so they cannot wait for each other in a circle. One phase can wait long, for example while a window waits for the user; the 12-hour rule covers that.
- **"Read-only until the answer" beside "closed meanwhile it asks nothing".** They agree: nothing can be typed after the send, so nothing unsent is lost. A refusal that comes after the close is told by the toast, a deadline refusal too.
- **Inactive parent.** True of the code: `update_bit` checks the parent's state only when the parent changes, and extends it otherwise. A create still refuses an inactive parent.
- **Parent's row on a refusal.** The store applies the `changes` of a refusal to its base, so the question can read the present date.
- **Stopgaps.** Task 303 names both and Task 304 removes both. Neither reaches `main`.

### New findings

**N1. After a parent is chosen, the next `Enter` opens the list again. Medium. Mechanical.**
- The rule came from pass 1's own proposal for W10, and it was wrong for the most common path.
- On Home: type a title, `Enter` goes to the list, `Enter` chooses the project. The title is not empty, so the focus goes to 변경. The `Enter` that should create the task presses 변경 and reopens the list. A held `Enter` can do the same at once.
- Repair: after a choice the focus always goes to the title, the caret at its end, and the key that chose is dropped while held. Change the SPEC sentence, and test "title, `Enter`, `Enter`, `Enter` makes one task" in 304.

**N2. The removal panel cannot wait below the idea window as SPEC now says. Medium. Mechanical.**
- The panel takes the focus back on every `focusin` outside it (fact 16). The new idea window holds the focus too, so the two would pull it back and forth.
- Without drafts, the panel also moves on after five seconds. It would not wait, and the user would never see it.
- It needs an idea removed in another tab while the window is open on the Ideas page. That is rare, but the window can become unusable, and Task 302 already tests this case.
- Repair: while a window lies over it, the panel neither takes the focus nor counts down; both start when that window closes. Task 302 names `triage-workspace.tsx` with its test, and the Register's `workspace-component` rows get 302. The same rule then serves the create window, which can stand over that page too.

**Low, all mechanical**
- **L1.** Task 298 tests "the parent's row in every refusal", but a missing parent or another account's has no row to return. Say "in every deadline refusal", as SCHEMA does.
- **L2.** Hold file: a crashed session can leave its dev server running, so "nothing still runs" never comes true; say that the next session stops it first, unless a window waits for the user. Phase 63 should reset before its next *use* of the database, not only before a suite. Phase 59, if it opens, takes the file too.
- **L3.** SPEC Closing still says that `Esc` closes an open parent list first. Add "opened by 변경".
- **L4.** Task 304 needs the date picker to tell when its time window closes, but neither its files nor the Register name the picker. Turning 종일 on can also make an item later, and a same-day question should then show 종일 in place of a time.
- **L5.** The item's own full project can be chosen again only if `use-parent-list.ts` changes (fact 17); name it in Task 305. Register rows to bring up to date: `launcher` (304 `launcher-row.tsx`, 305), `saas-datastore` (`updateBit`).
- **L6.** A button dimmed by `aria-disabled` can still be pressed. Task 303 tests only `Tab` to it; add that a press and `Enter` on it do nothing.
- **L7.** Task 305 has no check for W2's rule: a project's date moved before its tasks' is saved without a question.
- **L8.** SPEC Write feel says that "only a create" tells that a save could not be confirmed. The edit window now says it too. Older than the repairs; missed in pass 1.

## 5. Pass 3 — the step-back rule and pass 2's repairs

### Disposition

| Item | Disposition |
|---|---|
| N1 | Closed. The focus goes to the title and the held key is dropped; "a title and three `Enter`" is tested in 304 |
| N2 | Closed. The panel takes no focus and its time stands still under a window; Task 302 and the Register name the file and its test (L10) |
| L1 | Closed. "Every refusal for the deadline" |
| L2 | Closed. Leftover server, reset before the next use, Phase 59, and the 30-minute and 12-hour reports |
| L3 | Closed. "Parent list opened by 변경" |
| L4 | Closed. 304 names the picker, 종일 on and off, and 종일 on the same day (L13) |
| L5 | Closed. 305 names `use-parent-list.ts`; the Register rows are up to date |
| L6 | Closed. A press and a key on a dimmed button are tested |
| L7 | Closed. Tested in 305 |
| L8 | Closed. SPEC Write feel names the edit window |
| W1, W2 | Decided as recommended; written and tested |
| W2, the mark | Closed. `deadline-conflict-overlay.tsx` has no caller, as SCHEMA now says, and PROMOTION_MAP §7 row 5 owns the question |
| W12 | Decided: the window stays. Judged below |

### What reacts to a page change under an open window

| What | Finding |
|---|---|
| Focus on entering a Grid | Safe. `takeGridEntry` gives the focus only when no dialog layer is open |
| Focus trap | Safe. The window's focus is held by Radix, and it is drawn outside the page |
| Deepest-level notice | Safe. It waits until every dialog is gone |
| Task window that comes with Back or Forward | Safe. It takes the focus only on a wish, and lies under the window |
| Task window that goes away | Safe. It gives the focus back only when nothing has it |
| `Esc` | Safe. Radix takes the key first; the task window leaves a key that was taken |
| Ideas page, removal panel | Safe with N2's repair, after a step back too |
| Ideas page, leave question | Safe. A step back never raises it, and a toast asks the window first |
| Create toast | Safe. It compares the item's Grid with the address at that moment, so it is the one with 열기 |
| Late answer | Safe (fact 18) |
| Sign-out, another user | Safe for a create; L11 for an edit |
| Unavailable screen | **N4** |
| The kind toggle and a project's target | **N3** |

### New findings

**N3. After the page has changed, a project's target is neither kept for the toggle nor shown. Medium. First point mechanical, second a product question.**
- *Kept.* SPEC sends a project into "the Grid it was opened on". A task's request does not hold that Grid (fact 19). After `⌘Enter` on Home with 사이트 개편 chosen, a switch to 프로젝트 would go into 사이트 개편 in place of Home. A builder who reads the address instead gets it wrong after a step back. Task 304 tests a window opened as a project, not one switched to it afterwards.
- *Shown.* A task's window names its project in the parent field. A project's window names nothing, since the page behind it was the answer. After a step back it shows Home behind it and makes the project in 사이트 개편; only the toast says so, afterwards.
- Repair: from Task 303 the request carries the Grid it was opened on, beside the parent. Task 304 adds two tests: open as 할 일, Back, switch to 프로젝트; and `⌘Enter` with a chosen parent, then the switch. For the second point I recommend one read-only line, "{이름}에", only while another page is behind the window, seen by the user in 304's stage.

**N4. Two SPEC sentences still close the window on a page change. Medium. Mechanical.**
- "One host for the create dialogs" says that they close "when the page under them changes". Phase 65's section replaces only its "fields, lines and fit", so the closing rule still stands beside the new one.
- The unavailable-Grid section (ST30) closes "the create and edit window" whenever that screen appears. A step back can lead to a Grid that was trashed in another tab. The new rule keeps the window there and the old one drops the text.
- Repair: "One host" adds closing to what Phase 65 replaces. ST30 says that the window closes only when its item would go into that Grid, and otherwise stays, as the idea window does. Task 304 tests a step back to a trashed project's Grid.

**Low**
- **L9.** The window closes without a word when the Grid it was opened on is trashed elsewhere, also when another page is behind it by then. For a task, reading the parent as none and opening the list would keep the text, as for a chosen parent. Unsaid too: a task sent to another project, whose own Grid then goes away, switched to 프로젝트; dim that side.
- **L10.** The removal panel is an `alertdialog` itself, so `isLayerDrawn()` would count it as the window over it and it would wait for ever. Task 302 should name what counts (the idea, create and edit windows and their questions) and leave the launcher out, which closes itself for the panel.
- **L11.** `resetAppForUserChange()` closes the create request on a sign-out. Task 305's edit request must go with it; name and test it.
- **L12.** An edit saved after a step back gives no sign but the window closing, since its card is out of view. Say in SPEC that this is meant, or give it a toast.
- **L13.** The Register names the date picker for Task 303 only; Task 304 changes it too. PROMOTION_MAP §9 says two passes.

### How much the rule adds to Phase 65, against dropping the text

**A small to medium addition inside tasks that exist: mostly tests, little code.**
- **Files.** Four that Phase 65 rewrites anyway: `create-dialogs.tsx` (the decision, and the focus on closing), the window's form (it tells the host whether there is something to lose, which the question needs in any case), `quick-capture-store.ts` (the Grid it was opened on) and their tests. No new file is needed.
- **Tasks.** Most of it is in 304. 303 carries the Grid in the request, and 305 gives the edit's own answer.
- **Cases.** About 15 more than for dropping the text, which needs about 4. Tasks 304 and 305 name most of them; N3 and N4 add about 3.
- **Not needed.** No new task, board scene, comparison or database change. No extra user judgment either: N3's line, if wanted, is seen in 304's planned stage.
- **Why it stays small.** The host already stands above the pages, late answers follow the request, and the create owner takes its target from the request. Task 302 proves the same behaviour for the idea window one phase earlier.
- **Where the risk is.** First, an item made in the wrong place, or in a place the user does not expect (N3). Second, where the focus goes when what opened the window is gone. Third, `create-dialogs.tsx` is also where the edit windows arrive in 305, so 304's page-change tests must run again there.

## 6. What was not checked

- Nothing was run: no test, type check, app, browser or database. Lock, timing and focus findings (W3, W9, N2, and pass 3's table) come from reading.
- The board's scenes were counted and their names matched. They were not opened, so differences in their drawings are not judged.
- Whether every icon the demo account uses has a drawing.
- The cost and result of Task 300's trial on compiled code.
- The production steps of Phase 63 beyond comparing them with CLAUDE.md.

## After pass 3 (plan author, 2026-12-24)

Not reviewed again. N3, N4 and L9 to L13 are repaired: SPEC Create and edit windows
(Closing), Quick Capture (One host) and the unavailable Grid's list; Tasks 302 to 305; two
Register rows; PROMOTION_MAP §9. The question of N3 is decided (user, 2026-12-24), wider than
proposed: a project's window names its target whenever that is not the Grid behind it, so on
the Calendar, Trash, the Ideas page and Archive too; Task 303 owns it. For L9 the window still closes when the Grid that its item
would go into is gone, as ST30 has it today.
