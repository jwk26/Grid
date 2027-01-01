# Flow-Trace Review: Phases 80–82 (Visual Stage Bundle 10)

**Reviewed:** 2027-01-01 (pass 1), 2027-01-01 (pass 2, the repairs); `expert`, independent of the plan author

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 406–429; Readiness, Dependency Graph, Phase Index, Register, Next Numbers)
- Canonical commit `07315645` with the working-tree edits of SPEC, SCHEMA, PLANNING_STANDARD, CLAUDE.md, PROMOTION_MAP and `Issues_Deferred.md`
- The real-use DECISION "Visual stage bundle 10" with the measurements of the identity link, the user's order and the preparation folders
- The code of `main` `166ed1fe`, the newest SQL of `phase-72/undo-restore`, the board at `grid-final-board@a63d4b3`, and the public source of the auth server v2.197.0

**Verdict: PASS WITH NOTES.** No Gap is left (pass 1: five Gaps and thirteen Weak rows; pass 2: no Gap, four Weak rows). The author wrote the repairs of pass 2, A to D, and its small notes into the documents in the reviewer's words or nearly so; they were not reviewed a third time. By reading only: no SQL, app, board, browser or test was run.

## Facts checked

- 35 and 44 scenes, 34 and 42 comparisons, and the sums of each task, counted in `table.ts`.
- **Task 406:** the only callers of the four functions are the ones that Tasks 345 and 346 remove; a restore of an old backup goes through `restore_account()` and the function of Task 337.
- **The marks:** a promotion makes new ids, so its result is the visitor's; a parent extended, a deadline pulled along and a status that follows the steps change content and err towards keeping; a Favorite, a trash and a restore change none.
- `get_snapshot()` writes nothing and answers `account_missing` for an account never used, `account_deleting` in the grace period.
- **The auth server's source:** `identity_already_exists` is also the answer when the identity is the guest's own; a link writes no name into the user's own data.
- **Leaving out Task 426:** nothing in 425 or 429 needs it. Leaving out 425, 429 and 426: the list of what goes with them is complete after D.
- **Task 427** with an entry at the same time: safe in both orders.
- Every deferred row that points to this stage has a task; Phase 65 mi-1 closed in Phase 68.

## Flow-Trace Table (after pass 2 and its repairs)

| # | Flow | Task | Boundary cases | Status |
|---|---|---|---|---|
| 1 | The second cleaning, the old functions dropped | 406 | An old tab, an old backup | ✅ Owned |
| 2 | Marks written with the seed | 407 | The seed fails, no marks | ✅ Owned (W9) |
| 3 | The number of a guest's items | 407, 425 | A guest from before Phase 80 | ✅ Owned (G1) |
| 4 | The clearing at the first entry | 408 | Races, a failure, Trash, the Archive | ✅ Owned (W8) |
| 5 | What a backup holds | 409 | Another account, a guest, a changed file | ✅ Owned |
| 6 | A backup run that stopped halfway | 428 | After the upload | ✅ Owned (G4, C) |
| 7 | Backup and alert of an account that was a guest | 428 | An old guest, no first backup | ✅ Owned (G5) |
| 8 | Production close of Phase 80 | 80, shared rules | Counts | ✅ Owned (W4) |
| 9 | State screens, language, forced states | 410, 412 | The focus, the delay | ✅ Owned (W1) |
| 10 | The error screen | 411 | Page, layout, windows, root | ✅ Owned (W3, A) |
| 11 | An unknown address makes no guest | 411 | No session, a narrow window | ✅ Owned (W3, A) |
| 12 | The expired screens, the privacy balloon | 413 | Cancelled, a start that fails | ✅ Owned |
| 13 | The narrow notice, sharing | 414 | Closed, refused, missing | ✅ Owned |
| 14 | Wide cells | 415 | 119 and 120px | ✅ Owned |
| 15 | The path's menu | 416 | Refused, unknown, another tab | ✅ Owned |
| 16 | The account's words | 417 | The guest's sentence meanwhile | ✅ Owned (W5) |
| 17 | A deletion outlives its window | 418 | Late, unknown, a second tab | ✅ Owned |
| 18 | One account window | 419 | Steps, the status read | ✅ Owned (W11) |
| 19 | The list of backups and the restore's question | 420 | Late, failed, changed | ✅ Owned |
| 20 | The deletion's question | 421 | A number not known | ✅ Owned (W6) |
| 21 | The grace period, restoring | 422 | Zero, another tab | ✅ Owned |
| 22 | The guest's window | 423 | Cancelled, Back | ✅ Owned (W6) |
| 23 | The language | 424 | Storage refuses | ✅ Owned |
| 24 | A first sign-up by the link | 425, 429 | No name, an answer lost | ✅ Owned (G2, G3, B) |
| 25 | An existing account, two ways | 425, 429 | No number, `Esc`, a reload | ✅ Owned (W10, B) |
| 26 | The other tabs follow | 425, 429 | The same user becomes an account | ✅ Owned (W2) |
| 27 | An account never used, chosen the second time | 426 | The hand-over, forgetting | ✅ Owned (W7, W12) |
| 28 | The user without an account that is left | 427 | An entry at the same time | ✅ Owned (U1; user, 2027-01-01) |
| 29 | Leaving out 426, or 425, 429 and 426 | 426, 429 | Documents, words | ✅ Owned (W5, D) |
| 30 | Production close of Phase 82 | 82, shared rules | The setting, the way back | ✅ Owned (W4) |
| 31 | The way of a first sign-up | 423 asks | — | ⏸ Deferred (user, 2027-01-01; PROMOTION_MAP §3.15) |

## Not checked

- The hosted auth server, a cancel while linking, two tabs in a real browser (Tasks 425 and 429, the close of Phase 82).
- The SQL by running it, and its time on the limit-sized guest (Tasks 407 and 408).
- Next.js 16.5.1 itself: the guide of the installed 16.2.1 was read. Task 411 reads the installed guide first and stops if it differs.
- The code of Phases 73 to 79, which does not exist yet.
