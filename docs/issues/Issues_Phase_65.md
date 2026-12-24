# Issues — Phase 65: Create and edit windows

Branch: phase-65/create-edit-windows · Started: 2026-12-24
Session: `cd /Users/jwk/Documents/grid-phase-65 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`; the Phase 63 and 64 ledgers have no gate watch to carry):
- Closes in Task 303: Phase 3 Issue 5, Phase 55 mi-2, Phase 61 mi-5, the create part of Phase 61 mi-6, Phase 64 mi-5 (the Create Bit dialog, which stays for a task without a parent, goes in Task 304).
- Closes in Task 304: Phase 55 mi-3, Phase 61 mi-8. Phase 60 mi-24 for the new deadline question only; the older questions keep their row.
- Closes in Task 305: Phase 60 mi-35, and the Edit Node dialog's part of Phase 55 mi-1.
- Phase 60 mi-34, the create and edit part, over the three tasks: a button that waits keeps the focus when its action is refused. The account and backup dialogs keep their row.
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.

Work-plan reviews: the repairs of the flow review's third pass were not reviewed again (`docs/reviews/phase-63-65-flow-review.md`, "After pass 3"). The `expert` review of each work plan also checks that they are in it: N3 in Tasks 303 and 304, N4 and L9 in Task 304, L11 and L12 in Task 305.
No other phase is open, so the hold file (`/tmp/griddo-local-supabase.hold`) is not needed; if a DB-lane phase or Phase 59 opens beside this one, its rule holds again (plan, "One local Supabase, one hold file").
Next.js: no advisory published since 2026-12-15 (read 2026-12-24), so Phase 59 is not created.

Workflow trial: #24 end-phase: no review of what the close itself changes, nor of the seams between tasks — rule: the close runs the `expert` review of `end-phase/references/close-review.md` and writes for each finding its severity, the part (1 to 4) it came from and the task whose code it is in, or "nothing found" — when: the close, before the full gate — by: close — worked if: it finds a medium or high defect that no task review reported; a part that finds nothing is named. This is the third close with the rule (Phases 63 and 64 found no medium or high defect, and parts 1 and 3 nothing of the phase), so the result also says which parts to drop or narrow.
Workflow trial: #18 run-phase: a trial carried into the next phase drops a rule of the last one — rule: the #24 line above is compared with that of `Issues_Phase_64.md`, rule by rule: the review, the severity, the part, the task, "nothing found" and the moment are all kept; none is changed or dropped; the last sentence is added — when: the start (done) and the close — by: start, close — worked if: no rule of the Phase 64 line turns out to be missing by the close.
Workflow hold: #21 run-task: rules for an unattended night run — open since 2026-12-24 — if the user asks for an unattended run: follow `run-task/references/unattended.md`; each task here builds on the screen of the one before, so at most one task runs in a night.

Drift check (2026-12-24, `origin/main` `72a05caf`): the main files, functions, copy rows and board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. Two plan fixes (user, 2026-12-24): Task 303 names 공통-35, Task 304 names Phase 60 mi-24. The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-4` at `956ef7a` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `72a05caf`, app lane): `git diff --check` pass; `pnpm test` 4733 passed (253 files); `pnpm lint` 0 errors, 8 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).
