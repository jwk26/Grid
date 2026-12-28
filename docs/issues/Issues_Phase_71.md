# Issues — Phase 71: A step's place with its date, and the last lock passes

Branch: phase-71/step-place · Started: 2026-12-28
Session: `cd /Users/jwk/Documents/grid-phase-71 && claude --model opus --effort high`
Carried over (`Issues_Deferred.md`):
- Closes in Task 331: Phase 56 mi-1 and Phase 63 mi-1.
- Phase 68 mi-2 (a step dated by a drop on the Calendar keeps its place): Task 330 gives the one save it needs; the row stays open for the Calendar phase.
- Phase 62 mi-3: some backup and restore tests build file dates from the current UTC day; a run across 00:00 UTC (09:00 in Korea) can fail. Run the suite again before looking for a cause.
- Phase 68's close review found two medium defects in Tasks 316, 317 and 334 after their acceptance (fixed): `/advise 330` is recommended before Task 330 is accepted.
- For the production close, the state after the Phase 69 close (2026-12-27; no migration since): 36 migrations, the latest `20261056000000`; Security Advisor `--type security --level info` 53 results (40, 9, 1, 1, INFO 2); 1 backup target; Supabase CLI 2.121.0. The steps are in the plan, how they were run in the Phase 69 ledger, Close.
Gate watch: these failed or passed their time limit on a loaded machine and pass alone (Phases 65 to 68): `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인"), `hierarchy-explorer.test.tsx` ("defines fixed geometry…"; "defines static reduced-motion parity…"), `create-dialogs.test.tsx` ("sends once from ⌘Enter in any field…"), `create-dialogs.deadline.test.tsx` ("asks when a parent is chosen, and 취소 brings the parent before it back"), `leave-open-editor.test.tsx` ("saves a typed title, and goes on by itself…" and two more), `grid-view-refused-drop.test.tsx` ("lets a bit…" and "lets a node be dragged again after its move was refused"), `breakdown-panel.test.tsx` ("renders the Archive confirmation detail…"), `triage-workspace.test.tsx` ("keeps the workspace mounted and focus off BODY…"), `snapshot-load.db.test.ts` ("loads the limit-sized account intact", 120 seconds). A failure is compared with these by name, then run again alone.
Workflow trial: #32 end-phase: the session removes its own worktree before the deployment check and the close report — rule: (1) after the merge and before anything is removed, the close session confirms the Vercel production deployment, gives the user the steps of the signed-in check on production (plan, Production close) and gives the full close report; (2) it lists every worktree and branch of this phase that is to go, extra ones named in this header included, with what is left in each, and removes them only after the user's "ok" to that list, as its very last act, its own worktree last of all; (3) it puts the report on the pull request as a comment before the removal, and the command that removes also posts the result there — when: the close, after the merge — by: close — worked if: the user has the report and the production check before the window can go, and the pull request shows what was removed
Workflow hold: #28 run-task: a check of a defect that only the browser shows ends as a throw-away script — open since 2026-12-26 — if a defect is found that only the browser shows: this project has no browser tests, so write its check in this ledger as a candidate

Phase 70 (app) is open beside this one, in `/Users/jwk/Documents/grid-phase-70` (branch `phase-70/sidebar`, no commit yet at this start). Shared files: `docs/`, and `src/lib/db/supabase-store.ts`, `datastore.ts` and their tests: 70 writes `setFavorite()`, `softDeleteNode()` and `archiveNode()`, this phase `updateChunk()` alone. The phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (reset, suite, browser check, `expert` review that uses the app) and let go right after it. Once Phase 70's close has run `pnpm test:db`, this phase resets before it uses the database again (plan, "One local Supabase, one hold file").

Drift check (2026-12-28, `origin/main` `e8067a9b`): none, no plan fix. The last definitions of `update_chunk()`, `internal.lock_bit_and_node()`, `promote_bit_to_node()` and `update_node()` are in the migrations that the plan names; the lock loops, the store's `updateChunk()`, the client files and the suites that Tasks 330 and 331 name are as described. `lock-settling.db.test.ts` does not exist yet (Task 331 makes it).
Start check (#32, part 4): no worktree or branch of a closed phase is left.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-28, `origin/main` `e8067a9b`): `git diff --check` pass; `pnpm test` 5762 passed (296 files); `pnpm lint` 0 errors, 3 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1638 passed (57 files; under the hold file, let go after it).

## Task 330 — `update_chunk()` takes a step's place, and the store an option for it

### Current state
- Status: In Progress
- Next: Stage 2 review, then the full gate
- Open: none

### Log
- Work plan:
  - **Stage 1, the function** (`User looks at or decides: none`). Tests first, seen failing on the present function. Migration `20261057000000_step_place.sql`: the old signature dropped, the body from `pg_get_functiondef()` after a reset, owner and grants given again.
    - `p_place` is checked with the other arguments, before the account and any lock, as `p_pull` is: not an object with the one key `after`, an `after` that is neither null nor an id, or the own id in any letter case → `invalid_input`. SQL null and JSON `null` are no argument.
    - With it, after the Bit: the Bit's Chunks by id in one `for update`, the Chunk read from what this returns. Without it the present lock.
    - The new places are 0, 1, 2 … over the Bit's Chunks by `order`, then id, the Chunk after the named one. A step in its place already still closes gaps and equal orders. A named step that is not there: no order is looked at.
    - The early answer comes only when no field and no order changes. Order alone: no `mtime`, only Chunks in `changes`. Otherwise the date is judged as today, the Chunk is written once with its order, the others once, then `internal.settle_bit()`.
    - Tests in `chunk-place.db.test.ts` (new; `chunk-writes.db.test.ts` is long already) and the present change-set and cross-account tests: every case of SCHEMA's list and of the plan's Verification, the races in both orders (`restore_account()` too), the old call through REST, `service_role` refused. The returned Chunks are exactly those written; a step whose order stays is locked too; the change-set test is proven once by leaving a row out.
    - The rule by which the store will show the order, a pure function in `src/lib/utils/`, is compared with the function on made-up lists with gaps, equal orders and missing neighbours, each counted.
  - **Stage 2, the store** (`User looks at or decides: none`). Tests first, every store case of the plan's Verification, in `supabase-store.writes.test.ts` and `supabase-calls.test.ts`.
    - `schema.ts`: the place. `datastore.ts`: the option `place`. `supabase-calls.ts`: `p_place` is a key only when given.
    - `updateChunk()` throws before it sends when `place` comes without a date (`time` left out or null) or names the step itself.
    - One pending write: the fields and the order of every step of the task as the view has them, on top of an order by hand that still waits. A named step that is not among them: the date alone is shown, and `p_place` still goes.
    - The chains: its task's and those of every step of the task in the view, since the answer brings their rows. The plan and SPEC (Write feel) name only the step's and the task's; both are corrected.
    - After an unknown outcome the step's own fields decide. When the base held that date already as the request went out, the step must also stand right after the named one, or first; a named step that is gone counts as kept. Accepted limit: the same date set by another tab, or by an earlier write still unknown.
    - Through the real store in `supabase-store.db.test.ts`: 25, 26, 27, the same list before and after the answer.
  - **Then** what the Calendar phase needs goes into this ledger; nothing in `src/components/` or `src/hooks/` changes. SCHEMA: equal orders are read by id; `p_place` joins the causes of `invalid_input`.
  - **Verify:** an `expert` review of each stage, the full gate with `pnpm test:db` and `pnpm check:edge` under the hold file, the Finish review. No browser look: nothing calls the option.
  Learnings: Supabase / Postgres, Testing (Vitest), Planning.
- Decision: go-ahead on the work plan (user, 2026-12-28), the correction of the two sentences on the chains (plan, SPEC Write feel) included.
- Stage 1: the new tests failed on the old function first; the change-set test failed once a moved row was left out of `changes`, and so did the tests of the locks, of equal orders and of a missing neighbour when their line was taken out.
- Review (Stage 1, `expert`, high): no Fix now. The change-set lines with a place now check `applied`. Left, low: "a tab that is behind can show the wrong order after a successful call", as after `reorder_chunks()` (Calendar notes below); "no test would notice a row written twice", which by reading none is.
- For the Calendar phase, the first caller of the place, read against `step-queue.ts`, `use-step-dates.ts` and `waiting-due.ts`:
  - **The user decides:** today a date goes at once and only the order waits for a drag, an open small window, a question or a title being typed (SPEC, "A step's place"). In one call either the date waits too, or the row moves under what the user does, for example between the day and its time.
  - Steps that waited together are placed today by one order, in the order they were chosen. One call places one step, so each date needs its own neighbour, worked out on the list that the calls before it leave (`stepOrder()` gives a whole order; the neighbour is the one before the step in it). A step that stands right already sends no place, since a place also closes gaps.
  - A move by hand after the choice wins today (`movedByHand()`), since no order is sent any more. A date that waits with its place must then go without it; one that is sent already is followed by the order by hand, in turn on the task's chain.
  - A late answer: the call holds the chains of every step of the task, so a delete, a date or an order made meanwhile waits for it, up to the time limit. A new step has a chain of its own and does not wait, and the server may give the place first and the new step after it: its order then is at worst too high. `follow()` and `arrived()` go on keeping them apart in the window; a drop on the Calendar does not go through that queue.
  - `applied` does not say that the place was taken. When the named step was deleted in another tab, the row shows its new place, goes back at the answer, and nothing is told; the deleted step stays in this tab until the next read. A step that another tab moved, and that stands right on the server already, is not in the answer either, so a tab that is behind can show a wrong order until then; to return every step of the task would end both.
  - An unknown outcome: the verdict covers date and place together, so `forget()` and the order that is not sent after it are no longer needed. Accepted limit: the same date saved by another tab, or by an earlier write that is still unknown, can be taken for this call.
  - A date that moves its task's too (`addDueByStep()`) can carry the place in the same call; the note of the task's date does not change.
  - `useChunkActions().updateChunk` does not take `place` yet, and a refusal is told by the caller with one sentence for both (`reportStepOrderFailure()` then has no case left).
