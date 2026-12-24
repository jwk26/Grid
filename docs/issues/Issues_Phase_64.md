# Issues — Phase 64: Project icons and colours, the idea window

Branch: phase-64/icons-idea-window · Started: 2026-12-24
Session: `cd /Users/jwk/Documents/grid-phase-64 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`; the Phase 61 and 62 ledgers have no gate watch to carry):
- Closes here: Phase 61 mi-14 (Task 300); Phase 60 mi-14 (what is left of it) and mi-26, ISSUE-16-02, and the idea window's part of Phase 61 mi-5 and mi-6 (Task 302). The create dialogs' part of those two stays for Phase 65.
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 61 MI-1, a medium defect of an accepted task (295) found at the close: `/advise 300` is recommended before Task 300 is accepted.

Phase 63 (db) may open beside this one; it was not open at the start. No shared file in `src/` or `supabase/`; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database and let go right after it; this phase seeds each time it takes the file (plan, "One local Supabase, one hold file").
Not chosen yet (no record in the DECISION at the start): the 2×2 icon (Task 301), the refusal line and the words that the copy table lacks (Task 302). What is still not recorded when its task starts is shown at that task's stage.
Next.js: no advisory published since 2026-12-15 (read 2026-12-24), so Phase 59 is not created.

Workflow trial: #23 run-task/expert: a review request names its limits — rule: in Tasks 301 and 302 every `expert` review of a visible change may use its own browser on the dev server that the request names; no reviewer resets, migrates or writes to the database directly; what a reviewer could not check stands in that task's Checkpoint — when: every `expert` review of a visible change — by: working session — worked if: those reviews used the browser, none wrote to the database directly, and the Checkpoints name what was not checked.
Workflow trial: #24 end-phase: no review of what the close itself changes, nor of the seams between tasks — rule: the close runs the `expert` review of `end-phase/references/close-review.md` and writes for each finding its severity, the part (1 to 4) it came from and the task whose code it is in, or "nothing found" — when: the close, before the full gate — by: close — worked if: it finds a medium or high defect that no task review reported; a part that finds nothing is named, so that it can be narrowed after two or three closes.
Workflow hold: #21 run-task: rules for an unattended night run — open since 2026-12-24 — if the user asks for an unattended run: follow `run-task/references/unattended.md`, and start it only once Phase 63 is closed (plan, Lanes and phase waits).
Workflow hold: #18 run-phase: a trial carried into the next phase drops a rule of the last one — open since 2026-12-23 — if this phase takes on a trial that an earlier phase ran: compare its rules one by one with that phase's ledger header and name each one changed or dropped, with the reason.

Drift check (2026-12-24, `origin/main` `caaed44b`): the main files, functions, copy rows and board scenes that the tasks name exist, and the code behaves as the plan describes where it was read; no plan fix. The board checkout `/Users/jwk/Documents/grid-final-board` is clean at `d32fc5f`.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `caaed44b`, app lane): `git diff --check` pass; `pnpm test` 4399 passed (245 files); `pnpm lint` 0 errors, 8 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).
