# Phase 62 — Built-in Nodes off the Grid, and the pre-restore skip

## Completion-time scope

Closed 2026-12-24. Tasks 296–297 are user-accepted (2026-12-24). DB lane, on
branch `phase-62/built-in-off-grid`, beside the app lane's Phase 61.

296: `ensure_account()` keeps the Inbox and Archive Nodes active and hidden and
gives neither a cell, for a new account, an old one, one with a full Home and
one just restored from an older file, so both cells on Home are free; the local
fixture hides them too; a built-in sidebar entry is the same button as the
others. The old hint on an empty Home stays until the first-visit guide phase
(user).

297: `internal.account_fingerprint()` leaves out each row's `version`, so a
restored account equals its file; every file the backup function writes carries
its fingerprint as metadata; a restore compares first and writes no pre-restore
file when a kept file that will outlive the next prune holds the same state. A
failed read, or no answer within 10 s, means save. A matched file keeps its own
age (MI-1, user, 2026-12-24).

Two migrations and one Edge Function deploy reach production at the close
(ledger, Close). mi-1 to mi-3 are in `Issues_Deferred.md`.

## Task contracts at close

DB lane, branch `phase-62/built-in-off-grid`, beside Phase 61. The Inbox and
Archive Nodes leave every Grid and live in the sidebar only; a restore writes no
pre-restore file that a kept backup already holds. One migration for each task
and one Edge Function deploy, at the close.

**Task order:** 296 → 297 (independent; one production close carries both).

### Shared rules for every Phase 62 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge`
  included, on every task.
- **SQL and Edge Function:** the SQL function checklist (PLANNING_STANDARD §6),
  cross-account and concurrency tests, refusal tests that send the refused
  request, and an `expert` review before acceptance. Both tasks replace function
  bodies only; signatures, owners and grants stay.
- **Expand:** the code on `main` before this phase, open tabs and a rollback run
  on the new schema: they already leave hidden system Nodes off the Grid; their
  sidebar draws those entries dimmed until the new code is there.
- **Local Supabase:** the CLAUDE.md rules and the hold file above.
- **Checks:** one user look (PLANNING_STANDARD §5.2), in Task 296.
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps of
  the Phase 56 and 58 closes): after the user's approval, between 00:00 and 16:30
  UTC, early in that window: (1) confirm the previous 17:00 UTC run succeeded for
  every backup target and record the kept date; (2) run
  `internal.dispatch_backups()` once and confirm every target succeeded; (3) the
  migrations (`db push --skip-vault`), then the Security Advisor read (no new
  result expected); (4) the backup function (`secrets list` names and digests
  unchanged); (5) `internal.dispatch_backups()` once more: every target succeeds
  and gets a new file of today's date, since the fingerprint rule changed, and a
  `HEAD` with the read-only token shows the fingerprint on it (the
  command is prepared before the window from the `Metadata` step of
  `s3-check.mjs`; a target that answers `unchanged`, because a backup ran between
  steps 3 and 4, first gets a small edit and a second dispatch); if not, the
  previous function is deployed again and the close stops for the user; then the
  merge, without delay, since the sidebar entries look dimmed until it deploys.
  The changed restore path itself is not run on production: a failed metadata
  read falls back to a save, and the ledger records that it was not. After the
  merge, a
  short check signed in: Home without the two cards, the sidebar entries at full
  strength, both pages open, no console error. The ledger records each step's
  time, counts and result.

### Task 296: [x] The built-in Nodes leave the Grid

**Files and actions:**
- A new migration: `ensure_account()` (its latest body, in
  `20261046000000_favorites.sql`) by SCHEMA Account preparation step 2, "From
  Phase 62"; no cell picked for a system Node, the seed step and the locks as
  they are.
- `supabase/tests/`: `ensure-account.db.test.ts` (a new account; an existing one
  with both cards on the Grid, hidden with `version` + 1, `x`, `y` and `mtime`
  kept; one hidden already, nothing written; a trashed and an archived system
  Node, active and hidden after one write; a full L0 Grid, where both are still created; a second call; two
  concurrent calls; another account untouched), `demo-seed.db.test.ts` (every
  seed row in its own cell), `dev-seed.db.test.ts`, and a restore of a file with
  visible system Nodes followed by `ensure_account()`; a create into a freed cell;
  `update-node.db.test.ts` ("showing a hidden system Node" expects the Archive at
  1,0, which is free from now on).
- `supabase/seed.sql`: `dev.seed_fixture()` hides the system Nodes; the
  `scripts/dev-fixtures/` headers where they name the cards.
- `src/components/layout/sidebar.tsx` and test: a built-in entry has one look,
  without the dimming and the dashed edge.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA nodes (`hiddenFromGrid`, Default System Nodes), Account
preparation, Hook 4, Hook 8; SPEC Architecture Decision 15, System Node Routing;
mockup DECISION "Built-in Nodes in the sidebar only" (user, 2026-11-22).

**Visual reference:** none on the board to compare (the sidebar's redraw is its
own phase). The user looks at two screens at 1920×960: Home with its projects and
no built-in card, and Home of a new signed-in account, which is empty from now on
and therefore shows the old hint Work · Personal · Hobbies for the first time (SPEC
Route `/`, Onboarding; the first-visit guide phase rewrites it). Proposal: leave
the hint until that phase; the user decides at this stop.

**Observable acceptance:** after signing in, Home shows no Inbox or Archive card
and their two cells take a drop or a create; both sidebar entries look like the
others and open their pages; the same after a reload, for a new guest (the demo
projects in their own cells) and after restoring a backup made while the cards
were on the Grid.

**Verification:** gate; the database tests above; the sidebar test; the previous
`main` run once against the migrated local database (Home loads without the
cards, both pages open, a drop into a freed cell works); the agent's
isolated-browser checks of each observable line, of the Ideas page's Explorer and
placement on Home, and of an open tab whose snapshot still holds the cards (a drag
of one, then a refetch); the user's look.

**Commit message:** `feat(db): keep the built-in Nodes off the Grid`.

### Task 297: [x] Skip a pre-restore save that a backup already holds

**Files and actions:**
- First, a probe: a `PUT` with `x-amz-meta-fingerprint` and a `HEAD` that returns
  it, on local Supabase Storage and on the development R2 bucket. If either drops
  it, stop and report; the fallback on record is one small index object beside
  `identity.json`.
- A new migration: `internal.account_fingerprint()` without each row's `version`
  (SCHEMA Account backup, Fingerprint); its grants and callers unchanged. Its time
  is measured at the account limits against the old one.
- `supabase/functions/_shared/`: a pure rule for "a kept file holds this state"
  (pre-restore files, and daily files of an earlier UTC date that `planPrune`
  still keeps with today's and tomorrow's dates added), `run.ts` (the
  export's own fingerprint goes with the file) and `restore-run.ts` (compare
  first; on a match no export, no upload and no prune, the expected fingerprint
  being the one that matched; `saving` still sent; any failed read means save),
  with tests.
- `supabase/functions/backup/s3.ts` and `index.ts`: metadata on `put`, and a
  metadata read of the account's listed files, at most 17 (7 daily, 4 weekly, 5
  pre-restore and the chosen file).
- `supabase/tests/`: the fingerprint (a restored account equals its file's; a
  `version`-only difference does not count; each kind of content change does;
  other accounts), `restore-function.db.test.ts` and `backup-function.db.test.ts`
  through the local function.

**Dependencies:** Task 296.

**Authority:** SCHEMA Account backup (Fingerprint, Retention, Restore step 3, the
function's restore call); SPEC Account backup (Restore, from Phase 62);
Korean-first DECISION "Restore: skip a pre-restore save" with its two notes of
2026-12-24.

**Observable acceptance:** on local Supabase, an account changed since its last
backup is restored from an older daily file: the list gains one `Before restore`
entry; restoring another file next (the check moves the 10-minute limit back, as
`restore-function.db.test.ts` does) adds none, and choosing the first entry
brings the changed state back; an account whose state equals today's file still
gets its entry; a backup made before this task, without metadata, leads to a save
as before.

**Verification:** gate, `pnpm check:edge` included; the unit tests (a match with a
pre-restore file, with an earlier daily file, with today's file, with an older
daily file that the next prune removes, before and after today's file exists, no
metadata, a failed listing, a failed metadata read, a write between the comparison and the
restore ending in `account_changed`); the database tests above; two restores in a
row through the running app with the network log read; `pnpm check:restore`'s
comparison run against a local backup; the `expert` review.

**Commit message:** `feat(backup): skip a pre-restore save that a backup already holds`.
