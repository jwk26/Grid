# Flow-Trace Review: Phase 68, amended after the look at Task 315

**Reviewed:** 2026-12-27 (pass 1), 2026-12-27 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:** the amendment to `docs/EXECUTION_PLAN.md` (Tasks 321, 316, 317), SPEC, PLANNING_STANDARD, DESIGN_TOKENS, the
real-use DECISION "After the look at the task window" and PROMOTION_MAP, and the code of the date picker, the path, the task,
create and edit windows and the comparison maps. By reading only.

**Verdict: PASS WITH NOTES.** No Gap (pass 1: 1 Gap, 10 Weak; pass 2: 3 Weak, repaired by its own wording, which needed no third
pass). The user confirmed what the session had proposed (2026-12-27; DECISION).

| # | Flow | Task | Boundary cases | Status |
|---|---|---|---|---|
| 1 | Suggested dates of each weekday | 321 | same day, Sunday's weekend, year's end, midnight | ✅ Owned |
| 2 | List, keys, the calendar in its place | 321 | focus on opening and on the change | ✅ Owned |
| 3 | Suggested time | 321 | after a typed digit | ✅ Owned |
| 4 | Small windows with little room | 321 | 1024×640, 1280×600 | ✅ Owned |
| 5 | Create and edit: nothing written before 만들기 or 저장 | 321 | refused, offline | ✅ Owned |
| 6 | Path: a date, then a time | 321 | typed time when the Grid is left | ✅ Owned |
| 7 | Path: today's question | 321 | each answer, path kept shown | ✅ Owned |
| 8 | Path: date cleared | 321, 317 | before and after Task 317 | ✅ Owned |
| 9 | Older form removed, maps | 321 | nine scenes, eight pairs | ✅ Owned |
| 10 | Priority colour in create and edit | 321 | 없음 | ✅ Owned |
| 11 | Drawing of the Grid's cards | 321 | two widths, beside today's | ✅ Owned |
| 12 | Card colour after a yes | 322, if the user says so | Phase 67's scenes | ⏸️ Deferred |
| 13 | Dated step takes its place | 316 | ties, all day, mixed list | ✅ Owned |
| 14 | Time cleared, edges of the rule | 316 | undated steps between | ✅ Owned |
| 15 | The deadline question in between | 316 | 취소, late answer | ✅ Owned |
| 16 | Date refused, unknown or offline | 316 | later found saved: no order | ✅ Owned |
| 17 | Date saved, order fails | 316 | its own words | ✅ Owned |
| 18 | The user acts before the order goes | 316 | drag, scroll, typing, window closed | ✅ Owned |
| 19 | Moved row in view, focus follows | 316 | a row that does not move | ✅ Owned |
| 20 | New step or delete on its way, another tab | 316 | by Task 315's queue | ✅ Owned |
| 21 | Step moved freely afterwards | 316 | — | ✅ Owned |
| 22 | Pulled steps keep their order | 317 | — | ✅ Owned |
| 23 | Pulling window after a suggested date or time | 317, 318 | 저장 with the time window open | ✅ Owned |
| 24 | Step dated by a drop on the Calendar | — | Calendar phase | ⏸️ Deferred |

**Counts:** 22 Owned, 0 Weak, 0 Gap, 2 Deferred of 24.

**Still to be proven on screen:** the places of the small windows (sizes were calculated), the nested windows beside the path,
`Esc` and the focus in them: Tasks 321 and 316.
