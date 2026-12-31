# Flow-Trace Review: Phases 72–74 (Visual Stage Bundle 8)

**Reviewed:** 2026-12-31 (pass 1), 2026-12-31 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 335–359; Readiness, Dependency Graph, Phase Index, Register, Next Numbers)
- Canonical commit `1bec727b` with the working-tree edits of SPEC, SCHEMA, PLANNING_STANDARD, PROMOTION_MAP, `ko-copy.tsv` and `Issues_Deferred.md`
- The real-use, default-theme and Korean-first DECISION entries that the plan cites
- The board at `grid-final-board@83958e0`, Phase 70's committed state at `2aaeb426`, and the code and migrations cited below

**Decision prerequisites:** the two questions of pass 1, section 5, none open. Both were answered as recommended (user, 2026-12-31).

**Verdict: PASS WITH NOTES.** No Gap is left (pass 1: 3 Gaps, 13 Weak rows; pass 2: 4 Weak rows of 50). The author wrote the repairs of pass 2, N1 to N6, into SCHEMA and the plan word for word or nearly so; they were not reviewed a third time. By reading only: no app, browser or database.

## Flow-Trace Review: Phases 72–74 (Visual Stage Bundle 8), pass 1

**Verdict: NOT YET.** 3 Gaps and 12 Weak items. All can be repaired in the documents, with no change to the shape of the bundle.

**How I checked:** by reading, plus grep, `git show`/`git diff`, scripts that compared scene names and anchors, and two pure unit test files that pass today. No app, browser, database or `pnpm test:db` was run.

### 1. Facts checked

**True**

1. **Task 337 spares what was archived with its project.** `archive_node()` stamps the project and everything unstamped inside it, Trash included, with one `v_now` (`supabase/migrations/20261053000000_archive_stays.sql`). A Bit and its Node therefore differ only through `archive_bit()` or `archive_scratch()`. The demo seed gives all of 집 구하기 one time.
2. **Deployed code ignores a new key in `result`.** `callWrite()` returns the envelope unparsed (`src/lib/db/supabase-calls.ts`).
3. **Four calls have no verdict today:** `unarchiveNode()`, `hardDeleteNode()`, `hardDeleteBit()` and `emptyTrash()` (`src/lib/db/supabase-store.ts:838-862`).
4. **`unarchive_node()` sends 이사 to Home** when 집안일 is archived too, so its Undo does need a function of its own.
5. **Scene counts match `table.ts`:**
   - Archive: 21 rows, 20 assigned, 18 compared. By stage 6 + 5 + 9 + 1 = 21 comparisons.
   - Trash: 53 rows; all but `due-a` and `restored-moved` compared, plus `toast/restored`. By task 14 + 10 + 6 + 11 + 9 + 4 = 54.
6. **Nine rows in `trash/rest` is right:** eight on the board plus the seed's 삭제한 소개 초안.
7. **Every open row of `Issues_Deferred.md`** that points at the Archive or the Trash screen names a task.
8. **Every file the tasks name** exists or is marked new. The bundle's document links resolve.

**False or incomplete**

9. "No task edits `supabase/`" (Phase 73) cannot hold with Tasks 345 and 346 as written (G2).
10. SCHEMA Locks says `undo_archive_node()` "locks as `unarchive_node()` does". That lock set is too small (W2).
11. Task 348 lists `use-grid-opening.ts` and `use-toast-anchor.ts` as readers of the address. Neither reads availability. Real readers are missing (W3, W4).
12. SCHEMA Hook 5 uses "live" where it must mean "not in Trash", or "without an `archivedAt`" (G1).
13. One guest cannot hold `trash/rest` and `trash/long` together (G3).

### 2. Flow-trace table

| # | Flow | Task | Boundary cases | Status |
|---|---|---|---|---|
| 1 | A restore answers what it changed | 335 | nothing written: no key | ✅ Owned |
| 2 | Undo of a restore from Trash | 335 | project archived and in Trash | ❌ Gap G1 |
| 3 | Undo of a restore from the Archive | 335 | task trashed meanwhile | ❌ Gap G1 |
| 4 | Two restores into one project, both undone | 335, 355 | first toast pressed first | ⚠️ Weak W6 |
| 5 | A malformed or odd undo value | 335 | a Bit as `id`, times apart | ⚠️ Weak W5 |
| 6 | Undo of an archive, project above too | 336 | locks, 5 seconds | ⚠️ Weak W2 |
| 7 | Its outcomes on screen | 342 | in Trash, deleted, Home | ⚠️ Weak W9 |
| 8 | Archived on its own: deleted once | 337 | 5,000 and 5,001 ms, twice | ✅ Owned |
| 9 | An old backup restored | 337 | file with and without such rows | ✅ Owned |
| 10 | Ideas archived between 72 and 73 | first DB phase after 73 | told to the user, 2026-12-31 | ⏸️ Deferred |
| 11 | Lost answer of a restore, delete, emptying | 338 | kept, not kept, unsettled | ✅ Owned |
| 12 | A second tab empties an empty Trash | 338 | the read fails | ✅ Owned |
| 13 | The board's items as test data | 339 | `rest` against `long` | ❌ Gap G3 |
| 14 | Placement against a restore | 340 | may be left out (user) | ✅ Owned |
| 15 | Production close of 72 | 72 shared rules | an idea archived during the push | ⚠️ Weak W10 |
| 16 | Deployed code and Phase 70 on the new schema | 72 shared rules | old tabs, rollback | ✅ Owned |
| 17 | `archive_bit()`, Scratch Archive functions go | map §4 | contract after 73 | ⏸️ Deferred |
| 18 | Contents, counts, place, search of a cover | 341 | loop, nested archives | ✅ Owned |
| 19 | Archive from a card or Favorite, Undo | 342 | project on screen | ✅ Owned |
| 20 | Archive refused, lost, offline, account left | 342 | trashed in another tab | ✅ Owned |
| 21 | An archived project to Trash, and Undo | 342, 346 | lost answer, its number | ⚠️ Weak W1 |
| 22 | Restore from the Archive, 열기, 되돌리기 | 343 | restored in another tab | ⚠️ Weak W8 |
| 23 | Suggestion to archive | 344 | several levels, once | ✅ Owned |
| 24 | The Ideas page without its Archive | 345 | old descriptor | ✅ Owned |
| 25 | The client's single-archive methods go | 345, 346 | DB suites, typecheck | ❌ Gap G2 |
| 26 | Covers, sort, chip, menu, focus, empty | 346 | 0, 1, 60 | ✅ Owned |
| 27 | List and search | 347 | Hangul, `Esc` | ✅ Owned |
| 28 | Address of an archived project | 348 | archived while on screen | ⚠️ Weak W3 |
| 29 | The sidebar marks 아카이브 there | 348 | a tab stop, the disc | ⚠️ Weak W4 |
| 30 | Reading view: columns, folding, widths | 348 | task size | ⚠️ Weak W7 |
| 31 | `+`, launcher, quick add on it | 326, 348 | Home full | ✅ Owned |
| 32 | `?bit=` of an archived task | 348 | taken away as today | ✅ Owned |
| 33 | Tree | 349 | 1,000 tasks | ✅ Owned |
| 34 | Before the account is read | 346, 352 | "empty" flashes | ⚠️ Weak W12 |
| 35 | Read errors of both screens | map 11 | DECISION, "Left out" | ⏸️ Deferred |
| 36 | What the Trash holds | 350 | midnight, 1,000 rows | ✅ Owned |
| 37 | Delete and empty: outcomes | 351 | `not_found` | ✅ Owned |
| 38 | Undo toasts of what was deleted for good | 351 | cleanup, other tab | ✅ Owned |
| 39 | Two columns, list, item menu | 352 | row gone elsewhere | ✅ Owned |
| 40 | Tree of the selected item | 353 | deleted earlier | ✅ Owned |
| 41 | Search in Trash | 354 | three depths | ✅ Owned |
| 42 | Restore from list and tree, Undo | 355 | out of an archived project | ⚠️ Weak W8 |
| 43 | Deleting on the new screen | 356 | question open meanwhile | ✅ Owned |
| 44 | Keys and focus | 357 | held keys | ✅ Owned |
| 45 | A task's place as a chip | 358 | project in Trash | ✅ Owned |
| 46 | Days left 30, 3, 1, 0 in the browser | 339, 352 | no function makes 3 or 1 | ⚠️ Weak W11 |
| 47 | Matching with 70, 72 and the Calendar | before 73, before 74 | numbers | ✅ Owned |
| 48 | Merges of 73 and 74, signed-in check | shared rules | — | ✅ Owned |
| 49 | 완료로 남기기 | map 10 | — | ⏸️ Deferred |

**Counts:** 28 Owned, 13 Weak, 4 Deferred, 4 Gap rows (3 Gaps), of 49.

### 3. Gaps

#### G1. High (unlikely, but it loses data): "live" is the wrong word in the Undo of a restore

SCHEMA Hook 5, "What goes back" and "The Nodes above" (`docs/SCHEMA.md:2415-2422`). SCHEMA uses "live" for "not trashed, not archived" (line 389).

**Scenario A, an item that no screen shows, then lost:**
1. 고정비 was archived, then sent to Trash from its cover. It holds tasks b and c.
2. On the Trash screen b is restored out of the tree. 고정비 and b are back in the Archive.
3. c is restored too. 되돌리기 is pressed on b's toast.
4. c is archived, so nothing "live" is left in 고정비, and 고정비 goes back to Trash.
5. c is in the Archive under a project in Trash. The Archive shows no cover, and the Trash tree draws only items in Trash.
6. After 30 days `internal.purge()` deletes c with its project. It takes every Bit by its parent, whatever its state (`20261053000000_archive_stays.sql:195-196`).

**Scenario B, an item that cannot be restored:**
1. 집안일 is restored from the Archive. Its task b is sent to Trash. 되돌리기 is pressed on the restore toast.
2. The text gives a time only to what is "live", and says that what was trashed again "keeps its new time". So b stays in Trash without an `archivedAt`, under an archived project.
3. `restore_bit()` then refuses it with `parent_inactive` (`20261056000000_undo_trash.sql:84-97`).

**The checks miss A.** The tree rule tests "no item is live under one in Trash" and "no Bit archived on its own". c is neither.

**Repair, SCHEMA Hook 5.** Replace "What else is live in there … keeps its new time" with:
> Everything else in there goes as the move to Trash or the archive would take it. For Trash: whatever is not in Trash yet, also what is in the Archive with its project, but never a Node archived on its own or what is below it. For the Archive: whatever has no `archivedAt`, also what is in Trash. It gets the time of the nearest item above it that goes back. An item that was sent to Trash meanwhile keeps that `deletedAt`; when the Undo is to the Archive it gets its `archivedAt` all the same.

In "The Nodes above", replace "each only when nothing live is left in it" with:
> each only when everything left in it is in Trash or belongs to a Node archived on its own

In "Nothing to do", say what "as the restore left it" means:
> for Trash, not in Trash and with the `archivedAt` of its entry; for the Archive, neither archived nor in Trash

**Repair, plan.** Phase 72 "Trees, not single rows" (and the §6 item "Nothing out of sight"), add:
> no item that is not in Trash lies under one in Trash, but for a Node archived on its own and what is below it; every item in Trash under an archived Node has an `archivedAt`

Task 335 "Meanwhile" gets both scenarios by name.

#### G2. High (certain): Phase 73 cannot remove the client methods without editing `supabase/`

- Task 345 takes `archiveScratch()` and its recovery out of the store. Task 346 takes `archiveBit()` and `unarchiveBit()`.
- The database suites call them on the store: `supabase/tests/supabase-store-commands.db.test.ts:217-221` and `supabase/tests/supabase-store.db.test.ts:257-258`.
- `tsconfig.json` includes `**/*.ts` and leaves out only `supabase/functions/backup` and one script. So `pnpm typecheck` turns red in Task 345, and `pnpm test:db` at the close.
- An app-lane task may not edit `supabase/`, so the session stops in the middle of an unattended task.

**Repair, Task 338, Files and actions**, add:
> `supabase/tests/supabase-store.db.test.ts` and `supabase-store-commands.db.test.ts`: the calls of `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and `classify_archive_scratch_recovery()` go through the RPC and no longer through the store's methods, so that Phase 73 can remove those methods without touching `supabase/`.

Its Verification:
> `pnpm typecheck` stays green with the five methods taken out of `DataStore` once (not committed).

"Before Phase 73 starts" gets the matching check.

#### G3. Medium (certain): one set of test data cannot serve the Trash scenes

- Task 339 puts into **one** guest the rows of `rest`, one deleted earlier, one whose project is archived, "and enough rows for `long`". `dev.seed_board_items(p_user uuid)` has no variant.
- On the board these are different states: `rest` has 9 rows, `parent-arch` one more, `long` 14 more, and in `sep-child` one project has an extra child (`trash-data.ts:177-213`).
- So "1 / 9", "all 9 go" (354), "nine rows" (350) and most comparisons of 352 to 356 fail. The archived project of `parent-arch` would also be an eleventh cover against "10개 중 1개" (347).
- Phases 73 and 74 cannot repair it, since the function lives in `supabase/seed.sql`.
- The comparison tool passes only the URL and the publishable key (`scripts/visual-compare/run.mjs:137,147`). No task changes that.

**Repair, Task 339:**
> `dev.seed_board_items(p_user uuid, p_variant text)` with `rest` (the ten covers and nine rows), `long`, `sep-child` and `parent-arch`, each `rest` with its own addition. `scripts/visual-compare/run.mjs` takes the variant as an option and passes the local secret key; a scene in the map can name its variant.

Its acceptance: "`rest` shows ten covers and the nine rows". The register row `visual-compare-maps` gets 339, and SCHEMA §Schemas (row `dev`) names the function.

### 4. Weak items

**W1. Medium. A lost Move to Trash of an archived project reads as done** (rows 21; Task 342).
- The verdict of a hidden item is `row.deletedAt != null || row.archivedAt != null` (`src/lib/db/supabase-store.ts:556-558`; Phase 70's copy at line 563).
- An archived project always passes it. When the request never arrived, the cover comes back without a word.
- Its toast number is also undefined: SPEC counts live items and leaves out archived ones, so 집 구하기 would say no number.
- **Repair, Task 342:** "`softDeleteNode()` and `softDeleteBit()` judge by `deletedAt` alone; tested for an archived project: kept, not kept, unsettled." SPEC Move to Trash: "for a project in the Archive `{n}` counts its cover's projects and tasks".

**W2. Medium. The locks of the two Undos** (row 6; SCHEMA Locks, `docs/SCHEMA.md:1598-1600`).
- `lock_restore()` locks the subtree of `top_in_state()`, which stops at 이사 when it was archived on its own. `undo_archive_node()` also writes everything in 집안일, whose other rows and Grids would not be locked. A create in a cell there could end with two items in one cell.
- For `undo_restore()`, when the item was moved elsewhere, the projects above that came back are no longer above it, so their subtrees are not in the set.
- **Repair:** "`undo_archive_node()` locks as a restore of the topmost Node that it brings back: its whole subtree with their Grids, Home's, and the Nodes above. `undo_restore()` locks the subtree of the item and of every Node named in the value, with the Nodes above each, and the former parent with those above." Task 336: a race with a create in 집안일 beside 이사, and with `restore_node()` and `unarchive_node()` of 집안일, which §5.2 asks for and the task leaves out.

**W3. Medium. Readers of the archived address that Task 348 does not name** (row 28).
- By availability: `create-dialogs.tsx:76` (`isGone`), `breadcrumb-deadline.tsx:70`, `use-node-actions.ts:30`.
- By address: `quick-add-field.tsx:166,240`, `use-create-item.ts:63`, `create-toast.ts:28`, `item-form.ts:196`, `use-open-item.ts:37`.
- **What the user meets:** a move question is open in 캠핑 and another tab archives 캠핑. Today `grid-runtime.tsx` closes it because the Grid is `unavailable`. With the new answer it stays over the reading view, and 옮기기 is refused.
- **Repair, SPEC Route:** "What closes when a Grid becomes unavailable closes too when it becomes a reading view." Task 348: replace `use-grid-opening.ts` and `use-toast-anchor.ts` with the files above; `isNodeAvailable()` keeps its meaning, live only. "Before Phase 73 starts": also search for `gridOnScreen`, `gridInView`, `nodeIdOf` and `pageGridOf`.

**W4. Medium. "The sidebar marks 아카이브" has no owner and no check** (row 29).
- Phase 70's rail compares the path with the Archive's address (`sidebar-rail.tsx:86`), so on `/grid/{집 구하기}` nothing is marked. The Tab stop and the moving disc follow the same value.
- The planned search for `unavailable` does not find it.
- **Repair, Task 348:** add `sidebar.tsx` and `sidebar-rail.tsx`; acceptance: "아카이브 is marked in the sidebar and is its Tab stop".

**W5. Medium to low. An undo value can archive a task alone** (row 5; Task 335).
- `unarchive_bit()` gives no value, but `undo_restore({state: "archive", id: <task>})` passes the stated checks. So does a task whose time is an hour from its project's.
- It needs a crafted call on one's own account, but it breaks "no Bit archived on its own".
- **Repair, SCHEMA Hook 5:** "With `state: "archive"` the `id` is a Node, otherwise `invalid_input`; a Bit gets the time of its Node, whatever its entry says." Task 335 Values: both cases.

**W6. Low to medium. Two Undos pressed first to last leave an empty project** (row 4).
- 영수증 and 공제 are restored out of 연말정산 in Trash. Undo of 영수증 keeps the project, since 공제 is in it. Undo of 공제 does not name the project, so 연말정산 stays on Home, empty.
- Nothing is lost, but the task tests "both Undos in both orders" without an expected result.
- **Repair:** write the outcome that the user chooses (question 1) into Hook 5 and Task 335.

**W7. Medium. Task 348 is too large, and part of it has no look** (row 30).
- It holds the judgement of the address with about ten readers, a layout algorithm, the reading view, nine comparisons and two stages.
- The order (section 4) asks that work without a look comes first as its own task.
- **Repair:** a new Task 359 before 346, "Where an archived project's address leads, and how its columns lie": `use-node.ts`, its readers and `reading-layout.ts`, while the unavailable screen still shows. It can run in a night. Update the counts, graph, unattended list and Next Numbers.

**W8. Low. Three restore cases without a rule** (rows 22, 42; SPEC Restore toasts).
- Another tab restored the item first: the server answers `applied` without `undo`. Add: "열기 alone, as after a lost answer".
- The project above is archived **and** in Trash: chip, balloon and toast have two answers. Add: "in both, Trash is named", in SPEC and Task 341.
- An item restored out of a project that is archived and in Trash: 휴지통-8 and 휴지통-127 both fit. See question 2.

**W9. Low. Outcomes of the Undo of an archive** (row 7; SPEC Archiving a project).
- When the project is in Trash by then (`invalid_target`) or deleted, the text gives 휴지통-4 with 재시도, which can never work.
- When the one above was deleted for good, the project lands on Home without a word.
- **Repair:** "in Trash by then, 알림-34; deleted for good, 휴지통-4; both without 재시도. On Home because the one above was deleted, 휴지통-6 with 홈, without a button."

**W10. Low. "Counts that are not 0 stop the close"** (row 15).
- The deployed Ideas page still archives an idea between the push and the count, so the close could stop for no reason. PLANNING_STANDARD §6 says that such rows are no finding until Phase 73.
- **Repair:** "a count that is not 0 stops the close, unless every such row is an idea archived after the push".

**W11. Low. Days left, and the guest's limits** (row 46).
- §5.2 asks for 30, 3, 1 and 0 days in the browser. Task 339 has 29, 23, 13, 12, 2 and 0, and an app-lane phase cannot make the others. Add rows with 3 and 1 days to a variant.
- The nine other covers bring 94 more tasks. Today 42 fit under the guest's limit of 320, so every create on that guest is refused. Add: "checks that create something use a plain guest" (Task 348's `+` for one).

**W12. Low. "Empty" before the data is read** (row 34).
- Today's `use-archive.ts` starts with an empty list, so its screen says empty for a moment. No task excludes this for the new screens.
- **Repair, Tasks 341 and 350:** "`null` until read, and nothing is said to be empty before that".

**Small notes**
- 아카이브-17 is in no task's copy list; it belongs to 343. 휴지통-44 is in both 352 and 354.
- 열기 for an idea needs `use-open-idea.ts`, which Task 343 does not name.
- The unattended line says that 337 to 339 go "in any order", but Task 339 wants to come after 337.
- The register rows `completion-hook`, `archive-coordinator` and `pool-component` lack 345.
- `Issues_Deferred.md` Phase 57 mi-2 still says "through the app's write functions" beside Task 339.
- No leftover of "nearest free", 알림-11, N13, "Archive View" or "Direct Archive" contradicts a new rule. Each is dated or closed.

### 5. Questions for the user

1. **Two things restored from one trashed project, both undone, the first one first:** may the empty project stay on Home? *Recommendation: yes. Nothing is lost, 휴지통으로 이동 removes it, and the other way needs the two Undos to know of each other.*
2. **A task restored out of a project that is archived and in Trash, with the project coming back too:** is the sentence "'영수증'을 상위 프로젝트와 함께 **아카이브 › 고정비**에 복원했어요"? *Recommendation: yes. It is 휴지통-8 with the Archive's path, so no new row.*

### 6. Summary

| | Count |
|---|---|
| Flows | 49: 28 Owned, 13 Weak, 4 Deferred, 4 Gap |
| Gaps | G1 high (data), G2 high (blocks 345 and 346), G3 medium (blocks the comparisons) |
| Weak items | W1 to W4 and W7 medium, W5 and W6 between, the rest low |

**Order of repair:** G1, W2 and W5 before Task 335 starts, since they change its SQL. G2 and G3 before Phase 72 closes, since no later app-lane phase can do them. W1, W3, W4 and W7 before Phase 73.

**The order's six sections** are met, except "work without a look first" for Task 348 (W7).

**Still weak or not checked**
- The two Undo functions do not exist yet. I traced G1, W2 and W5 through today's SQL and the SCHEMA text, not by running them.
- What production holds, so how many rows Task 337 deletes. Guests are not backup targets, so their deleted rows have no backup.
- Phase 70's Tasks 326 to 329 and 333 are plan only. I read its branch as of `2aaeb426`.
- The looks, the English words and the times on a full account.


## Flow-Trace Review: Phases 72–74, pass 2 (the repairs)

**Verdict: PASS WITH NOTES. No Gap is left.** All three Gaps and all twelve Weak items of pass 1 are answered in the text. I found six new points: one medium, which a repair introduced, and five low. N1 and N2 should be written in before Phase 72 starts, since they change its SQL and its test data.

I only read: `git diff 1bec727b`, today's SQL, the board's data and Phase 70's branch. Nothing was run.

### 1. The findings of pass 1

| Item | State | Why |
|---|---|---|
| G1 The word "live" | **Closed**, with N1 | Both scenarios now end right by the text. The tree rule and PLANNING_STANDARD §6 would catch both. The sentence for a project archived by itself meanwhile was lost (N1) |
| G2 Client methods in the database suites | **Closed** | Task 338 moves the calls, with a typecheck trial that names all five methods. "Before Phase 73 starts" checks it. No other file of `supabase/tests/` calls them |
| G3 One set of test data | **Closed**, with N2 and N3 | Five variants. The comparison tool seeds one guest for each variant it needs. SCHEMA and the register name it |
| W1 A lost Move to Trash of an archived project | **Closed** | `deletedAt` alone decides (Task 342, SPEC); the number is defined |
| W2 Locks of the two Undos | **Closed** | SCHEMA Locks names the right sets. Task 336 races `restore_node()`, `unarchive_node()` and a create in another cell |
| W3 Readers of the address | **Closed** | Task 359 names them all; SPEC says what closes; the search list is wider |
| W4 The sidebar's mark | **Closed** | Task 359 has the files, the acceptance and the Tab stop; Task 348 checks it again |
| W5 A task archived alone by an odd value | **Closed** | `invalid_input` for a Bit as `id`; a Bit gets the time of its Node; both are tested |
| W6 Two Undos, the first one first | **Closed**, waits for the user | Result written in Hook 5 and Task 335 for both orders |
| W7 Size of Task 348 | **Closed** | Task 359 takes the address and the layout |
| W8 Three restore cases | **Closed**, one waits for the user | 열기 alone; Trash is named when both hold; 휴지통-8 with the Archive's path |
| W9 Outcomes of the Undo of an archive | **Still weak** | The words are there, but the client cannot tell one case, and the row comes a task too late (N4) |
| W10 Counts at the close | **Closed** | The exception is written |
| W11 Days left, the guest's limit | **Closed** | Variant `days`; a plain guest for creates. One word is wrong (N6) |
| W12 "Empty" before the read | **Closed** | SPEC, Tasks 341, 346, 350 and 352 |
| Small notes | **Closed** | 아카이브-17, 휴지통-44, `use-open-idea.ts`, order of 339, register rows, Phase 57 mi-2 |

**More sequences traced against the new Hook 5 text and today's SQL.** All end sound:
- three levels, with a second restore one level up;
- the item moved out, and the project above moved into the item;
- the project unarchived between the restore and the Undo (nothing is written);
- the former parent restored, archived again or trashed;
- a task promoted meanwhile;
- a project archived on its own under one that goes back to Trash.

The one that does not is N1.

### 2. New findings

**N1. Medium, unlikely. An entry that was archived by itself meanwhile** (SCHEMA Hook 5, "What goes back"; brought in by the repair of G1).
- The old text said that an entry sent "to Trash or to the Archive again keeps its new time". The new text keeps this for Trash only. "Never a Node archived on its own" stands under "Everything **else** in there", so it does not cover entries. For them the rule is now "An entry gets its own former time".
- **Scenario:**
  1. 집안일, with 이사 inside, is restored from Trash with 2 days left. 이사 is an entry.
  2. 아카이브로 이동 is pressed on 이사.
  3. 되돌리기 is pressed on the restore toast of 집안일.
  4. By the letter, 이사 goes to Trash with 2 days left, though the user has just archived it. After two days it is deleted for good. A real move to Trash would leave it in the Archive (Hook 4).
- For a restore from the Archive the same words give 이사 its older date, and its own cover goes.
- **Repair, Hook 5.** After "An item that was sent to Trash meanwhile keeps that `deletedAt`." add:
  > A Node that was archived on its own meanwhile stays as it is, with what is below it, also when it has an entry, for both states.
- **Repair, Task 335**, "by name", add:
  > 집안일 with 이사 inside restored from Trash, and once from the Archive; 이사 archived; the Undo, after which 이사 has its own cover and its new date.

**N2. Low to medium, certain. The first row of `trash/rest` will not be first** (Task 339).
- On the board 삭제한 소개 초안 was deleted 20 minutes ago, with 30 days left. It is the top row and the selected one (`src/trash/Trash.tsx:97-102` of the board).
- In the seed it was deleted two days ago (`20261052000000_demo_archive.sql:135`), so it has 28 days left and stands fourth, under 법무, the lamp idea and Frontend.
- The page then opens with another item selected. "The nine rows of `trash/rest` with their days left" (Task 339) cannot hold, and `rest`, `soon`, `sort-old` and others differ.
- **Repair, Task 339, `rest`:**
  > and the seed's 삭제한 소개 초안 gets the board's time, 20 minutes before, so that it is the newest of the nine

**N3. Low. The long project would be there twice** (Task 339, `long`).
- The project of `archive/read-long` and `read-scrolled` is 2024 이사, which is already one of the nine covers of `rest`. As an addition of `long` it would make an eleventh cover.
- **Repair:** `rest`: "the nine other covers …, 2024 이사 among them with everything that `archive/read-long` draws". `long`: "enough rows of Trash for `trash/long`" and nothing else.

**N4. Low. "On Home because the one above was deleted for good"** (SPEC Archiving a project; Task 342).
- A permanent delete has already taken the parent away (`internal.purge()`), so at the Undo the row looks like that of a project that always lived on Home. Neither the row nor the answer tells the two apart.
- 휴지통-6, which this toast uses, comes into the code only with Task 343.
- **Repair, Task 342:**
  > the owner keeps the project above as it was before the archive; when there was one and the project comes back without one, it says 휴지통-6 with 홈

  Move 휴지통-6 from Task 343's copy list to Task 342's.

**N5. Low. Task 359 says two things about the screen.**
- "So nothing changes on screen" stands beside an acceptance in which the rail marks 아카이브 and the `+` rows are no longer dimmed.
- **Repair:** "Until Task 348 the place of the reading view shows today's unavailable screen; only the rail's mark, the `+`, the launcher and what closes are new."

**N6. Low. "That guest is near its limit of tasks"** (Phase 73, Test data).
- It is over it: 271 tasks of the seed plus 94 in the nine covers, against 320.
- **Repair:** "over its limit of tasks, so every create on it is refused".

### 3. What the repairs left consistent

- **Counts:** ten tasks in Phase 73, the first five without a screen of their own; 7 and 8 user visual judgments; 21 and 54 comparisons.
- **Order:** the task order, graph (`341→359`, `347+359→348`), dependencies and unattended list agree. So do 336 after 335, and 339 after 337.
- **Numbers and lists:** header, Readiness Summary, Phase Index, PROMOTION_MAP §3.9b and its log, register rows for 339, 345 and 359, and Next Numbers (Phase 75 / Task 360).
- **Documents:** SPEC, SCHEMA and PLANNING_STANDARD say the same, but for N1 and N4.

### 4. Task 359 and what is left of 348

- **Task 359 fits one session.** It touches about fifteen files, but most change one condition. The layout is one pure function that needs none of them. Do the address first. If time runs out, `reading-layout.ts` can move to 348 without harm.
- **Task 348 fits one session.** It is now a component, its copy, two stages and nine comparisons, about the size of Task 346.
- **The states between are sound.** From 359 to 348 the address of an archived project shows today's screen, whose sentence still says "or archived", which is then true. 열기 on a cover leads there, and Task 346 tells the user so. Nothing of this is deployed before the phase closes.

### 5. Flow counts

Same table as pass 1, with row 50 added: "The address of an archived project judged once, and the layout of its columns", Task 359.

| Status | Pass 1 (49) | Pass 2 (50) | Rows in pass 2 |
|---|---|---|---|
| ✅ Owned | 28 | 42 | all others, with 4, 5, 6, 15, 21, 22, 25, 28, 29, 30, 34, 42, 46 and 50 new |
| ⚠️ Weak | 13 | 4 | 2 and 3 (N1), 7 (N4), 13 (N2, N3) |
| ⏸️ Deferred | 4 | 4 | 10, 17, 35, 49 |
| ❌ Gap | 4 | 0 | none |

### 6. Still open or not checked

- **Two answers of the user:** the empty project that stays on Home, and 휴지통-8 with the Archive's path. Both are written in as recommended. A "no" to the first changes Hook 5 and Task 335; a "no" to the second changes one row of SPEC.
- The two Undo functions do not exist yet. Everything about them is traced on paper, so the `expert` review of Tasks 335 and 336 should start from the tree rule, G1's two scenarios and N1.
- What production holds, the times on a full account, the looks and the English words.
- Phase 70's Tasks 326 to 329 and 333 are still plan only. "Before Phase 73 starts" covers them.
