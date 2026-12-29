# Issues — Phase 63: The parent's deadline in the same save

Branch: phase-63/extend-parent-deadline · Started: 2026-12-24
Session: `cd /Users/jwk/Documents/grid-phase-63 && claude --model opus --effort high`
Carried over (`Issues_Deferred.md`; the Phase 62 ledger has no gate watch to carry). Neither item closes here:
- Phase 56 mi-1: `update_node` takes newly found rows while it holds the first set, outside id order, so it can meet `set_favorite` in a deadlock. Task 298 changes the same locks: it checks that the new argument does not make this worse. `set_favorite` still has no production caller.
- Phase 62 mi-3: some backup and restore tests build file dates from the current UTC day; a run across 00:00 UTC (09:00 in Korea) can fail. Run the suite again before looking for a cause.
- For the production close, the state after the Phase 62 close (2026-12-24): 29 migrations, the latest `20261049000000`; Security Advisor `--type security --level info` 52 results (39, 9, 1, 1, INFO 2); 1 backup target; Supabase CLI 2.121.0. The commands are in the Phase 58 and 62 ledgers, Close.

Phase 64 (app) is open beside this one, in `/Users/jwk/Documents/grid-phase-64`. No shared file in `src/` or `supabase/`; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (reset, suite, browser check, `expert` review that uses the app) and let go right after it. Once Phase 64's close has run `pnpm test:db`, this phase resets before it uses the database again (plan, "One local Supabase, one hold file").
Next.js: no advisory published since 2026-12-15 (read 2026-12-24), so Phase 59 is not created.

Workflow trial: #24 end-phase: no review of what the close itself changes, nor of the seams between tasks — rule: the close runs the `expert` review of `end-phase/references/close-review.md` and writes for each finding its severity, the part (1 to 4) it came from and the task whose code it is in, or "nothing found" — when: the close, before the full gate — by: close — worked if: it finds a medium or high defect that no task review reported; a part that finds nothing is named, so that it can be narrowed after two or three closes.
Workflow hold: #23 run-task/expert: a review request names its limits — open since 2026-12-24 — if a task of this phase changes something visible: its `expert` review may use its own browser on the dev server that the request names, writes to no database directly, and what it could not check stands in that task's Checkpoint.
Workflow hold: #21 run-task: rules for an unattended night run — open since 2026-12-24 — if the user asks for an unattended run: follow `run-task/references/unattended.md`; this phase resets the shared local database, so it does not run on the same night as Phase 64.
Workflow hold: #18 run-phase: a trial carried into the next phase drops a rule of the last one — open since 2026-12-23 — if this phase takes on a trial that an earlier phase ran: compare its rules one by one with that phase's ledger header and name each one changed or dropped, with the reason.

Drift check (2026-12-24, `origin/main` `caaed44b`): the functions, files and store options that Tasks 298 and 299 name exist and behave as the plan describes where they were read; the latest text of the three functions is in `20261037000000_delete_my_account.sql`; no plan fix.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `caaed44b`): `git diff --check` pass; `pnpm test` 4399 passed (245 files); `pnpm lint` 0 errors, 8 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1215 passed (51 files; under the hold file, let go after it).

## Task 298 — The database functions extend the parent

### Current state
- Status: Accepted
- Next: none; Task 299 in its own session
- Open: none

### Log
- Work plan:
  - One migration, `20261050000000_extend_parent.sql`: the three bodies from `pg_get_functiondef()` after a reset; each old signature dropped, then the new one created with owner, revokes and grants. No other SQL and no caller changes (`src/` gets only the generated types).
  - **Stage 1, the creates** (`User looks at or decides: none`). Tests first, seen failing. With `true` (`null` counts as `false`) a date past the parent's sets a flag instead of refusing; a taken cell still refuses with nothing written; the write that Hook 1 already makes to the parent also sets both deadline columns and `version` + 1.
  - **Stage 2, `update_node()`** (`User looks at or decides: none`).
    - The check runs when the argument is given and the deadline's or the parent's value changes, after the cell check, and loads the parent also when the Node stays in it. On a move the extension joins the parents' present write, for the new parent only; otherwise it is a write of its own, `mtime` included, made only when extending. Only the deadline refusal gains the parent's row; every other answer stays as it is.
    - Locks: a position call already locks the target's chain. A field edit with the argument and a deadline key locks the Node and its parent in one statement ordered by id and reads both again; it is settled only when both rows were locked and the parent is the same (`is not distinct from`, for Home). Otherwise it lets the locks go (a block rolled back by a private SQLSTATE, as in `cleanup_guests()`) and tries again, three times, then `40001`. `update_bit()` keeps its first locks here, the pattern of Phase 56 mi-1. `null` keeps today's path, one row locked.
  - Tests, in `node-bit-writes` and `update-node`:
    - function × argument (left out, `null`, `false`, `true`) × deadline (fits, past, none); every kind of parent; all-day against timed, both ways, and without the all-day key; a parent past its own parent; a taken cell, a full Grid and the account limit with `true`; the parent's `version` once and its `mtime`;
    - `update_node()`: a move with the extension; `x`/`y` with a deadline and no new parent; a Node already past its parent, saved with its date unchanged and `false`, is not refused;
    - races, both orders: two extensions of one parent (the later date stays); against the parent's own edit, move and trash, and the item's own move;
    - lock order, for both id orders; the three-session case with fixed ids, each session awaited by its pid, proven once with the release removed;
    - the deployed client's calls through REST; the refused call as `anon` and `service_role`; change sets with `mtime` reset, proven once with the parent's row left out.
  - `coverage.db.test.ts`: each name in `public` has one signature. `change-set.db.test.ts` and `function-cases.ts` need no change.
  - SCHEMA Hook 2 and §Locks and the plan's Task 298 say "as `update_bit()` does": Stage 2's commit adds that the first locks are let go.
  - Phase 56 mi-1 gets the review's answer: a rare deadlock of three calls (a move, a trash of the parent, this edit) becomes possible for a project's edit, as it is today for a task's move; its cause is `lock_tree()`, not changed here.
  - Verify: focused suites after each reset; the full gate at Finish; the hold file for every use of the database; an `expert` review (`high`) after each stage and at Finish.
  - Learnings: Testing (Vitest), Supabase / Postgres.
- Review (`expert`, work plan): approve with changes; three medium findings (the parent's row and write in `update_node()`, missing cases, a lock test that could pass by chance) and four low notes are in the plan above. One low note is older than this task and stays with Phase 56 mi-1: a position call that waited on the Node's own move can write to a parent it never locked.
- Decision: go-ahead on the work plan (user, 2026-12-24).
- Stage 1 built: `create_node()` and `create_bit()` with their part of the migration and the generated types. The new tests failed first (50 of 125) and pass now; six mutations, the parent's row left out of `changes` among them, each made a test fail.
- Review (`expert`, stage 1): no Fix now. Four low notes: a race test now also checks the waiting call's `changes`; the test evidence is recorded here; the migration's first line names `update_node()` too, true once Stage 2 lands; `git diff --check` runs again with the new file added.
- Stage 2 built: `update_node()`, its part of the migration and the types; SCHEMA Hook 2, §Locks and the plan's Task 298 say that the first locks are let go. 38 of the new tests failed first; eight mutations each made a test fail, and with the first locks kept the three-session case ends in a real deadlock.
- Review (`expert`, stage 2): no Fix now. Four low notes: three about tests are fixed (only its own row is locked without the argument; the three-session case no longer depends on who wakes first; a race for a move that extends); the fourth stays with Phase 56 mi-1.
- Phase 56 mi-1, this task's answer: no deadlock of two calls was found between the new edit and a production function. One of three calls becomes possible for a project's edit with the argument (a move of the project, a trash of the parent, this edit), as today for a task's move; it needs a second pass of `lock_tree()` or of a position call, which this task does not change. `set_favorite` was read too: it and the new edit lock by id, with no two-call deadlock found, so the argument does not make that item worse. Older than this task and left with it: a position call that waited on the Node's own move can write to a parent it never locked.
- Review (`expert`, Finish): no Fix now; six low notes. Fixed: a position call now goes on only when it holds every row of its set (its test failed first), since it may write the parent's deadline and Phase 65, an app-lane phase, could not change SQL; three wordings in SCHEMA, this ledger and a test comment; Stage 2's mutations are named: first locks kept, locked rows not counted, reverse lock order, parent not locked, the parent's row left out of `changes`, keys compared instead of values, version kept, parent locked without the argument.
- Review (`expert`, the fix after Finish): no Fix now; five low notes. Two fixed (a test with the rows deleted during the wait; the SCHEMA wording), one was already recorded above, two are mi-1.
- mi-1 [Closed (user, 2026-12-29): fixed by Phase 71 Task 331; before that Deferred]: a call that waits while a restore replaces the account's rows can go on without its Node locks, so in theory a parent's later deadline could be set back (low, older than this phase; three calls must overlap) — cause: `update_bit()` (deployed since Phase 43), `internal.lock_tree()` and `internal.lock_purge()` do not check which rows they really locked; in `update_node()` only a gap of a few statements is left, when the rows return after its check — fix: count the locked rows, as `update_node()` does now. Deferred to the next DB-lane phase that changes these functions, beside Phase 56 mi-1 (user, 2026-12-24).
- Decision: Task 298 accepted, mi-1 deferred (user, 2026-12-24).

### Checkpoint
- Changed: migration `20261050000000_extend_parent.sql` (`create_node()`, `create_bit()`, `update_node()`), the generated types, three database suites, SCHEMA Hook 2 and §Locks, one sentence of the plan's Task 298.
- Verified: `pnpm test:db` 1316 passed (51 files) after a reset; two more cases added after it pass in their suite (`update-node`, 88 tests). `pnpm test` 4399, build and `check:edge` passed before the last SQL, test and document changes, which touch nothing in `src/`; lint (0 errors), typecheck and `git diff --check` again after them. Fourteen mutations, each caught by a test.
- Please check: nothing on screen changes. The three sentences changed in SCHEMA (Hook 2, §Locks) and the one in the plan.
- Decided without asking: the first locks are let go before a retry, unlike `update_bit()` (in the approved work plan) — undo: replace the block with a plain loop; a position call checks the rows it holds, which adds a retry only after a restore — undo: the old `v_ids_after <@ v_ids`.
- Unresolved: none; mi-1 is deferred.
- Not checked: "Three tries, then `40001`" has no test; "No test runs the real `restore_account()` against a position call with `p_extend_parent`"; no test for a move that extends "in the other order, or against the new parent's trash", a move into Archive with the argument, or `anon` through REST; the migration has not run on production.
- Lesson: a `for update` that waited on a row deleted and inserted again with the same id locks nothing and says nothing → take the ids that the lock statement returns, not the ids asked for. Several calls in one test transaction are not several requests: the second write of a row checks its foreign key again and locks the parent.
- Review: all findings are in the Log.

## Task 299 — The store's side of it

### Current state
- Status: Accepted
- Next: none; the phase close (`/end-phase`) in its own session
- Open: none

### Log
- Work plan:
  - **One stage** (`User looks at or decides: none`): no screen changes and no production caller until Phase 65. No SQL, no migration, no hook and no component changes.
  - `src/lib/db/datastore.ts`, the options:
    - `createNode`, `createBit`: `extendParent?: boolean` beside `report`, `language` and `id`.
    - `updateNode`: `parentDeadline?: "refuse" | "extend"` beside `ReportOption`; left out, the parent's deadline is not looked at. A word, not a boolean, since "left out" and "refuse" differ only here; its comment says that an edit window always passes one of the two.
    - `updateBit`: `ReportOption` joins `extendParent` and `conflictDialog`; `updateChunk` keeps its options.
  - `src/lib/db/supabase-calls.ts`: `callCreateNode`, `callCreateBit` and `callUpdateNode` take the argument as optional and leave the key `p_extend_parent` out when it is not given, so today's callers send the same body. `callUpdateBit` goes on sending `false`, as today.
  - `src/lib/db/supabase-store.ts`:
    - the four methods pass the argument on; `updateNode` maps `refuse` to `false` and `extend` to `true`;
    - `updateBit` with `report: false` has no failure to tell; both updates pass `language` to the offline toast, and `createChunk`, which takes it and drops it, does too;
    - an `updateNode` that extends and is rolled back is told as `deadline-extension`, as `updateBit` is; a create stays `create`;
    - the parent is not predicted: its row comes from the answer's `changes`, on a refusal too. The verdict on an unknown outcome stays the item's own row, since both are one transaction and another device may change the parent later; the same refetch brings both.
  - Tests first, seen failing where the behavior is new (`supabase-calls`, `supabase-store.writes`, `.failure-report`, `.offline`, `.immediate`):
    - the exact request for each option and for none, through the store, for each of the four methods;
    - a create, an edit and a move past the parent, on a fake that extends or refuses by the argument it gets: the item shows at once with the parent as it was, and one answer brings both; refused without the option as `DeadlineConflictError`, the item rolled back, and the parent, changed elsewhere before, taken from the refusal;
    - an unknown outcome of a create, of both updates and of a move: kept (both new), not kept (both old), unsettled (nothing told, then the late answer's refetch brings both); one request each;
    - a refetch that arrives while the write waits, read before and after the commit; an older parent row in a late answer does not replace a newer one;
    - `report: false` for both updates: a refusal, an error and a rolled-back unknown outcome tell nothing and reach the caller unmarked (an account rejection stays marked); offline tells the one toast in the given language.
  - `supabase/tests/supabase-store.db.test.ts`: one create, one project's edit and one refusal on the real functions, the snapshot equal to a fresh one after each; a second client changes the parent before the refusal.
  - Mutation checks: the argument dropped, `refuse` sent as `true`, left out sent as `false`, `report` ignored, `language` dropped.
  - Verify: the full gate; the app opened once in the agent's isolated browser (a create, a project's date set past its parent's in the breadcrumb, a late project moved, all saved as today; no console error). The hold file for each use of the database, after a reset. An `expert` review of the stage and at Finish (`high`).
  - Documents: Phase 65's plan entry names the three hooks whose option types it widens, and that the development switch cannot force a deadline refusal. SCHEMA Hook 2 already fits.
  - Learnings: Testing (Vitest), Supabase / Postgres.
- Review (`expert`, work plan): approve with changes; two medium findings (left out sent as `false` was caught by no test; two tests could pass on wrong code) and five low notes are in the plan above. Four low notes are older than this task, all about an answer that crosses another write or device; they go into the Checkpoint.
- Decision: go-ahead on the work plan (user, 2026-12-24).
- Built: the four options, their tests (40 failed first) and the database test. The cases of an extension have their own file, `supabase-store.extend-parent.test.ts`, whose fake server commits and answers in separate steps. Fifteen mutations, the five planned kinds among them, each make a test fail; one of them, a new Bit's offline language, had no test before.
- Review (`expert`, stage): no Fix now; five low notes, all fixed: three wordings of the new lines in Phase 65's plan (a second tab alone does not bring a server's refusal; only a project's edit window names `parentDeadline`; the switch forces more than one outcome), a fake server and a database test nearer to the SQL (the item's present row in a refusal, an all-day date), and two comments.
- Review (`expert`, Finish): no Fix now; four low notes. Two fixed (a comment that is true only from Phase 65; the fake server counts the all-day flag as a change); two belong to the older findings and are in the Checkpoint.
- Decision: Task 299 accepted; the five low findings stay recorded in the Checkpoint, with no item (user, 2026-12-24).

### Checkpoint
- Changed: `datastore.ts` (the options), `supabase-calls.ts`, `supabase-store.ts` and their tests, a new `supabase-store.extend-parent.test.ts`, `supabase-store.db.test.ts`, one comment in `offline-write.ts`, one bullet in Phase 65's shared rules of the plan. No SQL, hook or component.
- Verified: `pnpm test` 4476, `pnpm test:db` 1319 after a reset, lint (0 errors), typecheck, build, `check:edge`, `git diff --check`. Fifteen mutations, each caught by a test. In the browser on local Supabase: a project made, its date set past its parent's in the breadcrumb, a later project dragged into an earlier one; all three saved, the parent's date unchanged, no `p_extend_parent` in the requests, no console error.
- Please check: nothing on screen changes. The new bullet "The store's options" in Phase 65's shared rules.
- Decided without asking: `createChunk` passes its `language` to the offline toast, as it already accepted one — undo: remove the argument; no caller gives one today. The extension's cases have their own test file.
- Unresolved, all low, none with an item:
  - "If another device already gave the project the same date, the server answers `applied` with no rows": the item falls back to its old date until the next refetch, and an agreed extension leaves the parent at its earlier date.
  - "A false 'rolled back'": an extension's answer is lost and a second edit of the same date answers before the refetch.
  - "A false 'kept'": another device wrote exactly the same values while this write was lost.
  - "A deleted parent can come back" by a late answer, until the next refetch.
  - "A parent's own unanswered edit can undo the extension", since the two wait in separate queues.
- Not checked: the new options through a hook or a window, which Phase 65 brings; "how PostgREST reports the functions' `40001`".
- Lesson: a fake server with a fixed answer passes though the argument was never sent → let the fake decide by the argument it gets, and keep its commit and its answer apart.
- Review: all findings are in the Log.

## Close — 2026-12-24

- Phase 63 closed through `/end-phase`. Tasks 298 and 299 accepted (user, 2026-12-24); the phase detail is in `docs/execution-plan/archive/phase-63.md`. `origin/main` stayed at the start's commit (`caaed44b`), so nothing was merged in. Phase 64 is still open and merges second: it takes `main`, and both sides changed the plan's rows for bundle 4 (Phase 64 added Task 306). Next.js: no advisory published since the start's reading (read again 2026-12-24).
- Diff read against the plan and this ledger: no change without a reason in one of them. The three function bodies compared with the ones they replace: only the changes that the migration names. No difference found between the code and the plan or the canonical documents.
- Conformance (PLANNING_STANDARD §6): no Blocking finding. The SQL checklist holds for the three functions (owner `griddo_writer`, empty `search_path`, EXECUTE for `authenticated` only, the Grid lock before the row locks, the limits still on both creates, complete `changes`, cross-account, concurrency and change-set tests, an `expert` review before each acceptance); no new table, function name or Edge Function; no caller of the new options in `src/hooks`, `src/components` or `src/app`. Advisory: none.
- Items: mi-1 deferred (user, 2026-12-24), row in `Issues_Deferred.md`. The Phase 56 mi-1 row there now holds Task 298's answer. The five low findings of Task 299 stay in its Checkpoint, with no item (user, 2026-12-24).
- Lessons: one entry in `LEARNINGS.md` under Supabase / Postgres (Task 298) and two under Testing (Tasks 298 and 299). No new rule for `CLAUDE.md` or the planning standard.
- Workflow findings to file: none (no `Workflow note:` line, no `(skill)` lesson).
- Close review (`expert`, 2026-12-24, on `28802ec3`; #24): no Fix now, four low notes.
  - Part 1 (what the close changed): nothing found beyond the part 4 note.
  - Part 2, low, reached by Task 299's option, older than the phase: "A create sent twice with the same id can tell the user it failed although the item exists" (`cell_taken`, or 409 / `23505` in another cell); the data stays right. Not reachable today: `use-create-item.ts` makes a new id for each request. It matters only if Phase 65 reuses an id for a retry. Not applied here; one line in Phase 65's shared rules (user, 2026-12-24).
  - Part 2, low, `snapshot-store.ts`, older than the phase: "A parent's `mtime` can go back until the next refetch", when two answers of the same `version` arrive in the reverse order. Not applied.
  - Part 2, low, Task 299's option, older than the phase, the same as a task's edit today: "An extension that answers after a second tab trashed the parent leaves siblings on show" until the next refetch. Not applied.
  - Part 3 (Blocking rules): nothing found.
  - Part 4, low, Task 298's and 299's documents: "under the hold file above" pointed to nothing in the archive; fixed. A trial merge with Phase 64 conflicts in `EXECUTION_PLAN.md` only, and Task 306 is allocated there; the second merge settles that line.
  - It ran `origin/main`'s own `update-node` and `supabase-store` suites on the new functions: 49 tests passed. Not checked by it: `origin/main`'s `node-bit-writes` suite, an account change on screen with an extending write, how PostgREST reports `40001`, a restore against these calls.
- Trial results to file: #24 ran as written; no medium or high defect found, so its "worked if" is not met at this close. Parts 1 and 3 found nothing. Comment only, the issue stays open: its rule judges after two or three closes. Holds #23, #21 and #18: not met (nothing visible changed, no unattended run, no trial of an earlier phase taken on).
- Close gate (2026-12-24, on `docs: record the Phase 63 close review`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 8 warnings (baseline); `pnpm typecheck` pass; `pnpm test` 4476 passed (246 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1319 passed (51 files; under the hold file, let go after it).
- Production close (user approval, 2026-12-24 "ok"; plan archive, Production close). The agent ran each step with the connection read from `~/.config/griddo/production.env` inside a subshell (CLI 2.121.0), printing counts, names, dates and statuses only:
  1. Previous run (read-only, 10:43:13 UTC): the 2026-12-23 17:00 UTC job `succeeded`, and its target result `written` was read at the Phase 62 close (1 of 1, 0 failed); the status row now holds that close's own run of 01:12 UTC today, `written`. 0 targets created since. Kept pre-migration backup: the target's file of 2026-12-23, seen in the bucket with the read-only token; today's writes go only to 2026-12-24.
  2. `internal.dispatch_backups()` once (10:43:25 UTC): within 5 s 1 of 1 target `written`, 0 failed; the file of 2026-12-23 unchanged.
  3. Migration (10:43:38–10:43:41 UTC): the dry run listed only `20261050000000_extend_parent.sql`; `db push --skip-vault` applied it. Read-only check after: 30 versions, the latest `20261050000000`; the three functions have one signature each, the bodies of the local database (md5), owner `griddo_writer`, `security definer`, `search_path=""`, EXECUTE for `authenticated`, not `anon` or `service_role`; `griddo_writer` has no `create` on `public` or `internal`. Security Advisor (`--linked --type security --level info`, empty directory): 52 results, the same composition as before (39, 9, 1, 1, INFO 2).
  4. Hosted REST, without a sign-in and writing nothing: a call by the old arguments (`create_node`, `update_node`) and one with `p_extend_parent` find the function and are refused with `42501`.
  5. No Edge Function and no secret changed. Then the merge deploys the client; the short check signed in after it is the user's.
- Post-merge check (user, 2026-12-24, signed in on production): a create by quick add, a project's title edited and a card moved all work. The only console error came from the "iCloud Passwords" Chrome extension (`content_script.js`), not from the app.
