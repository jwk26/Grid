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
