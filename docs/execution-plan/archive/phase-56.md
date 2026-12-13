# Phase 56 — Favorites storage, restore list

## Completion-time scope

Closed 2026-12-13. Tasks 274–275 are user-accepted; Task 273 (Supabase CLI
v3) was removed by the user before it started (2026-12-12) and the repository
keeps CLI 2.121.0. DB lane, on branch `phase-56/favorites-storage`, beside the
app lane's Phase 55: `nodes.favorite_order` with its CHECKs and deferrable
unique constraint, `set_favorite()` (one lock key per account, the Favorites
locked twice so rows a concurrent restore inserts are locked too), the
placement Undo and its reconciles leaving `favorite_order` out of the Node
comparison, `restore_account()` with the column, `ensure_account()` naming its
`on conflict` target (MI-1), and `setFavorite` on the client with no caller
(274); the backup list's `at` from the file name, daily rows showing their
UTC date from the name, the restore confirmation naming that date, and
`parseEntries` skipping a daily name that is not a real date (275). The
migration and the function reach production at the close, the first without
the manual dump (ledger, Close). Deferred: mi-1 (deadlock between
`set_favorite` and existing second lock passes) and mi-2 (retro-mac
pre-restore row overflow, from Phase 53). The PLANNING_STANDARD §5.2 Phase 56
row was amended at the close to light only (user, 2026-12-13).

## Task contracts at close

Branch `phase-56/favorites-storage`. Current workflow: a Sonnet `/run-task`
working session with an Opus advisory session per task (workflow issue #8 is
on hold here).

**Task order:** 274 → 275 (275 shares the phase's production close with
274). Task 273 (Supabase CLI v3) was removed by the user on 2026-12-12; the
phase runs on CLI 2.121.0.

### Shared rules for every Phase 56 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge`
  included, on every task.
- **SQL and Edge Function:** as the Phase 52–54 shared rules: the SQL
  function checklist (PLANNING_STANDARD §6), cross-account and concurrency
  tests, refusal tests that send the refused request, and an `expert` review
  before acceptance of every task that changes `supabase/`.
- **Local Supabase:** the CLAUDE.md rules; the app lane (Phase 55) seeds again
  after this lane's resets.
- **Checks:** the agent runs every functional check; only Task 275 has a user
  visual checkpoint (PLANNING_STANDARD §5.2).
- **Production close** (CLAUDE.md §Workflow Production and Backup; first
  close without the manual dump; the steps Phase 54's rehearsal used): after
  the user's approval, and between 00:00 and 16:30 UTC (09:00–01:30 KST,
  outside the 17:00 UTC dispatch):
  1. Confirm the previous 17:00 UTC run succeeded for every backup target
     (`internal.backup_targets()`: signed-in OAuth accounts, no guests, none in
     deletion grace). Each target's latest dated file before today's date
     stays as its pre-migration backup (the previous date's when the account
     changed before that run, an older one when it did not), since today's
     writes go only to today's date; a target created since that run has
     none, and the ledger counts it instead of stopping. The recovery point is
     that run: the 17:00 UTC run after the migration overwrites today's file,
     step 2's included, so the close starts early in the window (09:00 KST)
     to keep the gap short; if the owner does not use Grid between that run
     and the close, the gap is none. The ledger records the kept date.
  2. Run `internal.dispatch_backups()` once as `postgres` and poll one
     read-only count query every 10 s for at most 5 minutes: every target has
     `last_checked_at` at or after the start and result `written` or
     `unchanged`. A failure or a timeout stops for the user. The ledger
     records the counts only.
  3. The migration of Task 274 (`db push --skip-vault`, Vault digests
     unchanged), then the Security Advisor read; the function of Task 275
     (`secrets list` names and digests unchanged); then the merge.
  The ledger records each step's time and result.

### Task 273: Removed (user, 2026-12-12)

The Supabase CLI move to v3 left this phase before it started (DECISION
"Phases", "Supabase CLI v3 out of Phase 56"): v2 still receives fixes, v3 is
weeks old with v4 already in preview, and the move would have changed the
production-close commands in the same close that first runs without the
manual dump. The repository keeps CLI 2.121.0. The number is not reused; the
move is revisited from `Issues_Deferred.md`.

### Task 274: [x] Favorites storage (R6)

**Files and actions:**
- A new migration in `supabase/migrations/`: `nodes.favorite_order` (nullable
  integer), its CHECKs and the deferrable unique constraint (SCHEMA
  §Constraints);
  `set_favorite(p_node_id, p_position)` by SCHEMA
  [Favorites](SCHEMA.md#favorites): `security definer` owned by
  `griddo_writer`, `execute` for `authenticated` only, the §6 checklist, the
  deferrable unique constraint deferred while it renumbers;
  `internal.undo_placement` and both `reconcile_undo_*` functions replaced so
  their Node row comparison leaves out `favorite_order` on both sides (SCHEMA
  Favorites, expand); `restore_account()` replaced with `favorite_order` in its
  column list (SCHEMA §Account backup, Format versions).
- `supabase/tests/`: a Favorites suite with the SCHEMA tests (dense
  numbering and a gap closed, refusals, the CHECK, the deferrable unique
  constraint, cross-account, concurrency, change set, `mtime` unchanged and
  `version` + 1 exactly on the Nodes whose place changed); the restore suite
  gains a file with Favorites and a file from before the column; the
  placement Undo suite gains an Undo whose Node row has no `favorite_order`
  (`applied`) and its reconcile.
- `src/lib/db/database.types.ts` (generated), `src/lib/db/schema.ts` (Zod,
  SCHEMA §Zod; `createNodeSchema` and `updateNodeSchema` omit
  `favoriteOrder`), the row converters in `src/lib/db/row-mapping.ts`
  (`nodeFromRow`, `nodeToRow`, which also builds the placement Undo's
  `p_result`) and `row-mapping.test.ts`, `src/lib/db/datastore.ts`
  (`setFavorite`) and `src/lib/db/supabase-store.ts` with tests; every place
  that builds a `Node` object (one production file and about 25 test
  factories) gains `favoriteOrder: null`. No component or hook calls
  `setFavorite`.

**Dependencies:** this phase's lifecycle gate (Task 273 removed).

**Authority:** R6, "Sidebar zone B", DECISION "Phases 55 and 56 promoted";
SCHEMA nodes (`favoriteOrder`), §Constraints, §Exposed functions, Favorites,
§Locks, Hook 1, §Account backup (Format versions).

**Observable acceptance:** the database suites prove every SCHEMA Favorites
test; a restore of a file with Favorites brings them back in order, and of a
file from before the column restores none; the code on `main` before this
task (checked out once), against the migrated local database, loads the
snapshot without error and places a Node from the Inbox and undoes it
(expand); the app shows no change.

**Verification:** gate; `expert` review of the migration and tests.

**Commit message:** `feat(db): add Favorites storage on nodes with set_favorite()`.

### Task 275: [x] Restore list by backup date (Phase 53 mi-3)

**Files and actions:**
- `supabase/functions/_shared/backup-list.ts` and its tests: `at` from the
  file name (a daily file's date slot at 00:00 UTC, a pre-restore file's
  time), never `lastModified`; order by `at`, then `name`.
- The backup dialog's list (`src/components/layout/backup-dialog.tsx` or the
  component that renders the entries) and test: a daily entry shows its
  date and weekday, formatted in UTC from the file name (SPEC §Feedback copy,
  backup list entry, daily), with no time; pre-restore entries keep their time;
  the restore confirmation names that date. The data matches what the account
  phase's list needs (`2026-11-17-korean-first` "Restore list", amended
  2026-12-12), so that phase changes only the look.
- `scripts/backup-ops/copy-account.mjs` header: drop the note that copied
  files show the copy time.

**Dependencies:** Task 274.

**Authority:** Phase 53 mi-3 (deferred row); DECISION "Phases 55 and 56
promoted" (moves to Phase 56; daily rows show a date, not a time); SCHEMA §Account backup (backup list `at`);
SPEC §Account backup (Restore), §Feedback copy.

**Observable acceptance:** with local storage holding three daily files whose
objects were copied (new last-modified times) and one pre-restore file, the
list shows the three by their dates, newest date first, and the pre-restore
entry by its own time, regardless of copy order; the same date shows with the browser's time zone
set west and east of UTC; a client from before this task still renders the
list (the field names are unchanged).

**Verification:** gate, `check:edge`; tests for the ordering; `expert`
review; the user's visual check of the list in `griddo` light in the prepared
window.

**Commit message:** `fix(backup): list daily backups by their date, not the copy time`.
