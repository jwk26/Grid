# Flow-Trace Review — Phases 55–56 (Real-Use Basket and DB Side Line)

**Reviewed:** 2026-12-12 (pass 1, `expert`, independent of the plan author); 2026-12-12 round 2 (`expert`, re-trace of the Gap and Weak rows and of every amended row against the amended working tree and the code)
**Inputs:** real-use feedback DECISION ("Phases", "After the mockup", "Workflow trial in Phase 55", "Phases 55 and 56 promoted", P1-1, P2 Promote, P4-5, P4 "Small-fix basket now", "Sidebar zone B"); default-theme-concept DECISION ("Completion rule" 11-18, "Aging and deadlines" / "Aging pause" 11-19, "Zone B favorites", "Urgency levels change" as out of scope); account-backup DECISION §Retiring the manual dump (B17); the working-tree diff of `CLAUDE.md`, `docs/EXECUTION_PLAN.md`, `docs/SCHEMA.md`, `docs/SPEC.md`, `docs/PLANNING_STANDARD.md`, `docs/WORKFLOW.md`, `docs/issues/Issues_Deferred.md` against `origin/main`; the current code on `docs/phase-55-56`.
**Decision prerequisites:** see Summary.

## Contents

- [Flow-Trace Table](#flow-trace-table)
- [Round 2 (2026-12-12)](#round-2-2026-12-12)
- [Gaps Found](#gaps-found)
- [Weak Items](#weak-items)
- [CLAUDE.md Workflow rewrite](#claudemd-workflow-rewrite)
- [Mechanical repairs suggested](#mechanical-repairs-suggested)
- [Questions for the user](#questions-for-the-user)
- [Summary](#summary)

## Flow-Trace Table

| # | Flow / source | Entry / actor | States and data effects | Task / file | Observable acceptance | Decision / record | Boundary cases | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Add Node on the Inbox or Archive page (R23; SPEC Quick Capture "Outside a Grid") | User, sidebar `+` → Node on `/grid/<system id>` | Create at L0 (`parentId` null, level 0, L0 occupancy, `{target}` Home); refusal lines; offline stays | 267, `grid-runtime.tsx` | Node lands on Home, no refusal; on the Archive page the Node dialog has no Deadline field | R23, P4 basket | Round 2: Task 267 now names the Node dialog's `level`, the parent-deadline check (`grid-runtime.tsx:323`), `effectiveParentId` (`:392`) and `{target}` | ✅ Owned (W1 resolved) |
| 2 | Add Bit on the Inbox or Archive page (R23) | User, `+` → Bit | Selector required, no default; create under the chosen parent | 267, `grid-runtime.tsx` | Asks for a parent, no Scratch | R23 | Round 2: "`effectiveParentId` (the chosen parent only)" and "a system Node is never passed as a dialog parent" are in Task 267 | ✅ Owned (W1 resolved) |
| 3 | Parent selector lists only live ordinary Nodes (R23, P4-4) | Every Bit dialog (Home, system pages, Calendar); `ParentNodeSelector` is the only selector, used only through `CreateBitDialog` | Filter `systemRole`, trashed, archived and their subtrees at every drill level | 267, `parent-node-selector.tsx` | Never offers Inbox, Archive, trashed/archived or below them | R23 | Empty root list keeps today's empty line | ✅ Owned |
| 4 | Calendar Add Bit with the Pool drilled into a Node (SPEC Outside a Grid; P4 "Calendar create") | User, Calendar sidebar `+` → Bit | `defaultParentId` = last `drillDownPath` entry only when that Node passes the selector rule; otherwise the selector opens with no parent | 267, `calendar/layout.tsx` | "with the Calendar Pool drilled into the Inbox or the Archive, Add Bit opens the selector with no parent" | SPEC Outside a Grid (amended) | Round 2: SPEC Quick Capture and the Task 267 Calendar bullet and acceptance carry the rule; the Pool still lists the Inbox and Archive (its redesign is out of scope), but they are no longer preselected | ✅ Owned (G1 resolved) |
| 5 | Calendar Add Node → L0 | Calendar `+` → Node | L0 occupancy, `{target}` Home | 267/270, `calendar/layout.tsx` | Same rule in the target Grid | — | Already L0 today | ✅ Owned |
| 6 | Ordinary Grid and Home creates unchanged | `+`, chooser, empty cell | As today except placement (270) | 267 | "Ordinary routes are unchanged" | — | Level-3 Grid stays Bit-only (`isLeafLevel`) | ✅ Owned |
| 7 | Create refusal copy split (R23; SPEC §Feedback copy) | Server `rejected` in a create dialog | `cell_taken`/failed/unknown → `Try again`; `invalid_target`/`parent_inactive`/`not_found` → `can't hold it`; `deadline_exceeds_parent` → the deadline line | 267, `create-refusal.ts`, `feedback.ts` | Forced `invalid_target` shows the new line; unknown keeps `Try again` | R23; Q1 written in | Round 2: `deadline_exceeds_parent` reaches the dialog as `DeadlineConflictError` (`supabase-store.ts:511`), not a `WriteRejectedError` code, so the classifier must match the class (advisory A2); `account_missing` stays on the default retry line (`create-refusal.ts` last branch), which matches round 1's recommendation | ✅ Owned (W2 resolved) |
| 8 | Create and edit dialogs fit the window (R24 interim) | Three dialogs, every entry | Inner scroll, header/footer fixed, hidden scrollbar | 269 | 1920×960 and 1024×768, four themes | R24 | §5.2 row omits `griddo` dark and the agent's `griddo` checks that Task 269 Verification names | ✅ Owned |
| 9 | Half-Grid auto placement (P4-5) | Every dialog create in `auto` mode (`grid-runtime.tsx` ×2, `calendar/layout.tsx` ×2 are the only callers; Cmd+K has no create today) | Kind's half in reading order, then the other half | 270, new util | Five browser cases | P4-5 | L0 holds the system Nodes' cells; a level-3 Grid takes Bits only | ✅ Owned |
| 10 | Edit-mode empty-cell create keeps its cell | Edit mode, empty cell | `findNearestEmptyCell` from the cell | 270 | Lands in that cell | P4-5 | Drag moves and Show on Grid keep BFS | ✅ Owned |
| 11 | Both halves full | Dialog create | No-empty-cell line, title kept | 270 | Line shown | — | — | ✅ Owned |
| 12 | Feedback for a create elsewhere (toast, new-card mark, dimmed Add on a full Grid) | — | — | P4 dialog phase | — | SPEC Placement names the deferral | Node made from the Inbox page lands on Home with no notice until then | ⏸️ Deferred |
| 13 | A complete Bit has no urgency (R11) | Grid card, Calendar dot | No blink; no `Done?` overlay; `useGlobalUrgency` skips complete Bits | 271, `bit-card.tsx`, `use-global-urgency.ts` | Due-tomorrow complete Bit: no blink, no dot; past-deadline complete Bit: no overlay; reactivating brings both back | R11; Q2 written in | Round 2: the date colour stays (card family phase), stated in Task 271 | ✅ Owned (W3 resolved) |
| 14 | Promote without Chunks (P2) | Bit detail | Drop `hasChunks` from `canPromote` | 271, `bit-detail-popup.tsx` | Empty Node in the same cell; L3 Grid (inside a level-2 Node) and >100 chars still refused | P2 | Server already proven (`promote-bit.db.test.ts` "without Chunks"); no SQL needed | ✅ Owned |
| 15 | Bit aging (P1-1 b–e as promoted) | Grid and Explorer Bit cards | 0–6/7–13/14+; none with a deadline or complete | 272, `aging.ts`, `constants.ts`, `bit-card.tsx` | 6/7/14-day cases, deadline, complete | Aging as promoted | Rules are consistent with the DECISIONs | ✅ Owned |
| 16 | Node aging: age over every depth, Node completion, Explorer reuse (P1-1 a, b; Completion rule) | Grid and Inbox Explorer Node cards | One account-wide pass per snapshot change | 272, `completion.ts`, `node-card.tsx`, `grid-view.tsx`, `hierarchy-explorer.tsx` | L0/deep-edit, L1 all complete fresh, L0 ages by age, deadline-children case, empty child Node, Explorer same as Grid | Completion rule 11-18/19; Q4 written in | Round 2: data source, Explorer file and the L0/L1 split are in Task 272 | ✅ Owned (W4 resolved) |
| 17 | Seeded aging check in the browser | Agent | Playwright clock moved over the seeded data; ages per case in component tests with an injected clock | 272 | Verification: unit tests for every case, browser check on seeded data | — | Round 2: no seed change. `mtime` is stamped by the server (`internal.now_ms()`), so with the browser clock moved forward an edit made in the browser is as old as the clock jump: the depth cases ("a Bit two levels down edited today") can only be shown in component tests, which Verification already says (advisory A3) | ✅ Owned (W5 resolved) |
| 18 | Two urgency levels | — | — | Card family phase | — | "Phases 55 and 56 promoted" | Levels stay three in 55 | ⏸️ Deferred |
| 19 | R14 Pool alignment, Phase 51 mi-6 | — | — | Dropped / Ideas screen phase | — | User 2026-12-12; Deferred row updated | — | ⏸️ Deferred |
| 20 | Phase 53 mi-5 test timing | Gate | Wait on state, not time | 268 | Five full runs | Deferred row bound | Product-code cause stops for the user | ✅ Owned |
| 21 | Next.js 16.x upgrade and Phase 51 mi-3 recheck | Agent | `next` + `eslint-config-next` | 268 | Gate, no new console error, per-route result | Deferred row bound | Second merger reinstalls and reruns the gate | ✅ Owned |
| 22 | Phase 55 close and deploy | `/end-phase` | `test:db`, `check:edge` once; merge is the deploy | Phase 55 rules | — | CLAUDE.md Gates | See row 23 for the local stack | ✅ Owned |
| 23 | Supabase CLI v3 and the shared local stack | DB lane | Pin, config, scripts, types | 273 | `--version`, start, gates, close commands exist | DECISION "Phases" | Round 2: Task 273 records keys, ports, `status -o env` names and whether 2.121 reads and resets a v3 stack, with the Phase 55 close rule if not | ✅ Owned (W10 resolved) |
| 24 | `set_favorite()` authorization (R6) | Future sidebar; DataStore only now | Write `favorite_order` | 274, migration | SCHEMA tests | R6 storage | Round 2: `security definer`, owned by `griddo_writer`, `execute` for `authenticated` only, in SCHEMA Favorites and Task 274 | ✅ Owned (G2 resolved) |
| 25 | `set_favorite()` placement, density and concurrency | — | Add/move/remove, renumber all 0…n on every write | 274 | Dense numbering, gap closed, concurrency test | — | Round 2: `unique (user_id, favorite_order) deferrable initially immediate` (SCHEMA §Constraints); advisory lock then Nodes by id, as §Locks Order; `restore_account()` locks every Node by id after L0, so no inverted order. Task 274's bullet still says "partial unique index" (W14) | ✅ Owned (W6 resolved) |
| 26 | `set_favorite()` change set, version and snapshot merge | Client `applyChanges` (an older row is ignored, an equal version applies) | `version` + 1 once on each Node whose `favorite_order` changed; no `mtime` | 274 | `version` + 1 exactly on the changed Nodes (SCHEMA) | — | Round 2: consistent with Hook 12, SCHEMA "Node/Bit `version` advances for direct mutations of … position" and §6 Monotonic CAS; out-of-order results converge per row (`snapshot-store.ts:177`). Task 274's test line still says "`mtime` and `version` unchanged" | ⚠️ Weak (W14; G3 resolved) |
| 27 | Favorites in export, fingerprint and restore | Backup function, restore | `to_jsonb` exports it; fingerprint covers every column; `restore_account()` gains the column | 274 | Restore with and without the column | Format versions (expand) | Expand changes every fingerprint, so the next scheduled run writes every account | ✅ Owned |
| 28 | A trashed or archived Favorite, and after its restore | — | Value kept | Sidebar phase `/craft-docs` | — | Open question recorded in DECISION and SCHEMA | — | ⏸️ Deferred |
| 29 | Expand safety and the `Node` type ripple | Deployed client, both lanes' code | New column ignored by the old snapshot converter (`nodeFromRow` names its fields) | 274 | `main` loads the migrated snapshot | — | Round 2: Task 274 gives every `Node` literal `favoriteOrder: null` and omits it from `updateNodeSchema`. Placement Undo is not expand-safe: row 39 | ✅ Owned (W7 resolved for the type) |
| 30 | `ensure_account()`, demo seed, guest copy, deletion, promotion create no Favorites | Server | Explicit column lists today | 274 | SCHEMA bullet | — | Checked: every `insert into app.nodes` names its columns | ✅ Owned |
| 31 | Backup list `at` from the file name (P53 mi-3) | Edge Function `status` | Daily: slot at 00:00 UTC; pre-restore: name time; order `at`, `name` | 275, `backup-list.ts` | Copied files ordered by date | Moved to 56 | Pruning (`planPrune`, `planPreRestorePrune`) already sorts by names, so it stays consistent | ✅ Owned |
| 32 | Daily entry and restore confirmation text | Backup dialog | `<date>`, from the file name, formatted in UTC, no time | 275, `backup-dialog.tsx` | Same date west and east of UTC | SPEC copy row; Q3 written in | Round 2: SPEC Restore, §Feedback copy and Task 275 agree | ✅ Owned (W8 resolved) |
| 33 | Deployed client while the new function runs | Old tab | Field names unchanged | 275 | Old client renders | Expand | Shows "00:00 UTC" as a time until reload | ✅ Owned |
| 34 | Pre-migration recovery point at the Phase 56 close (B17) | Owner, production | The previous 17:00 UTC run's files are kept; a dispatch is run and confirmed; then the migration | Phase 56 close; CLAUDE.md §Backup | Each target succeeded | B17 | Round 2: nothing written on the close's UTC date can overwrite an earlier date slot, so the pre-migration state of the previous run is kept for every target that existed then. Residue: an unchanged account has no file at that date (its latest, older file holds the state, the text says "that date's files"); a target created since that run has none and step 1 cannot confirm it; the recovery point is the previous 17:00 UTC, and step 2's file (exact pre-migration state) is overwritten by that day's 17:00 run, since the migration changes every fingerprint | ⚠️ Weak (W12; G4 resolved in mechanism) |
| 35 | The close's backup step as an executable procedure | Agent as `postgres`, user approval | `dispatch_backups()`, poll every 10 s up to 5 minutes, `last_checked_at` ≥ start and `written`/`unchanged`; failure stops | Phase 56 close | Ledger: times, results, counts | Phase 54 rehearsal | Round 2: targets named as `internal.backup_targets()` (matches `20261041000000_account_backup.sql:584`); Security Advisor read in step 3 | ✅ Owned (W9 resolved) |
| 36 | Cross-lane merge | Second merger | `pnpm install`, full gate | Lanes paragraph; register `node-type`, `feedback-copy`, `cross-lane` | — | — | Round 2: the shared `Node` type and `feedback.ts` have register rows. Older rows still lack the new tasks (advisory A1); both gaps are inside one lane, so no cross-lane conflict hides | ✅ Owned (W7 resolved) |
| 37 | CLAUDE.md §Workflow rewrite (H1, H2) | Every session | — | This `/craft-docs` | — | DECISION "Phases" | Round 2: items 1, 2, 3, 5 and 6 restored; new: secrets now "reach production only at the close", against the rotation rule; item 4 (one phase per lane) still unconfirmed | ⚠️ Weak (W13; W11 resolved) |
| 38 | Deferred bindings and ledger ID numbering | Ledgers | Rows bound to 268, 275; mi-6 left out; dump row closes at 56 | `Issues_Deferred.md`, WORKFLOW Ledger Format | — | User 2026-12-12 | CLAUDE.md and WORKFLOW agree | ✅ Owned |
| 39 | Placement Undo of a Node across the Phase 56 migration (expand) | User in Triage, Undo on a Newly Placed Node; the deployed client and tabs not reloaded | `internal.undo_placement` and both `reconcile_undo_*` compare the whole stored row with the client's row: `(to_jsonb(v_rn) - 'user_id') = (p_result - 'user_id')` (`20261037000000_delete_my_account.sql:3748`, `:2092` and the staged twin) | 274 (not named) | None: Task 274's expand check only loads a snapshot | — | The client builds `p_result` with `nodeToRow` (`supabase-command-calls.ts:126`), which names its columns and has no `favorite_order`; after the migration the stored row has `"favorite_order": null`, the jsonb values differ, and every Node-placement Undo returns `conflict` from the migration until the tab reloads on the new code. The idea row stays consumed (it does not return to the Pool) and the Node stays | ❌ Gap (G5) |

## Round 2 (2026-12-12)

Re-traced against the amended SCHEMA, SPEC, CLAUDE.md, PLANNING_STANDARD §5.2,
WORKFLOW Ledger Format, `Issues_Deferred.md` and the plan section
"Real-Use Basket and DB Side Line — Phases 55–56" (working tree on
`docs/phase-55-56` against `origin/main`), and against the code.

| Item | Resolution | Reason |
|---|---|---|
| G1 | Resolved | SPEC Outside a Grid: the Calendar uses the drilled-into Node only when it passes the selector rule; Task 267 Calendar bullet and acceptance carry it. |
| G2 | Resolved | `security definer`, owned by `griddo_writer`, `execute` for `authenticated` only, in SCHEMA Favorites and Task 274. |
| G3 | Resolved (plan text stale: W14) | `version` + 1 on each Node whose place changed fits Hook 12 ("position"), SCHEMA's direct-mutation rule and §6 Monotonic CAS; no exception is needed. Snapshot merge: rows apply per record and older ones are ignored (`snapshot-store.ts:177`), so two overlapping calls converge to the server's state. Node-version consumers: no ordinary write takes an expected version (S15); placement checks the target by ancestor ids (`internal.placement_target_ok`), not versions; Scratch CAS is on Bits. The one consumer is placement Undo, which compares the whole result row. Favoriting a just-placed Node therefore refuses its Undo with or without the bump (the row differs in `favorite_order` either way), so round 1's argument against the bump was moot; the refusal is defensible (Undo would delete a Favorite) and no caller exists until the sidebar phase. Renumbering bumps only Nodes that are already Favorites, whose Undo was already refused, so it adds no user-visible refusal. The bump also makes G5's fix safe. |
| G4 | Resolved in mechanism; residue W12 | Only the 17:00 UTC run and `Back Up Now` write, each to the current UTC date's slot, so a close between 00:00 and 16:30 UTC cannot overwrite an earlier slot; `Back Up Now` the same day writes today's slot only. Pruning runs only after a write and counts dated files: the previous date's file goes at the earliest with the 17:00 UTC run of the 6th day after the close, and only for an account written every day since and whose kept file shares an ISO week with the close day (`retention.ts` `planPrune`); otherwise it stays as a weekly file. That is about the 7 days the dump was kept. |
| W1 | Resolved | Task 267 names the four spots and the Archive acceptance. |
| W2 | Resolved | SPEC rows for the retry and no-retry codes and `deadline_exceeds_parent`; see advisory A2. |
| W3 | Resolved | Task 271 removes the `Done?` overlay on a complete Bit; date colour stays. |
| W4 | Resolved | Task 272: one account-wide pass, `hierarchy-explorer.tsx`, L0/L1 split, deadline-children case. |
| W5 | Resolved | No seed change; component tests with an injected clock; advisory A3. |
| W6 | Resolved (wording: W14) | Deferrable unique constraint, renumber-all, lock order per §Locks. The `set_favorite()` beside `restore_account()` test was not adopted; the lock order rules out a deadlock, so it is optional. |
| W7 | Resolved | Literals and `updateNodeSchema` in Task 274; `node-type` and `feedback-copy` register rows; advisory A1. |
| W8 | Resolved | UTC date from the file name in SPEC and Task 275. |
| W9 | Resolved | Plan Phase 56 close steps 1–3. |
| W10 | Resolved | Task 273 shared-stack bullet. |
| W11 | Resolved; new residue W13 | Items 1, 2, 3, 5, 6 restored; see W13. |

New in round 2:

| # | Flow | Type | Description | Exact fix |
|---|---|---|---|---|
| G5 | 39 | Expand-rule break (CLAUDE.md Production: deployed code and tabs not reloaded keep working) | Placement Undo compares the stored Node row with the client's row as whole jsonb. The deployed client's `nodeToRow` has no `favorite_order`, so after the migration every Node-placement Undo, and its reconcile, is `conflict` until the tab runs the new code; the Breakdown row stays consumed. Task 274's expand check ("loads a snapshot") does not exercise it. Bit placements are unaffected. | Task 274 migration also replaces `internal.undo_placement`, `public.reconcile_undo_staged_placement` and `public.reconcile_undo_direct_placement` (current bodies in `20261037000000_delete_my_account.sql`) so the Node comparison drops the column on both sides: `(to_jsonb(v_rn) - 'user_id' - 'favorite_order') = (p_result - 'user_id' - 'favorite_order')`, and the same in the reconcile CTEs. This stays safe because `set_favorite()` bumps `version`, which the comparison keeps (a placed result must be at version 1). SCHEMA Favorites gains: "Placement Undo and its reconciles compare the result Node without `favorite_order` (expand: the client before Phase 56 sends no such key); a Favorite change still refuses the Undo through `version`." Task 274 tests: an Undo whose `p_result` has no `favorite_order` is `applied` on the migrated database, and its reconcile classifies it; the "code on `main` before this task" check adds a Node placement and its Undo. |
| W12 | 34 | Recovery-point wording and age | (a) "that date's files stay": an account unchanged before that run has no file at that date. (b) A target created after the previous 17:00 UTC run has no pre-migration file and step 1 cannot confirm it, so the close would stop. (c) The recovery point is the previous 17:00 UTC run (7 to 23.5 hours before a close in the window); step 2's exact file is overwritten by that day's 17:00 run, because the migration changes every fingerprint. | CLAUDE.md §Backup and plan step 1: "each target's latest dated file before today's date stays as its pre-migration backup (the previous date's when the account changed before that run, an older one when it did not); a target created since that run has none, and the ledger counts it instead of stopping. The recovery point is that run: today's changes are not kept, since the 17:00 UTC run after the migration overwrites today's file, step 2's included; closing early in the window keeps the gap short." Then Q5. |
| W13 | 37 | CLAUDE.md meaning change | "Migrations, Edge Functions and their secrets reach production only at the close of a DB-lane phase" now forbids a secret rotation outside a close, while the Secrets bullet allows one "outside the cron window" at any time (a leaked key could not be rotated). Item 4 ("at most one phase per lane", so no two app-lane phases at once) is still unconfirmed. | "Migrations and Edge Functions reach production only at the close of a DB-lane phase, …; a new function's secrets are set before the migrations that schedule it." Leave the rotation bullet as it is. Q6 for item 4. |
| W14 | 25, 26 | Plan contradicts SCHEMA | Task 274: "its CHECKs and partial unique index (SCHEMA §Constraints)" while SCHEMA now has the deferrable unique constraint; the test list says "`mtime` and `version` unchanged" while SCHEMA says `version` + 1 on each changed Node. An implementer following the plan writes a test that contradicts SCHEMA. | "its CHECKs and the deferrable unique constraint (SCHEMA §Constraints)"; "`mtime` unchanged and `version` + 1 exactly on the Nodes whose place changed". |

Advisory (not blocking):

- A1. Shared-File Register: add 274 to `saas-zod`, `saas-store`, `saas-datastore`; 272 to `explorer-component`; 271 to `saas-bit-detail` and `saas-hooks`.
- A2. Task 267: `deadline_exceeds_parent` arrives as `DeadlineConflictError`; the classifier matches that class, and its test sends the server rejection, not a hand-made code.
- A3. Task 272: the browser check shows the thresholds and the deadline and complete cases on seeded data; the depth and completion cases are component tests, since the server stamps `mtime`.
- A4. Sidebar phase: offering Favorite on a Newly Placed Node ends its Undo (conflict); its `/craft-docs` decides whether that is shown or the action waits.
- A5. CLAUDE.md minor wording kept from round 1 item 7; nothing else lost. Re-checked against `git show origin/main:CLAUDE.md`: Gates, Ledger, Acceptance, Git, Close archive, Brainstorming, References, Test data (visual check, fit, viewport, forced states), Local Supabase (management, reset only by the DB lane, the close exception), Production (only at a close, order, expand, functions before or after, schema only by migration), Backup (dump retired, emergency dump 7 days), Recovery keep their meaning.

## Gaps Found

Round 1 list; G1–G4 are resolved in round 2 (G4 with residue W12). Open: G5 in [Round 2](#round-2-2026-12-12).

| # | Flow | Gap Type | Description | Recommended Resolution |
|---|---|---|---|---|
| G1 | 4 | Plan omission (code path) | `src/components/calendar/node-pool.tsx` lists the Inbox and the Archive at the Pool root (`useCalendarData` filters only trashed/archived) and `pushDrillDown` enters them; `calendar/layout.tsx` then passes that id as `defaultParentId`, which `CreateBitDialog` preconfirms. `create_bit` accepts the Inbox as a parent, so the Bit silently becomes a Scratch. | SPEC "Outside a Grid": the Calendar's implied parent applies only when the drilled-into Node passes the selector's rule; otherwise the selector opens with no parent. Task 267 Calendar bullet and acceptance gain that case. |
| G2 | 24 | Upstream contradiction | `set_favorite()` is specified `security invoker` (SCHEMA Favorites; Task 274), against SCHEMA §Database Functions (writes are `security definer`, owned by `griddo_writer`), §RLS and grants (`authenticated` has no `update`) and PLANNING_STANDARD §6 checklist (2). | Make it `security definer`, owned by `griddo_writer`, EXECUTE for `authenticated` only, in SCHEMA and Task 274. Expect one more `authenticated_security_definer_function_executable` instance (accepted class) at the close. |
| G3 | 26 | Upstream contradiction | No `version` bump conflicts with SCHEMA's version rule and the §6 Blocking "Monotonic CAS" item; the cited precedent (`reorder_chunks()`) writes a table without `version`. With equal versions, `applyChanges` applies whichever result arrives last, so two overlapping calls can leave the older order on screen. | Choose and write it down. Recommended: keep no bump (a bump would also break placement Undo's Node-version evidence for a favorited Node), name `set_favorite()` as the one exception in the SCHEMA version sentence and the §6 item, drop the `reorder_chunks()` analogy, and require the sidebar phase to keep one `set_favorite` in flight per account in the client. |
| G4 | 34 | System-critical recovery gap | The replacement for the dump keeps the pre-migration state only until the next write to the same UTC date slot, which the expand migration guarantees for that day's 17:00 UTC run. | Plan and CLAUDE.md §Backup: run the close's backup and migration after that UTC day's 17:00 dispatch has finished (02:00 KST or later), so the next scheduled run writes the next date; ask the user not to press `Back Up Now` before 00:00 UTC; the ledger records the kept date. Alternative: copy each written pre-migration file to a separate key with the ops script first and delete it within 7 days. |

## Weak Items

Round 1 list; W1–W11 are resolved in round 2. Open: W12–W14 in [Round 2](#round-2-2026-12-12).

| # | Flow | Issue | Fix |
|---|---|---|---|
| W1 | 1, 2 | Task 267 names the target but not the four code spots that still read the system Node: the Node dialog's `level`, the parent-deadline check, the Bit's `effectiveParentId`, and both `{target}` fallbacks. | Name them in Task 267 and add to its acceptance: "the Create Node dialog on the Inbox page has no Deadline field (as at Home); a no-empty-cell line names the chosen parent, never `Inbox`". |
| W2 | 7 | `deadline_exceeds_parent` and `account_missing` are in neither copy row. | Answer Q1 and add the codes to SPEC §Feedback copy and the Task 267 test list. |
| W3 | 13 | "No urgency anywhere" against the `Done?` overlay and red date on a complete overdue Bit. | Answer Q2; add the case to Task 271's acceptance either way. |
| W4 | 16 | Node age and completion data source, Explorer reuse, cost and an ambiguous L0 case. | Task 272: one account-wide pass per snapshot change (a map Node id → {age, complete}, O(Nodes + Bits), via `liveRead` over `getAllActiveNodes`/`getAllActiveBits`), read by `NodeCard` in both `grid-view.tsx` and `hierarchy-explorer.tsx` (add the file and the `explorer-component` register row); acceptance says "an L1 Node whose items are all complete is fresh" and adds "an L0 Node whose items are all complete ages by its age". |
| W5 | 17 | The aging fixture option needs `supabase/seed.sql`. | Either Phase 56 Task 274 adds an `aging` scenario to `dev.seed_fixture` and Task 272 merges `main` before its browser check, or Task 272 proves the multi-depth cases by component tests and checks the 6/7/14-day thresholds in the browser with Playwright's clock (no SQL). State which. |
| W6 | 25 | Renumbering under a non-deferrable partial unique index; gaps; restore. | SCHEMA Favorites: positions are ranks, and every call renumbers all of the account's Favorites (closing a gap a permanent deletion left); hold uniqueness with `unique (user_id, favorite_order) deferrable initially immediate` (NULLs stay distinct) or clear the moved range to null before setting it; tests add moves up and down among ≥3 Favorites, a gap after a permanent deletion, and `set_favorite()` beside `restore_account()` (no 23505, dense result). |
| W7 | 29, 36 | Type ripple and incomplete cross-lane list. | Task 274 files: every `Node` literal gains `favoriteOrder: null`; `updateNodeSchema` omits `favoriteOrder`. Lanes paragraph: the second merger also fixes `Node` literals its own tasks added and resolves `src/lib/copy/feedback.ts`. Register: 274 in `saas-zod`, `saas-store`, `saas-datastore`; 271 in `saas-bit-detail`, `saas-hooks`, `actual-bit-card`; 272 in `actual-bit-card`, `actual-node-card`, `explorer-component` (if it supplies the age). |
| W8 | 32 | Date formatting time zone. | Task 275 and SPEC: the daily entry's date comes from its name, formatted in UTC, so every time zone shows the file's date. |
| W9 | 35 | Close procedure details. | Plan Phase 56 close: targets = `internal.backup_targets()`; call as `postgres` through the Phase 54 close script; timing per G4 and never during a dispatch; success = each target's `last_checked_at` ≥ the call's start with `last_result` `written` or `unchanged`; poll up to the 5-minute `interrupted` threshold; any failed or still pending target stops for the user; after the migration the Security Advisor read (§6). CLAUDE.md "every account" → "every backup target (signed-in accounts)". |
| W10 | 23 | CLI v3 effect on the app lane. | Task 273 records whether the local URL, ports, keys and `status -o env` names change and, if so, writes in the Phase 55 ledger what the app lane updates; Phase 55's close runs `pnpm test:db` with the CLI major the stack was started with (after merging `main` once Phase 56 has merged). |
| W11 | 37 | Lost or changed rules. | See below. |

## CLAUDE.md Workflow rewrite

Compared with `git show origin/main:CLAUDE.md`. Kept with the same meaning: Gates (the per-lane split reads the same), Acceptance, Git, Close archive, Brainstorming, References, Test data with its fit, viewport and forced-state rules, Local Supabase, the expand rule for migrations and functions, Secrets, Recovery. Ledger numbering changes on purpose (H1).

Lost or changed:

1. **Exclusivity of production migrations.** Old: "Migrations reach production only after the user's approval, at the close of a DB-lane phase". New: "A DB-lane close deploys, after the user's approval and in this order: …". The "only … at the close" no longer stands. Restore: "Migrations and Edge Functions reach production only at a DB-lane close, after the user's approval, in this order: …".
2. **Phase Index names each lane.** Old: "The Phase Index names each phase's lane." Dropped. Restore it in "Lanes and waits".
3. **Dumps.** Old: "A dump stays outside Git and is deleted within 7 days once its migration proves sound." Dropped, while Task 273 keeps `db dump` for an emergency. Keep: "A dump taken in an emergency stays outside Git and is deleted within 7 days."
4. **Lane count.** Old: "Two lanes may be open at once … At most one DB lane is open at a time." New: "At most one phase per lane is open." This now also forbids two app-lane phases at once. Probably intended; confirm.
5. **Where secrets go in the order.** Old example "(Phase 52: dump, function, its secrets, migrations, merge)". New text says nothing about where secrets go. Add "a function's secrets are set before its deploy".
6. **"Every account".** The new Backup step names `internal.dispatch_backups()`, whose targets leave out guests, email-only users and accounts in deletion grace (W9).
7. Minor, no rule lost: forced states no longer say to record them "with the window's first state and URL" (the visual-check bullet still records both); the 2026-11-02 launch-smoke note and the rationale "so a session of each lane can check at once" are gone; "not only the working tree" is dropped, but "committed and uncommitted" keeps the meaning.

## Mechanical repairs suggested

Round 2: applied, except 3 (replaced by the `version` bump, which needs no exception), 4 (replaced by the 00:00–16:30 UTC window; residue W12) and part of 8 (advisory A1).

1. **SPEC Quick Capture, Outside a Grid:** "the Calendar uses the Node its Pool is drilled into when there is one" → "the Calendar uses the Node its Pool is drilled into when that Node passes the parent selector's rule (a live ordinary Node); otherwise the parent selector opens". Task 267 Calendar bullet: same. Acceptance: "with the Pool drilled into the Inbox or the Archive, Add Bit opens the selector with no parent". (G1)
2. **SCHEMA Favorites:** "an ordinary write (`security invoker`, the result envelope, last write wins)" → "an ordinary write (`security definer`, owned by `griddo_writer`, EXECUTE for `authenticated` only; the result envelope, last write wins)". Task 274: "with its grants, `security invoker` and the §6 checklist" → "with its grants, `security definer` owned by `griddo_writer`, and the §6 checklist". (G2)
3. **SCHEMA Favorites:** "no `version` (as `reorder_chunks()`)" → "no `version`: `favorite_order` is the account's shortcut order, not a change to the Node, and a bump would end placement Undo for a favorited Node". After "A direct durable mutation of a Node/Bit advances its own version" add "(except `set_favorite()`, [Favorites](#favorites))". PLANNING_STANDARD §6 Monotonic CAS: same exception. Note for the sidebar phase: one `set_favorite` in flight per account. (G3)
4. **CLAUDE.md §Backup and plan Phase 56 Production close:** add "The backup and the migrations run after that UTC day's 17:00 dispatch has finished, so the next scheduled run writes the next date and the pre-migration file stays (one file per UTC date); no `Back Up Now` before 00:00 UTC; the ledger records the kept date." (G4)
5. **SCHEMA Favorites and Task 274:** the ranks, renumber-all, constraint and test lines of W6. If the constraint is chosen, the SCHEMA §Constraints relation reads `unique (user_id, favorite_order) deferrable initially immediate` instead of the partial unique index.
6. **Task 267:** the W1 spots and acceptance lines.
7. **Task 272:** the W4 data-source line, the `hierarchy-explorer.tsx` file, the two acceptance lines, and the W5 seeding choice in place of "the dev fixture gains an aging option if it has none".
8. **Task 274 and the lanes paragraph and register:** W7.
9. **Task 275 and SPEC Restore:** "a daily entry shows its date slot's date (the file name, a UTC date, formatted in UTC) with no time". (W8)
10. **Plan Phase 56 Production close:** the W9 procedure lines; CLAUDE.md "a backup of every account" → "a backup of every backup target (`internal.backup_targets()`: signed-in, non-guest accounts)".
11. **Task 273:** the W10 lines.
12. **CLAUDE.md:** items 1, 2, 3 and 5 of the rewrite section.
13. **PLANNING_STANDARD §5.2 Phase 55 row:** "the agent checks them at 1920×960 and 1024×768 in `retro-mac`, `neumorphism` and `claymorphism`, light and dark" → "… in all four themes, light and dark", to match Task 269 Verification.
14. **Advisory:** after the Phase 55 merge (a framework upgrade), a short production check signed in: Home, a Grid, the Calendar, a Bit popup. SCHEMA Key Queries "Badge computation": add "leaving out complete Bits (R11)", so a later Node badge follows the same rule.

## Questions for the user

Answered by the user on 2026-12-12: see [Final state](#final-state-2026-12-12). Q4 was changed from the recommendation; the text below is the question as asked.

1. **Create refused because of the parent's deadline** (`deadline_exceeds_parent`, a Bit dated after its Node's deadline). Today it says `Couldn't create "…". Try again.`, but a retry cannot fix it. **Recommended:** use the existing line pattern the Node dialog already shows (`Bit deadline cannot exceed parent deadline.`) until the P4 dialog brings the deadline-conflict dialog. `account_missing` keeps the retry line, since the account screen takes over. *(Recommended answer written in; awaiting user confirmation.)*
2. **A complete Bit past its deadline.** After Phase 55 it no longer blinks, but it still shows the `Done?` overlay (with buttons that do nothing) and a red date. **Recommended:** hide the `Done?` overlay for a complete Bit in Task 271, since it asks a question the Bit has already answered. Leave the date colour to the card family phase. *(Recommended answer written in; awaiting user confirmation.)*
3. **Which date a daily backup shows.** The scheduled backup runs at 02:00 KST, so the night of Nov 6→7 shows as `Nov 6`. **Recommended:** show the file's own date as is (it holds that day's data), formatted in UTC so every time zone sees the same date. *(Recommended answer written in; awaiting user confirmation.)*
4. **A Node whose only open items wait on their own deadlines** still fades by its age, since only a Node's own deadline pauses it. **Recommended:** keep it as decided, and add the case to Task 272's acceptance so it is deliberate. *(Recommended answer written in; awaiting user confirmation.)*
5. **How fresh the backup before the Phase 56 migration is.** The close now keeps the previous night's backup (02:00 KST run) as the restore point. Anything changed between that run and the migration, and any account created since, is not in it, because the backup the close itself runs is replaced by the 02:00 KST run after the migration. **Recommended:** accept it and close early in the window (09:00 KST or soon after), which keeps the gap to about 7 hours; the alternatives are closing after the nightly run (02:30–09:00 KST), which keeps the exact state, or copying the close's own backups to a separate place with the ops script and deleting them within 7 days. Needed before the Phase 56 close, not before its start.
6. **Lanes.** CLAUDE.md now says at most one phase per lane, so two app-lane phases can no longer run at once (before, only the DB lane had that limit). **Recommended:** keep it, if that is what you meant.

## Summary

**Current: [Final state (2026-12-12)](#final-state-2026-12-12)** — no Gap, no Weak, Phases 55 and 56 READY. The counts below are the round-2 record.

Round 2 (2026-12-12):

- Flows traced: 39 (row 39 added)
- Fully owned: 31
- Weak: 3 (W12, W13, W14)
- Gaps: 1 (G5)
- Deferred: 4 (rows 12, 18, 19, 28)
- Decision prerequisites: 6 open (Q1–Q4 with the recommended answer written in, awaiting user confirmation; Q5 recovery point; Q6 lanes) / 7 closed (round 1's six, and the G3 choice: `set_favorite()` bumps `version`) / 1 explicitly scoped out (Favorites with Trash and Archive, to the sidebar phase)
- Open prerequisite IDs and blocked slices: Q1 → Task 267 refusal-copy slice; Q2 → Task 271 card slice; Q3 → Task 275 dialog slice; Q4 → Task 272 acceptance; Q5 → Phase 56 production close (not its start); Q6 → CLAUDE.md lanes sentence; G5 and W14 → Task 274 migration and tests; W12, W13 → CLAUDE.md and the plan's Phase 56 close
- Flow ownership: GAPS FOUND (G5, Phase 56 only; no Phase 55 row is Gap)
- Implementation readiness: Phase 55: BLOCKED_PENDING_USER_DECISIONS (Q1–Q4 confirmation; the rest is ready). Phase 56: BLOCKED_OTHER (G5 needs the SCHEMA Favorites line and the Task 274 amendment, with W14; then a check of rows 26 and 39) and BLOCKED_PENDING_USER_DECISIONS for its close (Q5).

Round 1 (superseded): 38 flows; 17 owned, 13 weak, 4 gaps, 4 deferred; GAPS FOUND; BLOCKED_PENDING_USER_DECISIONS (Q1–Q3) and BLOCKED_OTHER (G1–G4).

## Round 2 repairs applied (planning session, 2026-12-12)

Applied after round 2, checked by the planning session against the edited
text (not re-traced by a third `expert` pass; Task 274's mandatory `expert`
SQL review covers the G5 migration):

- **G5 → Resolved in the plan:** SCHEMA Favorites gains the placement Undo
  line; Task 274 replaces `internal.undo_placement` and both
  `reconcile_undo_*` functions so the Node row comparison leaves out
  `favorite_order` on both sides, tests an Undo whose row has no
  `favorite_order` and its reconcile, and its expand check places a Node from
  the Inbox and undoes it with the code from before the task.
- **W12:** CLAUDE.md §Backup and the plan's close step 1 take the round-2
  wording (latest file before today's date per target, new targets counted,
  recovery point = the previous run, start early in the window). The choice
  between that and the alternatives is Q5.
- **W13:** CLAUDE.md Production reads "Migrations and Edge Functions reach
  production only at the close …; a new function's secrets are set before
  the migrations that schedule it"; the rotation bullet is unchanged.
- **Q6 → closed without a rule change:** CLAUDE.md keeps the old meaning,
  "Two lanes may be open at once; at most one DB-lane phase is open at a
  time." The plan no longer says the first visual phase waits because of the
  lane; it waits for Phase 55's close because that close decides the visual
  phases' workflow (DECISION "Workflow trial in Phase 55").
- **W14 → Resolved:** Task 274 names the deferrable unique constraint and
  "`version` + 1 exactly on the Nodes whose place changed".
- **A1–A3 → Applied:** register rows (`saas-zod`, `saas-store`,
  `saas-datastore`, `explorer-component`, `saas-bit-detail`, `saas-hooks`,
  `actual-bit-card`, `actual-node-card`); Task 267's `DeadlineConflictError`
  match; Task 272's browser/component split. A4 stays with the sidebar phase.

Remaining before approval: the user's answers to Q1–Q5.

## Documents-stage plan review applied (2026-12-12)

From the documents-stage session's review (§8 of the session's start notes,
outside Git), applied at the user's instruction:

- **Q3 changed:** a daily backup row shows its date **and weekday**, with no
  time, formatted in UTC; pre-restore rows keep their time. This amends
  `2026-11-17-korean-first` "Restore list" (12-04, every row the exact time),
  recorded there and in the real-use DECISION "Phases 55 and 56 promoted";
  SPEC §Account backup (Restore), §Feedback copy and Task 275 follow, and the
  data now matches the account phase's list.
- **Task 268's Next.js upgrade:** approved by the user as new scope (real-use
  DECISION "Phases 55 and 56 promoted"); Task 268's Authority cites it.
- **The visual stage waits:** its `/craft-docs` waits until Phases 55 and 56
  close and their results are reviewed with the user (DECISION "Phases",
  "Before the first visual phase"); the plan's lanes paragraph and Next
  Numbers say so.
- **Q5 note:** the plan's close step 1 adds that the gap is none when the
  owner does not use Grid between the nightly run and the close.

## Final state (2026-12-12)

This section supersedes the round summaries above.

- Flows traced: 39. Owned: 35. Weak: 0. Gaps: 0. Deferred: 4 (rows 12, 18,
  19, 28: the P4 notice after a create elsewhere; the two urgency levels; R14
  and Phase 51 mi-6; Favorites in Trash and Archive, to the sidebar phase).
- Gaps: G1–G4 resolved in round 2; G5 resolved in the plan (SCHEMA Favorites
  line, Task 274 replaces `internal.undo_placement` and both
  `reconcile_undo_*` comparisons, with tests and the expand check; Task 274's
  `expert` SQL review verifies the migration).
- Weak: W1–W11 resolved in round 2; W12, W13, W14 resolved after it
  ("Round 2 repairs applied").
- User answers (2026-12-12; recorded in the real-use DECISION "Phases 55 and
  56 promoted", "Flow review answers"):
  - Q1 (user, as recommended): `deadline_exceeds_parent` → the dialog's
    deadline line; `account_missing` keeps `Try again` (SPEC §Feedback copy,
    Task 267).
  - Q2 (user, as recommended): no `Done?` overlay on a complete Bit (Task
    271); date colour to the card family phase.
  - Q3 (user, changed on the documents-stage review): a daily backup row shows
    date and weekday, no time, formatted in UTC; pre-restore rows keep their
    time (SPEC, Task 275; `2026-11-17-korean-first` "Restore list" amended).
  - Q4 (user, changed): a Node without its own deadline whose live open items
    directly inside are at least one and all have their own deadline ahead
    does not age (SCHEMA Key Queries Aging state; Task 272 acceptance and
    tests). Re-check of row 16 by the planning session: the rule reads only
    the direct items the same account-wide pass already walks for
    completion, so it adds no data source and no cost; it does not conflict
    with rules a–e (it only widens the set of items shown fresh).
  - Q5 (user, as recommended): the close keeps the previous night's daily
    backup as the recovery point and starts early in the morning; no Grid
    use in between means no gap (plan, Phase 56 Production close; CLAUDE.md
    Backup).
  - Q6 (planning session; no rule change): CLAUDE.md keeps "Two lanes may be
    open at once; at most one DB-lane phase is open at a time".
- Flow ownership: no Gap.
- Implementation readiness: **Phase 55 READY. Phase 56 READY** (its close
  follows the Q5 answer).
