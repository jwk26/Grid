# Phase 66 — Deadlines inside pulled in the same save, the demo seed

## Completion-time scope

Closed 2026-12-26. Tasks 307–308 are user-accepted (2026-12-26). DB lane, on
branch `phase-66/pull-deadlines`, beside the app lane's Phase 67.

307: `update_node()` and `update_bit()` take `p_pull` as their last argument: what is
inside the item and later than its new deadline gets its own new date in the same
transaction. What another tab moved, finished or deleted meanwhile is left as it is.
Left out, every call answers as before. The store passes it on (`pull` of `updateNode`
and `updateBit`); a write may stand in several send chains. After a lost answer the call
counts as written when the item's row holds what was sent and nothing named is left that
should have moved. No screen passes the option until Phase 68.

308: a new guest's demo holds the archived project 집 구하기 in place of two tasks archived
on their own, 44 of its projects have an icon with a drawing, and a guest's limits are 110
Nodes and 320 Bits. A task turned into a project gets the default icon `Cells`.

Two migrations reach production at the close (ledger, Close); no Edge Function. mi-3 and
mi-4 are in `Issues_Deferred.md`.

## Task contracts at close

DB lane, branch `phase-66/pull-deadlines`, beside Phase 67. A deadline moved earlier can
take along what is later inside, in one call; the demo seed holds one archived project in
place of two tasks archived on their own; a promoted task gets the default project icon. No
screen changes, and the new option has no production caller until Phase 68.

**Task order:** 307 and 308 share no function, migration or source file and wait only for
the phase, so they run in either order, one at a time (one local database). Two tasks, no
user visual judgment.

### Shared rules for every Phase 66 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on
  every task, under the hold file (`EXECUTION_PLAN.md`, bundle 5,
  "Lanes and phase waits").
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and
  change-set tests, refusal tests that send the refused request, and an `expert` review
  before acceptance.
- **Expand:** the code on `main`, open tabs and a rollback call these functions without the
  new argument; every such call gives today's answer.
- **Migrations:** each task writes its own, so that either can be accepted first; they apply
  in the order of their numbers whichever came first.
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps of the Phase 63
  close): after the user's approval, between 00:00 and 16:30 UTC, early in that window: (1)
  confirm that the previous 17:00 UTC run succeeded for every backup target and record the
  kept date; (2) run `internal.dispatch_backups()` once and confirm every target; (3) the
  migrations (`db push --skip-vault`), then the Security Advisor read (the functions keep
  their class; no new result expected); (4) the merge. No Edge Function and no secret
  changes. After the merge, a short check: signed in with the test items of the earlier
  closes, a task's date and a project's title edited and a card moved; as a new guest, 집
  구하기 in the Archive; no console error. The ledger records each step's time, counts and
  result.

### Task 307: [x] The deadlines inside, pulled in one call

**Files and actions:**
- A new migration: `update_node()` and `update_bit()` by SCHEMA Hook 2, scenario 2, "One
  write". Each body is taken from `pg_get_functiondef()` after a reset (`update_node()` was
  last written in `20261050000000_extend_parent.sql`), changed, and created with `p_pull jsonb
  default null` as its last argument after the old signature is dropped in the same
  migration, so that a call by name with the old arguments finds one function; owner, revokes
  and grants written again.
  - The checks and writes for what is pulled stand once, in an `internal` function that no
    client role can execute, for both callers.
  - With `p_pull` the lock set is what SCHEMA says, Nodes, then Bits, then Chunks, each in one
    statement by id; the ids that the statements return are what counts as locked, and a set
    that changed lets its locks go before the next try (three tries, then `40001`).
  - `update_bit()` takes the ids that its own lock statement returns, with and without
    `p_pull` (its part of Phase 63 mi-1).
- `supabase/tests/node-bit-writes.db.test.ts`, `update-node.db.test.ts`,
  `chunk-writes.db.test.ts`, `change-set.db.test.ts`, `coverage.db.test.ts` and `helpers/`;
  `src/lib/db/database.types.ts` (generated).
- `src/lib/db/datastore.ts`, `schema.ts` (the client's check of the list, CLAUDE.md Rule 5),
  `row-mapping.ts`, `supabase-calls.ts`, `supabase-store.ts`, `snapshot-store.ts` and
  tests: `updateNode` and `updateBit` take what is pulled, by id with its new date and all-day
  flag. The argument is sent only when the list is not empty. Everything shows at once and is
  rolled back together.
  - **Order of writes:** the store queues writes by one record (`nodes:<id>`); a write that
    pulls waits for the earlier writes to every record it names, and later writes to those wait
    for it.
  - **An unknown outcome** is not judged by every shown row, as `effectsKept` does, since the
    server may have left an entry as it was: the item's own row matches, and no named entry is
    left that is live, unfinished, inside the item and later than its new deadline (SCHEMA Hook 2;
    user, 2026-12-26).
  - `updateChunk` takes `ReportOption` too, which it lacks, as `updateBit` got in Task 299: a
    window that tells a refusal itself gets no toast beside it.
  - The `GRID_FULL` branch of `ensureSystemNodes` goes (Phase 62 mi-1).

**Dependencies:** this phase's lifecycle gate. Not on Task 308.

**Authority:** SCHEMA Hook 2 (scenarios 1 and 2), Hooks 1, 3 and 12, Locks, Database
Functions; SPEC Write feel; CLAUDE.md Rules 2, 6, 9 and 10; real-use DECISION "Visual stage
bundle 5".

**Visual reference:** none.

**Observable acceptance:** in a project due on the 27th that holds a task due on the 22nd at
15:00 with a step on the 20th, and a sub-project due on the 23rd with a task on the 21st, one
`update_node()` for the 16th that names all five moves them, the task to 15:00 on the 16th,
and returns every changed row; without the argument the same call moves the project alone, as
today; a task finished in another tab meanwhile is left as it is and the rest is written; a
value later than the new deadline is refused and nothing is written.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 66,
written out here: for each of the two functions, `p_pull` left out, null and empty; an entry of
each kind at each depth, from a Node on Home down to a Chunk; an entry that is finished,
trashed, archived, moved out, early enough, deleted, inside another Node or another account's,
each left as it is; an entry below a trashed or archived Node, and one that would be later than the
record right above it as another tab left it, left as they are too; the deadline that another
tab already set, with the entries written all the same; a value later than the new
deadline, a repeated or malformed entry, `nodes` or `bits`
sent to `update_bit()`, a call that leaves the item without a deadline, each refused with
nothing written; all-day against timed on the same day, both ways; together with an extension of the
parent, a new title and a move; every written row's version raised once and in `changes`, the
`mtime` of the parents, a pulled Chunk leaving its Bit's status and version (the change-set
test, proven once by leaving a row out); two pulls at once, a pull against a move, a trash, an
archive, a Chunk edit and `restore_account()`, in both orders, with no deadlock beyond those
that SCHEMA Locks names; the locks taken in the order that SCHEMA Locks says; that every call
the deployed client makes, through the REST endpoint with its old arguments, answers as before,
and that each name has one signature; that `anon` and `service_role` cannot execute them and no
client role the internal one. Unit tests of the request sent with and without a list; of all
rows shown and rolled back together; of a write to a pulled record sent before and after; of an
unknown outcome kept, not kept and unsettled, one entry left out by the server among them, and one with the item's deadline unchanged; of a
refetch that arrives while the write waits; of a malformed list stopped before it is sent; of
`updateChunk` refused and offline with `report: false`; and the store on local Supabase
(`supabase-store.db.test.ts`) for one pull of a project, one of a task and one refusal. The app
on this branch opened once in the agent's isolated browser: a task's date, a project's edit, a
step dropped on the Calendar and a card moved as before, no console error. An `expert` review of
the SQL and of the store.

**Commit message:** `feat(db): a project's or a task's earlier deadline can take along what is later inside`.

### Task 308: [x] The demo seed's archived project, and a promoted task's icon

**Files and actions:**
- A new migration:
  - `internal.demo_seed()` without 예전 로고 시안 and 지난 분기 회고 노트, and with 집 구하기 as
    SCHEMA Account preparation says. Its content is the board's (`grid-final-board@d32fc5f`,
    `archive/default/read`: titles, steps, priorities, the order of its rows and its dates
    relative to the day it was archived; everything finished), its icons names of the 37 and
    its colours of the eight. Every other project whose icon has no project drawing, and so
    shows as Folder wherever the project drawings are used (the launcher and the windows, the
    cards from Phase 67; 44 of them), gets one that has: the board's where it draws that project,
    else one by meaning; 디자인 and 행정 by the user's choice (user, 2026-12-26).
  - `internal.copy_demo_seed()`, which places every Node on a free cell today: an archived
    Node, and what is inside one, keeps the cell the seed gives it and takes none.
  - `public.promote_bit_to_node()`: the new Node's icon is `Cells`; the Bits made from its
    Chunks keep the task's icon.
  - `internal.account_limit()`: a guest gets 110 Nodes and 320 Bits (100 and 300 today; user,
    2026-12-26), since the archived project takes 5 Nodes and 13 Bits. Nothing else in it changes.
- `supabase/tests/demo-seed.db.test.ts` (its counts and the rule about archived rows),
  `promote-bit.db.test.ts`, and any suite that counts the seed's rows or tests a limit's number,
  `node-bit-writes.db.test.ts` among them, which is Task 307's file too: the second task to run
  starts from the other's commit. The seed test's own bounds (90 Nodes, 270 Bits) become 92 and
  278, which keeps the room that was decided.
- `scripts/dev-fixtures/board-data.js`, its header and test, where they name the two tasks; the
  archived paths stay under `inactive`.

**Dependencies:** this phase's lifecycle gate. Not on Task 307.

**Authority:** SCHEMA Account preparation, Account limits, Hook 9, Hook 10, Hook 1; mockup DECISION "One cover,
as real data"; real-use DECISION "Visual stage bundle 5"; CLAUDE.md Rule 10.

**Visual reference:** none; the content of `grid-final-board@d32fc5f`,
`#/archive/default/read`.

**Observable acceptance:** a new guest's Archive holds 집 구하기 and what is inside it and
nothing else; restoring it brings the whole project to Home on a free cell, finished as it was;
no Grid of the demo changed but for the icons of 44 projects; a guest made before keeps its two archived tasks; a task turned
into a project shows the default icon and its steps as tasks inside, as before.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 66: a new
guest's counts of each table; no Bit archived on its own; 집 구하기 with its 5 Nodes, 13 Bits and
10 Chunks, every row under one `archived_at` and complete, levels and parents right; no cell
taken by it, and none of its cells doubled when it is restored on a full and on an empty Home;
its restore, its trash and its permanent delete; Hook 1 over the copied rows; a new guest's 18 more Nodes and 42 more Bits, the one after them
refused, and a real account's limits unchanged;
a second `ensure_account()` that adds nothing; a guest seeded before left alone; the seed's own
functions executable by no client role; a promoted Bit's Node with `Cells`, with and without
Chunks. The agent's isolated-browser check as a new guest: Home and three Grids as before, the
Archive's rows, the restore, the launcher's search, which does not find what is archived; a
promotion from a card and from the task window. An `expert` review of the SQL.

**Commit message:** `feat(db): the demo archives a project, not two tasks, and a promoted task gets the default icon`.
