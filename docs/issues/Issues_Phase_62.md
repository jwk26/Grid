# Issues — Phase 62: Built-in Nodes off the Grid, and the pre-restore skip

Branch: phase-62/built-in-off-grid · Started: 2026-12-24
Session: `cd /Users/jwk/Documents/grid-phase-62 && claude --model opus --effort high`
Carried over: no deferred item is bound to this phase, and there is no gate watch (Phase 60 fixed the tests that failed under load). For the production close:
- State at the Phase 58 close (2026-12-19): Security Advisor `--type security --level info` 52 results (`authenticated_security_definer_function_executable` 39, accepted class); 27 migrations, the latest `20261047000000`; 1 backup target; Supabase CLI 2.121.0. Phases 57 and 60 applied no migration. The `backup` function was last deployed at the Phase 56 close. The commands are in the Phase 58 ledger, Close.
- Phase 53 mi-4 stays deferred (restore time at the old caps); Task 297 measures the new fingerprint's time beside it.

Phase 61 (app) is open beside this one since 2026-12-24: shared code is `src/components/layout/sidebar.tsx` and its test; the phase that merges second takes `main`, runs `pnpm install`, reruns its full gate and checks a quick-add field opened in a centre cell of an empty Home. Before every `pnpm test:db` this phase checks for `/tmp/griddo-local-supabase.hold` and waits while it exists; a file older than 12 hours is reported to the user.
Next.js: no advisory published since 2026-12-15 (read 2026-12-24), so Phase 59 is not created.

Workflow trial: #8 Trial one Opus run-task session with worker and expert subagents instead of an advisory session — rule: Tasks 296 and 297 each run in one `/run-task` session with the skill's `expert` reviews; the close counts the medium or high `Fix now` findings of the two Finish reviews that the task itself made, leaving out older defects — when: each task's Finish; the count at the close — by: close — worked if: the count stays near Phase 60's rate (5 over six tasks) and no medium or high defect turns up after acceptance.
Workflow trial: #16 run-task: Opus-written ledgers run five times longer — rule: in this ledger a `Work plan:` entry has about ten lines and names the plan's steps instead of restating them; each `Review` finding and each stage record takes one or two sentences; a session reads this header, its own task's section and the Open items of the other task, not the whole file — when: every ledger entry of Tasks 296 and 297 — by: working session — worked if: the two task sections average 15 KB or less, and neither the close nor Task 297 misses information it needed.
Workflow trial: #13 craft-docs: promote a large decision set in bundles, guided by a promotion map — rule: if Phase 61 is already closed, this close judges the trial over bundles 1 to 3: whether a decision changed during a bundle touched an already-planned later phase, whether every board scene is still assigned in PROMOTION_MAP, whether any rework came from something an earlier bundle settled too soon, and the user's view of the planning load; if Phase 61 is still open, it records this phase's part only — when: the close — by: close — worked if: no planned later phase had to change, no scene is unassigned, no such rework, and the user finds the planning load acceptable.
Workflow trial: #1 end-phase: carry new local config into the integration worktree before the cleanup — rule: compare `.env.local` of this worktree with the one in `/Users/jwk/Documents/grid` by names and value digests, add names only this copy has, ask about differing values, print no value — when: the close, after the merge and before the cleanup — by: close — worked if: any new name reaches the integration file, a differing value is asked about, and no value is printed (identical files: record "nothing to carry").
Workflow hold: #9 craft-docs: weigh a tool or framework major upgrade before it becomes a task — open since 2026-12-13 — if a major upgrade becomes necessary in this phase: stop, report it to the user as a scope change, and record the weighing before any task exists.
Workflow hold: #18 craft-docs: a trial carried into the next phase drops a rule of the last one — open since 2026-12-23 — if a `/craft-docs` run plans a phase that carries on a trial: compare that trial's rules one by one with the last phase's; not expected here.

Plan fixes at the start (user, 2026-12-24): Task 296 also names `update-node.db.test.ts`, whose "showing a hidden system Node" case expects the Archive at 1,0; `scripts/visual-compare/maps/grid.json` leaves Task 296, the lanes paragraph and the register, since it expects no built-in card on Home (it pairs only the sidebar buttons).
Drift check (2026-12-24, `origin/main` `638d0e3d`): apart from those two, the files, functions and behaviour that Tasks 296 and 297 name are as the plan says.
Local config: `.env.local` copied from the integration worktree (values not printed). Against `.env.local.example` it lacks `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `SUPABASE_AUTH_CAPTCHA_SECRET`, both optional, as in the integration worktree.

Baseline gate (2026-12-24, `origin/main` `638d0e3d`): `git diff --check` pass; `pnpm test` 4047 passed (233 files, run as two shards); `pnpm lint` 0 errors, 9 warnings; `pnpm typecheck` pass; `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1207 passed (51 files; no hold file before the reset).

Overnight run (user, 2026-12-24): while the user sleeps, a new session runs Task 297 without waiting at its stops. Every stop still gets its record; what the user has not decided is built as recommended and marked [proposal]. Nothing is accepted, pushed, merged or applied to production; the task ends at "Implemented, awaiting acceptance", in its own commits. Still a real stop: the probe finds that Storage or R2 drops the fingerprint metadata. Phase 61 also runs tonight on the same local database: its hold file still blocks every reset, so run `pnpm test:db` early, and if the file stays, finish everything else and record that the full run is owed.

## Task 296 — The built-in Nodes leave the Grid

### Current state
- Status: Accepted
- Next: none; Task 297 in its own session
- Open: none

### Log
- Work plan:
  - **Stage 1, database** (`User looks at or decides: none`). Tests first, seen failing on today's function, then `supabase/migrations/20261048000000_built_in_off_grid.sql`: `ensure_account()` from its `20261046000000` body, only step 2 changed. One `update` for each role (active again, hidden, `version` + 1, `mtime` only when it returns to active; no write when nothing differs), then the insert of a missing one, hidden at 0,0. The cell variables and the skip on a full Grid go; lock order, seed step, signature, owner and grants stay.
  - Tests: the plan's five suites. Today's cases that expect a picked cell, a relocation or a skipped Node are rewritten to the new rule, not deleted; `demo-seed` and `dev-seed` leave hidden Nodes out of their cell checks; the case of a restored file with visible system Nodes goes into `restore-account.db.test.ts`; the concurrency case also runs on an existing account with visible cards. A create into both freed cells goes into `ensure-account`; the "`mtime` kept" case starts from a Node with an old `mtime`; the `demo-seed` guest whose Inbox exists starts visible, and the last row for the Inbox in `changes` is the stored one (hiding and the seed step may each return it; the client keeps the last, and the seed step stays as it is); the two titles that `function-cases.ts` names stay.
  - `supabase/seed.sql`: the system Nodes stay hidden at 0,0, so the fixture's first Home projects move to 3,0 and 4,0. The `scripts/dev-fixtures/` headers name no card, so they stay; comments that become false are corrected.
  - The hiding rule on real old data, with the previous `main` (`src/` still equals `origin/main` in this stage): seed with today's function, make a backup and leave a tab open with both cards; apply only the new migration (`supabase migration up`, no reset; hold file first); then check the open tab (drag of a card, refetch), the reload, a drop into a freed cell, both pages, and the restore of that backup. Expert review (`high`), then commit.
  - **Stage 2, sidebar** (`User looks at or decides: Home without the cards beside the two entries; the empty Home of a new signed-in account, and whether its old hint stays until the guide phase (proposal: it stays)`; asked at Finish, as this is the last stage). `sidebar.tsx` loses the dimming, the dashed edge and the two classes that keep a built-in entry paler than Search, Calendar and Trash (`text-muted-foreground/80`, and `bg-muted/50` when active), since the acceptance says the entries look like the others; its test compares them with an ordinary entry. SPEC's sentence on the dimmed look is put in the present.
  - Verify: the task's browser checks again on the new code, the old state made by SQL after the seed (both Nodes visible); fixture label `phase-62`, so that Phase 61's seed cannot replace this data; the empty signed-in account is a second local test user in its own window; full gate; Finish review. Every `pnpm test:db` first checks the hold file, since Phase 61 is open now.
  - For Task 297: restoring a file made before this phase is followed by the hiding write, so the account then differs from that file and the next restore saves once more (safe, one extra file).
  - Learnings: Testing, Supabase / Postgres, Planning, Workflow.
- Decision: go-ahead on the work plan (user, 2026-12-24).
- Decision: the old hint on an empty Home (Work · Personal · Hobbies) stays until the first-visit guide phase (user, 2026-12-24).
- Stage 1 built: the migration, `supabase/seed.sql` and the tests. On real old data under the previous `main`, the open tab, the reload, a drop into a freed cell, both pages and the restore of a backup made with the cards visible all hold.
- Review (`expert`, stage 1): no Fix now. Four low notes fixed: a test for a hidden, archived Node; the lock order with a capture into a still visible Inbox written into the migration header and SCHEMA §Locks; a test title; the checklist's test names.
- Stage 2 built: the built-in entries carry no class of their own, so the button's computed look equals Search and Trash, at rest and as the current page; the bar at the left edge and the hover dot, both from Phase 17, stay. The browser checks of every acceptance line hold on the new code, without a console error.
- Review (`expert`, Finish): no Fix now; three low notes, in the Checkpoint.
- Decision: Task 296 accepted (user, 2026-12-24).

### Checkpoint
- Changed: `ensure_account()` (migration `20261048000000`), the local fixture seed, five database suites, the sidebar's built-in entries, SCHEMA §Locks, SPEC System Node Routing, one line of DESIGN_TOKENS.
- Verified: the full gate (unit tests 4047, database tests 1209, lint 0 errors, typecheck, build, `check:edge`, `git diff --check`); in the browser every acceptance line, on real old data under the previous `main` and again on the new code.
- Please check: (1) Home without the two cards, the sidebar's two entries as strong as the others; (2) the empty Home of a new account with the old hint, which stays (decided).
- Decided without asking: the two built-in entries also lose their paler colour, so that the button equals Search and Trash — undo: the removed `className` in `sidebar.tsx` (`748017ba`).
- Unresolved: none.
- Lesson: a seed that writes the new state itself hides whether the rule under test works → make the old state with the old function, apply only the new migration (`supabase migration up`), then check.
- Review: 1 the bar and the hover dot of a built-in entry differ from Trash and Calendar, against three texts (low, note) → texts narrowed, the bar shown to the user | 2 a store comment described the old behavior (low, note) → fixed; the matching `GRID_FULL` branch in `supabase-store.ts`, unreachable before this task too → open, for the card family phase | 3 two canonical sentences out of date (low, note) → fixed

## Task 297 — Skip a pre-restore save that a backup already holds

### Current state
- Status: Accepted
- Next: none; the phase close (`/end-phase`)
- Open: none

### Log
- A Sonnet 5.6 session started this task on 2026-12-24 and its work was discarded (user); the metadata probe passed on local Supabase Storage and the development R2 bucket.
- Probe run again (2026-12-24, before this plan): local Storage and the development R2 bucket both return the metadata on a `HEAD`, and an overwrite replaces it or, without the header, drops it. No stop.
- Work plan:
  - **Stage 1, database** (`User looks at or decides: none`): tests first in `backup-export.db.test.ts` (a `version`-only difference does not count; a content change in each of the five tables does; another account's does not) and `restore-account.db.test.ts` (a restored account has its file's fingerprint); then a migration that replaces only the body of `internal.account_fingerprint()`. Its time against the old body at 1 and 2 times the real account limits, from a script outside the repository.
  - **Stage 2, function** (`User looks at or decides: none`): `retention.ts` gets the pure rule for the files that count, as the plan words it; `restore-run.ts` compares first (fingerprint, listing, metadata reads in parallel), under one 10 s deadline over the whole comparison, so that slow storage cannot use up the restore's 140 s; a failed read or the deadline means save, and a match goes straight to `getting`. `run.ts` and the restore pass the export's own fingerprint to `put`, and a run also records it as the latest file's (`last_fingerprint`), since without `version` a move there and back during the export could otherwise read as unchanged. An export whose fingerprint cannot be read is still uploaded by a backup run, without metadata. Only 32 hex characters ever match.
  - Tests: the plan's unit cases, a chain of six restores that must keep the first state, a listing that never answers; through the local function: the plan's acceptance lines and the metadata on both kinds of file, the older daily file being a storage copy of one the function wrote. A catalog check keeps the fingerprint `stable` with an empty `search_path`. `backup-function.db.test.ts` "writes a new file when the account changed" changes a title, since a raised `version` no longer counts. `s3-check.mjs` keeps the probe as a step.
  - Verify: two restores in a row in the running app with the network log; `check:restore` against a local backup, its ping sent to a local server; `close-measure.mjs --local` for the scan every backup run now pays; full gate; Finish review. Every `pnpm test:db` first checks the hold file, and that no other worktree serves the function.
  - Learnings: Testing, Supabase / Postgres, Edge Functions and Monitoring.
- Review (`expert`, work plan): 2 fix now (medium), both taken into the plan: a rule that only the 5 latest pre-restore files count would have lost the true "before" state in a chain of six restores, so the user's rule stays as written; a time limit on each `HEAD` did not bound the comparison. Its notes too.
- The new fingerprint takes 40 ms at the account limits (old 17 ms) and 81 ms at twice the limits (old 33 ms), local database.
- Stage 1 built: the migration, a test that every column but `version` counts, and a restore that leaves the file's fingerprint.
- Review (`expert`, stage 1): no Fix now. Four notes (1 medium: a test that only raised a `version`; 3 low: the old function's window in the migration header, a test over every column, the measuring script's copy of the rule), all fixed.
- Stage 2 built: the skip, the metadata, the 10 s deadline and the texts. In the running app the first restore added one `Before restore` entry, the next two added none and that entry brought the changed state back; the network log shows one `restore` call each. `check:restore` passes against a local backup, and a backup run at twice the limits takes 0.6 s with the scan.
- Seen in the app: a backup that still holds trash older than 30 days is cleaned at the first entry after its restore, so the next restore saves once more, as SCHEMA says.
- Review (`expert`, stage 2): 1 fix now (medium), MI-1 below: its text part is fixed, its rule is the user's. Seven low notes: five fixed (the production measuring script restored a state its first run had saved, two texts, a test that proved nothing, two stop codes without a test), two in the Checkpoint.
- MI-1 [Closed by the user, 2026-12-24: the rule stays as built]: a "before" state can go sooner than the user may expect — cause: the user's rule (2026-12-04) saves nothing when a kept file holds the state, and that file keeps its own age. Three cases: (1) only the oldest of the 5 pre-restore files holds it, and the next save removes that file; (2) only a daily file holds it, the common case of an account unchanged since yesterday's backup: no `Before restore` entry appears, and the state goes with that file, after about a week of daily changes; (3) six different backups tried in a row still save each time when those files are older than this release, or when the entry after a restore changes the account (old trash cleaned), as before this task — fix: [proposal] keep the rule as built, since the state is in the list at the time of the restore and counting fewer files loses the saved state in other chains; the alternative for (1) is to save again as the newest entry and remove the old one with the same state.
- Review (`expert`, Finish): 1 fix now (medium): SCHEMA still promised too much and MI-1 lacked cases 2 and 3, both corrected. Four low notes, in the Checkpoint.
- Decision: MI-1, the rule stays as built: a matched file keeps its own age (user, 2026-12-24). SCHEMA says so.
- Decision: Task 297 accepted (user, 2026-12-24).

### Checkpoint
- Changed: `internal.account_fingerprint()` (migration `20261049000000`), the backup function (`retention.ts`, `restore-run.ts`, `run.ts`, `s3.ts`, `export.ts`), their tests, two measuring scripts, SCHEMA Account backup, two hints in the plan's production close.
- Verified: the full gate (unit tests 4065, database tests 1215, lint 0 errors, typecheck, build, `check:edge`, `git diff --check`); three restores in a row in the running app with the network log; the probe on local Storage and the development R2 bucket; `check:restore` against a local backup. Not run: anything on production.
- Please check: MI-1, keep the rule or save again; nothing on screen changed.
- Decided without asking: (1) [proposal] the comparison gives up after 10 s and saves — undo: `COMPARE_DEADLINE_MS`; (2) a run records the fingerprint of the file itself instead of the one read before the export — undo: `own ?? fingerprint` in `run.ts`; (3) [proposal] the two hints in the plan's close step 5 — undo: that sentence.
- Unresolved: none. Notes left, in the reviewers' words: "A backup run that fails after its upload can later read as `unchanged`" (low; a card position until the next change; the fix is a database change); "The abandoned comparison is not cancelled" (low; reads only); "The new database tests build file dates from the current UTC day, so a run across 00:00 UTC could fail" (low).
- Lesson: a rule that skips a save was called safe in the document three times, and each review found a chain where it was not → run the real rule over chains of steps with a fake store before writing "never".
- Review: work plan 2 (medium, fix now) → fixed | stage 1 none | stage 2 1 (medium, fix now) → text fixed, rule open as MI-1 | Finish 1 (medium, fix now) → fixed (text)

## Close — 2026-12-24

- Phase 62 closed through `/end-phase`. Tasks 296 and 297 accepted (user, 2026-12-24); the phase detail is in `docs/execution-plan/archive/phase-62.md`. `origin/main` stayed at the start's commit (`638d0e3d`), so nothing was merged in. Phase 61 is still open and merges second. Next.js: no advisory published since the start's reading (read again 2026-12-24).
- Diff read against the plan and this ledger: no change without a reason in one of them. No difference found between the code and the plan or the canonical documents.
- Conformance (PLANNING_STANDARD §6): no Blocking finding. The SQL checklist stands in both migration headers and holds; signatures, owners and grants stay; no new table or function; an `expert` review before each acceptance; every check of the §5.2 Phase 62 row was run. Advisory: none beyond the items below.
- Items: MI-1 closed (user). Three low review notes that were not applied get a number and a target; the user's yes at the approval defers them.
  - mi-1 [Deferred, on that yes]: a branch for an answer the database can no longer give (`supabase-store.ts`, Task 296 Finish 2) → the card family phase.
  - mi-2 [Deferred, on that yes]: "A backup run that fails after its upload can later read as `unchanged`" (Task 297) → the next DB-lane phase that changes the backup function.
  - mi-3 [Deferred, on that yes]: "The new database tests build file dates from the current UTC day, so a run across 00:00 UTC could fail" (Task 297) → the next phase that changes these suites.
  - Not carried: "The abandoned comparison is not cancelled" (Task 297): it only reads, and the function's end stops it.
- Lessons: both go to `LEARNINGS.md` (Testing). No new rule for `CLAUDE.md` or the planning standard.
- Workflow findings to file: none.
- Trial results to file (#8 and #16 as comments that leave the issue open: user, 2026-12-24):
  - #8: worked in this phase. The Finish reviews found 1 medium `Fix now` of the task's own over two tasks (296: 0; 297: 1, a SCHEMA text that promised too much), against 5 over six in Phase 60; no defect after acceptance so far. Both tasks ran at effort high, so writing the code at medium was not tried here. Comment only: Phase 61 runs the same trial over five tasks at medium, and its close decides on closing the issue.
  - #16: worked in this phase. The task sections are 6.0 and 7.8 KB (Phase 60: 19.3 KB on average), and neither Task 297 nor this close missed information. Comment only, for the same reason.
  - #13: this phase's part, since Phase 61 is open. No decision changed a planned later phase; MI-1 only clarified a rule. This phase has no board scene. No rework came from an earlier bundle; two file entries of Task 296 were corrected at the start (one test file added, one map file taken out). The final judgment is Phase 61's close.
  - #1: runs after the merge and before the cleanup.
  - Holds #9 and #18: not met.
- Close gate (2026-12-24, on `docs: close Phase 62`; this line is a ledger-only amend): `git diff --check` pass; `pnpm lint` 0 errors, 9 warnings (baseline); `pnpm typecheck` pass; `pnpm test` 4065 passed (233 files); `pnpm build` pass; `pnpm check:edge` pass (42 files); `pnpm test:db` 1215 passed (51 files; no hold file before the reset).
