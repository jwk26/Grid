# Flow-Trace Review: Phases 66–68 (Visual Stage Bundle 5)

**Reviewed:** 2026-12-25 (pass 1), 2026-12-25 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 307–318; Phase Index, Readiness, Dependency Graph and Register rows)
- Canonical commit `d5af5a2f` (SCHEMA, SPEC, DESIGN_TOKENS, PLANNING_STANDARD) with the working-tree repairs
- The DECISION, PROMOTION_MAP, deferred rows and `ko-copy.tsv` that the request names
- The proposals at `grid-final-board@3aabf08` and the board at `d32fc5f` (read only), and the code cited below

**Decision prerequisites:** none open. The guest limits (W3) were decided after pass 2 (user, 2026-12-26): 110 Nodes and 320 Bits.

**Verdict: PASS WITH NOTES.** No Gap (pass 1: 4 Gaps, 13 Weak rows; pass 2: 3 Weak rows). The author repaired the seven points of pass 2 (N1 to N7) after it; those last repairs had no pass of their own. By reading only: no test, app, database or browser was run.

## 1. Facts checked against the code

**True**

1. **Latest SQL bodies.** `update_node()` was last written in `20261050000000_extend_parent.sql`; `update_bit()`, `update_chunk()` and `promote_bit_to_node()` in `20261037000000_delete_my_account.sql`.
2. **Expand rule.** The client sends arguments by name (`supabase-calls.ts:92-137`), so one function with a new default answers the old calls. `coverage.db.test.ts` checks for one signature per name.
3. **Write queue.** It has one key per write (`snapshot-store.ts`, `enqueue`); a write over several records needs a wait on every key and its own tail on each.
4. **Lock order.** Pulling (Nodes, Bits, Chunks, each by id) agrees with `restore_account()`, `lock_tree()`, `lock_bit_and_node()`, `reorder_chunks()` and moves. The deadlocks left are the second lock passes that SCHEMA Locks names.
5. **Task 307's small claims.** `updateChunk` lacks `ReportOption` (`datastore.ts:416`); the `GRID_FULL` branch exists (`supabase-store.ts:771-778`).
6. **Tasks 309 and 310's targets.** The two `level !== 0` filters stand at `use-calendar-data.ts:183` and `use-global-urgency.ts:39`; `use-node-urgency.ts` and `deadline-conflict-overlay.tsx` have no caller.
7. **Tasks 307 and 308** share no function, migration or `src/` file (one database suite if the guest limits change).
8. **Night order.** 307, 308, 309, 310 and 314 work, and nothing in Phase 67 needs Phase 66's schema.
9. **A Home project as the item** is covered down to a step at the last level.

**False in the first draft, corrected**

10. 4/18 on 사이트 개편 is its direct count, not a deeper one, and no project of the seed shows 4/12.
11. `src/lib/quick-add-leave.ts`, not `src/lib/utils/`.
12. The 확정 of 알림-5 is NEW, not 새로.
13. 사이트 개편 is due in 14 days, so its date in a task's window is plain, not orange.
14. Task 314 tested NEW, which Task 312 builds.
15. PLANNING_STANDARD §6 had no exception for a second create.
16. 이사 in the seed holds a third dated task, 기존 인터넷 해지 (pass 2).

## 2. Flow-trace table

The Status column is the state after pass 2; "repaired" marks a Weak row that the author repaired after it.

| # | Flow / source | Entry / actor | States and data effects | Task / files | Observable acceptance | Boundary cases | Status |
|---|---|---|---|---|---|---|---|
| 1 | Pull inside a project (SCHEMA Hook 2) | `update_node` | all rows in one transaction, or none | 307 | five items to the 16th | the record above changed: the entry is left as it is | ✅ Owned |
| 2 | Pull a task's steps | `update_bit` | steps only | 307 | same | other keys refused | ✅ Owned |
| 3 | Locks of a pull | concurrent calls | settles three times, then `40001` | 307 | no new deadlock | move, trash, archive, step, restore | ✅ Owned |
| 4 | Old callers | deployed code, open tabs, rollback | today's answers | 307 | REST with old arguments | one signature per name | ✅ Owned |
| 5 | Store: shown, queued, rolled back | hook | several records together | 307, with `schema.ts` | all shown, all rolled back | a malformed list stopped first | ✅ Owned |
| 6 | Unknown outcome of a pull | lost answer | the item's own row decides | 307 | kept, not kept, unsettled | one entry left out; an unchanged deadline | ✅ Owned |
| 7 | `updateChunk` tells its own refusal | hook | no toast beside it | 307 | tested | offline | ✅ Owned |
| 8 | A new guest's seed | first entry | one archived project | 308 | only 집 구하기 in the Archive | the limits grow with it (user, 2026-12-26) | ✅ Owned |
| 9 | Restore, trash, delete of it | guest | an ordinary archived project | 308 | back on a free cell | full Home | ✅ Owned |
| 10 | Promoted task's icon | card, window | `Cells`; the tasks inside keep theirs | 308 | default icon | with and without steps | ✅ Owned |
| 11 | Production close of 66 | owner | backup, two migrations, merge | 66 shared rules | counts in the ledger | a failed backup stops it | ✅ Owned |
| 12 | One local Supabase, two phases | hold file | take, use, let go | shared rules | one line in the file | crashed session | ✅ Owned |
| 13 | Comparison map days | the tool | picks by distance from today | 309 | runs today | month and year end by unit test | ✅ Owned |
| 14 | Home project: a deadline in the windows | create, edit | optional field | 309 | 사이트 개편 can clear it | the toggle keeps it | ✅ Owned |
| 15 | Home project in the Calendar and its dot | Calendar | shown on its day | 309 | its press opens it | drop, `×`, built-in Nodes left out | ✅ Owned |
| 16 | Two urgency levels, overdue | all cards | local calendar days | 310 | four days near, three soon | all day, summer time | ✅ Owned |
| 17 | Everything done, then a new task | Home project | urgency goes and returns | 310, 311 | card and dot | in the browser too | ✅ Owned |
| 18 | Redraw by time alone | midnight, deadline, return | no fetch | 310, 311 | the card changes by itself | the clock moves up to the real time at most (N3) | ⚠️ Weak, repaired |
| 19 | Project card and progress | Home, Grid | direct items | 311 | 4/18 under 사이트 개편 | empty, unknown icon | ✅ Owned |
| 20 | The Grid's lines | Grid | look only | 311 | field and ring on the lines | edges, 1024 | ✅ Owned |
| 21 | Cut title | pointer, focus | tooltip | 311, 312 | the whole name read | drag, menu, window over it | ✅ Owned |
| 22 | The circle | press, touch | one write | 312 | completes, brings back | held, refused, both names | ✅ Owned |
| 23 | Card width | content, window | up to four cells | 312 | shrinks and grows | edge, drop on a covered cell | ✅ Owned |
| 24 | NEW | creates in this tab | until the Grid is left | 312 | NEW | another cell, reload, refused, undone | ✅ Owned |
| 25 | Drag signals | mouse, touch | show what the drop does | 313, with `use-dnd.ts` | the signal before the drop | full, too deep, into itself, the path | ✅ Owned |
| 26 | Drag by key, spoken | `Space`, arrows | same signals, strip of keys | 313 | "'콘텐츠', 2행 6열" | last row, `Esc`, `Alt+T` | ✅ Owned |
| 27 | Two move questions | drop | asked once | 313 | alert, focus on 취소 | held key, words while closing | ✅ Owned |
| 28 | Failed creates | quick add, launcher, window | one toast each | 314 | three names can be read | fourth, mixed, limit | ✅ Owned |
| 29 | Project gone while typing | another tab | field closes, title told | 314 | title in a toast | account left: nothing told | ✅ Owned |
| 30 | The toast's place | leaving a page | judged by where it was typed | 314 | 홈에 만들었어요 | fast and late answers | ✅ Owned |
| 31 | A taken cell | another tab | fresh read, one second call | 314 | next empty cell | failed read, unknown outcome | ✅ Owned |
| 32 | Fade at the right end | `Home` in the field | look only | 314 | right end fades | — | ✅ Owned |
| 33 | Task window in and out | card, Calendar, toast, launcher, address | focus given back | 315 | arrows go on from the card | gone, Back, layers | ✅ Owned |
| 34 | Its title | edit | up to three lines | 315 | whole while edited | over 200, pasted breaks | ✅ Owned |
| 35 | Its date row | press, typed time | saved once a choice is finished | 315 | 17 makes one write | refused, unknown | ✅ Owned |
| 36 | Steps | `Enter`, drag, keys | the field stays | 315 | three in a row | half-typed, offline | ✅ Owned |
| 37 | Stored description and icon | old tasks | kept, not shown | 315 | untouched after an edit | turned into a project | ✅ Owned |
| 38 | Later than the parent | date, time | one write for both | 316 | 취소 brings the date back | late answer | ✅ Owned |
| 39 | A step's date | button, pills | one write | 316 | 오전 10:00 in one write | finished, no deadline | ✅ Owned |
| 40 | A step past the project's date | date, time | nothing sent, a line | 316 | says why | changed in another tab | ✅ Owned |
| 41 | A date in another year | formatter | names the year | 316 | tested | ahead and behind | ✅ Owned |
| 42 | What the pulling window lists | pure function | chain of later items | 317 | 이사 to 3 days from now | first deadline, same day | ✅ Owned |
| 43 | Pull from the path | date chip | one call | 317 | lists and moves | a time taken once its window has closed | ⚠️ Weak, repaired |
| 44 | Pull asked in an edit window | date chosen, time finished | answer kept, one call | 318 | nothing before 저장 | another date asks again | ✅ Owned |
| 45 | Pull in the task window | date row | saved at once | 317 | lists two steps | `Esc`, held keys | ✅ Owned |
| 46 | Another tab during a pull | open question | the list stays, changed rows left as they are | 307, 317 | tested | the item itself gone | ✅ Owned |
| 47 | Drop on an earlier Calendar day | drag | no question | — | — | Calendar phase (user, 2026-12-25) | ⏸ Deferred |
| 48 | 집 구하기 without the seed | accounts | from the Archive guide | — | — | phase 13 of the map (user) | ⏸ Deferred |
| 49 | Cells a wide card covers | drop | still empty in the data | — | — | the Bit span, a later DB phase | ⏸ Deferred |
| 50 | Staging cards | Ideas page | unchanged | — | — | 아이디어 phase | ⏸ Deferred |
| 51 | 저장 before the question was asked | press, `Enter`, `⌘Enter` | asks at 저장, then goes on | 318 | added after N1 | with the parent's question first | ⚠️ Weak, repaired |
| 52 | The parent's question, then this one | edit window | one at a time | 318 | each one's way back | `×` drops the agreement | ✅ Owned |
| 53 | A change between the answer and 저장 | another tab | the list made from the present rows | 318 | tested | newly late: not pulled unseen | ✅ Owned |
| 54 | Refused, unknown or offline save | 저장 | the answer kept | 318 | pressed again, it is sent | — | ✅ Owned |

**Counts after pass 2:** 47 Owned, 3 Weak, 4 Deferred, 0 Gap of 54 (pass 1: 29, 13, 4, 4 of 50).

## 3. Gaps and Weak items of pass 1, with their repairs

| Item | Severity | Finding | Repair |
|---|---|---|---|
| G1 | Medium | No check turns a task with a stored description into a project, though §5.2 asks for it | Task 315, from the window and from the card |
| G2 | Medium | The clock moved over midnight, and a finished Home project given a new task, were unit tests only | Task 311, in the browser |
| G3 | Medium | A second create breaks "One action, one call", and the task had no way to read the account again | One exception in PLANNING_STANDARD §6 (user, 2026-12-26); Task 314 names `getSessionController().store.refetch()` |
| W1 | Medium | SCHEMA left an entry changed by another tab alone and refused it at once | Such an entry is left as it is; only a malformed or repeated one, or one past the item's new deadline, is refused |
| W2 | Medium | A saved pull could read as rolled back after an unknown outcome | The item's own row decides (SCHEMA, Task 307) |
| W3 | Medium, product | The archived project leaves a guest 8 more projects and 22 more tasks (13 and 33 today) | 110 and 320 (user, 2026-12-26), in Task 308 |
| W4 | Medium | Beside the path a half-typed time would open the pulling window | The time is taken once its window has closed (SPEC, Task 317) |
| W5 | Medium | Task 317 was too large | Split: 317 and 318 |
| W6 | Medium | Task 313 missed `use-dnd.ts`, and a project that cannot take the card asked first and failed after | The file is named; such a drop asks nothing and a toast says why (SPEC, Task 313) |
| W7 | Low to medium | Task 314 tested NEW | Moved to Task 312 |
| W8 | Medium | The edit window's question lives in `create-dialogs.tsx` | Named in Task 318 and the register |
| W9 | Low to medium | A half-typed title could be told after the account was left | Nothing is told (SPEC, Task 314) |
| W10, W11 | Low | Acceptance lines that the data cannot show; 새로 for NEW | Corrected |
| L1–L10 | Low | The client's check of the list, the tool's clock, the circle's second name, the old urgency tokens, the responsive tokens' section, Phase 64 mi-4, the Grid lock of a move, a particle, the 162-card Grid, two register rows | Applied |

## 4. What pass 2 found, repaired after it

| Item | Severity | Finding | Repair |
|---|---|---|---|
| N1 | Medium | 저장 pressed before the pulling question could come saved without asking | SPEC The pulling window (Saving); Task 318 with tests by press, `Enter` and `⌘Enter` |
| N2 | Low to medium | Task 317's example counted one task too few | Corrected against the seed |
| N3 | Low | A clock ahead of the real time reads the sign-in as expired | Task 311: the clock starts behind and moves up to the real time at most |
| N4 | Low | An answer could be lost when another tab gave the item the same date | Task 318 counts the list as a change; Task 307 judges by `version` when only the pull changes something |
| N5 | Low | New guest limits touch more files and 308's place in a night | Task 308, the map and the night list |
| N6 | Low | The refused drop: its new words, the path, and who decided it | SPEC, the map §7, Task 313; told to the user with the plan |
| N7 | Low | Nothing checked NEW after a second create if 312 comes first | The second of 312 and 314 tests it |

## 5. Counts and readiness

- **Scenes:** the 11 of `grid/*` and the 8 of `task/*` match `table.ts` (486 rows).
- **Comparisons:** 4 + 6 + 3 = 13 (Phase 67) and 5 + 3 = 8 (Phase 68), as PLANNING_STANDARD §5.2 says.
- **Deferred rows:** every row the map gives to 66, 67 and 68 is named by a task.
- **Copy:** every named row exists. 공통-18, 공통-36, 할일창-6, 16, 17, 41 and 42 have no 확정 and are read at Task 315's stage.
- **User decisions:** each one in "Visual stage bundle 5" and in the proposals' `CHOICES.md` has a task or a named later phase.
- **Flow ownership:** PASS.
- **Implementation readiness:** READY.
- **Not checked:** the new lock set under real concurrency, PostgREST after the signature change, and anything on screen.
