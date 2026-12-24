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

## Task 300 — A lint rule for the hook boundary

### Current state
- Status: In Progress
- Next: the full gate and the Finish review
- Open: MI-1, mi-1

### Log
- Work plan (reviewed by `expert`; its 5 fix-now items are in it):
  1. **Opening behind a hook, then the rule.**
     - (+) `src/hooks/use-open-item.ts`: `useOpenItem()` gives `(item) => Promise<result>`, as `useOpenIdea()` does. Today's `openItem()` moves there, order unchanged, as a function that the file does not export. It holds no state: a toast can call it after its page is gone.
     - `src/lib/open-item.ts` keeps `gridOnScreen()` and `nodeIdOf()`, which read no data.
     - `create-toast.ts`: `showCreatedToast(item, open)` takes its opening as `showIdeaToast` does; `use-create-item.ts` passes it, `launcher.tsx` calls the hook.
     - Tests: `open-item.test.ts` moves beside the hook, plus a task moved meanwhile and a call after the unmount. The toast's cases stay, with the real hook; the launcher's and the create owner's mocks follow.
     - `eslint.config.mjs`: `@typescript-eslint/no-restricted-imports`, types allowed, by a regex on the end of the path (alias, relative, `.ts`), and a selector for `import()`, a template string too. Tests are left out. The message names the rule and the way out, a hook.
     - Documents: PLANNING_STANDARD §6 names the rule and what it cannot see (`getSessionController().store`; a plain function exported by a hook's file, as `isIdeaLive()`); SPEC's file table.
     - User looks at or decides, with this go-ahead: (+) the same rule for `src/lib` and `src/types`, beyond the plan's three folders, except `src/lib/db/`, `auth/session.ts` and `dev/state-switch.ts`. Without it a plain module can again read for a component unseen, as `openItem` did.
  2. **The trial on compiled code,** on the finished code of stage 1, with a throwaway Vitest configuration outside Git and Next's compiler options; tests stay uncompiled.
     - Proof that it measures something: Phase 61 MI-1's defect, put back in the trial only, fails compiled and passes uncompiled. The functions that the compiler skips are listed.
     - All tests once each way, timed. Each failing test then runs alone, so that a cascade is not counted, and gets a cause; the reviewer's early run left those of `triage-workspace` and `breakdown-panel` unexplained. A defect of the app becomes an item.
     - Nothing joins a gate; numbers and a recommendation go into the Checkpoint. User looks at or decides: none before the Finish, where the user decides on a gate.
  - Verify: focused tests and typecheck. `pnpm lint` on files added and removed: each kind (value, type, mixed, relative, `.ts`, re-export, `import()`, an allowed module, a test) in `src/components`, and a value import in every other folder of the rule. The gate without `test:db` and `check:edge`. In the isolated browser, holding the hold file and seeded: 열기 from Home, the Calendar and the Ideas page with a leave question; a launcher result of each kind; a task moved in a second tab, then 열기 on its toast in the first once that tab has read again (launcher rows are live and would pass anyway). `expert`: stage 1 at medium, the Finish at high.
  - Learnings: React Patterns, Testing (Vitest), Workflow / Process.
- Decision: go-ahead on the work plan, with the rule for `src/lib` and `src/types` too (user, 2026-12-24).
- Review (`expert`, stage 1, medium): no fix now; it opened every case in its own browser too. Of 5 low notes three are fixed: §6 names a plain function that writes (`promoteBit()`) and a second client as well, the rule catches `.js` paths and covers everything in `src/` outside `src/hooks`, so that a new folder is under it from its first file, and a test holds what the create owner opens for a task. The other two are in the Checkpoint.
- The trial on compiled code (stage 2, 2026-12-24): 58 of 4142 tests fail compiled, in 5 files, none uncompiled; 51 s against 47 s. Phase 61 MI-1's defect, put back, fails exactly one test compiled and none uncompiled. The compiler compiles 294 functions and skips 25, among them `LauncherWindow`, `useCreateItem`, `useDnd`, `BitDetailPopup`, both create dialogs and `EditNodeDialog`: for those the trial shows nothing new. Alone, 18 of the 58 still fail; the other 40 follow a failing launcher test that left its fake changed. Causes of the 18:
  - 16 are the tests' own (`hierarchy-explorer` 9, `launcher` 3, `triage-workspace` 3, `breakdown-panel` 1): a fake hook's value changes with nothing telling React, which the real hooks do. They pass once nothing is remembered between renders, or once the fake tells it.
  - 1 is a defect of the app (`triage-workspace`), MI-1.
  - 1 is a harmless fault of the compiler (`status-announcement`): `ref.current++` used as a value gives the new number, so the ids start at 2; the only such place.
- MI-1 [Open]: on the Ideas page, a title emptied in its editor and left by a press on another idea keeps the next idea from showing that it is complete, although it is, until a title editor is opened and closed again or the page is loaded again; a user sees no reason. Seen in the browser on the compiled code. Older than this task (`68404f72`) — cause: `triage-workspace.tsx` makes one title-state holder per idea with a `useMemo` whose dependency its body only voids; the React Compiler drops it, so all ideas share one holder, and nothing clears it when the editor goes — proposed fix: a dependency that the compiler sees (the idea's id given to `createScratchTitleBlockerHandle()`), with a test on compiled code. No other of the 249 memos in `src/` has a dependency that its body does not read.
- mi-1 [Open]: whether the tests run on compiled code in the gate — see the Checkpoint's recommendation.
