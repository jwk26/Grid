# Issues — Phase 68: Task window and the pulling window

Branch: phase-68/task-window · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-68 && claude --model opus --effort medium`
Carried over (`Issues_Deferred.md`):
- Closes in Task 315: Phase 60 mi-33 (with the description field) and mi-39, Phase 64 mi-7 and mi-8.
- Closes in Task 316: Phase 65 mi-4; the gap after a cut name in the two questions (Phase 67, Task 313 Checkpoint).
- Closes in Task 317: Phase 66 mi-3.
- Closes in Task 318: Phase 67 mi-21.
- Closes in Task 334: mi-10 of this phase (user, 2026-12-28).
- Closes in part, the row then names what is left: Phase 57 mi-4 (the window's title, Task 315), Phase 67 mi-18 and mi-20 (the task window, Task 315), Phase 65 mi-1 (the task window in Task 315, the path in Task 321, before Task 317: then closed), Phase 57 mi-9 and Phase 60 mi-24 (the task window in Task 316, the path in Task 317; the Calendar stays).
- Phase 57 mi-1: a task that moves or renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit.
- Phase 55 mi-1: a task that rewrites a component with a disabled lint rule removes the disable and checks the component in the browser. `BitDetailPopup` is not compiled by the React Compiler because of a `try` with a `finally`; `ItemWindow` because of a disabled `exhaustive-deps`.
- Phase 48 mi-3 (`next dev` shows a blank page after a browser Back): browser checks that use Back run on the production build.
- Phase 67's close review found a medium defect in Task 313 after its acceptance (fixed, `be987275`): `/advise 315` is recommended before Task 315 is accepted.
Gate watch: each failed or passed its time limit once on a loaded machine and passes alone: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact"). A failure is compared with these by name, then run again alone.

No other phase is open. Phase 69 (db) may open beside this one: `docs/` is the only shared part; the phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: the hold file `/tmp/griddo-local-supabase.hold` is not needed while Phase 69 is not open. Each session looks for a `phase-69/` branch (`git branch -a`) and for the file before it uses the local database; once Phase 69 is open, the file is taken for every use and let go right after it, and this phase seeds each time it takes it (plan, Phase 69 "Lanes and phase waits").
Next.js: the installed 16.5.1 is outside the range of every advisory read on 2026-12-26 (none published after 2026-11-19), so Phase 59 is not created.
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if this phase gives the project browser tests: the check of such a defect stays there as a test

Unattended run (user, 2026-12-27): Task 320, then 321 (this ledger holds the choices of Task 321)

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 321 | The words 이번 주말 · 다음 주말 · 달력에서 고르기… (This weekend · Next weekend · Choose from calendar…) | The date button of any task | `ko-copy.tsv` 공통-44, 공통-45, 만들기-114 and the two copy resources |
| 321 | The row that is set, a day or a time, in the selection colours | The date button of a task due tomorrow | `[data-checked]` of `suggestion-rows` in `parts.css` |
| 321 | Beside the path, the question about a typed time comes half a second later when a press closed the small window, since that press may leave the Grid | Type a time beside the path, then press an empty cell | `LEAVE_WAIT_MS` in `breadcrumb-deadline.tsx` |
| 321 | After the path's question the focus goes to what had it, else the chip; after a clear it stays in the small window (changed in Task 317) | — | `giveFocusBack` there |
| 321 | Colours on the Grid's cards: no (user, 2026-12-27) | — | — |

Unattended run (user, 2026-12-27): Task 318

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 318 | A date that left nothing later inside when it was chosen is asked about at 저장 when something is later by then; `×` gives the item its own date back | Two devices | the `askInside` line of `submit` in `create-dialogs.tsx` |
| 318 | When an earlier save of the item is refused under its reopened window, the pulling question is asked anew, everything checked | A slow connection | the version check beside `followStart` there |
| 318 | A time typed and a project chosen by one press: both are judged, the project first; `×` takes the time alone back | 할 일 수정, 변경 open | `time` of `Question` there |
| 318 | A save closed while it still reads sends nothing when the item was changed since; the edit's failed toast tells it | A slow connection | `isOpen` in `use-edit-item.ts` |
| 318 | A fault of Task 317 fixed: over the edit window the pulling window could open without the focus | Type a time, press 저장 slowly | `onOpenAutoFocus` in `pull-window.tsx` |

Unattended run (user, 2026-12-28): Task 334

| Task | Choice | Where to see it | Undo |
|---|---|---|---|

Drift check (2026-12-26, `origin/main` `fdcc5e3f`): the main files, hooks, store options, copy rows, seed items and board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. Two plan fixes (user, 2026-12-26): Task 317 and the register name `date-first-deadline-picker.tsx`, whose older form writes a time at each digit and opens on today's month; "Next Numbers" counts Phase 67 (187 tasks, 37 archives). The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-5` at `3aabf08` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `fdcc5e3f`, app lane): `git diff --check` pass; `pnpm test` 5268 passed (280 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).

## Task 315 — The task window

### Current state
- Status: Accepted (user, 2026-12-27)
- Next: none; the plan for the task before Task 316 is in its own section
- Open: none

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
- MI-1 [Deferred]: a task opened on the Ideas page or the Calendar by its address (or reloaded there) leaves the focus on nothing when its window closes (low; review of stages 1 and 2) — cause: those pages have no stop to give it to — fix: proposed for the 아이디어 phase and the Calendar phase, which redraw them.
- Review (Finish): 2 fix now, both fixed: ⌘K over the window left the focus behind the launcher; the calendar hung far under its button when a long title folded in a window at its greatest height. Notes fixed: a step added while a new order is on its way was not shown; a false toast after a delete.
- Review (fixes, first): 2 fix now, both fixed: the false toast was still there; the waiting step was out of sight in a list that scrolls.
- Review (fixes, second): 1 fix now, MI-2. Notes: MI-3; after a delete whose answer is lost, two untrue toasts (low); an over-long text goes without a word when the window closes before its step's delete is refused (low).
- MI-2 [Closed]: when a step that waited for a new order takes its place, the list jumps to its end though the user has scrolled up, edits or drags another step meanwhile; a drag then lands in the wrong place (medium, on a slow connection) — cause: the second scroll in `chunk-pool.tsx` — fix: proposed, scroll then only when the list still stands at its end and nothing is dragged.
- MI-3 [Closed]: of two steps that wait, or one while the next is typed, the connection's loss drops one without naming it (low to medium) — cause: an offline refusal names no text (`reportCreateRefusal`) — fix: proposed, a toast that names the step when its text cannot go back into the field.
- Question to the user: the second review of the fixes still has a fix-now item, so `/run-task` stops here. Recommended: fix MI-2 and MI-3 and have those lines reviewed once more. Trade-off: one more round of about the last one's length, against a known fault that shows only on a slow connection.
- Decision: MI-2 and MI-3 are fixed now, with a third review of those lines (user, 2026-12-27).
- MI-2, MI-3: fixed; the third review confirmed both. Its one fix-now item was a line added beside them (a delete without an answer), which went out again: the code is as reviewed before.
- MI-4 [Closed, Task 322]: when a step's delete loses its answer, the toast says that the step is still there though it can be gone, and a typed over-long title of that step gets a second, untrue toast (low) — cause: `deleteChunk` in `supabase-store.ts` gives no verdict after the read, as `promoteBitToNode` does — fix: proposed for a later task that works in the store, since this one does not.
- Review (advisory, 2026-12-27, Finish): approve with changes. Apply: MI-4 is fixed in Task 317, not in an unnamed later task; before the acceptance, 열기 on a toast and the window's motion under reduced motion are checked in the browser, since neither was (the Checkpoint's "every way in and out" says more than was run); the board comparison's server (port 8278) is stopped after the user's look. Not applied: none.
- Decision: MI-4 is fixed in Task 317, which edits `supabase-store.ts` already: `deleteChunk` gets its own verdict after the read, as `promoteBitToNode` has, and `handleDelete` follows it (user, 2026-12-27).
- Decision: the English of 할일창-5 ("The parent project's due date. Pick a later one and you'll be asked whether to adjust it too.") and of 할일창-14 ("↵ Add") is settled as written (user, 2026-12-27).
- Advisory items, run in a browser of their own on 2026-12-27: 열기 on a toast opens the task with the focus in its window, and `Esc` gives it to the task's card, from Home and over another open task window, whose half-typed title is saved. Under reduced motion the window slid up 16px; it only fades in now (`bit-detail-popup.tsx`, checked again after the change). MI-4 is in Task 317's plan entry. The comparison's server stops after the look.
- mi-1 [Closed]: the parent's deadline is a bare date beside the task's own, so that it cannot be told whose it is before the tooltip (user, first look, 2026-12-27) — options, drawn over the real window: A, a line above the title with the project's icon, name and deadline; B, icon and name in the pill; C, the words 상위 마감 in the pill. Recommended: A. Trade-off: about 24px more height, and it leaves the one row of 2026-11-12 (mockup DECISION "Grid screens and Bit detail"), so SPEC, DESIGN_TOKENS and the comparison's kept differences change with it.
- Decision: mi-1 is A, a line above the title with the project's icon, name and deadline (user, 2026-12-27). Built, with SPEC, DESIGN_TOKENS, the mockup DECISION and 할일창-65; an idea has no such line. Checked: 1024×640 with a title of 200 letters and 21 steps, a long name with its tooltip, an urgent deadline, English; the 5 comparisons and `task-menu` again.
- mi-2 [Promoted to Execution Plan]: a step that gets a date takes its place by time among the steps, and can be moved freely afterwards (user, 2026-12-27; agreed: a move never changes a date and nothing stops it). It changes "A date does not move the step in the list" (SPEC; real-use DECISION, 2026-12-25) and belongs to Task 316. Proposed in detail: it goes right after the last step that is not later, else before the first later one; steps without a date stay where they are; it stays when it stands right already or no other step has a date; a changed date places it anew, a cleared one does not. It takes two calls, the date and then the order, an exception to "one action, one call" that is recorded with it: if the second fails, the date stays and the step keeps its place.
- Decision: the parent's deadline has no tooltip, so 할일창-5 and 42 are not used and it is no Tab stop; the priority shows its colour (user, 2026-12-27). Built with the tokens `--priority-*` that the Ideas page's cards use already; the Grid's cards and the create and edit windows keep theirs without a colour until the user says otherwise.
- mi-2, three rules proposed by the user (2026-12-27): the moved row stays in view and the focus follows; steps pulled along with an earlier deadline (Task 317) keep their order; the Calendar keeps the order until its phase brings the rule. Agreed by the session, not yet promoted.
- mi-3 [Promoted to Execution Plan]: 오늘 and 일주일 뒤 go into the date button, and the time gets suggested times, after the user's two reference pictures (user, 2026-12-27). Proposed: suggestions over the calendar in one small window; the typed time above five suggested ones; a task of its own before Task 316, since the create and edit windows and a step's date share the part.
- Decision (user, 2026-12-27): Task 315 is accepted as it stands, with its words as 확정; mi-1, MI-2 and MI-3 are closed; MI-1 waits for the 아이디어 and the Calendar phase. mi-2 with its rules goes to Tasks 316 and 317. mi-3 becomes a task before Task 316, with the list first (B, not A) as in the user's reference, one row for two suggestions of the same day, suggested times without words beside them, the priority's colour in the create and edit windows, and for the Grid's cards a drawing beside today's on a screen with many cards, before anything is built; the path's deadline is to use the same part if it can; what differs from the board goes into DECISION. The changed plan is reviewed by an `expert` before the user sees it.

### Checkpoint
- Changed: the task window (`src/components/bit-detail/`), the date picker's place, the wait for a press (`use-press-over.ts`, in the create window too), the tooltip of a cut title, the copy resources and table, `maps/grid.json`, SPEC and DESIGN_TOKENS.
- Verified: the full app-lane gate (5327 tests, run again after the last change; the runs beside lint and typecheck once passed time limits in the two watched files). Compared with the board: `task/default` `open`, `empty`, `adding`, `reorder`, `long` at 1920×960 = 5, and `b5-title` 2 by eye. In the browser: opened from the card by click and by key, the Calendar, a toast's 열기, the launcher and its address; closed by `Esc`, a press outside, Back on the production build and a trash in another tab; reduced motion; `Tab` and `Esc` in each layer, Hangul composition, touch emulation, 1024×768 and 1024×640, forced colours, English, the Calendar and the edit window.
- Kept differences: greys by `DP-VIS-01`; 일주일 뒤; a `×` on the date and on the time; the seed's dates, and with them the parent's colour; one more step with a time.
- Please check: the window at rest; a long title at rest, on the pointer and while edited; 22 steps with the cue; steps typed in a row; a step dragged; the words without a 확정 (할일창-6, 16, 17, 59 to 64, 공통-18, 공통-36, 알림-22).
- Decided without asking: a task without a priority shows 중요도 없음 — undo: 할일창-59; after a delete the focus goes to the next step's title — undo: the effect after `focused` in `chunk-pool.tsx`.
- Unresolved: MI-1, MI-4; low: the list can still move by up to one row for a user who scrolled up less than that; an over-long text goes without a word when the window closes before its step's delete is refused; a waiting step's row looks usable but is not.
- Not checked: "Touch was Chromium emulation only, not a real device or Safari"; "what a screen reader actually says"; "the 15-second timeout (I used an aborted request instead)"; "touch and keyboard drags during placement".
- Lesson: a rule about who may hold the focus, changed for one layer, broke another → open every layer over the window by key after each change of it. By touch the release comes before the focus change and the click → test a tap in that order, not as a mouse press with another name.

## Task 321 — One date button, suggested times, and the priority's colour

### Current state
- Status: Accepted (user, 2026-12-27)
- Next: `/run-task 316` in a new session
- Open: none

### Log
- The path beside the Grid can use the same part: `breadcrumb-deadline.tsx` is the older form's only caller, but for the parts catalog, and the part speaks English outside a redrawn screen. So the older form goes in this task.
- Decision: the amended plan and the seven points proposed with it (user, 2026-12-27); flow review `docs/reviews/phase-68-amendment-flow-review.md`.
- Work plan:
  - **Suggestions** (new `src/lib/utils/suggested-dates.ts`): rows with their days from one "now", the first of two on one day. The list keeps the rows it opened with, over midnight too.
  - **The row** (`date-first-deadline-picker.tsx`): one form; the older one goes. The date's small window has two faces, list and calendar, and goes back to the list on opening. New `suggestion-rows.tsx` for days and times: a `role="menu"` without the menu surface, `menuitemradio` with `aria-checked`, 달력에서 고르기… a `menuitem`; one Tab stop, `↑` `↓` `Home` `End`; the menu part's rows by CSS; the mark also shows in forced colours. The times stand outside the wrapper whose `Enter` closes.
  - **A suggested time**: one write; in the create window one question, back to before the first digit.
  - **Place** (`date-picker-place.ts`): by each small window's own height and width, the list at most 234px wide; both follow a folding title. With no room on either side: the compact height, then a scroll inside, never over the title.
  - **The path** (`breadcrumb-deadline.tsx`): a typed time waits for the press (`usePressOver`) and stays a draft until written or cancelled; leaving the Grid writes it without a question, also while its check runs or its question is open. A later choice wins. A choice equal to what is stored writes and asks nothing. A deadline that goes away also ends the open state, the draft, a running check and the question. A project that is gone gets no write. After the question the focus goes to the chip, after a clear to the Grid.
  - **Priority** (`choice.tsx`, `item-window.tsx`, `parts.css`): the chosen option shares the task window's colours, only outside forced colours; 없음 stays.
  - **Also:** both catalogs (`copy-section.tsx` too), copy resources and `ko-copy.tsv`, `grid.json` (`task-due-quick`, `item-pill`), `parts.json`, the maps' README, SPEC, DESIGN_TOKENS, Phase 65 mi-1 in `Issues_Deferred.md`.
  - **Stages.**
    1. Suggestions, row, place, the three owners; failing tests first; `expert`, medium. User looks at or decides: none.
    2. Look, priority, copy, catalogs, maps, documents, the drawing. User looks at or decides, at Finish: the list and the times, the new words, the priority's colour, yes or no to colours on the Grid's cards.
  - **The drawing:** styles laid over a real Grid full of tasks, today's beside coloured, 1920×960 and 1024×768 = 2 pairs, on a local page outside Git.
  - **Verify:** the plan's list. By real browser: leaving with a typed time by a press on Home, an ancestor and a card, by mouse and touch; places at the four sizes, with a three-line and an over-long title; a press outside both small windows and on the chip; `Tab`, `Esc`, held keys, focus after each closing, requests counted; a project trashed elsewhere while a time is typed. Two tests that lose their subject are rewritten. Comparison: 4 judged; the other 8 changed `create-*` scenes and the 2 of `parts.json` once. Every use of the database holds the file and seeds anew. Full gate; `expert`, high, at Finish.
  - **Learnings:** React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 5 fix now, all taken into the plan (a typed time lost as the Grid is left by a press; the priority's mark in forced colours; the path's question coming back by itself; the same date asked or written again; the rows' roles and mark). Of the notes all taken but one, for Task 316: at 1024 a step near the bottom has no room for the list below or beside, so its place needs "above".
- Decision: go-ahead on the work plan as revised after the `expert` review, without showing it again; the task stops only where it must leave what the plan settles (user, 2026-12-27).
- Started at 04:00 on 2026-12-27, once Task 320 had ended; stood still from about 04:20 to 06:50 (usage limit).
- Both stages were built together: the style of the rows was needed for the first browser check.
- Review (stage 1): 2 fix now, both from a double press and both fixed: on 달력에서 고르기… it chose a day of the calendar; beside the path it answered the question or opened what lay behind. Fixed too: `Tab` goes to a time that was typed. Left (low): a typed time is lost when the page is reloaded; the path's question can come over a task window or a surface opened by the same press; older: a toast says "The previous one is back" though a second choice was kept, and the path's question shows no progress while its answer is on its way.
- Review (Finish): nothing to fix now. Its medium note, tests that passed with twelve behaviours of the task broken, is answered with tests of the path with its real row and of each guard; one of them showed that the guard against a double press on a day of the calendar never ran (fixed: the calendar lets no click of a day out). Fixed too: an old sentence in DESIGN_TOKENS, an impossible state in the catalog.
- mi-4 [Closed, Task 317]: beside the path, `Cancel change` pressed while the answer of `Update parent` is on its way closes the question but the new date stays, without a word (low to medium, older) — cause: the question stays open while it is sent, and says nothing of it — fix: proposed for Task 317, which replaces this question.
- mi-5 [Closed, Task 317]: beside the path, two choices in a row of which the first fails: the toast says "The previous one is back" though the second is kept (low, older) — fix: proposed for Task 317.
- mi-6 [Closed, Task 317]: the path's question about a typed time can come over a task window or a surface that the same press opened (low) — fix: proposed for Task 317, whose pulling window takes its place.
- mi-7 [Promoted to Execution Plan, Task 316]: at 1024×640 a step near the bottom has no room for the small windows below it or beside the window, and `smallWindowPlace` knows no place above; the two small windows are inside `DateFirstDeadlinePicker` and must be split out first — fix: proposed for Task 316.
- Review (fix of the double press): it holds; its notes on the tests are taken, but one: that the chip gets the focus after the question is proven in the browser, not by a test.
- mi-8 [Closed, Task 317]: the second tap of a double tap that lands more than 6px from the first is not held back, so beside the path it answers the question with Cancel and nothing is saved (medium to low, older, every caller) — cause: `DOUBLE_CLICK_PX` in `src/lib/press.ts` is a mouse's distance — fix: proposed for Task 317, a wider one for touch.
- The user has looked at the five places of the screen (2026-12-27). Decision: a project gets no priority (user, 2026-12-27).
- Question: the user would like colours on the task cards, but finds them cluttered beside the deadline, and asked for other places; if none is calm, no colour. Drawn over the real screen, finished tasks without colour: A as today, B at the right end, C the circle, D a band on the left, E the word without its box. Recommended: C. Trade-off: the word goes from the card.
- Drawn after that, from the user's own four: the priority over the title with the deadline under it, and with the deadline at the right, each with and without colour.
- Decision: the Grid's task cards stay as they are, without a colour (user, 2026-12-27); no Task 322. Recorded in the real-use DECISION and the plan.
- Decision: Task 321 is accepted, with its three new words as 확정 and the choices of the table in the header; mi-7 goes to Task 316, mi-4, mi-5, mi-6 and mi-8 to Task 317 (user, 2026-12-27).

### Checkpoint
- Changed: the deadline row and its small windows (`src/components/shared/`), the path's deadline, the chosen priority's colour (`choice.tsx`, `item-window.tsx`, `parts.css`), the copy resources and table, the catalogs, the comparison maps, SPEC, DESIGN_TOKENS.
- Verified: the app-lane gate. In the browser: the task, edit and create windows and the path; 1920×960, 1280×600, 1024×768, 1024×640, with a three-line and an over-long title; Friday to Monday by a set clock; one write for each choice by press, key and touch; leaving with a typed time by Home, an ancestor, a card and Back (production build); refused, offline, another tab; double presses, held keys, forced colours, reduced motion, English. Compared: the 4 judged scenes, the other 8 changed `create-*` and the 2 of `parts.json`.
- Kept differences: the date and the time alone in the row, a `×` on each, the chosen priority's colour.
- Please check: the date's list and the calendar after it; the time's five times; the chosen priority in the create and edit windows; the three new words; the path's small window; the drawing of the Grid's cards (`node scripts/visual-compare/run.mjs serve --out t321-cards`).
- Decided without asking: the table in the header.
- Unresolved: mi-4 to mi-8; low: a typed time is lost when the page is reloaded; `⌘Enter` on a suggested day that is not pressed yet saves without it; a double click on 날짜 opens the list and closes it; with an over-long title at 1024×640 the calendar scrolls inside and can hide its month.
- Not checked: "A real touch device or screen reader; touch was emulated"; "no Safari or Firefox".
- Lesson: a guard that the review and the author had both read as working never ran, since a library stopped the event → take each guard away once and see a test fail, before the Finish review.

## Task 316 — The window's deadline question, and a step's date

### Current state
- Status: Accepted (user, 2026-12-27)
- Next: none; Task 322 is next
- Open: none

### Log
- Work plan:
  - **The window's question** (`bit-detail-popup.tsx`): judged here before it is sent; it closes as its answer is sent. If a parent that is still there moves its date out of the way, the choice is saved. After a refusal the rows are read from the store; nothing is sent again by itself; if they fit by then, the rolled-back toast. A refusal of an older choice is dropped.
  - **Names in a question** (new `ui/names-in-text.tsx`, for both): a cut name's box is as wide as what is seen; what follows, up to the first space, stays on its line.
  - **A year** (`format-date.ts`): by calendar year, for the date button, the parent's line, a step, both cards.
  - **Small windows** (new `deadline-windows.tsx`, split out of `date-first-deadline-picker.tsx`, whose row stays, tested). For a step: below, beside the window, then above, never over the head; else the larger side, scrolling inside. They follow their button within the list's view.
  - **A step's date** (new `step-date.tsx`; `chunk-item.tsx`, `chunk-pool.tsx`, `use-chunk-actions.ts`): a pure rule says save, ask or refuse, for the server's refusal too; any other refusal has the deadline toast. A typed time is sent once, also as the window closes, not when the task or step is gone or going. Focus: 시간 after a date, the calendar button after 취소 or a clear, a finished step's title.
  - **A step's place** (new `utils/step-place.ts`; `reorderChunks` with `report`). Dates known to be saved wait, per task and outside the component, until no date, new step, delete, order, drag, small window, question or typed step title is open; closing the window ends its own part. Then one order from the steps as read then (another tab's order is the base), placed as they were chosen, one not placed yet as undated. A later move by hand cancels it; a typed time counts from its small window's closing. Failed: one toast, offline too; unknown: 알림-16.
  - **The store:** `updateChunk` also waits on its task's chain, since a date and an order whose answers cross can hide a saved time.
  - **Seen:** rows slide (not under reduced motion), the moved one is marked and kept in view, unless the user has scrolled or left it.
  - **Stages.**
    1. Question, names, year; failing tests first; `expert`, medium. User looks at or decides: none.
    2. Small windows, a step's date and place; failing tests first; `expert`, high. User looks at or decides: none.
    3. Look, copy, catalog, maps, 3 comparisons, `b5-step-a` by eye, documents. User looks at or decides, at Finish: the step's three states, its question, a moved row, the new words.
  - **New words, drafts:** {이름}의 날짜가 {이름}보다 늦어요. · {이름}의 마감일({날짜})보다 늦어서 저장하지 않았어요. (the time on the same day) · '{이름}' 날짜 정하기 · '{이름}' 날짜 지우기 · '{이름}' 시간 지우기 · '{이름}'의 날짜는 저장했지만 순서는 바꾸지 못했어요.
  - **SPEC's words that change with this go-ahead:** the order also waits for a small window, a question or a step's title being typed; a step's small windows may open above their button.
  - **Verify:** the plan's list. By real browser: small windows at the first, a middle and the last step, 1024×640 first; cards with a year; the space after a name; a moved row's focus; a drag and a scroll during a slow answer. Each guard taken away once. Full gate; `expert`, high, at Finish.
  - **Learnings:** React Patterns, Radix UI, dnd-kit, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 8 fix now (medium), all taken into the plan: a refused choice sent again by itself, refusals that nobody told, the order of steps that wait together, a typed time that undid a drag, a row moved while a title is typed, crossed answers in the store, a wait lost with the window, a small window over the title. The notes are taken too. Left: at 1024×640 the calendar of a step in the middle scrolls inside, by calculation for about a third of the rows; it is measured first.
- Decision: go-ahead on the work plan, with SPEC's two changed sentences and the store's change (user, 2026-12-27).
- Stages 1 and 2 were built one after the other without a commit between them, since they share files; the look, the copy and the maps came with them.
- Review (stage 1): 3 fix now, all fixed: the "…" was measured in another font; a cut name in the question about a move was cut twice; an earlier date whose refusal came after a question was taken back went without a word. Of the notes fixed: the choice names its task, a later font measures again, more tests. Left (low): after a late question that interrupted the title's typing, the focus goes to the window.
- Review (stage 2): 7 fix now, all fixed: a small window that went with its button kept the steps waiting and opened by itself later; a refusal took the focus from where the user had gone; a question that another choice closed left its date showing; the calendar beside the window stood too high; the moved row slid out of view (found in the browser too); an order after an unknown time as the window closed; guards without a test (19 were taken away one by one, each fails a test now). Of the notes left: a task's steps are saved one after the other, so ten quick ticks take ten round trips, though each shows at once (low, the price of the approved change in the store).
- Review (Finish): 1 fix now, fixed: a first date that is not saved left the focus on the title or on nothing. Of 6 notes 1 fixed: a row no longer moves under a press. Left (low): after a refused order the step is out of view; a request that hangs holds back the task's other steps, given up after 30 seconds; two late refusals could open the window's question and a step's together; the same refusal twice may be read aloud once.
- Review (fixes, first): 3 fix now, all fixed: the fix took the focus from the same step's title while it was typed; it scrolled a list that the user had scrolled; of two refused steps it chose the wrong one. Its notes are taken too.
- Review (fixes, second): can be committed; 1 fix now (medium-low): the focus on the date's `×`, or on nothing, still ended on nothing. Its own line is applied, with a test; "if you apply it as below and the gate is green, it needs no further review".
- Question to the user: the second review of the fixes still had a fix-now item, so `/run-task` stops here. Recommended: commit the line that the reviewer gave and tried, without a third review. Trade-off: that one line is tested but not reviewed again as it stands in the code.
- Decision: the reviewer's line is committed without a third review (user, 2026-12-27).
- Decision: the line under a step past the project's deadline is "상위 프로젝트의 마감일보다 늦게 지정할 수 없어요", on the same day with the project's date and time (할일창-69, 71; user, 2026-12-27).
- Decision: 할일창-66, 67, 68 and 70 are settled as written, seen on a sheet of the real screens (user, 2026-12-27). 알림-23 stays open: the user asks when it comes and what to do then.
- mi-9 [Closed]: after a step slid back from a refused order, the cue 아래에 더 있어요 stayed over the last step though the whole list was in view (low to medium, found while the wording sheet was made) — cause: `overflow-cue.tsx` measured `scrollHeight`, which counts a row that slides, and nothing measured again once it stood — fix: it measures by the content's place, for every window that uses the part.
- Review (mi-9): nothing to fix now. Notes taken: a test of the padding, a word on what is not counted. Left (low, rare, older): a new step that takes its place while a row slides may not be followed by the list.
- Decision: Task 322 (the project as a chip, its deadline as on its card) comes before Task 317 and takes MI-4 from it (user, 2026-12-27).
- Decision: 알림-23 also says what to do, "직접 끌어서 옮겨 주세요."; Task 316 is accepted, and mi-9 is closed with it (user, 2026-12-27).

### Checkpoint
- Changed: the task window's deadline question, a step's date, time and place (`src/components/bit-detail/`, `use-step-dates.ts`, `step-queue.ts`, `step-place.ts`), the small windows split out of the picker (`src/components/shared/`), names in both questions (`names-in-text.tsx`), a date's year (`format-date.ts`), the store (a step's writes in turn with its task's; `reorderChunks` with `report`), copy, catalog, comparison maps, SPEC, DESIGN_TOKENS, `Issues_Deferred.md`.
- Verified: the app-lane gate (5480 tests). In the browser: the acceptance's lines; 15 places of the small windows at 1024×640, 1024×768 and 1920×960; slow answers with a drag, a scroll and a closed window; touch emulation, reduced motion, forced colours, English; Hangul typed during a late answer; the Calendar and the edit window as before. Compared: `task/default` `deadline`, `time`, `conflict`. 19 guards taken away one by one, each caught by a test.
- Kept differences: those of Tasks 315 and 321; a step's date as a pill, so its row is taller; the question's words and the struck date.
- Please check: a step dated 오늘, which moves up; its time; a date past the task's deadline and one past the project's; the mark on a moved row; the long name in the question; the new words, all settled.
- Decided without asking: a moved row is marked in the selection's colour for 1.4 seconds — undo: `step-placed` in `globals.css`; a question about another step that a later choice closes counts as 취소, with a toast — undo: `decide` in `use-step-dates.ts`.
- Unresolved: low: at 1024×640 the calendar of a step in the middle can scroll inside by a few pixels; after a refused order the step is out of view; a task's steps are saved one after the other, so a request that hangs holds back the others, given up after 30 seconds; two late refusals could open the window's question and a step's together; the same refusal twice may be read aloud once.
- Not checked: "The path's date window: I found no button for it at 1024px, so I did not test it"; "a change made in a second tab did not reach the first within 2 s, so a step deleted or dated elsewhere under an open window rests on the unit tests"; "Touch presses, and a row moving under a real press in the browser".
- Lesson: a fix that gives the focus back took it from a field in the same row → test every focus rule with the user typing in the nearest field, not only a far one. A scripted mutation that replaces text twice breaks the code beside it → restore from a copy, never by a second replace.
- Review: the findings and what became of them are in the Log.

## Task 322 — The project's chip above a task's title, and its deadline

### Current state
- Status: Accepted (user, 2026-12-27)
- Next: `/run-task 317` in a new session
- Open: none

### Log
- Decision: the plan entry and the changed documents, with two points proposed by the sessions: the refused line names the project's date when the head does not show it, and 마감 follows only a date (user, 2026-12-27). Reflected in `30172293`.
- Work plan:
  - **The mark** (new `src/components/bit-detail/parent-due.tsx`): its text, whether it is a date, its urgency and the project's date, from `getProjectCardContent()`, the counts and `useNow()`. A provider in the open window, around the loading branch too, works it out once; `parent-line.tsx` and `chunk-pool.tsx` read it. 마감 follows a date only.
  - **The refused line** (`use-step-dates.ts`): it keeps the refused date, not a sentence, and is drawn while `judgeStep()` still refuses that date by the task's and the project's deadlines as they are then; hidden, not dropped, until the next choice. After a server refusal it is judged by the parents that were read, until the window has them, as `read` in `use-deadline-question.ts`.
  - **A step's delete** (`supabase-store.ts`, `chunk-pool.tsx`, `chunk-item.tsx`, `step-queue.ts`): `isKept` = the row is gone. The answer is gone, there or unknown (an ignored press answers nothing). Unknown: no toast, the row usable, its typed over-long title quiet until it is typed in again. After it only a verdict ends that: a press that was never sent answers unknown too, offline with the offline toast alone; the task's `stepQueue` remembers it. `not_found` (`handleDelete`) is gone; the row goes with the store's refetch, and a step still there after it is unmarked.
  - **The chip** (new `src/components/shared/project-chip.tsx`): icon and colour as props, the name as its child, so that this window gives the name with its tooltip and the Calendar one without. `parts.css` (the rules that cut the name move with it), `--project-chip-*` in `globals.css`, a specimen on the catalog's icons page.
  - **Stages.**
    1. Mark, refused line, delete; failing tests first; `expert`, high (it deletes). User looks at or decides: none.
    2. Chip, catalog, and the look of the mark: 2 or 3 looks × 8 states, taken from the real window, one sheet for each look = 16 or 24 pictures on one local page. User looks at or decides: the look of the mark, and whether D-7 reads as the project's.
    3. The chosen look, tokens, copy notes, comments, DESIGN_TOKENS, SPEC, the map if its label moves, 1 comparison. User looks at or decides, at Finish: the real window.
  - **SPEC's words that change with this go-ahead:** the refused line goes also when a deadline moved so that its date would be accepted (today "until the next choice").
  - **Verify:** the plan's list. Tests through `BitDetailPopup`, not the list alone: D-7 with the date in the line, the counts and midnight while it stands, another task. The line: the task's date cleared, the project's moved away and back, news after the refusal. The store with a real time limit: gone, there, a failed read, a late answer. A second press while the first is open, offline, after the window was closed and opened; a dated step placed after an unknown delete. In the browser: whether the mark's first words change (if seen, it waits for the counts), a forced unknown delete, contrast of the eight chips, the cut name at 1024×640, forced colours. Each guard taken away once. Full gate; `expert`, high, at Finish. The hold file is looked for before, and taken during, each use of the local database.
  - **Learnings:** React Patterns, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 3 fix now, all taken into the plan (a line that ignored the task's own deadline and could be lost; a second press that overturned an unknown delete; tests that would pass without the provider), and the notes. Left (low): after an unknown delete an over-long title that is not typed in again goes without a word when the window closes; a dragged order and a dated step's place wait for the verdict, up to 30 seconds.
- Decision: go-ahead on the work plan, with SPEC's changed sentence about when the refused line goes (user, 2026-12-27).
- Review (stage 1): nothing to fix now. Taken: tests for guards that none held. Left (low): the refused line stays when the step's own standing date is pressed again, since the shared calendar tells nobody of such a press (older); after an unknown delete a server error on a later press is not told; a date chosen while a delete waits for its verdict is not saved when the step stays.
- MI-5 [Deferred]: Empty Trash and a restore or a delete in the Trash and Archive screens can say that nothing happened though the answer was lost and it did (low to medium, older, found by reading) — cause: `trash-list.tsx`, `trash-group.tsx` and `use-archive.ts` treat every error as a refusal and ignore `kept` — fix: proposed for the Trash and Archive screens' phases (PROMOTION_MAP §3.8 and §3.9).
- Stage 2 is built and not committed: the chip (`project-chip.tsx`, `--project-chip-*`), its specimens, and the second look in the code.
- Question to the user: the look of the mark without an urgency: 1 the pale blue of today, 2 paper with an edge (recommended: beside a blue project it is not taken for a second chip, and keeps the shape that turns into D-7), 3 the text alone, as on the project's card (the quietest, but the shape appears only at D-7).
- Decision: the third look, text alone; no count of days and no coloured box, always the day as "프로젝트 마감 1월 10일"; the project's chip with its name stays (user, 2026-12-27, seen on 2 readings × 4 states). It takes back "D-7 from seven days before". So the provider of the mark and the second form of the refused line from stage 1 are gone; the line still goes when a deadline makes room (go-ahead).
- Decision: stage 2 and its documents are accepted; MI-5 is deferred to the Trash and Archive screens (user, 2026-12-27).
- Review (Finish): nothing to fix now. Taken: the tooltip opens over the chip's icon too, the pointer, the catalog, the records.
- Decision: Task 322 is accepted, and MI-4 is closed with it (user, 2026-12-27).

### Checkpoint
- Changed: the project's chip above a task's title (`src/components/shared/project-chip.tsx`, `parent-line.tsx`) and its deadline as the day in words; a refused step date's line goes when a deadline makes room (`use-step-dates.ts`); a step's delete with a lost answer (`supabase-store.ts`, `step-queue.ts`, `chunk-pool.tsx`, `chunk-item.tsx`); tokens, copy, catalog, SPEC, DESIGN_TOKENS, PLANNING_STANDARD, both DECISION files, the map.
- Verified: the gate without `pnpm test:db` and `pnpm check:edge` (the phase's close); in the browser the deadline in every state, a long name with its tooltip at 1920×960 and 1024×640, forced colours, Korean and English, a delete whose answer is lost (gone, there, not known); 1 comparison, whose new differences are the decided ones and a step's date from Task 316.
- Please check: the window as prepared; press a step's calendar button with a day after 1월 10일 for the line.
- Decided without asking: "Project due {date}" in English — undo: 할일창-65 and `parentDueOn`. The chip's size here (20px, 12.5px) and the deadline's (11.5px) — undo: `--project-chip-*`, `--taskwin-parent-due-size`.
- Unresolved (low): after an unknown delete a server error on a later press is not told, a date chosen while a delete waits is not saved when the step stays, and an over-long title that is not typed in again goes without a word as the window closes; the refused line stays when the step's own standing date is pressed again (older); "the question about a step's date can keep showing old dates" after two quick deadline changes elsewhere (older, by reading).
- Not checked: "the same-day refused line (할일창-71), the task's own deadline moving, midnight passing with the window open, an offline press after an unknown delete, touch, and the production build" on screen.
- Lesson: `pnpm typecheck` beside `pnpm build` fails on files that the build replaces → run it before or after the build, not beside it.

## Task 317 — The pulling window, beside the path and in the task window

### Current state
- Status: Accepted (user, 2026-12-27)
- Next: `/run-task 318` in a new session
- Open: none

### Log
- Phase 69 is closed and merged (2026-12-27), so no DB lane is open and the hold file is not needed. The local database has its migrations; this branch takes `main` at its close.
- Work plan:
  - **The list** (new `utils/pull-deadlines.ts`, pure): from the item, its old and new deadline and the live rows; empty when the deadline is not earlier. Tasks before projects, each as on the Grid (row, then column), steps in their order. Sent are the checked rows still late, unfinished, under the same parent and with the date as shown; one left out takes what is inside it along.
  - **The window** (new `shared/pull-window.tsx`): an alert in the device language, alone in `RedrawnScreen` beside the path. 함께 조정 gets the focus on each opening. Rows are `role="checkbox"` buttons; `Enter` on one answers, with nothing checked not. No answering key in its first half second. The double-press guard sits on the buttons and `×`, not the rows. 모두 comes when the list scrolls, and stays. It keeps its list, and its values while it fades. Words and particles in `utils/pull-words.ts`; the heading names the time when the item or a row stays on its day.
  - **The path** (`breadcrumb-deadline.tsx`): `hasDeadline`'s guards go by the project being read and available, so a first deadline asks too. A clear keeps the small window open, focus on its date button; one from another tab ends only a typed time. The icon's name is in English there, as its small window. The question closes as its answer is sent (mi-4); the focus goes to what had it, else the chip.
  - **A failed choice** (mi-5, both places): told by the caller (`report: false`, every refusal and `kept === false`). Replaced means that a newer one was sent, not a leave, a digit or a question given up; it is told only if it pulled something, by a new sentence.
  - **Task window** (`bit-detail-popup.tsx`, `use-hold-focus.ts`): the parent's question, then this one, then one call. Both count as one for the focus, a late refusal, the reset and the row's date. The yes holds for that project alone; another one is asked about anew. A refusal about the parent asks again and keeps the answered list.
  - **Store:** every save that extends a parent, the new one of a move, waits on its chain (Phase 66 mi-3). `getChildDeadlineConflicts` goes everywhere.
  - **`press.ts`:** a second tap by touch within 32px is held back (mi-8), for every caller.
  - **Also:** `parts.css`, tokens, copy, `ko-copy.tsv`, catalog, SPEC, DESIGN_TOKENS, `Issues_Deferred.md`.
  - **Stages.**
    1. List, words, store, press; failing tests first; `expert`, high. User looks at or decides: none.
    2. Window, then path and task window; failing tests first; `expert`, high. User looks at or decides: pictures of the window with few and with many rows, as soon as it is drawn and before the rest of the stage.
    3. Look, copy, catalog, documents. User looks at or decides, at Finish: few and many rows, a third level, a task's steps, the same day, the icon alone, the new words.
  - **SPEC's words that change with this go-ahead:** a typed time whose press opened a task window, the launcher or another window is saved without a question (mi-6), as one still open when the task window closes; the rows' order; what waits on a parent's chain.
  - **Verify:** the plan's list. The list against a second, separately written rule on made-up trees with empty values. From the chip and the task window through the real hook and store to a client that counts requests. Late refusals between the two questions. Each guard taken away once. In the browser: the acceptance's lines, forty rows, a second tab, slow and lost answers, touch, Back on the production build. Full gate; `expert`, high, at Finish.
  - **Learnings:** React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan): 6 fix now (4 medium, 2 medium to low), all taken into the plan: a first deadline would have been dropped, the two questions of the task window could lie on each other or lose the focus, "replaced" was undefined, the double-press guard swallowed rows, a finished project could be pulled, a yes could reach another project. The notes are taken too, but one (low): when an earlier choice of one's own fails while the window is open, its rows no longer match and are left out; only that failure is told.
- Decision: go-ahead on the work plan, with SPEC's changed words: a typed time whose press opened another window is saved without a question, and the rows stand as on the Grid, tasks before projects (user, 2026-12-27).
- Decision: in stage 2 the user sees pictures of the window with few and with many rows as soon as it is drawn; the work goes on after that look (user, 2026-12-27).
- Stage 1 (list, words, store, presses) is built, with its `expert` review still running, and not committed. Of stage 2 the window alone is drawn (`pull-window.tsx`), with its specimens in the catalog; neither place opens it yet.
- Question to the user: whether the window with few and with many rows is right as drawn. Recommended: as it is. To know: every level is joined to the check of the row above, where the proposal joined a task to its project's icon.
- Decision: the window stands as drawn, with few and with many rows, each level joined to the check of the row above (user, 2026-12-27).
- Review (stage 1): 4 fix now, all fixed: a task's list had a shape that its save refuses (medium); on a day of 25 hours a pulled date could be refused; the chain of a save that both extends and pulls, and five other guards, had no test. Trashed and archived rows are now left out here too. Left (low): two quick taps on neighbouring rows of a list that closes, such as the launcher's, can lose the second, to be tried in touch emulation; a pen keeps the mouse's distance; a task's later date on its way can be refused when its project moves earlier meanwhile (older).
- Review (stage 2): 3 fix now (medium), all fixed: the question came over a card's menu that the same press opened, and the keys went to the menu; the task window listed a step that this press had just finished; guards that the replaced test file held had no test (each was taken away once, and a test fails now). Of the notes fixed: the task's own date as it is after the first question, the tooltip's warning. Left (low): `⌘K` with a typed time in the task window brings the question, not the launcher; a row can say the same minute twice when its stored time has seconds (seeded items only); the store's option `conflictDialog` has no caller left.
- Decision by the session: a menu opened by the press that ended a typed time counts as another window beside the path (saved without a question); in the task window the question comes and the menu closes.
- Review (Finish): 3 fix now, all fixed: a typed time was saved without its question when the chip was pressed twice (medium, from the fix after stage 2); `⌘K` beside the path brought the question, not the launcher; an old sentence in DESIGN_TOKENS. Notes fixed: a question in the middle of a drag, an older date read after a typed time, the option `conflictDialog` removed, token rows.
- Review (fixes after Finish): nothing to fix now; its notes on SPEC and the token row are taken.
- The gate once failed in 4 tests by their time limit while a review and a browser ran beside it (two of the watched `hierarchy-explorer.test.tsx`; new: `grid-view-refused-drop.test.tsx` "lets a bit be dragged again…", `triage-workspace.test.tsx` "keeps the workspace mounted and focus off BODY…"); alone, and in the full run after it, all pass.
- Decision: Task 317 is accepted with its words, 알림-24 with "안에 있는 항목의 날짜를 확인해 주세요."; mi-4, mi-5, mi-6 and mi-8 of Task 321 and Phase 66 mi-3 are closed with it (user, 2026-12-27).

### Checkpoint
- Changed: the pulling window (`pull-window.tsx`, `pull-deadlines.ts`, `pull-words.ts`), the deadline beside the path, the task window's date, the store's order of writes, `press.ts`, how a failed deadline is told (`deadline-failure.ts`), copy, tokens, catalog, SPEC, DESIGN_TOKENS, `Issues_Deferred.md`.
- Verified: the app-lane gate (5614 tests). In the browser: the acceptance's lines beside the path and in the task window; 37 rows at 1024×640 and 1024×768; a task finished elsewhere meanwhile; a slow and a lost answer, written and not; Back on the production build; forced colours, reduced motion, touch emulation, English. About 35 guards taken away one by one, each caught by a test.
- Please check: the prepared window; the icon alone after a clear; the catalog's third level, a task's steps, the same day, a long name; the new words: the English of 할일창-43 to 53, 할일창-72 (마감일 추가 / Add due date), 알림-24.
- Decided without asking: a menu that the press opened counts as another window beside the path — undo: `isLayerDrawn` in `isElsewhere`; by touch a second tap within 32px is held back — undo: `DOUBLE_TAP_PX`; an all-day step under a task with a time takes that time (SCHEMA's rule); 모두 stays once it has come — undo: `isLong` in `pull-window.tsx`; the icon's name is in English beside the path, as that screen is.
- Unresolved (low): `⌘K` with a typed time in the task window brings the question, not the launcher; when an earlier choice of one's own fails while the window is open, its rows no longer match and stay; a row can say the same minute twice when its stored time has seconds (seeded items only); leaving in the middle of a drag, the wait ends only with the drag; a pen keeps the mouse's distance.
- Not checked: "a drag by keyboard, a second tab changing dates during the wait"; a real touch device and a screen reader; two quick taps on neighbouring rows of the launcher; the Calendar's drops on screen, whose code did not change.
- Lesson: a rewritten test file dropped guards that the old one held → list what the old tests hold before replacing them, and take each guard away once. A rule that counts "any open layer" counts the asker's own → test it with its own small window open.

## Task 318 — The pulling window in the edit windows

### Current state
- Status: Accepted (user, 2026-12-28)
- Next: `/run-task 334` in a new session
- Open: none (mi-10 closed in Task 334)

### Log
- Work plan:
  - **Rows** (new `use-inside.ts`): a live read of the edited item and what is inside it, for a project and a task. A create reads none. A press that comes before the first read waits for it.
  - **The questions** (`create-dialogs.tsx`): of a finished date or time, the parent's first, then `listPull` from the item's date as it is now. Both count as one for the focus, a leave and the presses behind. A parent chosen alone asks only the parent's.
  - **The answer** is kept with its date: the rows checked, or none for the item alone. A finished choice of another date ends it, for good; digits of a time, a title, a colour or a parent do not. Something checked is a change: 저장 sends it, and a leave asks, also when another tab gave the item the same date.
  - **Way back:** `×` and `Esc` bring back the date before this choice with its answer and agreement. It is fixed as the question opens, and a late `onTimeDone` does not change it; when the last finished date is the one asked about, it is the item's own as it is now. The parent's 취소 stays as it is.
  - **At 저장:** a date that no answer covers is judged there: the parent's question, then this one, then that save goes on with the rows and the agreement passed in, and the parent judged again. This window stays until answered, whatever the parent does. `×` and `Esc` save nothing. A row that became late after an answer is neither asked about nor pulled.
  - **The save** (`use-edit-item.ts`): `pullOf` runs on the rows as they are at the call. With a pull the item's date is always named. A refused or offline save keeps the answer; an unknown one ends it once the item holds what was sent and no pulled row is left as shown.
  - **mi-21** (same file): a save that extends the parent reads the account again first (`refetch`), then judges the item, its project and the agreement as read (`mustAsk`), by the date this save writes. A later date or another project: nothing is sent and the parent's question comes again, the pull's answer kept. Gone, in Trash or in Archive: nothing is sent. Not read: nothing is sent, with the existing line or the offline toast. Sent: the item's date in the same call, never later than agreed. An account that changed meanwhile sends and tells nothing.
  - **Documents:** SPEC Editing gets the plan's exception (the date goes along with an extension or a pull), The pulling window (저장 asks about a date that asked nothing when chosen) and Closing (checked rows can be lost); `Issues_Deferred.md`. No new copy, look, SQL or `DataStore` method.
  - **Stages.**
    1. Rows, save, mi-21; failing tests first, through the real store and `pull-server-test-utils.ts`; `expert`, high. User looks at or decides: none.
    2. The questions in the window; failing tests first; `expert`, high. User looks at or decides: none.
    3. Browser checks, documents. User looks at or decides, at Finish: the window over 프로젝트 수정 and 할 일 수정.
  - **Verify:** the plan's list. Each guard taken away once. The old tests of both files stay, but `create-dialogs.edit.test.tsx` "is not looked at for the tasks inside a project…", whose rule this task reverses; the test server gets the real rule for a parent. In the browser: the acceptance's lines, on Home and in a Grid of each level; `Esc` in each layer; held keys; a toast over it; a second tab; slow and refused saves; 1024×768 and 1024×640; Hangul; forced colours, reduced motion, touch, English; the create and task windows before and after; Back on the production build. Full gate, alone; `expert`, high, at Finish.
  - **Learnings:** React Patterns, Radix UI, Visual Verification, Accessibility, Testing.
- Decision: go-ahead on the work plan with what its `expert` review adds, for the night; a review that changes a requirement or what the user sees stops the task (user, 2026-12-28).
- Review (work plan): 4 fix now (3 medium, 1 low to medium), all taken into the plan: the reread did not judge the project or a trashed item; `×` at 저장 could leave the date; a yes and the rows could be lost or reach another project; an old answer came back. Of the notes, all are taken into the code. Older, to look at with the toast check: a toast pressed over a question still asks 바꾼 내용을 버릴까요? with nothing left. Known limit: when another tab already gave the item the same date, the server extends no parent.
- Review (stage 1): 2 fix now (medium, rare), both fixed: a yes could move another project's deadline when an earlier move of the task was still unanswered and then refused; a save that was still reading could write over a date chosen after its window was left. Notes fixed: the pulled date when another tab gave it already, a save that stayed silent when another device had moved the task there, the message over a refused account, a moved toast for another device's move. Left (low): the read joins one already on its way, as `moveOf`; another device moving the task between the read and the call.
- mi-10 [Closed, Task 334]: in the task window a yes about the project's deadline can move another project's: the task was moved by another device while the question was open (shown on screen by the Finish review), or an earlier move of it is still unanswered and then refused (medium, rare, older) — cause: `saveDue` in `bit-detail-popup.tsx` sends the yes without reading again and names no project — fix: the steps of `use-edit-item.ts`: read again, judge, then name the project. Goes to Task 334 (user, 2026-12-28).
- Review (stage 2): 3 fix now, all fixed: after a refused earlier save the answer pulled nothing and said nothing (medium, rare); `Esc` took back a project chosen by the press that closed the time window (medium to low); a yes about a project was lost with a time given up at 저장 (low to medium). Notes fixed: a waiting save under 버릴까요?, an ended answer that came back, a time that asked only at 저장, the missing tests. Left (low, very unlikely): 저장 does nothing, once, when another device gives the task the same date and moves it to an earlier project.
- Every new guard was taken away once (36), each caught by a test.
- Review (Finish): 1 fix now (medium), fixed: over the edit window the pulling window could open without the focus, so that keys worked the window behind it (a fault of Task 317's window that only an edit window brings out). Notes: mi-10 is wider than first written, and corrected.
- Review (that fix): nothing to fix now. Left (low): a focus that something else moves out of the open window is not always taken back; no trigger found.

- Decision: Task 318 is accepted, with the choices in the header's table; Phase 67 mi-21 is closed with it (user, 2026-12-28).
- Decision: mi-10 is fixed before Phase 68 closes, as Task 334 of the plan, in a new session (user, 2026-12-28).

### Checkpoint
- Changed: the edit window's questions (`create-dialogs.tsx`), its save (`use-edit-item.ts`), what is read of the item (`use-edited-item.ts`, `read-inside.ts`), the focus of `pull-window.tsx`, the test server, SPEC (Editing, Closing, The pulling window).
- Verified: the app-lane gate (5684 tests), also after the last fix. In the browser: the acceptance's lines on Home and in a Grid of each level; a task's steps; the two questions in a row; a time typed and closed by each press; slow, refused and double-pressed saves; a step finished and dates moved elsewhere; 열기 on a toast; Back on the production build; 1024×768, 1024×640, forced colours, reduced motion, touch emulation, Hangul, English; the task window and the path again after the last fix.
- Please check: 프로젝트 수정 of 이사 (in 집안일) with a new title and an earlier date, 함께 조정, then 저장; `Esc` in the window; 할 일 수정 of a task with later steps. No new words, no new look.
- Decided without asking: the five rows under "Unattended run (user, 2026-12-27): Task 318" in the header.
- Unresolved: mi-10. Low: a read joins one already on its way; another device moving the task between the read and the call; 저장 does nothing, once, when another device gives the task the same date and moves it to an earlier project; after a question asked again for another device's date, the edit window behind still shows the older one; the late failed toast is English (older); when another tab gave the item the same date, its parent is not extended.
- Not checked: an offline save and an item trashed under its question on screen (tests only); the create window on screen (tests only); a second tab of the same browser (a second device was imitated by requests); Safari, Firefox, a screen reader, a real touch device; `pnpm test:db` and `pnpm check:edge`, which the close runs.
- Lesson: a window that gives itself the focus in an effect loses it to a Radix dialog under it, and a small window that still fades hides that → give it in `onOpenAutoFocus`, and try it with a slow press and with no small window open.

## Task 334 — A yes in the task window moves the agreed project alone

### Current state
- Status: Accepted (user, 2026-12-28)
- Next: `/end-phase` in a new session
- Open: none

### Log
- Work plan:
  - **Shared part** (new `src/hooks/read-account-again.ts`): the reading again and the project to name, moved out of `use-edit-item.ts`, which imports them and behaves as before.
  - **Reading** (`use-bit-detail-actions.ts`, `readTaskAgain`): offline is told at once, without a read. Then the task, its steps and its project as read, or why nothing can be sent.
  - **The save** (`saveDue` in `bit-detail-popup.tsx`), only when it moves the project's deadline: read, then
    - not agreed for the project as read: nothing is sent, the question comes again, the steps' answer kept;
    - the project out of the way: the date and the steps go, without the project;
    - otherwise all in one call, the project named only when the server still holds another one.
  - **Shown while it reads:** the chosen date in the date row, also in the window opened again. The steps' dates follow when the call goes, a moment later than today.
  - **What happens during the read:**

    | Event | The waiting save | Told |
    |---|---|---|
    | A newer date is asked about | goes on; 취소 leaves it | nothing |
    | A newer date is sent, or the stored one chosen again | ends | nothing |
    | The window closes with a time typed | goes first, the time after it; when it sends nothing, neither does the time | its failure, once |
    | The window closed, the date changed elsewhere | ends | only steps that were to move along (알림-24) |
    | The window closed, an own earlier save refused | goes on | that refusal, as today |
    | An older save is refused | goes on; the refusal is judged once this one is sent or ended | as today |
    | 프로젝트로 바꾸기 | goes first, then the promotion | nothing |
    | Trash from this window | ends, unless offline | nothing |
    | It must ask again, but the window is closed or another question is open, a step's too | sends nothing | the toast |

  - **Documents:** SPEC Bit Detail Popup (Deadline) and The pulling window (Saving: the steps during the read). No new copy, look, SQL or `DataStore` method.
  - **Stages.**
    1. The shared part, the save and its tests, failing first; `expert`, high. User looks at or decides: none.
    2. Browser checks and SPEC, then Finish. User looks at or decides: none; acceptance by the checkpoint.
  - **Verify:** the plan's list and each row above, through the real hooks and store, the read held; an ordinary yes names no project; each guard taken away once. In the browser: the acceptance, a slow read with a newer date and with the window closed, the focus after the question that comes again, the edit window as before. App-lane gate; `expert`, high, at Finish.
  - **Known limits:** a step given a date during a slow read is still judged by the old deadlines and can be refused with its line (`use-step-dates.ts`, which the task leaves out). As in the edit window: the read joins one already on its way; another device can move the task between the read and the call.
  - **Learnings:** React Patterns, Radix UI, Testing.
- Review (work plan): 10 fix now (6 medium, 4 low to medium), nearly all about what happens while a slow read is open; 9 taken into the plan, the tenth (a step's date during the read) is its first known limit, since the task leaves that file out. Notes taken: the test's session, the menu closed before the question, SPEC Saving. Left (low): Trash from the card after the window closed still brings the failure toast; Undo of a Trash during the read brings the old date back; the offline toast is in the device language here, in English for the window's other dates.
- Decision: go-ahead on the work plan, its first known limit accepted (user, 2026-12-28). The user is away; the session goes on by itself after the usage limit resets at 02:50.
- Review (stage 1): 2 fix now, both fixed: a promotion that waited for the save went out after the account was left (medium, very rare); a promotion from the card, with the window closed, did not wait and lost the agreed date (low to medium, rare). What waits is now kept by task outside the window (`src/hooks/waiting-due.ts`). Notes fixed: two tasks that wait at once, the typed time in the window opened again, SPEC on a promotion, the missing tests. Left (low): a time typed right after the yes asks about the project again until the first save lands (it did before, now a little longer); a promotion goes on when its save sent nothing, which its toast tells; a reload during the read loses the save, as in the edit window.
- mi-11 [Deferred]: quick writes during the read can drop the agreed date (low to medium, rare, from this task): on a slow line about five writes in a row, such as presses of the priority or ticked steps, make the read count as failed; both dates go back and the toast tells it — cause: `refetch` in `snapshot-store.ts` throws a read away when a write settles during it, five times at most — fix: in that read, which every screen uses, not in this window. Deferred (user, 2026-12-28).
- Review (Finish): nothing to fix now; 4 notes: the first is mi-11, SPEC now says where the date shows, two are left (Checkpoint).
- Decision: Task 334 is accepted, mi-10 is closed with it, and mi-11 is deferred (user, 2026-12-28).

### Checkpoint
- Changed: the task window's save (`bit-detail-popup.tsx`, `use-bit-detail-actions.ts`); what both windows share (`read-account-again.ts`); what waits, by task (`waiting-due.ts`), for which a promotion waits too (`use-promote-bit.ts`); SPEC (Deadline, The pulling window). The edit window behaves as before.
- Verified: the app-lane gate (5717 tests; a first run in three parts at once failed from its load, and the full run after it passed). In the browser, with a second device imitated by requests: the acceptance; a slow read with a newer date, with the window closed and with a promotion; the focus after the question that comes again and after its answer; the edit window. Each guard was taken away once, each caught by a test.
- Please check: nothing new to see. If wanted: a date later than the project's in a task window, 함께 조정.
- Decided without asking: when a yes cannot be asked anew (the window closed, another question open, the task becoming a project) a toast tells it — undo: `canAsk` in `saveDue`.
- Unresolved: mi-11. A step given a date during a slow read can be refused with its line (accepted, user, 2026-12-28). Low: the card shows the old date until the read is over; a typed time does not show in the window opened again during the read; the question that comes again interrupts a title being typed, which is saved; a time typed right after the yes asks about the project again until the first save lands; a promotion goes on when its save sent nothing; a reload during the read loses the save.
- Not checked: offline, a failed read and an account that was left on screen (tests only); the steps' question with a slow read on screen (tests only); a real second device; Safari, Firefox, a screen reader; `pnpm test:db` and `pnpm check:edge`, which the close runs.
- Lesson: the test suite split into parts that run at once overloads the machine and fails by its time limits → run it once, whole.

## Close — 2026-12-28

- Phase 68 closed through `/end-phase`. Tasks 315 to 318, 321, 322 and 334 accepted (user, 2026-12-27 and 2026-12-28); the phase detail is in `docs/execution-plan/archive/phase-68.md`.
- `origin/main` taken in (`467e3bb3`, up to `f52caa52`): Phase 69 (what Trash and the Archive keep; four migrations, on production since its close; the Undo of a project's move in one call). In `src/` both phases changed `supabase-store.ts` with its writes test, `datastore.ts`, `copy/feedback.ts` and the copy table's test, at other places; they merged by themselves. Two documents conflicted: the plan (this phase's rows from here, Phase 69's from `main`, the totals counted for both) and `Issues_Deferred.md` (both sides' rows; the two rows of Phase 67 that this phase closed stay closed).
- Diff read against the plan and this ledger: no change without a reason in one of them. Two differences between the code and the canonical documents, both found by the close review: its first finding, and a sentence that SPEC Write feel lacked (below).
- Conformance (PLANNING_STANDARD §6): no Blocking finding. No edit in `supabase/` and no new `DataStore` method (one read removed, `getChildDeadlineConflicts`); no store import outside `src/hooks` (lint); one action, one call, with the exception written there for a step's date and its place; no theme id read; nothing new in browser storage; copy in the resources. Advisory: none.
- Items: MI-1, MI-5 and mi-11 deferred, and mi-2's part for the Calendar, each with a row in `Issues_Deferred.md` and in PROMOTION_MAP §6; the target of mi-11 there, "the phase that next works in `snapshot-store.ts`", is the close's proposal. mi-10 closed. The low findings of the Checkpoints stay there, with no item.
- Gate watch for the next phases: the tests in the header, those of Phase 69's header, and `triage-workspace.test.tsx` ("keeps the workspace mounted and focus off BODY…").
- Lessons: five new entries in `LEARNINGS.md` (React Patterns four, one of them from the close review; Testing one) and three older ones extended (Radix UI one, Testing two). Dropped: Task 322's, which an older entry says already ("Serialize gates that share generated output"). No new rule for `CLAUDE.md` or the planning standard; no older entry became obsolete.
- Workflow findings to file: none (no `Workflow note:` and no `(skill)` lesson in this ledger).
- Trials and holds: #28 (hold): not met, since this phase gave the project no browser tests.
- Next.js, read again 2026-12-28: the header's line and those of Phases 66 and 69 do not hold. Eight advisories list 16.5.1, published on 2026-12-15, fixed in 16.5.2 (the latest is 16.5.3). By their own preconditions:
  - High, none applies: GHSA-7v27-pfr2-q832 (self-hosted, `images.remotePatterns`; neither here), GHSA-8887-pcm3-cj28 (self-hosted, uploaded bytes served from the same origin; none), GHSA-88fg-wmqf-r2vf (self-hosted, a streaming Route Handler; the app has none), GHSA-rq6j-fh97-5944 (self-hosted, a custom `distDir`; not set), GHSA-4f2j-f7g9-g3gf (Vercel, a Server Action that redirects; the app has none).
  - Medium: GHSA-ccxq-p9j9-rxm5 applies: `next/font/google` with Turbopack, for someone who can intercept the font requests of a development or production build; changed CSS of a build could then reach users after the deploy. GHSA-v7pf-f7p7-pj9g (a `<Link>` with an address from outside; ours are fixed) and GHSA-v3w4-h9c5-whmh (middleware; none) do not.
  - So Phase 59 is not created by its rule (high or critical, and applying); the upgrade (16.5.3 is the latest) is a separate job after this merge and before Phase 70 opens (user, 2026-12-28).
- Close review (`expert`, 2026-12-28, on `af083848`, in its own browser): two Fix now, six notes; no Blocking rule broken.
  - Part 2, medium, rare, Tasks 334 and 316: "An agreed task date is lost without a word when a step moves the task's deadline during the slow read", once the window is closed → fixed: a deadline that a step's date gives the task from this tab does not count as a newer choice (`waiting-due.ts`). The first form of the fix kept only the last such date, for good; its review found that an old one could hide a newer choice and that two steps still lost the date. Reworked: only what had no answer as the read began, or was sent during it.
  - Part 2, medium, rare, Tasks 316 and 317: "A step's late question opens over the pulling window, and its answer sends the keys behind that window" → fixed: a toast tells the refusal while another question is open, and neither the step list nor the window takes the focus from an open question.
  - Second review of the fixes: nothing to fix now; every case repeated on screen. Each new guard was taken away once, each caught by a test.
  - Part 3, low, Task 316: SPEC Write feel did not say that a step's writes wait on their task's → fixed. Part 4, low: the Next.js line above → fixed.
  - Not applied, all low, on a slow line:
    - Tasks 316 and 317: "A task's date between its old one and a waiting step's date is saved without the pulling window."
    - Tasks 334 and 316: "During the slow read, a step's question names the old task deadline."
    - Tasks 322 and 317: "The pulling window lists a step whose delete is on its way."
    - Tasks 316 and 317: "After 함께 조정, a step whose own date is still on its way shows its old choice until that answer comes."
    - Low to medium, rare, older than the fix, Tasks 316 and 334: two questions can still lie on each other when a typed time is involved ("neither path checks for an open one"); the keys are right.
    - From the reviews of the fix, very rare: "A step's date given during the read can still hide a real newer choice of that same date"; "A step's extension whose answer was lost can still end the agreed date without a word" (by reading).
  - Not checked by it: one edit-window save that both pulls and extends, a pull on its way at sign-out, and a step's date past the project's refused under the pulling window, on screen; lost answers (by reading only); a new guest after the sign-out; a real second device; touch, drags, Safari and Firefox, a screen reader, the production build with Back, English, narrow screens.
- Close gate (2026-12-28, on `docs: record the Phase 68 close review`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 7 warnings (3 in the source, 4 in git-ignored browser scripts); `pnpm typecheck` pass; `pnpm test` 5745 passed (296 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1638 passed (57 files). The same gate passed right after the merge of `main`.
