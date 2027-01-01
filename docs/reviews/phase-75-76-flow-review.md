# Flow-Trace Review: Phases 75–76 (Visual Stage Bundle 7)

**Reviewed:** 2027-01-01 (pass 1), 2027-01-01 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 360–378; Readiness, Dependency Graph, Phase Index, Register, Next Numbers; Phases 73 and 74 for the shared files)
- Canonical commit `3f2b627d` with the working-tree edits of SPEC, PLANNING_STANDARD, PROMOTION_MAP and `Issues_Deferred.md`
- The real-use, default-theme and Korean-first DECISION entries that the plan cites; the user's order and the preparation folder
- The board and the proposals at `grid-final-board@65e8013`; the code of `phase-70/sidebar`, still open, and of `origin/main`

**Decision prerequisites:** the three questions below, none open. All were answered as recommended (user, 2027-01-01).

**Verdict: PASS WITH NOTES.** No Gap is left (pass 1: 2 Gaps and 14 Weak rows of findings; pass 2: no Gap, 8 remaining items). The author wrote the repairs of pass 2, R1 to R8, into the plan, SPEC and PLANNING_STANDARD in the reviewer's words or nearly so; they were not reviewed a third
time. By reading only: no app, board, browser or test.

## Facts checked

- True: the create window takes a day already; the store's `rule` effect gives `send` the rows below it; `updateChunk()` can take the neighbour as the request goes out; Phase 75 needs only Phase 70; 30 scenes, 25 compared, 29 comparisons, 13 user judgments; 17 deferred rows, each with a task; every copy row that the tasks cite exists.
- Corrected: a step is refused only when it is later than its task's deadline and its project's; `markMatches()` in `launcher-results.ts` already finds the letters of a search; the comparison tool has no clock yet (Task 368 gives it one); `reportStepOrderFailure()` has no other caller; the seed has 206 open tasks of 258, and 44 of its 85 steps are finished;
  마감지남 is 4 for a new guest's first twelve hours, then 7.

## Flow-Trace Table (after pass 2 and its repairs)

| # | Flow | Task | Boundary cases | Status |
|---|---|---|---|---|
| 1 | Press or drag in a narrow month | 360, 369 | Overflow into the next day | ✅ Owned (G1, R2) |
| 2 | Calendar opens before the account is read | 368, 369, 370 | "Empty" shown too early | ✅ Owned (G2) |
| 3 | What a day holds and its order | 361, 368 | Ideas, clock change, midnight | ✅ Owned |
| 4 | Left list content in Phase 75 | 361 | Past tasks without their group | ✅ Owned (W4) |
| 5 | Sidebar mark without ideas | 361 | Timed deadline passes | ✅ Owned |
| 6 | Step dated in the task window | 362, 377 | Holds, close, refused, unknown, offline | ✅ Owned (R1) |
| 7 | Step moved by hand, or added beside a place | 377 | Gaps, refused place | ✅ Owned |
| 8 | Drop on a day, no question | 363 | Time kept, all day, own day | ✅ Owned |
| 9 | Step past its task's and its project's deadline | 363 | Task without a deadline | ✅ Owned (W2) |
| 10 | Task or step past its parent's deadline | 364 | Parent moved, 취소, late answer | ✅ Owned (W5) |
| 11 | Earlier drop, pulling window | 364 | Both questions, each given up | ✅ Owned |
| 12 | Dropped step takes its place | 377, 364 | Task window never opened | ✅ Owned (W1) |
| 13 | Date cleared by `×`, bin, drop or menu | 377, 365, 372 | Refused, unknown, offline | ✅ Owned (W3) |
| 14 | Undo of a cleared date | 365 | Dated on another device, archived, a newer date waiting | ✅ Owned (W6, R3) |
| 15 | Chip balloon in launcher and task window | 366 | 최근 rows | ✅ Owned; question 2 |
| 16 | Head, views, `T` `W` `M` `←` `→` | 367 | Fields, layers, Hangul layout | ✅ Owned |
| 17 | `/` opens and focuses the search | 367, 370, 376 | Closed list, drawer | ✅ Owned (W10) |
| 18 | Finish or reopen by the two circles | 368 | Each outcome, last step | ✅ Owned |
| 19 | Present-time line | 368 | No timed items; the tool's clock | ✅ Owned (W9) |
| 20 | Today's marks after midnight | 368, 369 | Both views | ✅ Owned (W11) |
| 21 | Month and the "+n" list | 369 | Edges, last item gone, Back | ✅ Owned |
| 22 | 마감지남, projects, tasks, 완료 보기 | 370 | Project gone, storage fails | ✅ Owned |
| 23 | Balloon in the left list | 370 | By pointer and key | ✅ Owned (W11) |
| 24 | Steps unfold; search | 371 | Hangul, 300 results | ✅ Owned |
| 25 | Open a task, step or project | 372 | `?bit=` address, focus back | ✅ Owned |
| 26 | Shorter menus, trash, edit | 372 | Item gone meanwhile | ✅ Owned |
| 27 | Create from a day | 373 | Given up, refused, week changed | ✅ Owned |
| 28 | Days by key | 373 | Edges, held `Enter` | ✅ Owned |
| 29 | Drag with the floating card | 374 | Three copies, rail, lost focus | ✅ Owned (W7, W11); question 1 |
| 30 | Move by key | 375 | Ends, strip, spoken words | ✅ Owned (W11) |
| 31 | Narrow window, drawer | 376 | Resize with layers open | ✅ Owned |
| 32 | Toast place on the Calendar | 376 | Shared with Phase 73's toasts | ✅ Owned (W8) |
| 33 | Quarterly view, guide, shortcuts sheet | none | DECISION "Left out" | ⏸️ Deferred |

## Findings and repairs

| Item | Finding | Repair |
|---|---|---|
| G1, R2 | Task 360's check passed on the broken code: a drag starts only after 8px, so a press let go in place never wrote | A drag of 12px away and back, run once on the code before the fix, where it has to write |
| G2 | Nobody owned the page before the items are read | 368, 369 and 370 |
| W1 | The step queue sends nothing for a task whose window was never open: a dropped step's date would be lost without a word | 377: the queue sends without a window; 364 tests it |
| W2 | The refusal of a step was stated too widely | `judgeStep()`, as the window and the server judge |
| W3, R3 | A date that waits could come after a clear, and an Undo could replace a newer date | One choice waits for each step; 되돌리기 sends nothing while one waits |
| W4 | Past tasks would have left today's list | They begin the Items pool until Phase 76 |
| W5 | A dropped step that waits jumped back on screen | It shows on its new day |
| W6 | An Undo could write over a date from another device | The account is read again first |
| W7 | Two documents put a dropped item in two places | Question 1 |
| W8, R4, R5, R7 | The tables of shared files lacked the toast's place and its items, the layers, `markMatches()`, and Phase 74 | Added |
| W9 to W14, R8 | The tool's clock, `/`, checks without a task, a missing file, 최근, older sentences | Added or corrected |
| R1 | Task 362 would have broken two suites in `supabase/`, which the app lane does not edit | The finished neighbour and the two functions stay |
| Size | 362 and 376 were too large for one session | Tasks 377 and 378 |

Every note of Phase 71 mi-1 has an owner and a test: 362 (the neighbour, two places, unknown outcomes, late answers), 377 (steps that waited together, a move by hand, a new step, the holds), 364 (a drop).

## Side by side, from the tables

| Pair | The reviewer's reading |
|---|---|
| 75 and 73 | Possible: only text meets |
| 76 and 73 | Not advisable: the balloon, an item's path and the found word would be built twice, and both need the user's eyes |
| 75 and 74 | Possible |
| 76 and 74 | Possible at a cost: the frame of a Trash row is made twice, and both need the user's eyes |

## Questions for the user

1. Where an all-day item stands after a drop: in the day's fixed order (recommended, since "last" is not kept after a reload), in place of "at the end" of 2026-11-15.
2. Whether the launcher's 최근 rows get the chip too (recommended).
3. Whether a task without a time, dropped on the very day its project is due at a time, asks to move the project (recommended, as the create window does).

## Not checked

The app, the board and the proposals on screen; W1, W3, W5 and G1 by reproduction; what Phase 70's open Tasks 328 and 329 leave in `use-dnd.ts`, which "Before Phase 75 starts" reads again.
