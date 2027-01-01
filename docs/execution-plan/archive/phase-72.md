# Phase 72 — Undoing a restore, and nothing archived on its own

## Completion-time scope

Closed 2027-01-01. Tasks 335–340 are user-accepted (2027-01-01). DB lane, on branch
`phase-72/undo-restore`, beside the app lane's Phase 70, then 75.

335: `undo_restore()` puts an item that a restore brought back to where it was, in Trash or in the Archive, with the
former times and the projects above that came with it. The three restores answer the value it takes
(`result.undo`). Beyond the contract as it was planned, the cleanup leaves a project in Trash until a task directly
in it has had its own 30 days (MI-1; user).

336: `undo_archive_node()` brings a project back with every archived one above it, or to Home when the one above is in
Trash. Two keys more than planned: `result.went_home`, and `rejection.home` on a full Home (user).

337: tasks and ideas archived on their own are deleted, or corrected in Trash, once for every account and after
every restore of a backup; `update_bit()` no longer moves a task that is in the Archive (MI-2; user). What stops the
close and asks grew to five cases (SCHEMA Hook 10; user).

338: a verdict after a lost answer for the restores from the Archive, the permanent deletes and Empty Trash, which
also reads the account again after its answer.

339: `dev.seed_board_items()` and its five variants, local only.

340: `place_direct_breakdown()`, `place_staged_candidate()` and `internal.undo_placement()` check which rows they
locked; three tries, then `40001`.

Four migrations reached production at the close (ledger, Close); no Edge Function and no secret. Phase 69 mi-2,
Phase 71 mi-2 and mi-3 are closed; mi-1, mi-2, mi-4, mi-5 and mi-7 have their rows in `Issues_Deferred.md`.

## Task contracts at close

DB lane, branch `phase-72/undo-restore`, after Phase 71 and beside Phase 70. A restore and an archive can be undone, with the dates that were; tasks and ideas
archived on their own go; the store tells what became of a restore or a delete whose answer was lost; the last three functions check what they locked. No screen
changes, but that today's Archive no longer lists such tasks and ideas; the two new functions have no production caller until Phase 73.

In the examples 집안일 is a project on Home, 이사 a project inside it, 이사 업체 비교 a task inside 이사.

**Task order:** 335 → 336 → 337 → 338 → 339 → 340. 336 leans on 335 (both change `internal.restore_tree()`) and 339 on 337; what the Archive waits for comes first. Six tasks, no user
visual judgment. 340 can be left out without touching the others, if the time is short (user, 2026-12-31); its row in `Issues_Deferred.md` then stays.

### Shared rules for every Phase 72 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task, on the first local database, under its hold file.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and change-set tests, refusal tests that send the refused request, and an
  `expert` review before acceptance. Each changed body is taken from `pg_get_functiondef()` after a reset, not from migration text, which later migrations may have redefined.
- **Expand:** the code on `main`, open tabs and a rollback call these functions as today and read the same keys; an added key in `result` changes nothing for them. Each changed
  public function is called once through the REST endpoint with the arguments that `src/lib/db/supabase-calls.ts` on `main` sends. An `internal` function whose arguments
  change is dropped in its old form in the same migration.
- **A new client function** is named in the three places of the suites: `helpers/function-cases.ts`, `coverage.db.test.ts`, `delete-my-account.db.test.ts` (LEARNINGS, Phase 69).
- **Trees, not single rows:** states are made by the real functions on three levels, compared with the rule written once more apart from the SQL. After every step on a made-up tree: no
  item is live under one in the Archive; no item that is not in Trash lies under one in Trash, but for a Node archived on its own and what is below it; every item in Trash under an archived Node has an `archivedAt`; no Bit is archived on its own (Task 337 on); every item in Trash can be restored unless its Grid is full. A test sets the times itself, since two within 5 seconds count
  as one.
- **Migrations:** each task writes its own, so that each can be accepted alone.
- **Time:** the changed calls on the limit-sized account, old and new in turn in one run (LEARNINGS, Phase 71).
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval of the deploy, between 00:00 and 16:30 UTC, early in that window: (1) confirm that the previous
  17:00 UTC run succeeded for every backup target and record the kept date; (2) run `internal.dispatch_backups()` once and confirm every target; (3) read the counts of what Task 337 will delete
  and what it will correct in Trash (`supabase/tests/fixtures/lone-archives-count.sql`) and **write them into the ledger, without titles or account ids and without asking** (user, 2026-12-29), but for what stops the close and asks (SCHEMA Hook 10; user, 2027-01-01): tasks to be deleted that
  were archived since Phase 60 went live (2026-12-23 13:52 UTC), which were moved out of an archived project or came from an old tab, and ideas to be deleted that were archived since 2026-12-30 00:00 in Korea (2026-12-29 15:00 UTC), after
  the approval, and tasks to be deleted with the very `archivedAt` of a project, which were archived with it and moved out since (not one whose project was restored or deleted since), and Bits 1 to 5,000 ms from their project's time (0 closes mi-3); more than 0 of any, or anything to delete while there are two or more
  backup targets, stops the close and asks. The count runs directly before the push; (4) the
  migrations in one push (`db push --skip-vault`), the counts again, now 0 (but for the Bits near their project's time, which stay as they were), then the Security Advisor read: two new results expected, `undo_restore()` and `undo_archive_node()`, in the accepted
  class `authenticated_security_definer_function_executable`; (5) the merge. No Edge Function and no secret changes. A push that stops after some of the files is no broken state, since none leans on a later one; the rest is pushed before
  the merge, and a count that is not 0 stops the close, unless every such row is an idea that was archived after the push (the exception of PLANNING_STANDARD §6). After the merge the counts once more, written into the ledger and told to the user, since a restore that waited during the push still ran its old body, and a short check signed in on the deployed code: a test project archived and restored, sent to Trash and restored, a test task deleted for good, a test idea's row placed and undone, the Archive
  without single tasks, no console error. The ledger records each step's time, counts and result.

### Task 335: [x] The Undo of a restore, with the dates that were

**Files and actions:**
- A new migration, by SCHEMA Hook 5, "The Undo of a restore":
  - `internal.restore_tree()` also returns, for each row that it brings back, how it stood before; `restore_node()`, `restore_bit()` and `unarchive_node()` put it into `result.undo`. A call that writes nothing has no such key.
    `undo_trash_node()` and `unarchive_bit()` answer as before.
  - `undo_restore(p_undo jsonb)`, for both states. What a move to Trash or an archive takes along stands in `internal.trash_ids()` and in the body of `archive_node()`; the rule is called, not written again. For an idea the staged candidates go as in
    `trash_scratch()`, by one shared statement.
  - The cleanup leaves a project in Trash as long as a task directly inside it has not had its own 30 days (SCHEMA Hook 6, "A task's own date counts too"; user, 2027-01-01): one condition, for the roots and for the walk of `internal.purge_closure()`.
- `src/lib/db/supabase-calls.ts`, `datastore.ts`, `supabase-store.ts`, `command-schemas.ts` and tests: `restoreNode()`, `restoreBit()` and `unarchiveNode()` return the undo value, or `null`, with whether the item went to Home; `undoRestore(undo)`, server-confirmed, on the chain of the item, with
  its verdict: the item has its former time again. The value is handed back as it came and never written anywhere.
- `src/lib/dev/state-switch.ts`: `undoRestore` joins the injectable writes; `database.types.ts` (generated).
- `supabase/tests/undo-restore.db.test.ts` (new), `undo-restore-races.db.test.ts` (new), `change-set.db.test.ts` and the three places.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 1, 4, 5, 6, 10, 11 and 12, Locks, Result envelope; CLAUDE.md Rules 2, 6, 7, 9 and 10; PLANNING_STANDARD §6; DECISION "Visual stage bundle 8".

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: 이사 with 2 days left in Trash, restored and undone, has 2 days left again; 이사 업체 비교, restored out of 이사 and 집안일 in Trash, is undone
with both projects, and a later restore of 집안일 brings everything that it would have brought; 이사, archived on 2024-03-10 and restored to Home since 집안일 is in Trash, is undone and has that day and its place under 집안일 again.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's, written out here:
- **Each way back** and its Undo: into its Grid, own cell and another; with one and two trashed projects above; an item inside, a project and a task; a project from the Archive back to its Grid and to Home, the project above in Trash, in the Archive and deleted
  for good; from Trash into the Archive, and into an archived project; an idea with rows. After each the account equals the one before the restore but for `version`, `mtime` and Favorites, and one more restore of the item, and of the project above it, brings the same items as without the two.
- **Meanwhile:** something made, moved in, moved out, trashed, archived, unarchived or deleted for good, in the item, in a project above that came back, and beside it; a second item restored into the same project before the Undo of the first, both Undos in both orders (the first one first: the project stays, empty; the second one first: it goes back with the first); **by name:** 고정비, archived and then trashed, tasks b and c restored out of it one after the other, the Undo of b, after which 고정비 and c are in the Archive;
  집안일 restored from the Archive, its task b sent to Trash, the Undo, after which b is in Trash with an `archivedAt` and can be restored into 집안일; 집안일 with 이사 inside restored from Trash, and once from the Archive, then 이사 archived, the Undo, after which 이사 has its own cover and its new date; the item
  itself moved, trashed again, archived, deleted; the former parent moved, moved to a level that leaves no room, moved into the item, restored, deleted; a Favorite set; an idea with a new candidate.
- **Values:** `undo` null, no object, without `id`, with a time below 0, in the future, null for the named state, an unknown state, an id twice, `state: "archive"` with a Bit as `id` and with a Bit's time an hour from its Node's, another account's id, a system Node, a Chunk's id, 1,000 entries; the same call twice; `invalid_input`, `invalid_target`, `not_found` and `applied` without a write, each with nothing written.
- **30 days:** a former time older than 30 days, then the cleanup. A task sent to Trash between the restore and its Undo, in the item and in a project above: it keeps its 30 days, and so does its project; then both go; what else in it has expired goes before; the project above
  goes by its own date; a delete by hand and Empty Trash take both.
- **All:** every written row's `version` raised once and in `changes`, proven once by leaving a row out; cross-account; against a trash, a restore, an archive, an unarchive, a permanent delete, Empty Trash, the cleanup, a create inside, a move, `set_favorite()`, a Stage of the idea and
  `restore_account()` on one tree, in both orders, with no deadlock beyond those that SCHEMA Locks names; the calls of the deployed code; the time on the limit-sized account.
- **The store:** answered, refused, unknown (kept, not kept, unsettled), offline, an account left before the answer. The `expert` review.

**Commit message:** `feat(db): a restore can be undone with the dates that were`.

### Task 336: [x] The Undo of an archive

**Files and actions:**
- A new migration, by SCHEMA Hook 11, "The Undo of an archive": `undo_archive_node(p_id, p_archived_at)`, on `internal.restore_tree()` and `internal.lock_restore()`: the walk up takes every archived Node to the first live one, each with the members of its own window; a parent in Trash
  leads to Home. `internal.top_in_state()` keeps its rule for the restores. The locks are those of the topmost Node that comes back (SCHEMA Locks).
- `src/lib/db/supabase-calls.ts`, `datastore.ts`, `supabase-store.ts` and tests: `undoArchiveNode(id, archivedAt)`, which also tells whether the project went to Home, with its verdict (the Node is neither in the Archive nor in Trash); `state-switch.ts`: refused with
  `grid_full` or `invalid_target`; `database.types.ts` (generated).
- `supabase/tests/undo-archive.db.test.ts` (new), `restores-races.db.test.ts`, `change-set.db.test.ts` and the three places.

**Dependencies:** Task 335.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 1, 8, 10, 11 and 12, Internal functions (Cell picking), Locks; CLAUDE.md Rules 2, 7, 9 and 10; DECISION "Visual stage bundle 8" (user, 2026-12-31).

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: 이사 is archived, then 집안일; the Undo of 이사 brings 집안일 back with everything in it and 이사 in its own cell there, and the Undo of 집안일 afterwards writes nothing; with 집안일 in Trash the Undo of 이사 puts it on Home and says so.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's: 이사 alone, on each level, with projects, tasks and something in Trash inside; 집안일 archived after it by more and by less than 5 seconds, before it, and the project above 집안일 too; 집안일 in Trash, archived and then in Trash,
deleted for good, moved meanwhile; both Undos in both orders; an own cell free, taken, the left half full, the Grid full, Home full, a full Grid one level up, each `grid_full` with nothing written; live already, archived again later, in Trash; a time that is null, below 0 or another's; no Bit archived under a live Node in any of these;
every written row's `version` raised once and in `changes`; cross-account; against a trash, an archive, `restore_node()`, `unarchive_node()`, a permanent delete and the cleanup of 집안일, a create in the cell of 이사 and in another cell of 집안일, `set_favorite()`, another Undo and `restore_account()`, in both orders; the store as in Task 335; the time on the limit-sized account; the `expert` review.

**Commit message:** `feat(db): an archive can be undone, also when the project above went after it`.

### Task 337: [x] No task and no idea stays archived on its own

**Files and actions:**
- A new migration, by SCHEMA Hook 10, "No Bit archived on its own": the `internal` function, for one account or for all; its run for every account under the table locks of `20261054000000_archive_repair.sql`; and `restore_account()`, which calls it for the caller after the rows are in. One statement of what counts, shared by all three.
- `update_bit()` refuses to move a Bit that is in the Archive to another project (SCHEMA Hook 8; user, 2027-01-01), since such a move left it archived on its own.
- `supabase/tests/fixtures/lone-archives-count.sql` (new, read only, no title and no account id): how many tasks and ideas are deleted, with their steps and rows, and how many in Trash are corrected; the condition is the function's own text, since production does not have it at that moment.
- `supabase/tests/lone-archives.db.test.ts` (new), `restore-account.db.test.ts`, `archive-writes.db.test.ts`, `archive-scratch-commands.db.test.ts`, the made-up trees of `archive-stays.db.test.ts` (their check on every step), `coverage.db.test.ts`.
- `src/`: nothing. An open tab that still lists such an item gets `not_found`, and the account is read again.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing (the deletion is approved: user, 2026-12-29).

**Authority:** SCHEMA Hooks 6, 10 and 12, Account backup (Restore), Locks; CLAUDE.md Rules 7 and 10; PLANNING_STANDARD §6 ("Nothing out of sight", with its exception); DECISION "Visual stage bundle 8".

**Visual reference:** none.

**Observable acceptance:** on an account that holds a task archived by itself, an idea archived from the Ideas page and 이사 archived with its tasks, today's Archive shows 이사 with its tasks alone after the migration; a restore of a backup made before it shows the same; a task archived by itself that is in Trash is
still there and comes back into its project.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's: a task with steps and an idea with rows and candidates, in the Archive and in Trash, under a live, an archived, a trashed and an archived and trashed project; 5,000 and 5,001 ms from the project's time, both ways round; what was archived with
its project, on three levels, untouched, its rows equal; a project archived on its own, untouched; two accounts at once; a second run that writes nothing; `version` raised for the corrected rows, no `mtime`; the old state made by the old functions, then the new migrations applied alone (`supabase migration up`, no reset), once by the
agent and recorded, with the count before and 0 after; `restore_account()` of a file with each of these, and of one without any, whose account then has the file's fingerprint; two restores in a row of an old file, the second with its save; the locks against each write that runs meanwhile; the agent's isolated-browser check of the
acceptance on today's screens. The `expert` review of the SQL and of what it deletes.

**Before acceptance:** the session recommends `/advise`, since this task deletes users' existing rows.

**Commit message:** `feat(db): only a project is archived; what was archived on its own goes`.

### Task 338: [x] The store knows what became of a restore or a delete whose answer was lost

**Files and actions:**
- `src/lib/db/supabase-store.ts` and tests: a verdict after an unknown outcome (SPEC Write feel) for `unarchiveNode()` and `unarchiveBit()` (neither in the Archive nor in Trash), `hardDeleteNode()` and `hardDeleteBit()` (the row is gone) and `emptyTrash()` (nothing is left of what was in Trash at the press; one that left Trash otherwise counts as gone).
- `emptyTrash()` reads the account again after every applied answer, whatever it deleted, before it resolves, so that a tab that emptied an empty Trash drops what it still lists (Phase 69 mi-2). A read that fails changes nothing of the answer.
- `src/lib/dev/state-switch.ts`: the unknown outcomes, kept and not kept, for these calls.
- `supabase/tests/supabase-store.db.test.ts` and `supabase-store-commands.db.test.ts`: the calls of `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and its recovery read go through the RPC and no longer through the store's methods, so that Phase 73 can remove those methods without touching `supabase/`.
- Today's screens stay: they say what they say, only later, once the read has settled. Their right words come with Phases 73 and 74 (Phase 68 MI-5).

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SPEC Write feel (Unknown outcome); CLAUDE.md Rule 6; PLANNING_STANDARD §6 (Snapshot discipline); Phase 68 MI-5, Phase 69 mi-2.

**Visual reference:** none.

**Observable acceptance:** with two tabs on Trash, a second tab that empties what the first one has emptied shows an empty Trash.

**Verification:** the full gate; unit tests of each call: answered, refused, unknown and kept, not kept, unsettled (the read failed; the read answered while the request was open), offline, an account left before the answer; Empty Trash with something trashed after the press, and with something restored in another tab; no request sent twice; each verdict proven once by
taking it away; `pnpm typecheck` stays green with `archiveBit()`, `unarchiveBit()`, `archiveScratch()`, `classifyArchiveScratchRecovery()` and `getScratchArchiveEligibility()` taken out of `DataStore` and what calls them in `src/` left aside (tried once, not committed); the agent's isolated-browser check of the two tabs.

**Commit message:** `feat(store): a lost answer of a restore or a delete is judged by what the account holds`.

### Task 339: [x] The board's covers and Trash rows as test data

**Files and actions:**
- `supabase/seed.sql` (local only, `dev` schema): `dev.seed_board_items(p_user uuid, p_variant text)`, executable by `service_role` alone, puts into one local guest what the board draws beside the seed. The app's own functions cannot make such
  times, and an app-lane phase does not edit `supabase/`. The board's scenes are different states, so there are variants, each `rest` with its own addition:
  - `rest`: the nine other covers of the Archive with their days (2024-03-10 among them), four of them under a project of the seed, and the eight other rows of Trash with their days left (30, 29, 23, 13, 12, 2 and 0), one of them from the Archive and one an idea with rows; 2024 이사 is among the covers with everything that `archive/read-long` draws, and the seed's 삭제한 소개 초안 gets the board's time, 20 minutes before, so that it is the newest of the nine; the seed's 집 구하기 moves to the board's day, 2026-11-20, with all its dates, so that the list has the years 2026 and 2024 alone whenever it is run (user, 2027-01-01);
  - `long`: enough rows of Trash for `trash/long`; `sep-child`: one item deleted earlier inside another; `parent-arch`: an item whose project is archived; `days`: rows with 30, 3, 1 and 0 days left, and a project with 2 days of its own that holds a task deleted today, so 30 (SCHEMA Hook 6, "A task's own date counts too").
- The names and counts are read from the board at `d32fc5f` and written as data; no code of the board is copied.
- `scripts/dev-fixtures/board-data.js`, its test and `scripts/visual-compare/maps/README.md`: an option of the fixture that calls it with the local secret key given as an argument, off by default, so that the scenes of other phases keep their data. `scripts/visual-compare/run.mjs`, `plan.ts` and tests: a scene of a map can name its variant; the tool seeds one guest for each variant that a run needs and hands over the local secret key, which it never prints.

**Dependencies:** Task 337, whose rule its rows keep.

**Needs of the user:** nothing.

**Authority:** PLANNING_STANDARD §5.4 (Same data before comparing) and §6 (SQL function checklist, (1)); CLAUDE.md §Workflow (Test data); Phase 57 mi-2.

**Visual reference:** the board's data of `#/archive/default/grid`, `list`, `read-long`, `#/trash/default/rest`, `sep-child`, `parent-arch`, `long`, `inner-before`; nothing is compared.

**Observable acceptance:** a guest seeded with `rest` has ten covers' projects in today's Archive and, in today's Trash, the nine rows of `trash/rest` with their days left, but for the last one: it goes 10 hours after the seeding, so today's Trash says 1 day and Phase 74's 오늘 삭제 예정, since today's says 0 only for what the cleanup at the app's start deletes (user, 2027-01-01); the other variants differ from it by their addition alone.

**Verification:** the full gate; a database test of each variant on a new guest (counts, days, no live item under a trashed or archived one, no Bit archived on its own, no cell used twice) and that no client role can call it; the catalog test that no code outside the local fixture refers to `dev`; the fixture's test; the agent's isolated-browser check of the acceptance.

**Commit message:** `test(fixtures): the board's covers and Trash rows for a local guest`.

### Task 340: [x] The three placement functions check what they locked

**Files and actions:**
- A new migration with `create or replace` of `place_direct_breakdown()`, `place_staged_candidate()` and `internal.undo_placement()`, no signature changed: they lock inside one block, take the ids that the lock statements return, and roll the block back when a row is missing or the set has changed; three tries, then `40001`, as `promote_bit_to_node()` since Phase 71 (SCHEMA Locks, Order).
- `supabase/tests/lock-settling.db.test.ts`; the placement suites stay unchanged and green. `Issues_Deferred.md`: Phase 71 mi-2 closes.

**Dependencies:** this phase's lifecycle gate. No other task leans on it.

**Needs of the user:** nothing, but the word whether it is left out when the time is short.

**Authority:** SCHEMA Locks (Order, Inbox, Restore), Inbox/Triage command functions; PLANNING_STANDARD §6; Phase 71 mi-2.

**Visual reference:** none.

**Observable acceptance:** none on screen. An idea's row placed while the account is restored from a backup is placed in the restored account or refused, and never leaves a task in a project that is trashed at that moment.

**Verification:** the full gate; for each of the three: the set unchanged (one try, the same answer as before, every result code of its suite), changed once and settled, changed three times (`40001`, nothing written), the target project and the idea each deleted and inserted again by `restore_account()` while the call waits; the two effects of Phase 71 mi-2, a `40P01`
with an Undo into the same project and a live item in a trashed project, each proven once on the old function; against a trash, a move and an archive of the target, in both orders; the operation's own retry and its reconcile function give the same answer as before; the time before and after on the limit-sized account; the old calls through REST; the `expert` review.

**Commit message:** `fix(db): a placement that waited for a restore locks the new rows`.
