# Flow-Trace Review: Phases 70–71 (Visual Stage Bundle 6)

**Reviewed:** 2026-12-27 (pass 1), 2026-12-27 (pass 2, the repairs), 2026-12-28 (pass 3, after Phase 68 closed); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 323–333; Readiness, Dependency Graph, Phase Index, Register, Next Numbers)
- Canonical commit `428b5290` with the working-tree edits of SPEC, SCHEMA, DESIGN_TOKENS, PLANNING_STANDARD, PROMOTION_MAP, `ko-copy.tsv` and `Issues_Deferred.md`
- The real-use, default-theme and Korean-first DECISION entries that the plan cites
- The board at `grid-final-board@e77e248`, Phase 68's committed state at `111b9ff3`, and the code and migrations cited below

**Decision prerequisites:** none open. The two questions of section 5 were answered as recommended, and as SPEC says, after pass 2 (user, 2026-12-27).

**Verdict: PASS WITH NOTES.** No Gap is left (pass 1: 3 Gaps, 15 Weak rows; pass 2: 4 Weak rows). The author wrote the points N1 to N7 of section 4 into the plan and the documents after pass 2; pass 3 (section 7) reviewed them, with every flow that Phase 68 or the matching with it touched: no Gap, 2 Weak rows: one repaired, the other left with a task that the user took out. By reading only: no test, app, database or browser was run.

## 1. Facts checked

**True**

1. **The last three functions (Task 331).** I listed the locks in the last definition of every function. Only `internal.lock_bit_and_node()` (`20261028000000:19`), the move loop of `update_node()` (`20261051000000:438`) and `promote_bit_to_node()` (`20261052000000:702`) settle again while holding their first locks. `set_favorite()` locks twice (`20261046000000:710`). By reading, its second pass only finds rows that a restore inserted, when it holds no row.
2. **Rollback of a block** with a private SQLSTATE releases the row and advisory locks taken in it, except where a block inside has already ended well (`20261055000000:95-97`).
3. **`p_place` adds no deadlock.** Every writer of a Chunk holds its Bit first.
4. **Old callers.** Calls go by argument name (`supabase-calls.ts:123-133`), so one function with a new default answers them.
5. **Counts.** 53 scenes. 58 comparisons: 324: 11, 325: 16, 326: 4, 327: 15, 328: 8, 329: 4; none in 323, 332 and 333. Nine tasks and eight judgments.
6. **The `+` table** equals `launcherTargets()` (`launcher-results.ts`) on every page.
7. **Seed.** 7 ideas, four tasks past their deadline, 쿨러 on level 2, 짐 싸기 under 집안일 › 이사. The examples of Tasks 326, 327, 333 and 328 add up.
8. **The board at 1024×640** shows four Favorites: its limit drops to four with the height step (`SidebarBoard.tsx:680`). Pass 1 said five. That was wrong: I had read the scene's data and not the limit.
9. **The pending effect of Task 323 works with the store as it is**, with the two additions of N2:
   - The view is computed again at every change (`snapshot-store.ts`, `computeState`), so an effect can be a rule in place of a patch.
   - A refetch replaces only the rows below it.
   - Decision 19 holds: `set_favorite()` returns whole rows, so an older row that is skipped is already contained in the newer one.
   - `write()` takes several chain keys, and `send()` takes its own verdict (`isKept`).

**False in the first draft, corrected**

10. A place counted "in the view" at send time, with patches fixed when queued.
11. A check of the store "through the development console"; there is no such handle.
12. `parent-list.ts`, the path's width in `breadcrumbs.tsx:90` and the effect at `grid-runtime.tsx:208` were not named.
13. `setFavorite` could not be refused by the state switch.

## 2. Flow-trace table

The Status column is the state after pass 2; the four Weak rows were repaired after it (N1 to N4).

| # | Flow | Entry / actor | States and data effects | Task / files | Observable acceptance | Boundary cases | Status |
|---|---|---|---|---|---|---|---|
| 1 | Rail: order, zones, names | every page | look only | 324 | Korean names, the order | both languages, balloon | ✅ Owned |
| 2 | Sizes and what stands beside the rail | window size | one value | 324 | 68, 56, 48px | a long path, toasts | ✅ Owned |
| 3 | A window too low for the rail | small laptop | the rail scrolls | 324, 332, 327 | 1024×500 reaches 계정 | the path lies inside the rail | ⚠️ Weak (N1) |
| 4 | One Tab stop, and the path | keyboard | focus | 332 | `Tab` enters once | the stop on Home and below it | ✅ Owned |
| 5 | Current place, lighter mark | any route | `aria-current` | 324, 327 | lime disc | several on the path | ✅ Owned |
| 6 | Menus of the built-in entries | right-click, key, hold | Open | 324; closing 332 | gone after a step back | Calendar too | ✅ Owned |
| 7 | Card let go on the rail; delete target gone | drag | nothing written | 332 | back in its cell | every height, by key, Calendar | ✅ Owned |
| 8 | Badge of 아이디어 | snapshot | none | 325 | 7 | 0, 8, 15, 100 | ✅ Owned |
| 9 | Calendar's mark | clock, data | none | 325 | red "!" | a deadline passes, forced colours | ✅ Owned |
| 10 | Account's marks and sentences | connection, backup | none | 325 | both marks at once | the balloon, the spoken recovery | ✅ Owned |
| 11 | Backup from the account window | account, guest | today's dialog | 325 | row, focus back to 계정 | restore, scheduled run | ✅ Owned |
| 12 | `+` menu on every page | press, key, touch | opens a window | 326 | same menu, dimmed reasons | full Home, level 2 | ✅ Owned |
| 13 | `+` over an unavailable Grid | press; Grid goes away | idea only | 326 | both rows dimmed | it stays open | ✅ Owned |
| 14 | `+` focus, held keys, `Cmd+K`, Back | keyboard | none | 326 | focus back | second press, a Grid that fills up | ✅ Owned |
| 15 | Favorite shown at once, in turn | hook | `favoriteOrder` of several Nodes | 323 | one request, order kept | the named neighbour is gone | ⚠️ Weak (N2) |
| 16 | Refused or unknown, seen in the app | add, move, remove | rollback, toast | 323, then 327, 333, 328 | injected in the browser | two moves in a row | ✅ Owned |
| 17 | Trash or Archive beside a Favorite write | two writes | one chain | 323 | tested | an add queued behind it | ✅ Owned |
| 18 | The three toasts | failed write | none | 323 | names the project | particle, offline | ✅ Owned |
| 19 | A toast's clock by touch (Phase 67 mi-13) | touch | none | 323 | two toasts, one closed | emulation only | ✅ Owned |
| 20 | Favorites and slots shown | rail | none | 327 | "+2" at 1024×640 | 0 to 12, both heights | ✅ Owned |
| 21 | Drawer and its rows' menu | press, `Enter`, menu key | none | 327, 333 | opens, `Esc` | menu by key over the drawer | ⚠️ Weak (N3) |
| 22 | Chooser | dotted slot | one add | 333 | 장비, typed, is found | `›`, full Grid, nothing left | ✅ Owned |
| 23 | Menu row, on card and Favorite | menu | add, remove | 327, 333 | the row changes its words | built-in, both languages | ✅ Owned |
| 24 | Edit from a Favorite | menu | edit window | 333 | focus back | drawer row, another tab | ✅ Owned |
| 25 | Archive, Trash from a Favorite | menu | cascade, address replaced | 333 | leads to 집안일, to Home | inside it, other page, refusal, offline, Undo | ✅ Owned |
| 26 | Favorite changed in another tab | refetch | list follows | 327, 333 | tested | an open layer | ✅ Owned |
| 27 | Project dragged in, with room or full | drag | one add with a place | 328 | third, "+1" | slot, drawer's button | ✅ Owned |
| 28 | Task, or a card that is a Favorite | drag | none | 328 | lights nothing | trashed meanwhile | ✅ Owned |
| 29 | Favorite reordered, taken out, drawer | drag, every page | one move or remove | 328 | line, words | cell, card, path, toast | ✅ Owned |
| 30 | Favorite let go on the rail outside the Favorites | drag | none | 328 | 휴지통: back in its place | every other entry | ✅ Owned |
| 31 | Favorite moved by key | `Space`, arrows | one move | 328 | one place down | the drawer opens without the focus | ✅ Owned |
| 32 | Favorite by touch | hold | menu or drag | 333, 328 | menu when let go in place | emulation only | ✅ Owned |
| 33 | Theme window | press | device value | 329 | stays open | one, two, five themes | ✅ Owned |
| 34 | Preview files | script | none | 329 | both languages | one that does not load | ✅ Owned |
| 35 | Hidden theme stored, storage fails | old device | value kept | 329 | Grid in use | reload | ✅ Owned |
| 36 | Comparison map by key | tool | none | 324–329 | 0 failed steps | steps through the rail | ✅ Owned |
| 37 | `update_chunk(p_place)` | call | date and order, or neither | 330 | 25, 26, 27 | neighbour gone, extension | ✅ Owned (N5) |
| 38 | Old callers of it | deployed code | as today | 330 | REST with old arguments | rollback | ✅ Owned |
| 39 | Store option | hook | one entry | 330 | tested | unknown outcome | ✅ Owned (N5) |
| 40 | First caller of the option | Calendar, task window | — | — | — | Calendar phase (user) | ⏸️ Deferred |
| 41 | `lock_bit_and_node()` settles | concurrent calls | locks | 331 | no deadlock | restore meanwhile | ✅ Owned |
| 42 | Move by `update_node()` settles | concurrent calls | locks | 331 | same | moved to a third project | ✅ Owned |
| 43 | `promote_bit_to_node()` settles | concurrent calls | locks | 331 | same | a create that waits already | ✅ Owned |
| 44 | Production close of 71 | owner | backup, two migrations, merge | 71 shared rules | ledger counts | push stops halfway | ✅ Owned |
| 45 | Merge of 70 | owner | code only | 70 shared rules | signed-in check | — | ✅ Owned |
| 46 | Before the plan is merged | session | plan matched again | its section | diff shown to the user | numbers, conflicts | ✅ Owned |
| 47 | Two phases, one database | hold file | take, use, let go | lanes | one line | reset after 70's close | ✅ Owned |
| 48 | Task and stage size | sessions, user | — | nine tasks | eight judgments | 327 has 11 scenes, with its reason | ✅ Owned |
| 49 | 도움말 | — | hidden | — | — | map 12 | ⏸️ Deferred |
| 50 | Light and dark choice | — | hidden | — | — | after the link | ⏸️ Deferred |
| 51 | Toast with Undo for Archive | — | silent today | — | — | Archive phase (user) | ⏸️ Deferred |
| 52 | Finished ideas out of the badge | — | all counted | — | — | 아이디어 phase | ⏸️ Deferred |
| 53 | Focus once a Favorite has gone | remove, Trash, Archive, another tab | none | 327, 333, 328 | none | the last one in the drawer | ⚠️ Weak (N4) |

**Counts after pass 2:** 44 Owned, 4 Weak, 5 Deferred, 0 Gap of 53 (pass 1: 29, 15, 5, 3 of 52).

## 3. What pass 1 found, and how it was repaired

| Item | Severity | Finding | Repair | State |
|---|---|---|---|---|
| G1 | Medium | A promotion that calls `lock_bit_and_node()` in a block keeps its deadlock | One block for each function, a race with a create that waits (SCHEMA Locks, Task 331) | Done |
| G2 | Medium | No browser check of a refused or unknown Favorite write | `setFavorite` injectable (323); checks in 327, 333, 328 | Done |
| G3 | Medium | A Favorite let go on 휴지통 had no rule | Back to its place (SPEC, Task 328) | Done; user's answer open |
| W1 | Medium | A queued Favorite write could land in the wrong place | What was meant is kept, its place computed again (Task 323) | Done, but for N2 |
| W2 | Medium | A move could write a parent it had not locked | Read again at each try (SCHEMA, Task 331) | Done |
| W3 | Medium | An old effect closed the `+` menu on an unavailable Grid | Effect named; the menu stays (SPEC, Task 326) | Done |
| W4 | Medium | Three tasks too large | 332 and 333 split off; two stages in 325 | Done |
| W5 | Medium | A drawer row's menu and its focus | Menu over the open drawer (SPEC, Task 333) | Done, but for N3 |
| W6, W7 | Low to medium | The path before the rail's stop; its width | SPEC Keyboard, Tasks 332 and 324 | Done |
| W8 | — | The board at 1024×640 | Withdrawn: the finding was wrong (fact 8) | — |
| W9 | Low to medium | The chooser's `›`, search and full Grids | SPEC, Task 333 | Done |
| W10 | Medium | Opening the drawer could end a move by key | It takes no focus (SPEC, Task 328) | Done |
| W11, W12 | Low | The console check; Trash beside a Favorite write | Task 327; one chain (SCHEMA, Task 323) | Done |
| W13, W14 | Low | Sentences without a check; "Back online." | Checks added; 사이드바-38 | Done |
| W15, W16 | Low | Phase 67 mi-13; the list of files to read again | Task 323; the list comes from the diff | Done, but for the records (N6) |
| Notes and contradictions | Low | `p_place` and eight sentences | SCHEMA, SPEC, DESIGN_TOKENS, plan | Done, but for N5 |

## 4. What pass 2 left, written in after it

| Item | Severity | Finding | Repair |
|---|---|---|---|
| N1 | Medium | **A rail that scrolls cuts off the path.** The path is an absolutely placed child of the rail's `aside` (`sidebar.tsx:325-331`), and `overflow-y: auto` also clips sideways. On every Grid the path would vanish, with badges, labels and the drop line that reach past the rail. It must stay after Home in the document, so it cannot simply move out | Task 324, Sizes: "what reaches past the rail (the path, the label and the line of a drag) is placed so that the scrolling part does not clip it, for example `position: fixed`, and the path stays after Home in the document". Test: the path shown at 1920×960 and 1024×500 |
| N2 | Low to medium | **"After which Favorite" has no answer when that one is gone.** With A, B, C: X is added after A, then C is moved after X, and the add is refused. Also, a write's `send` gets no rows today (`snapshot-store.ts`), so it cannot compute its place from "the rows below it" | Task 323: "it remembers the Favorites that stood above; when the nearest is gone, the next one above counts, else first" and "`send` is given the rows below the entry". The verdict of a move uses the same rule |
| N3 | Low to medium | **A menu key on a drawer row would do nothing.** A built-in entry opens its menu by key only when no dialog layer is open (`sidebar.tsx:182`, `:215`), and the open drawer counts as one | Task 333: "over the drawer the rule leaves out the drawer itself". Test: `Shift+F10` on a drawer row |
| N4 | Low to medium | **Nothing says where the focus goes when the Favorite that has it disappears** (제거, Trash, Archive, another tab). It would drop to the page | SPEC Sidebar, Keyboard: "When the entry with the focus goes, the next one in its place has it, else the one above; after the drawer's last row, the last Favorite shown." Tests in 327, 333 and 328. After Archive or Trash that leads to another Grid, that Grid has it |
| N5 | Low | **Task 330 contradicts the repaired SCHEMA twice.** "The body until the date is judged stays as it is" keeps the Chunk's own lock before the others, where SCHEMA wants one statement. "The step's own date decides" leaves out the place when the date is unchanged | Task 330: "but with `p_place` the Chunk is locked in the one statement with the others"; "and its place when the date is the one it had"; a JSON `null` in the list of cases |
| N6 | Low | **Records that did not follow** | See the list below |
| N7 | Low | **Between 324 and 332 the delete target has no place.** Today it replaces the launcher and the Calendar together (`sidebar.tsx`), which now stand in two zones | Task 324: "until Task 332 it stands in the launcher's place" |

**The records of N6:**
- `Issues_Deferred.md`: Phase 60 mi-40 names Task 324; it is now 332. Phase 67 mi-13 still waits for "the phase that next works on the toasts".
- `PROMOTION_MAP.md` §6: the bundle 6 table lacks Phase 67 mi-13.
- Plan, "Shared files of 70 and 71": "70 writes `setFavorite()` alone" is no longer true. Task 323 also writes `softDeleteNode()`, `archiveNode()` and `snapshot-store.ts`.
- Register row `ui-parts`: add 323 (`app-toaster.tsx`).
- SPEC Write feel, the sentence on waiting writes: a Trash or an Archive that takes a Favorite along waits in the Favorites' line too.
- SPEC:3284: "Grid-33 to Grid-43" still holds Grid-40, which Task 332 removes.
- SCHEMA Locks and Task 331 still count promotion among the callers of `lock_bit_and_node()`.

**The split:**
- No task needs a later one, and each sentence of the old Tasks 324 and 327 is owned once.
- Until Task 333, a dotted slot shows its balloon and a press does nothing, and a right-click on a Favorite shows the browser's menu. Both are harmless, since nothing is deployed before the phase merges. Tell the user at Task 327's stage.

## 5. Product questions (both answered yes: user, 2026-12-27)

1. **A Favorite is dragged and let go on another part of the sidebar, for example on 휴지통. Does it go back to its place?** Recommendation, as SPEC now says: yes. Nothing is removed and nothing is trashed.
2. **In a window too low for the whole sidebar, may the sidebar scroll, without a visible scrollbar?** The author measured on the board that the longest one needs about 580px, and about 620px with 도움말. Recommendation, as SPEC now says: yes.

Both answers are in DECISION "Visual stage bundle 6", "Answers on the plan", and marked in SPEC.

## 6. Counts and readiness

- **Scenes:** 53 = 45 `sidebar/*`, 2 `menu/full-*` and 6 `theme/*`. Three are not compared (`cal-2`, `theme/picked`, `theme/hidden`).
- **Comparisons:** 58, as PLANNING_STANDARD §5.2 says.
- **§5.2 checks:** every check of the rows "Phase 70" and "Phase 71" is named by a task.
- **Deferred rows:** every row that the map gives to 70 and 71 has a task; Phase 67 mi-13 has one too.
- **Copy:** every named row exists. 사이드바-4, 5 and 33 to 38 have no 확정 and are set at their stages.
- **Numbers:** next are Phase 72 and Task 335 (Phase 68 took 334).
- **Flow ownership:** PASS.
- **Implementation readiness:** N1 to N7 are written in and the two questions answered; READY since pass 3, after Phase 68 closed.
- **Not checked:** the locks under real concurrency, PostgREST after the signature change, the author's two measurements on the board, and anything on screen.

## 7. Pass 3 (2026-12-28, the plan matched with Phase 68 as it closed)

Read against the merge of `main` at `72757f53`: the diff of `src/` and `supabase/` since `8dffc3b4`, the repairs N1 to N7,
a task then proposed for Phase 68 mi-11 (a slow read of the account, `snapshot-store.ts`) and the removal of the planned Next.js checks (user, 2026-12-28). **PASS WITH NOTES, no Gap.** The repairs below
were written in by the author after the pass and had none of their own.

- **Rows traced again:** 1–3, 6, 7, 10–18, 21, 25, 28–31, 37–39, 41–43, 45–47 and 53 are Owned, so the four Weak rows of pass 2 (3, 15, 21, 53) are closed; 40 stays Deferred.
- **Row 24** (Edit from a Favorite) was Weak, by F1. Repaired.
- **Row 54, new** (a slow read of the account) was Weak, by F2 to F4. The task is taken out of the plan after the pass (user, 2026-12-28): the case is rare and a toast
  tells it, so it is not worth an exception to a Blocking rule. mi-11 stays in `Issues_Deferred.md` until it is met in real use, and F2 to F4, L3 and L4 go with the task.
- **Row 55, new** (a time typed beside the path, then a layer of the rail; Phase 70 shared rules): Owned.
- **N1 to N7** hold, but for one record (L1).

| Item | Severity | Finding | Repair |
|---|---|---|---|
| F1 | Medium | An edit opened from a Favorite would give the focus to the project's card or cell (`create-dialogs.tsx`, `giveBack`), where SPEC gives it to the Favorite | Task 333: the file, the rule and both cases in its verification; register `create-owner` |
| F2 to F4 | Medium, F4 low to medium | About the task for mi-11: a browser check that could pass without the fix; a Blocking rule (PLANNING_STANDARD §6, Snapshot discipline) that it broke; older rows that the read could bring back | The task is out; the rule and SPEC Decision 19 stay as they were |
| L1, L2, L6, L7 | Low | 사이드바-33 named Task 327; 324 missing in the typed-time rule; the verdict of a place whose named step is gone; two map rows for mi-11 | Written in |
| L5 | Low | Two links in the archives of Phases 57 and 60 point to the removed Phase 59 section | Left: past records stay as they are (user, 2026-12-28) |
| L8, L9 | Low | "Before this plan is merged" and this file's numbers | Removed; updated |

**Not checked:** anything on screen, the locks under real concurrency, the board, and rows whose code did not change since pass 2. How the path looks
beside a rail that has been scrolled is seen at Task 324's stage.
