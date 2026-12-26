# Issues — Phase 66: Deadlines inside pulled in the same save, the demo seed

Branch: phase-66/pull-deadlines · Started: 2026-12-26
Session: `cd /Users/jwk/Documents/grid-phase-66 && claude --model opus --effort high`
Carried over (`Issues_Deferred.md`):
- Closes in Task 307: Phase 62 mi-1 (the `GRID_FULL` branch of `ensureSystemNodes`).
- Closes in part in Task 307: Phase 63 mi-1, for `update_bit()` only; the row then names what is left (`internal.lock_tree()`, `internal.lock_purge()`).
- Phase 56 mi-1: Task 307 changes the locks of `update_node()` and `update_bit()`; it checks that `p_pull` does not make the deadlock with `set_favorite` worse. `set_favorite` still has no production caller.
- Phase 53 mi-4 ("a phase that raises the account limits applies per-table staging first") is not met: Task 308 raises the guest limits only, a guest is no backup target, and a real account's limits stay.
- Phase 62 mi-3: some backup and restore tests build file dates from the current UTC day; a run across 00:00 UTC (09:00 in Korea) can fail. Run the suite again before looking for a cause.
- Phase 65's close review found a medium defect in Task 305 after its acceptance (fixed, `4017ae4f`): `/advise 307` is recommended before Task 307 is accepted.
- For the production close, the state after the Phase 63 close (2026-12-24; no migration since): 30 migrations, the latest `20261050000000`; Security Advisor `--type security --level info` 52 results (39, 9, 1, 1, INFO 2); 1 backup target; Supabase CLI 2.121.0. The steps and commands are in the Phase 63 ledger, Close.
Gate watch: `deepest-notice.test.tsx` ("shows on the Grid of a level 2 Node, with the focus on 확인") and `hierarchy-explorer.test.tsx` ("defines fixed geometry…") each passed their 5 seconds once on a loaded machine (Phase 65 mi-12, closed as it is). A failure is compared with these by name, then run again alone.

Phase 67 (app) is open beside this one, in `/Users/jwk/Documents/grid-phase-67`. The files that the two phases' tasks name in `src/` and `supabase/` do not overlap; Phase 67's Task 310 edits one comment in `src/lib/db/write-errors.ts` (user, 2026-12-26), a file that no task here names. The phase that merges second takes `main`, runs `pnpm install` and reruns its full gate.
Local Supabase: `/tmp/griddo-local-supabase.hold` is taken for every use of the local database (reset, suite, browser check, `expert` review that uses the app) and let go right after it. Once Phase 67's close has run `pnpm test:db`, this phase resets before it uses the database again (plan, "One local Supabase, one hold file").
Next.js: the installed 16.5.1 is outside the range of every advisory read on 2026-12-26 (the eight updated last, none published after 2026-11-19), so Phase 59 is not created.
Workflow trials and holds: none. The one open finding, #9, is met only in a `/craft-docs` run.

Drift check (2026-12-26, `origin/main` `a30ac228`): the functions, files, store options and test suites that Tasks 307 and 308 name exist, and the code behaves as the plan describes where it was read; no plan fix. The latest text of `update_node()` is in `20261050000000_extend_parent.sql`, of `update_bit()` and `promote_bit_to_node()` in `20261037000000_delete_my_account.sql`, of `internal.demo_seed()` and `internal.copy_demo_seed()` in `20261038000000_demo_seed.sql`, of `internal.account_limit()` in `20261040000000_lower_account_limits.sql`. The board's 집 구하기 (`src/archive/Archive52.tsx`, `HUNT`) holds 5 projects, 13 tasks and 10 steps, as the plan says; with it the seed's 87 Nodes and 267 Bits become 92 and 278. The board checkout `/Users/jwk/Documents/grid-final-board` is clean at `d32fc5f`.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-26, `origin/main` `a30ac228`): `git diff --check` pass; `pnpm test` 4917 passed (259 files); `pnpm lint` 0 errors, 4 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1319 passed (51 files; under the hold file, let go after it).

Unattended run (user, 2026-12-26): Tasks 308, 314, 310, then 311 (order and conditions: `/Users/jwk/Documents/docs/plans/2026-12-26-night-order.md`, outside Git; 314, 310 and 311 are Phase 67's)

| Task | Choice | Where to see it | Undo |
|---|---|---|---|
| 308 | mi-4, the Archive screen's 18 rows: deferred to the Archive screen's phase (user, 2026-12-26) | A new guest's Archive | none needed |
| 308 | After the last review, without one of its own: the seed test names each Node's icon list more strictly; two documents point to the new seed | the commit of the Task 308 checkpoint | revert the commit |

## Task 307 — The deadlines inside, pulled in one call

### Current state
- Status: Accepted
- Next: Task 308
- Open: none (mi-1 and mi-2 closed, mi-3 deferred)

### Log
- Work plan:
  - **Stage 1, the database** (`User looks at or decides: none`). Migration `20261051000000_pull_inside.sql`: both bodies from `pg_get_functiondef()` after a reset, old signatures dropped.
    - Internal, once for both callers: the list's shape; the locks on Bits (a named Chunk's too), then Chunks; which entries count, from the top down. "Inside" is the subtree without the item, never the locked set.
    - No row is written twice in a call, since the second write locks its parent: level, date, `version` and `mtime` go in one write.
    - `update_node()` with entries: one lock statement for the item, everything inside and, as needed, its parent, or the target's chain and the old parent; settled when the set read again is within the ids returned, else the block rolls back (three tries, then `40001`). Without entries its paths stay.
    - `update_bit()`: the same block for its Nodes and the Bit, with and without entries.
    - Shape is refused before the locks; an entry past the new deadline, or no deadline, before any write, with the item's present row.
    - A call with entries always writes the item's row (`version` + 1, `mtime`). Entries left as they were come back in `changes`.
    - Tests: a new `pull-deadlines.db.test.ts` with the plan's cases, and: a task moved out to the locked parent; the parent held by another call; an unfinished step of a finished task (pulled); chosen ids for lock order; one pull at account size, timed. `node-bit-writes`: `update_bit()` through REST.
  - **Stage 2, the store** (`User looks at or decides: none`).
    - `datastore.ts`, `schema.ts`: option `pull` of `updateNode` and `updateBit` (`chunks` only), a strict Zod list without repeats; the rules that need the item's deadline stay the server's. `row-mapping.ts`, `supabase-calls.ts`: `p_pull` only with an entry.
    - `snapshot-store.ts`: a write may name several chains and waits for all; one that expires unsent leaves each chain waiting only for its own earlier write. A named Chunk's Bit counts as named.
    - Unknown outcome of a pull: kept when the item's row matches, its `version` is above the base's at send (none: 0) and at least one entry differs from the base at send.
    - `updateChunk` takes `ReportOption`; the `GRID_FULL` branch goes, with its deferred row; Phase 63 mi-1's row names what is left, `lock_bit_and_node()` too.
    - Tests: `supabase-store.pull.test.ts` and `snapshot-store.test.ts` with the plan's unit cases, on a fake server that decides by the argument it gets; three cases on local Supabase.
  - SCHEMA Hook 2 gets the item's row, the verdict and the entries sent back, with the code.
  - **Phase 56 mi-1:** one lock statement by id, as `set_favorite`; their race is tested.
  - Mutation checks: entries not checked on locked rows, locks kept between tries, reverse order, a second write, the locked set as "inside", a row left out of `changes`, one chain only, each part of the verdict.
  - Verify: tests first, seen failing; the hold file and a reset; an `expert` review (`high`) per stage and at Finish; the full gate; the app once in the agent's isolated browser, as the plan says.
  - Learnings: Testing (Vitest), Supabase / Postgres.
- Review (`expert`, work plan): fits, with four medium findings (a second write locks the parent; "inside" undefined; a lost pull read as kept; an expired pull blocks free records) and eleven low notes. All are in the plan above but one: a real 500-Node account is only timed, no limit is set.
- Decision: go-ahead on the work plan, with the three SCHEMA changes it names (the item's row always written, the verdict after an unknown outcome, the entries left as they were sent back) (user, 2026-12-26).
- Stage 1 built: the migration, its types and `pull-deadlines.db.test.ts` (131 cases, all failing first). Seventeen defects put in one at a time each make a test fail; two of them did only after the restore cases looked at a Node that is locked and not written. A pull at account size (7,414 records) took 7.2 s at first, since the planner guessed the list's size wrong, and about 1.2 s now.
- Stage 2 built: the option, the chains, the verdict, `updateChunk`'s report and the dead branch (31 of 42 new cases failed first). Thirteen defects each make a test fail, one of them after a case was added.
- Review (`expert`, stage 1): one high finding, fixed: a later item without an entry, inside a sub-project without a date, counted as pulled, and the whole call ended in an error. No screen sends the list yet. Tests: the case itself, and 150 made-up trees compared with the rule written apart from the SQL. Three low notes: two SCHEMA sentences corrected; the time at full size is known on this Mac only.
- Review (`expert`, stage 2): no Fix now; eight low notes. Fixed: two test gaps, a comment, the plan's and SPEC's sentences, the wording of Phase 62 mi-1. Left for the Checkpoint: two rare wrong verdicts after a lost answer, and an older one (a save that extends its parent does not wait on the parent's chain).
- mi-1 [Closed as it is (user, 2026-12-26)]: three app tests failed once in a full `pnpm test` while Phase 67 worked on the same Mac (load 20), and pass alone: `create-dialogs.test.tsx` "sends once from ⌘Enter in any field…", `hierarchy-explorer.test.tsx` "defines static reduced-motion parity…" (5 seconds passed), `leave-open-editor.test.tsx` "saves a typed title, and goes on by itself…" — cause: time limits on a loaded machine (unconfirmed); none reads what this task changes — fix: none; the full run at Finish passed (4,964).
- mi-2 [Closed: fixed by the user's rule below, 2026-12-26]: after a lost answer a pull can be judged wrongly (low, rare): written, but every named entry was left as this tab last read it, it reads as failed; never written, but another write gave the item the same deadline and changed a named entry, it reads as saved — cause: the verdict has only rows to go by, and the server may leave an entry; the screen ends on the server's rows either way — fix: a rule that looks at what is still later than the new deadline, with SCHEMA Hook 2.
- mi-3 [Deferred (user, 2026-12-26): to Phase 68 Task 317; `Issues_Deferred.md`]: a save that extends its parent does not wait on the parent's send chain, so it and a pull of that parent which does not name the item can reach the server in either order, and the last one wins (low, by reading, older than this task) — fix: name the parent's chain in such a save.
- Review (`expert`, Finish): no Fix now; six low notes. Four fixed (three comments, one SCHEMA line); two are mi-2 and, for the missing numbers, mi-2 and mi-3. Its own 400 made-up trees, `changes` included, agree with the SQL.
- Review (advisory, 2026-12-26, Task 307 acceptance): approve with changes. Apply: mi-2 fixed now, in this task, by the rule in the Decision below: `pullKept`, its comment and tests, SCHEMA Hook 2 "After an unknown outcome", and the plan's "An unknown outcome" bullet. Not applied: the review's own proposal to defer mi-2 to Phase 68 Task 317 (the user wants it now).
- Review finding on mi-2: one tab is enough for the silent wrong verdict, which the user had been told needs another device. A first pull times out and commits late, a queued second pull that names one more entry leaves before the refetch answers and is lost: `kept: true`, no toast, the entry still at its old date (reproduced on the fake server with a refetch that takes 50 ms).
- Decision: after an unknown outcome a pull counts as written when the item's own row holds what was sent and no named entry is left that is live, unfinished, inside the item and later than its new deadline; this replaces the raised `version` and the changed entry. Accepted limit: an entry that the server left because of the record right above it reads as not written, and the failure is told (user, 2026-12-26).
- Decision: mi-1 is closed as it is; mi-3 is deferred to Phase 68 Task 317 (user, 2026-12-26).
- Review (`expert`, the fix of mi-2): no Fix now; five low notes. Fixed: test gaps, this ledger, and SCHEMA's limit, which now also names an entry moved past the new deadline again before the client read; Task 317's plan says that a pull always names the item's deadline. Left: on a day when the clocks change the client and the database differ by an hour in what "later" means (older; none in Korea).
- The full-size test measured seconds and failed once beside `pnpm test` and a build, with `snapshot-load.db.test.ts` "loads the limit-sized account intact" (older, 120 seconds passed); alone the whole database suite passes. The new test now compares with a plain write of the same rows (9 to 14 times as long, limit 40); the older one is unchanged: do not run the database suite beside other heavy work.
- Decision: Task 307 accepted (user, 2026-12-26).

### Checkpoint
- Changed: migration `20261051000000_pull_inside.sql` (`update_node()`, `update_bit()`, eight internal functions), `src/lib/db/`, SCHEMA Hook 2, Locks and Result envelope, SPEC Write feel (`640887e5`, `9899c99c`, `e40a344e`, and the fix of mi-2 with this checkpoint).
- Verified: the full gate: run again after the fix of mi-2: `pnpm test` 4,986, `pnpm test:db` 1,454, lint 0 errors (4 warnings, as before), typecheck, build, `check:edge`, `git diff --check`; defects put into the SQL and the store one at a time are each caught by a test; the app once in the agent's isolated browser: a task's date, a project's edit, a step dropped on the Calendar and cards moved send the same requests as before, no console error.
- Please check: nothing on screen. To decide: acceptance.
- Decided without asking: a named step also waits for writes to its task; `update_bit()` tries again when a restore replaced its rows while it waited, where it answered `not_found` — undo: none needed.
- Unresolved: mi-3 (deferred).
- Findings not fixed: "an entry deleted for good in another tab stays on screen at its old date until the next refetch" (low; no row to send back).
- Not checked: "The time for a full-size account (about 1.2 s per the ledger) is known on this Mac only, not on production." "Deadlock safety rests on reading the lock order and on two- and three-call tests, not on a load test." "`pull` has no caller in the app until Phase 68 […]. Real use of the option is therefore untested."
- Lesson: every row of a hand-made test scene carried a deadline, so a rule that broke on a row without one passed 131 tests → compare the SQL with the same rule written apart, on made-up data that also holds the empty values.
- Review: 1 an unnamed later item in a sub-project without a date breaks the whole call (high, fix now) → fixed (`640887e5`)

## Task 308 — The demo seed's archived project, and a promoted task's icon

### Current state
- Status: Accepted
- Next: the close of Phase 66 (`/end-phase`)
- Open: none (mi-4 deferred)

### Log
- Work plan (Task 308):
  - **One stage, the database and its fixture** (`User looks at or decides: none`). Migration `20261052000000_demo_archive.sql`; bodies from `pg_get_functiondef()` after a reset, `create or replace` with the same signatures, so owner and grants stay.
    - `internal.demo_seed()`: without 예전 로고 시안 and 지난 분기 회고 노트; with 집 구하기 (5 Nodes, 13 Bits, 10 Chunks; source `grid-final-board@d32fc5f`, named in the header), all finished, every row with one `archived_ago`.
      - Dates: archived 6 days before the copy; each deadline is the board's day (집 구하기 11 days before the copy, first task 25). A Bit's `mtime` is its deadline day, a Node's the latest inside it; all created 32 days before.
      - Look: the board's places in the eight colours, as `PROJECT_COLORS` stores them; icons Home, Home, Home, PenLine, Sprout. The board draws no icon on a task: names of the 37 that today's task picker also offers, by meaning. 계약서 쓰기 is `high`, the rest have no priority.
      - Cells: Home (10,3), free; inside, the seed's pattern (projects from (2,2), tasks in columns 9 and 13 from row 1) in the board's order.
    - `internal.copy_demo_seed()`: a Node with `archived_ago` gets `archived_at` and the seed's cell, without `pick_free_cell`.
    - `promote_bit_to_node()`: the Node's icon is `Cells`. `internal.account_limit()`: a guest's 110 and 320.
  - Tests first, seen failing:
    - `demo-seed.db.test.ts`: counts 92, 278, 95. The shape and use numbers stay and leave out archived rows only; the room bounds (92, 278) and limits (110, 320) count all rows; cell, level and Hook rules keep every row. Hook 1 skips only the `archived_at` of a row archived with its parent; `mtime` stays checked.
    - New there: the tree against the board's (titles, levels, parents, order, steps, priorities, days, status, icons, colours; icons in the 37); one `archived_at`; no Bit archived without its parent; with every Home cell reserved exactly 5 Nodes, 13 Bits and 10 Chunks arrive; restore on the demo's Home (through `assertChangeSet`), with (10,3) taken, on an emptied Home, with one free cell, on a full one (`grid_full`, nothing written); trash, restore from the Trash, permanent delete; 18 more Nodes and 42 more Bits, the next refused; a guest seeded before left alone; the seed functions executable by no client role. Cross-account and concurrency: its present cases.
    - `promote-bit`: `Cells` with and without Chunks, the Bits keep the icon. Limit numbers there, in `node-bit-writes` and `placement-concurrency`; two pass unnoticed with the old ones: "allows a Bit without Chunks at the Bit limit" (319) and "a real account's limit is not the guest's" (110).
    - `board-data.js` header and test (an archived project and its inside under `inactive`).
  - Documents: SCHEMA Account preparation gets the six days.
  - Checks once: old and new seed compared as data: two rows gone, 28 added, no other change. Mutations: `pick_free_cell` kept for an archived Node, a row without `archived_ago`, a Bit without Chunks left active, a Chunk left out, a wrong `mtime` inside, the Bits' icon set to `Cells`, each old limit.
  - Verify: the hold file and a reset; the isolated browser as a new guest: Home and three Grids, the Archive's rows, the restore, the launcher's search, a promotion from a card and from the task window, the console; `expert` (`high`) on the stage and at Finish; the full gate.
  - Known, not this task's: a restored 집 구하기 shows the past dates of its finished tasks in red inside, and its finished sub-projects keep the Calendar's red dot lit, until Task 310.
  - Learnings: Testing (Vitest), Supabase / Postgres.
  - Unattended: starts once 307 is implemented and the tree is clean; ends at "Implemented, awaiting acceptance", hold file let go, then a message to `night-314`.
- Review (`expert`, work plan): no high finding; four medium (the tree test did not check status, icons and colours; the Hook 1 exception too wide; which rows the old numbers count; two limit tests that pass unnoticed) and five low, all in the plan above.
- Decision: go-ahead on the work plan (user, 2026-12-26).
- Stage built: the migration and its tests (31 cases failed first). Eighteen defects put in one at a time are each caught by a test. The old and the new seed compared as data: only the two tasks gone, 28 rows added, no other row changed. A guest made on the schema before this migration keeps every row through it and at its next entry.
- Browser (isolated, a new guest): Home and three Grids as before, the Archive with 집 구하기 and what is inside it only, the launcher's search finds none of it, a promotion from a card and from the task window, the restore to its own cell; no console error.
- Review (`expert`, the stage): no Fix now; three low notes. Two fixed (a test's name, the work plan's sentence on the red dates); one is mi-4.
- mi-4 [Deferred (user, 2026-12-26): to the Archive screen's phase; `Issues_Deferred.md`]: today's Archive screen lists 집 구하기 as 18 rows in groups whose order is by chance: the project itself can stand below what is inside it; and Restore on any one of them brings the whole project back, as Hook 11 says (low; the sort is older than this task, but every new guest now meets it) — cause: `use-archive.ts` sorts by `archivedAt` only, and all 18 rows share one — fix: the Archive screen's phase, which draws one cover for a project.
- Review (`expert`, Finish): no Fix now; seven low notes. Fixed: mi-4 names the Restore too, the old seed's document and Phase 57 mi-2's row point to the new seed, the seed test's icon rule is strict again for the demo's own Nodes, this section. The rest is in the Checkpoint.
- Decision: mi-4 is deferred to the Archive screen's phase (user, 2026-12-26).
- Decision: before acceptance, 44 of the demo's 90 projects, whose icon has no project drawing and shows as Folder where the drawings are used (the cards from Phase 67), get an icon that has one, in this migration: the board's where it draws that project, else one by meaning (user, 2026-12-26). SCHEMA Account preparation and the plan say so.
- Icons built: 21 from the board (디자인 Code, 콘텐츠 Lightbulb, 마케팅 Wallet, 운영 Sprout, 법무 Briefcase, 분석 PenLine, both 장소 Globe, 이사 Home, 짐 싸기 Briefcase, 행정 Gift, 스페인어, 문법 and 동사 변화 Languages, 기획 PenLine, 연금 and 가계부 Wallet, 치료 기록 Heart, 캠핑 Sprout, 장비 ShoppingCart, 쿨러 Coffee), 23 by meaning. Compared as data: only the icon of those 44 changed.
- Decision: 디자인 gets `PenTool`, not the board's Code, which is 개발's beside it; 행정 gets `PenLine`, not the gift left from an English filler. The other 42 stay as listed (user, 2026-12-26). So 19 are the board's and 23 by meaning.
- Review (`expert`, the icons; by reading): one Fix now (medium), fixed: the plan's "no Grid of the demo changed", and where Folder shows. Six low notes: the documents fixed. Known: today's cards draw every stored name with Lucide, so a new guest's 44 cards change picture as soon as this ships, before Phase 67's cards do; the board draws 장비 (Sprout), 마케팅 (Lightbulb) and 가계부 (Home) otherwise in one scene each, and the icon in more or clearer scenes was taken; 행정's gift comes from an English filler of the board; at least 12 projects that had a drawing already differ from the board and stay; the 23 by meaning are not pinned by a test.
- Decision: Task 308 accepted (user, 2026-12-26).

### Checkpoint
- Changed: migration `20261052000000_demo_archive.sql` (`internal.demo_seed()`, `internal.copy_demo_seed()`, `public.promote_bit_to_node()`, `internal.account_limit()`), four database suites, `scripts/dev-fixtures/board-data.*`, SCHEMA Account preparation (`df473fe8`, `8864eac9`, and the commit of the icons).
- Verified: the full gate: `pnpm test` 4,986, `pnpm test:db` 1,469 (again after the icons), lint 0 errors (4 warnings, as before), typecheck, build, `check:edge`, `git diff --check`; 18 defects each caught by a test; the app as a new guest in the isolated browser, no console error, and again after the icons: Home, 사이트 개편, 집안일, 스페인어 and the launcher, which shows no Folder.
- Please check: as a new guest, the Archive (집 구하기 and what is inside it), its Restore, then Home; a task turned into a project (the four-cell icon). To decide: acceptance.
- Decided without asking: the 23 icons chosen by meaning; beside the approved work plan (archived six days ago, the cell on Home, the icons of the 13 tasks) — undo: the seed's values in a later migration; guests made meanwhile keep theirs.
- Unresolved: none (mi-4 deferred).
- Findings not fixed: a new guest's 44 cards change picture on today's cards as soon as this ships, before Phase 67's cards do (kept; the user was told); "After the restore, the finished 계약서 쓰기 sits at the top of the Calendar's Items pool, crossed out. […] I did not trace the cause" (low, older); the finished sub-projects "keep the Calendar's red dot lit" until Task 310 (low, older).
- Not checked: "The migration has not run on the hosted database. After the push, compare the four function bodies, owners and grants with local, as the Phase 63 close did." "Trash and permanent delete of 집 구하기: checked only through the database tests, since the Archive screen offers neither." "Demo Grids before and after: no side-by-side with the old seed on screen."
- Lesson: none.

## Close — 2026-12-26

- Phase 66 closed through `/end-phase`. Tasks 307 and 308 accepted (user, 2026-12-26); the phase detail is in `docs/execution-plan/archive/phase-66.md`. `origin/main` stayed at the start's commit (`a30ac228`), so nothing was merged in. Phase 67 is still open and merges second: it takes `main`, and both sides changed the plan, SCHEMA, SPEC, PROMOTION_MAP and `Issues_Deferred.md`; no file in `src/`, `scripts/` or `supabase/` is changed by both.
- Diff read against the plan and this ledger: no change without a reason in one of them. No difference found between the code and the plan or the canonical documents.
- Conformance (PLANNING_STANDARD §6): no Blocking finding. The SQL checklist holds for `update_node()`, `update_bit()` and the eight new internal functions (owner `griddo_writer`, empty `search_path`, EXECUTE for `authenticated` on the two public ones only and for no client role on the internal ones, Nodes then Bits then Chunks each by id, complete `changes`, cross-account, concurrency and change-set tests, an `expert` review before each acceptance); no new table or Edge Function; no caller of `pull` outside `src/lib/db/`. Advisory: none.
- Items: mi-1 closed as it is, mi-2 fixed, mi-3 and mi-4 deferred (user, 2026-12-26), rows in `Issues_Deferred.md`. Phase 62 mi-1 closed; Phase 63 mi-1 names only what is left; Phase 56 mi-1 holds Task 307's answer. The low findings of the two Checkpoints stay there, with no item.
- Gate watch for the next DB-lane phase, beside the two tests in the header: `create-dialogs.test.tsx` "sends once from ⌘Enter in any field…", `hierarchy-explorer.test.tsx` "defines static reduced-motion parity…", `leave-open-editor.test.tsx` "saves a typed title, and goes on by itself…" and `snapshot-load.db.test.ts` "loads the limit-sized account intact" (120 seconds) each failed once on a loaded machine and pass alone.
- Lessons: three entries in `LEARNINGS.md`: two under Testing and one under Supabase / Postgres (all Task 307). No new rule for `CLAUDE.md` or the planning standard; no older entry became obsolete.
- Workflow findings to file: none (no `Workflow note:` line, no `(skill)` lesson). Trials and holds: none.
- Next.js: no advisory covers 16.5.1 (read again 2026-12-26), so Phase 59 is not created.
- Close review (`expert`, 2026-12-26, on `4d4ca1be`, in its own browser and by REST): no Fix now, seven low notes. Part 1 left out: the close fixed no code and merged nothing.
  - Part 2, low, very rare, Task 307 (`pullKept`), not before Phase 68: "a wrong failure toast in a case SCHEMA's accepted limit does not name": a pull on an archived project is written, its answer is lost, and a second tab restores the project before the refetch. Code not changed; SCHEMA Hook 2 names the case now.
  - Part 2, low, Tasks 307 and 308: "a pull that names a task promoted in another tab succeeds silently and misses the new project". As SCHEMA says; one line in Phase 68 Task 317.
  - Part 2, low, older: "a promotion refused at the guest limit gives no reason" (its toast only says that it failed). Not applied.
  - Part 2, low, older: "집 구하기 has no deadline field in its edit window", as every project on Home until Phase 67 Task 309. Not applied.
  - Part 2, low, by the rules: "finished tasks stay later than the project after a pull"; Task 317's list already leaves out what is finished and a project that is all done.
  - Part 2, information, older: 계약서 쓰기 tops the Calendar's Items pool since `use-calendar-data.ts` sorts dated items by priority, then date, and does not leave finished ones out. It answers the cause left open in Task 308's Checkpoint.
  - Part 2, information: 1,800 mixed calls, 12 at a time: 11 deadlocks (`40P01`) with pulls, 12 without; no level wrong, no cell doubled. Pulls do not visibly make Phase 56 mi-1 worse.
  - Part 3 (Blocking rules) and part 4 (documents): nothing found.
  - Not checked by it: production; the migrations over existing data (by reading only); `pull` from a real window; cross-account pulls (the task's suite has them); the absence of deadlocks (the load run is small and random).
- Close gate (2026-12-26, on `docs: record the Phase 66 close review`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 4 warnings (baseline); `pnpm typecheck` pass; `pnpm test` 4986 passed (260 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1469 passed (52 files; under the hold file, let go after it).
- Production close (user approval, 2026-12-26 "ok"; plan archive, Production close). The agent ran each step with the connection read from `~/.config/griddo/production.env` inside a subshell (CLI 2.121.0), printing counts, names, dates and statuses only:
  1. Previous run (read-only, 01:47:49 UTC): the 2026-12-25 17:00 UTC job `succeeded`, 1 of 1 backup target `written`, 0 failed; 0 targets created since. Kept pre-migration backup: the target's file of 2026-12-25, seen in the bucket with the read-only token; today's writes go only to 2026-12-26.
  2. `internal.dispatch_backups()` once (01:48:03 UTC): within 5 s 1 of 1 target `unchanged`, 0 failed; the file of 2026-12-25 unchanged.
  3. Migrations (01:48:20–01:48:22 UTC): the dry run listed only `20261051000000_pull_inside.sql` and `20261052000000_demo_archive.sql`; `db push --skip-vault` applied both. Read-only check after: 32 versions, the latest `20261052000000`; the 14 functions they write have one signature each and the bodies (md5), owner, `security definer`, volatility, `search_path` and EXECUTE rights of the local database (`authenticated` on the three public ones, no client role on the internal ones); `griddo_writer` has no `create` on `public` or `internal`. Security Advisor (`--linked --type security --level info`, empty directory): 52 results, the same composition as before (39, 9, 1, 1, INFO 2).
  4. Hosted REST, without a sign-in and writing nothing: `update_node` and `update_bit` by the old arguments and with `p_pull`, and `promote_bit_to_node`, find the function and are refused with `42501`.
  5. No Edge Function and no secret changed. Then the merge deploys the client; the short check after it, signed in and as a new guest, is the user's.
- Post-merge check (user, 2026-12-26, on production): signed in and as a new guest, nothing wrong.
