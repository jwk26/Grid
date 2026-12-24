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
- Status: In Progress
- Next: Finish: the full gate, then the `expert` review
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
- Phase 56 mi-1, this task's answer: no deadlock of two calls was found between the new edit and a production function. One of three calls becomes possible for a project's edit with the argument (a move of the project, a trash of the parent, this edit), as today for a task's move; it needs a second pass of `lock_tree()` or of a position call, which this task does not change. Beside it, both older than this task: a position call that waited on the Node's own move can write to a parent it never locked, and one that waited on a restore can hold no lock, in which case a move with `true` could set back a parent's later date.
