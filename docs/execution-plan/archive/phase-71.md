# Phase 71 — A step's place with its date, and the last lock passes

## Completion-time scope

Closed 2026-12-29. Tasks 330–331 are user-accepted (2026-12-28 and 2026-12-29). DB lane, on
branch `phase-71/step-place`, beside the app lane's Phase 70.

330: `update_chunk()` takes `p_place` as its last argument: a step's date and its place in its
task are saved in one transaction or not at all. Left out, every call answers as before. The
store passes it on (`place` of `updateChunk`), shows both at once and takes its turn with every
step of the task. No screen passes the option until the Calendar phase; what that phase must
keep, and one question for the user, is in the ledger (mi-1).

331: `internal.lock_bit_and_node()`, a move by `update_node()` and `promote_bit_to_node()` let
their first locks go before another try and take the ids that their lock statements return;
three tries, then `40001`. A plain field edit of `update_node()` locks its row once more when a
restore has replaced it. Beyond the contract below, a fourth function changed:
`internal.pull_node_set()` reads its lists once, with the same answer, since a move that uses it
took 131 ms on a full account (mi-3; accepted by the user).

Two migrations reach production at the close (ledger, Close); no Edge Function and no secret.
Phase 56 mi-1 and Phase 63 mi-1 are closed; mi-1 and mi-2 have their rows in `Issues_Deferred.md`.

## Task contracts at close

DB lane, branch `phase-71/step-place`, after Phase 68 and beside Phase 70. One call can save a step's date and its place; the
last functions that locked rows out of order let their first locks go before they try again. No screen changes, and the new option has no
production caller until the Calendar phase.

**Task order:** 330 and 331 share no function and no migration and wait only for the phase, so they run in either order, one at a time (one local
database). Two tasks, no user visual judgment. 331 can be left out without touching 330 (user, 2026-12-27).

### Shared rules for every Phase 71 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task, under the hold file.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and change-set tests, refusal tests that send the refused
  request, and an `expert` review before acceptance. Each changed body is taken from `pg_get_functiondef()` after a reset, not from migration text:
  `update_chunk()` was last written in `20261037000000_delete_my_account.sql`, `internal.lock_bit_and_node()` in `20261028000000_chunk_writes.sql`,
  `promote_bit_to_node()` in `20261052000000_demo_archive.sql`, `update_node()` in `20261051000000_pull_inside.sql`.
- **Expand:** the code on `main`, open tabs and a rollback call these functions as they do today; every such call gives today's answer. Each changed
  public function is called once through the REST endpoint with the arguments that `src/lib/db/supabase-calls.ts` on `main` sends.
- **Migrations:** each task writes its own, so that either can be accepted first.
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval, between 00:00 and 16:30 UTC, early in that window: (1) confirm
  that the previous 17:00 UTC run succeeded for every backup target and record the kept date; (2) run `internal.dispatch_backups()` once and confirm every
  target; (3) the migrations in one push (`db push --skip-vault`), then the Security Advisor read (the functions keep their class; no new result expected);
  (4) the merge. No Edge Function and no secret changes. A push that stops after one of the two files is no broken state, since neither leans on the
  other; the rest is pushed before the merge. After the merge, a short check signed in on the deployed code: a step dated in the task window, moved by hand and
  deleted, a test task moved to another project and turned into a project, a test project moved, the test items sent to Trash; no console error. The
  ledger records each step's time, counts and result.

### Task 330: [x] `update_chunk()` takes a step's place, and the store an option for it

**Files and actions:**
- A new migration: `update_chunk()` with `p_place` as its last argument by SCHEMA "A step's place with its date"; the form with three arguments is dropped
  in the same file, and owner, `revoke` and `grant` are given again. The body until the date is judged stays as it is, but that with `p_place` the Chunk is locked in the one
  statement with the others of its Bit; the early answer for a call that changes nothing looks at the place too.
- `src/lib/db/supabase-calls.ts`, `datastore.ts`, `supabase-store.ts`, `schema.ts` and tests: `updateChunk()` takes `place: { after: string | null }`, only
  together with a date (`time`), else it throws before it sends; without it the call has no new argument. The date and the order of every step that moves
  are one pending write in the chains of its task and of every step of the task, since the answer brings their rows; one answer, one rollback; after an unknown outcome the step's own date decides, and its place too when the date is the one it had (a named step that is gone counts as kept).
- `src/lib/db/database.types.ts` (generated).
- `supabase/tests/chunk-writes.db.test.ts`, `change-set.db.test.ts`, `coverage.db.test.ts`; `src/lib/db/supabase-store.writes.test.ts`.
- What the Calendar phase will need of it, for the task window's rule (several steps that waited together, a move by hand meanwhile, an answer that comes late), is
  read against `step-queue.ts`, `use-step-dates.ts` and `waiting-due.ts` (a step's date that moves its task's too) and written into the ledger; nothing in `src/components/` or `src/hooks/` changes.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA Hook 1, Hook 2 (scenarios 1 and 3), "A step's place with its date", Locks, Result envelope; SPEC Bit Detail Popup (A step's place), Write
feel; CLAUDE.md Rules 2, 5, 9 and 10; DECISION "Visual stage bundle 6".

**Visual reference:** none.

**Observable acceptance:** none on screen. In a task whose steps stand on the 25th, 27th and 31st, one call that gives the last the 26th and "after the first" leaves 25, 26,
27 with `order` 0, 1, 2, every changed row in the answer; the same with a date past the project's deadline writes neither; with the named step deleted in
another tab the date is saved and the order stays; a call without the argument answers as before.

**Verification:** gate with `pnpm test:db`; every case of SCHEMA's list (the argument left out, SQL null, a JSON `null`, first, after each neighbour, already in place; a neighbour deleted,
in another task, of another account; malformed values and the own id; an extension of the task, refused and applied; all day and timed; a status in the same call;
gaps and equal orders; nothing changed at all); `mtime`, `version` and `changes` for each; two calls on one task at once, and one against `reorder_chunks()`,
`create_chunk()`, `delete_chunk()`, a trash of the task and `restore_account()`, in both orders; cross-account; the change-set test proven once by leaving a row out; the
store: shown at once, answered, refused, unknown (kept, not kept, unsettled), offline, queued behind an order by hand; the old call through REST; the `expert` review.

**Commit message:** `feat(db): a step's date and its place can be saved in one call`.

### Task 331: [x] The last functions let their first locks go before they try again

**Files and actions:**
- First, by reading every function's last definition after a reset: the list of all lock statements in order, in the ledger, so that the three below are
  known to be the last (SCHEMA Locks, Order). A fourth one found is reported to the user before it is changed.
- A new migration with `create or replace` of three functions, no signature changed: `internal.lock_bit_and_node()`, the move of `update_node()` (its loop
  for a position without `p_pull`) and `promote_bit_to_node()` (its loop around the Grid's lock) lock inside a block, take the ids that the statement
  returns, and roll the block back by the private SQLSTATE when a row is missing or the set has changed; three tries, then `40001`. An
  advisory lock taken in the block goes with it.
  - Each in one block of its own (`internal.lock_restore()` has the reason: a call that waits for a row of a block that has ended well waits for the whole
    transaction). So `promote_bit_to_node()` takes the Grid lock, the Node and the Bit itself and no longer calls `internal.lock_bit_and_node()`.
  - A move reads the Node again at each try, its present parent included, as `internal.pull_node_set()` does; today the old parent is read once, before the
    loop, and its `mtime` can be written without its lock.
- `supabase/tests/`: a suite of its own for the settling (`lock-settling.db.test.ts`), with the pattern of `archive-stays-races.db.test.ts`; the present suites
  of every caller stay unchanged and green.
- `Issues_Deferred.md`: Phase 56 mi-1 and Phase 63 mi-1 close.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA Locks (Order, Favorites, Restore), Hook 8, Hook 9; PLANNING_STANDARD §6 (SQL function checklist); Phase 56 mi-1, Phase 63 mi-1; DECISION
"Visual stage bundle 6".

**Visual reference:** none.

**Observable acceptance:** none on screen. A move of 이사 under another project, a trash of that project and a new Favorite, made to wait on each other in three
transactions, all end with an answer and none with a deadlock; a step edited while its task moves to another project is saved; a step edited while the account is
restored from a backup is refused or saved on the restored rows, never on rows without a lock.

**Verification:** gate with `pnpm test:db`; for each of the three: the set unchanged (one try, the same answer as before), changed once and settled, changed three times
(`40001`, nothing written), a row deleted and inserted again by `restore_account()` while it waits; a Node moved to a third project between the first read and the lock, whose
parent there is locked and touched; a create in the new Grid that waits already when a promotion rolls its block back; the three calls of Phase 56 mi-1 in every order, a step's edit
beside a move and `set_favorite()`, a promotion beside a move and a create in the new Grid, each proven once on the old functions, where it ends in `40P01` or writes without a
lock; every caller of `internal.lock_bit_and_node()` named in the ledger with the test that covers it (Chunk create, update and delete; a Bit's trash, archive and permanent
delete; the Inbox commands); the time of a Chunk edit and of a move before and after on the limit-sized account; the old calls through REST; the `expert` review.

**Commit message:** `fix(db): a call that settles its locks again lets the first ones go`.
