# Issues — Phase 67: Cards

Branch: phase-67/cards · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-67 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 310: Phase 55 mi-4 and mi-7, Phase 57 mi-7.
- Closes in Task 312: ISSUE-20-02, Phase 60 mi-6 (its project card part in Task 311).
- Task 312 closes only the width of Phase 48 mi-5, Phase 55 mi-6, Phase 60 mi-38 and Phase 65 mi-8. The cells that a card covers stay open until the Bit span, so the four rows stay in `Issues_Deferred.md`, reworded to what is left (user, 2026-12-26; plan, Task 312).
- Closes in Task 313: Phase 60 mi-18, Phase 65 mi-14.
- Closes in Task 314: Phase 61 mi-11 and Phase 65 mi-6, both as they are (user, 2026-12-25); Phase 65 mi-5, mi-7, mi-9, mi-10 and mi-11.
- Closes in part, the row then names what is left: Phase 57 mi-4 (the cards, Tasks 311 and 312), Phase 57 mi-9 and Phase 60 mi-24 (the two move questions, Task 313), Phase 64 mi-3 (the cards, Tasks 311 and 312), Phase 64 mi-4 (a project of Home, Task 309; the built-in Nodes in the pool stay).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 65's close review found a medium defect in Task 305 after its acceptance (fixed, `4017ae4f`): `/advise 309` is recommended before Task 309 is accepted.
Gate watch: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인") and `hierarchy-explorer.test.tsx` ("defines fixed geometry…") each passed their 5 seconds once on a loaded machine (Phase 65 mi-12, closed as it is). A failure is compared with these by name, then run again alone.

No other phase is open. Phase 66 (db) may open beside this one: no shared file in `src/` or `supabase/`; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database and let go right after it; this phase seeds each time it takes the file (plan, "One local Supabase, one hold file").
Next.js: no advisory published since 2026-12-15 (read 2026-12-26), so Phase 59 is not created.
Workflow trials and holds: none. The one open finding, #9, is met only in a `/craft-docs` run.

Drift check (2026-12-26, `origin/main` `a30ac228`): the main files, functions, copy rows and the 11 board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. One plan fix (user, 2026-12-26): Task 310 may take the removed overlay's name out of a comment in `src/lib/db/write-errors.ts`. The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-5` at `3aabf08` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `a30ac228`, app lane): `git diff --check` pass; `pnpm test` 4917 passed (259 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).
