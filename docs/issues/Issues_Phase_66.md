# Issues — Phase 66: Deadlines inside pulled in the same save, the demo seed

Branch: phase-66/pull-deadlines · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-66 && claude --model opus --effort high`
Carried over (`Issues_Deferred.md`):
- Closes in Task 307: Phase 62 mi-1 (the `GRID_FULL` branch of `ensureSystemNodes`).
- Closes in part in Task 307: Phase 63 mi-1, for `update_bit()` only; the row then names what is left (`internal.lock_tree()`, `internal.lock_purge()`).
- Phase 56 mi-1: Task 307 changes the locks of `update_node()` and `update_bit()`; it checks that `p_pull` does not make the deadlock with `set_favorite` worse. `set_favorite` still has no production caller.
- Phase 53 mi-4 ("a phase that raises the account limits applies per-table staging first") is not met: Task 308 raises the guest limits only, a guest is no backup target, and a real account's limits stay.
- Phase 62 mi-3: some backup and restore tests build file dates from the current UTC day; a run across 00:00 UTC (09:00 in Korea) can fail. Run the suite again before looking for a cause.
- Phase 65's close review found a medium defect in Task 305 after its acceptance (fixed, `4017ae4f`): `/advise 307` is recommended before Task 307 is accepted.
- For the production close, the state after the Phase 63 close (2026-12-24; no migration since): 30 migrations, the latest `20261050000000`; Security Advisor `--type security --level info` 52 results (39, 9, 1, 1, INFO 2); 1 backup target; Supabase CLI 2.121.0. The steps and commands are in the Phase 63 ledger, Close.
Gate watch: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인") and `hierarchy-explorer.test.tsx` ("defines fixed geometry…") each passed their 5 seconds once on a loaded machine (Phase 65 mi-12, closed as it is). A failure is compared with these by name, then run again alone.

Phase 67 (app) is open beside this one, in `/Users/jwk/Documents/grid-phase-67`. The files that the two phases' tasks name in `src/` and `supabase/` do not overlap; Phase 67's Task 310 edits one comment in `src/lib/db/write-errors.ts` (user, 2026-12-26), a file that no task here names. The phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (reset, suite, browser check, `expert` review that uses the app) and let go right after it. Once Phase 67's close has run `pnpm test:db`, this phase resets before it uses the database again (plan, "One local Supabase, one hold file").
Next.js: the installed 16.5.1 is outside the range of every advisory read on 2026-12-26 (the eight updated last, none published after 2026-11-19), so Phase 59 is not created.
Workflow trials and holds: none. The one open finding, #9, is met only in a `/craft-docs` run.

Drift check (2026-12-26, `origin/main` `a30ac228`): the functions, files, store options and test suites that Tasks 307 and 308 name exist, and the code behaves as the plan describes where it was read; no plan fix. The latest text of `update_node()` is in `20261050000000_extend_parent.sql`, of `update_bit()` and `promote_bit_to_node()` in `20261037000000_delete_my_account.sql`, of `internal.demo_seed()` and `internal.copy_demo_seed()` in `20261038000000_demo_seed.sql`, of `internal.account_limit()` in `20261040000000_lower_account_limits.sql`. The board's 집 구하기 (`src/archive/Archive52.tsx`, `HUNT`) holds 5 projects, 13 tasks and 10 steps, as the plan says; with it the seed's 87 Nodes and 267 Bits become 92 and 278. The board checkout `/Users/jwk/Documents/grid-final-board` is clean at `d32fc5f`.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `a30ac228`): `git diff --check` pass; `pnpm test` 4917 passed (259 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1319 passed (51 files; under the hold file, let go after it).
