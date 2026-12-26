# Issues — Phase 68: Task window and the pulling window

Branch: phase-68/task-window · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-68 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 315: Phase 60 mi-33 (with the description field) and mi-39, Phase 64 mi-7 and mi-8.
- Closes in Task 316: Phase 65 mi-4; the gap after a cut name in the two questions (Phase 67, Task 313 Checkpoint).
- Closes in Task 317: Phase 66 mi-3.
- Closes in Task 318: Phase 67 mi-21.
- Closes in part, the row then names what is left: Phase 57 mi-4 (the window's title, Task 315), Phase 67 mi-18 and mi-20 (the task window, Task 315), Phase 65 mi-1 (the task window in Task 315, the path in Task 317: then closed), Phase 57 mi-9 and Phase 60 mi-24 (the task window in Task 316, the path in Task 317; the Calendar stays).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 55 mi-1: a task that rewrites a component with a disabled lint rule removes the disable and checks the component in the browser. `BitDetailPopup` is not compiled by the React Compiler because of a `try` with a `finally`; `ItemWindow` because of a disabled `exhaustive-deps`.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 67's close review found a medium defect in Task 313 after its acceptance (fixed, `be987275`): `/advise 315` is recommended before Task 315 is accepted.
Gate watch: each failed or passed its time limit once on a loaded machine and passes alone: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact"). A failure is compared with these by name, then run again alone.

No other phase is open. Phase 69 (db) may open beside this one: `docs/` is the only shared part; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: the hold file `/tmp/griddo-local-supabase.hold` is not needed while Phase 69 is not open. Each session looks for a `phase-69/` branch (`git branch -a`) and for the file before it uses the local database; once Phase 69 is open, the file is taken for every use and let go right after it, and this phase seeds each time it takes it (plan, Phase 69 "Lanes and phase waits").
Next.js: the installed 16.5.1 is outside the range of every advisory read on 2026-12-26 (none published after 2026-11-19), so Phase 59 is not created.
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if this phase gives the project browser tests: the check of such a defect stays there as a test

Drift check (2026-12-26, `origin/main` `fdcc5e3f`): the main files, hooks, store options, copy rows, seed items and board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. Two plan fixes (user, 2026-12-26): Task 317 and the register name `date-first-deadline-picker.tsx`, whose older form writes a time at each digit and opens on today's month; "Next Numbers" counts Phase 67 (187 tasks, 37 archives). The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-5` at `3aabf08` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `fdcc5e3f`, app lane): `git diff --check` pass; `pnpm test` 5268 passed (280 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).
