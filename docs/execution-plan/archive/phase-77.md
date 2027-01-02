# Phase 77 — An idea kept as done, and candidates that stay

## Completion-time scope

Closed 2027-01-02. Tasks 381–382 are user-accepted (2027-01-02). DB lane, on branch `phase-77/done-ideas`, beside
the app lane's Phase 75.

381: `keep_scratch_done()` and `reopen_scratch()`, each checked against the version. A done idea takes no other
change: ten commands ask `internal.active_inbox_scratch()`, which wants an open one now; Unstage and the Scratch
Archive ask for themselves. No step and no `update_bit()` makes an idea done, and no restored backup an unfinished one. Every idea that
was complete is opened once. The store has both commands, with the verdict of a lost answer.

382: `trash_scratch()` writes the idea and the Inbox Node alone, so `restore_bit()` brings the candidates back in
their wells; `undo_restore()` leaves them. The set that a question showed is still compared, and may be left out.
Beyond the contract as it was planned (accepted with the task): `reconcile_unstage_candidate()` and the verdict of a
lost Change staged type say `not_applied` only for an open idea, and `getStagedCandidates()` answers none for an
idea in Trash.

mi-1: an old call that waits while the migrations run can still leave an idea complete. So the second migration runs
the one-time step again, and the close counts once more a minute after the push (user, 2027-01-02).

Two migrations reached production at the close (ledger, Close), after the deploy of Phase 75; no Edge Function and no
secret. mi-2, older than the phase and found by the close
review, has its row in `Issues_Deferred.md` (Phase 78 Task 394).

## Task contracts at close

DB lane, branch `phase-77/done-ideas`, after Phase 72. An idea can be kept as done and reopened, and a done one takes no other change; an idea in Trash keeps its candidates, so every restore brings them back. No screen changes, and the two new functions have no production caller
until Phase 79. Two migrations.

In the examples 주말 여행 아이디어 is an idea with six rows, four of them staged.

**Task order:** 381 → 382. They lean on each other by order alone. Two tasks, no user visual judgment.

**Before it starts:** `/run-phase 77` reads the bodies as Phase 72 left them (`trash_scratch()`, `undo_restore()`, `internal.drop_candidates()`, the placement functions of Task 340 or not). Read on 2027-01-01: as planned; Task 340 is there, and its three functions ask `internal.active_inbox_scratch()` as before.

### Shared rules for every Phase 77 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task, on the first local database, under its hold file.
- **SQL:** as Phase 72's shared rules: the SQL function checklist (PLANNING_STANDARD §6), bodies from `pg_get_functiondef()` after a reset, cross-account, concurrency, change-set and refusal tests that send the refused request, a migration for each task, an `expert` review before acceptance.
- **Expand:** the code on `main`, open tabs and a rollback call these functions as today and read the same keys. Each changed public function is called once through the REST endpoint with the arguments that the deployed code sends. Nothing is removed from `public`.
- **A new client function** is named in the three places of the suites: `helpers/function-cases.ts`, `coverage.db.test.ts`, `delete-my-account.db.test.ts`, and in `conformance.db.test.ts` among the commands without a reconcile function.
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval of the deploy, between 00:00 and 16:30 UTC, early in that window: (1) the previous run of every backup target confirmed, the kept date recorded; (2) `internal.dispatch_backups()` once, every target confirmed; (3) the number of ideas that are `complete`, and of those with a date, read (`supabase/tests/fixtures/complete-scratches-count.sql`) and
  written into the ledger; (4) both migrations in one push, that number again, now 0, and once more a minute later (Task 381, mi-1; when it is not 0 then, stop, find out whether it is an old call or a restored backup, and ask the user), then the Security Advisor: two new results expected, `keep_scratch_done()` and `reopen_scratch()`, in the accepted class; (5) the merge. No Edge Function and no secret changes. Neither migration leans on the other. After the merge, a short check signed in on the deployed code: a test
  idea with two rows and one candidate sent to Trash and restored, with its candidate; that idea opened by its address and its circle pressed, after which a row can be added; a row added, staged, placed and undone; the test items sent to Trash; no console error. **It comes after the deploy of Phase 75** (user, 2027-01-02), so that an idea finished on today's Calendar and opened again by (4) does not count as overdue; before or after Phase 73's.
  When the count of (3) is not 0, `pnpm check:restore` can report `bits.status` as different until the first backup after the deploy: its file then holds a complete idea that a restore opens, which is no fault in the backup.

### Task 381: [x] An idea can be kept as done and reopened

**Files and actions:**
- A new migration, by SCHEMA (matrix rows Keep as done and Reopen; Inbox/Triage command functions; Hooks 3 and 15):
  - `keep_scratch_done(p_scratch_id, p_expected_version)` and `reopen_scratch(p_scratch_id, p_expected_version)`, with the locks of `archive_scratch()`.
  - `internal.active_inbox_scratch()` asks for `status = 'active'`; `unstage_candidate()` asks it too; `archive_scratch()` refuses a done Scratch. `internal.settle_bit()` leaves a Scratch's status.
  - **No other way to it** (Hook 15): `update_bit()` leaves it too, its other fields written, and with the status alone answers `applied` with the row and no write; `restore_account()` opens a complete Scratch of the file by its rows and candidates alone, in Trash or not.
  - Once: every Scratch that is `complete` becomes `active`, with `version + 1`.
- `src/lib/db/supabase-command-calls.ts`, `command-schemas.ts`, `datastore.ts`, `supabase-store.ts` and tests: `keepScratchDone()` and `reopenScratch()`, with the verdict of a lost answer as a pure function (`scratch-done-verdict.ts`, new), after `change-staged-type-verdict.ts`. `state-switch.ts`: both can be forced; `database.types.ts` (generated).
- `supabase/tests/done-scratch.db.test.ts` (new), `done-scratch-races.db.test.ts` (new), the command suites and the named places.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SCHEMA Atomic command matrix, Inbox/Triage command functions, Hooks 1, 3, 12, 13 and 15, Locks (Inbox), Result envelope; CLAUDE.md Rules 2, 7, 9 and 10; PLANNING_STANDARD §6 (Archive evidence guard); DECISION "Visual stage bundle 9".

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: an idea whose rows are all placed is kept as done; a row added to it from an older tab is refused and nothing is written; reopened, it takes the row.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 77, that are this task's:
- **Each of the two:** applied, `already_applied`, another version, missing, not a child of the Inbox, in Trash, archived, null arguments, another account's; for Keep as done an open row, a candidate, no row at all, rows deleted and none placed; both after each other, twice.
- **A done Scratch:** Add, Save title, Save row, Delete, Stage, Unstage, Change staged type, both placements, both Undos and Scratch Archive each sent once, refused with `invalid_target` and nothing written; all of them applied again after Reopen; moved to Trash and restored it is still done. A backup holds it and its restore brings it back done.
- **The gate proven** by taking its line out once for each command.
- **`update_bit()`** on an open and a done Scratch: the status alone, beside a title, a date and a priority, the deployed call through REST; the circle of today's task window on an idea opened from today's Calendar list and by its address, in the agent's isolated browser, after which a row can still be added (once Phase 75 is merged into this branch no list of the Calendar holds an idea, and the address alone is left). An ordinary Bit as before.
- **A backup** with a complete Scratch that has an open row, a candidate, no row, and with one whose rows are all placed, each restored, and each once more while it is in Trash: the last one is done there and after its restore.
- **Chunks:** a create, a check, an uncheck and a delete on a Scratch leave its status, and every suite of an ordinary Bit stays unchanged and green.
- **Together:** Keep as done against an Add, a Stage, an Undo of a placement, a title save and a Trash, in both orders: one of the two is refused or a conflict, never a done Scratch with an open row, no deadlock.
- **Once:** the old state made by `update_bit()`, then the new migration alone (`supabase migration up`, no reset), with the count before and 0 after; an ordinary complete Bit untouched.
- **All:** every written row's `version` raised once and in `changes`; cross-account; the calls of the deployed code through REST; the store: answered, refused, unknown (kept, not kept, changed, unsettled), offline, an account left. The `expert` review.

**Commit message:** `feat(db): an idea can be kept as done and reopened`.

### Task 382: [x] An idea in Trash keeps its candidates

**Files and actions:**
- A new migration, by SCHEMA Hook 4 ("From Phase 77") and Hook 5: `trash_scratch()` writes the Scratch and the Inbox Node alone, keeps the Scratch's `mtime`, and takes null in place of the set; its `already_applied` and that of `reconcile_trash_scratch()` judge the Scratch alone, while both still compare a submitted set as long as the Scratch is active (Hook 4); `undo_restore()` leaves candidates; `internal.drop_candidates()` goes with its last caller; `unstage_candidate()` refuses a Scratch in Trash or in the Archive (with Task 381's line, if that is there), and `reconcile_unstage_candidate()` then no longer says `not_applied`. At its end the one-time step of Task 381 once more, word for word (mi-1 there).
- `supabase/tests/supabase-store-commands.db.test.ts` and `placement-undo-truth.db.test.ts`: the reconcile functions are called by RPC and no longer through the store's methods, so that Phase 78 can remove those methods without touching `supabase/`, as Task 338 did for the archive; the other suites that say that candidates go (`trash-scratch-commands`, `conformance`, `undo-restore`, `undo-restore-races`, `archive-trash-concurrency`, `change-staged-type`, `stage-commands`) say what holds now.
- `src/lib/db/command-schemas.ts`, `supabase-command-calls.ts`, `datastore.ts` and tests: the set of a Trash Scratch may be left out. Today's page goes on sending it. `supabase-store.ts`: `getStagedCandidates()` answers none for an idea in Trash, so that a page that has it open still empties its wells as today. `change-staged-type-verdict.ts`: `not_applied` only while the Scratch is active.
- `supabase/tests/candidates-in-trash.db.test.ts` (new).

**Dependencies:** this phase's lifecycle gate; after 381 by order.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 4, 5, 6, 12 and 13, Atomic command matrix (Trash Scratch), Account backup; CLAUDE.md Rules 7, 9 and 10; DECISION "Visual stage bundle 9" (user, 2027-01-01, in place of 2026-11-14).

**Visual reference:** none.

**Observable acceptance:** 주말 여행 아이디어, moved to Trash on today's page and restored in today's Trash, has its four candidates in their wells, in their old order.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 77, that are this task's:
- **There and back:** no candidate, one, and many of both types, with open and placed rows beside them, by `trash_scratch()` and `restore_bit()`: afterwards the account equals the one before but for the Scratch's `version` and the Inbox Node's `mtime`; twice in a row; the Undo of a placement made before the trash still works after the restore.
- **The set:** right, wrong, incomplete, empty while there are candidates, null, malformed. `already_applied` after each.
- **In Trash:** every Inbox command on the idea, its rows and its candidates refused with nothing written.
- **`undo_restore()`** of an idea restored with candidates, and with one that was staged after the restore.
- **Gone for good:** `hard_delete_bit()`, Empty Trash, the cleanup after 30 days and `delete_my_account()`, no row of the three tables left; a backup of an account with such an idea, restored, and one of an idea trashed by the old function.
- **Together:** a trash against a Stage, an Unstage, a Change staged type and a placement of a candidate, in both orders, without a deadlock.
- **The deployed code:** its calls through REST; the agent's isolated-browser check of the acceptance on today's pages, and that no other screen, number or limit shows a candidate of a trashed idea.
- **The one-time step of Task 381 again** (mi-1 there): equal to the one in `20261063000000_done_scratch.sql`, and a complete idea made between the two migrations is open after the second.
- **All:** change-set, cross-account; `pnpm typecheck` stays green with the `reconcile*` methods taken out of `DataStore` and what calls them in `src/` left aside (tried once, not committed). The `expert` review.

**Commit message:** `feat(db): an idea in Trash keeps its candidates`.
