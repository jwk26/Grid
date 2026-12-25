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
Workflow note: (run-task, unattended runs; user, 2026-12-25) Task 305, which builds on the task before it, ran in the night on a branch of its own as work that could be thrown away, and was accepted. The cost: conflicts in three files when Task 304's accepted branch was merged into it → consider adding this way to `unattended.md` as an exception.

Drift check (2026-12-24, `origin/main` `72a05caf`): the main files, functions, copy rows and board scenes that the tasks name exist, and the code behaves as the plan describes where it was read. Two plan fixes (user, 2026-12-24): Task 303 names 공통-35, Task 304 names Phase 60 mi-24. The board checkouts are clean: `/Users/jwk/Documents/grid-final-board` at `d32fc5f`, `/Users/jwk/Documents/grid-final-board-bundle-4` at `956ef7a` (the proposals).
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `72a05caf`, app lane): `git diff --check` pass; `pnpm test` 4733 passed (253 files); `pnpm lint` 0 errors, 8 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files). `pnpm test:db` left out: the app lane runs it only at its close (CLAUDE.md, Local Supabase).

Unattended run (user, 2026-12-25): Task 304 only; Task 305 follows in its own folder and branch, discardable (user, 2026-12-25), and is implemented there. When Task 304 is finished, its session messages the session `task-305`.

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 304 | `⌘Enter` or 만들기 while another project is searched for or gone into (`›`) under 변경 makes nothing: the focus goes to the search. A row only highlighted by key leaves the present parent in force. The button stays lit | 변경, type a name or press `›`, then `⌘Enter` | `isElsewhereRef` in `item-window.tsx`; SPEC, Parent |
| 304 | The question's words for a project: 이 프로젝트 (만들기-111) | in a project's Grid, `+` → 프로젝트, a date after the project's | the copy table and `item-window.ts` |
| 304 | The new English (Due date conflict, Move parent's due date, Current, Discard this task?) | the window in English | the same |
| 304 | The question before text is lost stays 420px wide, as in the idea window; the board draws 480px | a title, `Esc` | `data-width` in `discard-question.tsx` |
| 304 | After a step back, a window closed on a page without a Grid gives the focus to the `+` | a title, Back to the Calendar, `Esc`, 지우기 | `giveBack()` in `create-dialogs.tsx`; SPEC, Closing |
| 304 | An older small fix: a press beside any question no longer takes the focus off its button | any question, press beside it, `Enter` | `alert-dialog.tsx`, the overlay |
| 305 | 제목은 {n}자까지 쓸 수 있어요 (만들기-34), the line over the limit in both windows, chosen by the user in place of the one built in the night | 수정 or `+` → 할 일, a title over 200 letters | the copy table and `item-window.ts` |
| 305 | 이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요. (만들기-113), when the chosen project went away | 변경 to a project that is sent to Trash in another tab while 저장 runs | the same |
| 305 | 할 일 수정 also as the name a screen reader says (만들기-10); the new English (Edit task, Edit project, Save, Discard your changes?, The task stays as it was, Moved '{name}' to {name}) | the window and its question in English | the same |
| 305 | No `↵` key in the title of an edit, as the board draws it | 수정 on any card | `isReady` in `item-window.tsx` |
| 305 | An edit refused after its window was closed is told by today's English toast | 저장, then `Esc` before a refusal | `showEditFailed` in `create-refusal.ts` |

All confirmed (user, 2026-12-25).

## Task 303 — The create window

### Current state
- Status: Accepted
- Next: Task 304
- Open: none

### Log
- Work plan:
  - **Files.** New `src/components/item-window/` and its model as pure functions: limits, what blocks 만들기, what each kind keeps and sends (a project to Home sends no deadline), the line of a project's target. New parts `seg`, `radio`, `swatch` with catalog specimens; `parts.css`, `globals.css` and token rows. `create-dialogs.tsx` shows the window but for a task without a parent. `quick-capture-store.ts` requests carry `grid` (id or Home, level) apart from the parent, from `grid-runtime.tsx`, `calendar/layout.tsx` and `launcher.tsx`; both `+` buttons become openers, which send none today. `use-pending-action.ts`: a dimmed state that keeps the focus. `create-refusal.ts`: the window's lines; the old dialog keeps its own. The full-Grid read and the first colour become hooks. `date-first-deadline-picker.tsx`: the window's form behind a prop, so the task window, the breadcrumb and Edit Node change only Week. Copy resources, table and `copy-table.test.ts` together.
  - **Focus (Phase 64 mi-5).** The hold of `idea-window.tsx` becomes a shared hook: the focus goes back to what had it in the window, a field with its caret; the window's popovers count as inside. The opener is kept beside `createDialog`, since a new request object reads as a new window.
  - **Saving.** The fields are read-only; the full-Grid line and the first colour stand still, since the pending item is in view at once. A refusal line goes with the next change. Each press makes a new id; once an outcome did not settle, a later refusal in that window keeps 알림-16's line, since the first item can hold the cell.
  - **Title.** A textarea needs its own `Enter` guard; `guardSubmitEnter` leaves it alone.
  - **Stage 1, the window at rest:** failing tests first; then parts, window, icon popover, host, a working deadline row with 일주일 뒤 (its other callers before and after), `maps/grid.json` (`create-title-field` too); 6 comparisons, `refused` by eye; `expert` review (high). User looks at or decides: the scenes, the refusal line, 홈 on the Calendar, and words the table lacks: 프로젝트 제목 (placeholder), {이름}에 빈 칸이 없어요. 항목을 옮기거나 지워 주세요. (full Grid), 만들기-41 to 만들기-46, 공통-35, the English.
  - **Stage 2, the date picker:** 시간 only with a date, 시간 지우기, the calendar beside the window, 28px cells; 3 comparisons, `edit-node-time` by eye; `expert` review (medium). User looks at or decides, at Finish: these, and whether another date keeps the time (proposed: yes; today it is dropped).
  - **Until Task 304, on this branch only:** closing works as today, without a question; no 변경; a task in a full Grid gets the project's sentence; 할 일 is dimmed without a reason where no parent is known; a deadline past the parent's gets a temporary line in the device language. The Create Bit dialog keeps its part of Phase 61 mi-5 and mi-6, Phase 55 mi-2 and Phase 3 Issue 5 until it goes.
  - **Verify.** The plan's tests and browser list, and: an unsettled create, then `cell_taken`; the last free cell; a deadline set, then 프로젝트 on Home; a late Ideas row with the focus on 취소 and in a popover; a double click on the `+` menu's row. Safari's icon button: the user, at Finish. App-lane gate; `expert` at Finish (high).
  - Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Decision: go-ahead on the work plan (user, 2026-12-24).
- Question: the words of stage 1. Recommended: the new rows as they stand in the window (만들기-41 to 만들기-46, 만들기-106 to 만들기-109, 공통-35, and the English); and for a project whose target went away, 이곳에는 프로젝트를 만들 수 없어요. in place of 만들기-95, which says to choose another project though a project's window has nothing to choose. Accepted: stage 1 and its words, the recommended ones (user, 2026-12-25). Reflected in the commit of stage 1.
- Fixed on the way: the date picker's small windows drop the repeats of a held `Enter`, in the task window, the breadcrumb and the Edit Node dialog too, which share the code.

- Decision: accepted but for one change: a `×` on the date and one on the time, in place of the one at the row's end; the rest "모두 정상동작 확인했고 좋음", Safari, the kept time and the proposals for mi-1 to mi-3 included (user, 2026-12-25).
- Decision: Task 303 accepted, with the two `×` and the proposal for mi-4 (user, 2026-12-25).

### Checkpoint
Stage 1 (accepted by the user, 2026-12-25, at the first judgment)
- Changed: the create window and its parts, its host and requests, the refusal lines, the shared focus hook, the deadline row, copy, tokens, map.
- Verified: typecheck; lint 0 errors; tests of the plan's list for this stage; 6 comparisons at 1920×960; own browser checks from `+`, the empty-cell menu and `⌘Enter`, on Home, Grids, the Calendar, Trash and the Ideas page, with refused, unsettled, slow and offline answers, 1024×768, forced colours, English and Hangul.
- Differences kept: the font and the secondary grey (`DP-VIS-01`), focus rings as outlines, no 변경 (Task 304), no 종일, 일주일 뒤, the 2×2 icon, dates and colours of the data.
- Please check: the 6 scenes, the refusal line, 홈 on the Calendar, the words above.
- Review: 1 focus taken from the title after the icon picker (medium, fix now) → fixed; 2 focus lost when the window closes over a small window (medium, fix now) → fixed; 3 a held `Enter` on 취소 or `×` presses the `+` (medium, fix now) → fixed; 4 a held `Enter` on a day reopens the calendar (medium, fix now) → fixed; notes on the unsettled title, 마감 지우기, the full Grid before a title, a pasted title, pickers while saving, the task window → fixed.
- Review, open (low): "`useHoldFocus` counts every popover on the page as the window's own"; "The focus ring of 시간 지우기 is a square box over the separator line" (stage 2).
- Not checked: Safari; touch; "a parent's date changed in a second tab"; a project's window on Archive; `pnpm build` (Finish).

Stage 2 (2026-12-25)
- Changed: the calendar's place (`date-picker-place.ts`), 28px cells, 시간 지우기, a new day keeps a time that was given (proposal, judged at Finish), map.
- Verified: 3 comparisons (1920×960, 1024×640 twice), `edit-node-time` by eye, own browser checks at four sizes.
- Review: 1 the calendar beside the window moved under the pointer at a month of six weeks (medium, fix now) → fixed; 2 the first press after a longer title was lost, the hint `↵ 만들기` changed the wrapping (medium, fix now, from stage 1) → fixed; pressing the chosen day closes the calendar, time fields read-only while saving (notes) → fixed.
- Review, open (low): "emptying the time fields does not remove the time" (older); "an incomplete or invalid time is dropped without a word" (older); the calendar's place "is worked out only on opening", so a resize while it is open can flip it over the title; "The calendar does not follow scrolling"; at 1024×640 with a 200-letter title the time window touches the parent row's box "by about 4px, on an empty part", and the deadline row "sits under the bottom fade"; "a pasted tab stays in the title".

Finish (2026-12-25)
- Verified: `git diff --check`, lint (0 errors, 5 warnings), typecheck, build, 4815 tests; the 9 comparisons again after the last fixes, no new difference.
- Review: nothing to fix now; notes: the calendar opened on today's month (medium, older) → fixed in the window; the chosen date and the title's focus in forced colours, an arrow key while saving, document gaps → fixed.
- mi-1 [Deferred, user, 2026-12-25]: the calendar opens on today's month, not the chosen date's, in the task window, the breadcrumb and the Edit Node dialog — cause: no `defaultMonth`; the plan gives these callers only the button's name — fix: the Edit Node part is done, since Task 305 replaced that dialog; the task window and the breadcrumb wait for the phases that redraw them (`Issues_Deferred.md`).
- mi-2 [Closed: Task 304, user, 2026-12-25]: emptied time fields keep the time, and an invalid or incomplete time vanishes without a word (low, older) — fix: Task 304, which reworks when the time window finishes (user, 2026-12-25).
- mi-3 [Closed: left as it is, user, 2026-12-25]: the open calendar ignores a resize and scrolling; at 1024×640 with a 200-letter title the time window touches the parent row and the deadline row lies under the fade; a pasted tab stays in the title; `useHoldFocus` counts every popover as the window's own; while saving, `×` and a mouse press on another choice move the focus, though no value changes (low) — proposed: leave.
- Review of the fixes: 1 the focus ring of a chosen button was dark on black in a dark forced-colours theme (medium, fix now) → fixed; the chosen date is filled in forced colours in the breadcrumb, the task window and Edit Node too, which share the button (kept). No automated test covers forced colours.
- Unresolved until Task 304: "열기 on a toast closed a window with a typed title without asking"; Phase 61 mi-5 and mi-6, Phase 55 mi-2 and Phase 3 Issue 5 stay open for the Create Bit dialog and, but for mi-5 and mi-6's create part, the Edit Node dialog.
- Decided without asking: the held `Enter` fix also in the other users of the picker — undo: drop `dropAnswerRepeats` there.
- Please check: the date picker (시간, 시간 지우기, the calendar beside the window), whether another day keeps the time, the icon button in Safari.
- Not checked: "Safari"; "Sign-out with the window open: I only read the code".
- Lesson: a layout that changes with the focus or with the content loses the press that caused it → press, with a real mouse and a pause between down and up, right after typing; and page a calendar from one place.
- Change asked for at Finish (2026-12-25): the two `×`; 시간 지우기 left the small window; the date shows after 오늘 and 일주일 뒤 too. Gate again: 4816 tests, then the focused ones after the last lines, lint, typecheck, build. Review: nothing to fix now; notes: the `×` answers up to the pill's end, a test for read-only → fixed; "a date in another year shows no year" (low, older) → mi-4.
- mi-4 [Deferred, user, 2026-12-25]: a date in another year shows no year on its button (low, older) — fix: with the date formatter's next change.

## Task 304 — The parent field, the deadline question and the ways out

### Current state
- Status: Accepted
- Next: Task 305
- Open: none

### Log
- Work plan:
  - **Files.** `item-form.ts`: the task's parent in the form; pure rules for "something to lose" and for whether the window stays, closes or reads its parent as none. New: `src/lib/utils/deadline-question.ts` (when it asks, what 취소 restores, when an agreement lapses), `parent-field.tsx`, `src/components/ui/deadline-question.tsx` with a specimen, on `DiscardQuestion`'s guards, drawing its last values while it closes (Phase 60 mi-24). `parent-list.tsx`: the 현재 mark. `date-first-deadline-picker.tsx`: the window form. `use-create-item.ts`, `use-grid-actions.ts`: `extendParent`. The host, the request, the Calendar layout, the launcher's row. The idea window's way of being left becomes a hook for both windows. Removed: the plan's three components, their tests and lines, and what SPEC says of them. Copy with its table and test; `maps/grid.json`; `parts.css`, token rows.
  - **Agreement.** It names a parent and the latest date agreed, and lapses when a finished choice fits again, clears the date or takes another parent; 취소 restores all that stood before, the agreement too. `extendParent` goes only with an item that is later and covered. The question reads live dates, since a refusal carries none, and only one is open; a toast's 열기 counts as 취소 first. One that opens by itself or after a key ignores answers for half a second.
  - **Time (mi-2; new in SPEC).** No hour, no time; an hour alone is on the hour; no minute without an hour; digits only, and one that makes 25 or 75 is not taken. Every way of closing the small window reports once. A press on 만들기 with it open asks as 만들기 does.
  - **Page change.** With a title or a running save the window takes the new page in the same render; only the opener is dropped. The menu's cell counts whenever the item goes into the opened Grid. Closed later, the focus goes to the task window, the Grid's stop, or the `+`.
  - **A Grid that goes away.** The opened one closes the window if the item goes there, and a refusal that finds it gone is told by the toast; a chosen one reads as none and the list opens, but stands as sent while a save runs; the opened one gone while the task goes elsewhere dims 프로젝트 (상태-40). Its level is read live.
  - **Stage 1, the parent field:** every task in the window, a Grid that goes away, focus on the Calendar (from the launcher too), a full parent told once, the old dialogs out. `expert` (medium). User looks at or decides: none.
  - **Stage 2, the deadline question** and the time. `expert` (high: it writes a second record). User looks at or decides: none.
  - **Stage 3, the ways out:** the question before text is lost, a toast's 열기, the page change; 6 comparisons, the proposals by eye. `expert` (medium). User looks at or decides, at Finish: the 6 scenes, the full parent, the 현재 tag, 이 프로젝트 in the question, the new English.
  - **To decide now:** when the question comes at 만들기 itself, 상위 마감일 늦추기 goes on with the create (저장 the same in Task 305), and 취소 only returns to the window. Recommended, since 만들기 was already pressed; it changes SPEC's "Nothing is written then".
  - **Verify.** Failing tests first; the plan's lists of tests and browser checks; also Back during a save that is then refused, and a refusal that arrives before the parent's new date; Back on the production build; the launcher's list and the idea window before and after. App-lane gate; `expert` at Finish (high).
  - Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.

- Decision: go-ahead on the work plan, unattended to the end of Task 304 (user, 2026-12-25).
- Decision: when the deadline question comes at 만들기 or 저장 itself, 상위 마감일 늦추기 goes on with the save, and 취소 only returns to the window (user, 2026-12-25). Reflected in SPEC, A deadline later than the parent's.
- Trial #21 (hold): followed `unattended.md`; one task in the night.
- Standstill: the user stopped the run from 02:58 to 04:15 (2026-12-25), in stage 1; no usage limit was hit.
- mi-12 [Closed: left as it is, user, 2026-12-25]: `deepest-notice.test.tsx` "shows on the Grid of a level 2 Node, with the focus on 확인" passed its 5 seconds once, while two test shards, lint and typecheck ran together; it passes alone and in the same shard run again (low, tests) — cause: the first import of the file under load (unconfirmed); at the acceptance `hierarchy-explorer.test.tsx` "defines fixed geometry…" did the same at a machine load of 19 — run it again when it happens.
- Review (stage 1): 1 a full parent told twice, once with "try again" (medium, fix now) → fixed; 2 a save that could not be confirmed told as failed when its Grid went away (medium, fix now) → fixed; 3 `Esc` from the list itself lost the focus (medium, fix now) → fixed; notes: `⌘Enter` during a search, the list across the kinds, the order of two reads → fixed; "After a refusal because the chosen parent went away, the list opens but the focus stays in the title" (low) → open.
- Review (stage 2): 1 a long project name pushed both buttons of the question out of the card (high, fix now) → fixed; 2 a question opened again while the last one fades out left the keys to what lies behind (medium, fix now) → fixed, in the question before text is lost too; 3 a lost create whose Grid went away closed without a word (medium, fix now) → fixed; notes: a question that came back by itself, a typed time left by 취소 → fixed; "emptying the hour with `Backspace` also drops the minute" (low) → open, as planned.
- Review (stage 3): 1 two questions stacked when the window was left with the time window open (medium, fix now) → fixed; 2 after Back and Forward the focus was nowhere once it closed (medium, fix now) → fixed; 3 a double click on `×` or 취소 acted on the page behind (medium, fix now) → fixed; notes: a press beside any question took the focus off its button (low, older) → fixed in the shared alert; the `+` in SPEC Closing → added; "A toast's 열기 may go on without an answer" when the Grid goes away meanwhile (low, from the code) → open.
- Decision: the line of a full Grid leaves the name out, for a project and for Home: 빈 칸이 없어요. 항목을 옮기거나 지워 주세요. (user, 2026-12-25).
- Decision: Task 304 accepted, with the choices of the unattended run (user, 2026-12-25).

### Checkpoint
- Changed: the parent field with the launcher's list; the deadline question and the one call for both; the window's time fields; the ways out, shared with the idea window (`use-leave-window.ts`); a page changed under the window; the host; the old create dialogs, the parent selector and what only they used are gone; SPEC, tokens, copy, map, a catalog specimen.
- Verified: the app-lane gate (4833 tests, lint 0 errors, typecheck, build, `git diff --check`); 6 comparisons, the proposals by eye; own browser checks from Home, a Grid, the Calendar; Back and Forward on the production build; English, 1024×768, forced colours.
- Differences kept: the ones known before the first comparison; the font and the greys (`DP-VIS-01`); the arrows of the key chips are icons, so the chips are wider; the question before text is lost is 420px.
- Please check: the 6 scenes; a full parent; the tag 현재; the question for a task and for a project; and the list of the unattended run at the top of this file.
- Decided without asking: a time that was typed and a date pressed over its open window are taken back together, a parent pressed over it leaves the time — undo: `isParent` in `create-dialogs.tsx`.
- Closes with acceptance: mi-2; Phase 55 mi-3 and mi-2, Phase 61 mi-8, Phase 3 Issue 5, and the create part of Phase 61 mi-5 and mi-6; Phase 60 mi-24 for this question only.
- Unresolved (all low): "A late time can stay without a question" after 취소 at another parent (만들기 asks); "emptying the hour with `Backspace` also drops the minute"; "the list opens but the focus stays in the title" after a refusal because the parent went away; "A toast's 열기 may go on without an answer" when the Grid goes away meanwhile; "the comparison map breaks again in January" (days picked by number); mi-12.
- For Task 305 (Finish review, from the code): `valuesOf()` sends no date for a project on Home, so an edit would wipe one; `mustAsk()` has no "changed here" condition; `blockOf()`, the red edge and the list count the item's own full project as full; `hasToLose`, `onGone`, `targetOf`, `send()` and `windowRefusal()` need an edit's answer.
- Not checked: "Safari, Firefox, touch, a real Hangul keyboard, a screen reader, and sign-out with the window open"; an offline extension on screen. (The `+` on Trash, which a reviewer could not press, has no action there, as before Phase 65.)
- Lesson: a small window that reports as it closes comes after the press that closed it → test every way out with it open. A question that opens while the last one fades out gets no focus from Radix → give it on each opening.
- Review: stages 1 to 3 in the Log. Finish: 1 만들기 made the task in the old project while the list showed another one it had gone into (medium, fix now) → fixed; notes: a typed time taken back with the parent, leftover words, two tests → fixed. Review of those fixes: nothing to fix now; a single space counted as a search (low) → fixed.

## Task 305 — The edit windows

### Current state
- Status: Accepted
- Next: the phase branch takes this one; then `/end-phase 65`
- Open: none

### Log
- Decision: runs overnight on 304 before its acceptance, on its own branch, discardable (user, 2026-12-25). Its work plan is reviewed by an `expert` in place of the user's go-ahead; what the user would have been asked is built as recommended and marked [proposal] (user, 2026-12-25).
- Work plan:
  - **Files.** `item-form.ts`: an edit's start values, its changes against them, "something to lose", what blocks 저장, when a deadline is asked about. New `use-edited-item.ts` (the item, live) and `use-edit-item.ts` (the one owner of the save). `use-node-actions.ts`, `use-bit-detail-actions.ts`: wider options. `quick-capture-store.ts`: a request to edit in the same slot as one to create, so there is one window and a user change ends both. `create-dialogs.tsx`, `item-window.tsx`, `title-field.tsx`: the edit form. `use-parent-list.ts`, `lib/utils/parent-list.ts`: the item's own project is never full. `create-refusal.ts`, `create-toast.ts`, copy with its table and tests. `grid-view.tsx` asks for the window for both cards; the two pages lose their dialog. Removed: `edit-node-dialog.tsx`, `dialog-fit`, their tests and copy, the `"title"` wish. SPEC, DESIGN_TOKENS, SCHEMA, `maps/grid.json`, the deferred rows.
  - **What is sent.** Only fields that differ from the opening, titles compared trimmed; the date and all-day go together; a project on Home sends no date. Icon and description of a task are never sent. The shown icon or colour chosen again is no change. Nothing changed: it closes, offline too.
  - **The parent** follows the item, which another tab can move, until one is chosen here; a move is a chosen parent that is not the item's own now. Choosing the item's own clears the choice; a chosen one that goes away reads as none, and the list opens. A move goes with its cell (`findCreateCell`) in the one `updateBit`.
  - **The deadline question** comes only when the date or the parent changes here; with the date unchanged it reads the item's date as it is now. A project always names `parentDeadline`; both go with `report: false`.
  - **While it saves** the item is already shown as changed, so its parent and the full Grid stand as they were sent.
  - **Outcomes** as for a create; one kept closes the window. A late refusal: the rolled-back edit toast; a late unsettled one: 알림-16. After an unsettled save, once the live item holds what was sent, nothing is left to lose and 저장 ends as done, the moved toast included. That toast comes only when the item, read again, is there; both its names get their particle (`particles.ts`).
  - **Ways out.** The question for any change; the item trashed, archived or deleted closes the window without one; a page change keeps it only with a change or a save.
  - **Focus** goes back to the item's card, found by its id, and after a move to the cell it left, read before the write; with neither, to the Grid's stop.
  - **One stage:** all of it. `expert` (high: it writes user data), then Finish. User looks at or decides, at Finish: the scene, a project's window, its question, the moved toast, the words below.
  - **[proposal]** {n}자를 줄이면 저장할 수 있어요; 이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요.; the English of the new rows; 만들기-10; the late refusal toast stays English; no `↵` hint in an edit's title, as the board draws it.
  - **Verify.** Failing tests first, for the plan's list; the app-lane gate; own browser checks on port 3005 with the label `task305`; Back on the production build; 1 comparison, the proposals by eye; `expert` at Finish (high). No database reset, no `pnpm test:db`.
  - Learnings: React Patterns, Radix UI, CSS / Tailwind, Visual Verification, Accessibility, Testing.
- Review (work plan, `expert`, xhigh): no blocker; four gaps (a chosen project that goes away, an unsettled save, the own project chosen again, the particle of the second name) are in the plan now, and the notes are followed. Accepted as it is: a project moved to extends to the item's stored date, which another device can have made later meanwhile (low).
- Review (stage): 1 a move lost what was typed when the chosen project went to Trash while it was saved (medium, fix now) → fixed; 2 a colour changed and changed back counted as a change and replaced the stored one (medium, fix now) → fixed, for the icon too; 3 the second press of a double click on 저장 reached the Grid behind (medium, fix now) → fixed, for 만들기 too; notes: "an unsettled move that did land is never told if the window is left by `Esc`", two comments, the deferred rows → fixed; "the deadline question can name a date the window does not show" after another tab changed it (low) → open.
- Decision: Task 304's accepted branch (`138e8155`) is merged into this one; conflicts keep both sides, the full Grid's line as in Task 304 (user, 2026-12-25). Gate again: 4907 tests, lint, typecheck, build.
- mi-13 [Closed: fixed, user, 2026-12-25]: a card dropped on a cell that holds another one goes back and then cannot be dragged any more, by mouse or by `Space`, until the page is read again; one such drop is enough when the answer comes fast (medium, older; found by the user at the visual check, 2026-12-25) — cause: the refused card is drawn in both cells for a moment, and the copy that fades out takes the drag registration of the same id with it (`grid-view.tsx`, `DraggableBitCard` and `DraggableNodeCard`; `useDraggable` of `@dnd-kit/core`); with an answer after 1.2 s it does not happen; the drag code is as on `main` — proposed: a drop on a taken cell writes nothing (`use-dnd.ts`), and a card that fades out does not register.
- Decision: mi-13 is fixed now, on this branch, in its own commit (user, 2026-12-25).
- Review (mi-13's fix): nothing to fix now; its cause is gone, also for a project that is dropped onto. Notes, all low, open: "a wide task over a project's cell" goes back without a word when its left edge lies over the project and the pointer beside it (older; before, a toast came); "grabbing the copy that is fading out" within 0.2 s lifts nothing, the next drag works; a tab with old data refuses a cell that another tab has emptied; a keyboard drag while another tab moves the card drops nothing (older).
- Decision: the line over the limit says 제목은 {n}자까지 쓸 수 있어요 in the create and the edit window, in the words of 아이디어-10; 만들기-112 is not used (user, 2026-12-25). Reflected in SPEC, Fields, and in the acceptance of Task 303 in the plan.
- mi-14 [Deferred, user, 2026-12-25]: a wide task grabbed near its right end and dropped beside a project goes back without a word when its left edge lies over the project, though the pointer is over an empty cell (low, older; before mi-13's fix a toast came) — cause: the drop counts for the cell under the card's left edge (`cellUnder`, `grid-dnd.ts`) — fix: the card family phase, with the card's width (mi-8).
- Decision: Task 305 accepted, with its rows in the list at the top (user, 2026-12-25).

### Checkpoint
- Changed: the window's edit form and its host, one save owner (`use-edit-item.ts`), the item read live, 수정 of both cards, the moved toast, refusals, the task's own project in the list, copy, tokens, map; the Edit Node dialog, `dialog-fit` and the title-focus wish are gone; SPEC, DESIGN_TOKENS, PLANNING_STANDARD, the deferred index.
- Verified: the app-lane gate (`git diff --check`, 4907 tests, lint 0 errors, typecheck, build); 1 comparison, the proposals by eye; own browser checks of a move, both questions, refusals, offline and a late refusal; Back, a double click and a Hangul syllable on the production build. After mi-13's fix: 4911 tests, lint, typecheck, build; after the last text 4910 tests (its own row went), lint, typecheck, build.
- Differences kept: the ones known before the first comparison; the font (`DP-VIS-01`), which moves the heading and the buttons by up to 3px; the title's focus edge, which the scene draws without focus.
- Please check: 할 일 수정; 프로젝트 수정 and its question; a move with its toast and 열기; the rows of Task 305 in the list at the top of this file.
- Decided without asking: 저장 stays lit with nothing changed and closes the window — undo: `isDimmed` in `item-window.tsx`. A move always has its toast, also when its new project is in view — undo: `showMovedToast`.
- Closes with acceptance: mi-13; Phase 60 mi-35; the create and edit part of Phase 60 mi-34; the Edit Node part of Phase 55 mi-1 and of mi-1.
- Unresolved (all low): "that move is not told when a step back closes the window", after a save that could not be confirmed; "할 일은 바꾸기 전 그대로 남아요, although the change may be saved" in the same state; "the deadline question can name a date the window does not show" after another tab changed it; a project moved to extends to the item's stored date, which another device can have made later.
- Not checked: "an old icon without a drawing, a signed-in account, and touch"; "a real Hangul keyboard, a screen reader, Firefox and Safari"; "the first-visit notice of the deepest level appearing under an open edit window"; other tabs only by "synthetic focus events, not a real tab switch".
- Lesson: an optimistic write changes the live item while its window still saves, so a rule that reads the item's place must stand still until the answer.
- Review: the stage in the Log. Finish: nothing to fix now; notes: three missing tests, stale text → fixed; the rest under Unresolved.

## Quick add check (2026-12-25)

An `expert` checked quick add on `main` `72a05caf` in its own browser, since the reviews of Tasks 294 and 295 (Phase 61) had hardly seen the screen; its report is the user's `2026-12-25-quick-add-review.md`, outside the repository. Older than Phase 65, and nothing was fixed. All seven are deferred to the card family phase (user, 2026-12-25).

- mi-5 [Deferred, user, 2026-12-25]: When creates fail one after another, the earlier title cannot be read again: only "2개를 만들지 못했어요." shows and neither text comes back to a field; with the account limit only the last title shows. SPEC contradicts itself: Quick add "Failure" (the toast "names the title") against the Feedback copy table (알림-14; "a repeat shows the newest name"). An unsettled create (알림-16) is never merged, for this reason. Rare: failures within a short time. (medium) — cause: `src/lib/copy/feedback.ts` (561, 566), `src/lib/feedback/toast.tsx` (135) — fix: the card family phase; settle which SPEC line holds.
- mi-6 [Deferred, user, 2026-12-25]: The toast "만들었어요" lies over the field of the top-left cells: what is typed there is out of sight for about 4 seconds, at 1440, 1152 and 1024 too. A press on the covered neighbour cell hits the toast, no field opens and the text typed then is nowhere; under a resting pointer the toast stays. Met each time the Grid is filled from the top left. SPEC has no rule for it. (medium) — cause: the toast's place, `--toast-place` (top-left), and `app-toaster.tsx` — fix: the card family phase; decide where the toast goes while a field is open.
- mi-7 [Deferred, user, 2026-12-25]: When the project goes to Trash in another tab, the text being typed goes without a word and without a toast. As SPEC says ("creates nothing", ST30). (low to medium) — cause: `quick-add-field.tsx` (237) — fix: the card family phase; the user decides whether it should be told.
- mi-8 [Deferred, user, 2026-12-25]: A long task card covers several cells beside it, worse than Phase 55 mi-6 says: a title of about 54 letters is 6 cells wide (594px) at 1920, so a press on the empty cell beside it opens that task or its menu; a card of 200 letters reaches the end of the row. (low to medium) — cause: the Bit card's width — fix: the card family phase; with Phase 55 mi-6 and Phase 48 mi-5.
- mi-9 [Deferred, user, 2026-12-25]: Leaving for another page with text in the field, the toast can leave out the place: from Home into a project it says "만들었어요" and not "홈에 만들었어요" with 열기. When the answer comes before the page has changed (seen up to 150 ms, right at 300 ms); how often in production is not known. (low) — cause: `create-toast.ts` (25) — fix: the card family phase; judge the page by where the text was typed.
- mi-10 [Deferred, user, 2026-12-25]: A cell that another tab took, not known here yet, is refused instead of giving the nearest empty one; the text is left only in the toast's title. SPEC "What it makes" and "Failure" read differently. (low) — cause: not recorded — fix: the card family phase; settle which SPEC line holds.
- mi-11 [Deferred, user, 2026-12-25]: With a long text, `Home` cuts the right end without the fade; the fade is on the left only. (low) — cause: `parts.css` (1188) — fix: the card family phase; a fade on the right too.
- Not checked there: Back and the real answer times on the production build; `Tab`'s next focus and `Tab` within a syllable (the development "State switch" button takes the focus); the bottom-right cell at 1152; a project archived in another tab; the last cell taken by another tab; a second real account; a real Hangul keyboard, touch device, screen reader, Firefox and Safari.

## Close — 2026-12-25

- Phase 65 closed through `/end-phase`. Tasks 303, 304 and 305 accepted (user, 2026-12-25); the phase detail is in `docs/execution-plan/archive/phase-65.md`. No migration and no change under `supabase/`, so the merge is the deploy.
- `origin/main` had not moved since the start (`72a05caf`), so nothing was merged in. Task 305's night branch (`phase-65/task-305-night`) holds no commit that this branch lacks; it and its folder go with the clean-up (user, 2026-12-25).
- Diff read against the plan and this ledger: no change without a reason in one of them.
- Conformance (PLANNING_STANDARD §6): no Blocking finding. Advisory: `src/hooks` and the stores take types from `src/components/item-window/item-form.ts`, against the usual direction; types only.
- Items: mi-1, mi-4 to mi-11 and mi-14 deferred (user, 2026-12-25), rows in `Issues_Deferred.md`. Closed with their accepted tasks, and moved to its resolved table: Phase 3 Issue 5, Phase 55 mi-2 and mi-3, Phase 60 mi-35, Phase 61 mi-5 and mi-8, Phase 64 mi-5. The rows of Phase 55 mi-1, Phase 60 mi-24 and mi-34 and Phase 61 mi-6 name only what is left. The low notes of the three Checkpoints and of mi-13's review stay there, with no item.
- The React Compiler, read with the compiler itself: `ItemWindow` and `WindowHost` are not compiled (row Phase 55 mi-1); the other new components are.
- Lessons: six go to `LEARNINGS.md` (React Patterns, two, one of them from the close review; Radix UI, two; dnd-kit, from mi-13; Visual Verification). None became a rule, none was dropped, and no older entry became obsolete.
- Workflow findings to file:
  - "run-task: an unattended run can build on an unseen task on a branch that can be thrown away" (`apply-now`): it worked once (Task 305); `end-phase` step 5 does not know of the extra folder and branch, so the user had to name them. Conditions (user, 2026-12-25): only when the user has said first that the work may be thrown away; an `expert` reviews the work plan in place of the user's go-ahead; the user looks at it only after the task before it is accepted and merged into it.
  - "end-phase: narrow parts 1 and 3 of the close review" (`apply-now`): over three closes (Phases 63, 64, 65) neither found anything of its phase; part 1 only when the close fixed code or merged `main`, part 3 only the rules that the diff touches.
- Close review (`expert`, 2026-12-25, on `92fd829e`, in its own browser; #24): one Fix now, three notes.
  - Part 1 (what the close changed, the merge of Task 305's night branch): nothing found.
  - Part 2, medium, unlikely, Task 305 (`editForm()`, `changesOf()`): "An edit window reopened during its own save can say it saved when it did not": 저장 with a new title, `Esc`, 수정 on the same card before the answer, then a refusal: the window went on showing the new title, and 저장 sent nothing and closed → fixed (`4017ae4f`, `followStart()`), with tests that failed before.
  - Part 2, low, rare, Tasks 303 and 305: "An edit typed on a task whose create is still on its way is lost if that create is refused"; as SPEC says, since the item is gone. Not applied.
  - Part 2, low, probably not reachable, older: "A session swapped only in browser storage is not noticed as a new user"; with the sign-in library's own broadcast nothing leaked. Not applied.
  - Part 3 (Blocking rules): nothing found beyond the first.
  - Part 4, low: SPEC's file rows left out `parent-field.tsx`, `use-edit-item.ts`, `use-edited-item.ts`, `use-hold-focus.ts` and the moved toast → fixed.
  - Review of the fix (`expert`, before the commit): nothing to fix now. Notes, all low: "저장 pressed in the reopened window before the earlier save is refused still drops the earlier change" (its toast tells it); "The original defect remains when the refusal itself brings a newer version of the task" (another tab changed the task and its project's date meanwhile); "A lost answer followed by a rename elsewhere could write the older title back" (by reading); not applied. SPEC's new sentence said slightly too much → fixed.
  - Not checked by it: `⌘Enter` with a chosen parent in a level 2 Grid; the focus back to a real opener after the launcher; a change of account through the account window (simulated with the library's broadcast); Back on the production build; a restore under an open window; an answer after the 15-second limit; Safari, Firefox, touch, a real Hangul keyboard, a screen reader.
- Trial results to file:
  - #24: worked: one medium defect that no task review had reported, in part 2, on a combination that the request named (a late answer, then the same item again). Part 1 found nothing at three closes and part 3 nothing of its own: narrowing both is a finding of its own, above. Parts 2 and 4 stay. The issue is closed.
  - #18: worked. The #24 line was compared with Phase 64's at the start, and no rule of it turned out to be missing by the close. The issue is closed.
  - #21: worked. One night, Task 304 with a list of choices, Task 305 as above; the one standstill (02:58 to 04:15) was the user's own stop, no reset hit a running check, and the user judged both tasks the same day. The issue is closed.
- Next.js: no advisory published since 2026-12-15 (read again 2026-12-25), so Phase 59 is not created.
- Close gate (2026-12-25, on `docs: record the Phase 65 close review`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 4 warnings (baseline 8); `pnpm typecheck` pass; `pnpm test` 4917 passed (259 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1319 passed (51 files).
