# Issues — Phase 69: What Trash and the Archive keep

Branch: phase-69/trash-archive · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-69 && claude --model opus --effort high`
Carried over (`Issues_Deferred.md`):
- Closes in part: Phase 63 mi-1, for `internal.lock_tree()` and `internal.lock_purge()` (Task 319). The row then names what is left: `internal.lock_bit_and_node()`.
- Phase 56 mi-1: both tasks change lock helpers that can meet `set_favorite()` in a deadlock; each checks that it does not make this worse. `set_favorite()` still has no production caller, and the row stays open for the sidebar phase.
- Phase 62 mi-3: some backup and restore tests build file dates from the current UTC day; a run across 00:00 UTC (09:00 in Korea) can fail. Run the suite again before looking for a cause.
- Phase 66 mi-4: today's Archive screen shows an archived project as one row for each thing in it, in an order by chance. Known in the browser checks of both tasks; not this phase's to fix.
- `/advise 319` is recommended before Task 319 is accepted: it moves users' existing rows and changes what is deleted for good (plan), and Phase 67's close review found a medium defect in Task 313 after its acceptance (fixed, `be987275`).
- For the production close, the state after the Phase 66 close (2026-12-26; no migration since): 32 migrations, the latest `20261052000000`; Security Advisor `--type security --level info` 52 results (39, 9, 1, 1, INFO 2); 1 backup target; Supabase CLI 2.121.0. The steps are in the plan, the commands in the Phase 66 ledger, Close.
Gate watch: these failed or passed their time limit once on a loaded machine and pass alone (Phases 65 to 67): `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact", 120 seconds). A failure is compared with these by name, then run again alone.

Phase 68 (app) is open beside this one, in `/Users/jwk/Documents/grid-phase-68`. The files that the two phases' tasks name overlap in `docs/` only. The phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (reset, suite, browser check, `expert` review that uses the app) and let go right after it. Once Phase 68's close has run `pnpm test:db`, this phase resets before it uses the database again (plan, "One local Supabase, one hold file").
Next.js: the installed 16.5.1 is outside the range of every advisory read on 2026-12-26 (the eight updated last, none published after 2026-11-19), so Phase 59 is not created.
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if a defect is found that only the browser shows: this project has no browser tests, so write its check in this ledger as a candidate
Workflow trials: none. #9 is met only in a `/craft-docs` run; #29 and #30 are `apply-now` and wait for a workflow session.

Drift check (2026-12-26, `origin/main` `fdcc5e3f`): the functions, suites, test names, comments and hooks that Tasks 319 and 320 name exist, and the code behaves as the plan describes where it was read. The latest text of the public functions is in `20261037000000_delete_my_account.sql`, of the helpers in `20261029000000_trash_writes.sql` and `20261031000000_hard_delete_writes.sql`, of `internal.pick_free_cell()` in `20261024000001_internal_helpers.sql`. The client hides only the item that is trashed or archived and does not predict the cascade, and the count in the toast reads live items only, so neither needs a change. One plan fix (user, 2026-12-26): the totals in "Next Numbers" count Phase 67 (187 accepted tasks, 37 archives).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Unattended run (user, 2026-12-27): Task 320, then 321 (Phase 68)

| Task | Choice | Where to see it | Undo |
|---|---|---|---|

Baseline gate (2026-12-26, `origin/main` `fdcc5e3f`): `git diff --check` pass; `pnpm test` 5268 passed (280 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1469 passed (52 files; under the hold file, let go after it).

## Task 319 — What goes to Trash, and what stays in the Archive

### Current state
- Status: Accepted
- Next: Task 320
- Open: none (mi-1 and mi-2 deferred)

### Log
- Work plan:
  - **Stage 1, the functions** (`User looks at or decides: none`). Migration `20261053000000_archive_stays.sql`, bodies from `pg_get_functiondef()` after a reset.
    - `internal.archived_on_its_own(own time, parent's time)`: the 5-second rule, for Task 320 too; no parent and a parent not archived are both null; never null itself.
    - `soft_delete_node()`: a new walk from the item, which is always sent, stops at a child archived on its own and goes on through one in Trash. `subtree_ids()` keeps its callers.
    - `internal.purge()` takes the cleanup's date as an argument without a default; the old form is dropped, its four callers are rewritten. A new walk says what is deleted: it stops at a Node archived and not in Trash (Hook 6: whatever its time), and with a date also at one in Trash since then. `closure_ids()` stays for the locks: the whole subtree.
    - The Nodes left without a parent, and those below them that are not deleted, are written in one update before the deletes, `mtime` included; no row twice.
    - `lock_tree()`, `lock_purge()`: settled when the set read again is within the ids that the lock returned; else the block rolls back by a private SQLSTATE; three tries, `40001`.
    - `archive_node()`, `archive_bit()`: `invalid_target` for an item in Trash, checked under the locks. Favorites cleared in the same update.
    - Tests first, seen failing: the plan's cases, "All" (another account's rows, toast counts) included, in the suites it names; `archive-stays.db.test.ts` with the rule written apart from the SQL on made-up trees; the races, both orders, in `archive-stays-races.db.test.ts`, the list of pairs here; `lock_purge()` called directly after a wait on `restore_account()`; `coverage` for one signature (except `limit_reached`, two on purpose; the plan's sentence is corrected), owner and grants in `internal`; the seven changed functions once through REST.
    - Added: an expired item inside a fresh one inside an expired one; a trashed Node below 이사 deleted in the same call.
  - **Stage 2, the repair** (`User looks at or decides: none`). Migration `20261054000000_archive_repair.sql`, one `do` block.
    - First `lock table app.nodes, app.bits in exclusive mode` (reads go on, writes wait); then one condition, one update for Nodes, one for Bits.
    - The walk down follows only what has the same `deletedAt`, so nothing comes out under a Node still in Trash.
    - The close's count is `supabase/tests/fixtures/archive-repair-count.sql`. Its condition is written out without the new helper, which production lacks before the push; a test holds it equal to the migration's text and its numbers to the rows written.
    - Tests: every case of the plan's "The repair", in a transaction rolled back; one race with a live restore; the round trip of `restore_account()`. By hand: reset to `20261052000000`, the old state by the old functions, count, `supabase migration up`, count 0.
    - Words: `schema.ts` comments, the test's name; the rows of Phase 63 mi-1 and Phase 56 mi-1.
  - **Mutations**, each caught: the 5-second edge, stop at one in Trash, a stayer missing from `changes`, levels below, the cell, the date ignored, a Favorite kept, locks kept between tries, asked ids in place of returned ones, each part of the repair's condition.
  - **Left to Task 320**: "every item in Trash can be restored", on these trees; races with an unarchive that comes first answer `parent_inactive` until then.
  - Verify: the hold file for every use; `expert` (`high`) per stage and at Finish; the full gate; in the isolated browser the acceptance's first two sentences, the toast's count, Undo, the second tab.
  - Learnings: Testing (Vitest), Supabase / Postgres.
- Review (`expert`, work plan): three medium findings (the count could not run before the push; `limit_reached` has two forms on purpose; plan cases not named) and nine low notes. All are in the plan above but one: a trash that began before the push and ends after the repair would leave the second count above 0, so the close stops and the user is told, as the plan says (very unlikely). It found no harmful row for the repair, and no loss in the deletes; an archive, a trash and a second archive above it, all within 5 seconds, stay unrepaired.
- Decision: go-ahead on the work plan (user, 2026-12-26).
- Races, both orders, and the test that holds each pair:
  - `archive-stays-races.db.test.ts`: a trash of 집안일 against an archive of 이사; a trash and an archive against `set_favorite()` and `restore_account()`; `hard_delete_node()`, Empty Trash and the cleanup, each against an unarchive and a trash of 이사, `set_favorite()` and `restore_account()`; the cleanup against itself and Empty Trash; `archive_bit()` against a trash of its project; what `lock_tree()` and `lock_purge()` hold, and let go, by themselves.
  - `trash-writes.db.test.ts`, there before: a trash against a create inside ("trashing a Node while a Bit is created in a descendant Grid…", "a create in a Grid whose Node was just trashed…").
  - `archive-stays.db.test.ts`: the repair against a live restore (one order: the repair comes second).
- Stage 1 built: 47 of the new cases failed on the old functions. Defects put into the SQL one at a time are each caught, the row of a project that stays left out of `changes` among them, but for one that changes no result (a new level written on a Node that the same call deletes). One was caught only after a case was added: a stop of the walk at a Node in Trash.
- Stage 2 built. By hand, once (LEARNINGS, Phase 62): at `20261052000000` two accounts got the old state from the old functions (집안일 trashed with 이사, its project and its task along; beside them a project trashed from the Archive by itself and a task archived on its own); the count said 2 projects, 2 projects and 2 tasks below; `supabase migration up`; the count said 0. Those six rows left Trash with `version + 1` and the same `mtime`, the other eight were unchanged, and a second run changed nothing. Each part of the condition removed is caught by the suite, but for the account id beside a parent id, which is unique by itself.
- Database suites run one after another: three of them write the rows of every account, so side by side they fail.
- Review (`expert`, stages 1 and 2 together): no Fix now; seven low notes. Its own 1,750 made-up histories agree with the repair. Fixed: this evidence, the races of two tabs, and a fourth number in the count, the rows that would come back live, which must be 0 before the push. The rest is in the Checkpoint.
- Browser (isolated, the fixture account; `Control Panels` inside `System Folder` as 이사 inside 집안일): archived, then the outer one to Trash: it is in the Archive with everything in it, the Trash screen shows 1 project and 1 task inside the outer one, the toast says 외 2개 as before; Undo; the permanent delete by hand, by Empty Trash and by the cleanup (the account's rows aged by 31 days), each leaves it in the Archive; a second tab that archives what the first trashed gets `invalid_target`, shows its failure toast and drops the card; no console error.
- mi-1 [Deferred (user, 2026-12-27): (a) to the Archive screen's phase, (b) to the Trash screen's; `Issues_Deferred.md`]: toasts of today's screens that say something untrue (low, seen in the browser; nothing is lost): (a) after an archive that is refused since the item is in Trash, "It's back in place" while the card leaves; this one comes with this task, before it the call said `applied` and no toast came; (b) older: after Empty Trash the toast of the earlier move still offers 되돌리기 for a project that is deleted for good; in the same tab it then closes without a word, and when another tab emptied the Trash it says "아직 휴지통에 있어요" with a 재시도 that does nothing — cause: (a) one sentence for every refusal, (b) a toast does not know what a later call did (not traced) — fix: proposed for the phase that draws the Trash and Archive screens and their toasts; (a) needs a sentence of its own.
- mi-2 [Deferred (user, 2026-12-27): to the Trash screen's phase; `Issues_Deferred.md`]: Empty Trash in a second tab, after a first one emptied it, says "Trash emptied." and still lists the deleted items until one is pressed (low, older than this task; seen in the browser by the reviewer) — cause: the second call deletes nothing, so its answer names no id to remove (by reading) — fix: proposed for the Trash screen's phase.
- Trial #28: the first toast of mi-1 was seen only in the browser; its check as a candidate: trash a project from Home, open Trash, Empty Trash within the life of the toast, then no toast offers 되돌리기.
- Decision: the hold file that Phase 68 kept for the prepared window of Task 315 is let go, and this task goes on (user, 2026-12-27). Until the user has looked at that window, this phase does not reset the database: the window's guest account lives in it.
- Review (`expert`, Finish): no Fix now; five low notes. Fixed: mi-1's history and its second case, this section, a comment on what two cleanups wait for. New: mi-2. On screen and on an account of 494 projects and 2,100 tasks nothing went against the rule; it agrees with each deferral, as long as 319 and 320 reach production together.
- Review (advisory, 2026-12-27, Task 319 acceptance): approve with changes; nothing to change in the code. Apply: (1) defer mi-1 (a) to the Archive screen's phase (map 8), mi-1 (b) and mi-2 to the Trash screen's phase (map 9), as separate rows; (2) at the production close, show the user beside the repair's count one more number, read only and by a query of its own: the tasks archived on their own that are in Trash, which the repair leaves there (N13), so that the user can restore them before their 30 days are over; (3) stop the dev server on port 3069 unless Task 320 uses it. Not applied: none.
- Decision: Task 319 is accepted with these changes; mi-1 and mi-2 are deferred as above (user, 2026-12-27).
- The advisory review's items are applied: three rows in `Issues_Deferred.md`; `supabase/tests/fixtures/archive-tasks-in-trash-count.sql`, a read-only count, with its test and the plan's close step (without a review of its own); the dev server on port 3069 is stopped.

### Checkpoint
- Changed: migrations `20261053000000_archive_stays.sql` (seven client functions, `internal.purge()`, `lock_tree()`, `lock_purge()`, three new helpers) and `20261054000000_archive_repair.sql`; the count of the close, `supabase/tests/fixtures/archive-repair-count.sql`; the database suites, two of them new; words in `schema.ts` and `row-mapping.test.ts`; one sentence each in the plan's Expand rule and close step, two rows of `Issues_Deferred.md` (`0e1733ad`).
- Verified: the full gate: `pnpm test` 5,268, `pnpm test:db` 1,540 after a reset, lint 0 errors (4 warnings, as before), typecheck, build, `check:edge`, `git diff --check`. 28 defects put in one at a time: 26 caught, two that change no result. The old state made by the old functions, then the two migrations: only what the rule names came back. The app in the isolated browser, by the session and by the reviewer: no console error.
- Please check: nothing on screen. To decide: acceptance; mi-1 and mi-2.
- Decided without asking: `limit_reached` keeps two forms, so the plan's "one signature" names it — undo: none needed; the repair locks both tables while it runs, so that writes wait and reads go on — undo: none, it runs once; a fourth number in the count, `not_archived`, which stops the close when it is above 0 — undo: drop it from the count file.
- Unresolved: none (mi-1 and mi-2 deferred). Left to Task 320: "every item in Trash can be restored" on the made-up trees; an unarchive of 이사 under 집안일 in Trash answers `parent_inactive` until then; a test that `lock_tree()` lets the Grid locks go.
- Findings not fixed: "이사 stays in Trash when it is archived, the project above is trashed, and that one or one above it is archived, all within 5 seconds" (the repair; harmless); an old call that waits for a lock at the moment of the push "ends with an error and rolls back, so nothing is lost"; "The `40001` after three tries, in either helper" has no test; "The repair is raced in one order only"; "the Trash screen shows only one level inside a trashed project", which matters once the Archive screen offers Trash (older).
- Not checked: "Production rows: unknown until the count at the close"; "its role rights and how `db push` behaves there"; "`restore_account()` on screen"; "I did not age rows, so on screen only the ledger's check covers" the 30-day cleanup.
- Lesson: random trees that agreed with the rule had never reached one of its cases → count how often the made-up data meets each state that the task is about, and start some trees with it.
- Review: no Fix now in any of the reviews of the code.

## Task 320 — What a restore brings back, and where it lands

### Current state
- Status: In Progress
- Next: Stage 1, the functions: tests first
- Open: none

### Log
- Decision: the user has looked at the prepared window of Task 315, so this phase may reset the local database again; every use goes on under the hold file (user, 2026-12-27).
- Work plan:
  - **Stage 1, the functions** (`User looks at or decides: none`). Migration `20261055000000_restores.sql`, bodies from `pg_get_functiondef()` after a reset.
    - `internal.top_in_state()`, same arguments, is the one place of the walk up, which goes on only from a Node that is itself in the state. Trash: to a parent in Trash, but not from a Node archived on its own. Archive: to the parent, unless the Node was archived on its own or the parent is in Trash.
    - `internal.restore_tree()`, same arguments: the Nodes from that top down to the item, top first. From Trash each comes alone, and only a Node asked for by itself brings its window's members; from the Archive each brings those of its own time, also when it came back with the one above.
    - One rule replaces the check of the top alone: nothing comes back live under a Node in the other state. A member that would stays as it is; the item, or a Node above it, is refused with `parent_inactive`. A member comes back only through Nodes that come back or are not in the state.
    - Cells: what goes to the Archive or stays in Trash keeps its cell. From Trash the nearest free one; from the Archive a Bit likewise, a Node by the new `internal.pick_node_cell()`, which asks `pick_free_cell()` with the right half reserved.
    - To Home, when the top's parent is in the Archive or in Trash: parent, level and state in one update of the row, the other levels in one more statement; the old parent is not touched. Every tree's locks include Home's. Back to the Archive, the parent gets its `mtime` as after any restore, in Trash or not.
    - `lock_restore()`, `restore_bit()`, `unarchive_bit()`: an unsettled try rolls back by the private SQLSTATE; three tries, `40001`.
    - `unarchive_node()`, `unarchive_bit()`: `invalid_target` for an item in Trash, under the locks, first.
    - Tests first, seen failing: every case of the plan's Verification in the suites it names; new `restores.db.test.ts` and `restores-races.db.test.ts` (pairs listed here when built); 이사's task restored while 살림 is still archived; the owner and grants list of `coverage`. The made-up trees get the four restores, freed cells taken, the rule read upwards, cells by the TypeScript functions, a trial restore of everything in Trash after each step, and scripted starts for a restore under a Node that stays in Trash and for three steps within 5 seconds, both counted.
  - **Stage 2, the app** (`User looks at or decides: none`). `use-archive.ts` reads the list through `liveRead`, as the Trash screen does, so that it follows every answer and refetch; test seen failing. Two store cases on local Supabase.
  - **SCHEMA**, three sentences (Hooks 5, 11): the stricter way down from Trash; each Node's own time; the order of cells.
  - **Mutations**, each caught: every condition of the walks, siblings, the live rule for Nodes and Bits, each cell rule, a level left out, a row whose level alone changed left out of `changes`, a second `version`, the refusal, locks kept between tries.
  - Verify: the hold file, let go after each use; `expert` (`high`) on both stages together and at Finish; the full gate; in the isolated browser what today's screens reach of the acceptance, the old tab, no console error.
  - Not in it: `lock_bit_and_node()`, new screens or toasts, `set_favorite()`'s deadlock (checked not to be worse).
  - Learnings: Testing (Vitest), Supabase / Postgres.
- Review (`expert`, work plan): one medium finding, a walk that went on from a project not in Trash itself and so brought 집안일 out with a task of 이사; fixed above, with its case. Six low notes, all taken into the plan; the shared cell in the Archive only as a written order (projects before tasks, as today). Its search through 226,453 states of the corrected rules found nothing live under Trash or the Archive and nothing in Trash that could not be restored.
- Decision: go-ahead on the work plan, with the three sentences for SCHEMA as shown; the task runs while the user is asleep, and ends at Implemented, awaiting acceptance (user, 2026-12-27).
