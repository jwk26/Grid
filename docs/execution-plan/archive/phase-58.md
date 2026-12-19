# Phase 58 — The Change staged type command

## Completion-time scope

Closed 2026-12-19. Tasks 283–284 are user-accepted on the phase digest
(workflow trial #12, user 2026-12-19). DB lane, on branch
`phase-58/change-staged-type`, beside the app lane's Phase 57:
`public.change_staged_type()` (one revision-checked change of a staged
candidate's result type in place, locked as `unstage_candidate`, the
candidate first in its new subsection, no reconcile function) with its
database suite, catalog registrations and the N8 reading in the
PROMOTION_MAP §7 phase 10 row (283); `changeStagedType` in `DataStore` with
its Zod, the pure snapshot classifier `changeStagedTypeVerdict` (applied,
not applied, conflict), the store method that classifies an unknown outcome
only on the snapshot store's settled refetch and otherwise answers
`{outcome: "unknown"}`, and the development injection at the Supabase client
(284). No component or hook calls it until the 아이디어 screen phase
(expand). MI-1 corrected SCHEMA's reason for the Scratch check and the Task
283 test wording (behavior unchanged); MI-2 kept the client-level injection
instead of the task's "like the other commands" and added one sentence to
SPEC §Development state switch (user, 2026-12-19). The migration reaches
production at the close (ledger, Close). Nothing deferred.

## Task contracts at close

DB lane, branch `phase-58/change-staged-type`, beside Phase 57. The command
exists in the database and in `DataStore` with no caller until the 아이디어
screen phase (expand); no screen changes.

**Task order:** 283 → 284 (284 calls 283's function).

### Shared rules for every Phase 58 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge`
  included, on every task.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account
  and concurrency tests, refusal tests that send the refused request, and an
  `expert` review before acceptance of every task that changes `supabase/`.
- **Local Supabase:** the CLAUDE.md rules; the app lane (Phase 57) seeds again
  after this lane's resets.
- **Checks:** no look; tests only (PLANNING_STANDARD §5.2).
- **Workflow:** trials #8 and #12 above (two tracks: run on, digest
  acceptance).
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps
  of the Phase 56 close): after the user's approval, between 00:00 and 16:30
  UTC, early in that window: (1) confirm the previous 17:00 UTC run succeeded
  for every backup target and record the kept date; (2) run
  `internal.dispatch_backups()` once and confirm every target succeeded
  (counts only in the ledger); (3) the migration (`db push --skip-vault`),
  then the Security Advisor read (the new client write function adds one
  `authenticated_security_definer_function_executable` warning, an accepted
  kind); then the merge. No Edge Function changes. The ledger records each
  step's time and result.

### Task 283: [x] The Change staged type command (SQL)

**Files and actions:**
- A new migration in `supabase/migrations/`: `change_staged_type(p_candidate_id,
  p_candidate_expected_version, p_source_id, p_source_expected_version,
  p_result_type)` by the SCHEMA atomic command matrix row and Inbox/Triage
  command functions (Unstage's arguments, checks and order plus the type):
  `security definer` owned by `griddo_writer`, `execute` for `authenticated`
  only, the §6 checklist; finds the Scratch through the source and locks as
  `unstage_candidate` does; sets `resultType`, `createdAt` and `updatedAt`
  (the transaction time) and `version` + 1 on the candidate and `version` + 1
  on the source; the result envelope and refusal codes as SCHEMA lists. No
  reconcile function.
- `src/lib/db/database.types.ts`: regenerated with `pnpm db:types` after the
  migration (`supabase/tests/types.db.test.ts` checks it against the
  migrations, so this task's `pnpm test:db` needs it).
- `supabase/tests/`: a suite for the command: both directions applied; the
  candidate first in its new subsection; versions + 1 exactly; the refusals
  in SCHEMA's order (`invalid_input` for a bad value; `invalid_target` for a
  candidate on another source; `not_found` for the source's Scratch missing;
  `invalid_target` for that Scratch trashed (through `trash_scratch`, before
  or while the call waits, or a state seeded directly; the ordinary Bit
  trash refuses an Inbox-parented Bit, MI-1), archived or outside the Inbox;
  `invalid_input` for the same type only with both versions matching) by
  sending the refused request; version mismatches, a missing source and a
  candidate gone after Unstage (`conflict`); the postcondition found
  (`already_applied`); cross-account; concurrency
  against `unstage_candidate` and `place_staged_candidate` (one wins, no
  deadlock); the change set; the grants catalog test lists the function.
- Read-only: how today's functions treat a status change on a Scratch
  (`update_bit` on an Inbox-parented Bit) — recorded in the ledger and as one
  line in the PROMOTION_MAP §7 row of phase 10 (N8 input); nothing is
  decided or changed.

**Dependencies:** Phase 58's lifecycle gate.

**Authority:** SCHEMA Visual stage bundle 1 amendment, stagedCandidates
(`resultType`, `createdAt`), the atomic command matrix (Change staged type),
Inbox/Triage command functions, §Locks, §Database tests; mockup DECISION
"Staging type change"; real-use DECISION "Visual stage bundle 1" ((D), (E),
N8 record only).

**Observable acceptance:** in the database suites, a staged Node candidate
becomes a Bit candidate in one call, keeps its id, sorts first among Bit
candidates, and its source row moved one version; every refusal and conflict
case answers as SCHEMA says; account B can neither read nor change account
A's candidate; the N8 reading is in the ledger and the map.

**Verification:** full gate; the suite above; an `expert` review of the SQL
before acceptance.

**Commit message:** `feat(db): add the Change staged type command`.

### Task 284: [x] The client side, with no caller

**Files and actions:**
- `src/lib/db/datastore.ts` (`changeStagedType` with its command and result
  types, on the types Task 283 regenerated), `supabase-command-calls.ts`,
  `supabase-store.ts` (the call; the envelope applied to the snapshot base),
  Zod for the command in `command-schemas.ts` beside the other Inbox
  commands (SCHEMA §Zod), and a
  pure classifier of the snapshot rows (applied, not applied, conflict) by
  the matrix rule, with tests.
- The unknown-outcome path: the snapshot store's refetch after the unknown
  outcome (the settled refetch signal that ordinary writes wait for after an
  unknown outcome; today's Inbox commands throw instead); the classifier runs only when that refetch settles, and an unsettled
  or failed refetch leaves the outcome unknown; no extra refetch, and the
  command is never sent again (CLAUDE.md Rule 6).
- `src/lib/dev/state-switch.ts`: the new method passes through the
  development injection wrapper like the other commands.
- No component or hook calls `changeStagedType`.

**Dependencies:** Task 283.

**Authority:** SPEC Architecture Decisions 2, 11 and 19; SCHEMA atomic command
matrix (Change staged type: no reconcile function); real-use DECISION
"Visual stage bundle 1" (D).

**Observable acceptance:** in unit tests, the classifier gives applied, not
applied and conflict for the three row shapes of the matrix rule; after a
simulated unknown outcome the store classifies only on the settled refetch,
reports unknown for an unsettled or failed refetch, and makes no second
call; a valid command reaches the function and an invalid one is
refused by Zod before any call.

**Verification:** full gate; the unit tests above; a check that no
component or hook imports the method; an `expert` review of the finish.

**Commit message:** `feat(store): add changeStagedType with snapshot classification`.
