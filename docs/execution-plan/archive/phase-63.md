# Phase 63 — The parent's deadline in the same save

## Completion-time scope

Closed 2026-12-24. Tasks 298–299 are user-accepted (2026-12-24). DB lane, on
branch `phase-63/extend-parent-deadline`, beside the app lane's Phase 64.

298: `create_bit()`, `create_node()` and `update_node()` take `p_extend_parent` as
their last argument. With `true` the direct parent gets the item's deadline and
all-day flag in the same transaction, one version, and its row in `changes`. Left
out, every call answers as before; for `update_node()` that means the parent's
deadline is not looked at, and `false` refuses. An edit of a Node with the argument
and a deadline key locks the Node and its parent by id, and lets those locks go
before it tries again.

299: the store passes it on: `extendParent` on a create, `parentDeadline`
(`refuse` or `extend`) on a project's edit; a task's edit takes `report: false`,
and an edit's offline toast follows the caller's language. No hook or screen passes
the new options until Phase 65.

One migration reaches production at the close (ledger, Close); no Edge Function.
mi-1 is in `Issues_Deferred.md`.

## Task contracts at close

DB lane, branch `phase-63/extend-parent-deadline`, beside Phase 64. A create, and
the edit of a project, can move the parent's deadline in the same call. No screen
changes and no production caller until Phase 65.

**Task order:** 298 → 299.

### Shared rules for every Phase 63 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge`
  included, on every task, under the hold file (`EXECUTION_PLAN.md`, bundle 4,
  "Lanes and phase waits").
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account,
  concurrency and change-set tests, refusal tests that send the refused request, and
  an `expert` review before acceptance.
- **Expand:** the code on `main`, open tabs and a rollback call these functions
  without the new argument; every such call gives today's answer.
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps of the
  Phase 58 close): after the user's approval, between 00:00 and 16:30 UTC, early in
  that window: (1) confirm that the previous 17:00 UTC run succeeded for every backup
  target and record the kept date; (2) run `internal.dispatch_backups()` once and
  confirm every target; (3) the migration (`db push --skip-vault`), then the Security
  Advisor read (the three functions keep their class; no new result expected); (4)
  the merge. No Edge Function and no secret changes. After the merge, a short check
  signed in: a create by quick add, a project's title edited, a card moved, no console
  error. The ledger records each step's time, counts and result.

### Task 298: [x] The database functions extend the parent

**Files and actions:**
- A new migration: `create_bit()`, `create_node()` and `update_node()` by SCHEMA
  Hook 2, "From Phase 63". Each body is taken from `pg_get_functiondef()` after a
  reset (the latest text is in `20261037000000_delete_my_account.sql`), changed, and
  created with the new last argument after the old signature is dropped in the same
  migration, so that a call by name with the old arguments finds one function; owner,
  revokes and grants written again for the new signatures.
  - `create_bit()`, `create_node()`: `p_extend_parent boolean default false`.
  - `update_node()`: `p_extend_parent boolean default null`, `null` being today's
    behaviour. Given, and with the deadline or the parent changed, it locks the
    parent Node with the Node, in one statement ordered by id, reads both again under
    the lock, and settles the set again when the Node moved meanwhile, as
    `update_bit()` does (three tries, then `40001`), but lets its first locks go before
    the next try, so that it never takes the new parent while it holds the Node. A refusal returns the parent's
    present row, for a field edit too.
- `supabase/tests/node-bit-writes.db.test.ts`, `update-node.db.test.ts`,
  `change-set.db.test.ts`, `coverage.db.test.ts` and `helpers/`: the cases of
  PLANNING_STANDARD §5.2, Phase 63.
- `src/lib/db/database.types.ts` (generated).

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA Hook 2, Hook 1, Hook 8, Locks, Database Functions; real-use
DECISION "Visual stage bundle 4".

**Observable acceptance:** in a project due on the 15th, `create_bit()` for the 18th
is refused without the argument and, with it, makes the task and moves the project to
the 18th in one answer that holds both rows; the same for a project inside it, and
for `update_node()`; a project's edit without the argument saves as today; a project
moved past its own parent by the extension is not refused.

**Verification:** the full gate; tests, for each of the three functions, of the
argument left out, `false` and `true`, each with a deadline that fits, one that does
not and none; of a parent with no deadline, of Home as the parent, of a trashed, an
archived and a built-in parent and one of another account; of all-day against timed on
the same day, both ways; of a move together with the extension, where the new parent
is the one extended; of the parent's `version` raised once, its `mtime`, and both rows
in `changes` (the change-set test, proven once by leaving a row out); of a full Grid,
a taken cell and the account limit with the argument given, where nothing is written;
of two extensions of one parent at once, and an extension against the parent's own
edit, its move and its trash and against the item's own move, in both orders, with no
deadlock; of the parent's row in every refusal for the deadline; of the locks taken in
id order; that every call the deployed client makes, through the REST endpoint with
its old arguments, answers as before, and that each name has one signature; and that
`anon` and `service_role` cannot execute them. An `expert` review of the SQL.

**Commit message:** `feat(db): a create and a project's edit can extend the parent's deadline`.

### Task 299: [x] The store's side of it

**Files and actions:**
- `src/lib/db/datastore.ts`: `createNode` and `createBit` take `extendParent`;
  `updateNode` takes what to do about the parent's deadline (left out: not looked at;
  refuse; extend). `updateBit` takes `ReportOption` too, which it lacks, and both
  updates pass its `language` on to the offline toast: a window that tells a refusal
  itself gets no toast beside it.
- `src/lib/db/supabase-calls.ts`, `supabase-store.ts` and tests: the argument sent
  only when it is given; `deadline_exceeds_parent` as `DeadlineConflictError`, as for
  a Bit's update; the parent's new row taken from `changes` (as `updateBit` does, the
  parent is not predicted before the answer); a failure told once, or not at all where
  the caller asked for that; an unknown outcome settled for the item and the parent
  together from the refetch, never resent.
- `src/hooks/use-create-item.ts` is not changed: Phase 65 passes the option.

**Dependencies:** Task 298.

**Authority:** SCHEMA Hook 2; SPEC Write feel; CLAUDE.md Rules 2 and 6.

**Observable acceptance:** a unit test creates a task past its parent's deadline with
the option and finds both in the snapshot after one call; without it the same create
is refused with the error that the windows will ask about; today's callers send exactly
what they sent before.

**Verification:** the full gate; unit tests of the request sent for each option and
for none, of the rolled-back item with the parent untouched, of an unknown outcome
kept, not kept and unsettled, of a refetch that arrives while the write waits, of a refused
and an offline update of each kind with `report: false` (nothing told but the one offline
toast, in the given language), and of the store on local Supabase (`supabase-store.db.test.ts`) for one create, one edit and
one refusal; the app on this branch opened once in the agent's isolated browser: a
create, a project's edit and a move as before, no console error. An `expert` review.

**Commit message:** `feat(db): the store can extend the parent's deadline on a create and a project's edit`.
