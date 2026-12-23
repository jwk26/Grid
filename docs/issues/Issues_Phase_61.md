# Issues — Phase 61: Launcher and quick add

Branch: phase-61/launcher-quick-add · Started: 2026-12-24
Session: `cd /Users/jwk/Documents/grid-phase-61 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`; the Phase 60 ledger has no gate watch to carry):
- Closes here, all in Task 292: Phase 60 mi-14 (all but the idea window), mi-17 and mi-29 (the `+` only; its other places stay deferred).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/grid.json` in the same commit.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 55 mi-1: a task that rewrites code carrying a Phase 55 React Compiler lint disable (among them the create Node and create Bit dialogs and `use-breadcrumb-reveal.ts`) removes it and checks that component in the browser.
- Phase 48 mi-5, Phase 55 mi-6 and Phase 60 mi-38 (a Bit card can cover part of the next cell): not fixed here; the pointer checks of Task 294 take it into account.

Phase 62 (db) is open beside this one, in `/Users/jwk/Documents/grid-phase-62`. Shared code: `src/components/layout/sidebar.tsx` and its test. Phase 62 took `scripts/visual-compare/maps/grid.json` out of its own plan at its start, so only this phase writes it. The phase that merges second takes `main`, runs `pnpm install`, reruns its full gate and checks a quick-add field opened in a centre cell of an empty Home.
Local Supabase: Phase 62 manages it and has already reset it once. This phase writes `/tmp/griddo-local-supabase.hold` (phase, task, time) when it hands a prepared window to the user and deletes it after the user's judgment; it seeds and prepares the window again right before handing it over.
Next.js: no advisory published since 2026-12-15 (read 2026-12-24), so Phase 59 is not created.

Workflow trial: #8 Trial one Opus run-task session with worker and expert subagents instead of an advisory session — rule: Tasks 291 to 295 each run in one `/run-task` session with the skill's `expert` reviews; the close counts the medium or high `Fix now` findings of the five Finish reviews that the task itself made, leaving out older defects — when: each task's Finish; the count at the close — by: close — worked if: the count stays near Phase 60's rate (5 over six tasks) and no medium or high defect turns up after acceptance.
Workflow trial: #16 run-task: Opus-written ledgers run five times longer — rule: in this ledger a `Work plan:` entry has about ten lines and names the plan's steps instead of restating them; each `Review` finding and each stage record takes one or two sentences; a session reads this header, its own task's section and the Open items of the other tasks, not the whole file — when: every ledger entry of Tasks 291 to 295 — by: working session — worked if: the five task sections average 15 KB or less, and neither the close nor a later task misses information it needed.
Workflow trial: #13 craft-docs: promote a large decision set in bundles, guided by a promotion map — rule: if Phase 62 is already closed, this close judges the trial over bundles 1 to 3: whether a decision changed during a bundle touched an already-planned later phase, whether every board scene is still assigned in PROMOTION_MAP, whether any rework came from something an earlier bundle settled too soon, and the user's view of the planning load; if Phase 62 is still open, it records this phase's part only — when: the close — by: close — worked if: no planned later phase had to change, no scene is unassigned, no such rework, and the user finds the planning load acceptable.
Workflow trial: #1 end-phase: carry new local config into the integration worktree before the cleanup — rule: compare `.env.local` of this worktree with the one in `/Users/jwk/Documents/grid` by names and value digests, add names only this copy has, ask about differing values, print no value — when: the close, after the merge and before the cleanup — by: close — worked if: any new name reaches the integration file, a differing value is asked about, and no value is printed (identical files: record "nothing to carry").
Workflow hold: #9 craft-docs: weigh a tool or framework major upgrade before it becomes a task — open since 2026-12-13 — if a major upgrade becomes necessary in this phase: stop, report it to the user as a scope change, and record the weighing before any task exists.
Workflow hold: #18 craft-docs: a trial carried into the next phase drops a rule of the last one — open since 2026-12-23 — if a `/craft-docs` run plans a phase that carries on a trial: compare that trial's rules one by one with the last phase's; not expected here.

Plan fixes at the start (user, 2026-12-24): Task 291 takes the offline toast's words from 상태-41, which the user had already set, so only the rolled-back create's row is missing from the table, and it reuses 공통-32 from `common.ts`; Task 292 and the register's `global-theme` row name the removed windows' width token instead of hidden-theme CSS, which does not exist.
Drift check (2026-12-24, `origin/main` `638d0e3d`): apart from those, the files, functions, copy rows and board scenes that the tasks name exist, and the behaviour the plan describes was read in the code. The board checkout `/Users/jwk/Documents/grid-final-board` is at `d32fc5f`.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `638d0e3d`, app lane): `git diff --check` pass; `pnpm test` 4047 passed (233 files); `pnpm lint` 0 errors, 9 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: Phase 62 owns the local database and is open, and the app lane runs it only at its close (CLAUDE.md, Local Supabase).

Overnight run (user, 2026-12-24): while the user sleeps this session goes on with Tasks 291, 292 and 294, in that order, without waiting at their stops: 294 moves before 293, whose chips stand in 292's unseen window. Every stop still gets its record; looks and words the user has not decided are built as recommended and marked [proposal]. Nothing is accepted, pushed or merged; each task ends at "Implemented, awaiting acceptance", in its own commits.

## Task 291 — One owner for creates, with its toasts

### Current state
- Status: In Progress
- Next: stage 2, the owner
- Open: none

### Log
- Work plan (revised after its `expert` review): four stages; every file is one the plan names unless marked (+).
  1. **Toasts and words.** The button without the line timer (`toast.tsx`), the copy rows and their 영문 확정, catalog specimens, `parts.json`; the 2 comparisons. User looks at or decides: the toasts, rendered, and three sentences the table lacks: the rolled-back create, its counted form, and a project's account limit (상태-42 speaks only of tasks).
  2. **The owner.** `use-create-item.ts` over plain functions, since an answer outlives its page: it returns an outcome, raises the create toast itself and leaves a refusal to its caller (a dialog's line, else a toast). `create-toast.ts`, `default-project-look.ts`, `Cells` (it joins the icon picker), the offline toast's language through `ReportOption` (the idea window's create too). (+) `createNode` takes an optional client-made `id`, as `createBit` does, for 열기 after an outcome found kept; `use-grid-actions.ts` passes it. (+) One function opens an item, for Task 292 too: through the Ideas page's leave question, the focus wish set only when it goes, with no opener when nothing had the focus; a press that did not go leaves the button usable. User looks at or decides: none.
  3. **The host.** `create-dialogs.tsx` in `providers.tsx`, fed by a request in `quick-capture-store.ts` (kind, title, a parent or "ask" with a preselected one, cell, the page it was made on). It closes when the path or `?bit=` changes or the target Node is unavailable (a read still pending is not), and an account change or its unmount clears the request; the same reset closes the idea window, which reopens over another account today. The forms mount per request, which removes their two lint disables (Phase 55 mi-1); the Node list stays read outside them, so a preselected parent is not lost. The task title takes 200. User looks at or decides: none (same look, compared before and after).
  4. **The idea request.** Its own field in `triage-store.ts`, ended by any other path (watched by an always-mounted component) and by an account change; dropped when the idea's own row is no longer live. On the Ideas page it acts as a press in the list does: a lock or a removal in progress skips it, an open editor saves first and stays, an Add draft asks. On arrival it replaces a waiting removal. The idea's row takes the focus, or its context when the row is hidden. User looks at or decides: none.
  Verification: a failing test first in stages 2 to 4, the review's six cases among them; both real dialogs in the host, with a Node list that arrives late; then the plan's browser list and the full gate. Back with a dialog opened on Trash is a host test here, since Trash's `+` is off until the launcher (Task 292 checks it in the browser). Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (`expert`, work plan): 6 fix now (2 high: 열기 on the Ideas page dropped an Add draft, 보기 an open edit; 4 medium), all taken into the plan above; its notes too.
- Decision: go-ahead on the work plan (user, 2026-12-24).
- Decision: stage 1 accepted at the first look, with 알림-13 to 알림-15 and the English of the moved rows (user, 2026-12-24).

### Checkpoint
- Changed (stage 1): the toast helper (a button without the line timer), the create rows in both languages, the copy table (three new rows, 알림-13 to 알림-15), the parts catalog and its comparison map.
- Verified: tests of the copy table, rows and helper; typecheck; lint; the 2 comparisons (left: the Undo that is not built, font names and 1px differences every toast has); 1024 wide without overflow; forced colours with the button focused.
- Please check: the look of the create toasts and the sentences ① create failed, ② several failed, ③ project limit; the English of all.
