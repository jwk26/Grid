# Flow-Trace Review: Phases 77–79 (Visual Stage Bundle 9) and Tasks 379 and 380 (Phase 74)

**Reviewed:** 2027-01-01 (pass 1), 2027-01-01 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 379–405, the added line of Task 345; Readiness, Dependency Graph, Phase Index, Register, Next Numbers)
- Canonical commit `00272150` with the working-tree edits of SPEC, SCHEMA, DESIGN_TOKENS, PLANNING_STANDARD, PROMOTION_MAP, the copy table and `Issues_Deferred.md`
- The real-use DECISION "Visual stage bundle 9", the user's order and the preparation folders
- The code of `phase-70/sidebar` and `phase-72/undo-restore`, both still open; the board at `grid-final-board@a63d4b3`

**Verdict: PASS WITH NOTES.** No Gap is left (pass 1: four Gaps and seven Weak rows; pass 2: no Gap, six remaining items). The author wrote the repairs of pass 2, A to F, into the documents in the reviewer's words or nearly so; they were not reviewed a third time. By reading only: no SQL, app, board, browser or test was run.

## Facts checked

- **Phase 77 may be deployed before Phase 73.** Every reader of staged candidates in `src/` is bound to open ideas or the selected one; the permanent deletes, `restore_account()`, the cleaning of Hook 10 and the Undo of a placement handle a trashed idea's candidates already; no limit counts them; `internal.drop_candidates()` has two callers. The one way in which it did harm (G1) does not depend on Phase 73.
- `internal.active_inbox_scratch()` is asked by the named commands and by nothing else.
- 재시도 is safe for every versioned command, also while the first request still runs: row locks and versions let one take effect. `restore_bit()` has no version, as for every item today.
- 65 scenes, each assigned once (37 and 28); 38 and 29 comparisons; 5 and 8 user judgments in Phases 78 and 79, two more in Phase 74; every deferred row of the page has a task; every cited copy row exists.
- `update_bit()` that leaves an idea's status is safe with the store's pending layer, its verdict of a lost answer, the suggestion to archive, the change-set test, the fingerprint and the pre-restore skip.

## Flow-Trace Table (after pass 2 and its repairs)

| # | Flow | Task | Boundary cases | Status |
|---|---|---|---|---|
| 1 | Keep as done, Reopen in the database | 381 | Version, races, another account | ✅ Owned |
| 2 | A done idea takes no other change | 381 | The task window's circle, an old backup, in Trash | ✅ Owned (G1, A) |
| 3 | Trash and restore keep the candidates | 382 | An old set, null, permanent delete, backup | ✅ Owned |
| 4 | Production close of Phase 77 | 77, shared rules | Backup, counts | ✅ Owned |
| 5 | A command without an answer | 383 | Kept, not kept, unsettled, offline | ✅ Owned |
| 6 | Refused, at a limit, a full project | 383, 384, 386 | Each code, the lock held | ✅ Owned (G2) |
| 7 | Row added, deleted, edited, changed elsewhere | 384, 403, 392 | Two tabs, row gone | ✅ Owned (W9) |
| 8 | Stage, take out, change the type | 385, 393 | Gone while it is dragged | ✅ Owned (E) |
| 9 | The held lock and the reconcile methods go | 404 | Each surface that can go | ✅ Owned (W5, D) |
| 10 | The page in both languages | 387 | Sentences without a row | ✅ Owned (G3, B) |
| 11 | The look kept by the tasks without one | 383 to 387, 390, 403, 404 | At rest and untouched states | ✅ Owned (G4) |
| 12 | The list, its search, folding, NEW | 391 | Own 되돌리기 | ✅ Owned |
| 13 | To Trash, 되돌리기, trashed elsewhere | 385, 394 | A text begun, another page | ✅ Owned |
| 14 | The map and arrivals | 395, 396 | What this tab made itself | ✅ Owned (W8) |
| 15 | The map's search | 397 | A result gone, 300 results | ✅ Owned |
| 16 | Placing and its Undo | 398, 399 | Idea done, in Trash, archived | ✅ Owned (W6) |
| 17 | The panel, done ideas, launcher, badge | 395, 405, 400 | Another tab, a reload | ✅ Owned (W9) |
| 18 | The narrow window | 401 | 1024×640 | ✅ Owned |
| 19 | Moving by key | 402 | May be left out (user) | ✅ Owned |
| 20 | The questions, text alone | 379 | The account's and the backup's step | ✅ Owned (W7) |
| 21 | The questions with a list | 380 | A project archived on its own inside | ✅ Owned |
| 22 | The second cleaning, the old functions removed | no number yet | After Phase 73 is deployed | ⏸️ Deferred (user, 2027-01-01) |

## Findings and repairs

| Item | Finding | Repair |
|---|---|---|
| G1, A | From today's Calendar list an idea opens in the task window, whose circle finishes it; Phase 77 would lock it without a word. An old backup could do the same | 381: `update_bit()` leaves an idea's status; `restore_account()` judges by rows and candidates, in Trash too |
| G2 | What a refusal shows was not said; 재시도 could fail for ever | A table by code in SPEC |
| G3, B | Many of today's sentences had no Korean and no end | 아이디어-158 to 173 and 알림-55; what is left goes, or joins the words for assistive technology |
| G4 | The look before and after was checked in one task only | In every task without a look |
| W5, D, E | The reconcile methods had another caller in `supabase/`; two tasks need Phase 77's code on their branch; the held operations of `use-dnd.ts` were not named | 382, 394, 404, 385 |
| W6 | The two Undo reconciles and the client's `ownerIsActive` do not look at the status | SCHEMA, 399 |
| W7 | The asking steps of the account and backup windows would have shrunk | A width of their own in 379 |
| W8 | One's own new project would have waited behind "1 NEW" | SPEC, 395 |
| W9 | 384, 386 and 400 were too large for one session | 403, 404 and 405 |
| C, F and the notes | Older sentences, file names, a hidden mark | Corrected |

## Not checked

The SQL by running it; the app, the board and the proposals on screen; the final bodies of Phase 72 (Tasks 338 to 340 are not written yet) and the code of Phases 73 to 76, which "Before Phase 78 starts" and the head of Phase 77 read again; how many ideas are complete in production, which the close counts.
