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

## Task 315 — The task window

### Current state
- Status: Implemented, awaiting acceptance
- Next: Task 315 acceptance: the user's look, which has not been yet. The window is prepared: http://localhost:3068/grid/364784d2-da88-4749-b3f4-295a77b3b8ac?bit=2a644bf1-b1e5-4c5f-abf9-a991c30b6a1c, 1920×960, a new demo guest, no forced state; the hold file was let go for Phase 69, which does not reset until the look. `/advise 315` is done
- Open: MI-1, MI-2 and MI-3 (both fixed, for the user to close), MI-4

### Log
- Phase 69 is open since 2026-12-26 (worktree `grid-phase-69`): the hold file is taken for every use of the local database and let go right after, with a new seed each time.
- Work plan:
  - **Frame.** `bit-detail-popup.tsx` stays its own element: a Radix modal would block the launcher over it. It gets `data-kind="task"`, `RedrawnScreen`, a `Tab` loop, and the focus on every opening. The opener gets it back, else the task's cell, remembered first (mi-7); an unavailable task leaves no wish (mi-8). Focus that the page behind takes comes back; toasts, menus and the launcher keep theirs. The veil gets `ItemWindow`'s press guards.
  - **Title** (new `editable-title.tsx`, steps too). At rest a button; pressed, a field that grows to a maximum height, then scrolls. `Enter` leaves the focus on the button. It folds once the press that left it has ended, and the calendar is placed after that. `cut-title-tooltip.tsx` opens in this window and judges by height. The description's draft goes, the title's rules stay. Over 200 it stays open with 만들기-34; closed so, a toast names it.
  - **Date row.** `variant="window"`; a typed time is a draft, sent once when its small window closes, also with the task window; a finished choice ends the draft (by touch it comes first). `date-picker-place.ts`: compact under the button where 1024 has no room beside. Today's question stays.
  - **Parent's pill.** Its date, coloured as its card (none once all is done), focusable for its tooltip.
  - **Steps** (`chunk-pool.tsx`, `chunk-item.tsx`). Only the list scrolls. `Enter` empties the field at once, not over 200; a refused text comes back if the field is still empty, and a toast names it and an account limit; after an unknown outcome it does not (알림-16). A new step's order is the last one's plus 1 (today the count, which can repeat after a delete); a reorder waits for steps on their way. The Grid's mouse and key sensors, a touch sensor, a lifted copy, spoken title and place. After a delete the focus, if still on that row, goes to the next step's title, else the field; a double click deletes one. An `Esc` that ends a composition ends nothing else (mi-39).
  - **Also:** `parts.css`, `create-refusal.ts`, `use-chunk-actions.ts`, `use-bit-detail.ts`, copy resources, `ko-copy.tsv`, `maps/grid.json` (the menu scenes too), SPEC, DESIGN_TOKENS.
  - **Stages.**
    1. Frame, focus, title, date row; failing tests first; `expert`, medium. User looks at or decides: none.
    2. Steps; failing tests first; `expert`, high (stores and deletes). User looks at or decides: none.
    3. Look measured on the board, copy, maps, 5 comparisons, `b5-title` by eye, documents. User looks at or decides, at Finish (PLANNING_STANDARD §5.4): the window, and words without a 확정, new ones included (a step's drag, no priority, the step limit).
  - **SPEC's words that change with this go-ahead:** `Esc` in an empty new-step field closes the window; dropping typed text leaves the focus in place (that field, or that step's title), not on the window; the parent's pill has no colour once all is done.
  - **Verify:** the plan's list. In the browser, not jsdom: tooltip, heights, the calendar after a title edit, a time by touch. Back on the production build; full gate; `expert`, high, at Finish.
  - **Learnings:** React Patterns, Radix UI, dnd-kit, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 8 fix now, all taken into the plan; the notes too, but for two left as they are: `Esc` closes an open tooltip first, and a day changed in another tab while a time is typed is overwritten.
- Decision: go-ahead on the work plan, with its three changes of SPEC's words (user, 2026-12-26).
- Stages 1 and 2 were built and are reviewed together: the button `New` went with the frame, and only the new field for a step takes its place.
- Review (stages 1 and 2): 5 fix now, all fixed: by touch a tap was lost, or a replaced time sent, as the title or the small window closed under it (the create window's own wait had the same cause and uses the new `use-press-over.ts`); the deadline question left the focus on nothing; a step typed at the list's end went under its edge; an order with a refused step was sent. Of 6 notes 5 fixed, among them an order that a step added or deleted meanwhile made fail.
- MI-1 [Open]: a task opened on the Ideas page or the Calendar by its address (or reloaded there) leaves the focus on nothing when its window closes (low; review of stages 1 and 2) — cause: those pages have no stop to give it to — fix: proposed for the 아이디어 phase and the Calendar phase, which redraw them.
- Review (Finish): 2 fix now, both fixed: ⌘K over the window left the focus behind the launcher; the calendar hung far under its button when a long title folded in a window at its greatest height. Notes fixed: a step added while a new order is on its way was not shown; a false toast after a delete.
- Review (fixes, first): 2 fix now, both fixed: the false toast was still there; the waiting step was out of sight in a list that scrolls.
- Review (fixes, second): 1 fix now, MI-2. Notes: MI-3; after a delete whose answer is lost, two untrue toasts (low); an over-long text goes without a word when the window closes before its step's delete is refused (low).
- MI-2 [Open]: when a step that waited for a new order takes its place, the list jumps to its end though the user has scrolled up, edits or drags another step meanwhile; a drag then lands in the wrong place (medium, on a slow connection) — cause: the second scroll in `chunk-pool.tsx` — fix: proposed, scroll then only when the list still stands at its end and nothing is dragged.
- MI-3 [Open]: of two steps that wait, or one while the next is typed, the connection's loss drops one without naming it (low to medium) — cause: an offline refusal names no text (`reportCreateRefusal`) — fix: proposed, a toast that names the step when its text cannot go back into the field.
- Question to the user: the second review of the fixes still has a fix-now item, so `/run-task` stops here. Recommended: fix MI-2 and MI-3 and have those lines reviewed once more. Trade-off: one more round of about the last one's length, against a known fault that shows only on a slow connection.
- Decision: MI-2 and MI-3 are fixed now, with a third review of those lines (user, 2026-12-27).
- MI-2, MI-3: fixed; the third review confirmed both. Its one fix-now item was a line added beside them (a delete without an answer), which went out again: the code is as reviewed before.
- MI-4 [Open]: when a step's delete loses its answer, the toast says that the step is still there though it can be gone, and a typed over-long title of that step gets a second, untrue toast (low) — cause: `deleteChunk` in `supabase-store.ts` gives no verdict after the read, as `promoteBitToNode` does — fix: proposed for a later task that works in the store, since this one does not.
- Review (advisory, 2026-12-27, Finish): approve with changes. Apply: MI-4 is fixed in Task 317, not in an unnamed later task; before the acceptance, 열기 on a toast and the window's motion under reduced motion are checked in the browser, since neither was (the Checkpoint's "every way in and out" says more than was run); the board comparison's server (port 8278) is stopped after the user's look. Not applied: none.
- Decision: MI-4 is fixed in Task 317, which edits `supabase-store.ts` already: `deleteChunk` gets its own verdict after the read, as `promoteBitToNode` has, and `handleDelete` follows it (user, 2026-12-27).
- Decision: the English of 할일창-5 ("The parent project's due date. Pick a later one and you'll be asked whether to adjust it too.") and of 할일창-14 ("↵ Add") is settled as written (user, 2026-12-27).
- Advisory items, run in a browser of their own on 2026-12-27: 열기 on a toast opens the task with the focus in its window, and `Esc` gives it to the task's card, from Home and over another open task window, whose half-typed title is saved. Under reduced motion the window slid up 16px; it only fades in now (`bit-detail-popup.tsx`, checked again after the change). MI-4 is in Task 317's plan entry. The comparison's server stops after the look.

### Checkpoint
- Changed: the task window (`src/components/bit-detail/`), the date picker's place, the wait for a press (`use-press-over.ts`, in the create window too), the tooltip of a cut title, the copy resources and table, `maps/grid.json`, SPEC and DESIGN_TOKENS.
- Verified: the full app-lane gate (5326 tests, run again after the last change; the runs beside lint and typecheck once passed time limits in the two watched files). Compared with the board: `task/default` `open`, `empty`, `adding`, `reorder`, `long` at 1920×960 = 5, and `b5-title` 2 by eye. In the browser: opened from the card by click and by key, the Calendar, a toast's 열기, the launcher and its address; closed by `Esc`, a press outside, Back on the production build and a trash in another tab; reduced motion; `Tab` and `Esc` in each layer, Hangul composition, touch emulation, 1024×768 and 1024×640, forced colours, English, the Calendar and the edit window.
- Kept differences: greys by `DP-VIS-01`; 일주일 뒤; a `×` on the date and on the time; the seed's dates, and with them the parent's colour; one more step with a time.
- Please check: the window at rest; a long title at rest, on the pointer and while edited; 22 steps with the cue; steps typed in a row; a step dragged; the words without a 확정 (할일창-6, 16, 17, 42, 59 to 64, 공통-18, 공통-36, 알림-22, and the English of 할일창-5 and 14).
- Decided without asking: a task without a priority shows 중요도 없음 — undo: 할일창-59; the parent's pill is a Tab stop, for its tooltip — undo: `tabIndex` in `parent-due.tsx`; after a delete the focus goes to the next step's title — undo: the effect after `focused` in `chunk-pool.tsx`.
- Unresolved: MI-1, MI-4; low: the list can still move by up to one row for a user who scrolled up less than that; an over-long text goes without a word when the window closes before its step's delete is refused; a waiting step's row looks usable but is not.
- Not checked: "Touch was Chromium emulation only, not a real device or Safari"; "what a screen reader actually says"; "the 15-second timeout (I used an aborted request instead)"; "touch and keyboard drags during placement".
- Lesson: a rule about who may hold the focus, changed for one layer, broke another → open every layer over the window by key after each change of it. By touch the release comes before the focus change and the click → test a tap in that order, not as a mouse press with another name.
