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

## Task 309 — The comparison maps' days, and a project on Home with a deadline

### Current state
- Status: In Progress
- Next: the full gate and the Finish review
- Open: mi-1, mi-2

### Log
- Work plan:
  - **Stage 1, the comparison tool's days.** User looks at or decides: none.
    - `plan.ts` and its test: two pure rules, the day a number of days from now in the run's time zone, and how many months the picker must turn to it. Tested on 30 and 31 December and 2 January.
    - `run.mjs`: a step `{ "day": 1 }` turns the open picker to that month and presses the day that is not dimmed, in `outline` too. A step it does not know stops the run.
    - `maps/grid.json`: the nine scenes that pick a day. Eight take tomorrow, as the board does; `create-due-conflict` takes 17 days from today, three after 사이트 개편's deadline (14 days after the seed), as the board does. So `board-data.js`, which Phase 66 edits, stays as it is.
    - The date button and the picker's days (today, chosen, outside, the rest) get entries of kind `item`: a date's text and place count as data, a wrong colour still as a colour. All 16 scenes with `item-pill` get the date entry. Known differences: the width of a date, what stands beside it, today dimmed on a month's last day, a month of six weeks.
    - `maps/README.md` tells the step. `expert` (medium).
  - **Stage 2, a project on Home with a deadline.** Failing tests first. User looks at or decides: none (no new look).
    - `item-form.ts`, `item-window.tsx`: `hasDeadline()` goes, and with it the second argument of `valuesOf()`. Tests: the ones that say Home has none are turned round; made, edited and cleared on Home, the toggle with a date, a late date without a question, a task later than its Home project with the question naming it.
    - `use-calendar-data.ts`, `use-global-urgency.ts`: `level !== 0` becomes `systemRole === null`. Both old tests are turned round, with complete rows; week, month, the dot, the built-in Nodes left out.
    - mi-1 for projects, `use-dnd.ts` (not in the plan's list): a project without a date, dropped on a day, gets it all day.
    - mi-2, `use-calendar-data.ts`: the month gives the items of every day it draws.
    - The Calendar's press, drop and `×` need nothing else, by reading; tests hold them for a Home project.
    - Documents: SCHEMA `nodes.deadline`, All calendar items, Global urgency; SPEC Fields, `/calendar/weekly`, `/calendar/monthly`; Phase 64 mi-4 in `Issues_Deferred.md` keeps the built-in Nodes alone.
    - `expert` (high: it writes user data).
  - **Until Task 310, on this branch only:** a Home project with everything done still counts for the dot.
  - **Verify.** Focused tests and `typecheck`; the nine scenes, 0 failed steps; with the hold file, in the isolated browser at 1920×960 and 1024×768, Korean and English: each line of the acceptance, the drop from the pool and on another day in both views, `×` in the week (the month has none; there a press opens the day's list, whose row opens the Grid), the dot with a seeded guest whose other deadlines are cleared first; the app-lane gate; `expert` at Finish (high). The user's look at Finish: 마감일 on Home, and a project made there on its day in both views.
  - Learnings: React Patterns, Visual Verification, Testing.
- mi-1 [Open] (medium for a project, low for the rest; older; by reading): an item without a date dropped on a day of the Calendar gets that day at 00:00 as a time, not all day, though SPEC says "on a day" — cause: `use-dnd.ts` sends `deadline` without `deadlineAllDay` — fix: projects in this task, if the user agrees; tasks, steps and items with a time proposed for the Calendar phase, beside Phase 60 mi-16, since all day also changes what is later than its parent.
- mi-2 [Open] (medium, older; by reading): the month draws the days of its neighbours without their items, so on 26 December a project due in a week is not in view, and a drop on such a day vanishes — cause: `monthlyItems()` keeps only the shown month — fix: in this task, if the user agrees.
- Review (work plan): 1 mi-1's reason to wait did not hold for projects (medium, fix now) → in the plan; 2 the month's neighbouring days are empty (medium, fix now) → mi-2; 3 the date button lost in seven scenes (medium, fix now) → all 16; 4 widths and places are not data (medium, fix now) → kind `item`, the rest known; 5 an old test that stays green (medium, fix now) → turned round; notes → in the plan.
- Decision: go-ahead on the work plan, with mi-1 for projects and mi-2 fixed in this task (user, 2026-12-26).
- Review (stage 1): 1 the date button's place was not compared (medium, fix now) → fixed; 2 a step with two actions lost one without a sign (medium, fix now) → fixed, the run stops; 3 two dates of the question and the month's name not listed as data (medium, fix now) → fixed; notes: the README's known differences, warnings of five scenes → fixed; "`create-due-conflict` compares the board's 오후 5:00 with `main`'s empty 시간" (low, older) → open; "turning the picker has no unit test" (low) → open, the run turns it.
- Review (stage 2): 1 a project with a time loses it when dropped on a day (medium, fix now) → the question below; notes (all low): the week missed Sunday's last hour when the clocks go back, no test of that → fixed; the Calendar drop named in SCHEMA Hook 2, the plan's list, a comment → fixed; "the neighbouring months' items are drawn faint" and what is left of mi-1 → a deferred row at the close of the task; "Two quick drops can leave 00:00 as a time" → open.
- Verified on screen (stage 2): each line of the acceptance, drops from the pool, on another day and back in both views, `×`, the question naming the Home project, the dot on and off with one Home project; English at 1024×768.
- Question (2026-12-26): should a project that has a time keep it when it is dropped on another day? Today 17:00 becomes 00:00, on Home too from this task. Recommended: yes, as another day keeps the time in the windows. It replaces, for projects, the go-ahead's "items with a time wait for the Calendar phase", whose reason (the parent's date) does not hold for them: the parent is not looked at in this drop. Tasks and steps still wait.
- Decision: a project dropped on another day keeps its time; tasks and steps wait for the Calendar phase (user, 2026-12-26). Reflected in SPEC, `/calendar/weekly`.
