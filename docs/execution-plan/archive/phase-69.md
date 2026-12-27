# Phase 69 — What Trash and the Archive keep

## Completion-time scope

Closed 2026-12-27. Tasks 319–320 are user-accepted (2026-12-27). DB lane, on branch
`phase-69/trash-archive`, beside the app lane's Phase 68.

319: a project archived on its own stays in the Archive when the project above it goes to
Trash or is deleted for good, by hand, by Empty Trash or by the 30-day cleanup; it then has
no parent and is on level 0. Trash and Archive take a project out of the Favorites. An
archive of what is in Trash is refused. One repair puts back what had gone along to Trash
before.

320: a restore from Trash brings the projects above the item back alone, and what goes back
to the Archive takes no cell. From the Archive a project takes its own cell, else the first
free one of the left half, then of the right half; one archived on its own goes to Home,
alone, when the project above is in Trash or in the Archive. The Undo of a project's move to
Trash is one call of its own, `undo_trash_node()`, which brings back everything of that move
or nothing, also when something inside was undone first (user, 2026-12-27); its toast has two
new sentences. The Archive list follows the account's data.

Four migrations reach production at the close (ledger, Close); no Edge Function and no secret.
mi-1, mi-2, mi-3, mi-5 and mi-6 have their rows in `Issues_Deferred.md`; mi-4 is closed.

## Task contracts at close

DB lane, branch `phase-69/trash-archive`, after Phase 67, beside Phase 68. A project archived on its own
stays in the Archive when the project above it is trashed or deleted for good, and comes back
to Home alone; a restore from Trash leaves the siblings there; a restore from the Archive has its
cell rule; Trash and Archive clear the Favorites; what had gone along to Trash is put back once. No
screen changes.

In the examples 집안일 is a project on Home, 이사 a project inside it that was archived on its own,
and 이사 업체 비교 a task inside 이사.

**Task order:** 319 → 320: the restores of 320 meet the states that 319 makes. Two tasks, no user visual
judgment.

### Shared rules for every Phase 69 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task,
  under the hold file.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and
  change-set tests, refusal tests that send the refused request, and an `expert` review before
  acceptance. Each changed body is taken from `pg_get_functiondef()` after a reset; most public ones
  were last written in `20261037000000_delete_my_account.sql`, the helpers in
  `20261029000000_trash_writes.sql` and `20261031000000_hard_delete_writes.sql`.
- **Expand:** no public function gets another name, argument or result shape. An `internal` one whose
  arguments change is dropped in its old form in the same migration, so that no caller goes on with the old rule
  without a word; `coverage.db.test.ts` checks for one signature in `internal` too, but for `limit_reached`, which is two on purpose. The code on `main`, open tabs
  and a rollback go on calling as they do.
- **Trees, not single rows:** the states are made by the real functions, on three levels. A state
  that no function can make is written by hand and named so in the test.
- **The rule twice:** what stays and what goes (Hooks 4 and 6), and how far up a restore walks
  (Hooks 5 and 11), are written once more apart from the SQL, in the tests, and compared with it on
  made-up trees that also hold the empty values (LEARNINGS, Phase 66). The trees hold archives and trashes less than 5 seconds
  apart as well as far ones. After every step on such a tree, judged by the stored rows without the built-in
  Nodes and the ideas: no item is live under one in Trash or in the Archive; every item that was not deleted is
  live, in the Archive or in Trash; and every item in Trash can be restored unless its Grid is full.
- **Times:** two archives count as one within 5 seconds, so a test sets the times itself, and a browser check
  waits longer than that between them.
- **Races:** §5.2 asks for each pair of functions that meet on one tree, in both orders. Each task
  writes in the ledger which test holds each pair, a new one or one that the suites have already.
- **Deployed calls:** each changed public function is called once through the REST endpoint with the
  arguments that `src/lib/db/supabase-calls.ts` on `main` sends.
- **Both tasks land together:** neither task's migration reaches production without the other's, since
  Task 319 makes states that today's restore handles wrongly. The phase closes only with both.
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps of the Phase 66 close):
  after the user's approval, between 00:00 and 16:30 UTC, early in that window: (1) confirm that the
  previous 17:00 UTC run succeeded for every backup target and record the kept date; (2) run
  `internal.dispatch_backups()` once and confirm every target; (3) **count, read only, what the repair
  of Task 319 will put back** (projects, and the projects and tasks below them, with
  `supabase/tests/fixtures/archive-repair-count.sql`; its last number, `not_archived`, must be 0) and, beside
  it, the tasks archived on their own that are in Trash and that the repair leaves there
  (`archive-tasks-in-trash-count.sql`, the same folder), so that the user can restore them before their 30
  days are over; show the user the numbers, without titles or account ids; the migrations go on only after the user's answer;
  (4) the migrations in one push (`db push --skip-vault`), the repair's count (`archive-repair-count.sql`) again, now 0, then the
  Security Advisor read (the functions keep their class; one new result expected, `undo_trash_node()` in the accepted class `authenticated_security_definer_function_executable`); (5) the merge. A push
  that stops after some of the files, or a repair's count that is not 0 after it, stops the close: no merge, and the
  user is told; until the push is finished a restore of 이사 under 집안일 in Trash is refused, and nothing is lost. No
  Edge Function and no secret changes. When the count is 0 the repair changes no row. After the
  merge, a short check signed in, with test items made for it: a project archived inside another, the
  outer one sent to Trash, the inner one still in the Archive and restored to Home, the outer one
  restored; the test items sent to Trash; no console error. The ledger records each step's time, counts
  and result.

### Task 319: [x] What goes to Trash, and what stays in the Archive

**Files and actions:**
- A new migration, all of it in one file, since the first part without the second would let the
  cleanup delete what the Archive still shows:
  - `soft_delete_node()` by SCHEMA Hook 4, "What stays in the Archive": the walk stops at a Node
    archived on its own and goes on through one already in Trash. "Archived on its own" (Hook 10)
    stands once, in an `internal` function that Task 320 uses too.
  - The permanent deletes by Hook 6: `internal.purge()` and the closure it deletes, for
    `hard_delete_node()`, `empty_trash()` and `cleanup_expired_trash()`. What stays loses its parent before
    the parent is deleted: `parent_id` null, level 0 and the levels below it, cell (0, 0), one
    `version + 1`, its row in `changes`. The locked set stays the whole subtree. The cleanup does the same
    with a project that is in Trash and has not had its own 30 days, and leaves it there. `purge()` does not
    know the cleanup's date today: every caller is looked at when it gets it, `hard_delete_bit()` too.
  - `soft_delete_node()` and `archive_node()` set `favorite_order` to null on every Node they send, in
    the same update of the row (Favorites).
  - `archive_node()` and `archive_bit()` refuse an item in Trash with `invalid_target`, before they look
    at its `archived_at` (Hook 10).
  - `internal.lock_tree()` and `internal.lock_purge()` take the ids that their lock statements return
    and roll their first locks back before another try, three tries, then `40001` (Locks; their part
    of Phase 63 mi-1). `internal.lock_bit_and_node()` stays, and the row stays open for it.
- A second migration, after the first: the repair of Hook 4, "What had gone along before". One
  statement block that changes nothing when it runs again, so that the suite can read the file and
  run it on rows of its own. The count of the close is the same condition as a read.
- `supabase/tests/trash-writes.db.test.ts`, `archive-writes.db.test.ts`,
  `hard-delete-writes.db.test.ts`, `favorites.db.test.ts` (its "Trash, restore, Archive, unarchive and
  update_node keep a Node's place" turns round for Trash and Archive), `change-set.db.test.ts`,
  `coverage.db.test.ts`, `restore-account.db.test.ts` (the round trip) and `helpers/`; a new suite for
  the made-up trees and the repair.
- `src/lib/db/schema.ts` (the two comments "only set_favorite() writes it") and the test's name in
  `row-mapping.test.ts`: words only.

**Dependencies:** this phase's lifecycle gate (Phase 67 closed and merged).

**Authority:** SCHEMA Hooks 1, 4, 6, 7, 10 and 12, Favorites, Locks, Result envelope; CLAUDE.md Rules 2,
7, 9 and 10; real-use DECISION "Trash and Archive, a DB phase of its own".

**Visual reference:** none.

**Observable acceptance:** 이사 is archived, then 집안일 goes to Trash: 이사 and its task are still in the
Archive and the Trash screen does not list them. 집안일 is deleted for good, by hand, by Empty Trash and
by the cleanup after 30 days: 이사 is still in the Archive with everything in it. A project that was a
Favorite, and one inside it, are none after Trash or Archive, nor after Undo. On an account in which
이사 had gone along before, it is in the Archive again after the migration, and a second run changes
nothing. An old tab that archives what is in Trash shows its failure toast.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 69, that are this
task's, written out here:
- **Sending:** a project archived on its own inside a live one that is trashed, inside an archived one that
  is trashed, below a project already in Trash, on each level, and one inside another: each stays
  whole, its row and those below it unchanged and not in `changes`; a project and a task archived
  together with the trashed one, and a task archived on its own, go along; 5,000 and 5,001 ms between
  the two archives, both ways round; a trash of the project that stays, afterwards, by itself; `archive_node()` and
  `archive_bit()` of an item in Trash, archived before and not, refused with its row and nothing
  written; the counts of the toast of a move to Trash as before.
- **Favorites:** cleared on the item and on projects inside it, one `version + 1` for the whole row
  change; kept on a project that is not sent; not back after `restore_node()` and
  `unarchive_node()`; the gap closed by the next `set_favorite()`.
- **Deleting:** `hard_delete_node()`, `empty_trash()` and `cleanup_expired_trash()`, each with a project
  that stays on level 1 and on level 2 with levels below it, and two that stay side by side: no
  parent, level 0, the levels below right, cell (0, 0), one `version + 1`, in `changes`, not
  in the counts of `result`; no `mtime`, but one when an item directly inside it is deleted in the same call; its
  own trashed items, deleted by their own date and by Empty Trash and not by the
  permanent delete of the outer project; a project that is archived and in Trash too, sent there before, with
  and after the outer one: deleted with it by `hard_delete_node()` and `empty_trash()`, and by the cleanup only
  when its own 30 days are over (29 and 31 days), then restored to the Archive; a Scratch with rows and candidates as before.
- **The repair:** the old state made by the old functions, then only the new migrations applied
  (`supabase migration up`, no reset; LEARNINGS, Phase 62), once by the agent and recorded; in the
  suite, the file run on rows written by hand, twice: 이사 with its tasks, one archived on its own
  inside it, a second project below a live one that went along, an outer project archived as well; left alone:
  one trashed from the Archive by itself, one archived after the trash, one whose own trash came
  earlier, a task archived on its own, what was archived together with the outer project; two
  accounts at once; every written row `version + 1`, no `mtime`.
- **All:** the change-set test, proven once by leaving out the row of a project that stays; another
  account's rows; in both orders, on one tree, with no deadlock beyond those that SCHEMA Locks
  names: a trash of 집안일 against an archive of 이사 (the archive first: it stays; the trash first: the archive is
  refused), against a create inside, against `set_favorite()` and against `restore_account()`; an archive against
  `set_favorite()` and against `restore_account()`; Empty Trash, the cleanup and `hard_delete_node()`
  against an unarchive and a trash of 이사, against `set_favorite()` and against `restore_account()`; the calls of
  the deployed code; `restore_account()` of an exported account with 이사 in the
  Archive under 집안일 in Trash, equal to its file; that every function keeps one signature, its owner and
  its grants.
- The app on this branch in the agent's isolated browser: the first two sentences of the acceptance
  on today's Trash and Archive screens, Undo of a move to Trash, a second tab that archives what the
  first has trashed, no console error. An `expert` review of the SQL and of the repair.

**Before acceptance:** the session recommends `/advise`, since this task moves users' existing rows and
changes what is deleted for good.

**Commit message:** `feat(db): a project archived on its own stays in the Archive when the one above it is deleted`.

### Task 320: [x] What a restore brings back, and where it lands

**Files and actions:**
- A new migration, after Task 319's:
  - `internal.restore_tree()`, `internal.top_in_state()` and `internal.lock_restore()` by SCHEMA Hooks
    5 and 11. **From Trash:** each Node above comes back alone; the walk up starts at the item itself,
    stops at the first Node that is not in Trash, and does not go above one archived on its own; what is still
    archived afterwards keeps its cell and takes none. **From the Archive:** the walk goes up to and
    including the first Node archived on its own, never into one in Trash; when the parent of that Node is in the
    Archive or in Trash, it goes to Home on level 0 with the levels below it; one `version + 1` for each row.
  - The cell of a Node that comes from the Archive (Internal functions, Cell picking): its own, else the
    first free one of the left half in reading order, then of the right half; on Home from another Grid, never
    its own. One `internal` function beside `internal.pick_free_cell()`, which keeps its other callers.
    `src/lib/utils/create-placement.ts` is the same rule for a new Node and its tests the answer key.
  - `unarchive_node()` and `unarchive_bit()` refuse an item in Trash with `invalid_target`.
  - An unarchive leaves an item that is not in Trash itself archived when a Node between it and the restored
    one is in Trash, and changes nothing below a Node that stays archived (Hook 11).
  - `internal.lock_restore()`, `restore_bit()` and `unarchive_bit()` roll their first locks back before
    another try, as Task 319's helpers do (Locks).
- The Undo of a project's move to Trash (SCHEMA Hook 5, "The Undo of a move"; user, 2026-12-27), in a
  migration of its own: `undo_trash_node()`, one call that brings back what is left of that move, or
  nothing. `internal.restore_tree()` gets one argument more. `src/hooks/use-move-to-trash.ts`,
  `src/lib/utils/trash-move.ts`, the store and its verdict after a lost answer; the suite
  `undo-trash.db.test.ts`.
- `src/hooks/use-archive.ts` and its test: after a refusal the list is read again, so that the row that
  another tab has trashed leaves; until now only a success reads it. The toast stays.
- `supabase/tests/trash-writes.db.test.ts` ("restores the same-window members of a trashed ancestor,
  siblings included" turns round), `archive-writes.db.test.ts` ("moves to the nearest free cell …" and
  "returns parent_inactive when the Node would come back under a trashed parent" change; the Bit's
  cases stay), `demo-seed.db.test.ts` (집 구하기 with its cell taken; both cell tests pass under the old rule
  too, so they take a cell where the rules differ, such as (12, 5) with (0, 0) free, and name the cell expected), `change-set.db.test.ts`,
  `coverage.db.test.ts`, `supabase-store.db.test.ts` and the suite of made-up trees of Task 319.

**Dependencies:** Task 319.

**Authority:** SCHEMA Hooks 1, 5, 8, 10, 11 and 12, Internal functions (Cell picking), Locks, Result
envelope; CLAUDE.md Rules 2, 6, 7, 9 and 10; real-use DECISION "Trash and Archive, a DB phase of its own"
and T-3; mockup DECISION "Archive, R18".

**Visual reference:** none.

**Observable acceptance:** with 집안일 in Trash or in the Archive, or deleted for good, a restore of 이사
puts 이사 alone on Home, in the first empty cell of the left half, and 집안일 stays where it is; restored later,
집안일 comes back without 이사. 이사 업체 비교 restored from Trash while 이사 is in the Archive is inside 이사 there,
and comes to the Grid with it. With both in Trash, 이사 goes back to the Archive alone. An item inside a
trashed project comes back with that project, and what else was in it is still in Trash. Undo of a move to
Trash brings everything back, as before, also when something inside was undone first.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 69, that are this
task's, written out here:
- **From Trash:** an item on each level, a project and a task, with every project above it in Trash: those come
  back alone, the siblings keep their `deleted_at` and can be restored by themselves; a project with what is
  inside it by the 5-second window as before; one trashed earlier on its own, with its parent; a task, and
  a project, inside an archived project, the project above that one live, in Trash and in the Archive:
  restored into it, nothing above it written but the parent's `mtime`; 이사 and 집안일 both in Trash; a project
  archived together with the outer one, both in Trash: the outer one comes back to the Archive with
  it; a task archived on its own, whose project is in Trash too: the project comes back live, the task to the
  Archive; an item that goes to the Archive on a full Grid, applied, its cell unchanged; one that comes back live on a
  full Grid, `grid_full` and nothing written; Undo right after a move to Trash, with 이사 inside.
- **From the Archive, the cell:** a free own cell; a taken one with the left half free, with the left half
  full and with no cell; a reserved cell; a task's cell, the nearest free one as before; the projects inside, in their
  own Grids; the rule compared with `create-placement.ts` on made-up Grids.
- **To Home:** 이사 on level 1 and on level 2 with levels below it, the outer project in Trash, in the
  Archive, in both, and deleted for good; its own cell free on Home and still not taken but by the rule;
  a full Home, `grid_full` and nothing written; levels right, one `version + 1` for each row, all in
  `changes`; the outer project restored after it; a project archived together with the outer one, which still
  brings it out; a task inside 이사, archived with it and on its own, which brings 이사 to Home and not 집안일; a task
  archived on its own directly in 집안일, which brings 집안일 out as before; what is in Trash inside 이사 loses its
  `archived_at` and stays in Trash; a deadline kept.
- **Refusals:** `unarchive_node()` and `unarchive_bit()` of an item in Trash, archived or not, with its
  row; a task archived on its own under a project in Trash, archived or not (written by hand), `parent_inactive`.
- **Three within 5 seconds:** in a project 살림, 이사 is archived, 집안일 above it trashed and 살림 archived; an
  unarchive of 살림 leaves 이사 in the Archive and 집안일 in Trash, and nothing is live under 집안일; a task of
  이사 trashed before all this can still be restored into it.
- **Trashed, then the project above archived and restored:** 집안일 with its task is trashed, 살림 archived and
  restored; a restore of 집안일 then brings the task back live inside it.
- **All:** the change-set test, proven once by leaving out a row whose level alone changed; another
  account's rows; in both orders, on one tree, with no deadlock beyond those that SCHEMA Locks names:
  an unarchive of 이사 against a trash, a restore, a permanent delete and the cleanup of 집안일, against another unarchive that
  takes the same cell of Home, against a create there, against `set_favorite()` and against
  `restore_account()`; the calls of the deployed code; a restore of 이사 from Trash against the cleanup that takes
  it out from under 집안일; a restore from Trash against an archive of its project and against
  `restore_account()`; that every function keeps one signature, its owner and its grants.
- The store on local Supabase (`supabase-store.db.test.ts`): one restore to Home and one refusal, read
  back through the snapshot. The app on this branch in the agent's isolated browser: every sentence of
  the acceptance that today's screens can reach (Archive: Restore on a row; Trash: Restore on a top
  item; Undo), the old tab that restores what is in Trash, its toast and the row that leaves, no console error. An `expert`
  review of the SQL.

**Commit message:** `feat(db): a restore brings back only what it needs, and an archived project comes home alone`.
