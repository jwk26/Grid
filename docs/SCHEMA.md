# griddo — Data Schema

> **Scope:** This document specifies the data model. Architecture decisions live in SPEC.md.
> **Storage:** Supabase Postgres, one dataset per account, isolated by RLS
> ([Postgres Target](#postgres-target)). The Dexie IndexedDB store was removed
> in Phase 46; [Dexie Migration Target](#dexie-migration-target) is kept as a
> historical record.
> **Validation:** Zod schemas with TypeScript type inference.
> **Production derivation evidence:** Fresh reviewed SCHEMA SHA-256
> `9338ecee14adb1f5d7b131391ad8a808db438e9b633c1cb3dfc2cb37a4a62a6b`
> is read-only evidence, not canonical authority. Production authority is the
> approved map content at `114b032` / `06bfaff9...`, its receipt at
> `90022e7`, and the approved production recipe receipt at `7a15451`.
> **Inbox/Triage amendment status:** **User-approved 2026-07-28.** The exact
> pre-receipt draft is identified below. These canonical targets are not claims
> about completed production implementation.
> **Shared-grid-validator maintenance:** **User-approved 2026-07-28.** The Zod
> example derives both Node and Bit coordinate validators from the existing
> production grid constants; the exact pre-receipt artifact is identified in
> the maintenance receipt below.
> **Scratch-promotion amendment status:** **User-approved 2026-07-28.** The
> exact pre-receipt draft is identified in the approval receipt below. Task
> 105A production implementation remains pending.
> **Scratch Trash amendment (Phase 41):** 2026-10-15, from
> [`DECISION.md`](brainstorming/2026-10-15-scratch-trash-hotfix/DECISION.md)
> H05–H12. Adds the `Trash Scratch` command, its Hook 4/13/14 boundaries, and
> the Undo active-Scratch precondition. No store, index, field or migration
> changes.
> **SaaS conversion amendment (promotion ①):** 2026-10-22, from
> [`DECISION.md`](brainstorming/2026-10-21-saas-conversion/DECISION.md)
> S07–S43 under its
> [`PROMOTION_MAP.md`](brainstorming/2026-10-21-saas-conversion/PROMOTION_MAP.md).
> Adds [Postgres Target](#postgres-target) and
> [Database Functions](#database-functions); removes
> `candidateOrphanAuditEvents`, the confirmed-orphan command (S18) and the
> `settings` store (S11, S41) from the target. Entity fields, versions and the
> command/result contract are kept.
> **Feedback lane amendment (promotion ②):** 2026-10-22, from
> [`DECISION.md`](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
> F26, F27 and F33. Settles how the breadcrumb-zone migration and `settings`
> leave ([Not ported](#not-ported)). No table, column, function or migration
> changes; the last selected Scratch (F27) is a device preference in browser
> storage, not schema data.
> **Stabilization amendment (Phase 51):** 2026-11-04, from
> [`DECISION.md`](brainstorming/2026-11-04-stabilization-pass/DECISION.md)
> ST09. System Nodes have no aging state. No table, column, function or
> migration changes.
> **Account backup amendment (Phases 52–54):** 2026-11-05, from
> [`DECISION.md`](brainstorming/2026-11-01-account-backup/DECISION.md) and
> [`DECISION.md`](brainstorming/2026-10-31-account-deletion-grace-period/DECISION.md)
> under the backup
> [`PROMOTION_MAP.md`](brainstorming/2026-11-01-account-backup/PROMOTION_MAP.md)
> (B1–B18). Adds `app.backup_status`, `app.restore_staging`,
> `internal.r2_deletions`, `internal.backup_summary_state`, the [backup functions](#backup-functions) that only
> `service_role` executes, `restore_account()`, `cancel_account_deletion()`,
> the `backup` key of the snapshot and [Account backup](#account-backup); the
> deletion fallback gains a 24-hour grace period. Until a task lands, the
> database keeps today's behavior.
> **Real-use amendment (Phases 55–56):** 2026-12-12, from
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> P1-1, R6 and "Phases" (Phases 55 and 56 promoted), with the 2026-11-18
> completion rule and the 2026-11-19 aging pause of
> [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md).
> Node completion counts direct Nodes and Bits; aging gets weekly thresholds,
> a Node age over every depth and its exclusions (render-time only, no
> migration); `nodes.favorite_order` and `set_favorite()` are added for
> Favorites (Phase 56, unused until Phase 70). Until a task lands,
> the code keeps today's behavior.
> **Visual stage bundle 1 amendment (Phase 58):** 2026-12-14, from
> [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
> "Staging type change" (2026-11-16) and the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> "Visual stage bundle 1", under the visual stage
> [`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md).
> Adds the Change staged type command (`change_staged_type()`): one atomic,
> revision-checked change of a staged candidate's `resultType`, with no
> production caller until the 아이디어 screen phase. No table or column
> changes. Until a task lands, the database keeps today's behavior.
> **Visual stage bundle 3 amendment (Phases 61–62):** 2026-12-24, from the
> real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> "Visual stage bundle 3", with
> [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
> "Built-in Nodes in the sidebar only" (2026-11-22) and
> [`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md) "Restore:
> skip a pre-restore save that equals an existing backup" (2026-12-04).
> Phase 62: `ensure_account()` keeps the system Nodes off the Grid
> ([Account preparation](#account-preparation)), and a restore skips a
> pre-restore file that would repeat a kept backup, for which the account
> fingerprint leaves `version` out
> ([Account backup](#account-backup)). Phase 61: the global text search tells
> a Scratch from a Bit and leaves system Nodes out, and a "recently edited"
> query joins it (Key Queries), with no database change. No table, column or
> function signature changes. Until a task lands, the database keeps today's
> behavior.
> **Visual stage bundle 4 amendment (Phases 63–65):** 2026-12-24, from the
> real-use [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> ("Visual stage bundle 4"). `create_bit()`, `create_node()` and `update_node()`
> can extend the parent's deadline in the same call
> ([Hook 2](#2-deadline-hierarchy-constraint), Phase 63); a Node's stored
> `color` counts as one of eight (`nodes`, Phase 64). No table, column or index
> changes. Until a task lands, the code keeps today's behavior.
> **Visual stage bundle 5 amendment (Phases 66–68):** 2026-12-25, from the
> real-use [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> ("Visual stage bundle 5"). `update_node()` and `update_bit()` can pull what is
> later inside along with the deadline
> ([Hook 2](#2-deadline-hierarchy-constraint), Phase 66); the demo seed trades its
> two Bits archived on their own for one archived project
> ([Account preparation](#account-preparation)), and a promoted Bit's Node gets the
> default icon ([Hook 9](#9-bit-to-node-promotion)), and a guest's limits grow with the
> seed ([Account limits](#account-limits)), all Phase 66; a level 0 Node
> may have a deadline that every screen reads, urgency has two levels, and the Node
> badge query goes (Key Queries, Phase 67); a Bit's `description` and `icon` leave
> the screen (Phases 67 and 68). No table, column or index changes. Until a task
> lands, the code keeps today's behavior.
> **Trash and Archive amendment (Phase 69):** 2026-12-26, from the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Trash and
> Archive, a DB phase of its own"). A Node archived on its own stays in the Archive when
> a Node above it is trashed or deleted for good
> ([Hooks 4](#4-cascade-soft-delete-trash), [6](#6-cascade-hard-delete-permanent) and
> [11](#11-archive-restore)); a restore from Trash leaves the siblings there
> ([Hook 5](#5-cascade-restore)); a restore from the Archive has its own cell rule; Trash
> and Archive take a Node out of the [Favorites](#favorites). No table, column, index,
> argument or result shape changes. Until a task lands, the code keeps today's behavior.
> **Visual stage bundle 6 amendment (Phases 70–71):** 2026-12-27, from the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage
> bundle 6"). Phase 70: `set_favorite()` gets its first caller
> ([Favorites](#favorites)); the Calendar gets no stored Node, so `systemRole` keeps its two
> values. Phase 71: `update_chunk()` can take a Chunk's new place in the same call
> ([Hook 3](#a-steps-place-with-its-date-phase-71)), and the last functions that locked rows
> out of order let their first locks go before they try again ([Locks](#locks)). No table,
> column or index changes. Until a task lands, the code keeps today's behavior.
> **Visual stage bundle 8 amendment (Phases 72–74):** 2026-12-31, from the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage
> bundle 8"). Phase 72: a restore can be undone with the original dates
> ([Hook 5](#5-cascade-restore), "The Undo of a restore"), an archive too
> ([Hook 11](#11-archive-restore), "The Undo of an archive"); no Bit stays archived on its own
> ([Hook 10](#10-archive-cascade)); the three placement functions check what they locked
> ([Locks](#locks)). Phases 73 and 74 read archived and trashed items at every depth (Key
> Queries) and count inside an archived Node ([nodes](#nodes), Completion). Two functions are
> added and three answer one key more; no table, column or index changes. Until a task lands, the
> code keeps today's behavior.
> **Promotion provenance:** selected topic
> [`DECISION.md`](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/DECISION.md),
> approved [`PROMOTION_MAP.md`](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/PROMOTION_MAP.md),
> and the approved recipe-package
> [navigation receipt](recipes/inbox-triage-visual-recipe-index.md). The recipe
> receipt preserves visual prerequisites but creates no data authority.
> **Baseline locator note:** promotion-map citations into the prior SCHEMA
> refer to the file at production base `a3c679c` (SHA-256 `57ec5f1d...`). Line
> numbers are historical locators and are not rewritten after this replacement.
> **Visual stage bundle 7 amendment (Phases 75–76):** 2027-01-01, from the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage
> bundle 7"). No table, column, index, function or argument changes. Phase 75: the Calendar holds a
> Bit to its Node's deadline by the question of the windows, asks through `p_pull` when a date moves earlier
> ([Hook 2](#2-deadline-hierarchy-constraint)) and is, with the task window, the first caller of a
> Chunk's place ([Hook 3](#a-steps-place-with-its-date-phase-71)); what the left list holds and its
> order change, and a Scratch is no item of the Calendar and not urgent ([Key Queries](#key-queries)).
> Until a task lands, the code keeps today's behavior.
> **Visual stage bundle 9 amendment (Phases 77–79):** 2027-01-01, from the real-use
> [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage
> bundle 9"). Phase 77, after Phase 72: a Scratch can be kept as done and reopened by two commands, and a done one
> takes no other change ([atomic command matrix](#atomic-command-matrix), [Hook 15](#15-scratch-archive-eligibility)); a Scratch in Trash keeps
> its staged candidates, so a restore brings them back ([Hooks 4](#4-cascade-soft-delete-trash) and [5](#5-cascade-restore)).
> Phases 78 and 79: the app judges a lost answer of every Inbox command from the account read again and calls no
> reconcile function any more. Two functions are added; no table, column, index or argument changes. Until a
> task lands, the code keeps today's behavior.

---

## Inbox/Triage SCHEMA Approval Receipt

- **Gate:** the complete production-adapted Inbox/Triage amendment in this
  document.
- **User disposition:** approved through the prior detailed Fresh SCHEMA
  review and the user's 2026-07-28 instruction to carry the Fresh canonical
  chain through final flow review.
- **Approved artifact:** commit
  `6be49f85c16d818752a4d162b96379a2a479e12c`, containing the exact
  pre-receipt `docs/SCHEMA.md` whose SHA-256 is
  `0fb1fb17f55a507b2a799d6f485fc764324d0287090b51a025df6248535c47ca`.
- **Approved scope:** the Dexie v4 target, CAS/ABA protections, durable
  candidates, narrow orphan-integrity audit, command reconciliation, Archive
  recovery, queries, migrations, durable/non-durable ownership boundary, and
  the five explicit production-transfer design deltas.
- **Preserved constraints:** no general operation log, journal, outbox, or
  offline queue is approved; `VQ-01`–`VQ-12` remain user-owned visual Decision
  prerequisites and gain no visual authority from this data approval.
- **Next legal action:** amend only `docs/SPEC.md`, validate its complete
  affected consistency surface, and record its owning receipt before deriving
  `docs/DESIGN_TOKENS.md`.

### Grid Dimension Correction Receipt — 2026-07-28

- **Gate:** correct only the stale Node/Bit grid-coordinate bounds discovered
  while independently re-deriving `docs/EXECUTION_PLAN.md`.
- **User disposition:** approved the narrow SCHEMA correction on 2026-07-28.
- **Approved artifact:** commit
  `8e8ccb40b28ed9a1c7a26111e93f49c93cbc79ab`, containing the exact
  pre-receipt `docs/SCHEMA.md` whose SHA-256 is
  `0a38b3b38825a27e85fe6be0e6d729a40776d7cac273956215018e56dcb5084f`.
- **Correction:** Node and Bit coordinates are `x = 0–17` and `y = 0–8`,
  matching the canonical 18×9 layout in `docs/SPEC.md` and production
  `GRID_COLS = 18` / `GRID_ROWS = 9`.
- **Preserved scope:** every other SCHEMA field, migration, command,
  prerequisite, deferral, and prior approval remains unchanged. This receipt
  accepts no implementation, task, phase, branch, or completion marker.
- **Next legal action:** remove the matching upstream-authority blocker from
  the proposed execution plan, rerun its canonical review, and present the
  plan at its user-owned approval gate before regenerating the flow review.

#### Grid Validator Completion Receipt — 2026-07-28

- **Gate:** complete the same approved 18×9 correction in the Node and Bit
  Zod examples after final review found the stale `max(14)` / `max(7)` bounds.
- **User disposition:** covered by the user's approved narrow SCHEMA
  grid-dimension correction; no additional product or scope decision was made.
- **Approved artifact:** commit
  `a95d7418a7a16d73f4430e0159e9ddaa466fd4b9`, containing the exact
  pre-receipt `docs/SCHEMA.md` whose SHA-256 is
  `85aad2543f7dfbaf33059004487b19e24824c3802b579320eb46f87debbb8374`.
- **Completed correction:** both field tables and both Zod examples now use
  `x = 0–17` / `max(17)` and `y = 0–8` / `max(8)`. No stale 15×8 bound
  remains in this document.
- **Preserved scope and next action:** the preceding receipt's preserved scope
  and next legal action remain unchanged.

#### Shared Grid Validator Derivation Receipt — 2026-07-28

- **Gate:** replace duplicated current-value coordinate literals in the Zod
  example with the same shared constant-derived validators used by production.
- **User disposition:** approved on 2026-07-28 after independent byte/hash and
  production-structure verification.
- **Approved artifact:** commit
  `a53217ff08d5771974036f069e50d7131bcdea12`, containing the exact
  pre-receipt `docs/SCHEMA.md` whose SHA-256 is
  `d3b4c8c52a64d5e8c07e27c22fdcbf264c728bb449bcb6c0e9cf099dc0603a5b`.
- **Correction:** the example imports `GRID_COLS` / `GRID_ROWS`, defines one
  `gridXSchema` / `gridYSchema` pair from those symbols, and reuses the pair in
  both Node and Bit schemas, matching `src/lib/db/schema.ts`.
- **Preserved scope:** coordinate meaning remains 18×9; historical audit
  literals and descriptive field constraints remain factual records rather
  than implementation expressions. No product, migration, command, plan,
  flow, task, or implementation decision changes.
- **Next legal action:** add the separately approved draft rule that verifies
  canonical code examples and descriptive constraint cells against production
  constants, paths, exports/signatures, stores/indexes, routes, and owners;
  stop at the `docs/PLANNING_STANDARD.md` gate.

### Scratch Promotion Boundary Approval Receipt — 2026-07-28

- **Gate:** amend only Hook 9's stale applicability boundary for an
  Inbox-parented Scratch Bit.
- **User disposition:** approved explicitly on 2026-07-28 with `go ahead`
  after independent read-only review and a scope review of the proposed UI
  follow-up.
- **Approved artifact:** commit
  `67dbe521c875d5b7f0f870de39fe840e91977ccc`, containing the exact
  pre-receipt `docs/SCHEMA.md` whose SHA-256 is
  `d0307b0cea114a7708b9149ff31525cc4cc527e1ae2c3b13d3a73a3a3dd245cd`.
- **Approved scope:** `parentNode.systemRole === "inbox"` identifies a Scratch;
  that identity cannot use Bit-to-Node promotion regardless of current
  Breakdown, candidate, or Chunk presence, and rejection precedes result-ID
  allocation and every store write.
- **Preserved boundaries:** this approval creates no Breakdown/candidate
  deletion or migration policy and adopts no UI or visual-surface change. The
  reviewed suggestion to add a separate UI hiding rule is not part of this
  amendment because Task 105A owns only the repository guard and its exact
  regression.
- **Next legal action:** implement only the Task 105A repository guard and
  `promotion.test.ts` regression, then stop at the Task 105A user checkpoint
  with its `[ ]` marker unchanged.

---

## Table of Contents

- [Object Stores](#object-stores)
  - [nodes](#nodes)
  - [bits](#bits)
  - [chunks](#chunks)
  - [scratchBreakdowns](#scratchbreakdowns)
  - [stagedCandidates](#stagedcandidates)
  - [candidateOrphanAuditEvents (removed)](#candidateorphanauditevents-removed)
- [Postgres Target](#postgres-target)
- [Zod Validation Schemas](#zod-validation-schemas)
- [Repository Operation Contract](#repository-operation-contract)
- [Database Functions](#database-functions)
- [Application Hooks](#application-hooks)
- [Key Queries](#key-queries)
- [Dexie Migration Target](#dexie-migration-target)
- [Schema Gate](#schema-gate)

---

## Current Implementation And Canonical Target

> **Historical (Dexie v3 → v4).** This section records the 2026-07-28
> starting point. Phase 23 installed Dexie v4, which ran until Phase 46 removed
> it. The SaaS target is [Postgres Target](#postgres-target).

The current production source baseline is commit
`a3c679cf7ca09559ecc5e1690fd2a3707d40916c`, with `src` tree
`11e9c0f7ca226fdeee59a23ef164d3baa6823294`. The later commits in this
Fresh-map adoption branch are documentation receipts only and retain that
exact source tree. The implementation is **Dexie version 3** and must not be
confused with the proposed target below.

Verified current DB blobs are `schema.ts`
`7e78f047a01cbc45b5bccc967c58a3a701169125`, `datastore.ts`
`5177c2417c28bf86b6be0b9d413001154b8d87b1`, and `indexeddb.ts`
`a5ab6a79a7db5cef502ca6afa10e69bb56f5bb6f`.

| Area | Current implementation | Proposed canonical target |
|------|------------------------|---------------------------|
| `src/lib/db/schema.ts` | `Node`/`Bit` have the existing lifecycle/timestamp fields through `archivedAt`, but no `version`; `ScratchBreakdown` has `id`, `scratchBitId`, `content`, `order`, `createdAt`, and nullable `consumedAt`, but no `version`; there is no staged-candidate or orphan-audit schema. The current file also does not yet contain the canonically declared `pastDeadlineDismissed` field on `Node` or `Bit`. | Retain existing canonical fields; add monotonic `version` to Nodes (Undo mutation evidence), Bits (including Scratch aggregate CAS), and Breakdown rows; add `StagedCandidate` and the narrow append-only `CandidateOrphanAuditEvent`. Bring the existing `pastDeadlineDismissed: false` canonical default into the implementation migration rather than pretending it already exists. |
| `src/lib/db/datastore.ts` | Exposes ordinary CRUD, Scratch Breakdown create/update/consume/unconsume/delete, and simple archive methods. Updates accept no expected version and return no typed operation/reconciliation result. There is no candidate repository. | Add CAS-aware Scratch/row mutations, durable candidate queries/commands, atomic Inbox/Triage commands, and typed authoritative results. Exact source paths beyond the verified DataStore/repository and reactive-hook boundaries remain implementation planning work. |
| `src/lib/db/indexeddb.ts` | v1 creates `nodes`, `bits`, and `chunks`; v2 adds `settings`; v3 expands Node/Bit archive indexes and creates `scratchBreakdowns`. The v3 upgrade backfills Node `archivedAt`, `systemRole`, and `hiddenFromGrid`, and Bit `archivedAt`. It does not backfill versions or migrate staged candidates. Current v3 store declarations include `bits: "id,parentId,deletedAt,[parentId+deletedAt],status,deadline,[parentId+status],archivedAt,[parentId+deletedAt+archivedAt]"` and `scratchBreakdowns: "id,scratchBitId,[scratchBitId+order]"`. | Add Dexie v4 after v3, preserving v1→v2→v3 ordering; backfill/validate target defaults and create/index empty `stagedCandidates` and `candidateOrphanAuditEvents` stores as specified below. |
| Inbox/Triage writes | Candidates are Zustand/page-memory objects containing a duplicated `label`; archive calls `archiveBit`; placement currently creates a Node/Bit, then consumes the row, then removes an in-memory candidate in separate steps. Scratch Breakdown methods perform direct `put`/`delete` calls without CAS. | Candidate text resolves from its source row; Stage/Unstage/placement/Undo/Delete/Archive use the atomic and idempotent contracts below. Pending presentation remains transient and is not a durable candidate lifecycle. |

`mtime` remains the aging/last-modified timestamp used by existing Grid
behavior. It is not, and must never be used as, the edit concurrency token.
The proposed monotonic `version` fields own compare-and-set semantics.

**Promotion-map resolution trace:**

| Obligation / question | Proposed resolution in this document |
|-----------------------|--------------------------------------|
| `LAND-SCHEMA-VERSION` / `Q-NAME-05` | Exact current v3 reality is separated above; the target uses integer `version` revisions (not `mtime`), Dexie v4 ordering, deterministic defaults, explicit indexes, and abort-on-invalid legacy validation. Scratch title and row CAS are specified below. |
| `LAND-SCHEMA-CANDIDATE` / `Q-NAME-01` | Canonical entity/store/type names are `StagedCandidate` / `stagedCandidates`; fields, the durable `"staged"` lifecycle, source/result identity, uniqueness, ownership, lookups, joins, guards, and migration defaults are specified below. Confirmed orphan cleanup appends a narrow `CandidateOrphanAuditEvent` in the same transaction. |
| `LAND-SCHEMA-OP` / `Q-NAME-02` | Canonical operation identity is `RepositoryOperationId`. Stable created IDs plus monotonic surviving Scratch/row revisions make inverse operations ABA-safe; typed transaction/postcondition reconciliation and an Archive-specific reload descriptor satisfy the current Dexie authority without a general operation-log/journal. The orphan-audit entity is integrity evidence only and cannot answer arbitrary operation status. |

### Production transfer design deltas

These choices differ from the superseded Golden SCHEMA and are visible here
rather than being hidden as implementation detail. They carry forward the
previously user-reviewed Fresh SCHEMA and the user's 2026-07-28 instruction
to use the Fresh canonical chain.

| Delta | Production canonical choice | Consequence / guard |
|---|---|---|
| Node mutation revision | Add `Node.version` and increment it exactly once for every successful direct logical Node mutation. | Placement Undo can reject post-placement Node changes. Every existing Node mutation path becomes Task-owned regression scope; an `mtime`-only parent refresh does not increment it. |
| Scratch aggregate revision | Use the Scratch Bit's `version` for both title CAS and Breakdown-membership ABA protection. | An intervening Add/Delete conservatively conflicts an older title edit instead of allowing stale overwrite. A future split revision requires a new SCHEMA amendment. |
| Forced-Archive reload recovery | Store only the narrow non-authoritative reload/check-again descriptor in `sessionStorage` and fail closed when it cannot be written. | The descriptor never proves success and is not a durable operation log; authoritative state is re-read after reload. |
| Invalid legacy v4 row | Abort and roll back the v4 migration when required legacy values cannot be normalized safely. | No partial migration or guessed default is allowed; recovery UX is implementation-owned but may not weaken rollback. |
| Orphan-audit retention | Retain `candidateOrphanAuditEvents` indefinitely in v4 unless a later approved retention contract replaces it. | No automatic expiry is inferred. The store remains narrow integrity evidence, never a general journal/outbox. Superseded by SaaS S18: not ported to Postgres; Phase 46 removed the store. |

---

## Object Stores

Unless a field says otherwise, persisted timestamps are positive integer Unix
milliseconds (`Date.now()`). Optional lifecycle timestamps use explicit
`null`, never `undefined`; monotonic versions are non-null integers beginning
at `1`. Migration defaults follow the same representation.

Each store below is one Postgres table ([Postgres Target](#postgres-target));
the field tables remain the camelCase TypeScript contract. In the Postgres
target a `Date.now()` default means the server clock: the write function sets
every timestamp from its transaction time (S11), and ids stay client-generated
UUIDs. The **Indexes** tables are the former Dexie declarations, kept as a historical record (Phase 46 removed Dexie);
the Postgres indexes are listed in the target section, because reads run in
memory over the account snapshot (S19).

### nodes

Category/container items displayed as mobile app-style icons on the grid. Nodes can nest other Nodes and Bits.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `string` | PK, UUID | `crypto.randomUUID()` | Unique identifier |
| `title` | `string` | NOT NULL, min 1 char | — | Node name. Nouns preferred (e.g., "Workout", "Finance") |
| `color` | `string` | NOT NULL | — | HSL color string (e.g., `"hsl(210, 80%, 55%)"`) for icon/accent. Propagates to child Bits at low saturation. From Phase 64 a project that quick add or the launcher makes gets one of eight colours, from Phase 65 also one made or coloured in its window, and any other stored value (an older one, the demo's, the one that promotion or an Inbox placement gives) counts as the nearest of them: one pure function, by perceived distance with lightness counted at a quarter (user, 2026-12-24), so that a dark gold is yellow, and a grey has an answer too. The stored value is never rewritten for it (user, 2026-12-24), and the database takes any string, as before |
| `icon` | `string` | NOT NULL, 1–64 chars | — | Lucide icon name (e.g., `"dumbbell"`, `"briefcase"`) |
| `deadline` | `number \| null` | — | `null` | Unix timestamp (ms). Optional target date, at every level: a level 0 Node may have one (user, 2026-12-25; none on Home from Phase 10 until Phase 67) |
| `deadlineAllDay` | `boolean` | — | `false` | `true` = date-only ("on a day"), no specific time |
| `mtime` | `number` | NOT NULL | `Date.now()` | Last modified timestamp (ms). Drives aging system |
| `createdAt` | `number` | NOT NULL | `Date.now()` | Creation timestamp (ms) |
| `version` | `number` | NOT NULL, integer ≥ 1 | `1` | Monotonic direct-record mutation revision. Required so placement Undo can detect later Node mutation without using `mtime` |
| `parentId` | `string \| null` | FK → `nodes.id` | `null` | Parent Node. `null` = Level 0 (root) |
| `level` | `number` | NOT NULL, 0–2 | — | Hierarchy depth. Derived from parent chain on creation and on every parent change (`update_node()` recomputes it for the moved Node and its descendant Nodes; Hook 8). Nodes exist at levels 0, 1, 2 only (Level 3 = Bits only) |
| `x` | `number` | NOT NULL, 0–17 | — | Column index on the production 18-column grid |
| `y` | `number` | NOT NULL, 0–8 | — | Row index on the production 9-row grid |
| `deletedAt` | `number \| null` | — | `null` | Soft-delete timestamp. `null` = active. Non-null = trashed |
| `archivedAt` | `number \| null` | — | `null` | Archive timestamp. `null` = active (on grid). Non-null = archived (hidden from grid, shown in Archive View). Mirrors `deletedAt` semantics |
| `systemRole` | `string \| null` | enum: `"inbox"`, `"archive_view"` | `null` | System Node role. `null` = regular user Node. Immutable after creation; non-null uniqueness per account enforced by a partial unique index (S30) |
| `hiddenFromGrid` | `boolean` | — | `false` | When `true`, the (system) Node is not rendered on the L0 grid but remains in the sidebar. Only applicable to system nodes (`systemRole !== null`). From Phase 62 `ensure_account()` keeps it `true` for every system Node, whose `x` and `y` then mean nothing (user, 2026-11-22) |
| `pastDeadlineDismissed` | `boolean` | — | `false` | Unused. It was meant for the ✗ of the past-deadline "Done?" overlay, which never wrote it and leaves the screen with Phase 67. The column and the function key stay, since a backup file carries them |
| `favoriteOrder` | `number \| null` | integer ≥ 0; unique per account when set; null for a system Node | `null` | Phase 56 (R6): the Node's place in the account's Favorites, from 0; `null` = not a Favorite. A Favorite is a shortcut: the Node stays in its Grid. Written by `set_favorite()` ([Favorites](#favorites)) and by `restore_account()` from a backup file; from Phase 69 Trash and Archive set it to `null` (until then they leave it), and no restore of the item brings it back. `updateNodeSchema` omits it |

> **Note:** Node `description` was removed in Phase 9 amendment. Existing IndexedDB rows may retain orphaned `description` fields that Dexie silently ignores on read. No migration is needed. The Postgres table has no `description` column.

**Indexes:**

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `idx_nodes_parentId` | `parentId` | Grid contents query — all children of a Node |
| `idx_nodes_deletedAt` | `deletedAt` | Filter active vs trashed items |
| `idx_nodes_parent_active` | `[parentId, deletedAt]` | Compound: active children of a specific parent |
| `idx_nodes_level` | `level` | Level-specific queries |
| `idx_nodes_systemRole` | `systemRole` | Find system nodes by role (non-unique index; non-null uniqueness enforced at app level) |
| `idx_nodes_archivedAt` | `archivedAt` | Filter active vs archived |
| `idx_nodes_active_full` | `[parentId, deletedAt, archivedAt]` | Compound: active, non-archived children |

**Completion:** Node completion is **purely computed** at render time. A Node is complete when every live Node and Bit directly in its own Grid (not trashed, not archived) is complete and there is at least one; a direct child Node counts as complete by the same rule, so completion reaches every depth. A Node with no counted items (no live items, or only Nodes that are themselves empty) is empty: neither complete nor incomplete, and left out of its parent's count (user, 2026-12-13, Task 272). A Bit is complete when `status === "complete"`. No completion field is stored. Level 0 Nodes never complete — they represent permanent life/work domains. (User, 2026-11-18 and 11-19, `2026-11-10-default-theme-concept` "Completion rule"; until 2026-12-12 this read "all child Bits complete", sub-Nodes ignored.)

**Inside the Archive** (from Phase 73) the same rule counts the items that a restore of the archived Node would bring back, in place of the live ones ([Key Queries](#key-queries), Archived projects). The ✓ of a cover and of a Node in the reading view means that every counted item is complete and there is at least one, on level 0 too (user, 2026-11-19 and 2026-12-28): it says "all done", as the suggestion to archive does, and never changes what a card of the Grid shows.

**Unique constraint:** No two active items (Nodes or Bits) may occupy the same `(parentId, x, y)` cell. Enforced by the write functions under a lock before insert/move (Hook 8, S30); no index can hold it, because it spans two tables.

**Default System Nodes:** Every account has two system Nodes, created by `ensure_account()` ([Account preparation](#account-preparation), S13; until Phase 45, by `ensureSystemNodes()` at launch; SPEC.md § System Nodes):

| Property | Inbox Node | Archive View Node |
|----------|-----------|-------------------|
| `systemRole` | `"inbox"` | `"archive_view"` |
| `title` | "Inbox" | "Archive" |
| `icon` | `"inbox"` | `"layers"` |
| `color` | `hsl(221, 83%, 53%)` | `hsl(240, 4%, 46%)` |
| `parentId` | `null` | `null` |
| `level` | `0` | `0` |
| `hiddenFromGrid` (from Phase 62) | `true` | `true` |
| `x`, `y` (from Phase 62; before it, the first free L0 cell) | `0`, `0` | `0`, `0` |

`systemRole` is immutable after creation; `title` / `icon` / `color` remain user-customizable. Non-null `systemRole` is unique per account through a partial unique index on `(user_id, system_role)` (S30); the Dexie store enforces it in application code, since Dexie cannot apply a unique constraint where many rows share `null`. If no Node with a required `systemRole` exists, it is recreated (in the target by `ensure_account()`, S13). Scratch Bits (Bits parented to the Inbox Node) default to the `"sparkles"` icon.

---

### bits

Actionable tasks displayed as horizontal rectangles on the grid. Bits contain Chunks (ordered steps).

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `string` | PK, UUID | `crypto.randomUUID()` | Unique identifier |
| `title` | `string` | NOT NULL, min 1 char | — | Task name. Verbs/short sentences preferred (e.g., "Check pull requests") |
| `description` | `string` | — | `""` | Shown in the task window until Phase 68. From then on no screen shows or writes it; what is stored stays (user, 2026-12-25), and a promotion drops it with the Bit, without a question |
| `icon` | `string` | NOT NULL, 1–64 chars | — | Lucide icon name. A task shows no icon: not on the Grid and the Ideas page's map cards from Phase 67, not in its window from Phase 68, elsewhere from the phase that redraws each screen. What is stored stays; a new task still sends `ListTodo`, since the column needs a value |
| `deadline` | `number \| null` | — | `null` | Unix timestamp (ms). Optional due date |
| `deadlineAllDay` | `boolean` | — | `false` | `true` = date-only ("on a day") |
| `priority` | `string \| null` | enum: `"high"`, `"mid"`, `"low"` | `null` | Optional priority level. Colors: high=red, mid=yellow, low=blue |
| `status` | `string` | NOT NULL, enum: `"active"`, `"complete"` | `"active"` | Completion state. Of a Scratch, from Phase 77: `"complete"` is an idea kept as done, set and cleared by its two commands alone ([Hook 15](#15-scratch-archive-eligibility)) |
| `mtime` | `number` | NOT NULL | `Date.now()` | Last modified timestamp (ms). Drives aging system |
| `createdAt` | `number` | NOT NULL | `Date.now()` | Creation timestamp (ms) |
| `version` | `number` | NOT NULL, integer ≥ 1 | `1` | Monotonic direct-record mutation revision. Scratch title CAS and Breakdown collection membership Add/Delete compare this field; each successful Add/Delete increments it. Automatic parent `mtime`-only cascades do not increment it |
| `parentId` | `string` | NOT NULL, FK → `nodes.id` | — | Parent Node. Bits always belong to a Node |
| `x` | `number` | NOT NULL, 0–17 | — | Column index on the production 18-column grid |
| `y` | `number` | NOT NULL, 0–8 | — | Row index on the production 9-row grid |
| `deletedAt` | `number \| null` | — | `null` | Soft-delete timestamp. `null` = active |
| `archivedAt` | `number \| null` | — | `null` | Archive timestamp. `null` = active (on grid). Non-null = archived (hidden from grid, shown in Archive View). Mirrors `deletedAt` semantics |
| `pastDeadlineDismissed` | `boolean` | — | `false` | Unused. It was meant for the ✗ of the past-deadline "Done?" overlay, which never wrote it and leaves the screen with Phase 67. The column and the function key stay, since a backup file carries them |

**Indexes:**

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `idx_bits_parentId` | `parentId` | Grid contents — all Bits in a Node |
| `idx_bits_deletedAt` | `deletedAt` | Filter active vs trashed |
| `idx_bits_parent_active` | `[parentId, deletedAt]` | Compound: active Bits of a specific parent |
| `idx_bits_status` | `status` | Filter by completion state |
| `idx_bits_deadline` | `deadline` | Calendar queries — items with deadlines |
| `idx_bits_parent_status` | `[parentId, status]` | Node completion check — active Bits in a Node by status |
| `idx_bits_archivedAt` | `archivedAt` | Filter active vs archived |
| `idx_bits_active_full` | `[parentId, deletedAt, archivedAt]` | Compound: active, non-archived Bits |

**Grid level:** A Bit's effective grid level = `parentNode.level + 1`. Not stored; derived at query time from the parent Node's `level` field.

**Progress bar:** Computed at render time from `completedChunks / totalChunks`. Hidden when Chunk count is zero. Not stored.

**Scratch Bits (Inbox):** Bits whose `parentId` is the Inbox system Node ("Scratch") use `x = 0, y = 0` as a sentinel and are exempt from grid-cell uniqueness (Hook 8). The Triage layout renders them ordered by `createdAt`, ignoring `(x, y)`. Scratch Bits default to the `"sparkles"` icon. "Scratch" is product/UI language — there is no separate database type.

---

### chunks

Smallest units of work. Individual steps within a Bit, displayed in a vertical timeline inside the Bit detail popup.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `string` | PK, UUID | `crypto.randomUUID()` | Unique identifier |
| `title` | `string` | NOT NULL, min 1 char | — | Short, actionable step description |
| `description` | `string` | — | `""` | Additional context for the step |
| `time` | `number \| null` | — | `null` | Optional scheduled time (Unix ms). Cannot exceed parent Bit's deadline |
| `timeAllDay` | `boolean` | — | `false` | `true` = date-only scheduling |
| `status` | `string` | NOT NULL, enum: `"complete"`, `"incomplete"` | `"incomplete"` | Completion state |
| `order` | `number` | NOT NULL | — | User-defined sequence position in Bit timeline. 0-indexed |
| `parentId` | `string` | NOT NULL, FK → `bits.id` | — | Parent Bit |

**Indexes:**

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `idx_chunks_parentId` | `parentId` | All Chunks belonging to a Bit |
| `idx_chunks_parent_order` | `[parentId, order]` | Ordered Chunks for timeline rendering |
| `idx_chunks_time` | `time` | Calendar queries — Chunks with scheduled times |
| `idx_chunks_status` | `status` | Filter by completion state |

**No `deletedAt`:** Chunks do not have independent soft-delete. Behavior:
- **Individual removal** (from Bit detail): Hard delete — permanently removed from the store.
- **Cascade with parent Bit**: When a Bit is soft-deleted (trashed), its Chunks remain in the store. They become inaccessible because the parent Bit is trashed. On Bit restore, Chunks are automatically available again. No additional fields needed.

**No `mtime` or `createdAt`:** Aging is tracked at the Bit level. Chunk activity (completion, creation, deletion) resets the parent Bit's `mtime`.

---

### scratchBreakdowns

Per-Scratch idea rows created in the Triage Breakdown/Scribble area. A **dedicated store** (not Chunk reuse) because breakdown rows must not participate in Hook 3 (Bit Auto-Completion), require `createdAt` for display ordering, and have an independent `consumedAt` lifecycle.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `string` | PK, UUID | `crypto.randomUUID()` | Unique identifier |
| `scratchBitId` | `string` | NOT NULL, FK → `bits.id` | — | Parent Scratch Bit (a Bit whose `parentId` = Inbox Node) |
| `content` | `string` | NOT NULL, min 1 char | — | Idea row text |
| `order` | `number` | NOT NULL | — | Display sequence within the Scratch |
| `createdAt` | `number` | NOT NULL | `Date.now()` | Creation timestamp (ms). Drives display ordering |
| `consumedAt` | `number \| null` | — | `null` | `null` = unconsumed; timestamp = placed/consumed. Consumed rows leave the active Breakdown list but remain durable |
| `version` | `number` | NOT NULL, integer ≥ 1 | `1` | Monotonic mutation revision for content, order, candidate association (Stage/Unstage), and consumption lifecycle CAS |

**Indexes:**

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `idx_scratchBreakdowns_by_scratch` | `[scratchBitId, order]` | Retrieve rows sorted by order |
| `idx_scratchBreakdowns_scratchBitId` | `scratchBitId` | Bulk delete on Scratch Bit removal |
| `idx_scratchBreakdowns_created` | `[scratchBitId, createdAt]` | Retrieve one Scratch's rows by creation time; `order`, then stable `id`, are in-memory tie-breakers |

**Not a Chunk:** Breakdown rows do not participate in Hook 3 (Bit Auto-Completion) and carry their own `createdAt` / `consumedAt`. See Hook 3 note.

**Lifecycle:** `consumedAt === null` means active unless a durable staged
candidate exists for the row. Candidate existence derives staged state; there
is no persisted `isStaged`. `consumedAt !== null` means placed/consumed and the
row is absent from the active Breakdown list but remains durable for archive
eligibility and page-session Undo. Delete remains hard delete, guarded against
staged or already-consumed rows at the repository boundary.

---

### stagedCandidates

Durable, synchronized Node/Bit placement candidates scoped to one Scratch.
The canonical TypeScript entity and the table are both named
`StagedCandidate` / `stagedCandidates`.

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| `id` | `string` | PK, UUID | Preallocated `crypto.randomUUID()` | Stable candidate and Stage target identifier; reused by reconciliation and by staged-source Undo restoration |
| `scratchBitId` | `string` | NOT NULL, FK → `bits.id` | — | Owning Scratch Bit: an open one, or from Phase 77 one in Trash, never a done one. Must equal the source row's `scratchBitId` |
| `sourceBreakdownId` | `string` | NOT NULL, FK → `scratchBreakdowns.id`, UNIQUE | — | Authoritative source identity. Enforces one candidate per source row globally; source IDs are globally unique, so this is equivalent to one per source within its Scratch |
| `resultType` | `string` | NOT NULL, enum: `"node"`, `"bit"` | — | Intended result type. Changed in place by Change staged type (Phase 58); before that command, a type change is Unstage then a new Stage |
| `lifecycle` | `string` | NOT NULL, enum: `"staged"` | `"staged"` | Durable candidate truth. Pending/reconciling/placing are operation presentation, not persisted lifecycle values |
| `createdAt` | `number` | NOT NULL | Transaction `Date.now()` | Time the candidate entered its current subsection: the successful Stage, or the last Change staged type (Phase 58). Node/Bit subsections sort DESC by this field, then stable `id` |
| `updatedAt` | `number` | NOT NULL | Same as `createdAt` | Last durable candidate mutation timestamp. Undo restoration preserves `createdAt` and advances `updatedAt` |
| `version` | `number` | NOT NULL, integer ≥ 1 | `1` | Monotonic candidate revision used by Unstage, placement, and Undo CAS |

**Indexes:**

| Index Name | Columns | Purpose |
|------------|---------|---------|
| `uq_stagedCandidates_sourceBreakdownId` | `sourceBreakdownId` (unique) | Enforce one candidate per source row and reconcile duplicate Stage |
| `idx_stagedCandidates_scratchBitId` | `scratchBitId` | All candidates owned by a Scratch and bulk lifecycle checks |
| `idx_stagedCandidates_scratch_lifecycle` | `[scratchBitId, lifecycle]` | Archive eligibility and active staged-candidate projection |
| `idx_stagedCandidates_scratch_type_created` | `[scratchBitId, resultType, createdAt]` | Node/Bit subsection query ordered by `createdAt` (DESC), then `id` |

The candidate stores no title/content snapshot, target Grid Node/path, result
title draft, placement target, `isStaged`, pending flag, selection, newly
placed marker, Undo availability, remote-arrival count, collapse exception, or
other page/session presentation. Display text is joined from the authoritative
`ScratchBreakdown.content`. A placement target is supplied as stable IDs and
an expected path to the placement command and is revalidated at commit time;
it is not candidate ownership.

Absence of a candidate represents a source that is not staged. Successful
Unstage and placement hard-delete the candidate in their transaction (until
Phase 77 Trash Scratch does too); no candidate tombstone is introduced. Undo of a staged placement recreates the
same `id`, `scratchBitId`, `sourceBreakdownId`, `resultType`, and `createdAt`,
sets `updatedAt` to the Undo transaction timestamp, and sets `version` to the
prior candidate version plus one.

Candidate reads must resolve the source row; a candidate whose source the
client cannot resolve is never rendered as a valid card. In the Postgres target
the composite foreign key from a candidate to its source refuses deleting a
staged source, so an orphan candidate cannot exist and there is no orphan
cleanup (S18).

---

### candidateOrphanAuditEvents (removed)

Removed from the target by SaaS S18 (2026-10-22). The foreign key from a
candidate to its source makes an orphan impossible, so the confirmed-orphan
command and this append-only audit store are not ported to Postgres. Phase 46
removed the Dexie store and its client path. The former
contract is in Git history (`af5aa13:docs/SCHEMA.md`).

---

## Postgres Target

SaaS conversion target (DECISION S07–S43). Supabase Postgres is the source of
truth for each account's data (S02). The entity fields in
[Object Stores](#object-stores) are kept; this section maps them to tables and
states the database rules. The exact SQL lives in `supabase/migrations/`.

### Schemas and roles

| Schema | Exposed through the API | Holds |
|---|---|---|
| `public` | Yes | Only the functions the client calls ([Database Functions](#database-functions)) |
| `app` | No | The tables below |
| `internal` | No | Internal functions: shared helpers, the demo seed copy, guest cleanup, the account fingerprint; and `internal.r2_deletions` ([Account backup](#account-backup)) |
| `dev` | Locally only | Local only: `dev.seed_fixture()` for browser checks and from Phase 72 `dev.seed_board_items()` for the comparisons, created by `supabase/seed.sql` (never a migration, so never in production) and executable only by `service_role` |

- Default `EXECUTE` is revoked from `public`, `anon` and `authenticated` on
  every function, because Postgres grants it to everyone by default; each
  client function is then granted to `authenticated` alone; the default grant
  Supabase gives `service_role` on `public` functions is revoked too. No client
  role can execute an internal function (S29 (1)).
- Write functions are `security definer` and owned by `griddo_writer`, a
  `NOLOGIN` role without `BYPASSRLS` that does not own the tables, so RLS still
  applies inside them and a function bug cannot reach another account (S14).
  Phase 42 proves this locally and on hosted Supabase; if it does not hold, the
  recorded fallback is explicit per-function ownership checks (S14).
- Write functions and the `griddo_writer` policies read the caller through
  `internal.uid()` and `internal.jwt()`, not `auth.uid()` and `auth.jwt()`:
  `postgres` cannot grant `griddo_writer` usage on the `auth` schema. Both are
  `security invoker` helpers owned by `griddo_writer` that read the request's
  JWT claims as the `auth` functions do; a claim format they do not know gives
  null, so every policy is unmatched and the write is refused (user,
  2026-10-23).
- `delete_my_account()` was to be owned by its own role, holding only the
  right to delete the caller's auth user, as the only exception to S29 (1) and
  S14 (S42 (1)). Hosted Supabase refuses that grant (Task 218, 2026-10-24:
  `postgres` has no grant option on `auth.users`), so the fallback in
  [Account deletion](#account-deletion) applies: `delete_my_account()` is an
  ordinary write function owned by `griddo_writer`, and the auth user is
  deleted by `internal.cleanup_guests()`, owned by `postgres` and run by
  `pg_cron` ([Guest cleanup](#guest-cleanup)).
- **Backup functions** (Phase 52; backup B9): the one exception to "write
  functions run as a role that cannot bypass RLS" and to revoking the default
  `service_role` grant. A small set of `public` functions
  ([Backup functions](#backup-functions)) is executable by `service_role`
  alone, which only the backup Edge Function holds (SPEC Architecture
  Decision 1). They are `security invoker`, so they run as `service_role`,
  which bypasses RLS. Isolation is held by three things instead: the function
  takes the user id only from the verified JWT's `sub` or from the scheduled
  call for one account; every backup function takes an explicit
  `p_user_id` and filters every statement by it; and `service_role`'s rights
  are the fixed list in [RLS and grants](#rls-and-grants), which a catalog
  test checks over `app`, `internal` and `public`. `service_role` is not a
  client role: its key never reaches the browser.
- Read functions (`get_snapshot()` and the reconcile functions) are
  `security invoker`: they run as the caller, under RLS.
- Every function sets `search_path` to an empty value and schema-qualifies
  every name (S29 (2)).
- A guest is a Supabase anonymous user: it has the `authenticated` role and the
  `is_anonymous` JWT claim, which write functions read through
  `internal.jwt()` where a rule differs for guests
  ([Account limits](#account-limits)).

### Tables

| Store | Table | Notes |
|---|---|---|
| `nodes` | `app.nodes` | |
| `bits` | `app.bits` | |
| `chunks` | `app.chunks` | |
| `scratchBreakdowns` | `app.scratch_breakdowns` | |
| `stagedCandidates` | `app.staged_candidates` | |
| — | `app.accounts` | New: one row per account, below |
| — | `app.backup_status` | Phase 52: one row per backed-up account, below |
| — | `app.restore_staging` | Phase 53: one row per restore in flight, below |
| — | `internal.r2_deletions` | Phase 52: backups to delete after an account deletion, below |
| — | `internal.backup_summary_state` | Phase 52: one row of the daily summary's previous state, below |
| `candidateOrphanAuditEvents` | — | Not ported (S18) |
| `settings` | — | Not ported ([Not ported](#not-ported)) |

Column rules (S11):

- Every `app` table has `user_id uuid not null` referencing `auth.users (id)`
  with `on delete cascade` (`internal.r2_deletions` has no foreign key, below).
- Column names are the snake_case form of the field names (`parentId` →
  `parent_id`, `pastDeadlineDismissed` → `past_deadline_dismissed`).
  Conversion to the camelCase TypeScript types happens only in the snapshot
  loader and at the function-result boundary, typed by the generated database
  types (S33).
- Ids stay client-generated UUIDs (`uuid` primary keys), because the command
  contract needs preallocated ids. Ids are unique across accounts.
- Timestamps stay epoch-millisecond integers (`bigint`), set by the server
  clock. Each write function derives one value from its transaction time and
  uses it for every timestamp it writes, so one transaction shares one
  timestamp, as Hook 10 requires. The client never supplies `mtime`,
  `createdAt`, `updatedAt`, `deletedAt`, `archivedAt` or `consumedAt`.
- `version` stays a non-null `integer` under Hook 12.
- Enums are `text` with a CHECK; booleans and nullable fields keep their
  meaning and defaults.

`app.accounts` (new; S30, S42 (5)):

| Column | Type | Description |
|---|---|---|
| `user_id` | `uuid` PK → `auth.users (id)` on delete cascade | The account |
| `created_at` | `bigint` | First `ensure_account()` call |
| `last_visit_at` | `bigint` | Set by every `ensure_account()` call and by every `cleanup_expired_trash()` call, which an open tab makes hourly. Guest cleanup deletes a guest 7 days after it |
| `seeded_at` | `bigint \| null` | Set when the demo seed was copied; the copy runs at most once per account |
| `deletion_requested_at` | `bigint \| null` | Used only by the account-deletion fallback: set by `delete_my_account()`; the daily cleanup deletes the account once the grace period has passed; `cancel_account_deletion()` clears it (Phase 54, [Account deletion](#account-deletion)) |

The snapshot does not return `accounts`.

`internal.demo_marks` (from Phase 80; `user_id` `uuid` PK → `auth.users (id)` on delete cascade, `marks` `jsonb`): what each demo item of a
guest held when it was copied ([Demo items at the first sign-up](#demo-items-at-the-first-sign-up-from-phase-80)). No client role reads or
writes it; it is in no snapshot, no backup and no fingerprint.

`app.backup_status` (Phase 52; backup B8). Written only by `service_role`
through the [backup functions](#backup-functions); the first run for an
account creates its row, so a guest has none. It holds no domain data, so the
account fingerprint leaves it out ([Account backup](#account-backup)).

| Column | Type | Description |
|---|---|---|
| `user_id` | `uuid` PK → `auth.users (id)` on delete cascade | The account |
| `run_started_at` | `bigint \| null` | Start of the run in progress (scheduled or `Back Up Now`); cleared when the run records its result |
| `last_checked_at` | `bigint \| null` | Last successful check: a file written, or the account found unchanged |
| `last_file_at` | `bigint \| null` | Creation time of the latest file |
| `last_finished_at` | `bigint \| null` | When the last run recorded any result (`written`, `unchanged` or `failed`); the `missing` count reads it (flow review R2-G1) |
| `last_result` | `text \| null` | `written`, `unchanged` or `failed` |
| `failure_reason` | `text \| null` | Reason code of the last failure (`too_large`, `interrupted`, `export_failed`, `upload_failed`, …); null after a success |
| `failing_since` | `bigint \| null` | First failure of the current failing streak; null after a success |
| `last_fingerprint` | `text \| null` | Fingerprint of the latest file |
| `last_file_bytes` | `bigint \| null` | Size of the latest file |
| `stored_bytes` | `bigint` default 0 | Sum of the account's stored files, date slots and pre-restore files alike, after the last write and pruning; the daily summary adds these for the 8 GB check |
| `last_backup_now_at` | `bigint \| null` | Last accepted `Back Up Now`, for its rate limit |
| `manual_run_id` | `uuid \| null` | The id the client generated for its last accepted `Back Up Now` (flow review G1) |
| `manual_result` | `text \| null` | That run's result (`written`, `unchanged` or `failed`), written by `backup_finish()`; `interrupted` when a later call recorded the stale start of that manual run, or `abandoned` when the run ended before writing anything (Task 256) |
| `manual_finished_at` | `bigint \| null` | When that run recorded its result |
| `restore_started_at` | `bigint \| null` | Phase 53: start of the last accepted restore, for its rate limit and the restoring screen's way-out |
| `restore_id` | `uuid \| null` | Phase 53: that restore's id (generated by the client), the key of its `restore_staging` row |

Task 256 added `failure_changed_at` (`bigint \| null`): when the current failing
state or reason began. A failure counts as new in the daily summary only when
this falls in the summary's window, so the same failure on the next day is not
counted again.

`internal.backup_summary_state` (Phase 52): one row with `last_summary_at`
(`bigint`), `over_limit` (`boolean`) and `backups_since` (`bigint`, the
migration's time, never updated: `service_role` holds a column `update` on the
first two only), so the summary alerts only on a
change: a failure, a missing account or the 8 GB total that is new since the
previous summary. RLS enabled with no policy; the migration that creates it
inserts its single row, since `service_role` has no `insert` on it.

`app.restore_staging` (Phase 53; backup B5). One row per restore, created by
`restore_begin()` before any other step, filled by `restore_stage()`, and read
and finished by `restore_account()` under RLS:

| Column | Type | Description |
|---|---|---|
| `user_id` | `uuid` → `auth.users (id)` on delete cascade | The account |
| `id` | `uuid` PK | The restore id, generated by the client |
| `payload` | `jsonb \| null` | The backup's rows, set by `restore_stage()`; cleared when the restore ends |
| `created_at` | `bigint` | Insert time |
| `result` | `text \| null` | `applied`, `account_changed`, `unsupported_format` (written by `restore_account()` in its own transaction) or `not_applied` (written by `restore_abort()` when the function stops before it, by `restore_account()` when it is called too late, or by `backup_read_status()` when it closes an id it judged `not_started`); never overwritten once set (Task 260) |
| `reason` | `text \| null` | With `not_applied`: the reason code `restore_abort()` was given, `too_late` from `restore_account()`, or `not_started` for a row `backup_read_status()` closed (Task 260) |
| `finished_at` | `bigint \| null` | When `restore_account()`, `restore_abort()` or `backup_read_status()` (a closed id) wrote the result |

An hourly `pg_cron` job owned by `postgres` deletes rows older than one hour
(flow review W14).

`internal.r2_deletions` (Phase 52): `user_id uuid` (primary key, so one row per
account), `requested_at bigint`, `attempts integer`, with no foreign key, since the auth user is already gone.
RLS is enabled with no policy, so every client role is refused; the catalog
test covers it.

### Constraints

Value rules become CHECK constraints with the bounds of the
[Zod schemas](#zod-validation-schemas) (S12):

| Table | CHECK constraints |
|---|---|
| `nodes` | `title` 1–100 characters; `color` matches the Zod `hsl(...)` pattern; `icon` 1–64; `level` 0–2; `x` 0–17 and `y` 0–8 (`GRID_COLS − 1`, `GRID_ROWS − 1`); `system_role` in `inbox`, `archive_view` or null; `version` ≥ 1; timestamps > 0; `favorite_order` ≥ 0 or null, and null whenever `system_role` is not null (Phase 56) |
| `bits` | `title` 1–200; `description` ≤ 1000; `icon` 1–64; `priority` in `high`, `mid`, `low` or null; `status` in `active`, `complete`; `x`, `y` as for nodes; `version` ≥ 1; timestamps > 0 |
| `chunks` | `title` 1–200; `description` ≤ 500; `status` in `complete`, `incomplete`; `order` ≥ 0 |
| `scratch_breakdowns` | `content` 1–1000; `order` ≥ 0; `version` ≥ 1; timestamps > 0 |
| `staged_candidates` | `result_type` in `node`, `bit`; `lifecycle` = `staged`; `version` ≥ 1; timestamps > 0 |

The grid bounds come from `GRID_COLS` and `GRID_ROWS`; one boundary-case table
checks the Zod schemas and these constraints against the same values (S33).
Parity: the bounds above were checked against `src/lib/db/schema.ts` and
`src/lib/constants.ts` (`GRID_COLS = 18`, `GRID_ROWS = 9`) at `af5aa13` on
2026-10-22; only the `icon` maximum is new.

Relations (S29 (3), (4)):

- Each table has `unique (user_id, id)` beside its primary key, and every
  reference inside an account is a composite foreign key:
  `nodes (user_id, parent_id)` → `nodes (user_id, id)`;
  `bits (user_id, parent_id)` → `nodes`; `chunks (user_id, parent_id)` →
  `bits`; `scratch_breakdowns (user_id, scratch_bit_id)` → `bits`;
  `staged_candidates (user_id, scratch_bit_id)` → `bits`; and
  `staged_candidates (user_id, scratch_bit_id, source_breakdown_id)` →
  `scratch_breakdowns (user_id, scratch_bit_id, id)`, which also holds Hook 13
  rule 1. Foreign-key checks bypass RLS and ids appear in URLs, so the composite
  key is what stops a function that skipped a parent check from attaching a row
  to another account's Node.
- Foreign keys between user tables use `NO ACTION`, never `RESTRICT`, so the
  `user_id` cascade of account deletion and guest cleanup removes a whole
  account in one statement. Planned deletes (Hook 6, Scratch permanent deletion)
  delete children explicitly, in the same transaction, and delete staged
  candidates before their source rows, since a candidate's foreign key refuses
  the other order.
- `unique (source_breakdown_id)` on `staged_candidates`: one candidate per
  source row. Deleting a staged source row is refused by its foreign key, so a
  candidate can never lose its source (S18).
- A partial unique index on `nodes (user_id, system_role) where system_role is
  not null`: one Inbox and one Archive per account (S30).
- `unique (user_id, favorite_order) deferrable initially immediate` on
  `nodes` (nulls are distinct, so non-Favorites never collide): no two
  Favorites share a place; `set_favorite()` defers it while it renumbers
  (Phase 56).
- Grid cell uniqueness spans `nodes` and `bits`, so no index can hold it; the
  write functions check it under a lock (Hook 8, S30).

### Indexes

Reads run in memory over the snapshot (S19), so the database indexes serve
the write functions and RLS: the `unique (user_id, id)` indexes, which also
serve every `user_id` filter (S29 (5)); `nodes (user_id, parent_id)`,
`bits (user_id, parent_id)` and `chunks (user_id, parent_id)` for occupancy,
cascades and the foreign keys; `scratch_breakdowns (user_id, scratch_bit_id)`
and `staged_candidates (user_id, scratch_bit_id)`; and
`nodes (user_id, deleted_at)` and `bits (user_id, deleted_at)` for Trash
cleanup.

### RLS and grants

- RLS is enabled on every table, with policies for `authenticated` that test
  `user_id = (select auth.uid())` and for `griddo_writer` that test
  `user_id = (select internal.uid())`, in `using` and `with check`; the
  sub-select makes Postgres evaluate it once per statement instead of once per
  row (S14, S29 (5)).
  The backup tables have only the policies their readers need:
  `backup_status` a `select` policy for `authenticated`; `restore_staging`
  `select` and `update` policies for `griddo_writer`; `internal.r2_deletions`
  none. `service_role` bypasses RLS, so its rights are the fixed list below.
- `authenticated` has `usage` on `app` and `select` on its tables, for the
  `security invoker` read functions; it has no `insert`, `update` or `delete`
  (S08). `anon` has no grant.
- `griddo_writer` has `select`, `insert`, `update` and `delete` on the tables,
  except `delete` on `accounts`: an account row goes only with its auth user.
  It has no right on `backup_status`, and only `select` and `update` on
  `restore_staging` (Phase 53). On `internal.demo_marks` (from Phase 80) it has `select`, `insert` and
  `delete`, with the policies above; `authenticated` and `service_role` have none.
- `authenticated` reads its own `backup_status` row through the RLS policy
  above, for `get_snapshot()`.
- **`service_role`** (Phase 52; backup B9) has exactly these rights in `app`,
  `internal` and `public`, and no other:
  - `usage` on `app` and `internal`;
  - `select` on `nodes`, `bits`, `chunks`, `scratch_breakdowns`,
    `staged_candidates` (the export), `accounts` (the existence and
    deletion-request check right before an upload) and `backup_status`;
  - `insert` and `update` on `backup_status`;
  - `select`, `insert` and `update` on `restore_staging` (Phase 53);
  - `select`, `update` and `delete` on `internal.r2_deletions`;
  - `select` on `internal.backup_summary_state` and `update` on its
    `last_summary_at` and `over_limit` columns;
  - `execute` on the [backup functions](#backup-functions) and on
    `internal.account_fingerprint`.

  A catalog test lists every privilege `service_role` holds on tables,
  sequences and functions in those three schemas and compares it with this
  list. It leaves out `dev` (local fixture code, also `service_role` only) and
  Supabase's own schemas, whose default grants are not this project's.
- Because `app` is not exposed, no table is reachable through the API, even
  for `select`.

### Account limits

Create paths enforce per-account row limits, stricter for guests (S37; user,
2026-10-22). Counts include trashed and archived rows; system Nodes count as
Nodes. A create that would pass a limit returns `rejected` with
`rejection.code = "account_limit"` and the table. Staged candidates have no
limit of their own (at most one per Breakdown row). The numbers live in one
internal function. Phase 42 measured the initial load on production (Task
218): the one-tenth account passed, the limit-sized one passed two of three
runs (MI-8). Task 240 measured again on production before launch (three runs,
2026-11-01): the 100% account took 5.4 to 10.4 s against the 3 s target, the
50% account stayed within 2.1 s in every run, so the real-account limits are
half of the earlier numbers, the largest measured size that passes every run
(user, 2026-11-01). An account already above a new limit keeps its rows; a
create that would add to a full table is rejected.

| Table | Real account | Guest |
|---|---|---|
| `nodes` | 500 | 100; from Phase 66 110 |
| `bits` | 2,500 | 300; from Phase 66 320 |
| `chunks` | 5,000 | 1,000 |
| `scratch_breakdowns` | 2,500 | 300 |

The demo seed fits the guest limits. Phase 66 raises two of them, since its archived
project takes 5 Nodes and 13 Bits of a guest's room: 18 more Nodes and 42 more Bits can
then be made (user, 2026-12-26).

### Not ported

- `settings`, which held only breadcrumb-zone migration markers. Feedback F26
  (Phase 50, Task 249) removed the zone, `runBreadcrumbZoneMigration` from the
  `DataStore` interface and the Supabase store, and every `settings` use; no
  write reserves the top-left block any more ([Internal
  functions](#internal-functions), feedback F34). The Dexie `settings` store
  went with Dexie in Phase 46.
- `candidateOrphanAuditEvents` and the confirmed-orphan command (S18).
- Local IndexedDB data: discarded, with no export, import or migration (S04).
- Device preferences (color theme, Inbox sorts and, from Phase 50, the last
  selected Scratch, feedback F27) stay in browser storage per device (S11).

### Migrations

Migrations live in `supabase/migrations/` in Git. The production schema
changes only through them, never in the dashboard (S34). When they are applied
to production is set in `CLAUDE.md` §Workflow (S21, S34, S36).

---

## Zod Validation Schemas

```typescript
import { z } from "zod";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";

// --- Shared ---

const idSchema = z.string().uuid();
const timestampSchema = z.number().int().positive();
const versionSchema = z.number().int().min(1);
const gridXSchema = z.number().int().min(0).max(GRID_COLS - 1);
const gridYSchema = z.number().int().min(0).max(GRID_ROWS - 1);

export const repositoryOperationIdSchema = idSchema;
export type RepositoryOperationId = z.infer<typeof repositoryOperationIdSchema>;

// --- Node ---

export const nodeSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(100),
  color: z.string().regex(/^hsl\(\d{1,3},\s*\d{1,3}%,\s*\d{1,3}%\)$/),
  icon: z.string().min(1).max(64),
  deadline: timestampSchema.nullable().default(null),
  deadlineAllDay: z.boolean().default(false),
  mtime: timestampSchema,
  createdAt: timestampSchema,
  version: versionSchema,
  parentId: idSchema.nullable().default(null),
  level: z.number().int().min(0).max(2),
  x: gridXSchema,
  y: gridYSchema,
  deletedAt: timestampSchema.nullable().default(null),
  archivedAt: timestampSchema.nullable().default(null),
  systemRole: z.enum(["inbox", "archive_view"]).nullable().default(null),
  hiddenFromGrid: z.boolean().default(false),
  pastDeadlineDismissed: z.boolean().default(false),
  favoriteOrder: z.number().int().nonnegative().nullable().default(null), // Phase 56
});

// User-facing create: system-managed lifecycle/role fields are not settable here.
// System Nodes (systemRole) are seeded via an internal path using the full nodeSchema.
export const createNodeSchema = nodeSchema.omit({
  id: true,
  mtime: true,
  createdAt: true,
  version: true,
  deletedAt: true,
  archivedAt: true,
  systemRole: true,
  hiddenFromGrid: true,
  pastDeadlineDismissed: true,
  favoriteOrder: true, // set_favorite() gives it; Trash and Archive clear it (Phase 69)
});

export type Node = z.infer<typeof nodeSchema>;
export type CreateNode = z.infer<typeof createNodeSchema>;

// --- Bit ---

export const bitSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(1000).default(""),
  icon: z.string().min(1).max(64),
  deadline: timestampSchema.nullable().default(null),
  deadlineAllDay: z.boolean().default(false),
  priority: z.enum(["high", "mid", "low"]).nullable().default(null),
  status: z.enum(["active", "complete"]).default("active"),
  mtime: timestampSchema,
  createdAt: timestampSchema,
  version: versionSchema,
  parentId: idSchema,
  x: gridXSchema,
  y: gridYSchema,
  deletedAt: timestampSchema.nullable().default(null),
  archivedAt: timestampSchema.nullable().default(null),
  pastDeadlineDismissed: z.boolean().default(false),
});

export const createBitSchema = bitSchema.omit({
  id: true,
  mtime: true,
  createdAt: true,
  version: true,
  status: true,
  deletedAt: true,
  archivedAt: true,
  pastDeadlineDismissed: true,
});

export type Bit = z.infer<typeof bitSchema>;
export type CreateBit = z.infer<typeof createBitSchema>;

// --- Chunk ---

export const chunkSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(200),
  description: z.string().max(500).default(""),
  time: timestampSchema.nullable().default(null),
  timeAllDay: z.boolean().default(false),
  status: z.enum(["complete", "incomplete"]).default("incomplete"),
  order: z.number().int().min(0),
  parentId: idSchema,
});

export const createChunkSchema = chunkSchema.omit({
  id: true,
  status: true,
});

export type Chunk = z.infer<typeof chunkSchema>;
export type CreateChunk = z.infer<typeof createChunkSchema>;

// --- ScratchBreakdown ---

export const scratchBreakdownSchema = z.object({
  id: idSchema,
  scratchBitId: idSchema,
  content: z.string().min(1).max(1000),
  order: z.number().int().min(0),
  createdAt: timestampSchema,
  consumedAt: timestampSchema.nullable().default(null),
  version: versionSchema,
});

export type ScratchBreakdown = z.infer<typeof scratchBreakdownSchema>;

// --- StagedCandidate ---

export const stagedCandidateSchema = z.object({
  id: idSchema,
  scratchBitId: idSchema,
  sourceBreakdownId: idSchema,
  resultType: z.enum(["node", "bit"]),
  lifecycle: z.literal("staged").default("staged"),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
  version: versionSchema,
});

export const createStagedCandidateSchema = stagedCandidateSchema.omit({
  id: true,
  lifecycle: true,
  createdAt: true,
  updatedAt: true,
  version: true,
});

export type StagedCandidate = z.infer<typeof stagedCandidateSchema>;
export type CreateStagedCandidate = z.infer<typeof createStagedCandidateSchema>;

// Non-domain, current-tab forced-reload identity. Parsed on session read.
export const pendingOperationRecoverySchema = z.object({
  operationId: repositoryOperationIdSchema,
  kind: z.literal("archive_scratch"),
  scratchBitId: idSchema,
  expectedVersion: versionSchema,
  startedAt: timestampSchema,
});

export type PendingOperationRecovery = z.infer<
  typeof pendingOperationRecoverySchema
>;
```

Each command request in the operation matrix composes
`repositoryOperationIdSchema`, the applicable entity ID schemas, and
`versionSchema`; result entities are parsed with their full schemas before
return. The recovery descriptor is validated on every `sessionStorage` read;
invalid descriptors are discarded and never used to issue a mutation.
`version` has no general-schema default: repository create paths (in the
target, the write functions) and the v4 migration explicitly write `1`, and every later direct mutation writes the
next value. Public create/update payloads omit `version`; callers cannot reset
or supply it through the current `Partial<Node>` / `Partial<Bit>` boundary.
Implementation must replace those broad patch types with repository-owned
update inputs that exclude IDs, creation metadata, and `version`.

**Validation layers (S12, S33).** Zod at the client write boundary gives
immediate feedback. The database is the final gate: CHECK, unique and
foreign-key constraints, and the checks inside the write functions, because
client code can be changed in the browser. `icon` gets a maximum length (64) on
both sides so a scripted guest cannot store an unbounded string; `color` is
already bounded by its pattern. The generated database types type the
snake_case/camelCase converter, so a column change breaks the TypeScript build,
and one boundary-case table runs against both these schemas and the database
constraints. Reads stay trusted.

---

## Repository Operation Contract

Inbox/Triage mutations use one shared command/result contract through the
DataStore/repository boundary. Components and reactive hooks project these
results; they do not sequence store writes themselves.

In the Postgres target each command is one database function and one
transaction, and its result is the `status` of that function's
[result envelope](#result-envelope). "Repository transaction" below means that
function's transaction.

### Identity, compare-and-set, and results

- `RepositoryOperationId` is a UUID created once when a logical mutation is
  confirmed. Every retry and reconciliation of that attempt reuses it. A new
  user-confirmed attempt after a terminal rejection/failure receives a new
  operation ID.
- IDs for records that may be created (`breakdownId`, `candidateId`, and
  placement `resultId`) are preallocated before the command. Retrying never
  allocates a replacement ID. Primary/unique constraints and these stable IDs
  are the create-operation idempotency keys. After a terminal Delete/Unstage/
  Undo, a new user-confirmed create attempt allocates a new record ID; deleted
  IDs are never reused for a different logical record. The only intentional
  same-ID recreation is staged-candidate Undo, and its higher version makes it
  distinguishable from the original Stage postcondition.
- A command carries every stable target ID plus the `expectedVersion` of each
  mutable source/candidate/result it is allowed to change. Placement also
  carries the expected ancestor ID chain and intended target parent ID; it
  never relies on a title or path-label snapshot as identity.
- `version` starts at `1`. Inside the same read-write transaction, the
  repository reads the current record, verifies exact expected-version and
  lifecycle equality, performs all writes, and increments each changed
  surviving record exactly once. Rejected/no-op commands do not increment.
  Candidate recreation during Undo uses its prior version plus one.
- Every create/hard-delete inverse pair advances a surviving monotonic owner
  so an older ambiguous operation cannot mistake a later inverse transition
  for `not_applied`: Breakdown Add/Delete increments the owning Scratch Bit
  version; Stage/Unstage/placement/Undo increments the source Breakdown row
  version; Trash Scratch and Trash restore each increment the Scratch version. Reconciliation accepts `not_applied` only when the complete original
  precondition, including those versions, still holds. A later inverse action
  therefore produces `conflict`, never resurrection (ABA protection).
- Node/Bit `version` advances for direct mutations of that record's editable,
  position, status, or lifecycle fields. An automatic `mtime` cascade caused
  only by adding/removing a child does not advance the parent's `version`;
  Undo checks surviving descendants separately so a parent can become
  reversible again after reversible children are undone. The explicit
  exception is a Scratch Bit acting as the aggregate owner for Breakdown
  Add/Delete, where collection membership advances the Scratch version.
- `mtime` may change in the same transaction under Hook 1 but is never read as
  the CAS token or as proof that an operation ran.

The authoritative repository result is one of:

| Status | Meaning |
|--------|---------|
| `applied` | This transaction committed and returns its authoritative entities/versions and postcondition |
| `already_applied` | A reconciliation query proves the requested postcondition already holds for the stable IDs; no new write ran |
| `not_applied` | The exact expected precondition still holds and none of the command's writes occurred; an allowed manual Retry may reuse the same operation ID |
| `rejected` | Commit-time lifecycle, uniqueness, target, capacity, title-limit, or blocker validation failed before any write; latest authoritative state is returned |
| `conflict` | Current state is neither the expected precondition nor the complete postcondition; no automatic retry, overwrite, cascade, or compensation is permitted |

Transport timeout (no answer within 15 seconds, S26), offline, or an
unqueryable repository produces
`outcome: "unknown"`, which is not an authoritative mutation result. The
caller retains the same operation identity and pending/reconciling
presentation and invokes the command's reconciliation query. It must not infer
success from matching content/title or resend blindly.

### Atomic command matrix

Every row below is one all-or-nothing repository transaction over the named
stores. Validation failure writes nothing.

| Command | Stable request and transaction-time validation | Atomic writes and authoritative postcondition | Reconcile / retry query |
|---------|------------------------------------------------|-----------------------------------------------|-------------------------|
| Add Breakdown | `operationId`, preallocated `breakdownId`, `scratchBitId`/`scratchExpectedVersion`, snapshotted non-empty `content`. Require an active Inbox-parented Scratch at the exact version, require `breakdownId` absent, and compute next `order` from authoritative rows inside the transaction. | Insert one row with the stable ID, transaction `createdAt`, `consumedAt: null`, and `version: 1`; increment the Scratch version once. Postcondition: that exact row exists and the Scratch is at `scratchExpectedVersion + 1`. Duplicate Enter/Add/blur never creates another ID. | Exact row at v1 plus next Scratch version = applied. Row absent plus the exact original Scratch version/lifecycle = not applied. Any other row or Scratch revision/lifecycle = conflict; a later Delete cannot be mistaken for an uncommitted Add. Retry reuses IDs/content. |
| Save Scratch title | `operationId`, `scratchBitId`, `expectedVersion`, base title/lifecycle, and intended non-empty title. Require active Scratch and exact version. | Update title and `mtime`; increment `version` once. Postcondition: intended title at `expectedVersion + 1`. | Intended title plus next version = applied; base title/version = not applied; any other value/version/lifecycle = inline conflict or invalidation. |
| Save Breakdown content/order | `operationId`, row ID, `expectedVersion`, intended fields. Require matching active (`consumedAt: null`) row and no candidate for its source ID. | Update allowed fields and increment row `version` once. Postcondition: intended values at the next version. | Intended values/next version = applied; base values/version and no candidate = not applied; otherwise conflict/lifecycle invalidation. |
| Delete Breakdown | `operationId`, row ID/`expectedVersion`, and owner Scratch ID/`scratchExpectedVersion`. Require the exact active/unconsumed row, active Scratch, and no candidate; never auto-unstage or cascade a candidate. | Hard-delete only that row and increment the owning Scratch version once. Postcondition: row absent, candidate absent, and Scratch at `scratchExpectedVersion + 1`. | Exact absence plus next Scratch version = applied. Exact active row/source versions plus candidate absence = not applied. Any later row/candidate/Scratch revision or lifecycle = rejected/conflict. The in-place deleting projection remains until terminal. |
| Stage | `operationId`, preallocated `candidateId`, `scratchBitId`, source row ID/`expectedVersion`, `resultType`. Require active Scratch, matching active source row, exact row version, candidate ID absent, and unique `sourceBreakdownId` absent. | Insert the exact `stagedCandidates` row at version 1 and increment the still-unconsumed source row version once. Postcondition: candidate ID/source/type/lifecycle/version 1 exists and source is unconsumed at `expectedVersion + 1`. | Exact candidate v1 plus source next version = applied. No candidate plus source at the exact original version/lifecycle = not applied. Candidate recreation at a later version, candidate absence after Unstage, or any other source/candidate revision = conflict/rejected; Retry cannot restage after a later Unstage. |
| Unstage | `operationId`, candidate ID/`candidateExpectedVersion`, and source row ID/`sourceExpectedVersion`. Require the exact staged candidate and matching unconsumed source, from Phase 77 under an active Scratch (one that is done, in Trash or archived is `rejected` with no write). | Delete only the candidate and increment the source row version once; content, `createdAt`, `order`, and `consumedAt` do not change. Postcondition: candidate absent and source unconsumed at `sourceExpectedVersion + 1`. | Candidate absent plus source next version = applied. Exact candidate/source base versions = not applied, from Phase 77 only while the Scratch is active. A later Stage, placement, edit, deletion, or other revision = conflict, and so is a Scratch that is not active. |
| Change staged type (Phase 58) | `operationId`, candidate ID/`candidateExpectedVersion`, source row ID/`sourceExpectedVersion`, and the intended `resultType`, which must differ from the candidate's. As for Unstage, the Scratch is the source's: require it active and Inbox-parented, the exact staged candidate of that source at its version, and the matching unconsumed source at its version. | Update only the candidate: `resultType` to the intended type, `createdAt` and `updatedAt` to the transaction timestamp (so it sorts first in its new subsection), `version` + 1; increment the source row version once (content, `order`, `createdAt` and `consumedAt` unchanged). Postcondition: the same candidate ID at `candidateExpectedVersion + 1` with the intended type, and the source unconsumed at `sourceExpectedVersion + 1`. | Candidate at the next version with the intended type plus source at the next version = applied (the write function answers `already_applied` when it finds this, as Unstage does). Exact base versions with the original type = not applied, from Phase 77 only while the Scratch is active, otherwise conflict. Any other candidate or source revision, or their absence (a later Unstage, placement, edit or deletion) = conflict. No reconcile function: after an unknown outcome the client refetches the snapshot and classifies these rows by this rule. |
| Place staged candidate | `operationId`, preallocated result Node/Bit ID, candidate ID/version, source row ID/version, validated result title/type, target parent ID and expected ancestor chain. Revalidate Scratch/source/candidate identity, title limit, reachable active target/type/path, and an exact free cell immediately before write. | Create the result at the stable ID/cell, set source `consumedAt` to the shared transaction timestamp and increment source version, and delete the candidate. Postcondition requires all three: exact result exists, source is consumed at next version, candidate is absent. | All postconditions = applied; result absent + unchanged source/candidate = not applied; any partial/mismatched state = conflict and never compensation. |
| Place direct row | Same as staged placement but no candidate: require source active/unconsumed, exact version, and candidate absence. Direct title limits are enforced before and again inside the command (`1–100`: Node/Bit, `101–200`: Bit only, `201–1000`: neither). | Create result and consume/increment source together. Postcondition requires exact result plus consumed source at next version. | Both = applied; neither with unchanged source = not applied; one-sided/mismatched state = conflict. No silent truncation or alternate target. |
| Undo placement | `operationId`, original stable result/source/candidate IDs, placement post-state versions/timestamps, result creation snapshot, and staged/direct provenance held by the mounted page. Revalidate result lifecycle/direct-record version and creation fields, source consumed state/version, an active owning Scratch (`deletedAt == null` and `archivedAt == null`), candidate uniqueness, and zero surviving descendants/unknown result mutation. An inactive owning Scratch is `rejected` with no write, so Undo never restores a row or recreates a candidate under a trashed or archived Scratch. | Delete the result and restore source to `consumedAt: null` with one version increment. For staged provenance, recreate the original candidate identity/type/`createdAt` at prior candidate version + 1 and `updatedAt = now`; for direct provenance create no candidate. | Complete source restoration plus result absence (and correct staged candidate presence/absence) = applied; an inactive owning Scratch = rejected in both the command and its reconciliation; exact placement post-state with an active owning Scratch = not applied; any mutation/dependency/partial state = conflict. No cascade or best-effort source restore. |
| Archive Scratch | `operationId`, Scratch ID/`expectedVersion`, and a caller assertion that the page-local Add draft and Scratch-title editor blockers are clear. Immediately before repository dispatch, the operation coordinator rechecks those transient blockers. Inside the transaction require an active Scratch, at least one consumed row, zero unconsumed rows, and zero staged candidates. | Set only the Scratch `archivedAt` to the transaction timestamp, update `mtime` under existing rules, and increment its version once. Rows/candidates are neither deleted nor rewritten. Postcondition: the exact Scratch is archived at the next version and Archive View restore remains available. | Archived Scratch at next version = applied; active Scratch at expected version with durable eligibility still true = not applied; changed lifecycle/version/eligibility = rejected/conflict. Pool removal/next selection waits for this terminal result. |
| Trash Scratch | `operationId`, Scratch ID/`expectedVersion`, and the exact staged-candidate set the confirmation showed: each candidate ID/version with its source row ID/version (possibly empty). Immediately before dispatch the operation coordinator checks that no Inbox operation is pending and locks Scratch-switching actions; page-local drafts/editors for this Scratch were disclosed by the confirmation and are discarded only after success. Inside the transaction require an active Inbox-parented Scratch at the exact version and require the current `stagedCandidates` set for that Scratch to equal the submitted set, with every candidate and source row at its submitted version. | Set the Scratch `deletedAt` to the transaction timestamp and increment its version once; touch the Inbox Node `mtime` under Hook 1. For each submitted candidate, hard-delete it and increment its unconsumed source row version once (the Unstage effect; content, `order`, `createdAt` and `consumedAt` unchanged). No other row is deleted or rewritten. Postcondition: Scratch trashed at `expectedVersion + 1`, every submitted candidate absent, and each of their sources unconsumed at submitted version + 1. **From Phase 77** the candidates and their sources are not touched, the Scratch keeps its `mtime`, a null set is not compared, and the postcondition is the trashed Scratch at the next version alone ([Hook 4](#4-cascade-soft-delete-trash)). | Complete postcondition = applied/already applied. Active Scratch at the exact version with the exact submitted candidate set and source versions = not applied. Any other Scratch version/lifecycle, an added/removed/changed candidate, or a changed source = conflict; the user re-confirms against the latest state as a new operation. **From Phase 77** a call without a set is judged by the Scratch alone, and a submitted one is still compared as long as the Scratch is active. Reload needs no recovery descriptor: the Pool converges from durable Scratch state. |
| Keep as done (Phase 77) | Scratch ID/`expectedVersion`. Require an Inbox-parented Scratch, neither in Trash nor archived, with `status: "active"` at the exact version, and the rule of [Hook 15](#15-scratch-archive-eligibility): at least one consumed row, no unconsumed one, no candidate. | Set `status` to `"complete"` and `mtime` to the transaction timestamp; increment the version once; `mtime` of the Inbox Node (Hook 1). No row is written. Postcondition: the Scratch is `"complete"` at the next version. | Complete at the next version = applied. Active at the exact version = not applied. Anything else = conflict. No reconcile function: the client judges from the account read again. |
| Reopen (Phase 77) | Scratch ID/`expectedVersion`. Require an Inbox-parented Scratch, neither in Trash nor archived, with `status: "complete"` at the exact version. | Set `status` to `"active"`, otherwise as above. Postcondition: the Scratch is `"active"` at the next version. | As above, the other way round. |

Target reachability, type, path, and capacity checks for placement run in the
same transaction as result/source/candidate writes. The page-local Archive
blockers cannot be read by the repository (IndexedDB or the database), so they are synchronously rechecked and
locked by the operation coordinator immediately before transaction dispatch;
the durable eligibility predicates are then independently revalidated inside
the transaction. Neither layer treats a stale UI snapshot as authority.

### Operation reconciliation without a journal

No general operation-log, journal, outbox, or offline mutation queue is
selected. Operation status is derived from stable target IDs, the surviving
Scratch/row revisions that prevent inverse ABA, complete authoritative
postconditions, and the transaction result above. In the Postgres target each
command's reconcile method is a read-only database function that classifies the
same precondition, postcondition or conflict in one statement, and the write
functions keep the same conditional writes and monotonic evidence through one
transaction plus primary, unique and foreign-key constraints (S08). There is no
operation table.

Until Phase 73, whose Ideas page has no Archive any more and removes a descriptor left by an older tab unread: for a
forced reload that must resume an unresolved Archive, the current tab
stores one minimal `PendingOperationRecovery` descriptor in browser
`sessionStorage` **before** dispatch:

```typescript
type PendingOperationRecovery = {
  operationId: string;
  kind: "archive_scratch";
  scratchBitId: string;
  expectedVersion: number;
  startedAt: number;
};
```

This descriptor is reload-scoped identity, not domain truth: it contains no
draft text, mutation payload, pending presentation, result cache, or queued
work; it is not synchronized and is cleared after a terminal reconcile. It is
validated and written successfully before Archive dispatch; unavailable,
quota-failed, or rejected `sessionStorage` fails closed and does not start the
Archive mutation. On reload it is read before the initial Inbox projection.
The recovery call retains the same operation ID for correlation but, because
no operation-ID record exists, classifies the result from the target
Scratch's exact `version`/`archivedAt` and the authoritative Breakdown/
candidate eligibility postconditions. The UI then converges to archived/removed,
not-applied completion/reopen, or unresolved recovery presentation. Other
drafts and page/session state retain their selected non-durable lifetimes and
are never converted into this descriptor.

Minimum implementation conformance cases are mandatory before this contract
is code-ready:

- ambiguous Add, followed by confirmed Delete, reconciles as conflict and
  never recreates the row;
- ambiguous Stage, followed by confirmed Unstage, reconciles as conflict and
  never recreates the candidate;
- a candidate recreated by Undo at version greater than `1` cannot satisfy the
  original Stage postcondition;
- public Node/Bit/Breakdown update inputs cannot set/reset `version`, every
  direct mutation increments exactly once, and `mtime`-only cascades do not;
- Archive dispatch fails closed when its recovery descriptor cannot be stored,
  and reload reconciliation reads Scratch/postcondition state rather than an
  operation-log entry;
- an ambiguous Trash Scratch, followed by a confirmed Trash restore,
  reconciles as conflict (the restore advanced the Scratch version) and never
  re-trashes; a candidate staged after the confirmation was shown makes Trash
  conflict instead of removing an undisclosed candidate (from Phase 77 only for a
  call that sends a set: nothing is removed any more);
- a Keep as done whose Scratch got a row or a candidate back meanwhile (an Add, a
  Stage, an Undo of a placement in another tab) is refused or a conflict, and never
  leaves a done Scratch with an open row (Phase 77);
- Undo whose owning Scratch was trashed or archived is rejected with no write;
  and
- in the Postgres target, deleting a Breakdown row that has a staged candidate
  is refused by the foreign key (S18), and every command function passes the
  [database tests](#database-tests).

---

## Database Functions

SaaS conversion target. Every write, ordinary or Inbox command, is one
function call and one transaction (S08). Reads go through one snapshot
function (S31). Every function follows the SQL function checklist in
[PLANNING_STANDARD §6](PLANNING_STANDARD.md#6-architecture-conformance-checklist)
(S38).

### Exposed functions

| Group | Functions | Contract |
|---|---|---|
| Account | `ensure_account()`, `delete_my_account()`; `cancel_account_deletion()` (Phase 54) | [Account preparation](#account-preparation), [Account deletion](#account-deletion) |
| Restore | `restore_account(p_restore_id, p_expected_fingerprint)` (Phase 53), called by the backup Edge Function with the user's JWT, never by the app | [Account backup](#account-backup) |
| Snapshot | `get_snapshot()` | [Snapshot](#snapshot) |
| Guest items | `count_guest_items()` (Phase 80; its first caller is Phase 82) | [Demo items at the first sign-up](#demo-items-at-the-first-sign-up-from-phase-80) |
| Ordinary writes | One function per `DataStore` write method that production code calls: Node and Bit create, update, soft delete, restore, the Undo of a Node's move to Trash (`undo_trash_node()`, Phase 69, [Hook 5](#5-cascade-restore)), of a restore (`undo_restore()`, Phase 72, Hook 5) and of a Node's archive (`undo_archive_node()`, Phase 72, [Hook 11](#11-archive-restore)), hard delete, archive and unarchive; Chunk create, update and delete; Bit-to-Node promotion; `cleanup_expired_trash()`, which also records the visit (`accounts.last_visit_at`); `empty_trash()`; `set_favorite()` (Phase 56; its first caller is Phase 70, [Favorites](#favorites)) | [Application Hooks](#application-hooks) 1–11 and Hook 12's version rules. Last write wins: no expected version (S15) |
| Inbox/Triage commands | One function per row of the [atomic command matrix](#atomic-command-matrix), plus one read-only reconcile function for each command that has a reconcile method today; `change_staged_type()` (Phase 58) has none and no production caller until Phase 78, and neither do `keep_scratch_done()` and `reopen_scratch()` (Phase 77) until Phase 79. From Phase 78 the app calls no reconcile function; they go with a contract after Phase 79 (PROMOTION_MAP §4) | [Repository Operation Contract](#repository-operation-contract) |

- Names are the snake_case form of the `DataStore` method (`updateNode` →
  `update_node`).
- The write methods that only tests called (`createScratchBreakdown`,
  `updateScratchBreakdown`, `markScratchBreakdownConsumed`,
  `unconsumeScratchBreakdown`, `deleteScratchBreakdown`) were not ported;
  Phase 46 removed them from the interface.
- One user action is one call. An action that today calls several `DataStore`
  writes in a row becomes one function: Empty Trash (`empty_trash()`; today one
  `hardDelete*` call per item), the deadline-conflict answer that extends the
  parent Node (today `updateNode`, then `updateBit`; Hook 2; from Phase 63 also
  for a create and for a Node's edit), the Calendar
  answer that extends a Chunk's parent Bit (today `updateBit`, then
  `updateChunk`; Hook 2), the deadlines inside that are pulled along with an
  earlier one (from Phase 66; Hook 2, scenario 2), the Undo of a Node's move to Trash (from Phase
  69; Hook 5), of a restore and of an archive (from Phase 72; Hooks 5 and 11), and the Chunk reorder in Bit detail
  (`reorder_chunks()`; today one `updateChunk` call per Chunk).

### Inbox/Triage command functions

Phase 44 (Tasks 221–224; user, 2026-10-25 and 2026-10-26). Each row of the
[atomic command matrix](#atomic-command-matrix) is one write function, and
Undo is two, one per provenance:

| Command | Write function | Reconcile function |
|---|---|---|
| Add Breakdown | `add_breakdown` | `reconcile_add_breakdown` |
| Save Scratch title | `save_scratch_title` | `reconcile_save_scratch_title` |
| Save Breakdown content/order | `save_breakdown` | `reconcile_save_breakdown` |
| Delete Breakdown | `delete_breakdown` | `reconcile_delete_breakdown` |
| Stage | `stage_candidate` | `reconcile_stage_candidate` |
| Unstage | `unstage_candidate` | `reconcile_unstage_candidate` |
| Change staged type (Phase 58) | `change_staged_type` | none: the snapshot refetch classifies an unknown outcome (matrix row) |
| Place staged candidate | `place_staged_candidate` | `reconcile_place_staged_candidate` |
| Place direct row | `place_direct_breakdown` | `reconcile_place_direct_breakdown` |
| Undo placement | `undo_staged_placement`, `undo_direct_placement` | `reconcile_undo_staged_placement`, `reconcile_undo_direct_placement` |
| Archive Scratch | `archive_scratch` | `classify_archive_scratch_recovery` |
| Trash Scratch | `trash_scratch` | `reconcile_trash_scratch` |
| Keep as done (Phase 77) | `keep_scratch_done` | none, as Change staged type |
| Reopen (Phase 77) | `reopen_scratch` | none |

- **Arguments.** No function takes the `operationId`; the client keeps it for
  correlation, since there is no operation table. `archive_scratch` takes no
  caller assertion: the operation coordinator rechecks the Add draft and the
  title editor before dispatch. `trash_scratch` takes the confirmed set as a
  jsonb array of `{candidate_id, candidate_expected_version,
  source_breakdown_id, source_expected_version}`, from Phase 77 also null, which is
  not compared (an argument, not a default: it is sent). The Undo functions take the
  complete snake_case rows from the placement's `changes` (the result, the
  source as placed and, for a staged Undo, the candidate as before placement),
  compared with `user_id` dropped on both sides; a Node result is told by its
  `level` key. `change_staged_type(p_candidate_id,
  p_candidate_expected_version, p_source_id, p_source_expected_version,
  p_result_type)` (Phase 58) takes Unstage's arguments plus the type and
  checks in Unstage's order: a type other than `node` or `bit` is
  `invalid_input` before any lock; a missing source is `invalid_target` when
  a candidate of that id sits on another source and `conflict` otherwise;
  the source's Scratch missing is `not_found`; that Scratch inactive or
  outside the Inbox is `invalid_target` (checked right after it is locked, so a Scratch that `trash_scratch()` or `archive_scratch()`
  changed before or while the call waits is refused here; from Phase 77 Unstage checks there too, but not for the Inbox; the ordinary Bit
  trash and archive refuse an Inbox-parented Bit, Phase 58 MI-1); a candidate on another source is `invalid_target`; its own postcondition found is `already_applied`; a
  missing candidate or another version of either row is `conflict`; and only
  with both versions matching is the candidate's own type `invalid_input`.
- **A done Scratch takes no other change** (Phase 77). `internal.active_inbox_scratch()`, which Add, Save, Delete, Stage, Change staged
  type, both placements and both Undos ask, requires `status = 'active'` too (the two Undo reconciles keep their own check: nothing calls them for a done Scratch); `unstage_candidate()` and `archive_scratch()` ask for it
  themselves. Each answers `invalid_target` and writes nothing. `unstage_candidate()` also refuses a Scratch in Trash or in the Archive, which
  it did not need to while such a one had no candidates. Trash and restore take a done Scratch as any other, and it stays done.
  `keep_scratch_done(p_scratch_id, p_expected_version)` and `reopen_scratch(p_scratch_id, p_expected_version)` check in this
  order: the Scratch missing is `not_found`; outside the Inbox, in Trash or archived, `invalid_target`; its own postcondition found,
  `already_applied`; another version, `conflict`, and so is the wanted status at the very version sent; and for Keep as done a rule of Hook 15 not met, `invalid_target`. Both answer with the
  Scratch and the Inbox Node in `changes`, a refusal and a conflict with the Scratch, its rows and its candidates.
- **Results.** A write's `result` is `{id}`: the new row for Add, the
  candidate for Stage, Unstage and Change staged type, the result for a placement, the Scratch for
  Archive and Trash; Undo's is null. A reconcile returns the envelope with a
  null `result` and the current rows in `changes`.
  `classify_archive_scratch_recovery(p_scratch_id, p_expected_version,
  p_started_at bigint)` returns `applied`, `not_applied` or `conflict`
  (`unknown` stays on the client); it compares the client's `startedAt` with
  the server's `archived_at`.
- **Reconcile functions** are one `language sql` `stable` `security invoker`
  statement, reject only `account_missing`, and classify a null or malformed
  argument as `conflict` where the write function raises `22023` (a null set of
  `reconcile_trash_scratch` is a value from Phase 77, as in the command). Only the
  two Undo reconciles return `rejected` (`invalid_target`, for an inactive,
  missing or non-Inbox Scratch), as the matrix requires.
- **Rejection codes.** `not_found`: no Scratch (Add, Save Scratch title,
  Archive, Undo) or no row (Save, Delete), no Scratch or source (Stage,
  placement), the source's Scratch (Change staged type; a missing source or
  candidate there is `conflict`, as for Unstage).
  `invalid_target`: a Scratch outside the Inbox or inactive, a
  staged, consumed or other-Scratch row, a source staged under another id, an
  Unstage or Change staged type candidate of another source, a direct source that owns a candidate, an unreachable placement target, a
  Scratch ineligible for Archive. `invalid_input`: a save that changes
  nothing, a Change staged type to the candidate's own type or to a value
  other than `node` or `bit`, a placement title past its limit (counted in UTF-16 units, as the
  column check) or a direct title that differs from the source content, a cell
  outside the grid. `cell_taken` and `account_limit` (with `table` and
  `limit`) as for ordinary writes; Add and placement check the account limit
  after every other rule, and their reconciles do not check it.
- **Differences from Dexie.** Delete, Stage, placement, Undo, Archive and
  Trash check right after locking the Scratch the client names that it is a
  child of the Inbox Node, before they lock any source or candidate row, so a
  Bit outside the Inbox sent as the Scratch cannot reorder the locks. So an
  active ordinary Bit at a wrong version is `rejected` from `archive_scratch`
  (Dexie: `conflict`), and Stage with an inactive Scratch and a missing source
  is `invalid_target` (placement keeps the Dexie order: `not_found`). The
  Trash postcondition also requires each submitted source to belong to the
  Scratch (until Phase 77: then it asks for no source). A Delete, Unstage or Trash `already_applied` envelope carries no
  deleted id, so after an unknown outcome the client refetches (S32).

### Internal functions

The `internal` schema holds the shared helpers (cell check and occupancy,
cascades, account limits, envelope building), the demo seed copy and guest
cleanup. No client role can execute them, and a test proves it (S29 (1)).

**Cell picking** (feedback F34; user, 2026-10-22). Every function that chooses
a cell on the server calls one helper, `internal.pick_free_cell`: the first
free cell in row-major order for a system Node and for a new item without an
original cell (a Bit made from a Chunk at promotion), otherwise the nearest
free cell from the item's original cell (BFS, as `findNearestEmptyCell` does). **From
Phase 69** a Node that comes back from the Archive is the exception: its own cell when
that is free, otherwise the first free cell of the Grid's left half (columns 0–8) in
reading order, then of the right half, as a new Node is placed (SPEC Quick Capture,
Placement; [Hook 11](#11-archive-restore)). It treats
each reserved cell as taken, so an item whose original cell is reserved is
relocated as if that cell were occupied. The callers are `ensure_account()` (the demo seed copy, which places each active seed row at its original cell through `internal.copy_demo_seed()`; until Phase 62 also the system Nodes, which take no cell from then on),
`update_node()` when it shows a hidden system Node, `restore_node()`,
`restore_bit()`, `unarchive_node()`, `unarchive_bit()` and
`promote_bit_to_node()`. Each takes `p_reserved_cells jsonb default '[]'`: an
array of at most six `{x, y}` cells inside the 18×9 grid, which the function
only validates (otherwise `rejected` with `invalid_input`) and applies in every
Grid it places in. The client passes nothing (Task 249 stopped passing the
top-left 3×2 block), so the parameter stays at its default with no SQL change.
`undo_trash_node()` (Phase 69) places what it brings back as `restore_node()` does, `undo_archive_node()` (Phase 72)
as `unarchive_node()` does, and neither takes reserved cells. `undo_restore()` picks no cell.
Writes that take the client's cell (create, move, placement) are not affected.

**Backup helpers** (Phase 52). `internal.account_fingerprint(p_user_id)`
([Account backup](#account-backup)), executable by `service_role` and by the
`griddo_writer`-owned `restore_account()` only. `internal.dispatch_backups()`
and `internal.dispatch_backup_summary()`, owned by `postgres` and run by
`pg_cron` like `internal.cleanup_guests()`: they read the function URL and the
shared secret from Vault. `dispatch_backups()` sends one `pg_net` call per
signed-in OAuth account without a deletion request (flow review W8), with a
request timeout and batch size that Task 255 measures (W1).
`internal.backup_targets()` (owner `postgres`, closed to every role) is the one
predicate both dispatch functions read: an OAuth user (not anonymous, with an
identity other than email) with an `accounts` row and no deletion request. The
dispatch timeout is 160 s (`EDGE_REQUEST_TIMEOUT_MS`) and `pg_net`'s default
batch of 200 stays. A Vault value that still reads `env(NAME)` counts as
missing. `dispatch_backup_summary()` counts, from `auth.users`, the OAuth accounts
without a deletion request that became `missing` since the previous summary
(no recorded run result, success or failure, for 36 hours, or none 36 hours
after the later of the account's creation and `backups_since`; flow review
R2-G1), counted once: those whose 36-hour mark falls in (`last_summary_at`,
`as_of`] and sends that
count with the one summary call, so `service_role`
needs no right in `auth` (W13). **From Phase 80** the creation of such an account is the later of its user's and its first identity's other than email: a guest
that became an account would otherwise carry a mark that lies in the past, or too near. A missing Vault entry sends nothing, so no
summary ping reaches Healthchecks.io and its missing-ping alert fires
(backup B12).

### Backup functions

Phase 52, with the Phase 53 restore additions (backup B9). `public` functions
that only `service_role` can execute; `security invoker`, an empty
`search_path`, and an explicit `p_user_id` that filters every statement. They
are the only `public` functions that are not client functions, and the
catalog test lists them by name.

| Function | Does |
|---|---|
| `export_account(p_user_id)` | `set statement_timeout = '30s'` (applied by REST as a hoisted setting). One statement builds one JSON value with every row of the five tables, as `get_snapshot()` (active, trashed and archived), and the account fingerprint, so both describe one point in time and no API row limit cuts it |
| `backup_fingerprint(p_user_id)` | The account fingerprint, read before the export so the function can skip an unchanged account without parsing the stream; a write that lands between the two is in the file, and the run records the fingerprint of the file itself (from Phase 62; until then, and still when the file's own key cannot be read, it records this value). From Phase 62 a restore reads it too (Restore step 3) |
| `backup_begin(p_user_id, p_kind, p_run_id)` | Locks the account's `backup_status` row (creating it) and records a start older than the `interrupted` threshold with no result as `interrupted`. A run already in progress refuses the new one with `already_running` (a scheduled run records nothing; flow review W3). For `p_kind = 'manual'` it refuses a second `Back Up Now` within 5 minutes with `rate_limited`, and otherwise records `manual_run_id` (the client's id) and `last_backup_now_at`; every accepted run records `run_started_at` and returns it as the `run_token`, with `last_fingerprint` (the latest file's fingerprint, or null), so the function can skip an unchanged account after `backup_fingerprint()` (Task 257). Checks run in this order: the stale start is recorded as `interrupted` (also the manual run's own `manual_result`, when that run was the stale one), then `already_running`, then `rate_limited`; an account with no `accounts` row or with a deletion request is `rejected` (`account_missing`, `account_deleting`) |
| `backup_finish(p_user_id, p_run_token, p_result, …)` | With the run's `run_token` (any other value changes nothing and answers `not_applied`, so a late finish never clears another run), sets `last_finished_at` and records the run's result: `written` (fingerprint, file time, size, `stored_bytes`), `unchanged` (check time only) or `failed` (reason, `failing_since`); for a manual run also `manual_result` and `manual_finished_at`; clears `run_started_at`. `abandoned` is not a result: the run met a deletion request, or a rejected export, before it wrote anything, so it only clears `run_started_at` (the start is never later recorded as `interrupted`) and leaves `last_finished_at`, `last_result`, `last_checked_at` and the failure state as they were; a manual run's own `manual_result` becomes `abandoned` |
| `backup_read_status(p_user_id, p_run_id, p_restore_id)` | One signature from Phase 52 on (`p_restore_id` ignored until Task 260 replaces the body), so the deployed function's call keeps working across the Phase 53 migrations. The status row and `server_now`, after recording a stale start as `interrupted`. With a run id or restore id it also returns that operation's verdict, judged on the server clock (flow review G1): `verdict` for the run id and `restore_verdict` for the restore id (each null when its id is not given); the `backup` object also holds `restore_started_at` (Task 260). A restore id it judges `not_started` is closed: it inserts a staging row for it with `result = 'not_applied'` and `reason = 'not_started'` (only when the `accounts` row exists; `on conflict (id) do nothing`, and when nothing was inserted it reads once more, never in a loop), so a begin that arrives later cannot use the id (Phase 52 mi-2; user, 2026-11-07). See [Account backup](#account-backup) |
| `backup_summary()` | Records stale starts as `interrupted`; counts failures new since `last_summary_at` (a changed state or reason); sums `stored_bytes` and reports the 8 GB total only on the first summary above it (`over_limit`); updates `internal.backup_summary_state`. `backup_summary(p_missing, p_as_of)` takes the dispatch's `missing` count and its `as_of` time: the window is contiguous (changes in (`last_summary_at`, `as_of`]; `last_summary_at` moves to `as_of`), 8 GB is 8,000,000,000 bytes, and stale starts are recorded with `as_of` as their change time. A failing or missing account and a total kept above 8 GB alert once, so they never hide a new problem |
| `backup_account_check(p_user_id)` (Task 257) | The pre-upload check (§Deleting R2 objects): answers whether the account has an `accounts` row and no deletion request (`ok`, `account_missing`, `account_deleting`), since `app` is not exposed to the API. Name and answer shape may be refined by Task 257 |
| `backup_due_deletions()`, `backup_deletion_done(p_user_id)`, `backup_deletion_failed(p_user_id)` | Reads the `r2_deletions` rows older than one hour (`user_id`, `attempts`, `requested_at`); deletes a row once its objects are gone, or increments `attempts` |
| `restore_begin(p_user_id, p_restore_id)` (Phase 53) | The restore's first step (flow review W2). In this order, the account checks first as `backup_begin()` does (unlocked) and then the rest under the `backup_status` row lock: `account_missing`/`account_deleting`; a reused restore id, or one that another account holds, `invalid_input`; a restore with no result and younger than 180 s, `already_running`; a restore within 10 minutes of the last (an aborted one counts), `rate_limited`. Only after these checks, and before it changes `backup_status`, it inserts the `restore_staging` row with no payload (`on conflict (id) do nothing`); when nothing was inserted (the id is held, for example closed by a `not_started` verdict) it answers `invalid_input` and changes nothing, so a refused begin leaves no row. Otherwise it records `restore_started_at` and `restore_id` (user, 2026-11-07) |
| `restore_stage(p_user_id, p_restore_id, p_payload)` (Phase 53) | `set statement_timeout = '30s'` (hoisted by REST, for a payload of about 10 MB). Sets the fetched backup as the row's payload, under the row lock and only while the row has neither a payload nor a result; otherwise `not_applied` |
| `restore_abort(p_user_id, p_restore_id, p_reason)` (Phase 53) | Writes a not-applied result (and clears the payload) when the function stops before `restore_account()` (a failed pre-restore upload or fetch), under the row lock and only while the row has no result |

Names may be refined by the SQL task that writes them, with these rights and
no others; the catalog test then names the final set. They compute epoch
milliseconds inline, since `internal.now_ms()` stays executable by
`griddo_writer` only.

### Result envelope

Every write function returns one JSON value (S31):

```typescript
type WriteEnvelope<Result> = {
  status: "applied" | "already_applied" | "not_applied" | "rejected" | "conflict";
  result: Result | null; // command-specific, for example the placed result id
  changes: Partial<
    Record<
      "nodes" | "bits" | "chunks" | "scratch_breakdowns" | "staged_candidates",
      { upserted: DatabaseRow[]; deleted: string[] }
    >
  >;
  rejection?: { code: string; table?: string; limit?: number; home?: true };
};
```

- `changes` holds every row the client must apply to its snapshot: each row
  the call wrote, including every row a cascade touched (Trash cascade,
  ancestor `mtime`, placement), and for `rejected` or `conflict` the current
  rows of the records involved. Rows are complete snake_case database rows;
  the client converter maps them.
- The client changes its snapshot base only from `changes` and from refetches
  (S32).
- Ordinary writes use the same envelope, with `applied` or `rejected`. A
  soft delete, restore, archive or unarchive of an item already in the target
  state returns `applied` with no write and no version change, and the item's
  current rows in `changes`. **From Phase 69** the archive and the unarchive of an
  item that is in Trash are `rejected` with `invalid_target`, whatever its
  `archivedAt` (Hooks 10 and 11). An update of a trashed or archived item is
  applied (user, 2026-10-25).
- `rejection.limit` carries the limit number with `account_limit`, because
  the numbers differ for guests and live only on the server.
- `rejection.home` is true with a `grid_full` of `unarchive_node()` or `undo_archive_node()` when the full Grid is Home
  (from Phase 72; user, 2027-01-01); otherwise the key is missing.
- `rejection.code` names the rule: `account_limit`, `cell_taken`,
  `grid_full`, `not_found`, `invalid_target` (a move into a descendant, a Bit
  onto Home, a system-Node rule, from Phase 69 an archive or unarchive of an item in
  Trash; for Nodes see Hook 8), `invalid_input` (a malformed
  `p_reserved_cells`; from Phase 66 a `p_pull` that Hook 2 refuses, from Phase 71 a `p_place` that Hook 3 refuses), `parent_inactive`, `deadline_exceeds_parent`,
  `account_deleting` (deletion fallback only), `account_missing`, and for
  the account backup `rate_limited`, `already_running`, `account_changed`
  and `unsupported_format` ([Account backup](#account-backup)); the
  Inbox/Triage commands use these codes as
  [Inbox/Triage command functions](#inboxtriage-command-functions) lists. A rule the function does not check, such as a CHECK
  violation, ends the call with an error, which the client treats as a failed
  write (S16).
- Test (S31): for every function, the snapshot before the call plus the
  returned `changes` equals a fresh snapshot after it. Exception:
  `restore_account()` replaces the whole account and returns no `changes`;
  the restoring tab drops its snapshot and repeats entry (SPEC §Account
  backup, End; user, 2026-11-07).

### Snapshot

`get_snapshot()` (`security invoker`) returns one JSON value with every row of
the caller's account in `nodes`, `bits`, `chunks`, `scratch_breakdowns` and
`staged_candidates`, active, trashed and archived alike. It is built in a
single SQL statement, so under `READ COMMITTED` it reads one consistent point
in time and a candidate never arrives without its source (S17). It is one
value, not a row set, because the API cuts a row set at its row limit (1,000
by default) without an error (S31). Phase 42 measures its load time against
the account limits. Under the account-deletion fallback it rejects an account
with a pending deletion request (`account_deleting`) instead of returning rows.

A caller without an `accounts` row gets `account_missing`
([Account deletion](#account-deletion)). A rejection is one value that holds
only the envelope's `rejection` object, for example
`{ "rejection": { "code": "account_missing" } }`, built in the same
statement; a returned snapshot has no `rejection`. So the client reads
`rejection?.code` the same way on every function result (user, 2026-10-23).

From Phase 52 the value also holds `backup`: the caller's `backup_status`
row (`run_started_at`, `last_checked_at`, `last_file_at`, `last_result`,
`failure_reason`, and from Phase 53 `restore_started_at`) with `server_now`,
or null when there is none (backup B8). It is an added key, so it is expand: the deployed parser
reads only the five table keys and ignores it. The mark on the account's entry of the sidebar is
computed from it at render time (SPEC [Account backup](SPEC.md#account-backup)).

### Locks

A function that checks and then writes takes its locks before the check, and
checks the locked rows again after it holds them (S30; user, 2026-10-22):

- **Lifecycle.** A function that trashes, archives or permanently deletes a
  Node locks every Node of its cascade closure `for update` before it writes.
  A function that creates an item in a Grid, or moves or restores an item into
  one, locks that Grid's parent Node `for update` (it writes the parent's
  `mtime` under Hook 1, so a shared lock would only be upgraded later; Task
  219, user 2026-10-25) and then requires it to be active. Whichever comes
  second waits and then sees the other's result, so a live item can never
  end up under a trashed, archived or deleted Node. A restore that brings
  back trashed ancestors locks that ancestor chain `for update`. A Node
  parent change locks, in one statement ordered by id,
  the moved Node's subtree, the project it is in at that moment, and the target parent's ancestor chain (the target
  parent included) `for update`, then checks the cycle, depth and activity
  rules of Hook 8 on the locked rows, so two moves that would together form a
  cycle or a Node below level 2 cannot both pass (user, 2026-10-23).
  **From Phase 69** a trash and a permanent delete lock what stays in the Archive
  inside their Node too, since a permanent delete writes it (Hook 6); and the two
  helpers they lock with, `internal.lock_tree()` and `internal.lock_purge()`, take
  the ids that their lock statements return, and let their first locks go before
  another try, as `update_node()` does (Phase 63 mi-1), and from Phase 71 `internal.lock_bit_and_node()`. `internal.lock_restore()`, which finds the project of a Bit itself
  for `restore_bit()` and `unarchive_bit()`, lets its own go too, in one block with its checks: a call that
  already waits for a row of a block inside goes on waiting for the whole transaction.
- **Cells.** Cell writes (create, move, restore with relocation, placement,
  promotion) also take a transaction-scoped advisory
  lock per target Grid: account plus parent, with L0 as its own key; at L0,
  where there is no parent row to lock, it alone keeps two creates out of one
  cell. `ensure_account()` takes the L0 lock too, for its seed step and so that
  entries run one after another.
- **Inbox.** Inbox commands lock their Scratch Bit row `for update`.
  `change_staged_type()` (Phase 58) finds the Scratch through the source,
  as `unstage_candidate()` does, then locks the source row and reads the
  candidate in the same order.
- **Account.** `ensure_account()` locks the account row (`delete_my_account()` and `cancel_account_deletion()` too, each after the L0 Grid lock). Its demo seed step (Task 237) takes
  the Inbox Grid advisory lock after that row lock, and only for a guest that
  looks empty, so a capture into an Inbox committed by an earlier call cannot
  land in a seed cell. This is the one place an advisory lock follows a row
  lock. A new guest creates its Inbox and its seed in one uncommitted
  transaction, so no other tab can contend; only a guest made before the seed
  existed, with its Inbox committed, can meet `restore_node()` of its Inbox in
  the opposite hash order or, while that Inbox is still visible (Phase 62 hides
  it in the same call), a capture into it, and Postgres then aborts one call,
  whose retry succeeds (`expert` reviews, 2026-10-31 and 2026-12-24).
- **Order.** A function that needs several locks takes the advisory lock first,
  then row locks in a fixed order (Nodes ordered by id, then Bits, then
  Chunks), so two functions cannot deadlock on their first pass; a function
  that finds new rows after a wait and locks them beside the first ones, or
  writes a row that it did not lock first, can in rare cases, and Postgres then
  ends one call. From Phase 71 a call that has to settle its locks again always lets the first ones go
  before it does, as most do since Phases 63 to 69. The last three of Phase 71 are `internal.lock_bit_and_node()`
  (every Chunk write but the reorder, a Bit's trash, archive and permanent delete, until then its promotion too, most Inbox
  commands), a move by `update_node()`, and `promote_bit_to_node()`, which starts over with the locks of
  its first try. They take the ids that their lock statement returns, roll back when a row is missing or the set has
  changed, and try again, three times at most, then `40001`. Each does it in one block of its own:
  a call that waits for a row of a block that has ended well waits for the whole transaction, also when the
  block around it is rolled back. So `promote_bit_to_node()` takes the Grid lock, the Node and the Bit itself and
  no longer calls `lock_bit_and_node()`, and a move reads the Node and its present parent again at each try; a new cell alone ends in `40001` as soon as
  the Node has left the Grid that the call locked. A plain field edit of `update_node()` locks its row once more when a
  restore has replaced it. From Phase 72 the three placement functions (`place_direct_breakdown()`, `place_staged_candidate()`,
  `internal.undo_placement()`) settle in the same way (Phase 71 mi-2), each in one block that reads the Inbox anew at every try, since a restore
  can bring another one: the target's Grid (an Undo takes none), the Inbox with the project (and a result Node) by id, then the
  idea (and a result Bit) by id. A target, an idea or a result that is gone before the locks are taken is no reason for another try; a target whose
  create commits while the call waits for the Nodes is placed into. A field edit of `update_node()`
  that locks the parent too (Phase 63, Hook 2) keeps to it when the Node moved
  meanwhile: it rolls back the block that took its first locks, which lets them
  go, before it locks the Node with its new parent.
- **The Undo of a restore and of an archive** (Phase 72, Hooks 5 and 11). `undo_archive_node()` locks as a restore of the
  topmost Node that it brings back: that one's whole subtree with their Grids, Home's always among them, and the Nodes above it, not
  only the subtree of the Node that it is called with. `undo_restore()` takes no cell, so no Grid lock: in one statement by id it locks the
  subtree of the item and of every Node that the value names, with the Nodes above each, the Node that holds a Bit that is the item, and the former parent, each with those above
  it; then the Bits by id. Both take the ids that the statements return, `undo_archive_node()` those of the Nodes alone, as every
  restore, and settle in one block, three times at most, then `40001`.
- **Pulling** (Phase 66, Hook 2). A call of `update_node()` or `update_bit()` with
  `p_pull` keeps to the same order over everything it may write: the Nodes in one
  statement by id, then the Bits by id, then the Chunks by id. It takes the ids that
  the lock statements return, and when a row is missing or the set has changed it
  rolls back its first locks before the next try, at most three times. From the same
  phase `update_bit()` does so without `p_pull` too.
- **Restore** (Phase 53). `restore_account()` takes the L0 advisory lock,
  then its staging row `for update`, then every Node of the account by id, then every Bit, and only then
  computes the fingerprint again ([Account backup](#account-backup)). Chunk
  writes lock the Bit's parent Node and then the Bit, and `reorder_chunks`
  the Bit, in the same direction. `restore_account()` never locks the `accounts`
  row: `ensure_account()`, `delete_my_account()` and `cancel_account_deletion()` take L0 first and the
  `accounts` row second, so locking it first would invert their order. It reads
  the row after the L0 lock, where a committed deletion request is seen and none
  can commit while the restore holds L0 (`expert` review, Task 260).
- **Favorites** (Phase 56). `set_favorite()` takes a transaction-scoped
  advisory lock per account for Favorites, then its Nodes `for update`
  ordered by id; no other function takes that key. Trash and Archive, which take a
  Node out of the Favorites from Phase 69, do not need it: they hold the row, and
  `set_favorite()` reads the rows again after its own locks.
- **Backup status.** `backup_begin()` and `restore_begin()` lock the
  account's `backup_status` row, which no other function locks; two
  concurrent calls for one account give one `already_running` or
  `rate_limited`.
- **Planned deletes** delete staged candidates before their source rows.
- System Node inserts use `on conflict (user_id, system_role) where system_role is not null do nothing`, naming the partial unique index: a bare `on conflict` takes every unique constraint as an arbiter and fails on a deferrable one (`nodes.favorite_order`, Phase 56).
- Tests fire concurrent calls: two creates into one cell (one is `rejected`);
  trashing a Node while a Bit is created in a descendant Grid (the Bit is
  either trashed with it or `rejected`); two `ensure_account()` calls on a
  new guest (one Inbox, one Archive and one seed copy result); two crossing
  Node moves, A into B and B into A (one is `rejected` with `invalid_target`,
  no deadlock error); and a Node moved under another while a Node is moved
  under the first one's child (one is `rejected`, no Node below level 2).

### Favorites

Phase 56 (R6; user, 2026-11-10 and 2026-12-12). A Favorite is a per-account
shortcut to an ordinary Node; the Node stays in its Grid. The data holds only
which Nodes are Favorites and their order (`nodes.favorite_order`, from 0).
How many show in the sidebar, the drawer and the drag rules are screen rules
(SPEC [Favorites](SPEC.md#favorites-from-phase-70), Phase 70); the database sets no limit beyond the account
limits.

`set_favorite(p_node_id uuid, p_position integer)`, an ordinary write
(`security definer`, owned by `griddo_writer`, `execute` for `authenticated`
only, the §6 checklist; the result envelope, last write wins):

- `p_position` null removes the Node from the Favorites; a number puts it at
  that place, counted from 0 among the account's other Favorites and capped at
  the end, which adds it or moves it. Every call that writes renumbers all the
  account's Favorites 0, 1, 2 … with no gaps, in their order (a permanent
  delete may have left a gap); the uniqueness of the places is a constraint
  deferred inside the call, so the renumbering never trips it midway.
- Refusals: `not_found` when the Node is not the caller's; `invalid_target`
  when it is a system Node, or when it is trashed or archived and the call
  would add or move it; `invalid_input` for a negative `p_position`. Removing
  a Node that is not a Favorite, or putting a Favorite at its own place, is
  `applied` with no write.
- It writes only `favorite_order`, and `version` + 1 once on each Node whose
  `favorite_order` changed (Hook 12: a place in the Favorites is a position),
  so a late result with an older version never overwrites a newer one in
  the snapshot (SPEC Decision 19 ignores a row older than the base); no
  `mtime` (Hook 1), no other column. `changes.nodes.upserted` holds every
  Node whose `favorite_order` changed.
- Locks: an advisory lock per account for Favorites first, then the target
  Node and the renumbered Nodes `for update`, ordered by id ([Locks](#locks)).
- Permanent deletion, promotion and the Node update functions leave
  `favorite_order` as it is; a permanently deleted Node takes it with it.
- **Trash and Archive** (user, 2026-12-26). From Phase 69 `soft_delete_node()` and
  `archive_node()` set `favorite_order` to null on every Node they send, the ones
  inside included, in the same update of the row (`version` + 1 once). No restore,
  unarchive or Undo brings it back: the Node has to be added again. The places of the
  others are not renumbered; the next `set_favorite()` closes the gap, as after a
  permanent delete. Until Phase 69 both leave the value as it is. No screen adds a
  Favorite before Phase 70, so no stored value needs clearing.
- **What the client sends** (from Phase 70): the place counted among the Favorites as it
  shows them, not a stored value, since the values can have gaps; and the calls of one
  account one after another, since a place holds only for the order it was counted in. A Trash,
  an Archive or the Undo of a restore that takes a Favorite along waits in the same line.
- `ensure_account()`, the demo seed and the guest copy create no Favorites.
- Placement Undo and its two reconcile functions compare a placed Node's
  whole row with the row the client sends; the migration that adds the
  column also makes those Node comparisons leave out `favorite_order` on both
  sides, so a client that does not know the column (deployed code, open tabs)
  keeps its Undo (expand). The `version` comparison still stops an Undo after
  a Favorite change.
- Tests: add, move, remove and capped positions with dense numbering, a gap
  left by a permanent delete closed by the next call; each refusal; a system
  Node refused by the function and by the CHECK; another account's Node
  `not_found` (cross-account); two concurrent calls on one account leave
  dense, unique places; the change-set test (S31); `mtime` unchanged and
  `version` + 1 exactly on the changed Nodes; `restore_account()` of a file
  with Favorites keeps the constraint.

### Account preparation

`ensure_account()` runs right after each sign-in or session start, before the
snapshot (S13). It is idempotent and there is no trigger, so a failed call can
simply be repeated. In one transaction it:

1. inserts or updates the `accounts` row, setting `last_visit_at` to now;
2. creates a missing Inbox or Archive system Node with the
   [default properties](#nodes) and returns a trashed or archived system Node
   to active.
   - **From Phase 62** (mockup DECISION "Built-in Nodes in the sidebar only",
     user 2026-11-22): system Nodes are never on a Grid. A missing one is
     created with `hidden_from_grid` true at `x = 0`, `y = 0`; an existing one
     whose `hidden_from_grid` is false is set to true, keeping its `x` and
     `y`; a trashed or archived one returns to active and is hidden in the same
     write. Each is one write with `version + 1`; `mtime` changes only when the
     Node returns to active, as today. When nothing needs changing nothing is
     written. No cell is picked, so a
     full L0 Grid no longer skips a system Node. The rule runs at every entry,
     so it reaches accounts made before it and an account just replaced by
     `restore_account()` from an older file (the app enters again after a
     restore), with no data migration. The two cells the cards held are free
     from then on. `p_reserved_cells` stays accepted and serves the demo seed
     copy only.
   - **Until Phase 62:** it takes the first free L0 cell outside the reserved
     cells (`internal.pick_free_cell`, [Internal functions](#internal-functions));
     a trashed or archived one returns to its own cell if that is free,
     otherwise to the first free cell, and a hidden one stays where it is. When
     no L0 cell is free, that Node is skipped and the rest of the call still
     applies, so entry is never blocked (user, 2026-10-22);
3. for a guest whose `seeded_at` is null and which holds no row besides its
   system Nodes, copies the demo seed and sets `seeded_at` (Phase 48). Every
   copied row gets a new id, parent and candidate-to-source references are
   remapped, and deadlines and modification times are stored relative to the
   copy time, so urgency and aging look alive whenever a visitor arrives
   (S42 (2)).
   - **From Phase 66** (user, 2026-12-02 and 2026-12-25): the seed holds no Bit
     archived on its own (예전 로고 시안 and 지난 분기 회고 노트 go) and one
     archived project, 집 구하기, a level 0 Node that is all done, with the content
     of the board's reading view (`archive/read`): inside it 매물 보기, 계약하기 and
     동네 알아보기, 현장 둘러보기 inside 매물 보기, 13 Bits and 10 Chunks in all.
     Everything in it carries one `archived_at`, as `archive_node()` writes it, six
     days before the copy (the board's days, with its today as the copy time), and
     takes no cell from an active row. It is an ordinary archived project: the guest
     can restore or trash it. Every project of the seed has an icon with a drawing of
     its own, so none shows as Folder where the drawings are used: the board's icon where the old one had no
     drawing and the board draws that project, but for 디자인 and 행정 (user, 2026-12-26). A guest seeded
     before keeps what it has.

A real account gets no seed and starts with its system Nodes only (S10). From Phase 82 a guest that signs up for the first time
becomes the real account and keeps what the next section leaves.

When the caller's auth user no longer exists (the account was deleted while a
session was still open), `ensure_account()` cannot create the `accounts` row
and returns `rejected` with `account_missing`.

### Demo items at the first sign-up (from Phase 80)

Real-use DECISION "Visual stage bundle 10" (user, 2026-12-04 and 2027-01-01). From Phase 82 the first sign-up links the provider's identity to
the guest, so the user id, the rows and RLS stay (SPEC [Signing in from a guest](SPEC.md#signing-in-from-a-guest-from-phase-82)). The demo items that the visitor
never touched are then removed, once.

- **The mark.** The copy of the seed also writes, in the same transaction, one `internal.demo_marks` row: for every copied project, task and
  idea its new id and the md5 of its content. Columns that a move, a Favorite, a trash, a restore or an archive writes are no content.

  | Item | Its content |
  |---|---|
  | Project | title, icon, colour, deadline with its all-day flag |
  | Task | title, description, icon, priority, status, deadline with its all-day flag, and of each step its id, title, description, status and date with its all-day flag; not the order of the steps |
  | Idea | title, description, deadline and steps as a task's, since today's task window can open an idea by its address, and of each row its id and text; not whether the row is staged or placed, nor the order, nor its status (an idea only kept as done goes) |

  `past_deadline_dismissed` is no content. The list of columns is fixed with the marks: a column added later does not enter it for marks that exist, or every demo item would read as edited. A parent's deadline extended, a deadline pulled along
  and a status that follows the steps change content, so such an item stays.

  Comparing content, and not `mtime` or `version`, is needed: a project's `mtime` also moves when something enters or leaves it, and a
  row's `version` rises alike for an edit and for a stage, with no time beside it.
- **What stays:** an item whose content differs from its mark (edited; for an idea also a row added or deleted); everything that has no mark,
  since the visitor made it; and every project above something that stays. A task or an idea stays whole, with its steps, rows and candidates.
  A change that was taken back counts as none.
- **What goes:** every other marked item, in the order of [Hook 6](#6-cascade-hard-delete-permanent), wherever it is: on a Grid, in Trash or in the Archive.
  It is not moved to Trash and no backup holds it: a guest has none. The system Nodes are never touched. No rest of a kept item changes: no
  `mtime`, no `version`, no cell.
- **When.** `ensure_account()` does it after step 1, when the caller is not a guest and has a `demo_marks` row, and deletes that row in the same
  transaction; so a closed tab is caught up at the next entry, a second call finds nothing to do, and a guest's items are never cleared. What stays is chosen by a
  new statement after the locks are held, and every deleted id is in `changes`. Its answer
  gets `result.demo_cleared`, the number of projects, tasks and ideas removed, for SPEC's one toast; the key is missing when nothing was done.
- **No mark, nothing removed:** a guest seeded before Phase 80 has no row and keeps every item if it signs up.
- **The locks** are those of `restore_account()`, which also replaces rows across the whole account, so that a write of another tab waits or is refused.
- **`count_guest_items()`**, exposed and read-only, answers the number of projects, tasks and ideas that would stay, without the projects that stay only
  for what is in them, and 0 for an untouched guest. Both use one `internal` function for the rule, so the number that the visitor is told is
  the number that the sign-up would keep. A guest without marks gets `null`, since its edits cannot be told, and the app then asks without a number. It is owned by `griddo_writer`, since no client role reads the marks.
- **Expand:** until Phase 82 no account that is not a guest has a `demo_marks` row, so the deployed code never meets a clearing; the close counts such accounts, 0.

### Account deletion

`delete_my_account()` deletes the caller's own auth user, and the `user_id`
cascade deletes every row (S23, S42 (1)). Tests: it cannot delete another
account, and an account with a staged candidate can be deleted (S29).

Another open tab of the deleted account keeps a valid access token until it
expires. So `get_snapshot()`, the reconcile functions and every write function
reject a caller that has no `accounts` row with `account_missing` (user,
2026-10-22); the client then shows the account-deleted screen (SPEC) instead
of an empty Grid.

Fallback, if hosted Supabase refuses the dedicated role or its grant (user,
2026-10-22). Task 218 recorded the refusal on hosted Supabase (2026-10-24), so
this fallback is the implemented branch (Task 235), and the paragraphs above
describe the outcome once the cleanup has run: `delete_my_account()` runs as a write function, records
`accounts.deletion_requested_at` for the caller only, and the client signs out
at once. The daily cleanup job ([Guest cleanup](#guest-cleanup)) deletes the
auth user, and the cascade every row, within 24 hours. A deletion request is
final (user, 2026-10-22): until the cleanup runs, `ensure_account()`,
`get_snapshot()`, the reconcile functions and every write function reject that
account with `account_deleting`, so the data never reappears, not even in
another tab that refetches. A write that passed its account check just before
the request committed can still commit after it, since the check is an
unlocked read taken before the Grid locks; its rows are never read back,
because every read and `ensure_account()` reject the account, and the cleanup
deletes them with the rest (user, 2026-10-30). The client then shows the load-failure screen with
the deletion-in-progress reason and `Continue as guest` (SPEC), and signs out
to a new guest only from there.

**Grace period and cancel** (Phase 54; deletion grace Decisions 1–4, 7, 9;
user, 2026-11-04). From Phase 54 the request is no longer final:

- The cleanup deletes only requests older than 24 hours and stays a daily
  job, so an account goes 24 to 48 hours after its request. The copy promises
  only the guaranteed time, the request plus 24 hours.
- `public.cancel_account_deletion()`: `security definer`, owned by
  `griddo_writer`, EXECUTE for `authenticated`. It is the one write function
  that accepts an account with a deletion request. It takes the L0 Grid lock
  first, as `delete_my_account()` does (`ensure_account()` reads the request
  unlocked under L0, so a cancel serialized on L0 keeps the value it returns
  consistent), then locks the caller's
  `accounts` row `for update` and clears `deletion_requested_at`; with no
  request it changes nothing and returns `applied`. A caller whose account the
  cleanup has already deleted gets `account_missing`.
- `ensure_account()`'s `account_deleting` rejection adds
  `deletion_requested_at` and the server's current time (`server_now`), both
  epoch milliseconds; the deployed code ignores added fields (expand).
- After a cancel, a write that committed just after the request stays: the
  user made it and the whole account comes back (the 2026-10-30 race becomes
  expected behavior; no fix).
- Backups stay in R2 during the grace period, so a cancel brings them back too
  ([Account backup](#account-backup)).
- Tests: a cancel never touches another account; both orders of cancel and
  cleanup (a cancel that locked first leaves nothing to delete; a cancel that
  waits behind the cleanup gets `account_missing`); a request younger than 24
  hours survives the cleanup.

### Guest cleanup

`internal.cleanup_guests()` runs daily through `pg_cron` and deletes anonymous
auth users whose `last_visit_at` is more than 7 days old; the cascade removes
their rows (S10, S22, S42 (5)). A guest with an open tab stays: the hourly
`cleanup_expired_trash()` call records its visit. An anonymous auth user with
no `accounts` row (sign-in finished, `ensure_account()` never ran) has no
`last_visit_at`; the job deletes it 7 days after `auth.users.created_at`. This
covers the extra guest of two first-visit tabs (SPEC §Several tabs). Under the
account-deletion fallback the same job also deletes every account with a
deletion request (from Phase 54, a request older than 24 hours). The job
deletes one account at a time; an account that
deadlocks with a client write in flight is skipped and taken by the next run,
so one busy account never stops the others. From Phase 52 the job locks each
target's `accounts` row `for update` and checks again, on the locked row, that
the target still qualifies before it deletes the auth user (today its targets
come from one unlocked query); and for every deleted real account it inserts
an `internal.r2_deletions` row in the same transaction
([Account backup](#account-backup)). The
job is owned by `postgres`, the one role that can delete from `auth.users`.
Task 218 proved `pg_cron` on the free plan (off by default; the Task 238
migration enables it), so the S22 fallback, a scheduled GitHub Actions call,
is not used. Real accounts
are never deleted automatically (S23). **From Phase 80** (user, 2027-01-01) with one exception: an auth user who is no guest, has no `accounts` row,
and whose creation and last sign-in are both more than 7 days ago, someone who signed in and never entered. It is deleted one at a time, checked again under
its lock, as a guest without a row is; it has no data and no backup.

### Account backup

Phases 52 (backup) and 53 (restore), from the account-backup `DECISION.md`
and backup B1–B18. Signed-in OAuth accounts only; guests are never backed up.
Copies live outside Supabase in Cloudflare R2, written and read only by the
backup Edge Function (SPEC Architecture Decision 1, [Account
backup](SPEC.md#account-backup)).

**Objects.**

- An object is the gzip (level 1) of the `export_account()` value, streamed
  without parsing: every row of the five tables, active, trashed and archived,
  plus `format_version`, the export time (server clock) and the internal user
  id, as the top-level keys `format_version`, `exported_at`, `user_id` and
  `fingerprint` beside the five table keys. The provider's stable user ids live only in `identity.json` (below),
  since no backup function has a right in `auth` (Task 256 advisory review,
  2026-11-06). It holds no OAuth token or session, no device preference and
  no guest data.
- Keys: `accounts/<user_id>/YYYY-MM-DD.json.gz` (UTC date slot; another run on
  the same day overwrites that day's file),
  `accounts/<user_id>/pre-restore/<UTC time>.json.gz` (Phase 53) and
  `accounts/<user_id>/identity.json` with the account's providers and provider
  user ids. After a recovery into a new project the internal id changes; the
  owner's operations script finds the old key by provider user id and copies
  the objects to the new key.

**Fingerprint.** `internal.account_fingerprint(p_user_id)` is the md5 of each
of the five tables' rows (`md5(string_agg(t::text, ',' order by t.id))`),
combined by md5. `accounts` and `backup_status` are left out. Every write
changes it with no audit of what each write touches, Chunk edits included. An
expand migration that adds a column changes every fingerprint, so the next
scheduled run backs up every account once; this is expected.
**From Phase 62 each row is hashed without its `version`**
(`(to_jsonb(t) - 'version')::text`). `restore_account()` raises the `version`
of every row it writes above both the file's and the replaced row's, so with
`version` in it a restored account never has the fingerprint of the file it
came from, and the pre-restore skip below could never recognize it. Every
logical change still shows in another column; a change taken back leaves the
same content, which needs no new file and makes no restore wrong. The change of
rule changes every fingerprint once, as an added column does.

**Retention** (no R2 lifecycle rule for account backups):

- A run whose fingerprint matches the last backup writes no dated file,
  scheduled or `Back Up Now` alike; it records only the check. After the
  pre-upload check it reads `identity.json` and writes it again only when the
  providers or provider user ids differ or the file is missing, since linking
  a provider does not change the fingerprint (Task 257 finish review,
  2026-11-06).
- Pruning runs only right after a new file is written and counts files, not
  calendar days: it keeps the 7 latest files and, before them, the latest file
  of each of 4 ISO weeks before the week of the 7th latest file (an older file
  in that 7th file's own week is not kept; Task 257 review, 2026-11-06). An unchanged
  account never prunes, and at least one file always stays.
- Pre-restore files keep the 5 latest per account, outside the date slots.
- **Fingerprint on the file** (from Phase 62). Every file the function writes,
  dated and pre-restore alike, carries its own `fingerprint` key as object
  metadata (`x-amz-meta-fingerprint`), so a restore can tell which kept files
  hold the current state without reading them. A daily export whose key cannot
  be read is still written, without the metadata, and so never matches. An older
  file has none and never matches; its own `fingerprint` key follows the older rule, so it could not
  match either. After a recovery into a new project no copied file matches,
  since every row then has a new `user_id`: a save is made.

**Status** (`backup_status`):

- A run records its start first. A start with no result after 5 minutes is
  recorded as `interrupted` by the next run, a status read or the summary,
  since a function killed at a limit cannot record its own failure.
- Rule (backup B6): the `interrupted` threshold is at least the function's wall
  clock plus the longest statement timeout plus a margin (150 s + 30 s
  < 5 minutes on the free plan). On a paid plan (400 s) the threshold, the
  wall clock and SPEC's `EDGE_REQUEST_TIMEOUT_MS` change together.
- **From Phase 80** a run that has stored its dated file clears `last_fingerprint` at once, and `backup_finish()` writes the new one, so a run that fails in between never leaves an older fingerprint to compare with (Phase 62 mi-2).
- Status is judged from `last_checked_at`, an unchanged account included; the
  date shown is `last_file_at`. The scheduled run picks accounts by
  fingerprint, not by modification time, which would miss Chunk edits.
- An account that keeps failing is tried every day; the owner is alerted only
  when its state or failure reason changes.
- Rate limits, enforced in `backup_begin()` and `restore_begin()` under the
  row lock: `Back Up Now` once per 5 minutes and a restore once per 10 minutes
  per account, otherwise `rejected` with `rate_limited`; a run already in
  progress gives `already_running`. No storage cap.
- **Operation verdicts** (flow review G1). `Back Up Now` and a restore carry
  an id the client generates and never reuses. `backup_read_status()` judges
  that id on the server clock and returns one verdict: for a manual run,
  `running` (its start is younger than the `interrupted` threshold), its
  result, `interrupted`, `abandoned` (the run ended before it wrote anything,
  because the account has a deletion request) or `not_started` (another id is
  recorded); for a
  restore, judged from this account's staging row for that id first: its
  result (`not_started` for a row closed with reason `not_started`),
  `finishing` (no result and its start younger than 180 s) or `not_applied`
  (no result after 180 s); only when no such row exists does
  `backup_status.restore_id` decide: `expired` when it is that id (the row is
  gone: re-enter and read the account; flow review R2-W2), otherwise
  `not_started`, which closes the id (Backup functions,
  `backup_read_status()`). So a later restore never hides an earlier one's
  result, and a begin that arrives after a `not_started` verdict is refused
  (user, 2026-11-07). The client never compares a server timestamp with its
  own clock.
- **Guests** (flow review G2). The function refuses every JWT whose
  `is_anonymous` claim is true, before any read or write, so a guest never
  gets a status row or an object.

**What a backup holds** (from Phase 80; user, 2027-01-01). The function's mode `contents` takes a list name and its `etag`, and answers what the restore's question shows:
the five items edited last (kind, title, the project's icon and colour, `mtime`) and the numbers of projects, tasks and ideas.

- It reads and writes nothing else: no run, no status row, no rate limit of a restore. The user id comes from the verified JWT alone, a guest is refused, and the name is
  resolved by `resolveBackupName`, as for a restore, so no other account's file can be named.
- Counted are the items that a restore would bring to the Grids and the Ideas page: not in Trash, not archived, no system Node. The list takes its five from the same items by `mtime`, newest first, equal times by id.
- A file whose `etag` changed answers `backup_changed`, an old format `unsupported_format`, and one over the unpack limit or unreadable a failure. None of them stops a restore from being asked: the question then stands without the list.
- Titles go to the caller alone and into no log.

**Restore** (Phase 53; backup B5):

1. The function verifies the JWT, refuses a guest, and takes the user id
   from `sub`.
2. `restore_begin()` checks the rate limit and creates the staging row, so a
   refused restore uploads nothing and prunes nothing.
3. It exports the current account to a pre-restore file; if that upload
   fails, `restore_abort()` records it and the restore stops. **From Phase 62**
   it first compares the account's fingerprint (`backup_fingerprint()`) with
   the fingerprints on the account's kept files and writes no pre-restore file
   when one of them holds the same state (user, 2026-12-04): trying several
   backups in a row then does not push a "before" state that was just saved out
   of the 5 pre-restore files, as long as the files tried carry the metadata and
   nothing changes the account between the restores. **A file in the current UTC date's slot never counts**,
   since the next run of that day overwrites it and the state would be lost,
   **nor does an older daily file that the next prune would remove**: it counts
   only if `planPrune` still keeps it with today's and tomorrow's dates added,
   since today's file may be there already (all found at the bundle 3
   `/craft-docs`, 2026-12-24). When the fingerprint, the listing or a metadata
   read fails, when the comparison has no answer after 10 s (so that slow
   storage cannot use up the 140 s of step 5), or when no file matches, the save
   is made as before. A matched file keeps its own age: a state
   that only the oldest pre-restore file holds can go at the next save, and one
   that only a daily file holds goes when the daily retention removes that file
   (user, 2026-12-24). The skip is a saving, not a
   promise: whatever changes the account between two restores (the trash cleanup
   of items over 30 days old, a system Node hidden at the first entry after an
   old file) makes the next one save: the current state is always held, but each such save
   takes one of the 5 places.
4. It fetches and unzips the chosen backup and sets it with
   `restore_stage()`.
5. It calls `restore_account(p_restore_id, p_expected_fingerprint)` with the
   user's JWT: `security definer`, owned by `griddo_writer`, EXECUTE for
   `authenticated`, `set statement_timeout = '30s'`. Under RLS it reads only
   the caller's staging row; after the locks it computes the fingerprint
   again, and on a mismatch writes `account_changed` and changes nothing. It
   refuses an unsupported `format_version` with `unsupported_format`. Called
   140 s or more after the staging row's `created_at` (transaction time), it
   writes `not_applied` with reason `too_late` and changes nothing, so any
   `applied` commits before 180 s and a `not_applied` verdict stays true
   (user, 2026-11-07). Otherwise it replaces the whole account in one transaction. Every restored
   row takes the caller's user id; the payload's `user_id` values, top-level
   and per row, are neither used nor checked, because after a recovery into a
   new project the file holds the old internal id (Task 260 work-plan review,
   2026-11-07). Either way it
   writes `result` and `finished_at` into the staging row and clears its
   payload in the same transaction.

**The function's restore call** (Task 261; user, 2026-11-07).

- Request: `{ "mode": "restore", "restore_id": <uuid>, "file": <list name>,
  "etag": <the list entry's etag> }` with the user's JWT. `file` is a name from the backup list, `YYYY-MM-DD` for
  a date slot or `pre-restore/<UTC time>` (`YYYY-MM-DDTHH-MM-SSZ`) for a
  pre-restore file, never an object key: the function builds the key inside
  the caller's own prefix, so a body naming another account restores only the
  caller. The `etag` is the chosen list entry's: the function compares it with
  the `ETag` of the very GET that reads the file, and on a difference (a
  scheduled run, or `Back Up Now` in another tab, overwrote the day's slot
  after the list was read) stops with `restore_abort("backup_changed")` and
  reports `not_applied`, so a restore never applies a version the user did not
  choose (Task 261 finish review, 2026-11-07). A `user_id` in the body is ignored.
- A refusal before anything is staged (`not_eligible`, `account_missing`,
  `account_deleting`, `invalid_input`, `already_running`, `rate_limited`)
  answers `200` JSON `{ "status": "rejected", "rejection": { "code" } }`, as
  `Back Up Now` does. A bad body or token answers 400 or 401, a guest 403.
- Otherwise `200 text/event-stream`: `event: step` with `data: {"step":
  "saving" | "getting" | "applying"}` in that order (`saving` goes out right
  after `restore_begin()`, since the response headers leave with the first
  chunk), then one `event: result` whose data is the envelope vocabulary:
  `{"status":"applied"}`, `{"status":"not_applied","reason"?}` (the reason is
  only the function's own `restore_abort()` code, for example `upload_failed`,
  `backup_missing`, `backup_changed`, `backup_unreadable`, `restore_failed`),
  `{"status":"rejected","rejection":{"code"}}` (`account_changed`,
  `unsupported_format`, `account_missing`, `account_deleting`, `invalid_input`)
  or `{"status":"unconfirmed"}` (the function could not settle it: the client
  reads the verdict). A restore never depends on the stream: a client that
  drops changes nothing and the staging row decides (Task 261 measurement).
  A stream that ends with no `result` event (the worker was stopped at its
  wall clock, or the runtime stopped it after the client dropped) is an
  unknown outcome, the same as `unconfirmed`: the client reads the verdict.
- The function ends every stop short of `restore_account()` with
  `restore_abort()`, and its answer decides the result: it wrote the result,
  so `not_applied`; a result already existed, so the function reads the
  verdict once and reports it (a call that still committed reports `applied`).
  `restore_account()` is retried once on SQLSTATE `40P01` and never on another
  error. The expected fingerprint is the `fingerprint` key of the very export
  uploaded as the pre-restore file, read while the bytes stream by; when the
  save was skipped (from Phase 62), it is the `backup_fingerprint()` value that
  matched, so a write that lands in between still ends in `account_changed`.
  The `saving` step event goes out either way.
- The pre-restore file is `accounts/<user_id>/pre-restore/<UTC time>.json.gz`;
  after the upload the function keeps the 5 latest and the file this restore
  reads, even when that one is the oldest.
- `status` with neither `run_id` nor `restore_id` also returns `backups`: the
  list, newest first, `{ "name", "kind": "daily" | "pre_restore", "at": <epoch
  ms>, "size", "etag" }`, or `null` when the storage listing failed. From
  Phase 56 (Phase 53 mi-3) `at` comes from the file name, never from the
  object's last-modified time, which a copy to a new key resets: a daily
  file's date slot at 00:00 UTC, a pre-restore file's UTC time; the order
  follows `at`, then `name`. The field names stay, so a client that reads `at`
  keeps working (expand). `status` with `restore_id` returns the verdict
  (`restore_verdict`) and calls no storage, so the way out works while the
  storage is down.

- The outcome is read from that row through the operation verdict, never
  from elapsed time on the client: a `result` is the outcome; no `result` 180 s
  after the start (150 s wall clock plus the 30 s statement) is `not_applied`;
  no row while `backup_status.restore_id` is still this id is `expired` and
  the client re-enters; otherwise `not_started`, and the id is closed
  (Operation verdicts). The 180 s verdict holds because `restore_account()`
  refuses a call 140 s or more after the start. Phase 53's `expert` review confirms the staging row
  against writing the result to `backup_status`.
- Account isolation stays the S14 kind: RLS and `griddo_writer`; a browser that
  calls `restore_account()` directly can only apply what the server staged for
  it.
- No row limit is checked; an account above a limit keeps its rows
  ([Account limits](#account-limits)). A partial restore is never made.
- **What a file still holds archived on its own** (tasks, Scratches) is not brought back (from Phase 72; Hook 10, "No Bit
  archived on its own"); one that is in Trash comes back there, corrected. **From Phase 77** a Scratch that is `"complete"` there and not finished comes back open
  ([Hook 15](#15-scratch-archive-eligibility)), in the same write, so with no version of its own. For these files alone the restored account differs from the file, so the pre-restore skip does not
  recognize it and the next restore saves once more.
- Versions: every restored row gets `greatest(backup version, current
  version) + 1`, one increment for one logical change (Hook 12), and a Bit in Trash that Hook 10 corrects one more, so a stale
  tab's next revision-checked Inbox/Triage command on it conflicts. Ordinary
  writes stay last-write-wins with no expected version (S15): a stale tab on
  another device can still overwrite the fields it writes, as with any
  concurrent edit, and its next focus refetch shows the restored account (flow
  review W9). Accepted residual: a row changed once after the backup and then
  permanently deleted, held at exactly that version by a stale tab. Chunks have
  no version and stay last-write-wins.

**Format versions.** `format_version` starts at `1`, and the first
`restore_account()` accepts `1` only. An expand migration keeps the version: a
restore fills a missing key with the column default. `restore_account()`
names its columns, so an expand migration that adds a column also adds it
there (Phase 56: `nodes.favorite_order`; a file from before it restores with
no Favorites). A contract migration
raises it, and the same task writes one conversion from the previous version;
a restore refuses N−2 and older. A contract phase's close backs up every
account after its migrations and runs the periodic restore check once.

**Deleting R2 objects** (deletion grace Decision 5):

- Objects are deleted only from `internal.r2_deletions`, never because a key
  has no `accounts` row: after a recovery every old key has none.
- The daily summary processes rows older than one hour: it deletes everything
  under `accounts/<user_id>/` and then the row; a failure is retried the next
  day, and a row older than three days sends `/fail`.
- Right before an upload the function checks that the account exists and has
  no deletion request, so an upload in flight cannot leave an orphan.
- During the grace period the files stay. The dispatch skips the account and
  does not count it as `missing`; if a run already in flight meets the request
  at its pre-upload check, it records no result and ends with `abandoned`
  (`backup_finish()`), which only clears its start.

**Tests** (vitest database suites, through supabase-js `.rpc()` and HTTP
calls to the locally served function where REST behavior matters):

- `anon` and `authenticated` calling any backup function get
  `permission denied`; the `service_role` catalog test passes
  ([RLS and grants](#rls-and-grants)).
- `Back Up Now` naming another account in its body backs up only the caller
  or is refused; a status write for account A leaves account B's row
  unchanged; `restore_account()` cannot read another account's staging row.
- A REST call to `export_account()` that runs past 8 s passes with the 30 s
  setting and is cut at 8 s without it.
- Object tests write only under random user ids and delete their keys; files
  left after a reset never change a result; the 8 GB check sums recorded
  `stored_bytes`, not a bucket listing.
- With no Vault entry, `internal.dispatch_backup_summary()` sends nothing.
- A guest JWT gets a refusal and leaves no row and no object; a verdict read
  for another run or restore id never reports this one's result.

### Database tests

`pnpm test:db` runs Vitest against local Supabase with signed-in test users
(S20). Every phase that adds a table or function adds, for each one:

- cross-account cases: account A cannot read, write or delete account B's rows
  through any table or function (S14);
- the concurrency cases above (S30);
- the change-set match (S31);
- the ported DB test scenarios for its behavior, which serve as the answer key.

The suites also prove that no client role can call an internal function, that
an account with a staged candidate can be deleted (S29), that deleting a staged
source is refused (S18), and that the boundary-case table passes against both
Zod and the constraints (S33). The cell-picking cases (feedback F34): each
function that chooses a cell skips the passed reserved cells, rejects a
malformed list with `invalid_input`, and behaves as before with the default;
the demo seed and the fixture occupy no cell with `x` < 3 and `y` < 2. At the
close of a phase that changes SQL, the
Supabase database linter (Security Advisor) shows no new warning (S29).
Accepted warnings, recorded so that they do not read as new: one
`authenticated_security_definer_function_executable` for each client write
function (S14; user, 2026-10-24); lint 0012 on the six `app` tables, whose
policies apply to guests by design, and on `cron.job` and
`cron.job_run_details`, which no client role can reach without USAGE on `cron`;
and `auth_leaked_password_protection`, since Email sign-in is off and no
password exists (user, 2026-11-02). A warning that the backup phases add
(for example on `backup_status`, `restore_staging`, `internal.r2_deletions`
or the `net` schema of `pg_net`) is new: the close shows it to the user, who
accepts it here or has it fixed. Accepted at the Phase 53 close (user,
2026-11-08): `unused_index` (INFO, in the `--db-url` lint set) on
`app.restore_staging`'s `idx_restore_staging_user`, a table that is empty
between restores.

---

## Application Hooks

No database triggers (S13). Every side effect below runs inside the write function that causes it, in the same transaction, never in a component; the Dexie repository enforced them until Phase 46 removed it. Where a hook says `Date.now()`, the Postgres target uses the function's transaction time (S11).

### 1. mtime Cascade

When any of these actions occur, reset `mtime = Date.now()` on the affected item:

| Action | Updates mtime on |
|--------|-----------------|
| Edit title, description, or properties of a Node | That Node |
| Edit title, description, or properties of a Bit | That Bit |
| Complete or uncomplete a Chunk | Parent Bit **AND** parent Node (two-level cascade) |
| Add or remove a Chunk from a Bit | Parent Bit **AND** parent Node |
| Edit a Chunk's title or time | Parent Bit **AND** parent Node |
| Add or remove a child Node or Bit from a Node | That parent Node |
| Complete or uncomplete a Bit | That Bit **AND** parent Node |

**Does NOT reset mtime:** Opening/viewing an item, repositioning on the grid,
reordering Chunks (`reorder_chunks()` writes only `order`; user, 2026-10-25),
adding, removing or moving a Favorite (`set_favorite()` writes only
`favorite_order`; Phase 56).

The cascade stays one level, as above. A Node's **age** for aging is computed
at render time from the snapshot instead: the latest `mtime` of the Node and
of every live Node and Bit inside it, at any depth (Chunk edits reach it
through their Bit). No cascade is widened and no migration runs (P1-1 rule a;
see Key Queries, Aging state).

`mtime` cascades and monotonic `version` are separate. A direct durable
mutation of a Node/Bit advances its own version; a parent touched only because
a child changed keeps its prior version so reversible-child Undo can restore
parent eligibility. Scratch/row CAS never compares `mtime`.

### 2. Deadline Hierarchy Constraint

Hard rule: **a child's deadline/time cannot exceed its parent's deadline.** Enforced at these levels:

| Relationship | Constraint |
|-------------|------------|
| Node → Bit | `bit.deadline <= parentNode.deadline` (when both have deadlines) |
| Node → Node | the same, but only where scenario 1 says a Node is checked |
| Bit → Chunk | `chunk.time <= parentBit.deadline` (when both have values) |

**Enforcement scenarios:**

1. **Child scheduled past parent deadline** → Block the action. Surface modal: "Child cannot exceed parent's deadline. Update parent's deadline too? Yes/No."
   - Yes → Extend parent deadline to accommodate child.
   - No → Cancel the action. Child retains previous value.
   - In the Postgres target, Yes is one write: the child's update function takes the parent extension and writes both in one transaction.
   - From Phase 63 the functions that create take it too, and so does a Node's update. `p_extend_parent` is their last argument, and a call without it does what it did before, since the deployed code, open tabs and a rollback go on calling without it:

     | Function | Without it, or `false` | `true` |
     |---|---|---|
     | `create_bit()`, `create_node()` | a deadline later than the parent Node's is `rejected` with `deadline_exceeds_parent`, as before | the item is created and the parent Node gets its deadline |
     | `update_bit()` (since Phase 43) | the same, when the call changes the deadline or the parent | the Bit is changed and its Node, the new one when it moves, gets its deadline |
     | `update_node()` | left out (`null`): the parent's deadline is not looked at, as before (the breadcrumb's date, a move by drag); `false`: `rejected` with `deadline_exceeds_parent` when the call changes the deadline or the parent | the Node is changed and its parent Node, the new one when it moves, gets its deadline |

   - The extension sets the parent's `deadline` and `deadline_all_day` to the child's, raises the parent's `version` by one, and its complete row is in `changes`. With `true` and a deadline that fits, the parent is left alone but for Hook 1. A Node on Home has no parent and the argument does nothing there. `update_node()`, whose field edit locks only its own row, locks the parent with it when the argument is given with a `deadline` or `deadline_all_day` key, in one statement ordered by id ([Locks](#locks)); a Node that moved while the call waited has its lock set settled again, and the first locks are let go before the next try (from Phase 66 `update_bit()` does the same). A refusal with `deadline_exceeds_parent` returns the parent's present row in `changes`, for a field edit too, since the question names its date. A trashed or archived parent of an item that stays in it is extended like any other, as `update_bit()` does.
   - Only the direct parent is extended. When that makes it later than its own parent, nothing is refused and nothing asks: that parent is not read (user, 2026-12-24).
   - **Nodes** (user, 2026-12-24): a Node's deadline is held to its parent Node's when it is created, as before, and from Phase 65 when it is edited in its window. The breadcrumb's date, a move, a drop on a day of the Calendar and the 되돌리기 of a date cleared there do not check it.
   - **Bits on the Calendar** (from Phase 75; this rule from the start, until then only refused): a Bit dropped on a day later than its Node's deadline is asked about as in the windows, and yes is one call with `p_extend_parent`. What a drop does in every case: SPEC [Calendar](SPEC.md#calendar-from-phases-75-and-76), What a drop does.
   - The Calendar answer (`update_chunk()` extending the Bit) sets the Bit's `deadline_all_day` to the Chunk's `time_all_day` together with `deadline`. An extension that does not fit the Bit's Node is `rejected` with `deadline_exceeds_parent` (`table: "nodes"`), and nothing is written (user, 2026-10-25).

2. **Parent deadline moved earlier, or set for the first time** → What is inside and later than the new deadline stays as it is unless the caller pulls it along. No screen marks an item that is later than its parent (user, 2026-12-25; until then this scenario described a blurred overlay that nothing drew). From Phase 68 the windows ask, with one list and one answer (SPEC [The pulling window](SPEC.md#the-pulling-window-from-phase-68)); a drop on the Calendar asks nothing until Phase 75, and from then on with the same list and the same answer. The Undo of a cleared deadline asks nothing and pulls nothing (SPEC [Calendar](SPEC.md#calendar-from-phases-75-and-76), Clearing a date).

   - **One write.** From Phase 66 `update_node()` and `update_bit()` take `p_pull` as their last argument, default null: `{"nodes": [{id, deadline, deadline_all_day}], "bits": [{id, deadline, deadline_all_day}], "chunks": [{id, time, time_all_day}]}`, every key optional. `update_bit()` takes `chunks` only; another key there is `invalid_input`. The item, its parent when it is extended too, and every pulled record are written in one transaction or not at all. A call without the argument does what it did before, since the deployed code, open tabs and a rollback go on calling without it.
   - **The caller gives each new value,** since a pulled item keeps its time of day (user, 2026-12-25) and only the client knows the user's time zone: the new day with the item's own time, or all day when it was all day; when that is later than the deadline right above it, that deadline and its all-day flag.
   - **What is written:** an entry that, on the locked rows, is inside the item at any depth, live (neither it nor anything between is trashed or archived), not finished (a Bit by its `status`, a Chunk by its own), still later than the item's new deadline, and with its new value no later than the deadline of the record right above it as that stands after the call. Any other entry is left as it is and is no error: another tab moved, finished, pulled or deleted it, or the record above it, meanwhile. The same holds when another tab already gave the item this very deadline: the entries are written all the same. A call with entries always writes the item's own row, `version` and `mtime` included, also when nothing else on it changes or every entry is left (user, 2026-12-26). Whether a Node is complete is not checked, since it is computed; the caller leaves complete Nodes out.
   - **What is refused,** with `invalid_input` and nothing written: a list with entries in a call that leaves the item without a deadline; a malformed or repeated entry; an entry later than the item's new deadline. The first and the last return the item's present row in `changes`.
   - **After an unknown outcome** the call counts as written when the item's own row holds what was sent and no named entry is left that is live, unfinished, inside the item and later than its new deadline (user, 2026-12-26). Not every entry is asked to match, since the server may have left one as it was. Accepted limit: an entry that the server left because of the record right above it, or that was moved past the new deadline again, or came back from the Archive or the Trash, before the client read, reads as not written, and the failure is told.
   - **Versions and times.** The item is written as in a call without the argument, always with `version + 1` and `mtime`. Each pulled Node and Bit gets `version + 1` and `mtime`, and the parent of each gets `mtime` (Hooks 1 and 12); a pulled Chunk touches its Bit and its Node as an edited time does (Hook 1), does not recompute its status (Hook 3) and does not raise its version unless the Bit is pulled too or is the item itself. Every written row is in `changes`, and so is the present row of an entry that was left as it was, when there is one (user, 2026-12-26). No row is written twice in one call: the second write would check its foreign key again and so lock a parent that the call does not hold.
   - **Locks:** the item's Grid is not locked, since no cell changes, unless the same call also moves the item. A call with `p_pull` locks the Nodes (the item or its parent, the extended parent and, for a Node, every Node inside it) in one statement ordered by id, then the Bits by id, then the Chunks by id, checks what it really locked and settles the set again as Phase 63's edit does ([Locks](#locks)).
   - **Which items the windows offer** is the client's rule: down through the chain of what is later. A Bit or a Node directly inside, then what is directly inside a listed Node, and the Chunks of a listed Bit; so nothing inside a Node without a deadline, and no Chunk of a Bit without one (user, 2026-12-25).

3. **Chunk scheduled past its Bit's deadline** → `update_chunk()` with `p_extend_parent` moves the Bit's deadline in the same write (scenario 1), on the Calendar and, from Phase 68, in the task window. When the date is later than the deadline of the Bit's Node too, the call is `rejected` with `table: "nodes"`, as before: only the direct parent is extended.

### 3. Bit Auto-Completion

When a Chunk's status changes to `"complete"`:
1. Query all Chunks for the parent Bit.
2. If every Chunk has `status === "complete"` → set `bit.status = "complete"`.
3. Apply mtime cascade (Hook 1).

When a Chunk's status changes back to `"incomplete"`:
1. If parent Bit was `"complete"` → set `bit.status = "active"`.
2. Apply mtime cascade (Hook 1).

Sticky force-complete: when a Chunk is unchecked and its Bit is `"complete"`
with two or more Chunks now incomplete, the Bit was completed by hand and stays
`"complete"`; with one incomplete Chunk it was auto-completed and returns to
`"active"`.

Which writes recompute the Bit's status (user, 2026-10-25; the removed Dexie
store recomputed on every `updateChunk`, so a Chunk title edit or a reorder returns
a hand-completed Bit to `"active"`; this replaces that behavior):

- A Chunk status change, a Chunk create and a Chunk delete recompute it:
  every Chunk complete (at least one Chunk) → `"complete"`; on an uncheck the
  sticky rule above; a create → `"active"` (new work); a check or a delete
  never returns a `"complete"` Bit to `"active"`, so a hand-completed Bit
  stays `"complete"` (user, 2026-10-25; Dexie's
  `updateBitCompletionAndCascade` returned it to `"active"`); otherwise
  `"active"`.
- A Chunk title or time edit does not recompute it; it only touches `mtime`
  (Hook 1).
- `reorder_chunks()` writes only `order`: no status, no `mtime`, no version.
- From Phase 71 `update_chunk()` can write the order too (below); the order alone changes neither.
- The Bit's `version` advances only when its status changes (Hook 12). Every
  Chunk write function locks the parent Bit `for update` before it reads the
  sibling Chunks, so two concurrent checks of the last two incomplete Chunks
  end with the Bit `"complete"`.

#### A step's place with its date (Phase 71)

User, 2026-12-27. A Chunk that gets a date takes its place by time in its Bit (SPEC Bit Detail
Popup, "A step's place"). Until Phase 75 the app made two calls of it, `update_chunk()` and `reorder_chunks()`,
and when the second failed the date was new and the place old. Since Phase 71 `update_chunk()`
takes the place as its last argument, `p_place`, and writes both in one transaction or
neither. Where a step belongs is the client's rule and is not judged here.

- **The argument.** `p_place jsonb default null`: `{"after": "<Chunk id>"}` puts the Chunk right
  after that one, `{"after": null}` puts it first. Left out or null, a JSON `null` too, the order is not looked at
  and the call does what it did before, since the deployed code, open tabs and a rollback go on
  calling without it. It names one neighbour and not the whole order, so that a step which
  another tab added or deleted meanwhile does not refuse the date.
- **What is written.** The Chunk's fields as before, and `order` 0, 1, 2 … on the Bit's Chunks
  whose order changes, the Chunk's own in the same update as its fields. Every written Chunk
  is in `changes`. The present list is read by `order`, equal ones by id, as the client reads it.
- **A neighbour that is not there** (deleted, or a Chunk of another Bit or of another account): the
  date is written, the order stays as it is, and it is no error.
- **Refusals.** `invalid_input`, nothing written, for a `p_place` that is not an object with the one key
  `after`, for an `after` that is neither null nor an id, and for the Chunk's own id. A refused date
  (`deadline_exceeds_parent`) writes no order.
- **Versions and times.** As a time edit: `mtime` of the Bit and its Node, no status, the Bit's
  `version` only when it is extended. When nothing but the order changes, or nothing at all,
  the call is `reorder_chunks()`: `order` alone, no `mtime`.
- **Locks.** Those of `update_chunk()`, the Bit's Node and then the Bit, which every Chunk write
  takes; then, when the argument is given, the Bit's Chunks in one statement ordered by id, the
  Chunk itself among them.
- **The client.** `updateChunk()` of the `DataStore` gets the place as an option, given only with a date.
  From Phase 75 (Task 362) the option names the neighbour, or leaves it to the date (`{ by: "date", waiting }`): then it is
  chosen from the rows below the write, for what shows at once and again as the request goes out, and where no row moves `p_place` is left out.
  The date and the new order show together and are taken back together, also of two places on their
  way at once. After an unknown outcome the
  Chunk's own date decides, since both are one transaction, and its place too when the date is the one it had. Its first callers are the task window and a drop
  on the Calendar, in Phase 75: from then on no date of a Chunk is followed by a call of its own for the order, and the client chooses the
  neighbour as SPEC [Bit Detail Popup](SPEC.md#bit-detail-popup-modal--not-a-route), "A step's place", says.
- Tests: the argument left out, null, first, after each neighbour, already in place; a neighbour that is deleted,
  in another Bit and of another account; malformed values and the own id; with an extension of the
  Bit, refused and applied; an all-day and a timed date; a status change in the same call; a list with
  gaps and with equal orders; two calls on one Bit at once, and one against `reorder_chunks()`,
  `create_chunk()`, `delete_chunk()` and a trash of the Bit, in both orders; the change-set test;
  every call of the deployed code by its old arguments.

> **`scratchBreakdowns` exclusion:** Breakdown rows live in a dedicated store, not as Chunks — they do **not** participate in this hook. Placing/consuming breakdown rows never triggers Bit auto-completion.
> **From Phase 77** no Chunk write changes the `status` of a Scratch either (`internal.settle_bit()`): only Keep as done and Reopen do.

### 4. Cascade Soft-Delete (Trash)

System nodes (`systemRole !== null` — Inbox and Archive View) **cannot be soft-deleted / trashed**; the UI must not offer Trash for them. "Remove from grid" uses `hiddenFromGrid = true` instead. From Phase 60 the app offers neither "Remove from grid" nor "Show on Grid" and writes no `hiddenFromGrid` change; from Phase 62 `ensure_account()` keeps it true for every system Node and gives none a cell ([Account preparation](#account-preparation)). (Because hard-delete only happens from Trash, Hook 6 is therefore unreachable for system nodes. This mirrors the archive exclusion in Hook 10.)

When a **Node** is soft-deleted (`deletedAt = Date.now()`):
1. Recursively find all descendant Nodes (children, grandchildren, etc.).
2. Find all Bits whose `parentId` matches any of these Nodes.
3. Set `deletedAt = Date.now()` on all found Nodes and Bits, but for what stays in the Archive (below).
4. Chunks are implicitly trashed — no update needed (they become inaccessible via their trashed parent Bit).

When a **Bit** is soft-deleted:
1. Set `deletedAt = Date.now()` on the Bit only.
2. Chunks are implicitly trashed.

An Inbox-parented Scratch is trashed from the Inbox only through the
`Trash Scratch` command in the
[atomic command matrix](#atomic-command-matrix), which also removes its staged
candidates. Its Breakdown rows stay in `scratchBreakdowns` for restore. Trash
restore uses Hook 5, except that an Inbox-parented Bit is never relocated by
occupancy: it keeps its `x = 0, y = 0` sentinel (Hook 8 exemption) even when
other active Scratches exist. Restore recreates no candidate.

**From Phase 77** (user, 2027-01-01) a Scratch in Trash keeps its staged candidates. Example: of the six rows of 주말 여행
아이디어 four are staged; it is moved to Trash and restored, and the four are staged again, with the same ids, types and order.

- `trash_scratch()` writes the Scratch's `deletedAt` and `version` and the Inbox Node's `mtime`, and no row and no candidate. So
  `restore_bit()` brings all of it back as it stood, for the restore in Trash and for the Undo of the move alike; neither needs a
  function of its own.
- The Scratch's `mtime` stays too, which no restore ever changed: a done Scratch keeps its place among the done ones and the time at
  which it was finished.
- A candidate of a Scratch in Trash cannot be changed: every command refuses it. No screen reads it: the candidates are read for
  an open Scratch alone, and the client's read of one Scratch (`getStagedCandidates()`) answers none while it is in Trash. It counts toward no limit (no limit counts candidates).
- A permanent delete, Empty Trash and the cleanup after 30 days delete candidates, rows and Scratch in the order of Hook 6, as before. A backup holds
  them and its restore brings them back.
- A Scratch trashed before Phase 77 has lost its candidates, also in a backup; its rows come back as ordinary ones.
- The argument and the answer keep their shape, so the deployed code and open tabs go on: a submitted set is still compared, and a null one is not.

In the Postgres target `soft_delete_node()` of a system Node and
`soft_delete_bit()` of an Inbox Scratch return `rejected` with
`invalid_target` (user, 2026-10-25).

**What stays in the Archive** (from Phase 69; user, 2026-12-26). Example: 집안일 on Home
holds the project 이사, which was archived on its own. Until Phase 69 a trash of 집안일
takes 이사 along, and 30 days later it is deleted for good.

- A Node inside that was [archived on its own](#10-archive-cascade) is not trashed, and
  neither is anything below it: the walk stops there. It keeps its `parentId`, cell,
  level, `archivedAt` and `version`, and is not in `changes`. The same holds when the
  trashed Node is itself archived: what was archived with it goes along, what was
  archived on its own stays.
- The walk goes on through a Node that is already in Trash, so a Node archived on its
  own below that one stays too.
- A **Bit** archived on its own goes along as before, since a Bit cannot stand on Home.
  From Phase 72 none is left (Hook 10, "No Bit archived on its own").
- A trashed Node may therefore hold an archived one that is not in Trash. It never holds
  a live one.
- **What had gone along before** is put back once, by the migration: every Node that this
  rule would have kept (archived on its own, before it was trashed, with the `deletedAt`
  of its parent), with everything below it that has the same `deletedAt`, leaves Trash
  with `version + 1` and no `mtime`. It is counted on production before the migration and
  the count is shown to the user; with none, nothing is written.
- **Accepted limit:** a backup made before the migration holds 이사 in Trash, and its
  restore brings that state back; 이사 then goes with 집안일 at the end of its 30 days
  unless 집안일 is restored first. Such a backup has no last day: the retention counts
  files, not days, and an account in which nothing changes never prunes
  ([Account backup](#account-backup), Retention), so it can be kept for much longer than
  five weeks.

### 5. Cascade Restore

When a **Node** is restored (`deletedAt = null`):
1. If the Node's `parentId` points to another trashed Node → auto-restore the parent chain (no orphans). Each auto-restored Node uses BFS nearest-empty-cell placement if its original `(x, y)` is occupied. From Phase 69 each comes back alone, and the walk up can stop sooner (below).
2. Restore all descendant Nodes and Bits that were trashed in the same cascade operation.
3. For each restored item: if original `(x, y)` is occupied → BFS nearest-empty-cell from original position.

When a **Bit** is restored (`deletedAt = null`):
1. If parent Node is trashed → auto-restore parent Node (and its parent chain if needed).
2. If original `(x, y)` is occupied → BFS nearest-empty-cell.

In the Postgres target only ancestors in the same lifecycle state are restored
automatically, each with its own same-window members. A restore that would
make an item live under an archived parent returns `rejected` with
`parent_inactive`; a Bit or a Node that is also archived returns to the archive
instead, so its restore is applied (user, 2026-10-25). An item that the functions
wrote is always in the second case: `archive_node()` stamps what is already in Trash
inside its Node too (Hook 10), so a task trashed first, whose project is archived
later, is restored into that project in the Archive (confirmed, user, 2026-12-26).

**From Phase 69** (T-3, user, 2026-11-11; the rest user, 2026-12-26):

- **Siblings stay.** The restore of an item inside a trashed Node brings back the trashed
  Nodes above it, each alone, and what is inside the item itself by the 5-second window
  as before. An item inside comes back only when every item between it and the restored
  Node comes back too or is not in Trash. What else those Nodes hold stays in Trash with
  its own `deletedAt`. Until then each Node above brings its own window's members, siblings
  included.
- **Only as far up as needed.** The walk up starts at the item, stops at the first Node
  that is not in Trash, and does not go above a Node that was
  [archived on its own](#10-archive-cascade), since such a Node needs no parent out of
  Trash. So with 집안일 and 이사 both in Trash, 이사 goes back to the Archive and 집안일
  stays in Trash; and the restore of a task inside 이사, while 이사 is in the Archive and
  집안일 in Trash, leaves 집안일 where it is.
- **No cell for what goes to the Archive.** An item that is still archived after its
  restore keeps its cell and takes none, so a full Grid cannot refuse it. One that
  comes back live takes its own cell or the nearest free one, as before.
- **The Undo of a move** (user, 2026-12-27). Example: 이사 is sent to Trash, then 집안일; the
  Undo of 이사 brings 집안일 back alone, and `restore_node()` of a live 집안일 writes nothing.
  So the Undo of a Node's move is a function of its own, `undo_trash_node(p_id, p_deleted_at)`,
  called with the Node and the `deletedAt` that the move gave it. In one transaction it
  brings back everything of that move that is still in Trash and still inside the Node, whether
  the Node is live or not, or nothing with `grid_full`: the Node as a restore does, and what is inside it when it
  went to Trash at that time or within the 5 seconds before it, so that the order in which
  several Undos are pressed does not matter. A Node, or an item inside it, that was sent to Trash
  again later stays there with what it holds; for the Node itself that is `applied` with no
  write. Each Node that gets something back and did not come back itself gets `mtime`. A
  system Node is `invalid_target`, no time or one below 0 is `invalid_input`; the other refusals are those of
  `restore_node()`. The Undo of a Bit stays `restore_bit()`.

**The Undo of a restore** (from Phase 72; user, 2026-12-29). Example: 영수증 스캔 has 13 days left in
Trash, inside 영수증, inside 연말정산. Its restore brings the two projects back alone. The Undo puts all three
back with 13 days left, so that a later restore of 연말정산 still brings its other items. A new move to Trash
could not do that: it gives today's time, and the 5-second window would then take the three apart from the rest.

- **What a restore changed.** `restore_node()`, `restore_bit()` and `unarchive_node()` answer one key more in
  `result`, `undo`, when they wrote something: `{ state: "trash" | "archive", id, nodes, bits }`, with one entry for
  each item that came back, as it stood before: `id`, `parent_id`, `deleted_at`, `archived_at`, `x`, `y`; an item that stays in Trash
  and lost only its `archivedAt` is one too. A row that got only `mtime` or a new level has no entry. Deployed code does not read the key.
- **`undo_restore(p_undo)`** takes that value back as it was given, in one transaction, for both states. It
  checks its shape and its times (a time of the named state on every entry, none of 0 or below or in the future; a cell of the Grid; no id twice; an entry for `id`), otherwise
  `invalid_input`; a system Node is `invalid_target`. With `state: "archive"` the `id` is a Node, otherwise `invalid_input`, and a
  Bit whose Node goes back keeps a time within 5 seconds of its Node's and gets that of its Node otherwise, whatever its entry says and also when it was
  archived by itself meanwhile, so that none is archived on its own. A system Node in any entry is `invalid_target` too. An entry that is gone, or is another account's, is left out;
  when the item `id` itself is, the answer is `not_found`.
- **What goes back:** the item `id` with everything inside it, as a move to Trash (Hook 4) or an archive (Hook 10)
  takes it. From the Archive that is the topmost Node that came back. An entry gets its own former time. Everything else in
  there, made or moved in meanwhile, goes along as the move or the archive would take it, with the time of the nearest item
  above it that goes back, so it comes back with that one later: to Trash whatever is not in Trash yet, also what is in the
  Archive with its project, but never a Node archived on its own or what is below it; to the Archive whatever has no
  `archivedAt`, also what is in Trash. An item that was sent to Trash meanwhile keeps that `deletedAt`. A Node that was
  archived on its own meanwhile stays as it is, with what is below it, also when it has an entry, for both states. An entry that stood in the
  Archive before the restore already goes back to Trash with its project, also when it was archived on its own there. An entry that was moved
  out meanwhile stays where it is.
- **The Nodes above** that a restore from Trash brought back go back too, from the lowest up, each only when everything
  left in it is in Trash or belongs to a Node archived on its own: a second item restored into the same project, or a new one,
  keeps the project, in a Grid or in the Archive. Once the second restore is undone as well, the project stays, empty, since that Undo does
  not name it.
- **Nothing to do.** When the item `id` is not as the restore left it any more (for Trash: not in Trash, and with the `archivedAt`
  of its entry; for the Archive: neither archived nor in Trash), the answer is `applied` with no write. So a second call changes nothing.
- **Place.** An entry that is still in the same Node gets its former cell back, since nothing in Trash or in the Archive
  takes one. A Node that had gone to Home from the Archive gets its former parent back when that Node still exists, is not inside it and leaves
  room for its levels; otherwise it has no parent, level 0 and the cell (0, 0), as in Hook 6. The levels below follow.
- **The rest is as in Hooks 4 and 10:** a Node that is sent leaves the [Favorites](#favorites); a Scratch loses its staged
  candidates and keeps its rows (from Phase 77 it keeps both, Hook 4); one `version + 1` for each row written; `mtime` on the live Node that the item leaves. It
  cannot be refused for room, since it takes no cell.
- An item whose 30 days ended meanwhile is deleted by the next cleanup, as it would have been, but for a project that holds a task sent to
  Trash meanwhile: it waits for that one ([Hook 6](#6-cascade-hard-delete-permanent)).

### 6. Cascade Hard-Delete (Permanent)

When a Node or Bit is permanently deleted from trash:
1. **Node:** Delete the Node, all descendant Nodes, all descendant Bits, and all Chunks belonging to those Bits, but for what stays in the Archive (from Phase 69, below).
2. **Bit:** Delete the Bit and all its Chunks.

If a permanent-delete closure still owns Scratch Breakdown sources and their
staged candidates, delete the candidates and then the sources in the same
planned aggregate transaction (the candidate's foreign key refuses the other
order). A candidate cannot lack its source (S18).

In the Postgres target the delete order is staged candidates, Scratch
Breakdowns, Chunks, Bits, Nodes, and each surviving parent Node gets `mtime`
(version kept). `hard_delete_node()` and `hard_delete_bit()` of a live item or
a system Node return `rejected` with `invalid_target`; no orphan state exists,
so there is no `integrity_cleanup_required` result. `empty_trash()` and
`cleanup_expired_trash()` return the deleted Node and Bit counts in `result`
and the deleted ids in `changes` (user, 2026-10-25).

**What stays in the Archive** (from Phase 69; user, 2026-12-26). `hard_delete_node()`,
`empty_trash()` and `cleanup_expired_trash()` delete no Node that is archived and not in
Trash, and nothing below one; a trashed item below it is deleted by its own date or by
Empty Trash, as any other. Whatever is in Trash itself goes with its Node as before, also
when it is archived, but for the cleanup's own rule below.

- When the Node above it is deleted, the one that stays loses its parent: `parentId` null,
  level 0 and the Nodes below it one level under their own parent, and the cell (0, 0), so
  that its restore finds the first free cell of Home's left half (Hook 11). It takes no
  cell while it is archived. Each Node written gets `version + 1` and its row is in
  `changes`. Losing the parent gives it no `mtime`; it still gets one, as any surviving
  parent, when something directly inside it is deleted in the same call.
- **The cleanup goes by each item's own date** (user, 2026-12-26). A project can be sent to Trash from the
  Archive later than the project above it, which was not possible before. When the one
  above has had its 30 days and the one inside has not, `cleanup_expired_trash()` takes
  the inner one out in the same way (no parent, level 0, cell (0, 0)) and leaves it in
  Trash, with what went to Trash with it, until its own 30 days are over. `hard_delete_node()`
  of the outer one and `empty_trash()` delete it, since they are asked for what is in
  Trash.
- **A task's own date counts too** (from Phase 72; user, 2027-01-01). Example: 이사 has 2 days left in Trash and is restored; its
  task 메모 is sent to Trash, with 30 days of its own; the Undo of the restore gives 이사 its 2 days back (Hook 5). Until this
  rule 메모 would go with 이사 after 2 days. `cleanup_expired_trash()` leaves a project in Trash as long as a Bit directly inside it is in
  Trash and has not had its 30 days; whatever else in it has had them goes by its own date. A project above does not wait for
  it: when that one goes, the one that waits is taken out as in the point before. `hard_delete_node()` and `empty_trash()`
  delete both, as they do there.
- This and Hook 4 land in one migration: Hook 4 alone would let the cleanup delete a
  project that the Archive still shows.

### 7. Trash Auto-Cleanup

Items with `deletedAt` older than 30 days are permanently deleted (Hook 6). Check on app startup and periodically during usage. The client triggers it at startup and hourly, as today; in the Postgres target it calls `cleanup_expired_trash()`, which deletes the caller's expired items in one transaction (S18) and records the visit in `accounts.last_visit_at`, so a guest with an open tab is not cleaned up.

### 8. Grid Cell Uniqueness

Before inserting or moving a Node/Bit to `(parentId, x, y)`:
1. Query both `nodes` and `bits` stores for active items at that cell.
2. If occupied → reject the operation (or trigger BFS auto-placement).
3. **Exception:** Bits whose `parentId` is the Inbox system Node ("Scratch") are exempt — they use the `x = 0, y = 0` sentinel and are not subject to cell uniqueness. The Triage layout orders them by `createdAt`.

In the Postgres target the write function runs this check after taking the Grid lock ([Locks](#locks), S30) and returns `rejected` with `cell_taken` for a taken cell. A parent-change move (a drop on a Node or a breadcrumb drop) picks its cell on the client from the snapshot, nearest empty cell first as `findNearestEmptyCell` does today (a Bit moved in its edit window as a new one is placed: SPEC Quick Capture, Placement; Phase 65), and the server refuses a taken one (S43 (3)).

From Phase 72 `update_bit()` refuses a new `parent_id` for a Bit that is in the Archive, in Trash too or not, with `invalid_target`
and its row (user, 2027-01-01). Example: 이사 is archived in one window while a second one still shows it and moves its task 이사 업체 비교
to another project. Until then the task went there and stayed archived, on its own (Hook 10).

Node structure rules in `update_node()` (user, 2026-10-23; today the client
sends no `level` on a move and nothing guards system Nodes, so these replace
that behavior):

- `level` is server-derived and not accepted in the changes: a parent change
  sets the moved Node to the new parent's level + 1 (0 at L0) and each
  descendant Node to its own parent's level + 1. A descendant whose `level`
  changes gets `version + 1` and no `mtime`, and is returned in `changes`.
- `rejected` with `invalid_target` for: a move into the Node itself or its own
  subtree; a move after which any Node of the moved subtree would be below
  level 2; a move into a system Node (Inbox or Archive); a parent change of a
  system Node (system Nodes stay at L0); `hidden_from_grid` set on a
  non-system Node.
- Showing a hidden system Node (`hidden_from_grid` to false) ignores any `x`
  and `y` in the changes and picks the cell with `internal.pick_free_cell`
  (first free L0 cell in row-major order outside the reserved cells); with no
  free cell it returns `rejected` with `grid_full`. No current client sends it
  (Phase 60); the function keeps accepting it for a tab opened before that
  release, and `ensure_account()` hides the Node again at the next entry (from
  Phase 62). A later contract removes this case.

### 9. Bit-to-Node Promotion

This hook applies only to ordinary, non-Scratch Bits. A Bit whose parent Node
has `systemRole: "inbox"` is a Scratch and **cannot** be promoted to a Node,
regardless of whether it currently has Breakdown rows, staged candidates, or
Chunks. The repository rejects that identity before allocating result IDs or
writing any Node, Bit, Chunk, Breakdown or candidate record.

Scratch uses the dedicated `scratchBreakdowns` store rather than Chunk reuse,
so Hook 9's Chunk-to-child-Bit expansion has no defined Scratch meaning. The
rejection does not delete or migrate Breakdown rows or candidates, and data
presence never enables or disables the rule.

When a Bit is promoted to a Node:
1. Create a new Node with the Bit's `title` and `deadline`, and from Phase 66 the default icon `Cells` (until then the Bit's `icon`, which has no project drawing and shows as Folder; user, 2026-12-25). Assign default `color`. Set `level = parentNode.level + 1` (same level as the Bit's grid position).
2. For each Chunk in the Bit: create a new Bit inside the new Node. Map `chunk.title` → `bit.title`, `chunk.time` → `bit.deadline`, `chunk.timeAllDay` → `bit.deadlineAllDay`. Auto-place via BFS.
3. Delete the original Bit and its Chunks.

In the Postgres target (`promote_bit_to_node()`, user, 2026-10-25): the new
Node takes the Bit's cell; each Chunk, in `order`, becomes a Bit with its
status and description carried, placed in the first free cell in row-major
order outside the reserved cells ([Cell picking](#internal-functions));
the server generates every new id and returns the new Node's id in
`result.id`. The account limits apply to the counts after the call (Nodes
+ 1; Bits + Chunks − 1). A trashed or archived Bit, or a Node that would be
below level 2, is `invalid_target`; an inactive parent is `parent_inactive`;
Chunks that do not fit are `grid_full`; each writes nothing. A Bit title over
the Node limit (100) fails with the CHECK error (S16); Task 227 stops the
client from offering Promote for it.

### 10. Archive Cascade

System nodes (`systemRole !== null`) **cannot** be archived — the UI must not offer "Archive" for them.

When a **Node** is archived:
1. Create one shared timestamp: `const archiveTimestamp = Date.now()`.
2. Set `archivedAt = archiveTimestamp` on the Node and on every descendant Node and Bit whose `archivedAt` is null (same cascade pattern as Hook 4; trashed descendants included). An independently archived descendant keeps its own `archivedAt`, so it stays archived when the root is unarchived (user, 2026-10-25; Dexie overwrote it). The single shared timestamp lets restore identify cascade members.
3. Chunks become inaccessible via the archived parent Bit (no update needed).

**Archived on its own** (the term of Hooks 4, 5, 6 and 11, from Phase 69): a Node with an
`archivedAt` that has no parent, or whose parent is not archived, or was archived more
than 5 seconds before or after it (the window of Hook 11).

When a **Bit** is archived:
1. Set `archivedAt = Date.now()` on the Bit.

From Phase 69 `archive_node()` and `archive_bit()` of an item that is in Trash return
`rejected` with `invalid_target`, its row in `changes`, and nothing is written: another
tab had trashed it, and until then the call says `applied` while the item stays in Trash
(user, 2026-12-26). `archive_node()` also takes what it sends out of the
[Favorites](#favorites).

For Inbox/Triage Scratch Archive, the generic Bit path is wrapped by the
`Archive Scratch` command: exact eligibility is checked in the same
transaction and the Scratch's `version` increments. Archive is not hard
delete; `scratchBreakdowns` and any history required for restore remain.
In the Postgres target `archive_node()` of a system Node and `archive_bit()`
of an Inbox Scratch return `rejected` with `invalid_target`, and
`unarchive_bit()` of an Inbox Scratch keeps its `x = 0, y = 0` sentinel.

**No Bit archived on its own** (from Phase 72; user, 2026-12-29). A Bit in the Archive belongs to its Node: it has an
`archivedAt` only when its Node has one, no more than 5 seconds apart (the window of Hook 11). A Bit that does not, a
task archived by itself before Phase 60 or a Scratch archived in the Inbox, has no place on the new Archive screen.
One `internal` function settles them, for one account or for all:

- one that is not in Trash is deleted with its Chunks, or its candidates and Breakdown rows, in the order of Hook 6;
- one that is in Trash stays there and gets the `archivedAt` of its Node, null when the Node has none, with
  `version + 1`, so that its restore puts it where it can be seen;
- no Node is touched, no Bit that was archived with its Node, and no `mtime`.

It runs once for every account in the migration, under the table locks that the repair of Hook 4 takes, and
`restore_account()` calls it for the caller after the rows are in, in the same transaction, so that an old backup brings none
back ([Account backup](#account-backup), Restore). A second run changes nothing. The numbers of the run on production are
written down at the close and not asked about (user, 2026-12-29), but for what stops the close and asks (user, 2027-01-01):

- a task to be deleted that was archived since Phase 60 went live (2026-12-23 13:52 UTC);
- an idea to be deleted that was archived since 2026-12-30 00:00 in Korea (2026-12-29 15:00 UTC), after the approval;
- a task to be deleted whose `archivedAt` is that of a project of its account to the millisecond: it was archived with it and
  moved out since (Hook 8); one whose project was restored or deleted since is not found this way;
- a Bit whose `archivedAt` is 1 to 5,000 ms from its Node's, which the function leaves (the limit below);
- anything to delete at all while there are two or more backup targets, since the approval is for the user's own account.

**Accepted limits** (user, 2027-01-01). A restore of an old backup deletes without a word an idea archived since 2026-12-30,
and a task that was archived with its project and moved out of it before Phase 72. And a task archived by itself at most
5 seconds before its project, with the project above archived at most 5 seconds after that, stays archived in a live project when
the topmost is restored, since a restore measures from that one (Phase 72 mi-3).

Every function of Hooks 4 to 6 and 10 to 11 keeps the rule on
its own. Until Phase 73 is deployed the Ideas page can still archive a Scratch, and until their contract `archive_bit()` and the
Scratch Archive command stay callable by an old tab: the first DB phase that is opened after Phase 73 is deployed runs the function once more, after the same count
and the same questions, and removes those commands (PROMOTION_MAP §3.10b). That is **Phase 80**, which waits for that deploy; Phase 77 is not it (user, 2027-01-01).

Completion never triggers this hook — archive is a manual lifecycle action and completion stays purely computed (see nodes/bits Completion notes). Completed-but-unarchived items remain on the grid.

### 11. Archive Restore

Uses the same ±5-second timestamp-window approach as trash restore (`isWithinRestoreWindow`).

When a **Node** is restored:
1. Find descendants whose `archivedAt` is within ±5s of this Node's `archivedAt`.
2. Set `archivedAt = null` on matched descendants only — items independently archived before the cascade stay archived.
3. If original `(x, y)` is occupied → BFS auto-placement; from Phase 69 the first free cell of the left half (below).

When a **Bit** is restored:
1. If the parent Node is archived → restore the parent chain (same window rule).
2. If original `(x, y)` is occupied → BFS auto-placement.

**From Phase 69** (mockup DECISION "Archive, R18", user, 2026-11-14; user, 2026-12-26):

- **Cell.** A Node goes back to its own cell when that is free, otherwise to the first free
  cell of its Grid's left half in reading order, then of the right half; with none,
  `grid_full` and nothing is written. A Bit keeps the nearest free cell: the left half is
  the Nodes' half. Nodes are placed before Bits, from the top down, by row then column; of
  two archived items that share a cell, the first takes it.
- **The walk up** starts at the item and takes the archived Nodes above it up to and
  including the first one that was [archived on its own](#10-archive-cascade); it never
  takes one that is in Trash. So what was archived together with a Node still brings that
  Node and its window's members out with it, as before, and a Node archived on its own
  leaves an archived Node above it in the Archive (until then that one came out too).
  Each Node of the walk brings the members of its own window, also when it came back
  with the one above it.
- **To Home:** when the parent of the topmost Node of the walk is in the Archive or in
  Trash, that Node goes to Home, to the first free cell of its left half whatever its own
  cell was, with `parentId` null, level 0 and the Nodes below it one level under their own
  parent (each `version + 1`, once, and in `changes`). The Node above is not touched, and
  when it is restored later the other stays on Home.
- **A Bit** still brings its archived Node out with it, also when the Bit was archived on its
  own; that Node then follows the walk as if its own restore had been asked for. A Bit
  archived on its own under a Node that is in Trash, archived or not, is refused with
  `parent_inactive`; no function makes that state.
- **What is in Trash** inside a restored Node loses its `archivedAt` by the window, as
  before, stays in Trash and takes no cell. An item below it that is **not** in Trash
  stays archived whatever its time, since it would come back live under a Node in Trash:
  a project archived on its own whose parent was trashed, both within 5 seconds of the
  archive of a Node above them. Nothing below a Node that stays archived loses its
  `archivedAt` either, as before.
- **An item that is itself in Trash** is refused by `unarchive_node()` and
  `unarchive_bit()` with `invalid_target`, its row in `changes`, and nothing is written
  (user, 2026-12-26). This replaces the mirror rule of 2026-10-25, by which its
  `archivedAt` was cleared while it stayed in Trash.

**The Undo of an archive** (from Phase 72; user, 2026-12-31). Example: 이사 inside 집안일 is archived, then 집안일.
`unarchive_node()` of 이사 would send it to Home, since its project is in the Archive (above). Its Undo is a function of
its own, `undo_archive_node(p_id, p_archived_at)`, called with the Node and the `archivedAt` that the archive gave it:

- It brings back the Node with what was archived at that time or within the 5 seconds before it, and every archived Node above
  it up to the first live one, each with the members of its own window, as a restore of that Node does. So 집안일 comes back
  whole, with 이사 in its own place. No Bit is left archived under a live Node.
- When the topmost of them, or 이사 itself with no archived project above, stands in a project that is in Trash, that one goes to
  Home, as a restore does.
- Cells are those of a restore from the Archive: its own, else the first free one of the left half, then of the right half.
  All of it or nothing, with `grid_full`.
- A Node that is live already, or was archived again later, is `applied` with no write. One in Trash is `invalid_target`, with its
  row. No time or one below 0 is `invalid_input`; the other refusals are those of `unarchive_node()`.
- The Favorites do not come back.
- `result.went_home` is the id of the Node that went to Home, the topmost of them, or null. It can be 집안일 with 이사 inside it.

### Scratch Bit Permanent Deletion

When a Scratch Bit is hard-deleted (after trash retention or explicit purge),
all associated candidates and then their `scratchBreakdowns` rows are
hard-deleted in the same planned aggregate transaction. **Archiving**
a Scratch Bit does not trigger either cleanup — archived Scratch retains its
breakdown history for a potential restore.

### 12. Monotonic Version / CAS

- New Nodes, Bits, Scratch Breakdown rows, and staged candidates start at
  `version = 1`; the v4 migration backfills legacy rows to `1`.
- Scratch title and Breakdown content/order saves require exact
  `expectedVersion` and a saveable lifecycle inside the write transaction.
  The write and increment to `expectedVersion + 1` commit together.
- Breakdown Add/Delete increments the owning Scratch Bit version. Stage/
  Unstage and placement/Undo increments the surviving source row version even
  when its text is unchanged. These aggregate/lifecycle increments are the
  durable evidence that prevents Add→Delete and Stage→Unstage ABA from being
  mistaken for an operation that never ran.
- All direct durable lifecycle mutations of these records use the same
  monotonic increment discipline so a stale editor cannot pass after an
  external archive, consume, restore, or direct mutation. Candidate
  existence is additionally checked for row Save/Delete.
- Stale comparison rejects the write and returns current value, version, and
  lifecycle. `use mine` is a new conditional save against the latest version
  the user acknowledged; `use latest` performs no write.
- Reload/reconnect fetches the authoritative entity. Intended value at the
  next version is success; unchanged base value/version is not-applied/Retry;
  anything else is conflict or lifecycle invalidation. There is no
  last-write-wins fallback.

### 13. Staged Candidate Integrity

Stage, Unstage, Change staged type (Phase 58), staged-source Save/Delete,
placement, Undo and Trash Scratch transact over `bits`, `scratchBreakdowns`
and `stagedCandidates` as their command requires.
The repository enforces:

1. candidate `scratchBitId` equals the source row owner (in the Postgres target
   also held by the composite foreign key);
2. source is unconsumed and its Scratch is active when Stage/placement, and
   from Phase 77 Unstage, needs it;
3. unique `sourceBreakdownId` is checked by the database constraint and in
   transaction-time validation;
4. staged-source Edit/Delete rejects without auto-unstage, edit propagation,
   or candidate cascade;
5. source staged presentation is derived only from candidate existence; and
6. a candidate cannot lose its source (the foreign key refuses deleting a
   staged source, S18), and a normal candidate query never renders an
   unresolved source miss as a valid card; and
7. until Phase 77, Trash Scratch removes exactly the confirmed candidate set as a planned
   lifecycle cascade and leaves no candidate owned by an inactive Scratch. From Phase 77 it
   leaves them (Hook 4), no command changes one whose Scratch is not open, and a done or
   archived Scratch has none.

### 14. Inbox/Triage Atomic Operations

Add, Save, Delete, Stage, Unstage, Change staged type (Phase 58),
staged/direct placement, Undo, Scratch Archive, Trash Scratch and, from Phase 77, Keep as done and Reopen use the
[Repository Operation Contract](#repository-operation-contract).
Their transaction result is the only success authority. Components may show
pending projections but may not optimistically clear/remove source truth,
create a second operation, or compensate one side after a partial error.

### 15. Scratch Archive Eligibility

From Phase 73 no screen archives a Scratch (user, 2026-11-14 and 2026-12-31); the command stays until its contract (PROMOTION_MAP
§3.10b). The rule itself stays: from Phase 77 it is when a Scratch can be **kept as done** (user, 2026-11-14 and 2027-01-01).

**Done** (from Phase 77). A Scratch kept as done has `status: "complete"`; it is no new data. It takes no other change until it is
reopened. Its `mtime` is the time at which it was finished, since nothing on the Ideas page changes it meanwhile (a date given to it on a
Calendar of before Phase 75, or a step, would); the done ones are sorted by it, the newest first. At the deploy of Phase 77 every Scratch that is `"complete"` becomes `"active"` once, with `version + 1`, since no screen can reopen one
yet; an ordinary Bit is not touched.

**No other way to it** (Phase 77). Today's Calendar lists ideas among the tasks and opens the task window on them, whose circle sends a `status`. `update_bit()`
leaves the `status` of a Scratch as it is: its other fields are written, and with the status alone the answer is `applied` with the row and no write, so that the deployed code sees no
error. Otherwise an idea could be locked there with no screen that says why. `restore_account()` judges a Scratch of the file that is `"complete"` by its rows and candidates alone, in Trash or not: without a placed row, with an
open one or with a candidate it becomes `"active"`, otherwise it stays done.

Durable eligibility for a selected Scratch is:

```text
Scratch exists and deletedAt == null and archivedAt == null
AND count(rows WHERE consumedAt != null) >= 1
AND count(rows WHERE consumedAt == null) == 0
AND count(stagedCandidates WHERE scratchBitId == Scratch.id
          AND lifecycle == "staged") == 0
```

The explicit consumed-row count prevents vacuous empty-`every()` eligibility.
All-staged and all-deleted-without-consumption Scratches are ineligible;
consumed rows plus deletion of remaining active rows may be eligible. A
non-empty Add draft and an open/dirty/saving/conflicted/reconciling Scratch
title editor are page-local blockers: they do not alter the persisted formula,
but the operation coordinator must recheck them immediately before dispatch
and must not invoke Archive while either exists. The repository transaction
then independently revalidates the full durable formula and Scratch version
before setting `archivedAt`.

---

## Key Queries

In the Postgres target these queries run in memory over the account snapshot
(S19); the patterns stay and the index hints applied to the former Dexie store only.
Trash auto-cleanup and the reconciliation queries run inside database
functions.

> **Lifecycle filter (archive sweep):** Every "active items" query below must filter `archivedAt = null` **in addition to** `deletedAt = null`. L0 grid rendering must also exclude `hiddenFromGrid = true`. Applies to: Active grid contents, Node completion check, All calendar items, Items pool, Deadline urgency, Global urgency, Text search, Grid occupancy, Aging state. Trash queries (Trashed items, Trash auto-cleanup) continue to key off `deletedAt` only.

| Query | Used by | Stores | Pattern |
|-------|---------|--------|---------|
| Active grid contents | Grid view (any level) | `nodes`, `bits` | Filter both stores by `parentId = X` AND `deletedAt = null` AND `archivedAt = null`. L0 also excludes `hiddenFromGrid = true`. Combine results. Use compound index `[parentId, deletedAt, archivedAt]` |
| Chunks for Bit (ordered) | Bit detail popup | `chunks` | Filter by `parentId = bitId`, sort by `order` ASC. Use compound index `[parentId, order]` |
| Node completion check | Aging (Phase 55); from Phase 73 the suggestion to archive; from Phase 67 the project card, with its progress: how many of the counted items are complete, of how many (an empty Node shows no number) | `nodes`, `bits` (snapshot) | The direct live Nodes and Bits of the Node (`parentId = nodeId` AND `deletedAt = null` AND `archivedAt = null`). Complete when there is at least one counted item and every one is complete: a Bit by `status = "complete"`, a child Node by this rule; an empty child Node (no counted items: no live items, or only empty Nodes) is left out. A level 0 Node never completes ([nodes, Completion](#nodes)) |
| All calendar items | Calendar:Weekly / Monthly | `nodes`, `bits`, `chunks` | **Nodes:** filter `deletedAt = null` AND `archivedAt = null` AND `deadline != null`, system Nodes left out, level 0 included (user, 2026-12-25; from Phase 67). **Bits:** filter `deletedAt = null` AND `archivedAt = null` AND `deadline != null`, sort by `deadline`. **Chunks:** filter `time != null`, join with non-deleted, non-archived parent Bits. From Phase 75 a Scratch (a Bit whose parent is the Inbox Node) is left out with its Chunks, whatever date it has; the date stays stored (user, 2026-12-27). A week begins on Sunday. The order inside a day is SPEC's ([Calendar](SPEC.md#calendar-from-phases-75-and-76)). The month takes every day it draws, those of the neighbouring months too, for all three (user, 2026-12-26). Use `idx_bits_deadline`, `idx_chunks_time` |
| Left list (Calendar) | Calendar's left list; until Phase 76 its two pools | `nodes`, `bits`, `chunks` | Until Phase 75: all active Bits + all Chunks with active parents, deadline items first (by priority rank, then deadline). **From Phase 75** (user, 2026-12-27 and 2026-12-31), over the active items, system Nodes, Scratches and the Chunks of both left out: **Past:** the Nodes and Bits whose level is `overdue` (Deadline urgency), by deadline, the earliest first. **Projects:** the children of a Node, or of Home, by row, then column. **Tasks:** the open Bits that are not in Past, those with a deadline first, by its moment (an all-day one at the end of its day), equal ones by priority rank; then those without one, in the order of their Nodes as the Projects read and in a Node by row, then column. Inside a Node that was gone into the same order holds for its direct Bits, those in Past among them. Each Bit has its incomplete Chunks by `order`. **Finished** Bits are counted apart and stand at the end when they are shown. **Search:** the titles of Nodes, Bits and Chunks by the rule of Text search, finished ones too; a Chunk's match is shown under its Bit |
| Trashed items | Trash zone | `nodes`, `bits` | Filter `deletedAt != null`. Group by top-level trashed Node (the Node whose parent is NOT trashed). Show child counts. **From Phase 74** with `chunks` and `scratchBreakdowns`: every item whose parent is not in Trash (live, in the Archive, or the Inbox) is a row of the list, Nodes, Bits and Scratches in one order by `deletedAt`; what is inside a Node is its tree at every depth over items in Trash alone, siblings by row, then column. An item inside is "deleted earlier" when a restore of the topmost Node would not bring it back (Hook 5, the 5-second window), and is counted all the same; steps are not counted. An item with an `archivedAt` of its own came from the Archive. **The day it is deleted for good** is 30 days after its `deletedAt`; for a Node, 30 days after the latest `deletedAt` among its own and those of the Bits directly inside it that are in Trash, since the cleanup waits for them ([Hook 6](#6-cascade-hard-delete-permanent); user, 2027-01-01). The days left count to that day. The order of the list goes by the item's own `deletedAt` |
| Archived projects | The Archive screen (from Phase 73) | `nodes`, `bits`, `chunks` | A cover is a Node that is [archived on its own](#10-archive-cascade) and not in Trash, system Nodes left out. Its contents are what its restore would bring back live (Hook 11): the Nodes and Bits below it within the 5-second window, none in Trash, none under a Node archived on its own, which has a cover itself; Chunks by their Bit. Siblings: Nodes first, then Bits, each by row, then column. Counts are taken over these, at every depth (Completion: [nodes](#nodes)). Search: the titles of the Node, of its Nodes and Bits, and of their Chunks, by the rule of Text search |
| Deadline urgency | Grid cards, the Ideas page's map cards, the task window's parent deadline, Global urgency | `nodes`, `bits` | From Phase 67 (mockup DECISION "Urgency levels change", user, 2026-11-13). Counted in local calendar days from today to the item's own deadline: 8 or more, none; 7 to 4, `near`; 3 to 0, `soon`; past (an all-day deadline at the end of its day, a timed one at its time), `overdue`. A complete Bit (R11) and a Node whose counted items are all complete (user, 2026-12-25) have none: a complete Node, and a level 0 Node with at least one counted item and every one complete, which is still not complete itself ([nodes, Completion](#nodes)); its past deadline shows as a plain date. A Node's card tells its own deadline only, never one inside it. |
| Global urgency | Calendar icon notification dot | `bits`, `nodes` | Scan all active items (`deletedAt = null` AND `archivedAt = null`) with deadlines across all stores, leaving out complete Bits (R11, Phase 55: a complete Bit has no urgency anywhere) and, from Phase 67, Nodes whose counted items are all complete, level 0 included (Deadline urgency above). Level 0 Nodes count otherwise, system Nodes never (user, 2026-12-25; from Phase 67), and from Phase 75 no Scratch (user, 2026-12-27). Find the most urgent item. Return its urgency level |
| Text search | The launcher (until Phase 61 the Search overlay) | `nodes`, `bits`, `chunks` | Client-side filter: iterate all active items (`deletedAt = null` AND `archivedAt = null`; Chunks via non-deleted, non-archived parents), match `title` against search term (case-insensitive substring; from Phase 61 spaces do not count on either side, so 우유사기 finds 우유 사기; user, 2026-12-24). Return with type, parent path, deadline. From Phase 61 (P3-2, P3-4) system Nodes are left out (their stored titles, `Inbox` and `Archive`, are not their names on screen) and a Scratch (an active Bit whose parent is the Inbox Node) is its own type, not a Bit as until then; each group sorts the titles that hold the term as it was typed first, then those found with spaces aside (user, 2026-12-24), in both the ones that start with it first, ties by the latest `mtime` (a Chunk by its Bit's `mtime`, then its `order`) |
| Recently edited | The launcher's empty input and its parent list (Phase 61) | `nodes`, `bits` | Active ordinary Nodes, Bits and Scratch by `mtime` DESC, the first 5; the parent list, active Nodes a new item may go into, the first 3. On equal `mtime` the item inside comes before the Node or Bit it touched (Hook 1), then `id`. Chunks are left out: they store no `mtime`, and an edited Chunk brings up its Bit |
| Grid occupancy | BFS auto-placement and dialog create placement (`create-placement.ts`) | `nodes`, `bits` | Filter both stores by `parentId = X` AND `deletedAt = null` AND `archivedAt = null`. Collect all `(x, y)` pairs into an occupied-cells set |
| Aging state | Grid cards, and the Inbox Explorer cards that reuse them as today (not Calendar, search or Trash; P1-1 rule e) | `nodes`, `bits` (snapshot) | Operates on grid-visible items only (`deletedAt = null` AND `archivedAt = null`; L0 also `hiddenFromGrid = false`). No aging state (shown fresh) for: a system Node (`systemRole !== null`; stabilization ST09); an item with its own `deadline`, ahead or past (the deadline signal takes over; P1-1 rule c and the 2026-11-19 aging pause); a complete Bit or a complete Node (Node completion check above; rule b); a Node without its own deadline whose live open items directly in its Grid are at least one and all have their own deadline ahead (waiting, not forgotten; complete items are not open, an empty child Node is left out, a child Node waits only by its own deadline; user, 2026-12-12). Otherwise the age is the Bit's `mtime`, or for a Node the latest `mtime` of the Node and every live Node and Bit inside it at any depth (rule a). Compute whole days, `floor((now - age) / 86400000)` with the time the screen is drawn with (SPEC Architecture Decision 6). Apply: 0–6 = Fresh, 7–13 = Stagnant, 14+ = Neglected (rule d; was 0–5 / 6–11 / 12+). Moving or opening an item never changes its age (rule e) |
| Trash auto-cleanup | App startup / periodic | `nodes`, `bits` | Filter `deletedAt != null` AND `deletedAt < Date.now() - (30 * 86400000)`; from Phase 72 not a Node with a Bit directly inside it in Trash that is not one (Hook 6, "A task's own date counts too"). Permanently delete matches (Hook 6); in the target, inside `cleanup_expired_trash()` |
| Breakdown rows for Scratch | Breakdown, CAS, placement, Archive | `scratchBreakdowns` | Filter `scratchBitId = X`. Display sort: `createdAt` DESC/ASC, then `order`, then stable `id`; lifecycle projections filter/derive active, staged, or consumed. Use `[scratchBitId, createdAt]` or `scratchBitId` |
| Staged candidates for Scratch/type | Staging and remote reconciliation | `stagedCandidates`, `scratchBreakdowns` | Filter `scratchBitId = X`, `lifecycle = "staged"`, optionally `resultType`; sort `createdAt` DESC then `id`; join `sourceBreakdownId` to the authoritative row and never use candidate-local display text |
| Candidate by source | Stage uniqueness and staged-source guards | `stagedCandidates` | Unique lookup by `sourceBreakdownId`. Presence derives staged state and blocks source Edit/Delete; absence restores stage eligibility when the row remains active |
| Scratches of the Ideas page (from Phase 78) | The Ideas page's list, the sidebar's badge | `bits` | The active Bits of the Inbox Node. **Open:** `status = "active"`, by `createdAt` in the chosen direction. **Done** (Phase 79): `status = "complete"`, by `mtime` DESC, then `id`. The badge counts the open ones (Phase 79). Search: both, by title |
| Archive eligibility (from Phase 77: when a Scratch can be kept as done) | Completion and Archive transaction | `bits`, `scratchBreakdowns`, `stagedCandidates` | Read the active Scratch, require consumed count ≥ 1, unconsumed count = 0, and staged count = 0. Do not implement as `rows.every(...)` without the explicit consumed guard. Re-run inside Archive transaction |
| CAS entity reload | Scratch/row/candidate reconcile | `bits`, `scratchBreakdowns`, `stagedCandidates` | Primary-key read returns value, lifecycle, and monotonic version. Compare exact expected precondition versus complete intended postcondition; never compare `mtime` |
| Operation reconciliation | Add/Delete/Stage/Unstage/placement/Undo/Archive/Trash Scratch | Command-specific authoritative stores | Query the stable record/result/candidate/source IDs and the surviving Scratch/row expected/next versions listed in the command matrix. Classify complete precondition, complete postcondition, or conflict; inverse operations advance the surviving revision, so there is no ABA-based Retry and no general operation-log lookup |

---

## Dexie Migration Target

> **Removed in Phase 46.** Phase 23 installed this v4 target; the SaaS
> conversion discarded local IndexedDB data (S04), and Phase 46 removed the
> implementation together with `settings` and `candidateOrphanAuditEvents`. The
> section below stays as a historical record.

The current database remains v3 until implementation work is separately
approved. The canonical implementation target is **Dexie version 4**, declared
after the existing v1, v2, and v3 definitions so Dexie runs every earlier
upgrade in order for older databases.

The affected v4 store/index declarations are:

```typescript
this.version(4)
  .stores({
    nodes:
      "id,parentId,deletedAt,[parentId+deletedAt],level,systemRole,archivedAt,[parentId+deletedAt+archivedAt]",
    bits:
      "id,parentId,deletedAt,[parentId+deletedAt],status,deadline,[parentId+status],archivedAt,[parentId+deletedAt+archivedAt]",
    scratchBreakdowns:
      "id,scratchBitId,[scratchBitId+order],[scratchBitId+createdAt]",
    stagedCandidates:
      "id,&sourceBreakdownId,scratchBitId,lifecycle,[scratchBitId+lifecycle],[scratchBitId+resultType+createdAt]",
    candidateOrphanAuditEvents:
      "id,&candidateId,sourceBreakdownId,scratchBitId,occurredAt,[scratchBitId+occurredAt]",
  })
  .upgrade(/* one atomic v4 backfill + validation transaction */);
```

`version` is deliberately not an IndexedDB index; CAS reads by primary key.
`chunks` and `settings` retain their prior declarations and data. Migration
ordering and behavior are:

1. Preserve the v3 upgrade exactly: it creates `scratchBreakdowns` and
   backfills the existing archive/system-node fields before v4 runs.
2. Dexie installs the v4 candidate/integrity-audit stores and affected
   indexes. Both `stagedCandidates` and `candidateOrphanAuditEvents` start
   empty. Do not infer durable candidates or historical orphan events from
   Zustand/page-memory labels, consumed rows, title equality, drafts, or any
   other session projection.
3. In the same v4 upgrade transaction, set missing `Node.version`,
   `Bit.version`, and `ScratchBreakdown.version` to `1`. Preserve any existing
   integer version ≥ 1; never derive it from `mtime` or a timestamp.
4. Reconcile the existing canonical/default gap by setting missing
   `pastDeadlineDismissed` on legacy Nodes/Bits to `false`. Preserve existing
   booleans. Preserve all existing IDs, titles/content, orders, `createdAt`,
   `mtime`, `consumedAt`, `deletedAt`, and `archivedAt` values exactly.
5. Validate every backfilled Node, Bit, and Scratch Breakdown against the
   target Zod shape and validate that each Breakdown owner resolves to an
   Inbox-parented Scratch Bit. Validation checks the known target fields while
   preserving tolerated unknown legacy fields (for example the documented
   orphaned Node `description`); it does not silently strip or rewrite them.
6. If a required legacy value/reference is invalid, or a required timestamp,
   ID, content value, or owner is missing, throw a structured migration error
   and abort v4. The upgrade transaction rolls back and the database remains
   at v3. Do not delete, quarantine, invent UUIDs/timestamps/content, mark rows
   consumed, or manufacture a candidate to make validation pass.

After v4, every create/write is parsed at the Zod write boundary. Reads remain
trusted under the existing architecture because the one-time migration has
validated legacy rows and repository writes validate new rows.

---

## Durable / Non-Durable Ownership Boundary

Durable product truth is limited to the existing entities, their monotonic
versions and `stagedCandidates`, plus the `accounts` row (visit time and seed
marker), all in Postgres in the target. The client's account snapshot is a
disposable cache, never a source of truth (S07). The following remain outside
the database and domain truth: selected Scratch, Pool
expanded/collapsed and manual
reopen exceptions, Pool/Explorer queries and scroll, Add/Edit base snapshots
and drafts, pending/deleting/reconciling presentation, placement/type/result
title drafts, remote-arrival counters, archive overlay open/Cancel state,
newly-placed markers/pinning, and Undo availability/dependency projections.
Only the minimal reload identity descriptor specified above may cross a forced
reload, and it contains no product payload or queued mutation (it goes with the Ideas page's Archive in Phase 73). Device
preferences (color theme, Inbox sorts, from Phase 50 the last selected
Scratch, feedback F27, and from Phase 73 the Archive's layout, sort and reading view) stay in browser storage per device (S11),
as does the list of projects for which this device has shown the suggestion to archive (Phase 73).

This document owns data and operation semantics only. It does not select copy,
layout, color, animation, focus-surface appearance, or another visual fallback
for `VQ-01`–`VQ-12`. Their approved recipe prerequisites remain user/phase
owned, and exact implementation files beyond the current schema/DataStore/
IndexedDB and reactive-hook boundaries remain future planning work.

---

## Schema Gate

### SCHEMA-GATE-01 — Orphan-cleanup audit owner (resolved in draft)

**Status:** Resolved by canonical derivation; pending approval with the rest of
this SCHEMA amendment.

The selected decision already requires a confirmed orphan candidate to be
removed atomically **and** leave a durable event containing cause, candidate
ID, source Breakdown ID, and event time. `LAND-SCHEMA-CANDIDATE` delegates its
exact owner/shape to this document, so no new product-policy choice is needed.
The narrow append-only `CandidateOrphanAuditEvent` /
`candidateOrphanAuditEvents` contract above is that owner. It adds Scratch ID
for repository diagnosis, applies no automatic retention in v4, and is written
only by repository integrity cleanup in the same transaction as candidate
deletion.

This resolution does not repurpose `settings`, does not audit planned
aggregate deletion, and does not create an operation-log, journal, outbox, or
offline queue. The remaining user action is approval or revision of the
complete proposed SCHEMA amendment; SPEC derivation remains blocked until that
document gate passes.

**Superseded (SaaS S18, 2026-10-22):** the audit owner is removed together
with the confirmed-orphan command; see
[candidateOrphanAuditEvents (removed)](#candidateorphanauditevents-removed).
