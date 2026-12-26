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

Baseline gate (2026-12-26, `origin/main` `fdcc5e3f`): `git diff --check` pass; `pnpm test` 5268 passed (280 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1469 passed (52 files; under the hold file, let go after it).
