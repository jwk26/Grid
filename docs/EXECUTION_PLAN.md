# griddo Inbox/Triage Implementation Execution Plan

Execution plan mode: scaled

> **Current authority — 2026-10-03:** the targeted amendment and complete
> document/flow chain are accepted under the six
> `Craft_Docs.inbox-triage-theme-realization-*.json` receipts in
> [docs/receipts](receipts/).
> Their exact committed artifact hashes own approval; original Draft headings
> in other approval-time snapshots do not override those receipts.
> **Phase state:** Phases 23–31 are completed/archive-only under their respective
> Final Close transactions; Phase 34 closed through `/end-phase 34` (2026-10-15). Phase 31 closes accepted Task 163 and bounded
> technical corrections, not eight-theme visual completion. Its actual
> publication/main-sync proof is owned by
> [Final Close Phase 31](issues/Final_Close_Phase_31.json).
> **Task state:** Tasks 101–163 and 105A retain explicit user acceptance.
> Tasks 164–165 are historical, unaccepted `[ ]` transfer records.
> Tasks 166–172 and 171A are accepted `[x]` and Phase 34 is closed; Tasks
> 209–212 are accepted `[x]` and Phase 41 is closed (2026-10-16); Tasks
> 173–179 and repair Tasks 176A and 179A are accepted `[x]` and Phase 35 is
> closed (2026-10-20); Tasks 241–244 are accepted `[x]` and Phase 49 is closed
> (2026-10-24); Tasks 213–218 are accepted `[x]` and Phase 42 is closed
> (2026-10-25); Tasks 219–220 are accepted `[x]` and Phase 43 is closed
> (2026-10-25); Tasks 221–224 are accepted `[x]` and Phase 44 is closed
> (2026-10-26); Tasks 225–229 are accepted `[x]` and Phase 45 is closed
> (2026-10-29); Task 230 is accepted `[x]` and Phase 46 is closed
> (2026-10-30); Tasks 231–234 are accepted `[x]` and Phase 47 is closed
> (2026-10-30); Tasks 245–250 and repair Task 245A are accepted `[x]` and
> Phase 50 is closed (2026-10-31); Tasks 251–254 are accepted `[x]` and Phase
> 51 is closed (2026-11-05); Tasks 255–259 are accepted `[x]` and Phase 52 is
> closed (2026-11-07); Tasks 260–264 are accepted `[x]` and Phase 53 is
> closed (2026-11-09); Tasks 180–208 and Phases 36–40 are retired as
> superseded (feedback F28, promotion ②), their text in
> [the retired-phases archive](execution-plan/archive/phases-36-40-retired.md).
> Phases 32–33 remain reserved.
> **SaaS conversion (2026-10-22):** Phases 42–48, Tasks 213–240, from the
> [SaaS DECISION](brainstorming/2026-10-21-saas-conversion/DECISION.md)
> (promotion ①). See [SaaS Conversion — Phases 42–48](#saas-conversion--phases-4248).
> **Feedback lane (2026-10-22):** Phases 49–50, Tasks 241–250, from the
> [feedback DECISION](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
> (promotion ②). Phase 49 runs beside Phases 42–44 and closes before Phase 45;
> Phase 50 follows Phase 45 and runs beside Phases 46–48 (F33). See
> [Feedback Lane — Phases 49–50](#feedback-lane--phases-4950).
> **Stabilization (2026-11-04):** Phase 51, Tasks 251–254, app lane, from the
> [stabilization DECISION](brainstorming/2026-11-04-stabilization-pass/DECISION.md)
> ST01–ST38. It ran beside the account-backup DB lane and closed on
> 2026-11-05. See [Phase 51 — Completed / Archived](#phase-51--completed--archived).
> **Account backup (2026-11-05):** Phases 52–54, Tasks 255–266, `db` lane,
> from the [account-backup DECISION](brainstorming/2026-11-01-account-backup/DECISION.md)
> and the [deletion-grace DECISION](brainstorming/2026-10-31-account-deletion-grace-period/DECISION.md)
> under the backup [PROMOTION_MAP](brainstorming/2026-11-01-account-backup/PROMOTION_MAP.md).
> Phase 52 closed on 2026-11-07 and Phase 53 on 2026-11-09; 54 waits for
> 53. See [Account Backup — Phases 52–54](#account-backup--phases-5254).
> **Visual stage (2026-12-14):** bundle 1 is Phases 57–58 (Tasks 277–284;
> Phase 59 with Task 276 only for an applying high or critical Next.js
> advisory), from the visual stage
> [promotion map](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md),
> which plans the rest of the stage one bundle at a time. See
> [Visual Stage Bundle 1 — Phases 57–58](#visual-stage-bundle-1--phases-5758).
> **Phase 41 hotfix (2026-10-15):** Scratch Trash and post-Phase-34 Inbox
> corrections, Tasks 209–212, from
> [DECISION](brainstorming/2026-10-15-scratch-trash-hotfix/DECISION.md). It
> runs before Phase 35.
> **Workflow:** from Task 171, tasks run under the lightweight workflow in
> [WORKFLOW.md](WORKFLOW.md) (`/run-phase`, `/run-task`, `/end-phase`).
> Planning approval and technical gates never grant visual acceptance.
> Phase 30 and original Task 163 acceptance records are unchanged.
## Goal

Implement the approved Inbox/Triage workspace as one production component tree with a validated Dexie v4 model, monotonic revisions, real all-or-nothing transactions, durable candidates, lifetime-correct UI state, dedicated Explorer search, pointer placement, source-aware Undo, guarded Archive recovery, and source-backed theme presentation (four themes since feedback F28) without inventing any unresolved visual or content decision.

## Historical Execution Plan Approval Receipt — 2026-07-28

- **Gate:** the complete clean-room execution graph in this document.
- **User disposition:** approved on 2026-07-28 after Ultra clean-context
  derivation and consolidated review.
- **Approved artifact:** content commit
  `c9a2112f8554026510ac1135cfb7c3243d337151`, containing the exact
  pre-receipt `docs/EXECUTION_PLAN.md` whose SHA-256 is
  `052ca15b137fbbc3e9f89d926b4afd0a8eef60c08aa135985f005e6c944eb9db`.
- **Approved scope:** active Phases 23–31, open Tasks 101–165, reserved Phases
  32–33, next numbers Phase 34 / Task 166, fourteen Decision-prerequisite
  receipts for twelve VQs, and the declared writer/mutex and evidence rules.
- **Supersession:** the prior open Phase 23–33 / Task 101–154 planning graph is
  wholly superseded; none of its task meanings remains independently active.
- **Preserved boundary:** all task markers remain open. This receipt does not
  onboard `run-phase`, `run-task`, or `end-phase`, authorize code or Git
  lifecycle work, resolve any `VQ-*`, or mark implementation complete.
- **Historical next legal action at that approval:** derive a fresh flow review from this approved plan and
  the approved canonical authority chain, then stop at its user gate.

## Architecture

The DataStore/Dexie repository owns durable truth, Zod write validation, complete atomic postconditions, and reconciliation. Reactive hooks project repository truth into the UI; app-session, mounted-page, forced-reload, and device-preference state remain with their canonical lifetime owners. Components compose semantic roles and interactions but do not sequence repository writes, persist candidates, reuse global Search for Explorer, or branch on theme ID.

Phase grouping is organizational, never a blanket dependency chain. Each task names its exact prerequisites. Decision-prerequisite tasks block only their listed receipt edge; unrelated data, headless behavior, and source-backed UI remain independently schedulable.

## Original Clean-Room Provenance — Historical Foundation

This proposal was derived only from:

- `AGENTS.md` (removed 2026-10-15);
- historical `docs/CODEX_WORKFLOW_ADAPTER.md` at the approved
  `c9a2112f8554026510ac1135cfb7c3243d337151` planning commit (removed with the
  Codex workflow; not a current pointer);
- the approved [`PROMOTION_MAP.md`](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/PROMOTION_MAP.md);
- [`docs/SCHEMA.md`](SCHEMA.md), including its completed 2026-07-28 grid-dimension correction receipt at `07bef1e`, [`docs/SPEC.md`](SPEC.md), [`docs/DESIGN_TOKENS.md`](DESIGN_TOKENS.md), and [`docs/PLANNING_STANDARD.md`](PLANNING_STANDARD.md);
- the approved [`Inbox/Triage visual recipe index`](recipes/inbox-triage-visual-recipe-index.md) and exactly these nine approved recipes:
  1. [`Shell and section chrome`](recipes/inbox-triage-shell-section-chrome-visual-recipe.md);
  2. [`Scratch Pool`](recipes/inbox-triage-scratch-pool-visual-recipe.md);
  3. [`Selected Scratch Context`](recipes/inbox-triage-selected-scratch-context-visual-recipe.md);
  4. [`Breakdown rows and empty states`](recipes/inbox-triage-breakdown-row-empty-visual-recipe.md);
  5. [`Staging`](recipes/inbox-triage-staging-visual-recipe.md);
  6. [`Grid Explorer`](recipes/inbox-triage-grid-explorer-visual-recipe.md);
  7. [`Placement affordances`](recipes/inbox-triage-placement-affordances-visual-recipe.md);
  8. [`Newly placed and Undo`](recipes/inbox-triage-newly-placed-undo-visual-recipe.md);
  9. [`Archive completion`](recipes/inbox-triage-archive-completion-visual-recipe.md); and
- current production source solely to validate landing owners, public boundaries, tests, and the typed-fixture impact surface.

The old `docs/EXECUTION_PLAN.md` and every file under `docs/reviews/` were excluded as derivation inputs.

### Targeted amendment provenance — 2026-10-03

This is an amendment, not a new clean-room replacement of accepted foundations.
Its selected authority is DECISION D01–D36 and the complete approved current
promotion map at `3b95de179fcc10568f8967a89a5f9eb9adaa5f11`, SHA-256
`261d233c76d1641bccb7f4381035d3b10b79b3c61826237f9e71a04a32ad0d79`,
under [its map receipt](receipts/Craft_Docs.inbox-triage-theme-realization-promotion-map.json).
The approved design amendment is the exact `fef8617c2ecf3b8a9fe0335974cbc892d23a05b4`
artifact, SHA-256 `888a61ff583016d984d8f3209e72af5688254e9cd7b68e07d9e181bdf80fa14b`;
its preapproval Draft heading is a snapshot, not its current disposition.
SCHEMA, SPEC, nine recipes, fourteen accepted DP outcomes and accepted Tasks
101–163 are retained. Their accepted task contracts are historical and live in
the phase archives; forward references to 164/165 now resolve through the transfer register rather
than making those retired tasks runnable.

The functional landing baseline is accepted pre-Test-2 commit
`54d689275cefb5d24c70f562435bb82734c51631`. Prototype
`4f39709688ceb4cac5e15d4e3502186b1f1c801b`, tree
`7b8eb8766a9b57fe2174a948de09cfb7646cf7de`, is read-only visual reference,
not behavior or implementation-byte authority. The external methodology file
supplies only abstract lessons. Test 1–8 code, CSS, tests, fixtures, runners,
images, reports and evidence may not be copied, adapted, reused, imported or
merged. Real future phases extend their accepted canonical predecessors; they
do not rebuild eight isolated production trees. No new storage is required.

## Historical Supersession And Current Number Reconciliation

- The 2026-07-28 approval replaced the former Phase 23–33 / Task 101–154 graph. Its retired meanings do not resume.
- Phases 32 and 33 remain reserved with no tasks. Accepted Tasks 101–163, Phase 30 close and archives remain unchanged.
- On approval of this amendment, 164/165 become historical unaccepted transfer records, not completion prerequisites or reusable task numbers.
- New tasks are 166–208, allocated once across proposed Phases 34–40. Tasks 180–208 and Phases 36–40 are retired as superseded (feedback F28, 2026-10-22); their numbers are not reused. The authoritative continuation and graph count are at [Next Numbers](#next-numbers).

## Planning, Completion, And Evidence Rules

- **No phase-wide inference:** a phase number never substitutes for a listed dependency.
- **Code-ready or gated:** a code task is runnable only when all listed dependencies and exact DP receipts exist. Silence never selects a fallback.
- **Verification matches risk:** data, state, persistence, async and drag-and-drop logic get a focused failing test first; observe the intended failure, implement the smallest slice, rerun focused tests, then run the broader checks. Layout, styling and copy are verified in the running app.
- **Authoritative results:** pending or unknown transport outcome is not success. Source truth remains visible until a complete repository postcondition is proven.
- **Narrow commits:** a task's commits contain only its implementation, tests, and plan/ledger updates. Shared-file writers obey the mutex register below.
- **Running-app checks near the change:** every user-visible task is checked in the running app with test data. Screenshots are shown in the conversation and never committed; there is no per-task evidence report or assets directory. The ledger checkpoint records what was compared, retained differences, and the user's first judgment separately from the final disposition ([PLANNING_STANDARD §5.3](PLANNING_STANDARD.md#53-visual-checks-and-independent-dispositions)). Theme conformance Tasks 172 and 179 aggregated rather than substituted for regional checks; Tasks 186–208 are retired (feedback F28).
- **Source/render separation:** recipe declarations are source authority. A task checkpoint records rendered/interaction checks and never changes recipe authority.
- **Preserve unrelated behavior:** ordinary Grid routing/DnD, Calendar, Trash, Quick Capture, global Search, Bit Detail, Direct Archive, Archive View restore, and system-node lifecycle change only where an explicit task names a compatibility assertion.

## Readiness Summary

| Area | Current status | Smallest blocker / next condition |
|---|---|---|
| Document approval | `ACCEPTED` | Six exact-artifact receipts accept the promotion map, design, plan, planning standard, workflow and flow review. |
| Execution lifecycle | Phases 48, 50, 51, 52 and 53 closed | The Phase 31 publication/sync result is in Final_Close_Phase_31.json. Phase 34 closed through `/end-phase 34` (2026-10-15); Phase 41 (hotfix) closed through `/end-phase 41` (2026-10-16); Phase 35 closed through `/end-phase 35` (2026-10-20); Phase 49 (feedback lane, part 1) closed through `/end-phase 49` (2026-10-24); Phase 42 (SaaS lane, part 1) closed through `/end-phase 42` (2026-10-25); Phase 43 (SaaS lane, part 2) closed through `/end-phase 43` (2026-10-25); Phase 44 (SaaS lane, part 3) closed through `/end-phase 44` (2026-10-26); Phase 45 (SaaS lane, part 4) closed through `/end-phase 45` (2026-10-29); Phase 46 (SaaS lane, part 5) closed through `/end-phase 46` (2026-10-30); Phase 47 (SaaS lane, part 6) closed through `/end-phase 47` (2026-10-30); Phase 50 (feedback lane, part 2) closed through `/end-phase 50` (2026-10-31); Phase 48 (SaaS lane, part 7) closed through `/end-phase 48` (2026-11-02); Phase 51 (stabilization) closed through `/end-phase 51` (2026-11-05); Phase 52 (account backup) closed through `/end-phase 52` (2026-11-07); Phase 53 (account restore) closed through `/end-phase 53` (2026-11-09). The SaaS and feedback lanes are finished. Phases 36–40 are retired (feedback F28). MI-13 and ISSUE-20-01 were resolved in Task 241; Phase 49 mi-1, mi-2 and mi-3 closed in Task 248, MI-14 in Task 250 and MI-21 in Tasks 245–246; MI-19 closed in Task 229 and MI-23 in Task 234; Phase 45 MI-24 goes to the theme stage; its mi-1 closed in Task 245, mi-2 in Task 246 and mi-3 in Task 249. |
| SaaS conversion | `COMPLETED` | Phases 42 (Tasks 213–218) and 43 (Tasks 219–220) closed and archived (2026-10-25), Phase 44 (Tasks 221–224) on 2026-10-26, Phase 45 (Tasks 225–229) on 2026-10-29, Phase 46 (Task 230) and Phase 47 (Tasks 231–234) on 2026-10-30, Phase 48 (Tasks 235–240 and 238A) on 2026-11-02; every migration is on production; Dexie is removed; MI-8 is closed. The URL is announced after the production smoke (Phase 48 ledger). |
| Real-use basket and DB side line | `COMPLETED` (2026-12-13) | Phase 55 (Tasks 267–272, app lane) and Phase 56 (Tasks 274–275, db lane; Task 273 removed 2026-12-12) closed and archived (2026-12-13). |
| Visual stage bundle 1 | `PLANNED` (2026-12-14) | Phase 57 (Tasks 277–282, app lane) beside Phase 58 (Tasks 283–284, db lane); Phase 59 (Task 276) only for an applying high or critical Next.js advisory applies. The rest of the visual stage is in the [promotion map](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md), planned one bundle at a time. |
| Stabilization | `COMPLETED` | Phase 51 (Tasks 251–254, app lane) closed and archived (2026-11-05); no migration. What it left is in `Issues_Deferred.md`. |
| Feedback lane | `COMPLETED` | Phase 49 (Tasks 241–244) closed and archived (2026-10-24); Phase 50 (Tasks 245–250 and 245A) closed and archived (2026-10-31). What it left is in `Issues_Deferred.md`. The theme stage follows. |
| Data foundations | `COMPLETED` | Tasks 101–105A and authoritative command Tasks 120–126 are accepted and recorded in their phase archives. |
| Decision prerequisites | `COMPLETED` | Tasks 106–119 and all fourteen DP receipts are accepted, reflected, and recorded in the Phase 24 archive. |
| Headless/base UI | Tasks 127–163 accepted | Task 163 integration and bounded R01/I01 corrections are included in the Phase 31 Final Close transaction. Original task evidence is retained; correction/candidate evidence is separate. |
| Theme realization | `ENDED` | Retro Mac Tasks 166–172 and repair Task 171A accepted; Phase 34 closed and archived. Neumorphism Tasks 173–179, 176A and 179A accepted; Phase 35 closed and archived. Phases 36–40 are retired (feedback F28); the remaining theme work belongs to the theme stage (`2026-10-17-theme-scope-replan`). No old experiment is evidence of canonical conformance. |
| Phase 31 close | `COMPLETED / ARCHIVED` | R01/C01/I01 corrections are recorded in the archive; fresh candidate/output/browser checks and publication guards must pass before the Final Close receipt is created. No eight-theme-completion claim. |
| Campaign full gate | `RETIRED` | Task 208 is retired with Phases 36–40 (user, 2026-10-22). Its data and command checks are superseded by the SaaS database suites, which port the existing scenarios as answer keys (Tasks 216, 219–224); its visual matrices go to the theme stage, which sets its own gate. |

## Unaccepted Task 164–165 Transfer Register

**Accepted disposition under the exact execution-amendment receipt.**
The original definitions are preserved in Git at
`d05140626a6e95d4f5ca4897f02f66594af4d753:docs/EXECUTION_PLAN.md`.
Neither task was accepted; neither receives `[x]` or enters Phase 31's active
task list. Transfer is responsibility relocation, not a test pass or deletion
of a promised gate. Subsequent ledger/WORKFLOW records require their own scope.

| Original ID / marker | Disposition | Retained responsibility / replacement owner |
|---|---|---|
| Task 164 `[ ]` | `Transferred / Superseded`, unaccepted | Nine-surface/eight-theme semantic fidelity, motion, accessibility and theme-state preservation: regional Tasks 166–171, 173–178, 180–185, 187–192, 194–199, 201–206; per-theme/mode completion Tasks 172/179/186/193/200/207; final full 16 theme/mode × 1024/1920 evidence in Task 208. The old CSS-only owner restriction is not inherited by the new explicitly named component owners. Tasks 180–208 are retired (feedback F28, 2026-10-22): the remaining semantic fidelity goes to the theme stage. |
| Task 165 `[ ]` | `Transferred / Superseded`, unaccepted | Complete implementation/preservation all-nodes sink: Task 208, retaining 29 UF, 10 AF, 21 NEG, nine recipes, 14 DP/12 VQ, schema grid correction, migration/rollback/real transactions/three ABA sequences/aggregate retention/Archive recovery and unrelated-surface evidence. Task 208 is retired (2026-10-22): data and command checks pass to the SaaS database suites (Tasks 216, 219–224), visual matrices to the theme stage. |

The former post-163/pre-164 visual-audit checkpoint is not retroactively
accepted. New tasks use their own approved source/element intake and region
dispositions; P29-01, existing deferrals and open findings retain their exact
boundaries. No canonical Task 164 receipt or experiment fingerprint is reused.

## Dependency Graph

```text
101 MODEL
  └─102 MIGRATION
      ├─103 REVISION
      └─104 REAL-TX-HARNESS

102 + 103 + 104 ──105 AGGREGATE-HARD-DELETE
103 + 104 ─────────120 BREAKDOWN-CMDS
103 + 104 ─────────121 STAGING-CMDS
105 + 121 ─────────122 INTEGRITY
120 + 121 ─────────123 PLACEMENT ─124 UNDO
120 + 121 ─────────125 ARCHIVE ─126 ARCHIVE-RECOVERY

106–119 DP Decision tasks: logically parallel, document-write mutex serialized
  └─only the exact realization tasks in the executable DP edge table

127–135 shared owners and base surfaces
  └─136–148 Breakdown/Pool/Staging behavior and realizations
      └─149–154 Explorer/placement behavior and realizations
          └─155–158 Newly/Undo and search-result integration
              └─159–162 completion/Archive behavior and realizations
                  └─163 accepted integration
                      ├─Phase 31 gated correction + technical Final Close
                      └─166→167→168→169→170→171→172  Retro Mac
                                                  └171A┘ (repair; gates 172 acceptance)
                          →209→210→211→212  Phase 41 Scratch Trash hotfix
                                          └→173→174→175→176→177→178→179  Neumorphism
                                                        └176A┘ (repair; gates 177)
                                                                    └179A (repair; after 179, gates Phase 35 close)
                          ⨯180–208  retired (feedback F28): Terminal, Claymorphism + Origami,
                                    GridDO + Tiny Desk, Graphite, Task 208 gate

SaaS lane:
  213→214→215→216→217→218  Phase 42 (waits only for closed phases)
  →219→220  Phase 43
  →221→222→223→224  Phase 44
  →[Phase 49 Final Close]→225→226→227→228→229  Phase 45 (S43 (4): zone migration no-op)
  →230  Phase 46
  →[Phase 49 Final Close]→231→232→233→234  Phase 47
  →235→236→237→238→238A→239→240  Phase 48

Feedback lane:
  241→242→243→244  Phase 49 (waits for none; beside Phases 42–44)
  [Phase 49 + Phase 45 Final Close]→245→245A→246→247→248→249; 250  Phase 50 (beside Phases 46–48)

Stabilization (app lane):
  251→252→253→254  Phase 51 (completed 2026-11-05)

Account backup (db lane):
  255→256→257→258→259  Phase 52 (completed 2026-11-07)
  →260→261→262→263→264  Phase 53 (completed 2026-11-09)
  →265→266  Phase 54 (completed 2026-11-09)

Real-use basket (app lane) and DB side line (db lane), side by side:
  267→268→269→270→271→272  Phase 55 (completed 2026-12-13)
  274→275  Phase 56 (completed 2026-12-13; Task 273 removed 2026-12-12)

Visual stage bundle 1, side by side:
  277→278→279→280→281→282  Phase 57 (app lane)
  283→284  Phase 58 (db lane)
  276  Phase 59 (only for an applying high or critical Next.js advisory; waits for none, merges first)

Retired Tasks 164/165 and 180–208 are not dependency nodes.
Cross-phase arrows also require the preceding phase's actual Final Close/main
sync; 166 additionally requires the post-Phase-31 workflow audit disposition.
```

## Phase Index

`Lane` names the lane by role (CLAUDE.md §Workflow, Phase waits): `db` owns
`supabase/`, `app` does not. Phases closed before the role-based lanes
(2026-11-04) show `—`.

| Phase | Lane | Status | Scope | Tasks | Dependency-aware readiness |
|---|---|---|---|---|---|
| Phase 23 | — | Completed | [Model, v4 migration, revisions, real transaction harness, aggregate deletion, and Scratch-promotion guard](execution-plan/archive/phase-23.md) | 101–105 + 105A | Accepted and archived; downstream tasks consume this completed foundation. |
| Phase 24 | — | Completed | [Fourteen user-owned DP receipts covering twelve VQs](execution-plan/archive/phase-24.md) | 106–119 | Accepted and archived; each later realization consumes only its exact released DP edge. |
| Phase 25 | — | Completed | [Eleven authoritative commands plus Archive recovery](execution-plan/archive/phase-25.md) | 120–126 | Accepted and archived; downstream tasks consume the completed command foundation by their exact dependencies. |
| Phase 26 | — | Completed | [Lifetime, copy, and source-backed base-surface owners](execution-plan/archive/phase-26.md) | 127–135 | Accepted and archived; downstream tasks consume only their exact completed dependencies. |
| Phase 27 | — | Completed | [Breakdown, Pool, and Staging headless adapters and exact realizations](execution-plan/archive/phase-27.md) | 136–148 | Accepted and archived; downstream tasks consume only their exact completed dependencies. |
| Phase 28 | — | Completed | [Explorer status/search and pointer placement](execution-plan/archive/phase-28.md) | 149–154 | Accepted and archived; the terminal workflow measurement baseline transfers comparative audit to Phase 29. |
| Phase 29 | — | Completed | [Mounted-page Newly/Undo and comparative workflow audit](execution-plan/archive/phase-29.md) | 155–158 | Accepted and archived; P29-01 remains Explicitly Deferred. Historical Phase 31 audit grants no repair; future narrow Inbox-card authority remains Q01. |
| Phase 30 | — | Completed | [Completion and Archive coordinator/recovery](execution-plan/archive/phase-30.md) | 159–162 | Accepted and archived; bounded Task evidence remains reusable while its relevant inputs and claimed invariants remain unchanged. |
| Phase 31 | — | Completed | [Accepted route integration and technical close](execution-plan/archive/phase-31.md) | 163; 164/165 historical unaccepted transfer only | Technical corrections and fresh candidate verification are owned by Final Close; no theme completion or new task acceptance. |
| Phase 32 | — | Reserved | Retired-number reservation | none | No tasks may be assigned. |
| Phase 33 | — | Reserved | Retired-number reservation | none | No tasks may be assigned. |
| Phase 34 | — | Completed | [Retro Mac regional realization](execution-plan/archive/phase-34.md) | 166–172 + 171A | Accepted and archived; MI-5/6/9 and close Advisory A2 carried in `Issues_Deferred.md`, MI-9 and A2 bound to Task 178. |
| Phase 41 | — | Completed | [Scratch Trash and post-Phase-34 Inbox corrections](execution-plan/archive/phase-41.md) (ran before Phase 35) | 209–212 | Accepted and archived; MI-2 closed as Dropped (user, 2026-10-22; the Terminal theme leaves). |
| Phase 35 | — | Completed | [Neumorphism regional realization](execution-plan/archive/phase-35.md) | 173–179 + 176A + 179A | Accepted and archived; MI-19 bound to Task 229, MI-23 absorbed by Tasks 228 and 234, MI-13 to Task 241, MI-14 to Task 250, MI-21 to Tasks 245–246. |
| Phase 42 | — | Completed | [Database foundation, end-to-end slice and early production](execution-plan/archive/phase-42.md) | 213–218 | Accepted and archived (2026-10-25); MI-1 deferred to the Phase 43 gate watch and MI-8 bound to Task 240 in `Issues_Deferred.md`. Phase 43 may start. |
| Phase 43 | — | Completed | [Ordinary write functions](execution-plan/archive/phase-43.md) | 219–220 | Accepted and archived (2026-10-25); migrations on production; MI-1 deferred to the Phase 44 gate watch in `Issues_Deferred.md`. Phase 44 may start. |
| Phase 44 | — | Completed | [Inbox/Triage command functions](execution-plan/archive/phase-44.md) | 221–224 | Accepted and archived (2026-10-26); migrations on production; MI-1 closed (no recurrence). Phase 45 may start. |
| Phase 45 | — | Completed | [Client switch](execution-plan/archive/phase-45.md) | 225–229 | Accepted and archived (2026-10-29); no migration; MI-19 closed; MI-24, mi-1, mi-2, mi-3 and Phase 35 MI-23 carried in `Issues_Deferred.md`. Phases 46 and 50 may start. |
| Phase 46 | — | Completed | [Dexie removal](execution-plan/archive/phase-46.md) | 230 | Accepted and archived (2026-10-30); no migration; nothing carried over. Phase 47 may start. |
| Phase 47 | — | Completed | [Feel and resilience](execution-plan/archive/phase-47.md) | 231–234 | Accepted and archived (2026-10-30); no migration; Phase 35 MI-23 closed; nothing carried over. Phase 48 may start. |
| Phase 48 | — | Completed | [Accounts and launch](execution-plan/archive/phase-48.md) | 235–240 + 238A | Accepted and archived (2026-11-02); four migrations on production, the close applied none; MI-8 and Phase 50 mi-1 closed; mi-1 to mi-6 carried in `Issues_Deferred.md`. The URL is announced after the production smoke. |
| Phase 49 | — | Completed | [Feedback lane, part 1: theme set, status primitives, toasts](execution-plan/archive/phase-49.md) | 241–244 | Accepted and archived (2026-10-24); ISSUE-20-01 and MI-13 resolved in Task 241; mi-1, mi-2 and mi-3 bound to Task 248 in `Issues_Deferred.md`. Phases 45 and 47 no longer wait for it. |
| Phase 50 | — | Completed | [Feedback lane, part 2: Inbox status, breadcrumb reveal, last Scratch](execution-plan/archive/phase-50.md) | 245–250 + 245A | Accepted and archived (2026-10-31); no migration; Phase 35 MI-14 and MI-21, Phase 45 mi-1–mi-3 and Phase 49 mi-1–mi-3 closed; follow-ups in `Issues_Deferred.md`. The theme stage no longer waits for it. |
| Phases 36–40 | — | Retired (feedback F28, 2026-10-22) | [Terminal, Claymorphism + Origami, GridDO + Tiny Desk, Graphite, and the Task 208 campaign gate](execution-plan/archive/phases-36-40-retired.md) | 180–208 | Retired as superseded; never runnable. Numbers are not reused. |
| Phase 51 | app | Completed | [Stabilization: small fixes, unavailable Grid, Inbox `Esc` and focus, Inbox lock recovery](execution-plan/archive/phase-51.md) | 251–254 | Accepted and archived (2026-11-05); no migration; ISSUE-16-03, ISSUE-20-03, ISSUE-20-04, Phase 48 mi-7, Phase 50 mi-6, mi-8 and the Tasks 245A/246 residual closed; mi-1, mi-3, mi-4 and mi-6 carried in `Issues_Deferred.md`. |
| Phase 52 | db | Completed | [Account backup: toolchain, SQL, Edge Function, sidebar button, production close](execution-plan/archive/phase-52.md) | 255–259 | Accepted and archived (2026-11-07); three migrations, the function and its secrets on production in Task 259; mi-2, the undecodable-token 502, the Task 260 note and the post-merge smoke carried in `Issues_Deferred.md`. Phase 53 may start. |
| Phase 53 | db | Completed | [Account restore: SQL, Edge restore, restoring screen, monthly check, recovery drill](execution-plan/archive/phase-53.md) | 260–264 | Accepted and archived (2026-11-09); one migration and the function (version 4) on production in Task 264; Phase 52 mi-2 (restore by D1; the `Back Up Now` remainder accepted), the undecodable-token 502 and the Task 260 note closed; mi-3, mi-4 and mi-5 (with mi-1) carried in `Issues_Deferred.md`. Phase 54 may start. |
| Phase 54 | db | Completed | [Account deletion grace period and cancel](execution-plan/archive/phase-54.md) | 265–266 | Accepted and archived (2026-11-09); one migration on production at the close, after the manual dump and the `internal.dispatch_backups()` rehearsal; mi-1, mi-2 and mi-3 closed; nothing new deferred. |
| Phase 55 | app | Completed | [Real-use basket: create outside a Grid, test timing and Next.js, dialog fit, half-Grid placement, complete-Bit urgency and Promote, aging rules](execution-plan/archive/phase-55.md) | 267–272 | Accepted and archived (2026-12-13); no migration; Phase 51 mi-3 and Phase 53 mi-5 closed; mi-1, mi-2, mi-3, mi-4, mi-6 and mi-7 carried in `Issues_Deferred.md`. Workflow trial #8 is judged in the post-55/56 review session, which also does the post-merge production check (user, 2026-12-13). |
| Phase 56 | db | Completed | [Favorites storage, restore list by date; first close without the manual dump](execution-plan/archive/phase-56.md) | 274–275 (273 removed) | Accepted and archived (2026-12-13); one migration and the function at the close, the first without the manual dump (ledger, Close); Phase 53 mi-3 closed; mi-1 and mi-2 carried in `Issues_Deferred.md`. |
| Phase 57 | app | Planned | [Visual stage bundle 1: tokens, parts catalog, Korean groundwork, comparison tool](#phase-57--foundation-tokens-parts-catalog-korean-groundwork-comparison-tool) | 277–282 | Waits for none (Phases 55–56 closed); runs beside Phase 58. Trials #8, #11, #3 ([Workflow trials](#workflow-trials-ledger-header-lines-that-run-phase-writes)). |
| Phase 58 | db | Planned | [The Change staged type command](#phase-58--the-change-staged-type-command) | 283–284 | Waits for none; runs beside Phase 57. Trials #8, #12, #3. |
| Phase 59 | app | Only if needed | [Next.js security release](#phase-59--nextjs-security-release-only-if-needed) | 276 | Exists only for an applying high or critical advisory (read at `/run-phase 57`); Waits for: none; starts even while Phase 57 is open and merges first. |

## Theme Realization Task Sets

These are finite aliases, not implied phase-wide dependencies. Each task below
bound one landing contract, exact predecessor, theme set and evidence path.
`REGIONS` is the union of POOL/BREAKDOWN/STAGING/EXPLORER/PLACE/ARCHIVE.
`THEMES` is REGIONS plus CONFORM. Since the retirement of Phases 36–40
(feedback F28, 2026-10-22) the aliases expand only to accepted tasks, and the
`208` entries in the inventories below are retired (Task 208's data and command
checks pass to the SaaS database suites, its visual matrices to the theme
stage). The original table, the L1–L7 landing contracts and the retired task
text are in [the retired-phases archive](execution-plan/archive/phases-36-40-retired.md).

| Alias | Exact task IDs | Landing contract (archived) |
|---|---|---|
| `POOL` | 166, 173 | L1 — common frame and Scratch Pool |
| `BREAKDOWN` | 167, 174 | L2 — Selected Scratch Context and Breakdown |
| `STAGING` | 168, 175 | L3 — Staging and its compact drag token |
| `EXPLORER` | 169, 176 | L4 — Explorer/Finder base and replacement search |
| `PLACE` | 170, 177 | L5 — Placement, then Newly/Undo |
| `ARCHIVE` | 171, 178 | L6 — Breakdown-scoped completion and Archive |
| `CONFORM` | 172, 179 | L7 — current theme(s), supported modes and regression |

## User Flow Inventory

| ID | User-visible flow | Owning task(s) |
|---|---|---|
| `UF-01` | Enter Inbox through `/grid/[nodeId]` and see the four named areas. | 129, 163; POOL, CONFORM |
| `UF-02` | Initial/re-entry/reload Scratch selection, invalid prior selection, and true empty state. | 127, 130, 250; POOL, ARCHIVE |
| `UF-03` | Expanded Pool search, sort, total/filtered counts, selection, and hidden-selected state. | 127, 130, 144; POOL |
| `UF-04` | Collapsed switching, first-printable-key collapse, manual reopen, and session restoration. | 127, 130; POOL |
| `UF-05` | External archive/delete transition, destination changes, draft copy, and restore. | 106, 141, 209; POOL |
| `UF-06` | Context, Breakdown sort, rows/actions, and ordinary/completion empty distinctions. | 132; BREAKDOWN |
| `UF-07` | Add by Enter/explicit Add with authoritative pending/reconcile/failure/success/focus. | 120, 136, 143, 148, 245; BREAKDOWN |
| `UF-08` | Leave with an Add draft through continue-writing or discard-and-move. | 108, 139, 140, 211, 212; BREAKDOWN |
| `UF-09` | Edit Scratch title with conditional Save/Cancel/validation/offline/conflict/invalidation. | 109, 120, 137, 138, 245; BREAKDOWN |
| `UF-10` | Edit Breakdown content with lifecycle guards and deterministic focus. | 109, 120, 137, 138, 245; BREAKDOWN |
| `UF-11` | Delete non-optimistically with confirmation, recovery, and focus handoff. | 120, 136, 143, 210, 245; BREAKDOWN |
| `UF-12` | Active, staged, consumed-removal, never-used, all-deleted, and completion row lifecycle. | 132, 136, 142, 145; BREAKDOWN, ARCHIVE |
| `UF-13` | Durable Node/Bit candidates, counts, sort, quiet empty state, and full-card drag. | 121, 131, 133; STAGING |
| `UF-14` | Stage with source validation, pending projection, result, and navigation guard. | 121, 145, 147, 176A, 246; STAGING, BREAKDOWN |
| `UF-15` | Unstage through transient targets, restoring order/focus without success toast. | 121, 145, 148, 176A, 245, 246; STAGING, BREAKDOWN |
| `UF-16` | Remote candidate arrival, orphan proof/cleanup, invalidation, alert, and drag release. | 122, 146, 147, 176A, 246; STAGING |
| `UF-17` | Explorer navigation/re-entry, full labels, anchoring, and valid fallback. | 127, 134, 150, 179A; EXPLORER |
| `UF-18` | Dedicated whole-hierarchy search with pre-search/results/loading/stale/error/duplicates. | 114, 135, 151, 171A; EXPLORER |
| `UF-19` | Search result reveal/navigation/close semantics, DnD interruption, and result Undo. | 151, 158, 247; EXPLORER, PLACE |
| `UF-20` | Staged placement through target-column confirmation and atomic mutation. | 123, 152, 153; PLACE |
| `UF-21` | Direct type plus path selection and atomic placement. | 123, 152, 153; PLACE |
| `UF-22` | Valid/invalid/full feedback, visible full reason, and valid-column edge scroll. | 149, 152; EXPLORER, PLACE |
| `UF-23` | Staged Result Title and direct type-limit surfaces without truncation/fallback. | 116, 154; PLACE |
| `UF-24` | Actual-card Newly marker, type pinning, normal navigation, mounted-page lifetime. | 155, 157, 171A; EXPLORER, PLACE |
| `UF-25` | Ordinary/search Undo, dependency reasons, child-first recovery, reconcile, focus. | 124, 156–158, 209, 247; EXPLORER, PLACE |
| `UF-26` | Exact durable completion plus Add/title blocker suppression, with no blocker copy since Task 178 (user, 2026-10-19). | 125, 159, 160; BREAKDOWN, ARCHIVE |
| `UF-27` | Section-scoped overlay, Cancel, complete Context, explicit reopen, switch/re-entry. | 159, 160; ARCHIVE |
| `UF-28` | Archive pending/recovery/retry and next→previous→filtered-null/true-empty handoff. | 125, 126, 161, 162, 171A; ARCHIVE, POOL |
| `UF-29` | Theme/mode change preserves all work state and causes no mutation/navigation. | THEMES, 241; complete matrix 208 (retired) |
| `UF-30` | Move a Scratch to Trash from its Pool row or the Retro Mac Context `[X]`: confirmation with staged/draft disclosure, pending/failure/unknown/conflict, handoff/focus, Trash restore. | 209, 210; POOL from Phase 35 |
| `UF-31` | A Scratch captured while the Inbox is mounted becomes selected through the ordinary switch path. | 212 |
| `UF-32` | Choose among four color themes; a stored removed theme falls back to the default without a flash. | 241 |
| `UF-33` | Toasts appear at the top-left of the work area in blended status hues and stay out of the way during a drag. | 244, 248 |
| `UF-34` | Creating a Node or Bit in a full Grid keeps the dialog, the typed title and an inline reason, at every level. | 244 |
| `UF-35` | Reveal the breadcrumb from the sidebar Home button (hover, focus, entry, drag), use or drop on its segments, and let it hide again; no Grid cell is reserved. | 248, 249 |

## Architecture Flow Inventory

New theme owners below are presentation/preservation consumers, not new
repository, hook or lifetime owners. Task 208, which was to check every AF, is
retired (feedback F28): the data foundations are checked again by the SaaS
database suites.

| ID | Architecture flow | Owning task(s) |
|---|---|---|
| `AF-01` | DataStore and Zod write boundary remain the only command/storage boundary. | 101–105, 105A, 120–126, 163 |
| `AF-02` | UI reads stay reactive; components do not import Dexie. | 131, 135, 163 |
| `AF-03` | Canonical URL/system-node routing is retained; only Inbox body dispatch changes. | 129, 163; POOL, CONFORM, 208 |
| `AF-04` | Lifecycle filters, retention, and unrelated Archive/Trash behavior remain intact. | 102, 105, 122, 125, 209; ARCHIVE, CONFORM, 208 |
| `AF-05` | Durable, app-session, mounted-page, recovery, and preference state use correct owners. | 101, 127, 131, 137, 139, 155, 159, 161, 163; THEMES, 208 preservation |
| `AF-06` | Node/Bit/Breakdown/Candidate mutations use monotonic CAS/ABA protection. | 103, 120–125, 209 |
| `AF-07` | Commands use complete atomic postconditions and real transaction rollback, without a general log. | 104, 120–126, 209 |
| `AF-08` | Candidates join source truth; uniqueness, aggregate deletion, orphan audit, Archive and Trash integrity stay repository-owned. | 101, 105, 121, 122, 131, 209; STAGING, ARCHIVE, 208 preservation |
| `AF-09` | Dedicated Explorer query, existing triage DnD owner, placement, Newly, and Archive coordinators own distinct slices. | 135, 142, 149, 151, 152, 155, 161, 163; STAGING, EXPLORER, PLACE, ARCHIVE, 208 preservation |
| `AF-10` | One semantic production tree, centralized copy, task-local render evidence, and no theme-ID branching. | 128, 129, 241; THEMES, 208 (retired) |
| `AF-11` | The display delay only postpones presentation; status icons never decide success. | 243, 245–247 |
| `AF-12` | The development state switch forces states in development builds only and never ships enabled. | 243; extended by 231, 233 |

## Atomic Command Inventory

Repository/UI behavior tasks remain the accepted command authority. The
regional bindings consume and preserve them; none creates another command.

| Command | Repository task | UI adapter/realization task(s) |
|---|---|---|
| Add Breakdown | 120 | 136, 143, 148 |
| Save Scratch title | 120 | 137, 138 |
| Save Breakdown content | 120 | 137, 138 |
| Delete Breakdown | 120 | 136, 143 |
| Stage candidate | 121 | 145, 147 |
| Unstage candidate | 121 | 145, 147, 148 |
| Confirmed-orphan cleanup | 122 | 146, 147 |
| Place staged source | 123 | 152–154 |
| Place direct source | 123 | 152–154 |
| Source-aware Undo | 124; active-Scratch precondition 209 | 156–158 |
| Archive Scratch | 125 | 161, 162 |
| Trash Scratch | 209 | 210 |

## Recipe Surface Inventory

| Recipe surface | Production implementation owner(s) |
|---|---|
| Shell and section chrome | 129; POOL; aggregate CONFORM |
| Scratch Pool | 130, 141, 144, 210; POOL; aggregate CONFORM |
| Selected Scratch Context | 132, 138, 160, 210, 245; BREAKDOWN and complete variant ARCHIVE; aggregate CONFORM |
| Breakdown rows and empty states | 132, 136–140, 143, 148, 159–160, 210, 211, 245; BREAKDOWN/ARCHIVE; aggregate CONFORM |
| Staging | 133, 142, 145–148, 246; STAGING; aggregate CONFORM |
| Grid Explorer | 134–135, 149–151, 158, 247; EXPLORER; aggregate CONFORM |
| Placement affordances | 149, 152–154; PLACE; aggregate CONFORM |
| Newly placed and Undo | 155–158, 247; EXPLORER/PLACE; aggregate CONFORM |
| Archive completion | 159–162; ARCHIVE; aggregate CONFORM |

## VQ Gate Register

| VQ | Decision task / receipt | Directly blocked realization only |
|---|---|---|
| `VQ-01` | 106 / `DP-VQ01` | 141 external-removal realization |
| `VQ-02` | 107 / `DP-VQ02` | 148 Add/Unstage success realization |
| `VQ-03` | 108 / `DP-VQ03` | 140 departure confirmation realization; Task 139 remains headless |
| `VQ-04` | 109 / `DP-VQ04` | 138 inline-editor realization; Task 137 remains headless |
| `VQ-05` | 110 / `DP-VQ05` | 143 Add/Delete reliability realization |
| `VQ-06` | 111–113 / three receipts below | 144 Pool and 147 Staging independently; 150 Explorer except selected-Bit disappearance; 151 selected-Bit disappearance slice only in its existing reveal owner |
| `VQ-07` | 114 / `DP-VQ07` | 151 search result body and 158 search-result Undo integration; ordinary Undo 156 remains independent |
| `VQ-08` | 115 / `DP-VQ08` | 153 placement reliability realization |
| `VQ-09` | 116 / `DP-VQ09` | 154 Result Title/direct-limit realization |
| `VQ-10` | 117 / `DP-VQ10` | 157 Newly/Undo realization |
| `VQ-11` | 118 / `DP-VQ11` | 160 completion blocker/withdrawal realization |
| `VQ-12` | 119 / `DP-VQ12` | 162 Archive reliability/recovery realization |

Feedback lane (promotion ②): `VQ-02` is retired in Phase 50 (Task 245). The
realizations of `VQ-04`, `VQ-05`, the Staging part of `VQ-06` and `VQ-10` are
amended by Tasks 245–247 under `DP-FB-01` (Task 242). The receipts and released
edges here stay as history.

### Executable DP Receipt Edges

This retained table records the original exact release edges into now-accepted
functional tasks. New theme tasks consume those accepted meanings under their
own approved plan/file scope; they do not broaden a DP's behavior or create a
new release from an old receipt. A measured conflict returns only its affected
element/state to Q02.

| Receipt | VQ | Decision task | Exact implementation edge | Resume condition |
|---|---|---|---|---|
| `DP-VQ01` | `VQ-01` | 106 | 141 only | Choice A central blocking panel accepted on 2026-08-09 at `docs/issues/Issues_Phase_24.Task_106.dp-vq01.json`; Task 141 only is released. |
| `DP-VQ02` | `VQ-02` | 107 | 148 only | Choice A row-attached wash/check/text signal accepted on 2026-08-09 at `docs/issues/Issues_Phase_24.Task_107.dp-vq02.json`; Task 148 only is released. |
| `DP-VQ03` | `VQ-03` | 108 | 140 only | Choice A Add-adjacent inline decision sheet, including the checkpoint-approved position/copy supersession, accepted on 2026-08-09 at `docs/issues/Issues_Phase_24.Task_108.dp-vq03.json`; Task 140 only is released. |
| `DP-VQ04` | `VQ-04` | 109 | 138 only | Choice A dual direct in-place editor system accepted on 2026-08-09 at `docs/issues/Issues_Phase_24.Task_109.dp-vq04.json`; Task 138 only is released. |
| `DP-VQ05` | `VQ-05` | 110 | 143 only | Choice A Add-region/source-row attached reliability system accepted on 2026-08-09 at `docs/issues/Issues_Phase_24.Task_110.dp-vq05.json`; Task 143 only is released. |
| `DP-VQ06-POOL` | `VQ-06` | 111 | 144 only | Choice A fixed Pool-local status band accepted on 2026-08-10 at `docs/issues/Issues_Phase_24.Task_111.dp-vq06-pool.json`; Task 144 only is released. |
| `DP-VQ06-STAGING` | `VQ-06` | 112 | 147 only | Choice A candidate-attached/subsection-indicator/Staging-alert status family accepted on 2026-08-10 at `docs/issues/Issues_Phase_24.Task_112.dp-vq06-staging.json`; Task 147 only is released. |
| `DP-VQ06-EXPLORER` | `VQ-06` | 113 | 150 except selected-Bit disappearance; 151 selected-Bit disappearance slice only | Choice A affected-column remote/path status family was accepted on 2026-08-10 at `docs/issues/Issues_Phase_24.Task_113.dp-vq06-explorer.json`, historically releasing Task 150 only. The user-approved `P28-04` later-execution correction on 2026-08-24 supersedes only the current selected-Bit disappearance edge to Task 151's existing reveal owner; all other Explorer realization remains Task 150. |
| `DP-VQ07` | `VQ-07` | 114 | 151 and search-only integration 158 | Choice A dedicated fixed-input/state-line/flat-result replacement body accepted on 2026-08-10 at `docs/issues/Issues_Phase_24.Task_114.dp-vq07.json`; Task 151 and search-only Task 158 are released subject to their own prerequisites. |
| `DP-VQ08` | `VQ-08` | 115 | 153 only | Choice A fixed reliability rail accepted on 2026-08-10 at `docs/issues/Issues_Phase_24.Task_115.dp-vq08.json`; Task 153 only is released. |
| `DP-VQ09` | `VQ-09` | 116 | 154 only | Choice A compact Result Title/direct-limit steps accepted on 2026-08-11 at `docs/issues/Issues_Phase_24.Task_116.dp-vq09.json`; Task 154 only is released. |
| `DP-VQ10` | `VQ-10` | 117 | 157 only | Choice A card-attached always-visible Newly/Undo status rail accepted on 2026-08-11 at `docs/issues/Issues_Phase_24.Task_117.dp-vq10.json`; Task 157 only is released. |
| `DP-VQ11` | `VQ-11` | 118 | 160 only | Choice A source-attached blocker guidance and completion-slot withdrawal status accepted on 2026-08-11 at `docs/issues/Issues_Phase_24.Task_118.dp-vq11.json`; Task 160 only is released. |
| `DP-VQ12` | `VQ-12` | 119 | 162 only | Choice A stable single-card Archive reliability/recovery composition accepted on 2026-08-11 at `docs/issues/Issues_Phase_24.Task_119.dp-vq12.json`; Task 162 only is released. |

## Cross-Cutting Exclusions And Negative Coverage

| ID | Prohibited shortcut | Enforced by |
|---|---|---|
| `NEG-01` | Copy prototype routes, mock state, handlers, or inline architecture. | 129, 163; THEMES, 208 |
| `NEG-02` | Flatten the themes into one generic surface. | 129; THEMES, 208 (retired) |
| `NEG-03` | Retain abbreviated Explorer labels. | 134; EXPLORER, 208 |
| `NEG-04` | Use a recipe outside the approved nine-file package as execution authority. | Provenance; THEMES, 208 |
| `NEG-05` | Promote the prototype Pool fold lock. | 127, 130; POOL, 208 |
| `NEG-06` | Copy staged internal handles or native drag snapshots. | 133, 142, 149; STAGING, EXPLORER, 208 |
| `NEG-07` | Add keyboard placement, placement button, picker, or hidden shortcut. | 149, 152, `D-KEYBOARD`; EXPLORER, PLACE, 208 |
| `NEG-08` | Keep large Staging empty cards. | 133; STAGING, 208 |
| `NEG-09` | Submit Add on blur. | 136; BREAKDOWN, 208 |
| `NEG-10` | Extend active-column or global Search for Explorer. | 135, 151, 163; EXPLORER, 208 |
| `NEG-11` | Use repeated blink/pulse/ping/bounce/spin/flicker for status. The F03 loader's rotation, shown only after the display delay and static under reduced motion, is the one exception (feedback F03). | 129, 148, 157, 160, 162, 243; THEMES, 208 (retired) |
| `NEG-12` | Add a permanent candidate Unstage button. | 145; STAGING, 208 |
| `NEG-13` | Toast successful Unstage or prematurely globalize its failure. | 145, 148; STAGING, BREAKDOWN, 208 |
| `NEG-14` | Use generic Dialog/AlertDialog for inline edit/conflict. | 138; BREAKDOWN, 208 |
| `NEG-15` | Auto-unstage/cascade candidate on staged-source edit/delete. | 121, 137; BREAKDOWN, STAGING, 208 preservation |
| `NEG-16` | Use page Set or label equality for candidate uniqueness. | 101, 121, 132; BREAKDOWN, STAGING, 208 preservation |
| `NEG-17` | Persist selection/query/draft/path/overlay/Newly beyond its canonical lifetime; only two Inbox sorts and, from Phase 50, the last selected Scratch persist. | 127, 155, 159, 161, 250; THEMES, 208 preservation (retired) |
| `NEG-18` | Auto-pick another placement target or perform partial/best-effort writes. | 123, 152, 153; PLACE, 208 preservation |
| `NEG-19` | Use `mtime` as edit concurrency authority. | 103, 120; BREAKDOWN, 208 preservation |
| `NEG-20` | Treat mock success as persistence/lifecycle evidence. | 104, 120–126; THEMES, 208 |
| `NEG-21` | Use adjacent chrome, cards, dialogs, or Search as visual fallback. | 106–119 and exact realization edges; THEMES, 208 |

## Selected Deferrals — Excluded From Active Tasks

| ID | Deferred scope | Resume owner |
|---|---|---|
| `D-CARD` | Common BitCard eight-theme redesign, later reuse, and final Korean card QA. | The visual stage's card family phase ([promotion map](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)). |
| `D-LOCALE` | Locale provider/resources, EN/KR toggle, localized copy, and Korean QA. | Resumed by Phase 57 Task 280 (SPEC Copy and Localization "Locale"); each later phase moves the copy of the screens it redraws. |
| `D-LENS` | Neumorphism ASC/DESC water-lens polish. | Future user visual decision. |
| `D-KEYBOARD` | Keyboard or other drag-alternative placement entry. | Future accessibility brainstorming; no placeholder now. |
| `D-TEXT` | Cross-surface wrapping, line count, expansion, and IME visual design. | Named separate topic; from Phase 57, `keep-all`, slot growth and the composition guard are in force (Tasks 279–280). |
| `D-ACCOUNT-BACKUP` | Automatic account backup and restore for signed-in accounts, and the first production dump with its restore test. | `2026-11-01-account-backup`; first candidate after the launch. |

Responsive/mobile redesign remains excluded; active implementation targets the declared desktop surface with 1024px minimum and stable 1920×1080 evidence. Staging failures never toast (feedback F08).

---

## Phase 23 — Completed / Archived

Data-foundation Tasks 101–105A are accepted. Their task contracts and
completion-time scope are in
[the Phase 23 archive](execution-plan/archive/phase-23.md).

## Phase 24 — Completed / Archived

Decision Tasks 106–119 and their fourteen DP receipts are accepted. Their task
contracts and completion-time scope are in
[the Phase 24 archive](execution-plan/archive/phase-24.md).

## Phase 25 — Completed / Archived

Authoritative command Tasks 120–126 are accepted. Their task contracts and
completion-time scope are in
[the Phase 25 archive](execution-plan/archive/phase-25.md).

## Phase 26 — Completed / Archived

Lifetime, copy and base-surface Tasks 127–135 are accepted. Their task contracts
and completion-time scope are in
[the Phase 26 archive](execution-plan/archive/phase-26.md).

## Phase 27 — Completed / Archived

Breakdown, Pool and Staging interaction Tasks 136–148 are accepted. Their task
contracts and completion-time scope are in
[the Phase 27 archive](execution-plan/archive/phase-27.md). Carried item P27-06
is in [Issues_Deferred.md](issues/Issues_Deferred.md).

## Phase 28 — Completed / Archived

Explorer search and pointer placement Tasks 149–154 are accepted. Their task
contracts and completion-time scope are in
[the Phase 28 archive](execution-plan/archive/phase-28.md).

## Phase 29 — Completed / Archived

Newly Placed and Undo Tasks 155–158 are accepted. Their task contracts and
completion-time scope are in
[the Phase 29 archive](execution-plan/archive/phase-29.md). Carried item P29-01
is in [Issues_Deferred.md](issues/Issues_Deferred.md).

## Phase 30 — Completed / Archived

Completion and Archive recovery Tasks 159–162 are accepted. Their task contracts
and completion-time scope are in
[the Phase 30 archive](execution-plan/archive/phase-30.md).

## Phase 31 — Completed / Archived

Accepted Task 163, technical corrections, and truthful transfer/disposal
dispositions are recorded in [the Phase 31 archive](execution-plan/archive/phase-31.md).
The original task contract remains there as historical accepted authority.
Actual Final Close/publication/main-sync proof is in
[Final_Close_Phase_31.json](issues/Final_Close_Phase_31.json).

Tasks 164–165 remain unaccepted transfer records above. Phase 30 is unchanged.
Phase 31 does not assert eight-theme fidelity or Task 165's aggregate gate.
Post-close workflow audit and the user's held Step 6 boundary remain in force.

---

## Phase 34 — Completed / Archived

Retro Mac Tasks 166–172 and repair Task 171A are accepted. Their task
contracts and completion-time scope are in
[the Phase 34 archive](execution-plan/archive/phase-34.md). Carried items
(MI-5, MI-6, MI-9, close Advisory A2) are in
[Issues_Deferred.md](issues/Issues_Deferred.md); MI-9 and A2 are also bound
to Task 178 below.

## Phase 41 — Completed / Archived

Scratch Trash Tasks 209–212 are accepted. Their task contracts and
completion-time scope are in
[the Phase 41 archive](execution-plan/archive/phase-41.md). Carried item
MI-2 (Terminal Pool row hover contrast) was closed as Dropped by the user
(2026-10-22): the Terminal theme leaves (feedback F28).

## Phase 35 — Completed / Archived

Neumorphism Tasks 173–179 and repair Tasks 176A and 179A are accepted. Their
task contracts and completion-time scope are in
[the Phase 35 archive](execution-plan/archive/phase-35.md). Carried items are in
[Issues_Deferred.md](issues/Issues_Deferred.md): MI-19 is bound to Task 229
and MI-23 is absorbed by Tasks 228 and 234 (SaaS S16, S39); MI-13 (with
ISSUE-20-01) is bound to Task 241, MI-14 to Task 250 and MI-21 to Tasks 245 and
246 (feedback lane).

## SaaS Conversion — Phases 42–48

Authority: [SaaS DECISION](brainstorming/2026-10-21-saas-conversion/DECISION.md)
S01–S43 and its [PROMOTION_MAP](brainstorming/2026-10-21-saas-conversion/PROMOTION_MAP.md)
(promotion ①); the feedback topic's F02, F11, F13, F14, F16 copy alignment and
F17–F20 within SaaS S41; SCHEMA §Postgres Target and §Database Functions; SPEC
Architecture Decisions 19–21, §Account Entry And App States, §Feedback And
Network States and §Environments And Hosting; DESIGN_TOKENS §SaaS App-State
Surfaces; CLAUDE.md Architecture 10 and §Workflow.

Flow review: [SaaS conversion flow review](reviews/saas-conversion-flow-review.md)
covers Phases 42–48.

Phases 36–40, numbered before them, are retired (feedback F28). Each phase
leaves `main` working.

### Lanes and phase waits

The SaaS lane is Phases 42–48. The feedback lane is Phases 49–50 (promotion
②, feedback F33, amending S41): Phase 49 runs beside Phases 42–44 and closes
before Phase 45; Phase 50 follows Phase 45 and runs beside Phases 46–48. A phase
waits only for the phases listed here (CLAUDE.md §Workflow, Phase waits). The `/run-phase` change that allows two open lanes is
applied (claude-workflow `b2b7671`, `6044e30`, `b27e9f3`).

| Phase | Waits for (Final Close and `main` sync) |
|---|---|
| 42 | Only phases already closed, with promotion ② on `main` (Tasks 215, 219, 220, 227–229 and 235–237 carry its F34 rule). Phases 36–40, numbered before it, are retired and do not block it |
| 43 | Phase 42 |
| 44 | Phase 43 |
| 45 | Phase 44 and Phase 49. F26 ships in Phase 50, so Phase 45 implements the S43 (4) zone-migration no-op |
| 46 | Phase 45 |
| 47 | Phase 46 and Phase 49 |
| 48 | Phase 47. Phase 50 does not block it |
| 49 | None. Runs beside Phases 42–44 |
| 50 | Phase 49 and Phase 45. Runs beside Phases 46–48; closes before the theme stage |

### Shared rules for every SaaS task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` included, on every code
  task from Task 213 on; a decision-only task (225, the `DP-SAAS-02` step of
  237) runs `git diff --check`. `pnpm test:db` resets the local database to the branch's
  migrations first. The local Supabase rules in CLAUDE.md §Workflow apply.
- **SQL:** every task that adds or changes a database function or table follows
  the SQL function checklist in PLANNING_STANDARD §6, adds the cross-account,
  concurrency and change-set tests SCHEMA §Database tests names for it, and gets
  an `expert` review before acceptance (S38). A phase that changes SQL closes
  with no new Security Advisor warning (S29).
- **Ported tests:** when a function replaces a Dexie path, the existing
  `src/lib/db/*.test.ts` scenarios for that behavior are ported to
  `supabase/tests/` and serve as the answer key. The Dexie tests stayed until
  Phase 46 removed them.
- **Checkpoints:** a user-visible task is checked in the running app on local
  Supabase (from Phase 45) in `griddo`, `retro-mac` and `neumorphism` (S40),
  with the plain-Korean "what to look at" list.
- **Production:** by the CLAUDE.md Production rule: before launch, migrations
  may be applied whenever a task needs them, after the user's approval (S36);
  from launch on, only at phase close in the dump, migrations, merge order.

## Phase 42 — Completed / Archived

SaaS-lane Tasks 213–218 are accepted. Their task contracts and
completion-time scope are in
[the Phase 42 archive](execution-plan/archive/phase-42.md). Carried items
MI-1 (Phase 43 gate watch) and MI-8 (bound to Task 240, whose entry below
carries the D8 recheck) are in [Issues_Deferred.md](issues/Issues_Deferred.md).
Advisory notes for Tasks 219, 226, 235 and 238 are in
[the Phase 42 ledger](issues/Issues_Phase_42.md) (Task 217 and Task 218
logs); each task reads its notes at its start.

## Phase 43 — Completed / Archived

SaaS-lane Tasks 219–220 are accepted. Their task contracts and
completion-time scope are in
[the Phase 43 archive](execution-plan/archive/phase-43.md). The six
migrations are on production (2026-10-25). Carried item MI-1 (a Phase 44
gate watch) is in [Issues_Deferred.md](issues/Issues_Deferred.md). Advisory
notes for Tasks 221 and 227 are in
[the Phase 43 ledger](issues/Issues_Phase_43.md) (Task 220 log); each task
reads its notes at its start.

## Phase 44 — Completed / Archived

SaaS-lane Tasks 221–224 are accepted. Their task contracts and
completion-time scope are in
[the Phase 44 archive](execution-plan/archive/phase-44.md). The four
migrations are on production (2026-10-26). MI-1 closed at this close with no
recurrence; nothing is carried over. The function contracts are in SCHEMA
§Database Functions, Inbox/Triage command functions; client-side notes for
Task 227 are in [the Phase 44 ledger](issues/Issues_Phase_44.md) (the Task
227 notes in each task log); Task 227 reads them at its start.

## Phase 45 — Completed / Archived

SaaS-lane Tasks 225–229 are accepted. Their task contracts and
completion-time scope are in
[the Phase 45 archive](execution-plan/archive/phase-45.md). The app runs on
local Supabase; no migration changed, so nothing went to production. Phase 35
MI-19 closed in Task 229. Carried items are in
[Issues_Deferred.md](issues/Issues_Deferred.md): MI-24 (theme stage), mi-1
(Task 245), mi-2 (Task 246), mi-3 (Task 249) and Phase 35 MI-23 (its loading
screen, Task 234). Forward notes for Tasks 231, 232, 233, 234 and 235 are in
[the Phase 45 ledger](issues/Issues_Phase_45.md) (the Task 226–228 logs);
each task reads its notes at its start.

## Phase 46 — Completed / Archived

SaaS-lane Task 230 is accepted. Its task contract and completion-time scope
are in [the Phase 46 archive](execution-plan/archive/phase-46.md). Dexie,
`fake-indexeddb`, the development slice page and the client orphan path are
gone; the Supabase store is the only `DataStore`. No migration changed, so
nothing went to production. Nothing is carried over.

## Phase 47 — Completed / Archived

SaaS-lane Tasks 231–234 are accepted. Their task contracts and
completion-time scope are in
[the Phase 47 archive](execution-plan/archive/phase-47.md). Ordinary writes
show at once and roll back on a refusal, toasts go through one helper, group 3
controls show the delayed loader, the connection monitor gates writes while
offline, and the sidebar account icon carries the connection badge. No
migration changed, so nothing went to production. Phase 35 MI-23 closed in
Task 234. Nothing is carried over.

## Phase 48 — Completed / Archived

SaaS-lane Tasks 235–240 and 238A are accepted. Their task contracts and
completion-time scope are in
[the Phase 48 archive](execution-plan/archive/phase-48.md). The app has guests
on a demo seed, GitHub and Google sign-in behind the account modal, account
deletion, the daily guest cleanup and the narrow-window notice, and it is named
Grid. Migrations `20261037000000` to `20261040000000` are on production, the
real-account limits are halved (MI-8 closed) and Phase 50 mi-1 closed in Task
235. Phase 48 mi-1 to mi-6 are in
[Issues_Deferred.md](issues/Issues_Deferred.md). The URL is announced after the
production smoke, whose result is in
[the Phase 48 ledger](issues/Issues_Phase_48.md).

## Feedback Lane — Phases 49–50

Authority: [feedback DECISION](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
F01, F03–F10, F12, F15, the F16 create-dialog change and dropped breadcrumb
toast, and F21–F33, under its
[PROMOTION_MAP](brainstorming/2026-10-18-staging-item-status-feedback/PROMOTION_MAP.md)
(promotion ②); SPEC §Item status presentation, §Breadcrumb reveal and Home
button, §Toasts, §Feedback copy, §Development state switch; DESIGN_TOKENS
§Feedback Status Surfaces, §Color Theme System and the DP amendments it names;
SCHEMA §Not ported.

Flow review: [Phases 49–50 flow review](reviews/phase-49-50-flow-review.md).

Phase waits are in [Lanes and phase waits](#lanes-and-phase-waits): Phase 49
waits for none and runs beside Phases 42–44; Phases 45 and 47 wait for it.
Phase 50 waits for Phases 49 and 45, runs beside Phases 46–48, does not block
Phase 48 and closes before the theme stage.

### Shared rules for every feedback-lane task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` on every code task; the
  close of each phase runs `pnpm test:db` under the CLAUDE.md Local Supabase
  rule once `main` has it (Task 213); before that the close ledger records it
  as not applicable. Decision-only Task 242 runs `git diff --check`.
- **Database:** no task edits `supabase/`, except the one test block Task 249
  deletes (user, 2026-10-31). From Phase 50 the browser checks run
  on local Supabase (Phase 45 is on `main`); a task never resets the database
  or adds a migration, and seeds again after a SaaS-lane reset.
- **Checkpoints:** a user-visible task is checked in the running app in
  `griddo`, `retro-mac` and `neumorphism` for correct rendering and in
  `claymorphism` only for not breaking (F29), light and dark, at 1920×1080 and
  at 1024px with the Pool open where the Inbox is involved, with the
  plain-Korean "what to look at" list. From Task 243 on, status states are
  forced with the development state switch.
- **Looks:** no visual value is chosen before `DP-FB-01` is recorded (Task 242).
- **Review:** a task that changes state logic, timing, DnD or focus order gets
  an `expert` review before acceptance.
- **Cross-lane files:** see the `cross-lane`, `saas-*` and `feedback-*` rows of
  the [writer register](#shared-file-writer-register-and-mutex-policy); the lane
  that merges second resolves conflicts when it merges `main`.

## Phase 49 — Completed / Archived

Feedback-lane Tasks 241–244 are accepted. Their task contracts and
completion-time scope are in
[the Phase 49 archive](execution-plan/archive/phase-49.md). Carried items
mi-1, mi-2 and mi-3 are in [Issues_Deferred.md](issues/Issues_Deferred.md)
and bound to Task 248 (Phase 50), whose entry below carries them.

## Phase 50 — Completed / Archived

Feedback-lane Tasks 245–250 and repair Task 245A are accepted. Their task
contracts and completion-time scope are in
[the Phase 50 archive](execution-plan/archive/phase-50.md). Inbox statuses sit
on the item, the Undo slot carries the Undo status, the sidebar Home button
reveals the breadcrumb, no Grid cell is reserved for it, and the last selected
Scratch persists per device. Phase 35 MI-14 and MI-21, Phase 45 mi-1, mi-2 and
mi-3 and Phase 49 mi-1, mi-2 and mi-3 closed in these tasks. No migration
changed, so nothing went to production. Carried items are in
[Issues_Deferred.md](issues/Issues_Deferred.md).

## Phase 51 — Completed / Archived

Stabilization Tasks 251–254 are accepted. Their task contracts and
completion-time scope are in
[the Phase 51 archive](execution-plan/archive/phase-51.md). System Nodes no
longer age, a Grid the account cannot use shows an unavailable screen, one
`Esc` closes one Inbox layer, and a held Inbox command whose surface is gone
is checked by the lock owner. ISSUE-16-03, ISSUE-20-03, ISSUE-20-04, Phase 48
mi-7, Phase 50 mi-6 and mi-8 and the Tasks 245A/246 residual closed in these
tasks. No migration changed, so nothing went to production. Carried items are
in [Issues_Deferred.md](issues/Issues_Deferred.md).

## Account Backup — Phases 52–54

Authority: the account-backup [DECISION](brainstorming/2026-11-01-account-backup/DECISION.md)
and the deletion-grace [DECISION](brainstorming/2026-10-31-account-deletion-grace-period/DECISION.md)
under the backup [PROMOTION_MAP](brainstorming/2026-11-01-account-backup/PROMOTION_MAP.md)
(B1–B18); SCHEMA [Account backup amendment](SCHEMA.md), §Schemas and roles,
§Tables, §RLS and grants, §Backup functions, §Snapshot, §Locks, §Account
deletion, §Guest cleanup and §Account backup; SPEC
[Account Backup Amendment](SPEC.md#account-backup-amendment--2026-11-05),
Architecture Decisions 1 and 2, §Account backup, §App-level screens,
§Feedback copy and §Environments And Hosting; DESIGN_TOKENS `DP-BACKUP-01`;
PLANNING_STANDARD §5.2 Phases 52–54 row and §6; CLAUDE.md Architecture 1, 2
and 10, §Gates and §Production.

Flow review: [Phases 52–54 flow review](reviews/phase-52-54-flow-review.md)
covers all three phases.

### Lanes and phase waits

All three are `db` lane phases (CLAUDE.md §Workflow, Phase waits), so only one
is open at a time; the app lane (Phase 51, later the FE/Visual pass) may run
beside any of them.

| Phase | Waits for (Final Close and `main` sync) |
|---|---|
| 52 | None. May run beside Phase 51 |
| 53 | Phase 52 |
| 54 | Phase 53: it reuses 53's other-tab follow (`BroadcastChannel`) and its blurred-frame dialog (B15). The deletion-grace SQL needs only Phase 52 |

Each phase leaves `main` working and protects more: 52 backs up real data, 53
makes it restorable and retires the manual dump, 54 protects from a mistaken
deletion.

### Shared rules for every Phase 52–54 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` included, on every task;
  `pnpm check:edge` on every task after Task 255 adds it. A user or production
  step runs `git diff --check` and whatever its task names.
- **SQL:** every task that adds or changes a database function or table
  follows the SQL function checklist in PLANNING_STANDARD §6, adds the
  cross-account and concurrency tests SCHEMA names for it, and gets an
  `expert` review before acceptance. A backup function returns no envelope, so
  the change-set test does not apply to it; `cancel_account_deletion()` keeps
  it. `restore_account()` returns the envelope without `changes`, since the
  restoring tab drops its snapshot and repeats entry (SPEC §Account backup,
  End), so the change-set test does not apply to it either (user,
  2026-11-07).
- **Edge Function:** every task that changes `supabase/functions/` gets an
  `expert` review before acceptance; its refusal tests send the refused
  request (a body naming another account, a missing or wrong shared secret, an
  `anon` key) and prove the refusal.
- **Local Supabase and storage:** the CLAUDE.md Local Supabase rules apply;
  object tests write only under random user ids and delete their keys (SCHEMA
  §Account backup, Tests).
- **Secrets:** never in chat, Git, logs or the ledger; the ledger records only
  that and when one was set (CLAUDE.md §Production). Local values live in
  `.env.local`, and `.env.local.example` lists their names.
- **Checks:** the agent runs every functional check. Only Tasks 258, 262 and
  266 have a user visual checkpoint (PLANNING_STANDARD §5.2), each prepared
  with the development state switch (CLAUDE.md Forced states).
- **Production:** no production deploy, migration or secret during a phase
  except in its close task (259, 264) and the close itself, after the user's
  approval, in the CLAUDE.md §Production order.
- **App lane coordination:** a UI task (258, 262, 266) merges `main` when it
  starts, since the app lane may have changed the sidebar or the account
  modal. A step that resets the local database (every `pnpm test:db`, the dump
  restore test of Task 259) runs while the app lane is not in a browser check;
  the app lane seeds again after it.
- **Learnings flow:** as Phase 51 (ST29), each close records per task whether
  the work plan carried a `Learnings:` line from
  `docs/execution-plan/LEARNINGS.md` and whether the checkpoint carried a
  `Lesson:` line. A close-time observation, not an acceptance criterion.

### User preparation

Each item is done by the user before the task named, outside chat and Git
(B13).

| Before | Item |
|---|---|
| Task 255 | Check the R2 prices again (DECISION §Why R2); enable Cloudflare R2 (it may ask for a payment method); a development bucket and a token scoped to it, into `.env.local`. `.env.local` never holds a production token or ping URL, since the local cron also runs daily |
| Task 259 | A production bucket and a read-write token scoped to it; a Healthchecks.io account with a daily check (one-day period, three-hour grace; confirm email alerts); the backup-only shared secret; approval of the dump, the function deploy, the secrets and the migrations |
| Task 263 | A read-only token for the production bucket and a second Healthchecks.io check (31-day period), in `chmod 600` files on the Mac and the password app |
| Task 264 | A Google identity on the owner's production account (the drill signs in with Google only); a free active-project slot (no other free project active); the drill project and a drill-only bucket with its own token; the drill project's callback on the development Google client and its redirect allow-list (removed after); approval of the Phase 53 close steps |
| Monthly, from Task 263 | Run the restore check; on a Healthchecks.io email, read the details in the database |

The interim dump of 2026-11-04 (`~/griddo-dumps/2026-11-04/`) is deleted
within 7 days after Task 259's dump passes its restore test (Task 259 step
8).

## Phase 52 — Completed / Archived

Account backup Tasks 255–259 are accepted. Their task contracts and
completion-time scope are in
[the Phase 52 archive](execution-plan/archive/phase-52.md). Signed-in
accounts are backed up daily to R2 by the backup Edge Function, `Back Up Now`
and the status sit behind the sidebar `Backup` button, a missed summary ping
alerts the owner, and an account's R2 objects are deleted with it. Three
migrations, the function, its secrets and the Vault entries are on production
(Task 259, 2026-11-06 to 2026-11-07). Carried items are in
[Issues_Deferred.md](issues/Issues_Deferred.md): mi-2 to the Task 260
`expert` review, the undecodable-token 502 to Task 261, the Task 260 note,
and the post-merge smoke with the close dump deletion by 2026-11-13.

## Phase 53 — Completed / Archived

Account restore Tasks 260–264 are accepted. Their task contracts and
completion-time scope are in
[the Phase 53 archive](execution-plan/archive/phase-53.md). `Restore…` in the
`Backup` dialog restores the account from a chosen backup after saving a
pre-restore file, the restoring screen streams the steps and other tabs follow
it, the monthly `pnpm check:restore` proves the latest production backup
restores, and the recovery drill rebuilt the owner's account in a new project.
The migration and the function (version 4) are on production (Task 264,
2026-11-08); the retirement record of the manual dump holds (B17). Carried
items are in [Issues_Deferred.md](issues/Issues_Deferred.md): mi-3 (the
restore list shows a copied file's copy time), mi-4 (restore staging at the
old caps) and the load-dependent `triage-workspace.test.tsx` failure (mi-5,
with mi-1).

## Phase 54 — Completed / Archived

Account deletion grace period Tasks 265–266 are accepted. Their task
contracts and completion-time scope are in
[the Phase 54 archive](execution-plan/archive/phase-54.md). A deletion request
now waits 24 hours before the cleanup deletes the account;
`cancel_account_deletion()` clears it, and a new sign-in to the account shows
the deletion-grace dialog with the deadline, a countdown from the server's
time and `Cancel deletion`, which the browser's other tabs follow. The
migration reached production at the close, after the manual dump and the
`internal.dispatch_backups()` rehearsal (ledger, Close). Nothing new is
deferred.


## Real-Use Basket and DB Side Line — Phases 55–56

Authority: the real-use feedback
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Phases"
(2026-11-11), "After the mockup", "Workflow trial in Phase 55" and "Phases 55
and 56 promoted" (user, 2026-12-12), with P1-1, P2 (Promote to Node), P4-5,
P4 "Small-fix basket now" and "Sidebar zone B"; the mockup's
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
"Completion rule" (2026-11-18), "Aging and deadlines" and "Aging pause"
(2026-11-19) and "Zone B favorites" (read only: the limit is a screen rule);
the account-backup [DECISION](brainstorming/2026-11-01-account-backup/DECISION.md)
§Retiring the manual dump (B17); SCHEMA
[Real-use amendment](SCHEMA.md), nodes (`favoriteOrder`, Completion),
§Constraints, §Exposed functions, [Favorites](SCHEMA.md#favorites), §Locks,
§Account backup (backup list, Format versions), Hook 1 and Key Queries (Node
completion check, Global urgency, Aging state); SPEC
[Real-Use Amendment](SPEC.md#real-use-amendment--2026-12-12), Quick Capture
Create, Bit Detail Popup, Complete Bit urgency, §Feedback copy (Dialogs and
shell), §Account backup (Restore) and §Environments And Hosting (Migrations,
Backup); PLANNING_STANDARD §5.2 Phases 55–56 row and §6; CLAUDE.md
§Workflow (Gates, Lanes and waits, Production, Backup).

Flow review: [Phases 55–56 flow review](reviews/phase-55-56-flow-review.md)
covers both phases.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 55 | app | None. Runs beside Phase 56 |
| 56 | db | None. Runs beside Phase 55 |

The visual stage's `/craft-docs` waits until Phases 55 and 56 close and their
results are reviewed with the user (DECISION "The visual stage waits", user
2026-12-12); Phase 55's close also decides the visual phases' workflow
(DECISION "Workflow trial in Phase 55"). The order after these two is in the DECISION "Phases"; each later phase
gets its number, contents and merges at its own `/craft-docs`.

Phase 55 changes `package.json` and `pnpm-lock.yaml` (Task 268: Next.js;
Phase 56's Task 273, the Supabase CLI, was removed on 2026-12-12), and Task
274 adds `favoriteOrder` to the `Node` type, which every Phase 55 test factory
that builds a `Node` must then carry. The phase that merges second takes
`main`, runs `pnpm install`, fixes what the other side's change asks of its
own files and runs its full gate again (Shared-File Register, `cross-lane`).

After the Phase 55 merge (a framework upgrade), a short production check
signed in: Home, a Grid, the Calendar and a Bit popup load with no console
error; the post-55/56 review session does and records it, since the phase
branch is gone after the merge (user, 2026-12-13, Phase 55 close).

**Out of scope, from the mockup:** the two urgency levels (card family phase);
the R14 Pool alignment and Phase 51 mi-6 (dropped: the Calendar Pool is
redesigned and Inbox status display B removes the per-row `Check again`); the
other DB work the mockup made (built-in Nodes sidebar-only, the one-step
staging type change, Trash restore beside an archived parent, retiring
Bit-only archive, the Calendar Node, the Bit span), each placed right before
the screen phase that uses it (expand rule); every look change.

## Phase 55 — Completed / Archived

Real-use basket Tasks 267–272 are accepted; their task contracts and
completion-time scope are in [the Phase 55 archive](execution-plan/archive/phase-55.md).
The system Node pages create outside a Grid and the parent selector lists only
live ordinary Nodes; Next.js is 16.5.1; the create and edit dialogs scroll
inside; dialog creates start in the kind's half of the Grid; a complete Bit
has no urgency and a Bit without Chunks can be promoted; aging follows P1-1
with the mockup's amendments. No migration. Workflow trial #8 is judged in the
post-55/56 review session, which also does and records the post-merge
production check (user, 2026-12-13). Deferred: mi-1 (no task bound), mi-2 and
mi-3 (P4 dialog phase), mi-4, mi-6 and mi-7 (card family phase).

## Phase 56 — Completed / Archived

Favorites storage and restore list Tasks 274–275 are accepted; Task 273 (Supabase
CLI v3) was removed before it started (user, 2026-12-12). Their task contracts
and completion-time scope are in [the Phase 56 archive](execution-plan/archive/phase-56.md).
Nodes carry `favorite_order`, written only by `set_favorite()`, which no
component calls yet; the backup list dates each daily file by its name, so a
copied file shows its own date. The migration and the function reach
production at the close, the first without the manual dump (ledger, Close).
Deferred: mi-1 (to the phase that gives `set_favorite` its first caller) and
mi-2 (retro-mac pre-restore row overflow, from Phase 53).

## Visual Stage Bundle 1 — Phases 57–58

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§2–§3.1a; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Frame"
and "Part inventory", "Phases" ("Before the first visual phase", "Visual task
size", "After Phases 55 and 56", "Visual stage bundle 1", user 2026-12-12 to
2026-12-14); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Staging type change", "Round 2", fonts, "For the control tower"); the
Korean-first [DECISION](brainstorming/2026-11-17-korean-first/DECISION.md)
(default language, round ②-가) with `copy/ko-copy.tsv` and
`copy/ko-demo.tsv`; CLAUDE.md Architecture Rules 6, 8, 9 and §Workflow;
DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57);
SPEC [Visual Stage Amendment](SPEC.md#visual-stage-amendment--bundle-1-2026-12-14),
Architecture Decisions 10, 11 and 17, Routes, [Copy and Localization](SPEC.md#copy-and-localization);
SCHEMA Visual stage bundle 1 amendment, stagedCandidates, the atomic command
matrix (Change staged type), Inbox/Triage command functions, §Locks and
§Database tests; PLANNING_STANDARD §5.2 (Phases 57 and 58 rows), §5.4 and §6.

Flow review: [Phases 57–58 flow review](reviews/phase-57-58-flow-review.md)
covers both phases.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 57 | app | None (Phases 55 and 56 are closed). Runs beside Phase 58 |
| 58 | db | None. Runs beside Phase 57 |
| 59 (only if needed) | app | None. Exists only for an applying high or critical Next.js security advisory; it starts even while Phase 57 is open and merges first (a security exception), and Phase 57 then takes `main` |

The two phases share `src/lib/db/` only through Phase 58 (Phase 57 reads it)
and the development state switch (Phase 57's language switch in
`src/components/dev/state-switch-panel.tsx`; Phase 58's new method in the
injection wrapper of `src/lib/dev/state-switch.ts`); the Shared-File Writer
Register lists them. The phase that merges second
takes `main`, runs `pnpm install`, fixes what the other side's change asks of
its own files and runs its full gate again (Shared-File Register,
`cross-lane`). Both phases starting on one day share the local Supabase: the
app-lane start leaves out the DB gates (trial #11 below). Phase 59, if it
exists, follows the same rule for its `pnpm test:db` while Phase 58 is open.
Phase 57 prepares windows on local Supabase for its user stages. Since the
two ledgers live in different worktrees, a hold file on the machine
(`/tmp/griddo-local-supabase.hold`, outside Git) carries the signal: Phase 57
writes it (phase, task, time) when it hands a prepared window to the user and
deletes it after the user's judgment; Phase 58 checks for it before every
`pnpm test:db` (a reset) and waits while it exists, reporting to the user a
file older than 12 hours instead of waiting on it; and a Phase 57 stage seeds
again and re-prepares its window right before handing it to the user.

The next bundle is planned while this one is built (PROMOTION_MAP "One
bundle at a time"); its `/craft-docs` updates the map.

### Workflow trials (ledger-header lines that `/run-phase` writes)

From the real-use DECISION "After Phases 55 and 56" and "Visual stage bundle
1" and claude-workflow issues #3, #8, #10, #11, #12. Skills stay unchanged;
these lines are the rules.

- **#8 continued (Phases 57 and 58).** Each task runs in one Opus (effort
  high) `/run-task` session with no advisory session; spec-complete pieces go
  to single-use Sonnet `worker` subagents; an `expert` subagent reviews the
  work plan, every stage that changes logic, and the finish. Safeguards:
  (a) the finish review gets only this plan's task text, `git diff` and the
  gate results, not the session's account in the ledger; (b) every review
  request uses one fixed form the session only fills in (task, stop);
  (c) a `marked` finding (code path, trigger and consequence) is applied by
  default whatever its severity, and the session may not drop it alone: a
  rebuttal goes to the user beside the reviewer's own words (the skill
  applies only marked high findings by itself, #3); (d) each task's
  `Trial #8:` line carries Phase 55's fields (relays, the stages `expert`
  reviewed, visual rounds, defects after acceptance, usage) plus
  `workers <n>`. Open findings are judged by the
  working session under rule (c). The trial is judged at Phase 57's close
  whatever the count (user, 2026-12-14); the close reports Phase 57's user
  visual judgments (PLANNING_STANDARD §5.4 counting; Phase 57 plans six), and
  if they were fewer than planned, whether to continue the trial into the
  next phase is discussed with the user then. It is judged by Phase 55's measures: relays, rounds
  to visual acceptance, defects after acceptance, usage per task and the
  user's sense of it. A defect found after acceptance of a kind an advisory
  review would have caught puts an advisory session back beside the next
  task (DECISION "After Phases 55 and 56"; claude-workflow #8).
- **#11 (Phase 57's start).** If Phase 58 is open or starts the same day,
  Phase 57's baseline leaves out `pnpm test:db` and `pnpm check:edge` and
  records why; the two starts never run DB gates at the same time.
- **#12 two tracks (Phase 58), run in the #8 way** (one session with `worker`
  and `expert` subagents and the safeguards above; #12 "builds on #8"). Its
  tasks have no visual judgment, so they
  run on without stopping: work plan, `expert` review, build, review, gate,
  commit, then the next task. They stop only for (1) a product choice the
  documents do not settle, (2) a scope change, (3) anything irreversible
  (production, data), (4) a marked finding the session disputes, (5) repeated
  failure. Inside this track the user's go-ahead is given in advance (trial
  only; it changes the user's "no implementation without explicit approval"
  rule for this track): when the user approves the trial lines at
  `/run-phase 58`, the ledger header records `Decision: advance go-ahead for
  every task's work plan and stages on the #12 run-on track, except its five
  stop conditions (user, <date>)`, and the working session does not stop on
  that line's basis. The user accepts on one digest sheet (what changed,
  what was decided as recommended and how to reverse it, findings not
  applied, proposed deferrals); `[x]` is given there. The production close
  keeps the user's approval.
- **#3 confirmation (Phases 57 and 58).** At each Finish every `open` finding
  line is judged, and the ledger stays a length the user accepts.
- **#10 test (this plan).** Every check in PLANNING_STANDARD §5.2's Phase 57
  and Phase 58 rows appears in a task's Verification below.

## Phase 57 — Foundation: tokens, parts catalog, Korean groundwork, comparison tool

App lane, branch `phase-57/visual-foundation`. The new default theme becomes
the only theme on screen; today's screens keep their structure on the new
values ("mixed, not broken"); the copy resources, particles, dates and the
composition guard arrive; the comparison tool and the board-data fixture
serve every later visual task. No scenes of its own (PROMOTION_MAP §5).

**Task order:** 277 → 278 → 279 → 280 → 281 → 282, each waiting for the one
before (277's tool serves
279–282; 278 must make the hidden themes unreachable before 279 switches the
values; 279's fonts come before 280's Korean strings; 281–282 restyle parts
on 279's tokens and 280's resources; all of them touch `globals.css` or
`layout.tsx`).

### Shared rules for every Phase 57 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge`
  on every task; the close runs both once under the Local Supabase rule,
  after merging `main`.
- **Database:** no task edits `supabase/`; the board-data fixture writes
  through the app's own functions; a task seeds again after a DB-lane reset.
  A task that finds it needs SQL stops and reports to the user.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4);
  the hidden themes and dark mode are not checked. Visual tasks name their
  answer key with the multiplied total (§5.4 "Task format") and run the
  comparison tool before every user stage. Mixed, not broken: after the
  switch, a finding that blocks use (clipped text, a control out of reach,
  body text below the contrast minimum) is fixed in that task with the
  smallest change; one that only looks awkward goes to the ledger, handed to
  the phase that redraws the screen (DESIGN_TOKENS token rule 6); an old
  screen is never redesigned here.
- **Hidden themes:** Task 278 makes them unreachable first; Tasks 281–282
  remove the hidden themes' CSS and the theme-only assertions of the tests
  of the parts they rebuild, keeping behavior and role checks without a theme
  (DECISION "Visual stage bundle 1" (B)).
- **Copy:** a task moves only the strings it names into the resources.
- **Checks:** the agent runs every functional check in the isolated
  Playwright browser on local Supabase (`scripts/dev-fixtures/`); user visual
  checks happen in the prepared window (CLAUDE.md Test data). The ledger
  counts the user visual judgments and the first-judgment pass rate (§5.4).
- **Review:** trial #8 above; an `expert` review of every task's finish
  before acceptance.
- **Production:** no migration, so the merge is the deploy. After the merge,
  a short production check signed in: Home, a Grid, the Calendar and a Bit
  popup load with the new values, Korean text renders in Pretendard, and no
  console error appears; the session that merges records it.
- **Daily-use findings:** a bug the user finds in real use during the phase
  goes into the Phase 57 ledger; the user decides by its size whether it joins
  this phase or is deferred.
- **Next.js advisory:** `/run-phase 57` reads the Next.js security advisory
  (when it is out) and writes one ledger line: applies or not, severity, why,
  by the test in [Phase 59](#phase-59--nextjs-security-release-only-if-needed);
  a later advisory is read when it comes. Only an applying high or critical
  one creates Phase 59; Phase 57 itself holds no Next.js task.

### Task 277: [x] Comparison tool and board-data fixture

**Files and actions:**
- `scripts/visual-compare/` (standalone Node and Playwright, never in the app
  bundle; the board is served from a local checkout of
  `jwk26/grid-final-board` at `d32fc5f`, named by an environment variable,
  not committed): a **screen mode** that renders a board scene and a `main`
  URL 1:1 at one viewport and theme, and a **part mode** that compares one
  element of a board scene with one element of a `main` page (a catalog part
  against the same part in a scene). It applies the board traps of
  PLANNING_STANDARD §5.4 (about:blank between scenes, 2.4 s wait, pointer
  parked, fonts ready, scaled stages measured by `offsetWidth`), pairs
  elements by their fixed `data-*` slots or a per-surface mapping file
  (`scripts/visual-compare/maps/`), reports unpaired elements instead of
  dropping them, and lists computed-style differences (colour, size,
  spacing, border, radius, shadow, type) with side-by-side crops into a
  git-ignored output folder. `playwright` becomes a development dependency
  (`cross-lane`); for the `main` side the tool installs `board-data.js` and
  reuses its signed-in session.
- `scripts/dev-fixtures/board-data.js`: gives the browser a fresh local
  guest, whose first `ensure_account` copies the guest seed
  (`supabase/migrations/20261038000000_demo_seed.sql`, read, not changed)
  exactly as a first visit does, ages, "n일 전", archived and trashed times
  and consumed Breakdown rows included (user, 2026-12-18, Task 277 Q1; it
  replaces a labelled fixture user written function by function, which could
  not backdate server `mtime` and `createdAt`). The `ko-demo.tsv`
  corrections bring the board to the seed, so the seed is the world; the
  board-only items (휴지통's invented rows, 아카이브's projects, the invented
  아이디어 rows) are added by the phase that redraws those screens. Every run
  starts from a new guest. It refuses non-local page and Supabase URLs as
  `inbox-triage.js` does; usage in its header (install, seed, the ids it
  returns).
- `.gitignore`: the tool's output folder.

**Dependencies:** Phase 57's lifecycle gate.

**Authority:** real-use DECISION "Visual task size" 1; PLANNING_STANDARD
§5.4 ("Comparison tool and task size", "Same data before comparing",
"Measuring the board"); CLAUDE.md Test data and References.

**Observable acceptance:** after the fixture seed, `main`'s Home shows the
board's Home names in the board's cells; a screen-mode run of
`#/grid/default/home` against `/` at 1920×960 lists its differences by
category with crops, and names unpaired elements; a part-mode run compares the
board's create-dialog title field with `main`'s; a second run gives the same
list; the fixture refuses a non-local URL.

**Verification:** gate; the agent's runs on 3 scenes (`#/grid/default/home`,
`#/grid/default/project`, `#/task/default/open`) × Default × 2 widths
(1920×960, 1024×768) = 6 screen comparisons plus 1 part comparison, with the
difference counts per category in the ledger (a board row drawn only at 1920,
such as `#/task/default/open`, is compared at 1024 with `main` at 1024×768
against the board's 1920 picture, inside its window only, marked "board at
1920"; Tasks 281 and 282 use the same rule and set their counts in their work
plans; user, 2026-12-18, Task 277 Q2); a test or run that the fixture
refuses a non-local URL.

**Commit message:** `feat(dev): add the board comparison tool and the board-data fixture`.

### Task 278: [x] Five themes, the visible list and light only

**Files and actions:**
- `src/lib/color-themes.ts` and test: the five known ids (`griddo`, `ink`,
  `retro-mac`, `neumorphism`, `claymorphism`), the visible list (`griddo`
  only), the labels in one place ("Grid", "Ink", "Retro Mac", "New Morphism",
  "3D Clay"), and the applied-theme rule: a stored id applies only when
  visible, otherwise `griddo`, and storage is never rewritten by it;
  `buildNoFlashScript()` follows the rule.
- `src/stores/color-theme-store.ts`, `src/components/layout/color-theme-provider.tsx`
  and tests: keep the stored value, apply the visible theme.
- `src/components/layout/color-theme-toggle.tsx` and test: lists visible
  themes only, labelled "Grid"; with a hidden theme stored, it marks the
  applied theme (Grid) as current and focuses it on open, and choosing Grid
  writes `griddo`.
- `src/app/providers.tsx`, `src/components/layout/theme-toggle.tsx`,
  `src/components/layout/sidebar.tsx` and tests: light only (a stored dark
  choice and a system dark preference leave no `.dark`); the dark switch is
  not rendered.
- No CSS for `ink` yet (not visible).

**Dependencies:** Task 277.

**Authority:** DESIGN_TOKENS Visual Stage Contract "Theme set"; CLAUDE.md
Rule 8; SPEC Architecture Decisions 10 and 17; real-use DECISION "Visual
stage bundle 1" (theme ids).

**Observable acceptance:** a device with `griddo-color-theme` set to
`retro-mac` shows Grid and still holds `retro-mac`; a stored dark choice and
an OS dark preference both show light; the sidebar has no dark switch; the
theme picker offers only "Grid".

**Verification:** gate; unit tests of the no-flash script and the store for a
visible, a hidden and an unknown stored id (storage unchanged in each); a
test that `.dark` is never applied; the agent's isolated-browser check of the
stored-hidden, stored-dark and emulated-OS-dark cases at 1920×960.

**Commit message:** `feat(theme): five known themes, a visible list and light only until the link`.

### Task 279: [x] The new default values and fonts (`DP-VIS-01`)

**Files and actions:**
- Stage 1, `DP-VIS-01`: a served sheet renders, side by side in `main`
  parts, the measured candidates of each scattered Default role (token
  inventory "Conflicts" 9–15 and 20: placeholder greys, search-field radii,
  dialog radius and shadow, focus-ring shapes, secondary greys, veil blur,
  toolbar button heights), each colour with its contrast on the surfaces it
  sits on and the minimum its role needs (4.5:1 for body, secondary and
  placeholder text; every measured placeholder candidate is below it, so the
  sheet adds the nearest passing value beside them and the user chooses,
  any exception recorded as the Ink contrast exception is); the user picks one per role; the picks are committed into
  DESIGN_TOKENS (a `DP-VIS-01` record) and the ledger. A picked value that
  fails its minimum goes back to the user, never changed silently
  (PLANNING_STANDARD §2). Stage 2 starts only after that record is
  committed.
- Stage 2: `src/app/globals.css` default values by DESIGN_TOKENS token rules
  1–5 (existing names keep their roles; `--selection-*` and the other new
  roles added; the bridge only where utilities need it); `src/app/layout.tsx`
  fonts: Hanken Grotesk through `next/font/google`, and Pretendard Variable
  from the `pretendard` package's dynamic-subset files (split by
  `unicode-range`, so every Hangul syllable a user types renders while only
  the used chunks load; `package.json` and `pnpm-lock.yaml`, `cross-lane`;
  its SIL OFL licence text kept with the files), Pretendard at 96 % beside Hanken everywhere in Default (corrected from "the 96 % Grid-card face", user 2026-12-19, Task 279 Q5),
  `keep-all`; the token table's Default rows written into DESIGN_TOKENS;
  `src/app/dev/parts/` created, development only (absent from the production
  build), with a token page (swatches, type scale, radius and shadow
  samples).
- Stage 3, the mixed-screen check below, with fixes only for findings that
  block use.

**Dependencies:** Task 278.

**Authority:** DESIGN_TOKENS Visual Stage Contract (token rules 1–6, fonts,
parts catalog); the token inventory; SPEC Routes (parts catalog).

**Visual reference:** stage 2's token page against crops from
`grid-final-board@d32fc5f` `#/grid/default/home`, `#/grid/default/project`,
`#/task/default/open`, `#/create/default/bit-new`, `#/menu/default/node-point`,
`#/toast/default/restored`, `#/ideas/default/rest`, `#/trash/default/rest`
(Default; 1920×960) = 8 × 1 × 1 = 8 comparisons.

**Observable acceptance:** the user's `DP-VIS-01` picks are in DESIGN_TOKENS;
the app shows the new Default colours and fonts, Latin text in Hanken Grotesk
and Korean in Pretendard (rendered faces, not only declared); the token page
matches the board crops or each difference has its reason; no finding that
blocks use remains on the 16 checked screens; `/dev/parts` answers not found
in a production build.

**Verification:** gate; the user's two judgments (the `DP-VIS-01` sheet; the
token page against the 8 crops); the agent's mixed-screen check of 16 screens
(Home Grid, a project Grid, the Bit popup, create Bit, create Node, edit
Node, Calendar weekly, Calendar monthly, Trash, Archive, Inbox, the account
dialog, the backup dialog, the search overlay, the command palette with the
quick capture, the loading screen) × 2 widths (1920×960, 1024×768) = 32
checks for overflow and contrast, findings counted by "blocks use" and
"awkward" in the ledger; the rendered-font check (CDP platform fonts) on one
Korean, one rare-syllable Korean (for example `똠똡`) and one Latin text
node; a production-build check that `/dev/parts` answers not found and that a
catalog-only marker string is absent from `.next/static` (as the state
switch's `STATE_SWITCH_MARKER` check does).

**Commit message:** `feat(theme): the new default values and fonts`.

### Task 280: [x] Korean groundwork

**Files and actions:**
- `src/lib/locale/` and tests: language ids (`ko`, `en`), default `ko`, the
  storage key, the no-flash part that sets `<html lang>` before hydration; the
  particle helper (을/를, 이/가, 은/는, 과/와 … from the last Hangul syllable;
  the paired form after a Latin letter, digit or symbol); the date and time
  formatter for both languages (SPEC Copy and Localization "Dates and
  times"; the English forms are today's English outputs, except the ago
  forms in plain words and the 12-hour time after Today and Yesterday — user,
  2026-12-19, Task 280 Q4–Q5), wired only into
  the restyled parts and the catalog (W5); the composition guard.
- `src/stores/locale-store.ts` and test; `src/app/layout.tsx` (`lang`).
- `src/lib/copy/`: the resource shape (one interface per module, a Korean
  and an English value per key) and the shared groups 공통 and 날짜 · 숫자 of
  `ko-copy.tsv`. A row moves only with a 확정 value; the task writes its
  English into the table's 영문 확정 column by SPEC Copy and Localization
  "English copy" (from the Korean's meaning, never the old 영문 원문; the
  names on screen) and asks the user only about the rows that rule cannot
  settle (Korean-first DECISION "English copy follows the Korean", user
  2026-12-14); other rows wait for their screen's phase. The existing
  English-only modules `src/lib/copy/feedback.ts` and
  `src/lib/copy/inbox-triage.ts` stay as they are; the new shape applies to
  the modules this task creates for the moved groups, and those two move in
  the phases that redraw their screens (plan fix at the start, user,
  2026-12-18). They are used only in the parts Tasks 281–282 restyle and
  in the catalog; today's screens keep their English until redrawn (W5,
  user 2026-12-14).
- The development language switch in the development state switch panel
  (`src/components/dev/state-switch-panel.tsx`), development only.
- The composition guard on every text field: the inventory at the task's
  start (today 27 field elements in 18 files — `scratch-modal`,
  `command-palette`, `items-pool`, `node-pool`, `archive-view`,
  `bit-detail-popup` (2), `chunk-pool` (2), `chunk-item`, `search-overlay`,
  `grid-explorer-search-results`, `hierarchy-explorer`, `breakdown-panel`
  (2), `date-first-deadline-picker` (2), `scratch-pool`, `create-bit-dialog`
  (5), `edit-node-dialog` (2), `create-node-dialog` (2) — and the implicit
  form submits of the create and edit dialogs, the quick capture, the
  Calendar layout and the Grid runtime) is listed in the work plan by field
  and Enter action; every field whose Enter submits, commits, moves focus or
  navigates gets the guard; a field with no Enter action is listed as not
  applicable with its reason.

**Dependencies:** Task 279.

**Authority:** SPEC [Copy and Localization](SPEC.md#copy-and-localization)
"Locale"; Korean-first DECISION (default language; round ②-가 4, 8, 9);
real-use DECISION "Visual stage bundle 1" (language); SPEC Architecture
Decision 17 (presentation preservation).

**Observable acceptance:** a new device opens with `<html lang="ko">`; the
resources hold the moved 공통 and 날짜 · 숫자 rows in Korean and English, shown from
Task 281 in the restyled parts and the catalog while today's screens keep
their English (W5, user 2026-12-14); the development switch shows English and back
without losing an open draft or selection; `'캠핑'을`, `'세금 신고'를`,
`'Grid'을(를)`, `'2025'을(를)` come from the helper; dates read `11월 28일`,
`2일 전 추가`, `오후 5:00` in Korean and the English forms in English; in
every listed field, Enter during Korean composition does nothing and the
Enter after composition acts once.

**Verification:** gate; unit tests for the helper's table (Hangul with and
without a final consonant, Latin, digit, symbol endings), the formatter in
both languages and the guard; one composition test per listed field (the
count from the inventory, every field named) plus the implicit form submits;
the agent's isolated-browser check of the language switch and draft
preservation; Korean and English checked with the development switch for the
strings this task moved; every moved row has its 영문 확정 value in the copy
table (the count in the ledger), and the rows the rule could not settle are
listed with the user's answers.

**Commit message:** `feat(locale): Korean first, copy resources, particles, dates and the composition guard`.

### Task 281: [ ] Parts catalog: action and overlay parts

**Files and actions:**
- `src/app/dev/parts/`: pages per part group, every state its slots allow,
  Default light, the development language switch.
- `src/components/ui/button.tsx`, `input.tsx`, `textarea.tsx`, `dialog.tsx`,
  `alert-dialog.tsx`, `popover.tsx`, `tooltip.tsx` and tests: the new tokens
  and the fixed slots of DESIGN_TOKENS (button: `data-part="button"`,
  `data-variant` `normal`/`default`/`danger`, `data-small`, states; field
  and reason; dialog and alert `data-surface`, `data-tone`, `data-kind`;
  tooltip `data-surface="balloon"`, `data-tail`; the popover takes the new
  tokens only, its surface name coming with its first composite user); the
  strings they own from the resources, read through `useScreenCopy` (the
  screen-language boundary, SPEC Copy and Localization "Resources"), so today's
  screens keep their English.
- The hidden themes' CSS and theme-only test assertions of these parts are
  removed; behavior and role checks stay.

**Dependencies:** Task 280.

**Authority:** DESIGN_TOKENS Visual Stage Contract (fixed slots, parts
catalog); real-use DECISION "Part inventory" (tier 1); PLANNING_STANDARD
§5.4.

**Visual reference:** stage 1 (actions: button, field, reason) — board parts
in `#/create/default/bit-new`, `#/grid/default/home-qa-ask-esc`,
`#/trash/default/empty-dlg`, `#/launcher/default/find` (Default; 1920×960,
1024×768) = 4 × 1 × 2 = 8 comparisons; stage 2 (overlays: dialog, confirm,
popover, tooltip) — `#/task/default/open`, `#/task/default/deadline`,
`#/ideas/default/trash-confirm`, `#/account/default/signed`,
`#/calendar/default/week` (its key tip) = 5 × 1 × 2 = 10 comparisons.

**Observable acceptance:** the catalog shows each part in each state, and
the comparison tool's part runs show no difference left without a reason;
the parts carry their slots; today's screens that use them keep working.

**Verification:** gate; the comparison tool on every catalog part page at
1920×960 and 1024×768 (18 comparisons above); the user's two stage
judgments; the slot tests; the agent's isolated-browser check of every
catalog part page in Korean and English with the development switch (the
strings these parts own); the production-build marker check of Task 279
again; the mixed-screen check repeated on the screens
that use these parts (create Bit, create Node, edit Node, the account
dialog, the Bit popup) × 2 widths = 10 checks.

**Commit message:** `feat(parts): the parts catalog with action and overlay parts`.

### Task 282: [ ] Parts catalog: menu, toast, status and date picker

**Files and actions:**
- `src/components/ui/dropdown-menu.tsx`, `src/components/feedback/app-toaster.tsx`
  (and the toast CSS), `status-icon.tsx`, `pending-loader.tsx`,
  `src/components/ui/calendar.tsx`, `src/components/shared/date-first-deadline-picker.tsx`,
  `src/components/ui/scroll-area.tsx` and tests: the new tokens and slots
  (menu `data-surface="menu"`, `data-part` `item`/`reason`, `data-dim`;
  toast `data-surface="toast"`, `data-tone`, `data-part` `close`; loader
  `data-part="loading"`); the toast keeps its place and behavior (the line
  timer and Undo come with the menus phase); catalog pages for each; strings
  and dates through the screen-language boundary (`useScreenCopy`,
  `useScreenLanguage` with the Task 280 formatter; SPEC Copy and Localization
  "Resources"), and a toast raised outside rendering takes the language from
  its caller, so today's screens keep their English.
- The hidden themes' CSS and theme-only test assertions of these parts are
  removed; behavior and role checks stay.

**Dependencies:** Task 281.

**Authority:** as Task 281.

**Visual reference:** stage 1 (menu, toast) — `#/menu/default/node-point`,
`#/menu/default/bit-danger`, `#/toast/default/restored`,
`#/toast/default/trash-one` = 4 × 1 × 2 = 8 comparisons; stage 2 (loader,
date picker, overflow) — `#/states/default/loading`, `#/task/default/deadline`,
`#/create/default/due-conflict`, `#/task/default/long` = 4 × 1 × 2 = 8
comparisons.

**Observable acceptance:** as Task 281 for these parts; a toast, a menu and
the date picker on today's screens keep their behavior.

**Verification:** gate; the comparison tool on every catalog part page at
1920×960 and 1024×768 (16 comparisons above); the user's two stage
judgments; the agent's isolated-browser check of every catalog part page in
Korean and English with the development switch; the production-build marker
check of Task 279 again; the mixed-screen check repeated on the screens that
use these
parts (Home Grid card menu, the Bit popup with its date picker, the create
Bit dialog's date picker, a toast on Home, the loading screen) × 2 widths =
10 checks.

**Commit message:** `feat(parts): menu, toast, status and date picker parts`.

## Phase 58 — The Change staged type command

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

### Task 283: [ ] The Change staged type command (SQL)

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
- `supabase/tests/`: a suite for the command: both directions applied; the
  candidate first in its new subsection; versions + 1 exactly; the refusals
  in SCHEMA's order (`invalid_input` for a bad value; `invalid_target` for a
  candidate on another source; `not_found` for the source's Scratch missing;
  `invalid_target` for that Scratch trashed (through the ordinary Bit
  trash, which leaves its candidates), archived or outside the Inbox;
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

### Task 284: [ ] The client side, with no caller

**Files and actions:**
- `src/lib/db/database.types.ts` (generated), `datastore.ts`
  (`changeStagedType` with its command and result types),
  `supabase-command-calls.ts`, `supabase-store.ts` (the call; the envelope
  applied to the snapshot base), Zod for the command (SCHEMA §Zod), and a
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

## Phase 59 — Next.js security release (only if needed)

App lane, branch `phase-59/nextjs-security`. It exists only if the Next.js
security advisory that `/run-phase 57` reads (or one that comes later)
applies to this app **and** is high or critical (real-use DECISION "After
Phases 55 and 56", replaced 2026-12-14). An advisory applies when it reaches
App Router or React Server Components request handling or a dynamic render
path (`/grid/[nodeId]` is dynamic, so on Vercel Next.js handles its
requests); one only about middleware, image optimization or server actions
does not. Otherwise this phase is not created, the number stays unused, and
"Next.js to the latest patch of the time" waits for the checks before the
link (PROMOTION_MAP §3.15). Waits for: none. It starts even while Phase 57 is
open, merges first, and Phase 57 then takes `main` (lanes paragraph above);
its `pnpm test:db` follows trial #11 while Phase 58 is open.

### Task 276: [ ] Next.js security release

**Files and actions:**
- `package.json`, `pnpm-lock.yaml`: `next` and `eslint-config-next` (pinned
  together, 16.5.1 today) to the fixed release; fix only what the upgrade
  breaks. The ledger keeps the advisory reading (applies, severity, why).

**Dependencies:** none.

**Authority:** real-use DECISION "After Phases 55 and 56" (the Next.js
paragraph, replaced 2026-12-14).

**Observable acceptance:** `pnpm list next` shows the fixed release; the
production build lists the same routes, static and dynamic, as before; Home,
a Grid, the Calendar and a Bit popup load with no console error, locally and
in production after the merge.

**Verification:** the full gate (`pnpm test:db` and `pnpm check:edge`
included, under trial #11 if Phase 58 is open); the build's route list
compared with the previous build; the agent's isolated-browser check of the
four pages; the production check after the merge, recorded by the merging
session.

**Commit message:** `chore(deps): move Next.js to the fixed security release`.

## Phases 36–40 — Retired

Retired as superseded by feedback F28 (user, 2026-10-20/22): the theme set
shrinks to four, and the remaining theme work belongs to the theme stage
(`2026-10-17-theme-scope-replan`). Tasks 180–208 never ran and their numbers
are not reused. Their task text, the original Theme Realization Task Sets and
the Future Theme Realization — Shared Binding Contracts (L1–L7) are in
[the retired-phases archive](execution-plan/archive/phases-36-40-retired.md).
Their deferred items are rebound in [Issues_Deferred.md](issues/Issues_Deferred.md):
Phase 41 MI-2 closed as Dropped; P29-01 and Phase 34 MI-6 to the theme stage.

## Shared-File Writer Register And Mutex Policy

This register covers every implementation/test path declared by two or more tasks. Every task-local evidence root is single-writer. A component/hook row that names its co-located test means both files have the same writers unless the row explicitly adds Task 101 for typed-fixture compatibility. POOL/BREAKDOWN/STAGING/EXPLORER/PLACE/ARCHIVE/CONFORM/THEMES expand only to the finite task IDs above. Conditional Q01 card writers are prospective: a register row is serialization, not card-redesign approval. The separately gated Phase 31 route correction also serializes with the historical runtime-test owner; it is not a new numbered theme task.

**Mutex policy**

1. Two tasks that share any registered file may not edit or commit concurrently. The next writer reads the latest committed owned files and verifies affected prior-writer assertions as well as its own. This register does not authorize run-task to switch or rebase a branch/worktree; Git-base changes belong to the owning lifecycle gate.
2. Numeric order below is the default serialization order, but it is not a product dependency. Historical independent VQ tasks were serialized without a VQ completion inference. The new regional tasks have explicit predecessor/user-disposition edges that a free mutex does not waive.
3. Tasks 106–119 may collect user decisions logically in parallel, but the single `decision-docs` mutex serializes `DESIGN_TOKENS.md`, `EXECUTION_PLAN.md`, and overlapping recipe writes one receipt commit at a time. No Decision task depends on another.
4. The `copy` and `global-theme` mutexes likewise serialize receipt-dependent UI tasks. In particular, sibling Tasks 153/154 and every other same-file sibling cannot be concurrently committed even though their DP receipts are independent.
5. Task 101 is the first writer for each enumerated typed-fixture test. Where a test row below says “plus 101,” Task 101 changes only factory compatibility; later tasks own behavior.

| Mutex | Exact shared file(s) | Writer tasks |
|---|---|---|
| `decision-docs` | `docs/DESIGN_TOKENS.md`; `docs/EXECUTION_PLAN.md` | 106–119 |
| `decision-pool-recipe` | `docs/recipes/inbox-triage-scratch-pool-visual-recipe.md` | 106, 111 |
| `decision-context-recipe` | `docs/recipes/inbox-triage-selected-scratch-context-visual-recipe.md` | 109, 118 |
| `decision-breakdown-recipe` | `docs/recipes/inbox-triage-breakdown-row-empty-visual-recipe.md` | 107, 108, 109, 110, 118 |
| `decision-explorer-recipe` | `docs/recipes/inbox-triage-grid-explorer-visual-recipe.md` | 113, 114 |
| `decision-placement-recipe` | `docs/recipes/inbox-triage-placement-affordances-visual-recipe.md` | 115, 116 |
| `decision-archive-recipe` | `docs/recipes/inbox-triage-archive-completion-visual-recipe.md` | 118, 119 |
| `db-implementation` | `src/lib/db/indexeddb.ts` | 101, 102, 103, 104, 105, 120–126, 209 |
| `db-interface` | `src/lib/db/datastore.ts` | 103, 105, 120–126, 209 |
| `db-revision-fixtures` (209 writes `cascade-restore.test.ts` only) | `src/lib/db/auto-completion.test.ts`; `src/lib/db/cascade-delete.test.ts`; `src/lib/db/cascade-restore.test.ts`; `src/lib/db/deadline-hierarchy.test.ts`; `src/lib/db/grid-uniqueness.test.ts`; `src/lib/db/indexeddb.migration.test.ts`; `src/lib/db/indexeddb.test.ts`; `src/lib/db/mtime-cascade.test.ts`; `src/lib/db/promotion.test.ts`; `src/lib/db/system-nodes.test.ts` | 101, 103 |
| `db-archive-regression` | `src/lib/db/archive.test.ts` | 101, 103, 125 |
| `db-hard-delete-regression` | `src/lib/db/auto-cleanup.test.ts`; `src/lib/db/cascade-hard-delete.test.ts` | 101, 103, 105 |
| `db-breakdown-regression` | `src/lib/db/scratch-breakdowns.test.ts` | 101, 103, 105, 120 |
| `db-command-harness` | `src/lib/db/inbox-operations.test.ts` | 120 creates; 121, 123, 124, 209 extend |
| `copy` | `src/lib/copy/inbox-triage.ts`; `src/lib/copy/inbox-triage.test.ts` | 128, 138, 140, 141, 143, 144, 147, 148, 150, 151, 153, 154, 157, 160, 162, 210 |
| `global-theme` | `src/app/globals.css` | 129, 138, 140, 141, 143, 144, 147, 148, 150, 151, 153, 154, 157, 160, 162, 176A, 179A, 210, 211; THEMES; feedback lane 241, 243–248; 258 (R3 loop, BK-4 lamp); Phase 57: 279, 281, 282 |
| `triage-state` | `src/stores/triage-store.ts`; `src/stores/triage-store.test.ts` | 127, 130, 134, 141, 150, 161, 163, 209, 212, 250 |
| `triage-preferences` | `src/stores/triage-preferences-store.ts`; `src/stores/triage-preferences-store.test.ts` | 127, 130, 132, 250 |
| `breakdown-component` | `src/components/triage/breakdown-panel.tsx` | 132, 136, 137, 138, 139, 140, 142, 143, 145, 147, 148, 159, 160, 161, 162, 176A, 179A, 210, 211 (conditional); BREAKDOWN, ARCHIVE, 245, 233 (offline source); Phase 51: 253, 254 |
| `breakdown-component-test` | `src/components/triage/breakdown-panel.test.tsx` | 101 plus every `breakdown-component` writer; Phase 51: 253, 254 |
| `workspace-component` | `src/components/triage/triage-workspace.tsx` | 129, 136, 137, 139, 140, 141, 145, 149, 152, 155, 159, 160, 161, 163, 171A, 176A, 179A, 209 (handoff extraction), 210, 212; POOL, BREAKDOWN, STAGING, PLACE, ARCHIVE; 230 (orphan path), 245, 246; Phase 51: 253 (conditional), 254 |
| `workspace-component-test` | `src/components/triage/triage-workspace.test.tsx` | 101 plus every `workspace-component` writer; 230, 245, 246; Phase 51: 253 (conditional), 254; Phase 55: 272 |
| `pool-component` | `src/components/triage/scratch-pool.tsx` | 130, 136, 141, 144, 161, 210, 212 (conditional); POOL |
| `pool-component-test` | `src/components/triage/scratch-pool.test.tsx` | 101 plus every `pool-component` writer |
| `staging-component` | `src/components/triage/staging-zone.tsx`; `src/components/triage/staging-zone.test.tsx` | 133, 142, 145, 146, 147, 148, 176A; STAGING, 246 |
| `drag-token` | `src/components/triage/triage-drag-token.tsx`; `src/components/triage/triage-drag-token.test.tsx` | 133, 142; STAGING |
| `explorer-component` | `src/components/triage/hierarchy-explorer.tsx` | 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272 |
| `explorer-component-test` | `src/components/triage/hierarchy-explorer.test.tsx` | 101, 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272 |
| `explorer-results` | `src/components/triage/grid-explorer-search-results.tsx`; `src/components/triage/grid-explorer-search-results.test.tsx` | 151, 158, 171A (conditional); EXPLORER, PLACE, 247 |
| `actual-node-card` | `src/components/grid/node-card.tsx` | 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251; Phase 55: 272 |
| `actual-node-card-test` | `src/components/grid/node-card.test.tsx` | 101, 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251 |
| `actual-bit-card` | `src/components/grid/bit-card.tsx` | 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 55: 271, 272 |
| `actual-bit-card-test` | `src/components/grid/bit-card.test.tsx` | 101, 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot) |
| `theme-realization-test` | `src/components/triage/inbox-triage-theme-realization.test.tsx` | THEMES, 176A, 179A, 210, 211; 166 creates, later writers extend while preserving earlier assertions; 241, 245–247; Phase 57: 281, 282 remove the theme-only assertions of the parts they rebuild |
| `theme-transition-test` | `src/app/theme-transition.test.ts` | CONFORM, 241; Phase 57: 278 |
| `breakdown-hook` | `src/hooks/use-scratch-breakdowns.ts` | 132, 136, 137, 245, 232, 233; Phase 51: 254 |
| `breakdown-hook-test` | `src/hooks/use-scratch-breakdowns.test.tsx` | 101, 132, 136, 137, 245, 232, 233; Phase 51: 254 |
| `operation-lock` | `src/hooks/use-triage-operation-lock.ts` | 209; Phase 51: 254 |
| `operation-lock-test` | `src/hooks/use-triage-operation-lock.test.tsx` | 136, 137, 139, 145, 152, 156, 161, 209; Phase 51: 254 |
| `inbox-hook` | `src/hooks/use-inbox.ts` | 209, 212 |
| `inbox-hook-test` | `src/hooks/use-inbox.test.tsx` | 101, 130, 209, 212 |
| `candidate-hook` | `src/hooks/use-staged-candidates.ts`; `src/hooks/use-staged-candidates.test.tsx` | 131, 145, 146, 176A, 246, 230 (orphan path) |
| `triage-dnd` | `src/hooks/use-dnd.ts`; `src/hooks/use-triage-dnd.test.ts` | 142, 145, 146, 149, 152, 163, 248, 249; Phase 51: 253, 254 |
| `explorer-search-hook` | `src/hooks/use-grid-explorer-search.ts`; `src/hooks/use-grid-explorer-search.test.tsx` | 135, 151, 158, 171A |
| `placement-hook` | `src/hooks/use-triage-placement.ts`; `src/hooks/use-triage-placement.test.tsx` | 152, 153, 154, 161 |
| `newly-hook` | `src/hooks/use-triage-newly-placed.ts`; `src/hooks/use-triage-newly-placed.test.tsx` | 155, 156, 157, 158, 161, 209 |
| `completion-hook` | `src/hooks/use-can-archive-scratch.ts` | 159, 160 |
| `completion-hook-test` | `src/hooks/use-can-archive-scratch.test.ts` | 101, 159, 160 |
| `archive-coordinator` | `src/hooks/use-archive-scratch.ts`; `src/hooks/use-archive-scratch.test.ts` | 161, 162, 171A |
| `runtime-fixture-test` | `src/components/layout/grid-runtime.test.tsx` | 101, 163; proposed P31-R01 only after Q03 repair approval; 244, 248, 249; Phase 51: 252, 253 (conditional) |
| `saas-db-tests` | `supabase/tests/helpers/*`; `supabase/tests/coverage.db.test.ts` | 213, 216, then every task that adds a database function; Phases 52–54: 256, 257, 260, 261, 265; Phase 58: 283 |
| `saas-zod` | `src/lib/db/schema.ts`; `src/lib/db/schema.test.ts`; `src/lib/db/boundary-cases.ts` | 214; 274; Phase 58: 284 |
| `saas-snapshot` | `src/lib/db/snapshot-store.ts` and test | 217, 226, 227, 231, 233; 256 (parser test), 258 (`backup` value) |
| `saas-store` | `src/lib/db/supabase-store.ts` and test | 226, 227, 231, 232, 233, 249 (no-op removal); 274; Phase 58: 284 |
| `saas-datastore` | `src/lib/db/datastore.ts` | 226, 227, 228, 230; 249, 243 (development-only injection wrapper); 274; Phase 58: 284 |
| `saas-dexie` | `src/lib/db/indexeddb.ts` | 226, 227, 230; 249 if Phase 46 has not removed the file |
| `saas-dnd` | `src/hooks/use-dnd.ts` | 227, 232; 248, 249 |
| `saas-bit-detail` | `src/components/bit-detail/bit-detail-popup.tsx` | 227, 232; Phase 51: 252 (unavailable Bit); Phase 55: 271 |
| `saas-env-example` | `.env.local.example` | 213, 217, 236; 255 |
| `saas-session` | `src/lib/auth/session.ts` | 228, 235, 236, 238; 249 (stops passing the reserved block); 266 (cancel) |
| `saas-frame` | `src/components/layout/app-frame.tsx` and test | 228, 234, 235, 236, 238; Phase 51: 252 (shared screen block); 262 (restoring screen mount), 266 (deletion-grace dialog) |
| `saas-sidebar` | `src/components/layout/sidebar.tsx`; `src/components/layout/account-button.tsx` | 232 (kept toast in `sidebar.tsx`), 234, 235; 248 (Home button and order); Phase 51: 252 (disabled `+`); Phase 52: 258 (`Backup` button; app lane in parallel, so 258 merges `main` when it starts and the lane that merges second resolves the conflict) |
| `saas-providers` | `src/app/providers.tsx` | 228, 232; 244 (Toaster position, colour, stack limit) |
| `aging-and-cards` | `src/components/grid/bit-card.tsx`, `node-card.tsx` and tests; `src/lib/utils/aging.ts`, `completion.ts` | Phase 55: 271, 272 |
| `node-type` | `src/lib/db/schema.ts` (`Node`) and every `Node` test factory | Phase 56: 274 adds `favoriteOrder`; Phase 55 tasks that add factories carry it after merging `main` |
| `feedback-copy` | `src/lib/copy/feedback.ts` | 228, 232, 235, 236, 238; 244 (creates it if first), 245; Phase 51: 252; 258, 262, 266; Phase 55: 267; Phase 56: 275 (if the daily entry line lives there) |
| `saas-db-types` | `src/lib/db/database.types.ts` (generated) | 214 and every task that adds a migration; 256, 260, 265; 274; Phase 58: 283 |
| `saas-supabase-config` | `supabase/config.toml`; `supabase/seed.sql` | 213, 229, 236; 255 (Vault and edge secrets from `.env.local`); 256 (`[db.vault]` removed, Vault entries by a local script) |
| `inbox-copy-saas` | `src/lib/copy/inbox-triage.ts` | 227, 230 (orphan copy); 245, 246, 247 |
| `saas-hooks` | the 17 hook files of Task 226 | 226, 227, 230; 245 (`use-scratch-breakdowns.ts`), 246 (`use-staged-candidates.ts`), after Phase 45; Phase 55: 271 (`use-global-urgency.ts`), 272 (the aging hook) |
| `state-switch` | the development state switch (feedback F30) | 243 creates it; 231, 233 extend it; 245–247 consume it; 258, 262, 266 extend it; Phase 57: 280 (the language switch in the panel); Phase 58: 284 (the injection wrapper) |
| `cross-lane` | `package.json`; `pnpm-lock.yaml`; `src/lib/constants.ts` | Phase 55: 268 (Next.js), 272 (aging thresholds) (Phase 56's 273, the CLI, removed 2026-12-12); earlier: 213, 217, 230, 239 (`APP_NAME`) and the feedback lane (243 `DISPLAY_DELAY_MS`, 248 `APP_NAME` and breadcrumb timings), which may run at the same time. Mutex rule 1 cannot serialize two worktrees; the lane that merges second resolves the conflict when it merges `main`; Phase 59: 276 (Next.js, only if needed); Phase 57: 277 (`playwright`), 279 (`pretendard`) |
| `feedback-status` | `src/components/feedback/*`; `src/hooks/use-display-delay.ts` and tests | 243 creates; 232 (group-3 loader), 245–248 consume |
| `color-theme` | `src/lib/color-themes.ts`; `src/stores/color-theme-store.ts` and test; `src/components/layout/color-theme-toggle.tsx`; `src/app/layout.tsx` | 241; 239 (`layout.tsx` metadata); Phase 57: 278 (with `color-theme-provider.tsx`, `src/app/providers.tsx`, `theme-toggle.tsx`, `sidebar.tsx`), 279 and 280 (`layout.tsx`: fonts, `lang`) |
| `grid-shell` | `src/components/layout/grid-runtime.tsx`; `src/components/layout/breadcrumbs.tsx`; `src/components/layout/breadcrumb-deadline.tsx`; `src/components/grid/grid-view.tsx`; `src/hooks/use-grid-actions.ts`; `src/lib/grid-dnd.ts` and their tests | 244 (`grid-runtime.tsx`), 248, 249, and any SaaS task that names one of them; Phase 51: 251 (`grid-view.tsx`), 252 (`grid-runtime.tsx`, `breadcrumbs.tsx` conditional), 253 (`grid-runtime.tsx`); Phase 55: 267, 270 (`grid-runtime.tsx`), 272 (`grid-view.tsx`) |
| `toast-anchor` | `src/hooks/use-toast-anchor.ts` and test; `src/stores/toast-anchor-store.ts` | 244 creates; 248 extends |
| `cross-lane-tooling` | `tsconfig.json`; `vitest.config.ts`; the ESLint config; `package.json` scripts and the Deno pin | 255. The app lane may also touch these; the lane that merges second resolves the conflict when it merges `main` |
| `backup-edge` | `supabase/functions/backup/*`; `supabase/functions/_shared/*` and tests | 255 creates; 257, 261; 275 |
| `backup-client` | `src/lib/backup/backup-client.ts`; `src/hooks/use-backup.ts`; `src/components/layout/backup-button.tsx`; `src/components/layout/backup-dialog.tsx` and tests | 258 creates; 262 extends; 275 |
| `backup-constants` | `EDGE_REQUEST_TIMEOUT_MS` in `src/lib/constants.ts` (the `cross-lane` row) | 258 |
| `privacy-page` | `public/privacy.html` | 240; 258 (backup paragraph) |
| `ui-parts` | `src/components/ui/*`; `src/components/feedback/app-toaster.tsx`, `status-icon.tsx`, `pending-loader.tsx`; `src/components/shared/date-first-deadline-picker.tsx`; `src/app/dev/parts/*` and their tests | Phase 57: 279 creates the catalog route; 281, 282 |
| `locale` | `src/lib/locale/*`; `src/stores/locale-store.ts`; the resource shape in `src/lib/copy/*` and their tests | Phase 57: 280 creates; 281, 282 use the resources |
| `reserved-cells` | `BREADCRUMB_RESERVED_CELLS` in `src/lib/db/supabase-calls.ts` (the static top-left block) | 227, 228 read it; 249 deleted it and stopped passing it |

## Next Numbers

- **Next planned implementation phase/task:** Phase 57 (app, Tasks 277–282) beside Phase 58 (db, Tasks 283–284), planned 2026-12-14 ([Visual Stage Bundle 1 — Phases 57–58](#visual-stage-bundle-1--phases-5758)); Phase 59 holds Task 276 only for an applying high or critical Next.js advisory, otherwise both numbers stay unused.
- **Next unallocated numbers:** Phase 60 / Task 285. Phases 42–59 and
  Tasks 213–284 are allocated (57–59 and 276–284 planned, not accepted);
  retired Phases 36–40 and Tasks 180–208 keep their numbers; none may be
  reused for another meaning.
- Graph reconciliation: 141 accepted tasks (101–163 plus 105A, 166–172, 171A,
  173–179 plus 176A and 179A, 209–212, 213–240 plus 238A, 241–244, 245–250
  plus 245A, 251–254, 255–259, 260–264 and 265–266), twenty-five completed archives
  (Phases 23–31, 34, 35 and 41–54), two historical unaccepted transfer records
  (164/165), 29 retired tasks (180–208) in retired Phases 36–40, and two reserved
  phases (32–33).
- This amendment and C05/C06/flow review are accepted under their exact-artifact
  receipts. They approve planning, not task acceptance.
