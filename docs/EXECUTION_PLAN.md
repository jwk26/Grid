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
> which plans the rest of the stage one bundle at a time. Phase 58 closed on
> 2026-12-19 and Phase 57 on 2026-12-20; Phase 59 was not created. See
> [Visual Stage Bundle 1 — Phases 57–58](#visual-stage-bundle-1--phases-5758).
> Bundle 2 (2026-12-21) is Phase 60 (Tasks 285–290, app lane, no DB phase
> beside it): menus and the Grid keyboard, closed on 2026-12-23. See
> [Visual Stage Bundle 2 — Phase 60](#visual-stage-bundle-2--phase-60).
> Bundle 3 (2026-12-24) is Phases 61 (Tasks 291–295, app lane: the launcher and
> quick add) and 62 (Tasks 296–297, db lane: the built-in Nodes off the Grid and
> the pre-restore skip), side by side, both closed on 2026-12-24. See
> [Visual Stage Bundle 3 — Phases 61–62](#visual-stage-bundle-3--phases-6162).
> Bundle 4 (2026-12-24) is Phases 63 (Tasks 298–299, db lane: the parent's
> deadline in the same save) and 64 (Tasks 300–302 and 306, app lane: project icons and
> colours, the idea window), side by side, both closed on 2026-12-24, then 65 (Tasks
> 303–305, app lane: the create and edit windows), closed on 2026-12-25; three phases as an
> exception (user). See
> [Visual Stage Bundle 4 — Phases 63–65](#visual-stage-bundle-4--phases-6365).
> Bundle 5 (2026-12-25) is Phases 66 (Tasks 307–308, db lane: the deadlines inside
> pulled in the same save, the demo seed), closed on 2026-12-26, and 67 (Tasks 309–314,
> app lane: the cards), side by side, then 68 (Tasks 315–318, app lane: the task window and the window that
> pulls deadlines); three phases as the second exception (user). See
> [Visual Stage Bundle 5 — Phases 66–68](#visual-stage-bundle-5--phases-6668).
> **Trash and Archive (2026-12-26):** Phase 69 (Tasks 319–320, db lane), after Phase 67 and
> beside 68, planned out of order as an exception (user). See
> [Trash and Archive Side Line — Phase 69](#trash-and-archive-side-line--phase-69).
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
- **Running-app checks near the change:** every user-visible task is checked in the running app with test data. Screenshots are shown to the user at a URL they can open and never committed; there is no per-task evidence report or assets directory. The ledger checkpoint records what was compared, retained differences, and the user's first judgment separately from the final disposition ([PLANNING_STANDARD §5.3](PLANNING_STANDARD.md#53-visual-checks-and-independent-dispositions)). Theme conformance Tasks 172 and 179 aggregated rather than substituted for regional checks; Tasks 186–208 are retired (feedback F28).
- **Source/render separation:** recipe declarations are source authority. A task checkpoint records rendered/interaction checks and never changes recipe authority.
- **Preserve unrelated behavior:** ordinary Grid routing/DnD, Calendar, Trash, Quick Capture, global Search, Bit Detail, Direct Archive, Archive View restore, and system-node lifecycle change only where an explicit task names a compatibility assertion.

## Readiness Summary

| Area | Current status | Smallest blocker / next condition |
|---|---|---|
| Document approval | `ACCEPTED` | Six exact-artifact receipts accept the promotion map, design, plan, planning standard, workflow and flow review. |
| Execution lifecycle | Phases 48, 50, 51, 52 and 53 closed | The Phase 31 publication/sync result is in Final_Close_Phase_31.json. Phase 34 closed through `/end-phase 34` (2026-10-15); Phase 41 (hotfix) closed through `/end-phase 41` (2026-10-16); Phase 35 closed through `/end-phase 35` (2026-10-20); Phase 49 (feedback lane, part 1) closed through `/end-phase 49` (2026-10-24); Phase 42 (SaaS lane, part 1) closed through `/end-phase 42` (2026-10-25); Phase 43 (SaaS lane, part 2) closed through `/end-phase 43` (2026-10-25); Phase 44 (SaaS lane, part 3) closed through `/end-phase 44` (2026-10-26); Phase 45 (SaaS lane, part 4) closed through `/end-phase 45` (2026-10-29); Phase 46 (SaaS lane, part 5) closed through `/end-phase 46` (2026-10-30); Phase 47 (SaaS lane, part 6) closed through `/end-phase 47` (2026-10-30); Phase 50 (feedback lane, part 2) closed through `/end-phase 50` (2026-10-31); Phase 48 (SaaS lane, part 7) closed through `/end-phase 48` (2026-11-02); Phase 51 (stabilization) closed through `/end-phase 51` (2026-11-05); Phase 52 (account backup) closed through `/end-phase 52` (2026-11-07); Phase 53 (account restore) closed through `/end-phase 53` (2026-11-09). The SaaS and feedback lanes are finished. Phases 36–40 are retired (feedback F28). MI-13 and ISSUE-20-01 were resolved in Task 241; Phase 49 mi-1, mi-2 and mi-3 closed in Task 248, MI-14 in Task 250 and MI-21 in Tasks 245–246; MI-19 closed in Task 229 and MI-23 in Task 234; Phase 45 MI-24 goes to the theme stage; its mi-1 closed in Task 245, mi-2 in Task 246 and mi-3 in Task 249. |
| SaaS conversion | `COMPLETED` | Phases 42 (Tasks 213–218) and 43 (Tasks 219–220) closed and archived (2026-10-25), Phase 44 (Tasks 221–224) on 2026-10-26, Phase 45 (Tasks 225–229) on 2026-10-29, Phase 46 (Task 230) and Phase 47 (Tasks 231–234) on 2026-10-30, Phase 48 (Tasks 235–240 and 238A) on 2026-11-02; every migration is on production; Dexie is removed; MI-8 is closed. The URL is announced after the production smoke (Phase 48 ledger). |
| Real-use basket and DB side line | `COMPLETED` (2026-12-13) | Phase 55 (Tasks 267–272, app lane) and Phase 56 (Tasks 274–275, db lane; Task 273 removed 2026-12-12) closed and archived (2026-12-13). |
| Visual stage bundle 1 | `COMPLETED` (2026-12-20) | Phase 57 (Tasks 277–282, app lane) closed and archived (2026-12-20) beside Phase 58 (Tasks 283–284, db lane), closed and archived (2026-12-19); Phase 59 (Task 276) was not created (the Next.js advisory did not apply). The rest of the visual stage is in the [promotion map](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md), planned one bundle at a time. |
| Visual stage bundle 2 | `COMPLETED` (2026-12-23) | Phase 60 (Tasks 285–290, app lane, no DB phase beside it) closed and archived (2026-12-23); no migration. |
| Visual stage bundle 3 | `COMPLETED` (2026-12-24) | Phase 61 (Tasks 291–295, app lane; no migration) beside Phase 62 (Tasks 296–297, db lane), both closed and archived (2026-12-24). Bundle 4 follows. |
| Visual stage bundle 4 | `COMPLETED` (2026-12-25) | Phase 63 (Tasks 298–299, db lane) and Phase 64 (Tasks 300–302 and 306, app lane) ran side by side, both closed and archived (2026-12-24); Phase 65 (Tasks 303–305, app lane), which waited for both, closed and archived (2026-12-25). Bundle 5 follows. |
| Visual stage bundle 5 | Planned (2026-12-25) | Phase 66 (Tasks 307–308, db lane) and Phase 67 (Tasks 309–314, app lane) wait for nothing and run side by side; Phase 68 (Tasks 315–318, app lane) waits for both. Phase 66 closed and archived (2026-12-26). |
| Trash and Archive side line | Planned (2026-12-26) | Phase 69 (Tasks 319–320, db lane) waits for Phase 67's close and runs beside Phase 68. |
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
  277→278→279→280→281→282  Phase 57 (app lane; completed 2026-12-20)
  283→284  Phase 58 (db lane; completed 2026-12-19)
  276  Phase 59 (not created; only for a later applying high or critical Next.js advisory)

Visual stage bundle 2 (app lane):
  285→286→287→288→289→290  Phase 60 (completed 2026-12-23)

Visual stage bundle 3, side by side:
  291→292→293→294→295  Phase 61 (app lane; completed 2026-12-24)
  296→297  Phase 62 (db lane; completed 2026-12-24)

Visual stage bundle 4, 63 and 64 side by side, then 65:
  298→299  Phase 63 (db lane; completed 2026-12-24)
  300→306→301→302  Phase 64 (app lane; completed 2026-12-24)
  →303→304→305  Phase 65 (app lane; after 63 and 64; completed 2026-12-25)

Visual stage bundle 5, 66 and 67 side by side, then 68:
  307, 308  Phase 66 (db lane; completed 2026-12-26)
  309→310→311→312→313, 314  Phase 67 (app lane; 314 at any point)
  →315→316→317→318  Phase 68 (app lane; after 66 and 67)

Trash and Archive side line:
  [Phase 67 Final Close]→319→320  Phase 69 (db lane; beside Phase 68)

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
| Phase 57 | app | Completed | [Visual stage bundle 1: tokens, parts catalog, Korean groundwork, comparison tool](execution-plan/archive/phase-57.md) | 277–282 | Accepted and archived (2026-12-20); no migration; mi-3 and mi-6 closed; mi-1, mi-2, mi-4, mi-5, mi-7, mi-8 (a), mi-9 and mi-10 deferred. Trials #8, #11, #3, #10 and #1 judged in the ledger's Close. |
| Phase 58 | db | Completed | [The Change staged type command](execution-plan/archive/phase-58.md) | 283–284 | Accepted on the phase digest and archived (2026-12-19); one migration on production at the close; MI-1 and MI-2 closed; nothing deferred. Trial #8 data for Phase 57's close in the ledger. |
| Phase 59 | app | Only if needed | [Next.js security release](#phase-59--nextjs-security-release-only-if-needed) | 276 | Not created: the advisory read at `/run-phase 57` (2026-12-18) did not apply (Phase 57 ledger header); it exists only for a later applying high or critical advisory. |
| Phase 60 | app | Completed | [Visual stage bundle 2: menus, the Grid keyboard, Move to Trash with Undo, edit mode retired](execution-plan/archive/phase-60.md) | 285–290 | Accepted and archived (2026-12-23); no migration; ISSUE-19-01, Phase 51 mi-1, Phase 57 mi-5 and mi-10 closed; mi-1 to mi-3, mi-6, mi-9, mi-14, mi-16 to mi-18, mi-24, mi-26, mi-29, mi-32 to mi-35 and mi-37 to mi-41 carried in `Issues_Deferred.md`. Trial #8 adopted (user, 2026-12-23); #13 and #14 in the ledger's Close. |
| Phase 61 | app | Completed | [Visual stage bundle 3: the launcher, quick add, create toasts, the deepest-level notice](execution-plan/archive/phase-61.md) | 291–295 | Accepted and archived (2026-12-24); no migration; Phase 60 mi-17 and mi-37 closed, mi-14 but for the idea window, mi-29 for the `+`; mi-5, mi-6 and mi-8 to mi-14 carried in `Issues_Deferred.md`. |
| Phase 62 | db | Completed | [Built-in Nodes off the Grid, and the pre-restore skip](execution-plan/archive/phase-62.md) | 296–297 | Accepted and archived (2026-12-24); two migrations and the backup function on production at the close; MI-1 closed; mi-1 to mi-3 carried in `Issues_Deferred.md`. |
| Phase 63 | db | Completed | [Visual stage bundle 4: the parent's deadline in the same save](execution-plan/archive/phase-63.md) | 298–299 | Accepted and archived (2026-12-24); one migration on production at the close; mi-1 carried in `Issues_Deferred.md`. |
| Phase 64 | app | Completed | [Visual stage bundle 4: a lint rule, project icons and colours, the idea window](execution-plan/archive/phase-64.md) | 300–302, 306 | Accepted and archived (2026-12-24); no migration; Phase 61 mi-14, Phase 60 mi-14 and mi-26 and ISSUE-16-02 closed, Phase 61 mi-5 and mi-6 for the idea window; mi-3 to mi-8 carried in `Issues_Deferred.md`. |
| Phase 65 | app | Completed | [Visual stage bundle 4: the create and edit windows](execution-plan/archive/phase-65.md) | 303–305 | Accepted and archived (2026-12-25); no migration; Phase 3 Issue 5, Phase 55 mi-2 and mi-3, Phase 60 mi-35, Phase 61 mi-5 and mi-8 and Phase 64 mi-5 closed, Phase 60 mi-34 and Phase 61 mi-6 for these windows; mi-1, mi-4 to mi-11 and mi-14 carried in `Issues_Deferred.md`. |
| Phase 66 | db | Completed | [Visual stage bundle 5: the deadlines inside pulled in the same save, the demo seed](execution-plan/archive/phase-66.md) | 307–308 | Accepted and archived (2026-12-26); two migrations on production at the close; Phase 62 mi-1 closed, Phase 63 mi-1 for `update_bit()`; mi-3 and mi-4 carried in `Issues_Deferred.md`. |
| Phase 67 | app | Planned | [Visual stage bundle 5: the cards](#phase-67--cards) | 309–314 | Waits for none; runs beside Phase 66. No migration. |
| Phase 68 | app | Planned | [Visual stage bundle 5: the task window and the pulling window](#phase-68--task-window-and-the-pulling-window) | 315–318 | Waits for Phases 66 and 67. No migration. |
| Phase 69 | db | Planned | [What Trash and the Archive keep](#phase-69--what-trash-and-the-archive-keep) | 319–320 | Waits for Phase 67; runs beside Phase 68. Three migrations. |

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

## Phase 57 — Completed / Archived

Foundation Tasks 277–282 are accepted (2026-12-19 to 2026-12-20); their task
contracts and completion-time scope are in
[the Phase 57 archive](execution-plan/archive/phase-57.md). The board
comparison tool and the board-data fixture serve every later visual task;
`griddo` is the only visible theme, light only; the Default values, fonts and
the development-only parts catalog are in place; Korean first, with the copy
resources, particles, dates and the composition guard; the action, overlay,
menu, toast, status, date picker and scroll parts sit on their fixed slots.
No migration. Deferred: mi-1 (from PROMOTION_MAP phase 2), mi-2, mi-4, mi-5,
mi-7, mi-8 (a), mi-9 and mi-10 (rows in `Issues_Deferred.md`). The Next.js
advisory read at the start did not apply, so Phase 59 was not created.

## Phase 58 — Completed / Archived

The Change staged type command Tasks 283–284 are accepted on the phase digest
(user, 2026-12-19). Their task contracts and completion-time scope are in
[the Phase 58 archive](execution-plan/archive/phase-58.md).
`change_staged_type()` and `changeStagedType` exist with no caller until the
아이디어 screen phase (expand); an unknown outcome is classified from the
settled snapshot refetch, never resent. The migration reaches production at
the close (ledger, Close). Nothing deferred.

## Phase 59 — Next.js security release (only if needed)

App lane, branch `phase-59/nextjs-security`. It exists only if the Next.js
security advisory that `/run-phase 57` reads (or one that comes later)
applies to this app **and** is high or critical (real-use DECISION "After
Phases 55 and 56", replaced 2026-12-14). An advisory applies when it reaches
App Router or React Server Components request handling or a dynamic render
path (`/grid/[nodeId]` is dynamic, so on Vercel Next.js handles its
requests). One about middleware, image optimization or server actions is
judged by its own preconditions, not by its kind (user, 2026-12-24; LEARNINGS,
Workflow / Process). Otherwise this phase is not created, the number stays unused, and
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

## Visual Stage Bundle 2 — Phase 60

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§2, §3.2 and §5; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) shared
rules 1, 2 and 4, P2 (P2-1 to P2-5) and "Visual stage bundle 2" (user,
2026-12-21); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Card menu entry, R9", "Menus and toasts, bundle 4", "Grid screens and Bit
detail", "Archive, R18", "Inbox changes to main" (the line timer), "Trash,
bundle 9", "Built-in Nodes in the sidebar only"); the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) with
`copy/ko-copy.tsv` (알림-2 corrected, 2026-12-21); CLAUDE.md Architecture
Rules 6, 7 and 8 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 2](SPEC.md#visual-stage-amendment--bundle-2-2026-12-21),
[Item menus and Grid keyboard](SPEC.md#item-menus-and-grid-keyboard-from-phase-60),
[Move to Trash and Undo](SPEC.md#move-to-trash-and-undo-from-phase-60),
[Write feel](SPEC.md#write-feel), [Toasts](SPEC.md#toasts),
[Copy and Localization](SPEC.md#copy-and-localization), Architecture
Decisions 12, 14 and 15; DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
("Parts (Phase 60, menus and Grid keyboard)", fixed slots, theme presentation
settings); SCHEMA System nodes (no schema change); PLANNING_STANDARD §5.2
(Phase 60 row), §5.4 and §6.

Flow review: [Phase 60 flow review](reviews/phase-60-flow-review.md).

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 60 | app | None (Phases 57 and 58 are closed). No DB-lane phase runs beside it (user, 2026-12-21) |
| 59 (only if needed) | app | As written in its section: it exists only for an applying high or critical Next.js advisory, starts even while Phase 60 is open and merges first; Phase 60 then takes `main` |

Phase 60 changes no file under `supabase/`. The next DB-lane phase (the
built-in Nodes off the Grid and the duplicate pre-restore save skipped) is
planned with bundle 3, whose `/craft-docs` starts while Phase 60 is built
(PROMOTION_MAP "One bundle at a time"), and starts after Phase 60's merge.

### Workflow trials (ledger-header lines that `/run-phase` writes)

From claude-workflow #8 (the next-trial design, user 2026-12-20,
issuecomment-7886954223) and #14. Skills stay unchanged; these lines are the
rules.

**Result of #8 (user, 2026-12-23):** adopted, with no further trial phase; what
is still open is in the Phase 60 ledger's Close.

- **#8 continued (Phase 60).**
  - **Working session** (`by: working session`): one Opus (effort high)
    `/run-task` session per task, with single-use Sonnet `worker` and `expert`
    subagents and no advisory session during the task. Phase 57's safeguards
    (a)–(c) stay: (a) the finish review gets this plan's task text, `git diff`
    and the gate outputs, not the session's account; (b) every review request
    uses one fixed form the session only fills in (task, stop); (c) a `marked`
    finding (code path, trigger and consequence) is applied by default
    whatever its severity, and the session may not drop it alone.
  - **Work plan review** (user, 2026-12-22; Phase 57's rule, which this plan
    had not carried over): in every task (285–290) an `expert` reviews the
    work plan before the user's go-ahead and before any code; the session
    applies its findings under safeguard (c) and shows the user the revised
    plan.
  - **R1 Review coverage.** Every commit that changes logic (run-task §5's
    list) has an `expert` review of that change before it is committed; the
    session never decides alone that a logic change needs none. A fix made
    after a review is not committed separately: the next scheduled review
    (stage or finish) covers it in its diff. A fix that must be committed with
    no scheduled review left (for example after the finish review) first gets
    a short `expert` review of that fix alone.
  - **R2 Finish review scope.** Besides safeguard (a)'s inputs, the finish
    review gets this task's ledger item lines (ID, status, any proposed
    deferral), never the session's account. It judges each proposed deferral,
    and for each defect it finds and each one fixed during the task it also
    searches outside the diff for the same pattern.
  - **R3 Reviewer's words.** A rebuttal, a named change or a finding not
    applied reaches the user in the reviewer's own words, quoted beside the
    session's view.
  - **R4 Today's screens.** A stage that changes a shared part used on
    today's screens shows those screens before and after, at a served URL, at
    the stage stop, from that task's mixed-screen list below. The ledger
    records the pictures' folder and URL in one line per stage (a trial
    exception to run-task's "no screenshot lists"); the pictures are kept
    until task acceptance.
  - **Per-task line:** `Trial #8: expert at <stops> · workers <n> (reason if
    0) · visual rounds: rebuilt <n> / shown or explained <n>`. Relays, usage,
    usage-limit stops, review coverage and waiting time come from the
    conversation records at the close, not from the ledger.
  - **Task-finish advisory review** (`by: advisory session`): when a task's
    Status is "Implemented, awaiting acceptance", the user opens a fresh
    advisory session in the phase worktree and runs `/advise N`; no advisory
    session runs during the task or watches it. Besides advise's task-finish
    review it reads the working session's conversation record on the same
    machine and compares what the session told the user with the diff, the
    gates, the reviewers' own words and R4's pictures (a user decision made on
    an account that hid something is asked again before acceptance); rates
    each finding high, medium or low; writes its findings into the phase's
    observation file `2026-12-21-phase-60-trial-observations.md` in the
    user's plans folder (outside the repository) before the ledger Review
    entry; and adds `Trial #8 (advisory): findings <n> (high <n> / medium <n>
    / low <n>) · fixed <n> · deferred by the user <n> · judged not a defect
    <n>`. Every defect it finds is fixed, or deferred by the user, before task
    acceptance.
  - **Judgment at the close (N = 6 tasks).** Counted: findings of the
    task-finish advisory reviews rated medium or high, raised by neither the
    working session nor its `expert`, and fixed or deferred by the user (a
    finding the user judged not a defect is not counted). **0:** one session
    suffices; the close judges toward adopting #8. **3 or more (N/2):** a
    second session stays: the advisory-window way (#7) if the cross-session
    message test worked (its result is in claude-workflow #7), otherwise the
    earlier pair (a working session with an advisory session per task).
    **1–2:** judged with the user by kind; a kind a rule could catch gets the
    rule, and the trial runs one more phase. Auxiliary signal, reported beside
    the count and outside the threshold: defects found after the merge (real
    use, the production check) up to the next phase's first task, each sorted
    by whether the task-finish review should have caught it. Kept: a defect
    found after task acceptance of a kind an advisory review would have
    caught puts an advisory session back beside the next task. Reported, not
    judged: usage (`cost-state`), usage-limit stops, relays, review coverage,
    waiting time and the user's sense of the way of working.
- **#14 (Phase 60, `by: working session`).** A question whose answer changes
  what the user sees (a design choice, a document conflict, a scope question,
  a missing copy row) shows each option rendered at a served URL (never an
  image inside the conversation or a local file path), with what to look at,
  in Korean; a question that the plan, a canonical document or a recorded
  decision already settles cites that decision and the board scene that
  shows the decided look. Worked if: no such question reaches the user
  without pictures at a URL and a "what to look at", and the user never has to
  ask an advisory session where to look (relays for this reason: 0).
- Not trials here: #15 (applied to the global `CLAUDE.md`); #12 waits for the
  #8 judgment.

## Phase 60 — Completed / Archived

Menus and Grid keyboard Tasks 285–290 are accepted (2026-12-22 to
2026-12-23); their task contracts and completion-time scope are in
[the Phase 60 archive](execution-plan/archive/phase-60.md). Every item kind
has one menu, opened by right-click, the card's `…`, a key or a held touch;
the Grid is one Tab stop with arrow keys; edit mode is gone; Move to Trash
asks nothing and shows an Undo toast; menus, toasts and the Trash
confirmations speak the device language over screens not yet redrawn. No
migration. Deferred: mi-1 to mi-3, mi-6, mi-9, mi-14, mi-16 to mi-18, mi-24,
mi-26, mi-29, mi-32 to mi-35 and mi-37 to mi-41 (rows in
`Issues_Deferred.md`). The Next.js
advisories read at the start did not apply, so Phase 59 was not created.

## Visual Stage Bundle 3 — Phases 61–62

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§2, §3.3, §3.3a, §4 and §5; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) P3 (P3-1 to
P3-6), P4-4, P4-5, P4-6, shared rules 2 to 4 and "Visual stage bundle 3"
(user, 2026-12-24); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Command input, parent picker and create dialog, bundle 5", "Left-click quick
add", "Quick add details", "No draft state", "Built-in Nodes in the sidebar
only"); the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) (round ③, the
pre-restore skip) with `copy/ko-copy.tsv`; CLAUDE.md Architecture Rules 1, 6,
7, 8 and 10 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 3](SPEC.md#visual-stage-amendment--bundle-3-2026-12-24),
[Launcher](SPEC.md#launcher-modal--not-a-route-from-phase-61),
[Quick add](SPEC.md#quick-add-on-an-empty-cell-from-phase-61),
[Deepest-level notice](SPEC.md#deepest-level-notice-from-phase-61),
[Toasts](SPEC.md#toasts), [Write feel](SPEC.md#write-feel),
[Account backup](SPEC.md#account-backup), Architecture Decision 15; SCHEMA
[Account preparation](SCHEMA.md#account-preparation),
[Account backup](SCHEMA.md#account-backup), Key Queries (Text search, Recently
edited); DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
("Parts (Phase 61, launcher and quick add)"); PLANNING_STANDARD §5.2 (Phases 61
and 62 rows), §5.4 and §6.

Flow review: [Phases 61–62 flow review](reviews/phase-61-62-flow-review.md)
covers both phases.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 61 | app | None (Phase 60 is closed). Runs beside Phase 62 |
| 62 | db | None (Phase 60, which it needs, is closed). Runs beside Phase 61 |
| 59 (only if needed) | app | As written in its section: it exists only for an applying high or critical Next.js advisory, starts even while these are open and merges first; the open phases then take `main` |

- **Shared files** (Shared-File Writer Register): `src/components/layout/sidebar.tsx`
  and its test (Task 292 the launcher button, Task 296 the built-in entries). The
  phase that merges second takes
  `main`, runs `pnpm install`, fixes what the other side's change asks of its
  own files and runs its full gate again.
- **Home on the shared database:** Phase 62's first `pnpm test:db`, not its
  merge, takes the two built-in cards off the local Home. Before it they stand in
  Phase 61's comparisons; after it Phase 61's sidebar draws both entries dimmed
  until it takes `main`. Both are kept differences.
- **An empty Home** comes with Phase 62 and the quick-add field with Phase 61: the
  phase that merges second checks a field opened in a centre cell of an empty
  Home.
- **One local Supabase.** Phase 61 prepares windows on it for its user stages.
  Since the two ledgers live in different worktrees, a hold file on the machine
  (`/tmp/griddo-local-supabase.hold`, outside Git) carries the signal, as in
  Phases 57 and 58: Phase 61 writes it (phase, task, time) when it hands a
  prepared window to the user and deletes it after the user's judgment; Phase
  62 checks for it before every `pnpm test:db` (a reset) and waits while it
  exists, reporting to the user a file older than 12 hours; Phase 61 seeds
  again and prepares its window again right before handing it over.
- The next bundle (PROMOTION_MAP phase 4, the create and edit dialog) is planned
  by its own `/craft-docs`, which may run while these are built.

**Way of working.** The rules that Phase 60's plan carried as trial #8 and #14
are in the skills since 2026-12-24 (the work-plan review, the review of every
logic stage and of the Finish, a fix's own review, the reviewer's words, today's
screens before and after a shared part changes, options rendered at a URL), so
this plan repeats none and drops none. Phase 60's advisory session at each task
finish is now optional (`/advise`). Trial #13 (bundles guided by a map) is judged
at the later close of these two; `/run-phase` reads the other open findings.

## Phase 61 — Completed / Archived

Launcher and quick add Tasks 291–295 are accepted (2026-12-24); their task
contracts and completion-time scope are in
[the Phase 61 archive](execution-plan/archive/phase-61.md). One launcher finds,
opens and creates in place of the command palette and Search; a click on an
empty cell opens a title field there; every create has its toast; the
deepest-level notice shows once per device. No migration. Deferred: rows in
`Issues_Deferred.md`.

## Phase 62 — Completed / Archived

Built-in Nodes and pre-restore skip Tasks 296–297 are accepted (2026-12-24);
their task contracts and completion-time scope are in
[the Phase 62 archive](execution-plan/archive/phase-62.md). The Inbox and
Archive Nodes are on no Grid and live in the sidebar only; a restore writes no
pre-restore file when a kept backup already holds the same state. Two
migrations and the backup function reach production at the close (ledger,
Close). Deferred: mi-1 to mi-3 (rows in `Issues_Deferred.md`).

## Visual Stage Bundle 4 — Phases 63–65

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§2, §3.4, §3.4a, §4 and §5; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) P4 (P4-2 to
P4-6, R24), shared rules 2 to 4 and "Visual stage bundle 4" (user, 2026-12-24);
the mockup [DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Create and edit dialog layout", "Command input, parent picker and create
dialog, bundle 5", "Node icons", "Calendar card menu and creating from
Calendar", the default icon of 2026-11-24, "Round 2 before the first visual
phase"); the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) with
`copy/ko-copy.tsv`; CLAUDE.md Architecture Rules 1, 2, 6, 8, 9 and 10 and
§Workflow; SPEC
[Visual Stage Amendment — Bundle 4](SPEC.md#visual-stage-amendment--bundle-4-2026-12-24),
[Create and edit windows](SPEC.md#create-and-edit-windows-modal--not-a-route-from-phase-65),
[Quick Capture](SPEC.md#quick-capture--entry-surface-modal--not-a-route),
[Launcher](SPEC.md#launcher-modal--not-a-route-from-phase-61),
[Quick add](SPEC.md#quick-add-on-an-empty-cell-from-phase-61),
[Toasts](SPEC.md#toasts), [Feedback copy](SPEC.md#feedback-copy),
[Write feel](SPEC.md#write-feel); SCHEMA
[Hook 2](SCHEMA.md#2-deadline-hierarchy-constraint), `nodes` (`color`),
[Locks](SCHEMA.md#locks); DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
("Parts (Phases 64 and 65)", "Project icons"); PLANNING_STANDARD §5.2 (Phases 63
to 65 rows), §5.4 and §6.

Flow review: [Phases 63–65 flow review](reviews/phase-63-65-flow-review.md)
covers all three phases.

A bundle of three phases is an exception for this bundle (user, 2026-12-24): the
same scope, split so that part of the app work runs beside the DB phase.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 63 | db | None. Closed (2026-12-24) |
| 64 | app | None. Closed (2026-12-24) |
| 65 | app | Phases 63 and 64, both closed and merged: it calls the store's new options (63) and uses the icons, the refusal line and the question before text is lost (64). Closed (2026-12-25) |
| 59 (only if needed) | app | As written in its section: it exists only for an applying high or critical Next.js advisory, starts even while these are open and merges first; the open phases then take `main` |

- **Shared files of 63 and 64:** none in `src/` or `supabase/`; `docs/` only. The
  phase that merges second takes `main`, runs `pnpm install` and runs its full gate
  again.
- **One local Supabase, one hold file** (`/tmp/griddo-local-supabase.hold`,
  outside Git; the user's condition, 2026-12-24). It is a lock that either phase
  takes, with one line: phase, task, what for, time. It is created with
  `set -o noclobber`, so that two sessions never both have it.
  - Both hold it for every use of the local database: a browser check or a
    comparison run, an `expert` review that may use the app, a prepared window that
    waits for the user, and every reset and database suite, a single one too.
  - Phase 64 seeds each time it takes the file: Phase 63 can have reset the database
    between two of its checks. Phase 64's close runs `pnpm test:db` once, holding it,
    which resets to a schema without Phase 63's migration while that is not merged, so
    Phase 63 resets before it uses the database again.
  - The file belongs to the phase it names. A session that ended or crashed can leave
    it; the next session of the same phase stops what is left of it (its dev server, by
    the PID on that worktree's port; a suite) and then deletes it. Nobody deletes the other phase's
    file: who finds it taken waits, and tells the user when it is older than 30 minutes,
    or, when its line says that a window waits for the user, than 12 hours (user,
    2026-12-24). It is taken for one use and let go right after it.
  - Phase 59, if it is ever open beside them, follows the same rule.
- **An unattended run** (`/run-task`, `unattended.md`) of Phase 64 starts only once
  Phase 63 is closed, since that phase resets the shared database.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4) were drawn in the
  board repository beside this planning and are chosen (user, 2026-12-24; DECISION
  "Visual stage bundle 4", "Chosen on the proposals"): `grid-final-board@956ef7a`, branch
  `proposals/bundle-4`, called "proposal" in the tasks below. The comparison tool does not
  run on them, and the comparison counts do not hold them: each is compared by eye at its
  stage. Where an older scene of the board shows something else, the proposal wins. The
  rest (placeholders, accessible names, the deadline question's words for a project, the
  line over the limit when saving, the reason when a project's Grid is full, 만들기-95 in an
  edit) was set at its task's stage (user, 2026-12-25; Phase 65 ledger).

## Phase 63 — Completed / Archived

Parent deadline Tasks 298–299 are accepted (2026-12-24); their task contracts and
completion-time scope are in
[the Phase 63 archive](execution-plan/archive/phase-63.md). A create, and the edit
of a project, can move the parent's deadline in the same call; the store has the
options, and Phase 65 is their first caller. One migration reaches production at the
close (ledger, Close). Deferred: mi-1 (row in `Issues_Deferred.md`).

## Phase 64 — Completed / Archived

Project icons, colours and idea window Tasks 300–302 and 306 are accepted
(2026-12-24); their task contracts and completion-time scope are in
[the Phase 64 archive](execution-plan/archive/phase-64.md). Lint keeps every read
and write of the data behind a hook; the unit tests run the code as the React
Compiler compiles it; an open editor on the Ideas page is left without losing its
text; the project icons, the icon picker's content, the eight colours, the idea
window, the refusal line and the question before text is lost are what Phase 65
builds on. No migration. Deferred: mi-3 to mi-8 (rows in `Issues_Deferred.md`).

## Phase 65 — Completed / Archived

Create and edit window Tasks 303–305 are accepted (2026-12-25); their task contracts
and completion-time scope are in
[the Phase 65 archive](execution-plan/archive/phase-65.md). One window makes and edits
projects and tasks, in place of the Create Node, Create Bit and Edit Node dialogs: the
parent field with the launcher's list, a question about a deadline later than the
parent's, a question before text is lost, and a move told by a toast. No migration.
Deferred: mi-1, mi-4 to mi-11 and mi-14 (rows in `Issues_Deferred.md`).

## Visual Stage Bundle 5 — Phases 66–68

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§2, §3.5, §3.5a, §4 and §5; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) P1 (aging), "Two
wishes from the look at quick add" and "Visual stage bundle 5" (user, 2026-12-25); the
mockup [DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Card
information", "Motion", "Frame", "Grid screens and Bit detail", "Card menu entry, R9",
"Aging and urgency channels", "Dragging back to the origin cell", "Small windows",
"Completion rule", "Aging pause", the step's date of 2026-11-26, "One cover, as real
data"); the footprint
[DECISION](brainstorming/2026-10-31-grid-bit-card-footprint/DECISION.md); the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) with `copy/ko-copy.tsv`;
CLAUDE.md Architecture Rules 1, 2, 4, 6, 8, 9 and 10 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 5](SPEC.md#visual-stage-amendment--bundle-5-2026-12-25),
[Grid cards](SPEC.md#grid-cards-from-phase-67),
[Item menus and Grid keyboard](SPEC.md#item-menus-and-grid-keyboard-from-phase-60),
[Quick add](SPEC.md#quick-add-on-an-empty-cell-from-phase-61),
[Bit Detail Popup](SPEC.md#bit-detail-popup-modal--not-a-route),
[Create and edit windows](SPEC.md#create-and-edit-windows-modal--not-a-route-from-phase-65),
[The pulling window](SPEC.md#the-pulling-window-from-phase-68),
[Toasts](SPEC.md#toasts), [Feedback copy](SPEC.md#feedback-copy),
[Write feel](SPEC.md#write-feel); SCHEMA
[Hook 2](SCHEMA.md#2-deadline-hierarchy-constraint),
[Hook 9](SCHEMA.md#9-bit-to-node-promotion),
[Account preparation](SCHEMA.md#account-preparation), [Locks](SCHEMA.md#locks),
[Key Queries](SCHEMA.md#key-queries); DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
("Parts (Phases 67 and 68)", "Project icons"); PLANNING_STANDARD §5.2 (Phases 66
to 68 rows), §5.4 and §6.

Flow review: [Phases 66–68 flow review](reviews/phase-66-68-flow-review.md)
covers all three phases.

A bundle of three phases is an exception for this bundle, as for bundle 4 (user,
2026-12-25): the window that pulls deadlines needs the database part, and the app work is
too large for one phase.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 66 | db | None. Runs beside Phase 67. Closed (2026-12-26) |
| 67 | app | None. Runs beside Phase 66 |
| 68 | app | Phases 66 and 67, both closed and merged: it calls the store's new options (66) and uses the deadline marks, the tooltip of a cut title and the Grid's new cards behind the window (67) |
| 59 (only if needed) | app | As written in its section: it exists only for an applying high or critical Next.js advisory, starts even while these are open and merges first; the open phases then take `main` |

- **Shared files of 66 and 67:** none in `src/` or `supabase/`; `docs/` only. Phase 66 owns
  `src/lib/db/` and Phase 67 never edits it. The phase that merges second takes `main`, runs
  `pnpm install` and runs its full gate again.
- **What 66 changes under 67 in the shared database:** a new guest's Archive holds one
  project, and a promoted task gets the default icon. Neither is on a scene of Phase 67.
- **One local Supabase, one hold file** (`/tmp/griddo-local-supabase.hold`, outside Git), by
  the rules of bundle 4: either phase takes it, with one line (phase, task, what for,
  time), created with `set -o noclobber`, for one use, and lets it go right after.
  - Both hold it for every use of the local database: a browser check or a comparison run,
    an `expert` review that may use the app, a prepared window that waits for the user, and
    every reset and database suite.
  - Phase 67 seeds each time it takes the file. Its close runs `pnpm test:db` once, holding
    it, which resets to a schema without Phase 66's migrations while those are not merged,
    so Phase 66 resets before it uses the database again.
  - The file belongs to the phase it names; the next session of that phase clears what a
    crashed one left. Nobody deletes the other phase's file: who finds it taken waits, and
    tells the user when it is older than 30 minutes, or than 12 hours when its line says
    that a window waits for the user.
- **Unattended runs** (user, 2026-12-25; `/run-task`, `unattended.md`). Tasks of 66 and of 67
  never run at the same time without the user. Once 66's tasks are done, 67 can go on in the
  same night; the database then holds 66's schema, on which 67's code runs as it is.
  - Without a look and without a question to the user: 307, 308, 309, 310 and 314. Of these
    307 and 308 do not lean on each other, and 314 leans on no other task of its phase.
  - 311, 312 and 313 each set a new look, so one of them at most in a night, as its last
    task, and only when the user has seen the one before it.
  - A phase is opened by `/run-phase` before its tasks can run at night.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@3aabf08`,
  branch `proposals/bundle-5`, called "proposal" in the tasks below; the choices are in its
  `CHOICES.md` and in DECISION "Visual stage bundle 5". The comparison tool does not run on
  them, and the comparison counts do not hold them: each is compared by eye at its stage.
  Where an older scene of the board shows something else, the proposal wins.

## Phase 66 — Completed / Archived

Pulled deadline and demo seed Tasks 307–308 are accepted (2026-12-26); their task
contracts and completion-time scope are in
[the Phase 66 archive](execution-plan/archive/phase-66.md). An earlier deadline of a
project or a task can take along what is later inside, in the same call; the store has the
option, and Phase 68 is its first caller. A new guest's demo holds one archived project,
and a promoted task gets the default project icon. Two migrations reach production at the
close (ledger, Close). Deferred: mi-3 and mi-4 (rows in `Issues_Deferred.md`).

## Phase 67 — Cards

App lane, branch `phase-67/cards`, beside Phase 66. The cards of Home and of a project's Grid
as the board draws them, the rules behind them, moving a card, a project on Home with a
deadline, and what quick add and its toasts have left. 11 scenes (PROMOTION_MAP §5: `grid/*` of
phase 5). No migration.

**Task order:** 309 → 310 → 311 → 312 → 313, each waiting for the one before, and 314 at any
point once the phase is open. Six tasks, three user visual judgments planned (311: 1, 312: 1,
313: 1), 13 comparisons.

### Shared rules for every Phase 67 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the
  close runs both once, after merging `main`, holding the hold file.
- **Database:** no task edits `supabase/` or `src/lib/db/`. A task that finds it needs either
  stops and reports to the user.
- **Hold file:** as "Lanes and phase waits", for browser checks, comparisons, `expert` reviews
  and the user's window alike.
- **Look:** Default (`griddo`) light only (PLANNING_STANDARD §5.2, §5.4); the hidden themes and
  dark mode are not checked. Each visual task names its answer key and runs the comparison tool
  before its user stage. Every new part is also checked in the real screen, in forced-colours
  mode and under reduced motion. A task that rebuilds a part removes that part's hidden-theme CSS
  and the theme-only assertions of its tests.
- **Copy:** a task moves only the rows it names into the resources (Korean from 확정, English from
  영문 확정, which the task writes into `ko-copy.tsv` by the English copy rule). A row the table
  lacks takes the user's chosen wording, or is set with the user, rendered. A task that moves or
  renames a pairing label fixes `scripts/visual-compare/maps/` in the same commit (Phase 57 mi-1).
- **The Ideas page** uses the same card components (`presentation="inbox-explorer"`): each task
  that changes one shows that page's Explorer before and after; its layout, its own rules and its
  staging cards stay.
- **Reused, not built again:** the project icon component and the colour function (Task 301); the
  tooltip of a cut title (`cut-title-tooltip.tsx`); the width rule of the quick-add field
  (`cell-span.ts`); the alert part; the comparison tool.
- **Kept differences**, known before the first comparison: the sidebar's width, so the cells are a
  little wider; cards with a deadline do not fade (`project-aging-due`, 스페인어 and 캠핑 in
  `home`); the Calendar's dot; dates that follow the seed's moment. A project's progress is
  no such difference: 4/18 on 사이트 개편 is the count of its direct items in the seed.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: Home
  and one project's Grid look as accepted, a card dragged and one moved by key, a task completed by
  its circle and brought back, a Home project given a deadline and cleared again, no console error.

### Task 309: [x] The comparison maps' days, and a project on Home with a deadline

**Files and actions:**
- `scripts/visual-compare/run.mjs`, `plan.ts`, `maps/README.md` and tests, `maps/grid.json`: a step can
  name a day by its distance from today (or from an item's own deadline), and every step that picks
  one by its number (`data-iso$='-29'`, `[data-slot=calendar-day] >> nth=20`) takes that form. What
  such a step shows in the picture is listed as a data difference, as other dates are.
- `src/components/item-window/item-form.ts`, `item-window.tsx` and tests: 마감일 for a project
  wherever it goes, Home included, in a create and an edit; the kind toggle keeps it.
  `hasDeadline()` and its callers go when every kind has the field.
- `src/hooks/use-calendar-data.ts`, `use-global-urgency.ts` and tests: the two `node.level !== 0`
  filters of Phase 10 go; a system Node stays out.
- What the Calendar does with an item is checked for a project of Home: its press opens its Grid, its
  drop on another day and its `×` write its date. `Issues_Deferred.md`: Phase 64 mi-4 keeps the
  built-in Nodes in the pool alone.
- Added (user, 2026-12-26): an item dropped on a day keeps its time, and a project without a
  date gets the day all day; one dragged from a pool and let go on a pool keeps its date
  (`src/hooks/use-dnd.ts`); a drop lands on what is under the pointer (`src/lib/calendar-dnd.ts`,
  `src/app/calendar/layout.tsx`), and the month shows the items of every day it draws.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SPEC Create and edit windows (Fields), Route `/calendar/weekly`; SCHEMA `nodes`
(`deadline`), Key Queries (All calendar items, Global urgency); real-use DECISION "Visual stage bundle
5" (a project on Home; the maps); Phase 65 ledger, Task 304 Checkpoint.

**Visual reference:** none; no new look: the field, the Calendar's items and the dot are the ones of
today.

**Observable acceptance:** `+` → 프로젝트 on Home shows 마감일, empty; 캠핑 made there with 일주일 뒤 stands
on its day in the weekly and the monthly Calendar, and its press opens it; 프로젝트 수정 on 사이트 개편 shows
its deadline and can clear it; with the only near deadline of the account on a Home project the
Calendar's dot shows; the comparison tool runs its date scenes today, and its rule for a day
gives the right one on 30 December and on 2 January.

**Verification:** gate; tests of a Home project created, edited and cleared, of the toggle on Home with
a date, of a date later than nothing (no question on Home) and of a task's date later than its Home
project's (the question, naming it), of both Calendar views, of the dot with one Home project, of the
built-in Nodes left out; tests of the step's day at a month's and a year's end; the tool run on every
scene whose steps pick a day, 0 failed steps, on the real date only: with the browser's clock moved
the sign-in reads as expired; the agent's isolated-browser checks of each observable line, of a drop of a
Home project from the Calendar's pool and of its `×`, Korean and English, `main` at 1024×768.

**Commit message:** `feat(deadline): a project on Home can have a deadline; comparison maps pick days by distance`.

### Task 310: [x] The rules of the new cards

**Files and actions:**
- `src/lib/utils/urgency.ts`, `src/lib/constants.ts`, `src/types/index.ts` and tests: near, soon and
  overdue by local calendar days (SCHEMA Key Queries, Deadline urgency), an all-day deadline until the
  end of its day (Phase 57 mi-7).
- `src/lib/utils/completion.ts` and tests: beside the completion of a Node, how many of its counted
  items are complete, of how many, and whether all are, on Home too, where that never means complete
  (user, 2026-12-25).
- One hook for what the cards need from the snapshot, beside `use-aging-inputs.ts`, so that no card reads
  by itself: progress and all done for the whole account, a task's steps for the shown Grid alone, since
  reading every task's steps costs about 90 ms per change at the account limits (user, 2026-12-26).
- One hook that makes its users draw again at local midnight, when the next shown deadline passes and
  when the tab is looked at again (Phase 55 mi-7); the cards, the aging and the Calendar's dot use it.
- `src/lib/locale/format-date.ts` and tests: `formatDeadlineMark()` gives the date from eight days on.
- `src/hooks/use-global-urgency.ts`, `src/components/layout/sidebar.tsx` and tests: the dot in two levels,
  overdue in the upper one's colour until the sidebar phase; a project with everything done, Home
  included, does not count.
- `--urgency-near`, `--urgency-soon` and `--urgency-overdue` in `src/app/globals.css`, measured on `grid/home`
  and `grid/project`, as rows of the token table, read by the Calendar's dot; `--urgency-1` to `-3` go with it, their only
  reader. Today's task card has no urgency colour: until Task 312 redraws it, it blinks by the two levels
  (user, 2026-12-26).
- Removed, with their tests: `src/hooks/use-node-urgency.ts` (Phase 55 mi-4),
  `src/components/shared/deadline-conflict-overlay.tsx`.
  The comment in `src/lib/db/write-errors.ts` that names the overlay loses that name: the one
  exception to this phase's rule on `src/lib/db/`, a comment only (user, 2026-12-26).

**Dependencies:** Task 309 (both write `use-global-urgency.ts`).

**Authority:** SCHEMA Key Queries (Deadline urgency, Global urgency, Node completion check, Aging state),
`nodes` Completion; SPEC Grid cards (The deadline on a card, Time alone redraws the cards); mockup
DECISION "Urgency levels change", "Completion rule"; real-use DECISION "Visual stage bundle 5".

**Visual reference:** none; the dot's two colours are measured as above.

**Observable acceptance:** a task due in four days is near and one due in three is soon, at any hour of
the day; one due today all day is soon until midnight and overdue after it, on a screen that nobody
touched; a finished task and a project with everything done light no dot, a Home project included, and a
new task in it lights it again; 사이트 개편 counts its direct items alone, without its empty projects.

**Verification:** gate; tests of every edge between two levels, at 00:00 and 23:59, all day and timed, over
a change of month and year and, with the time zone set, over a change to summer time; of progress for
an empty project, one that holds only empty ones, a finished one inside, trashed and archived items; of
a Home project with nothing, something and everything done; of the redraw with a faked clock at midnight,
at a deadline's moment and on coming back to a tab that slept, with no fetch and no timer left behind; of
the text at 0, 1, 7 and 8 days, past, in both languages; no reference left to the removed files; the
Calendar, the Ideas page and today's cards before and after in the agent's isolated browser.

**Commit message:** `feat(cards): two urgency levels by calendar day, progress and steps counted once`.

### Task 311: [x] The Grid's ground and the project card

**Files and actions:**
- `src/app/globals.css`, `src/app/parts.css`, `src/components/grid/grid-cell.tsx`, `grid-view.tsx` and
  tests: cells that touch, their lines and crosses, the Default frame's padding (DESIGN_TOKENS, "The
  Grid's ground"); the quick-add field, the open cell, the focus ring and the drop target sit on the same
  lines; today's drag still finds its cells.
- `src/components/grid/node-card.tsx` and tests: `ProjectIcon` with its face in the project's colour (Phase
  64 mi-3), the title, the progress, the deadline mark with the tinted cell once it has passed, the
  finished look; the 2px lift; the two smaller forms by the cell's size, the `…` over the mark in the
  second (Phase 60 mi-6, its part here). A Home project with everything done shows its date plain and no
  finished look.
- Aging as a state, not a filter, for the project card: `src/lib/utils/aging.ts`, the tokens for its drawing.
  The task card keeps the filter until Task 312.
- The tooltip of a cut title for a card on the Grid: `explorer-title-tooltip.tsx` becomes one part for both, takes
  the focus of the card's shell, stays inside the window and is silent during a drag, with a menu open and
  under a window.
- The Grid, its cells and its cards inside the screen-language boundary: `src/lib/copy/grid.ts`, the names that
  assistive technology reads; the maps' labels.
- `src/lib/animations/`: the hover and drag scales go; a new card grows in, a trashed one shrinks and sinks,
  cards already there do not move when a Grid opens.
- `docs/DESIGN_TOKENS.md`: "Responsive Grid Node Tokens" rewritten with what the steps keep of it.
- `src/components/triage/hierarchy-explorer.tsx` only where a card's props change.
- The counts of `useCardCounts()` (Task 310) can come after the cards: a Node without an entry is unknown, so its
  deadline shows no urgency and no blink starts yet; a test where the counts come last (Task 310 mi-12).
- Copy: Grid-24, Grid-28, 공통-17, 날짜-1 to 날짜-4.

**Dependencies:** Task 310.

**Authority:** SPEC Grid cards (A project's card, The deadline on a card, Aging, A cut title, Small windows,
Where else the parts appear), Item menus and Grid keyboard (the `…`, the focus look); DESIGN_TOKENS "Parts
(Phases 67 and 68)", "Project icons"; mockup DECISION "Motion", "Frame", "Small windows".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/home` (1920×960 and 1024×768) =
2, `home-w1440` (1440×900) = 1, `home-w1152` (1152×720) = 1; 4 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** Home shows each project's drawing in its colour, its name, 4/18 under 사이트 개편 and its own
date or mark; a project past its deadline stands in a tinted cell with 마감지남; the same project with
everything in it done shows the date alone; a cut name is read whole on the pointer and on the arrow keys;
at 1024×768 every name is still there and the `…` lies over the mark while it shows; nothing shows
`Box` or a drawing in pale colour on white.

**Verification:** gate; tests of the card in every state (no deadline, date, near, soon, overdue, finished,
a Home project with everything done, empty, stagnant, neglected, with a menu open, focused, dragged), of a
stored icon without a drawing and a stored colour outside the eight, of the tooltip's rules, of the
language; the agent's isolated-browser checks of the arrows over a whole Grid with the ring at each edge,
of the menu's three ways, quick add in the first and last cell, a drag and a drop at each edge, the tooltip
at each edge of the window; of a page left open while its clock moves over midnight and past a
deadline, whose card changes by itself (the clock starts behind the real time and moves up to it at most,
since a sign-in reads as expired under a clock ahead); of a Home project whose items are all done, on its card and in the
dot, and then given a new task; the blink once at opening and not under reduced motion; `main` at 1024×768
and 1024×640 for overflow; forced-colours mode; touch emulation; Korean and English; the Ideas page's
Explorer before and after; the comparison tool on the 4 comparisons; the user's stage judgment.

**Commit message:** `feat(cards): the Grid's lines and the project card`.

### Task 312: [x] The task card

**Files and actions:**
- `src/components/grid/bit-card.tsx`, `grid-view.tsx` and tests: the circle that completes, the title, the
  deadline mark, the priority, the step bar with the real count; no icon; no `Done?`; the finished look at
  full contrast in place of `opacity-50` (Phase 57 mi-4); aging as a state; the two smaller forms, the
  priority as its first letter in the second; the tooltip of a cut title. The two `…` rules of `parts.css`
  (Phase 60 mi-6), the aging filter and the three endless blink animations go
  with their last reader.
- **The circle:** a press completes or brings back, once, by the same write as the menu's row, and does not
  open the window; a press that moves past the drag's distance drags; by touch, a held press lifts the card
  and never completes.
- **The width:** one pure function for the cells a card takes, shared with the quick-add field
  (`quick-add-width.ts`): as many as its content needs, at most four, stopping before a taken cell and at the
  edge. One measuring pass for the Grid, again when a font has loaded, the window or the content changes, or
  a card in the way comes or goes.
- **NEW:** a store for this tab of what was made here and not yet left behind, written by
  `src/hooks/use-create-item.ts`, cleared for a Grid when it is left; the mark on both cards.
- `src/app/globals.css`, `parts.css`: the tokens of the card, of its aging and of NEW, measured.
- Closes ISSUE-20-02, Phase 60 mi-6, Phase 57 mi-4 for the cards, Phase 64 mi-3 for the cards; for the width
  Phase 48 mi-5, Phase 55 mi-6, Phase 65 mi-8 and Phase 60 mi-38, whose covered cells wait for the Bit span.
- `src/components/triage/hierarchy-explorer.tsx` only where a card's props change.
- A task without an entry in the steps of `useCardCounts()` is unknown, not without steps: neither its bar nor its
  width jumps when the Grid changes (Task 310 mi-12).
- Copy: 공통-1, 공통-24 to 공통-26 and their first letters, 공통-6 and 메뉴-10 for the circle's two names,
  알림-5 (NEW).

**Dependencies:** Task 311.

**Authority:** SPEC Grid cards (A task's card, Width, NEW, Small windows), Bit Detail Popup (what a click opens);
SCHEMA `bits` (`icon`, Progress bar), Key Queries; DESIGN_TOKENS "Parts (Phases 67 and 68)"; mockup DECISION
"Card information", "Small windows"; footprint DECISION; real-use DECISION "Visual stage bundle 5".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/project` (1920×960 and 1024×768) =
2, `project-newly`, `project-aging-due` (1920×960) = 2, `project-w1440` (1440×900) = 1, `project-w1152`
(1152×720) = 1; 6 comparisons. By eye: proposal `#/options/b5-span` (A), `#/options/b5-span/w1024`.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** in 사이트 개편 the circle of 접근성 점검 completes it without opening it, and brings it back;
홈페이지 문구 쓰기 shows 1/3 as its window does; a title of 54 letters takes four cells and ends in "…", takes
two when a card stands in the third cell, and four again once that card is moved away; one in the last column
stays in it; a task made by quick add carries NEW until another Grid is opened, and one made for another
project carries it there; a task past its deadline says 마감지남 and nothing covers it.

**Verification:** gate; tests of the width (one to four cells, a taken cell, the edge, a title of 200 letters, an
unspaced one, each mark and priority beside it), of the circle (pressed, pressed twice, held, refused,
offline, unknown outcome, while promoting), of the bar at 0, some and all steps, of the card in every state
as for the project card, of NEW through every way of making, a refused create, one that landed in another
cell than it named, an undone trash, a reload and a step back; the agent's isolated-browser checks of the circle by pointer and by touch against a drag, a
click and the menu's row, of a press and a right-click on a covered cell, of a card dropped on one and
taken away again, of a wide card's focus ring and tooltip at each edge, of the window resized with the Grid
open, of a deadline given and cleared from the window behind which the card changes; reduced motion;
`main` at 1024×768 and 1024×640; forced-colours mode; Korean and English; the Ideas page's Explorer before
and after; a Grid of 162 cards, in a signed-in local account since a guest's limits do not hold it, opened and dragged in
without a visible delay; the comparison tool on the 6
comparisons; the user's stage judgment.

**Commit message:** `feat(cards): the task card, up to four cells wide, with its circle and its steps`.

### Task 313: [x] Moving a card

**Files and actions:**
- `src/lib/grid-dnd.ts`, `src/hooks/use-dnd.ts` (`endDrag`, which decides the drop today),
  `src/components/grid/grid-cell.tsx`, `grid-view.tsx` and tests: one answer to "what takes
  this card here", for the pointer and for the keys, which the drop and the signals both use: the delete target, a
  segment of the path or a project under the pointer, else the cell under the card's first cell, else the
  project that stands in that cell (Phase 65 mi-14).
- A project, or a segment of the path, that cannot take the card asks nothing: the card goes back and a toast says
  why: the full Grid, the move into itself or the move below the deepest level, all three in the device language, in
  words set at the stage (user, 2026-12-26).
- A task due after the project it is moved into (this phase's mi-19; user, 2026-12-26): once the move is confirmed the
  question of the edit window asks (`deadline-question.tsx`), and 함께 조정 sends the move with `extendParent`. The
  question gets its new words and look here, for the create and edit windows too: 할일창-1, 할일창-2, 할일창-11,
  할일창-13, 만들기-111; 할일창-3 and 만들기-37 go.
- The signals: the faint origin, the target, the origin as the target when the card is back over it, without
  the card's shadow; a project that takes the card with 안으로 옮기기, one that cannot without it; a task's cell with 할 일이 있는 칸이에요;
  a cell that a wide card only covers as the empty cell it is.
- The keyboard drag: the further lift, the strip of keys that follows the card and stands above it on the last
  row (proposal `b5-keymove`, B).
- `src/components/layout/grid-runtime.tsx` and tests: what a screen reader hears at each step, in the device
  language, by title and place (Phase 60 mi-18); the two move questions as alerts at `--grid-confirm-width`
  with the focus on 취소, which keep their words while they close (Phase 57 mi-9, Phase 60 mi-24, their part).
- From this phase's ledger (user, 2026-12-26): a moved card neither shrinks at its origin nor grows in at its target,
  since it is not new (mi-15); a card's stop is described by what the card says besides its title, a project's
  progress and mark, a task's too (mi-16); no click follows a cancelled drag, so it neither completes nor opens a task
  (mi-17).
- Copy: Grid-29 to Grid-32, 공통-8, 공통-27. The words of the two questions, of the spoken steps and of the three
  refusals, which the table lacks, are set at the stage.

**Dependencies:** Task 312.

**Authority:** SPEC Grid cards (Moving a card), Item menus and Grid keyboard (Keyboard drag, Touch); mockup DECISION
"Dragging back to the origin cell"; real-use DECISION "Visual stage bundle 5"; DESIGN_TOKENS "Parts (Phases 67 and
68)".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/grid/default/` `project-drag-away`,
`project-drag-back`, `project-drag-bit-back` (1920×960) = 3 comparisons. By eye: proposal
`#/options/b5-keymove` (B), `#/options/b5-onto` (A).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Grid cards.

**Observable acceptance:** 사이트맵 정리 dragged over 디자인 lights it with 안으로 옮기기 and the drop asks; over a task it says
할 일이 있는 칸이에요 and the drop writes nothing; back over its own cell that cell is lit and the drop writes
nothing; `Space` and four arrows show the target beside the lifted card and the keys under it, on the last row
above it; a wide card held at its right end over an empty cell says 안으로 옮기기 when its first cell is over a
project, before it is dropped; a screen reader hears "'콘텐츠', 2행 6열".

**Verification:** gate; tests of the one answer for every place of the pointer and of the card, one cell wide and
four, by pointer and by key, at each edge and corner; of the signal and the drop agreeing in each; of a
target that is trashed, filled or moved in another tab during the drag; of a full, a too deep and an own
project, where nothing is asked or written; of what is spoken when a card is
lifted, moved, dropped, refused and put back, in both languages; of the questions answered once, held keys,
their words while they close; the agent's isolated-browser checks with `scripts/dev-fixtures/drag.js`, by mouse,
by touch emulation and by key, of `Esc`, a pointer press, a step back and `Alt+T` during a drag by key, of the
toasts during a drag, of a drop on the path and on the delete target; the Calendar's and the Ideas page's own
drags before and after, since they share the library's sensors; reduced motion; forced-colours mode; `main` at
1024×768; Korean and English; the comparison tool on the 3 comparisons; the user's stage judgment.

**Commit message:** `feat(cards): a dragged card says where it goes, by pointer and by key`.

### Task 314: [x] What quick add and its toasts have left

It leans on no other task of this phase, and on no look of the cards: it can run before, between or after them.
With Task 312 it shares `use-create-item.ts`, with 311 and 312 `parts.css`: whichever comes second starts from the
other's commit, and of 312 and 314 the second one tests that NEW follows a create sent once more into another cell.

**Files and actions:**
- `src/lib/feedback/toast.tsx`, `src/lib/copy/feedback.ts`, `src/lib/feedback/create-refusal.ts` and tests: a create
  that failed (알림-13) or met the account's limit (상태-42, 알림-15) has a toast of its own with its title, at most
  three in view, as the unsettled one (알림-16) has; 알림-14 goes with its last reader (Phase 65 mi-5).
- `src/components/grid/quick-add-field.tsx`, `src/lib/quick-add-leave.ts` and tests: a project that becomes
  unavailable while a title is typed into it: the field closes, nothing is created, and 알림-13 names the title
  (Phase 65 mi-7). The same code also runs when the app goes with its account: then nothing is told.
- `src/lib/feedback/create-toast.ts` and its callers: "the Grid on screen" is the one where the title was typed and
  which is still in view, judged when the create starts and again at the answer; leaving for another page gives
  the toast with the place and 열기 (Phase 65 mi-9).
- `src/hooks/use-create-item.ts` and tests: a create that names a cell and is refused because the cell is taken
  (`cell_taken`) waits for a fresh read of the account (`getSessionController().store.refetch()`, as
  `use-backup.ts` does, which joins a read already under way) and is sent once more, with a new id, into the
  nearest empty cell; a second refusal,
  a full Grid and an unknown outcome are told as today, and nothing is sent again after an unknown one (Phase 65
  mi-10).
- `src/app/parts.css`: the field's fade at its right end while text lies beyond it (Phase 65 mi-11).
- `src/components/feedback/app-toaster.tsx`, `src/app/globals.css` and tests: the toast stack is never folded, for every
  toast and without an exception, a drag included (user, 2026-12-26).
- `Issues_Deferred.md`: Phase 65 mi-6 and Phase 61 mi-11 closed as they are (user, 2026-12-25).
- Copy: none new.

**Dependencies:** this phase's lifecycle gate only.

**Authority:** SPEC Quick add (What it makes, The field, Failure, a toast over the field), Toasts (Create toasts,
Bursts), Feedback copy, Write feel (Unknown outcome); PLANNING_STANDARD §6 (One action, one call, and its one
exception); real-use DECISION "Visual stage bundle 5".

**Visual reference:** none; the fade is the left one's, turned.

**Observable acceptance:** 우유, 빵 and 계란 refused one after another leave three toasts, each with its name; a title
half typed in 사이트 개편 while another tab trashes it is named in a toast; 우유 typed on Home and left by a press on
사이트 개편 says 홈에 만들었어요 with 열기, however fast the answer comes; a title typed into a cell that another tab
has just taken lands in the next empty one; `Home` in a long title fades its right end.

**Verification:** gate; tests of three, four and mixed failures, of the limit's toasts for both kinds, of the counted
form gone, of an unavailable Grid with text, without text and during a composition, of a sign-out, an expired
session and a restore with text in the field, which tell nothing, of the place judged for a
slow, a fast and a late answer, of a cell taken once, twice and with the Grid full, of a refetch that fails, of an
unknown outcome after the second send, offline between the two, of `onPlaced` and the focus following the second
cell; the agent's
isolated-browser checks with two tabs and with the development state switch for each observable line, of the
launcher's and the window's creates, which share the owner, before and after; a toast closed by its `×` over an
open field, which keeps its text; Hangul typed with real composition events; reduced motion; forced-colours mode;
Korean and English; `main` at 1024×768.

**Commit message:** `fix(quick-add): every failed title can be read, and a taken cell gives the next one`.

## Phase 68 — Task window and the pulling window

App lane, branch `phase-68/task-window`, after Phases 66 and 67. The task window as the board draws it,
a date on each step, and the window that asks what to pull along when a deadline moves earlier. 8 scenes
(PROMOTION_MAP §5: `task/*` of phase 5). No migration.

**Task order:** 315 → 316 → 317 → 318, each waiting for the one before. Four tasks, three user visual judgments planned
(315, 316 and 317: 1 each), 8 comparisons.

### Shared rules for every Phase 68 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both
  once, after merging `main`. The hold file is not needed while no DB-lane phase is open; `/run-phase 68` says
  which holds. While Phase 69 is open it is needed, by the rules of that phase's "Lanes and phase waits".
- **Database:** no task edits `supabase/` or adds a `DataStore` method. A task that finds it needs SQL stops and
  reports to the user.
- **Look, copy, maps:** as Phase 67's shared rules. The window, its questions and its lines speak the device
  language wherever the window opens.
- **Reused, not built again:** the date row of the create window (`date-first-deadline-picker.tsx`,
  `variant="window"`), the deadline question (`ui/deadline-question.tsx`, `utils/deadline-question.ts`), the refusal
  line, the overflow cue, the tooltip of a cut title, the store's options (Task 307).
- **What is stored stays:** no task writes or clears a task's `description` or `icon`.
- **Kept differences**, known before the first comparison: `이번 주` is 일주일 뒤; a `×` on the date and one on the time
  in place of the row's last one; the title of the scenes in one line; the page behind the window.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a task opened, a step
  added, dated and deleted, a project's date moved before a test task's with 함께 조정 and back, the test items
  sent to Trash, no console error.

### Task 315: [ ] The task window

**Files and actions:**
- `src/components/bit-detail/bit-detail-popup.tsx`, `chunk-pool.tsx`, `chunk-item.tsx` and tests, `src/app/parts.css`:
  the head (title, circle, `…`; the row with the priority, the parent's deadline as a pill with its tooltip, the
  date row, the ring), the steps, the field for a new step as the last row, the cue; only the steps scroll.
- **The title** as a field of several lines: up to three when read, with "…" and the tooltip, whole while it is
  edited; `Enter` ends the edit; over 200 letters it is not cut and not saved, and a line says why (만들기-34); the
  same for a step.
- **The date row** in its window form, saving at once: a date, 오늘, 일주일 뒤 and each `×` when pressed, a time once
  its small window closes and never at a digit (`isTyping`, `onTimeDone`); another day keeps the time; the calendar
  opens on its month (Phase 65 mi-1) and finds its place beside this window too. Later than the parent's it still
  brings today's question until Task 316.
- Gone: the icon button and its picker, the description field with its draft, the lower deadline rows, the `New`
  button, the line "Loading…" as text (the loader part in its place).
- **A new step:** `Enter` adds it and stays; a step that is refused stays in the field; leaving the field adds nothing
  and keeps the text; the text goes with the window (SPEC; today leaving the field adds it).
- **Keys and focus:** `Tab` stays in the window and in each layer over it; an `Esc` that ends a composition ends
  nothing else (Phase 60 mi-39); closed, the focus goes to the card, by click or by key, also after the launcher or
  the idea window was over it (Phase 64 mi-7); a task that is gone leaves no wish for the focus (Phase 64 mi-8).
- What a screen reader hears when a step is moved: its title and place, not its id.
- `maps/grid.json`: the stage's scenes. Closes Phase 60 mi-33 with the description field, Phase 57 mi-4 for the title.
- Copy: 할일창-5, 할일창-6, 할일창-14, 할일창-16, 할일창-17, 할일창-41, 할일창-42, 공통-7, 공통-18, 공통-23, 공통-36,
  만들기-34, 만들기-89, 만들기-90, 공통-31, 공통-35, 메뉴-10 and the date rows they need. Rows without a 확정 are read at the
  stage and get one.

**Dependencies:** Phase 68's lifecycle gate.

**Authority:** SPEC Bit Detail Popup, Create and edit windows (Deadline), Item menus and Grid keyboard (what `Enter`
opens), Write feel; mockup DECISION "Grid screens and Bit detail"; real-use DECISION "Visual stage bundle 5";
DESIGN_TOKENS "Parts (Phases 67 and 68)"; PLANNING_STANDARD §6 (a late answer).

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/task/default/` `open`, `empty`, `adding`, `reorder`, `long`
(1920×960) = 5 comparisons. By eye: proposal `#/options/b5-title` (2).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Bit Detail Popup.

**Observable acceptance:** 홈페이지 문구 쓰기 opens with its title, its circle, 높음, the parent's date, plain while it is 14
days away, its own date and time, 33% and its steps, and no icon and no description; three steps typed with `Enter` between them stand in
the list with the cursor still in the field; 17 on the time makes one write, 오후 5:00; a title of 200 letters
shows three lines and is whole while it is edited; with twenty steps the head and the field stay; closed, the
arrow keys go on from the card.

**Verification:** gate; tests of the title (one, three and more lines, edited, left, refused, unknown outcome, changed
in another tab, over the limit, pasted with line breaks), of the date row (one write for each finished choice, none
for a digit, a refused and an unknown one), of the steps (added in a row, refused, offline, over the limit, edited,
completed and brought back with the circle's name for each, reordered by pointer and by key, deleted, while another
tab changes them), of a half-typed step on every way out, of a stored description and icon untouched by all of it and still there after an edit, of every way in and
the focus given back; the agent's isolated-browser checks of every way in (the card by click and by key, the Calendar,
a toast's 열기, the launcher, an address opened directly) and every way out (`Esc`, a press outside, Back on the
production build, the task trashed in another tab), of `Tab` through the whole window and `Esc` in each layer, of held
keys, of a task of the Ideas page opened from the Calendar, whose `…` stays away, of a task with a stored
description turned into a project from the window and from its card: nothing is asked and the text goes with the task; Hangul typed with real composition
events in the title, a step and the new step; `main` at 1024×768 and 1024×640 in every state; forced-colours mode;
reduced motion; touch emulation; Korean and English; the Calendar and the edit window, which share the picker, before
and after; the comparison tool on the 5 comparisons; the user's stage judgment.

**Commit message:** `feat(task-window): the task window with its steps in one list`.

### Task 316: [ ] The window's deadline question, and a step's date

**Files and actions:**
- `bit-detail-popup.tsx` and tests: a date or a finished time later than the parent's asks with the deadline question of
  Phase 65; 취소 or `Esc` brings the old date back, 함께 조정 saves both in one `updateBit`; the older modal leaves
  this window (Phase 57 mi-9, Phase 60 mi-24, their part) and stays for the Calendar and, until Task 317, the path.
- `chunk-item.tsx`, `chunk-pool.tsx`, `src/hooks/use-chunk-actions.ts` and tests: a step's date (SPEC Bit Detail Popup, "A
  step's date and time"; proposal `b5-step-a`): the calendar button at the end of a row without one, none on a finished
  step; the pills with their `×` and 시간 under the title of one that has a date. The picker's calendar and time window
  are used apart from its row of buttons.
  - Later than the task's deadline: the deadline question with the step's words, and one `updateChunk` with
    `extendParent`; a time asks once its window has closed.
  - Later than the project's deadline too: nothing is asked and nothing sent; a line under the step says why.
  - A deadline changed in another tab meanwhile: the server's refusal brings the question or the line, with no toast
    beside it (`report: false`, Task 307).
- `src/components/ui/deadline-question.tsx` and its catalog specimen: the words for a step.
- `src/lib/locale/format-date.ts` and its users: a date a year or more away names its year (Phase 65 mi-4).
- `maps/grid.json`: the stage's scenes.
- Copy: 할일창-1 to 할일창-3, 할일창-10 to 할일창-13 (in place since Phase 65). Set at the stage, from the draft in the
  proposals' `CHOICES.md`: the question for a step, the line for a date past the project's deadline, the names of the
  calendar button and of a step's two `×`.

**Dependencies:** Task 315.

**Authority:** SPEC Bit Detail Popup, Create and edit windows (A deadline later than the parent's); SCHEMA Hook 2 (scenarios 1
and 3); mockup DECISION "New requirement" (2026-11-26); real-use DECISION "Visual stage bundle 5"; PLANNING_STANDARD §6
(one action, one call; a late answer).

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/task/default/` `deadline`, `time`, `conflict` (1920×960) = 3
comparisons. By eye: proposal `#/options/b5-step-a` (its three states: a date being chosen, a time, at rest).
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC Bit Detail Popup.

**Observable acceptance** (on a task due on the 20th in a project due on the 27th, with steps that the agent makes
first): 디자인 팀에 넘기기 gets the 14th from its calendar button and shows it under its title, all day; 시간 there
and 10 make it 오전 10:00 in one write; its first `×` clears both; a step on the 22nd of a task due on the 20th asks, and
one answer moves both; the same past the project's 27th says why and writes nothing; the step stands in the Calendar on
its new day; the steps keep their order.

**Verification:** gate; tests of the question for a date, a time, a day changed under a time and a time cleared, against a
parent with a date, with a time on the same day and without one; of each answer, given once, by a held key too, and of an
answer that comes after the window, the task or the step has gone; of a step in every state (no date, a date, a time,
finished with and without one), under a task without a deadline and one on Home's project; of a refused, an unknown and an
offline write of each; of one message for one refusal; of a year ahead and behind; the agent's isolated-browser checks of
the calendar and the time window under the first, a middle and the last step, scrolled, at 1920×960, 1024×768 and
1024×640; `Tab`, `Esc` in each layer and the focus given back; a step dated here and moved on the Calendar, and the other way
round; the Calendar's own question as before; forced-colours mode; reduced motion; touch emulation; Korean and English; the
create and edit windows before and after; the comparison tool on the 3 comparisons; the user's stage judgment.

**Commit message:** `feat(task-window): a date on each step, and one question about a later deadline`.

### Task 317: [ ] The pulling window, beside the path and in the task window

**Files and actions:**
- A pure function with tests (for example `src/lib/utils/pull-deadlines.ts`): from an item, its new deadline and the
  snapshot's rows, what the window lists, level by level, and each row's new date (SPEC The pulling window; SCHEMA Hook 2,
  "Which items the windows offer"): the chain of what is later; a time kept, or cut to the deadline right above; finished,
  undated and archived items left out; a project with everything done left out.
- The window (for example `src/components/shared/pull-window.tsx`) with its catalog specimen: the check part, its three
  states, the lines between the levels, 모두 on a long list, the cue, the two buttons; its keys; its list as it was when it
  opened; the last values while it closes.
- `src/components/layout/breadcrumb-deadline.tsx` and tests: the window in place of the older modal, whose words were about
  the opposite case; the calendar on its month (Phase 65 mi-1, the path's part); **a time taken once its small window has
  closed**, not at a digit as today, since 15:00 changed to 16:00 passes through 01:00 and the window would open over the
  typing. The chip's look stays. **Without a deadline** it stays too, as its calendar icon alone, and opens the same
  calendar; after a clear the focus stays on it, and the path stays shown while its calendar is open (user, 2026-12-26).
- `bit-detail-popup.tsx`: the window for the task's own deadline and its later steps, saved at once, after the question about
  the parent.
- `src/hooks/use-node-actions.ts`, `use-bit-detail-actions.ts`: the store's `pull` option passed on, in a call that always
  names the item's deadline too (Phase 66 Task 307: what became of a lost answer is judged by it);
  `getChildDeadlineConflicts` goes with its last caller, in `src/lib/db/` too (a read; no method is added).
  `deadline-conflict-modal.tsx` stays for the Calendar.
- `src/lib/db/supabase-store.ts`: a save that extends its parent waits on the parent's send chain too, so that it and a pull
  of that parent reach the server in the order they were made (Phase 66 mi-3; user, 2026-12-26).
- Known (Phase 66 close review): a task that another tab turned into a project meanwhile is a deleted entry for the call,
  so the rest is written, the new project keeps its later date and nothing tells it.
- Copy: 할일창-43 to 할일창-45, 할일창-47 to 할일창-53, 공통-27; a new row for the icon alone, 마감일 추가 / Add due date.

**Dependencies:** Task 316.

**Authority:** SPEC The pulling window, Bit Detail Popup (Deadline), Breadcrumb reveal and Home button (the deadline chip);
SCHEMA Hook 2, scenario 2; real-use DECISION "Visual stage bundle 5"; PLANNING_STANDARD §6 (one action, one call; a late
answer).

**Visual reference:** none on the board. By eye: proposal `#/options/b5-pull` (its four states), `#/options/b5-pull-steps`
(both), but with SPEC's words, no headings over the groups and the old dates struck through (user, 2026-12-26). Not drawn, shown at the stage: a third level of projects, one step further in by the same line.
Copy: as above · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC The pulling window.

**Observable acceptance** (이사 of the seed is due in 14 days, 짐 싸기 in it in 6, with tasks in 4 and 6; the agent first adds
인터넷 설치 기사 방문 in 10 days at 15:00 and gives 우편물 전송 신청 a date in 12 days and a step in 11): 이사 moved beside the path
to 3 days from now lists three tasks (기존 인터넷 해지, due in 14 days, is the third), the step, 짐 싸기 and its two tasks, all
checked, and says the first one's title and 외 6개; `Enter` moves them all in one request, 인터넷 설치 기사 방문 to 15:00 on that
day; the same with that row unchecked leaves it in 10 days; 이사만 조정 moves the project
alone; its deadline cleared, the calendar icon stays in its place and sets one again; `Esc` leaves every date; 홈페이지 문구 쓰기 moved before two of its steps lists those two in its own window; a later date,
and an earlier one with nothing later inside, asks nothing; with 이사 all day on that day, 14 typed as its hour beside the path
asks once, when the time window closes, about what is later than 14:00, the task of 15:00 among it, and never about
01:00.

**Verification:** gate; tests of the list for every kind at every level down to a step in a task of a project of a project
of a Home project, for a first deadline, an earlier day, an earlier time on the same day, all-day against timed, a
sub-project without a deadline, a finished one, one that is early enough with something late in it, and items that were
already later before; of each row's new date with the time kept and cut; of checks passed down and 모두 in three states; of
the words for every mix of kinds, in both languages, with the particles after the name, after a day, an hour and a minute; of
one request for one press, with the list that was checked, from both places; of the question about the parent first and this
one after it; of an item moved, finished, trashed or pulled in another tab while the window is open and while the save runs,
the item itself among them; of a refused, an unknown and an offline save, everything rolled back together; the agent's
isolated-browser checks of each observable line, of `Tab`, `Space`, `Enter` and `Esc` in the window, held keys, the focus given
back to what opened it, a list of forty rows, the path revealed and hidden behind the window, Back on the production build;
`main` at 1024×768 and 1024×640; forced-colours mode; reduced motion; touch emulation; Korean and English; the Calendar's
drops as before; no reference left to what was removed; the user's stage judgment.

**Commit message:** `feat(deadline): an earlier deadline asks once what to pull along`.

### Task 318: [ ] The pulling window in the edit windows

**Files and actions:**
- `src/components/grid/create-dialogs.tsx` (which holds the deadline question and its agreement today),
  `src/components/item-window/`, `src/hooks/use-edit-item.ts` and tests: in an edit, for a project and for a task with steps,
  Task 317's window when a date is chosen or a time finished, after the question about the parent.
  - Its answer is kept until 저장, goes in the same call as every other change, and lapses when the date is changed again or
    taken back.
  - `×` and `Esc` in it take the date back, and with it an agreement to move the parent's deadline that the same choice
    brought.
  - 저장 or `⌘Enter` before the question could come (the press that closes the time window, `item-window.tsx`; today
    `submit()` stops for the parent's question alone) brings it then: its two answers go on with that save, `×` and `Esc`
    save nothing. The parent's question at 저장 comes first here too.
  - A list with something checked counts as a change in `changesOf()`, so that 저장 sends it also when another tab has given
    the item the same date.
  - What 저장 sends is made from the rows as they are then: one that another tab moved, finished or took away is left out,
    and one that became late meanwhile is not pulled without being shown.
- A create asks nothing: nothing is inside a new item.
- Phase 67 mi-21 (user, 2026-12-26): an edit that moves the project's deadline too never gives it a later date than its
  question showed, also when another device changed the item's date meanwhile and this tab does not know: read again
  first, and ask again or send nothing, as `use-dnd.ts` does for a move.
- Copy: none new.

**Dependencies:** Task 317.

**Authority:** SPEC The pulling window (Saving), Create and edit windows (Editing, A deadline later than the parent's, Closing);
SCHEMA Hook 2; real-use DECISION "Visual stage bundle 5"; PLANNING_STANDARD §6 (one action, one call; a late answer).

**Visual reference:** none; the window of Task 317 over the edit window, which has no scene.

**Observable acceptance:** in 프로젝트 수정 of 이사 a new title and a date in 3 days bring the window; 함께 조정 closes it and writes
nothing; 저장 writes the title, the date and what was checked in one request; another date before 저장 asks again; `Esc` in the
window brings the old date back and leaves the new title; closing the edit window with 버리기 leaves every date; in 할 일 수정 a task
moved before its steps lists them.

**Verification:** gate; tests of the answer kept, lapsed and sent, for a project and a task, with a title, a colour, a new parent
and the parent's extension in the same save; of 저장 by press, by `Enter` in the title and by `⌘Enter` with a time just typed and its
window still open, with and without the parent's question before it, and of each answer then; of the same date given by another tab
between the answer and 저장; of the two questions in a row and of each one's way back; of a refused, an unknown and
an offline save with the answer kept for the next press; of the question before a change is lost, which counts the date; of an item
inside moved, finished, added or trashed between the answer and 저장; of an item trashed while its question is open; the agent's
isolated-browser checks of each observable line on Home and in a Grid of each level, of `Tab`, `Esc` in each layer (the calendar, the
window, the edit window), held keys, the focus given back to the date button, a step back with the window open, a toast pressed over
it; `main` at 1024×768 and 1024×640; Hangul in the title before and after; forced-colours mode; reduced motion; touch emulation;
Korean and English; the create window and the task window before and after. The user sees it at acceptance; no stage of its own.

**Commit message:** `feat(edit): an earlier deadline in an edit window asks once what to pull along`.

## Trash and Archive Side Line — Phase 69

Authority: the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Trash and Archive, a DB
phase of its own" (user, 2026-12-26) and "Trash" (T-3); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) "Archive, R18" (Restore)
and "Trash, bundle 9"; the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md) §3.9a and §4;
CLAUDE.md Architecture Rules 2, 6, 7, 9 and 10 and §Workflow; SCHEMA Hooks 1,
[4](SCHEMA.md#4-cascade-soft-delete-trash), [5](SCHEMA.md#5-cascade-restore),
[6](SCHEMA.md#6-cascade-hard-delete-permanent), 7, 8, [10](SCHEMA.md#10-archive-cascade),
[11](SCHEMA.md#11-archive-restore) and 12, [Favorites](SCHEMA.md#favorites),
[Locks](SCHEMA.md#locks), [Internal functions](SCHEMA.md#internal-functions) (Cell picking) and
[Result envelope](SCHEMA.md#result-envelope); SPEC
[Trash and Archive Amendment](SPEC.md#trash-and-archive-amendment--phase-69-2026-12-26);
PLANNING_STANDARD §5.2 (Phase 69 row) and §6.

Flow review: [Phase 69 flow review](reviews/phase-69-flow-review.md).

One DB phase planned while bundle 5 is being built, an exception to "one bundle at a time" (user,
2026-12-26). The sidebar bundle keeps the rule.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 69 | db | Phase 67, closed and merged: both use the one local Supabase. No code of 67 is needed. Runs beside Phase 68 |

- **Shared files of 68 and 69:** `docs/` only. In `src/` Phase 69 edits two comments of
  `src/lib/db/schema.ts` and a test's name (Task 319), and `src/hooks/use-archive.ts` with its test
  (Task 320); 68 edits none of them. The phase that merges second takes `main`, runs `pnpm install` and runs its full gate again.
- **What 69 changes under 68 in the shared database:** what a trash, an archive and their restores
  do to a project inside another one. No scene of Phase 68 shows it. Phase 68's code runs on
  either schema.
- **One local Supabase, one hold file** (`/tmp/griddo-local-supabase.hold`), by the rules of
  bundle 5 ("Lanes and phase waits" there), with 68 in the place of 67 and 69 in the place of
  66: both hold it for every use of the local database, and 69 resets again after 68's close has
  run `pnpm test:db` on a schema without 69's migrations.
- **Unattended runs** (`/run-task`, `unattended.md`): neither task needs a look or a choice of the
  user, so both can run at night once the phase is open. Tasks of 68 and of 69 never run at the
  same time without the user.

## Phase 69 — What Trash and the Archive keep

DB lane, branch `phase-69/trash-archive`, after Phase 67, beside Phase 68. A project archived on its own
stays in the Archive when the project above it is trashed or deleted for good, and comes back
to Home alone; a restore from Trash leaves the siblings there; a restore from the Archive has its
cell rule; Trash and Archive clear the Favorites; what had gone along to Trash is put back once. No
screen changes.

In the examples 집안일 is a project on Home, 이사 a project inside it that was archived on its own,
and 이사 업체 비교 a task inside 이사.

**Task order:** 319 → 320: the restores of 320 meet the states that 319 makes. Two tasks, no user visual
judgment.

### Shared rules for every Phase 69 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task,
  under the hold file.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and
  change-set tests, refusal tests that send the refused request, and an `expert` review before
  acceptance. Each changed body is taken from `pg_get_functiondef()` after a reset; most public ones
  were last written in `20261037000000_delete_my_account.sql`, the helpers in
  `20261029000000_trash_writes.sql` and `20261031000000_hard_delete_writes.sql`.
- **Expand:** no public function gets another name, argument or result shape. An `internal` one whose
  arguments change is dropped in its old form in the same migration, so that no caller goes on with the old rule
  without a word; `coverage.db.test.ts` checks for one signature in `internal` too. The code on `main`, open tabs
  and a rollback go on calling as they do.
- **Trees, not single rows:** the states are made by the real functions, on three levels. A state
  that no function can make is written by hand and named so in the test.
- **The rule twice:** what stays and what goes (Hooks 4 and 6), and how far up a restore walks
  (Hooks 5 and 11), are written once more apart from the SQL, in the tests, and compared with it on
  made-up trees that also hold the empty values (LEARNINGS, Phase 66). The trees hold archives and trashes less than 5 seconds
  apart as well as far ones. After every step on such a tree, judged by the stored rows without the built-in
  Nodes and the ideas: no item is live under one in Trash or in the Archive; every item that was not deleted is
  live, in the Archive or in Trash; and every item in Trash can be restored unless its Grid is full.
- **Times:** two archives count as one within 5 seconds, so a test sets the times itself, and a browser check
  waits longer than that between them.
- **Races:** §5.2 asks for each pair of functions that meet on one tree, in both orders. Each task
  writes in the ledger which test holds each pair, a new one or one that the suites have already.
- **Deployed calls:** each changed public function is called once through the REST endpoint with the
  arguments that `src/lib/db/supabase-calls.ts` on `main` sends.
- **Both tasks land together:** neither task's migration reaches production without the other's, since
  Task 319 makes states that today's restore handles wrongly. The phase closes only with both.
- **Production close** (CLAUDE.md §Workflow Production and Backup; the steps of the Phase 66 close):
  after the user's approval, between 00:00 and 16:30 UTC, early in that window: (1) confirm that the
  previous 17:00 UTC run succeeded for every backup target and record the kept date; (2) run
  `internal.dispatch_backups()` once and confirm every target; (3) **count, read only, what the repair
  of Task 319 will put back** (projects, and the projects and tasks below them) and show the user
  the numbers, without titles or account ids; the migrations go on only after the user's answer;
  (4) the migrations in one push (`db push --skip-vault`), the same count again, now 0, then the
  Security Advisor read (the functions keep their class; no new result expected); (5) the merge. A push
  that stops after some of the files, or a count that is not 0 after it, stops the close: no merge, and the
  user is told; until the push is finished a restore of 이사 under 집안일 in Trash is refused, and nothing is lost. No
  Edge Function and no secret changes. When the count is 0 the repair changes no row. After the
  merge, a short check signed in, with test items made for it: a project archived inside another, the
  outer one sent to Trash, the inner one still in the Archive and restored to Home, the outer one
  restored; the test items sent to Trash; no console error. The ledger records each step's time, counts
  and result.

### Task 319: [ ] What goes to Trash, and what stays in the Archive

**Files and actions:**
- A new migration, all of it in one file, since the first part without the second would let the
  cleanup delete what the Archive still shows:
  - `soft_delete_node()` by SCHEMA Hook 4, "What stays in the Archive": the walk stops at a Node
    archived on its own and goes on through one already in Trash. "Archived on its own" (Hook 10)
    stands once, in an `internal` function that Task 320 uses too.
  - The permanent deletes by Hook 6: `internal.purge()` and the closure it deletes, for
    `hard_delete_node()`, `empty_trash()` and `cleanup_expired_trash()`. What stays loses its parent before
    the parent is deleted: `parent_id` null, level 0 and the levels below it, cell (0, 0), one
    `version + 1`, its row in `changes`. The locked set stays the whole subtree. The cleanup does the same
    with a project that is in Trash and has not had its own 30 days, and leaves it there. `purge()` does not
    know the cleanup's date today: every caller is looked at when it gets it, `hard_delete_bit()` too.
  - `soft_delete_node()` and `archive_node()` set `favorite_order` to null on every Node they send, in
    the same update of the row (Favorites).
  - `archive_node()` and `archive_bit()` refuse an item in Trash with `invalid_target`, before they look
    at its `archived_at` (Hook 10).
  - `internal.lock_tree()` and `internal.lock_purge()` take the ids that their lock statements return
    and roll their first locks back before another try, three tries, then `40001` (Locks; their part
    of Phase 63 mi-1). `internal.lock_bit_and_node()` stays, and the row stays open for it.
- A second migration, after the first: the repair of Hook 4, "What had gone along before". One
  statement block that changes nothing when it runs again, so that the suite can read the file and
  run it on rows of its own. The count of the close is the same condition as a read.
- `supabase/tests/trash-writes.db.test.ts`, `archive-writes.db.test.ts`,
  `hard-delete-writes.db.test.ts`, `favorites.db.test.ts` (its "Trash, restore, Archive, unarchive and
  update_node keep a Node's place" turns round for Trash and Archive), `change-set.db.test.ts`,
  `coverage.db.test.ts`, `restore-account.db.test.ts` (the round trip) and `helpers/`; a new suite for
  the made-up trees and the repair.
- `src/lib/db/schema.ts` (the two comments "only set_favorite() writes it") and the test's name in
  `row-mapping.test.ts`: words only.

**Dependencies:** this phase's lifecycle gate (Phase 67 closed and merged).

**Authority:** SCHEMA Hooks 1, 4, 6, 7, 10 and 12, Favorites, Locks, Result envelope; CLAUDE.md Rules 2,
7, 9 and 10; real-use DECISION "Trash and Archive, a DB phase of its own".

**Visual reference:** none.

**Observable acceptance:** 이사 is archived, then 집안일 goes to Trash: 이사 and its task are still in the
Archive and the Trash screen does not list them. 집안일 is deleted for good, by hand, by Empty Trash and
by the cleanup after 30 days: 이사 is still in the Archive with everything in it. A project that was a
Favorite, and one inside it, are none after Trash or Archive, nor after Undo. On an account in which
이사 had gone along before, it is in the Archive again after the migration, and a second run changes
nothing. An old tab that archives what is in Trash shows its failure toast.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 69, that are this
task's, written out here:
- **Sending:** a project archived on its own inside a live one that is trashed, inside an archived one that
  is trashed, below a project already in Trash, on each level, and one inside another: each stays
  whole, its row and those below it unchanged and not in `changes`; a project and a task archived
  together with the trashed one, and a task archived on its own, go along; 5,000 and 5,001 ms between
  the two archives, both ways round; a trash of the project that stays, afterwards, by itself; `archive_node()` and
  `archive_bit()` of an item in Trash, archived before and not, refused with its row and nothing
  written; the counts of the toast of a move to Trash as before.
- **Favorites:** cleared on the item and on projects inside it, one `version + 1` for the whole row
  change; kept on a project that is not sent; not back after `restore_node()` and
  `unarchive_node()`; the gap closed by the next `set_favorite()`.
- **Deleting:** `hard_delete_node()`, `empty_trash()` and `cleanup_expired_trash()`, each with a project
  that stays on level 1 and on level 2 with levels below it, and two that stay side by side: no
  parent, level 0, the levels below right, cell (0, 0), one `version + 1`, in `changes`, not
  in the counts of `result`; no `mtime`, but one when an item directly inside it is deleted in the same call; its
  own trashed items, deleted by their own date and by Empty Trash and not by the
  permanent delete of the outer project; a project that is archived and in Trash too, sent there before, with
  and after the outer one: deleted with it by `hard_delete_node()` and `empty_trash()`, and by the cleanup only
  when its own 30 days are over (29 and 31 days), then restored to the Archive; a Scratch with rows and candidates as before.
- **The repair:** the old state made by the old functions, then only the new migrations applied
  (`supabase migration up`, no reset; LEARNINGS, Phase 62), once by the agent and recorded; in the
  suite, the file run on rows written by hand, twice: 이사 with its tasks, one archived on its own
  inside it, a second project below a live one that went along, an outer project archived as well; left alone:
  one trashed from the Archive by itself, one archived after the trash, one whose own trash came
  earlier, a task archived on its own, what was archived together with the outer project; two
  accounts at once; every written row `version + 1`, no `mtime`.
- **All:** the change-set test, proven once by leaving out the row of a project that stays; another
  account's rows; in both orders, on one tree, with no deadlock beyond those that SCHEMA Locks
  names: a trash of 집안일 against an archive of 이사 (the archive first: it stays; the trash first: the archive is
  refused), against a create inside, against `set_favorite()` and against `restore_account()`; an archive against
  `set_favorite()` and against `restore_account()`; Empty Trash, the cleanup and `hard_delete_node()`
  against an unarchive and a trash of 이사, against `set_favorite()` and against `restore_account()`; the calls of
  the deployed code; `restore_account()` of an exported account with 이사 in the
  Archive under 집안일 in Trash, equal to its file; that every function keeps one signature, its owner and
  its grants.
- The app on this branch in the agent's isolated browser: the first two sentences of the acceptance
  on today's Trash and Archive screens, Undo of a move to Trash, a second tab that archives what the
  first has trashed, no console error. An `expert` review of the SQL and of the repair.

**Before acceptance:** the session recommends `/advise`, since this task moves users' existing rows and
changes what is deleted for good.

**Commit message:** `feat(db): a project archived on its own stays in the Archive when the one above it is deleted`.

### Task 320: [ ] What a restore brings back, and where it lands

**Files and actions:**
- A new migration, after Task 319's:
  - `internal.restore_tree()`, `internal.top_in_state()` and `internal.lock_restore()` by SCHEMA Hooks
    5 and 11. **From Trash:** each Node above comes back alone; the walk up starts at the item itself,
    stops at the first Node that is not in Trash, and does not go above one archived on its own; what is still
    archived afterwards keeps its cell and takes none. **From the Archive:** the walk goes up to and
    including the first Node archived on its own, never into one in Trash; when the parent of that Node is in the
    Archive or in Trash, it goes to Home on level 0 with the levels below it; one `version + 1` for each row.
  - The cell of a Node that comes from the Archive (Internal functions, Cell picking): its own, else the
    first free one of the left half in reading order, then of the right half; on Home from another Grid, never
    its own. One `internal` function beside `internal.pick_free_cell()`, which keeps its other callers.
    `src/lib/utils/create-placement.ts` is the same rule for a new Node and its tests the answer key.
  - `unarchive_node()` and `unarchive_bit()` refuse an item in Trash with `invalid_target`.
  - An unarchive leaves an item that is not in Trash itself archived when a Node between it and the restored
    one is in Trash, and changes nothing below a Node that stays archived (Hook 11).
  - `internal.lock_restore()`, `restore_bit()` and `unarchive_bit()` roll their first locks back before
    another try, as Task 319's helpers do (Locks).
- `src/hooks/use-archive.ts` and its test: after a refusal the list is read again, so that the row that
  another tab has trashed leaves; until now only a success reads it. The toast stays.
- `supabase/tests/trash-writes.db.test.ts` ("restores the same-window members of a trashed ancestor,
  siblings included" turns round), `archive-writes.db.test.ts` ("moves to the nearest free cell …" and
  "returns parent_inactive when the Node would come back under a trashed parent" change; the Bit's
  cases stay), `demo-seed.db.test.ts` (집 구하기 with its cell taken; both cell tests pass under the old rule
  too, so they take a cell where the rules differ, such as (12, 5) with (0, 0) free, and name the cell expected), `change-set.db.test.ts`,
  `coverage.db.test.ts`, `supabase-store.db.test.ts` and the suite of made-up trees of Task 319.

**Dependencies:** Task 319.

**Authority:** SCHEMA Hooks 1, 5, 8, 10, 11 and 12, Internal functions (Cell picking), Locks, Result
envelope; CLAUDE.md Rules 2, 6, 7, 9 and 10; real-use DECISION "Trash and Archive, a DB phase of its own"
and T-3; mockup DECISION "Archive, R18".

**Visual reference:** none.

**Observable acceptance:** with 집안일 in Trash or in the Archive, or deleted for good, a restore of 이사
puts 이사 alone on Home, in the first empty cell of the left half, and 집안일 stays where it is; restored later,
집안일 comes back without 이사. 이사 업체 비교 restored from Trash while 이사 is in the Archive is inside 이사 there,
and comes to the Grid with it. With both in Trash, 이사 goes back to the Archive alone. An item inside a
trashed project comes back with that project, and what else was in it is still in Trash. Undo of a move to
Trash brings everything back, as before.

**Verification:** the full gate; the database cases of PLANNING_STANDARD §5.2, Phase 69, that are this
task's, written out here:
- **From Trash:** an item on each level, a project and a task, with every project above it in Trash: those come
  back alone, the siblings keep their `deleted_at` and can be restored by themselves; a project with what is
  inside it by the 5-second window as before; one trashed earlier on its own, with its parent; a task, and
  a project, inside an archived project, the project above that one live, in Trash and in the Archive:
  restored into it, nothing above it written but the parent's `mtime`; 이사 and 집안일 both in Trash; a project
  archived together with the outer one, both in Trash: the outer one comes back to the Archive with
  it; a task archived on its own, whose project is in Trash too: the project comes back live, the task to the
  Archive; an item that goes to the Archive on a full Grid, applied, its cell unchanged; one that comes back live on a
  full Grid, `grid_full` and nothing written; Undo right after a move to Trash, with 이사 inside.
- **From the Archive, the cell:** a free own cell; a taken one with the left half free, with the left half
  full and with no cell; a reserved cell; a task's cell, the nearest free one as before; the projects inside, in their
  own Grids; the rule compared with `create-placement.ts` on made-up Grids.
- **To Home:** 이사 on level 1 and on level 2 with levels below it, the outer project in Trash, in the
  Archive, in both, and deleted for good; its own cell free on Home and still not taken but by the rule;
  a full Home, `grid_full` and nothing written; levels right, one `version + 1` for each row, all in
  `changes`; the outer project restored after it; a project archived together with the outer one, which still
  brings it out; a task inside 이사, archived with it and on its own, which brings 이사 to Home and not 집안일; a task
  archived on its own directly in 집안일, which brings 집안일 out as before; what is in Trash inside 이사 loses its
  `archived_at` and stays in Trash; a deadline kept.
- **Refusals:** `unarchive_node()` and `unarchive_bit()` of an item in Trash, archived or not, with its
  row; a task archived on its own under a project in Trash, archived or not (written by hand), `parent_inactive`.
- **Three within 5 seconds:** in a project 살림, 이사 is archived, 집안일 above it trashed and 살림 archived; an
  unarchive of 살림 leaves 이사 in the Archive and 집안일 in Trash, and nothing is live under 집안일; a task of
  이사 trashed before all this can still be restored into it.
- **Trashed, then the project above archived and restored:** 집안일 with its task is trashed, 살림 archived and
  restored; a restore of 집안일 then brings the task back live inside it.
- **All:** the change-set test, proven once by leaving out a row whose level alone changed; another
  account's rows; in both orders, on one tree, with no deadlock beyond those that SCHEMA Locks names:
  an unarchive of 이사 against a trash, a restore, a permanent delete and the cleanup of 집안일, against another unarchive that
  takes the same cell of Home, against a create there, against `set_favorite()` and against
  `restore_account()`; the calls of the deployed code; a restore of 이사 from Trash against the cleanup that takes
  it out from under 집안일; a restore from Trash against an archive of its project and against
  `restore_account()`; that every function keeps one signature, its owner and its grants.
- The store on local Supabase (`supabase-store.db.test.ts`): one restore to Home and one refusal, read
  back through the snapshot. The app on this branch in the agent's isolated browser: every sentence of
  the acceptance that today's screens can reach (Archive: Restore on a row; Trash: Restore on a top
  item; Undo), the old tab that restores what is in Trash, its toast and the row that leaves, no console error. An `expert`
  review of the SQL.

**Commit message:** `feat(db): a restore brings back only what it needs, and an archived project comes home alone`.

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
| `global-theme` | `src/app/globals.css` | 129, 138, 140, 141, 143, 144, 147, 148, 150, 151, 153, 154, 157, 160, 162, 176A, 179A, 210, 211; THEMES; feedback lane 241, 243–248; 258 (R3 loop, BK-4 lamp); Phase 57: 279, 281, 282; Phase 61: 292 (the removed windows' width token), 294 (the empty cell under the pointer); Phase 64: 301, 302; Phase 65: 303, 304 (their tokens); Phase 67: 310, 311, 312, 313; Phase 68: 315 |
| `triage-state` | `src/stores/triage-store.ts`; `src/stores/triage-store.test.ts` | 127, 130, 134, 141, 150, 161, 163, 209, 212, 250; Phase 61: 291 (the idea request) |
| `triage-preferences` | `src/stores/triage-preferences-store.ts`; `src/stores/triage-preferences-store.test.ts` | 127, 130, 132, 250 |
| `breakdown-component` | `src/components/triage/breakdown-panel.tsx` | 132, 136, 137, 138, 139, 140, 142, 143, 145, 147, 148, 159, 160, 161, 162, 176A, 179A, 210, 211 (conditional); BREAKDOWN, ARCHIVE, 245, 233 (offline source); Phase 51: 253, 254; Phase 64: 306 |
| `breakdown-component-test` | `src/components/triage/breakdown-panel.test.tsx` | 101 plus every `breakdown-component` writer; Phase 51: 253, 254; Phase 64: 306 |
| `workspace-component` | `src/components/triage/triage-workspace.tsx` | 129, 136, 137, 139, 140, 141, 145, 149, 152, 155, 159, 160, 161, 163, 171A, 176A, 179A, 209 (handoff extraction), 210, 212; POOL, BREAKDOWN, STAGING, PLACE, ARCHIVE; 230 (orphan path), 245, 246; Phase 51: 253 (conditional), 254; Phase 61: 291 (the idea request); Phase 64: 306, 302 (the removal panel under an open window) |
| `workspace-component-test` | `src/components/triage/triage-workspace.test.tsx` | 101 plus every `workspace-component` writer; 230, 245, 246; Phase 51: 253 (conditional), 254; Phase 55: 272; Phase 61: 291; Phase 64: 306, 302 |
| `pool-component` | `src/components/triage/scratch-pool.tsx` | 130, 136, 141, 144, 161, 210, 212 (conditional); POOL |
| `pool-component-test` | `src/components/triage/scratch-pool.test.tsx` | 101 plus every `pool-component` writer |
| `staging-component` | `src/components/triage/staging-zone.tsx`; `src/components/triage/staging-zone.test.tsx` | 133, 142, 145, 146, 147, 148, 176A; STAGING, 246 |
| `drag-token` | `src/components/triage/triage-drag-token.tsx`; `src/components/triage/triage-drag-token.test.tsx` | 133, 142; STAGING |
| `explorer-component` | `src/components/triage/hierarchy-explorer.tsx` | 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272; Phase 67: 310 (the time), 311, 312 (only where a card's props change) |
| `explorer-component-test` | `src/components/triage/hierarchy-explorer.test.tsx` | 101, 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272; Phase 64: 306; Phase 67: 310, 311, 312 (the cards' old looks) |
| `explorer-results` | `src/components/triage/grid-explorer-search-results.tsx`; `src/components/triage/grid-explorer-search-results.test.tsx` | 151, 158, 171A (conditional); EXPLORER, PLACE, 247 |
| `actual-node-card` | `src/components/grid/node-card.tsx` | 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251; Phase 55: 272; Phase 60: 287, 288, 289; Phase 67: 311, 312, 313 |
| `actual-node-card-test` | `src/components/grid/node-card.test.tsx` | 101, 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251; Phase 60: 287, 288, 289; Phase 67: 311, 312, 313 |
| `actual-bit-card` | `src/components/grid/bit-card.tsx` | 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 55: 271, 272; Phase 60: 287, 288, 289; Phase 67: 310, 312, 313 |
| `actual-bit-card-test` | `src/components/grid/bit-card.test.tsx` | 101, 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 60: 287, 288, 289; Phase 67: 310, 312, 313 |
| `theme-realization-test` | `src/components/triage/inbox-triage-theme-realization.test.tsx` | THEMES, 176A, 179A, 210, 211; 166 creates, later writers extend while preserving earlier assertions; 241, 245–247; Phase 57: 281, 282 remove the theme-only assertions of the parts they rebuild |
| `theme-transition-test` | `src/app/theme-transition.test.ts` | CONFORM, 241; Phase 57: 278 |
| `breakdown-hook` | `src/hooks/use-scratch-breakdowns.ts` | 132, 136, 137, 245, 232, 233; Phase 51: 254; Phase 64: 306 |
| `breakdown-hook-test` | `src/hooks/use-scratch-breakdowns.test.tsx` | 101, 132, 136, 137, 245, 232, 233; Phase 51: 254; Phase 64: 306 |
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
| `saas-db-tests` | `supabase/tests/helpers/*`; `supabase/tests/coverage.db.test.ts` | 213, 216, then every task that adds a database function; Phases 52–54: 256, 257, 260, 261, 265; Phase 58: 283; Phase 62: 296, 297; Phase 63: 298; Phase 66: 307, 308; Phase 69: 319, 320 |
| `saas-zod` | `src/lib/db/schema.ts`; `src/lib/db/schema.test.ts`; `src/lib/db/boundary-cases.ts`; `src/lib/db/command-schemas.ts` (Inbox command schemas) | 214; 274; Phase 58: 284; Phase 69: 319 (two comments) |
| `saas-snapshot` | `src/lib/db/snapshot-store.ts` and test | 217, 226, 227, 231, 233; 256 (parser test), 258 (`backup` value); Phase 66: 307 (a write over several records) |
| `saas-store` | `src/lib/db/supabase-store.ts` and test | 226, 227, 231, 232, 233, 249 (no-op removal); 274; Phase 58: 284; Phase 60: 286 (a restore's unknown outcome waits for the refetch); Phase 61: 291 (the offline toast's language), 292 (`searchAll()`); Phase 63: 299 (the parent extension); Phase 66: 307 (what is pulled, a Chunk's `ReportOption`, a dead branch); Phase 68: 317 (`getChildDeadlineConflicts` removed) |
| `saas-datastore` | `src/lib/db/datastore.ts` | 226, 227, 228, 230; 249, 243 (development-only injection wrapper); 274; Phase 58: 284; Phase 61: 291 (`ReportOption`), 292 (the `searchAll()` result); Phase 63: 299 (the options of `createNode`, `createBit`, `updateNode`, `updateBit`); Phase 66: 307; Phase 68: 317 (the same removal) |
| `saas-dexie` | `src/lib/db/indexeddb.ts` | 226, 227, 230; 249 if Phase 46 has not removed the file |
| `saas-dnd` | `src/hooks/use-dnd.ts` | 227, 232; 248, 249; Phase 60: 286 (the built-in flag in `DragActiveItem`), 287 (no drag from a busy card), 288 (keyboard drag by `Space`) |
| `saas-bit-detail` | `src/components/bit-detail/bit-detail-popup.tsx` | 227, 232; Phase 51: 252 (unavailable Bit); Phase 55: 271; Phase 60: 286 (Move to Trash), 287 (the title-focus intent), 290 (the window menu); Phase 61: 292 (focus on one step); Phase 65: 303 (the date picker it shares), 305 (the title-focus wish); Phase 68: 315, 316, 317, with `chunk-pool.tsx` and `chunk-item.tsx` |
| `saas-env-example` | `.env.local.example` | 213, 217, 236; 255 |
| `saas-session` | `src/lib/auth/session.ts` | 228, 235, 236, 238; 249 (stops passing the reserved block); 266 (cancel) |
| `saas-frame` | `src/components/layout/app-frame.tsx` and test | 228, 234, 235, 236, 238; Phase 51: 252 (shared screen block); 262 (restoring screen mount), 266 (deletion-grace dialog) |
| `saas-sidebar` | `src/components/layout/sidebar.tsx`; `src/components/layout/account-button.tsx` | 232 (kept toast in `sidebar.tsx`), 234, 235; 248 (Home button and order); Phase 51: 252 (disabled `+`); Phase 52: 258 (`Backup` button; app lane in parallel, so 258 merges `main` when it starts and the lane that merges second resolves the conflict); Phase 60: 286 (no delete target while a built-in card is dragged), 289 (the Pencil removed), 290 (the built-in menu); Phase 61: 292 (the launcher button, the `+`'s focus and held `Enter`); Phase 62: 296 (one look for the built-in entries); Phase 67: 310 (the Calendar's dot) |
| `saas-providers` | `src/app/providers.tsx` | 228, 232; 244 (Toaster position, colour, stack limit); Phase 61: 291 (the create dialogs' host), 292 (the launcher) |
| `aging-and-cards` | `src/components/grid/bit-card.tsx`, `node-card.tsx` and tests; `src/lib/utils/aging.ts`, `completion.ts` | Phase 55: 271, 272; Phase 67: 310 (`completion.ts`, `urgency.ts`, `aging.ts`, and `bit-card.tsx` for the time), 311, 312 |
| `node-type` | `src/lib/db/schema.ts` (`Node`) and every `Node` test factory | Phase 56: 274 adds `favoriteOrder`; Phase 55 tasks that add factories carry it after merging `main` |
| `feedback-copy` | `src/lib/copy/feedback.ts` | 228, 232, 235, 236, 238; 244 (creates it if first), 245; Phase 51: 252; 258, 262, 266; Phase 55: 267; Phase 56: 275 (if the daily entry line lives there); Phase 60: 285, 286, 290; Phase 61: 291, 295; Phase 64: 302; Phase 65: 303, 304, 305; Phase 67: 314 |
| `saas-db-types` | `src/lib/db/database.types.ts` (generated) | 214 and every task that adds a migration; 256, 260, 265; 274; Phase 58: 283; Phase 63: 298; Phase 66: 307 |
| `saas-supabase-config` | `supabase/config.toml`; `supabase/seed.sql` | 213, 229, 236; 255 (Vault and edge secrets from `.env.local`); 256 (`[db.vault]` removed, Vault entries by a local script); Phase 62: 296 (`seed.sql`) |
| `inbox-copy-saas` | `src/lib/copy/inbox-triage.ts` | 227, 230 (orphan copy); 245, 246, 247 |
| `saas-hooks` | the 17 hook files of Task 226 | 226, 227, 230; 245 (`use-scratch-breakdowns.ts`), 246 (`use-staged-candidates.ts`), after Phase 45; Phase 55: 271 (`use-global-urgency.ts`), 272 (the aging hook); Phase 67: 309, 310 (`use-global-urgency.ts`), 309 (`use-calendar-data.ts`); Phase 68: 316, 317 (the action hooks) |
| `state-switch` | the development state switch (feedback F30) | 243 creates it; 231, 233 extend it; 245–247 consume it; 258, 262, 266 extend it; Phase 57: 280 (the language switch in the panel); Phase 58: 284 (the injection wrapper); Phase 60: 286 (a `not_found` answer for the restore injections); Phase 66: 307 (the injection wrapper, if the new option needs it) |
| `cross-lane` | `package.json`; `pnpm-lock.yaml`; `src/lib/constants.ts` | Phase 55: 268 (Next.js), 272 (aging thresholds) (Phase 56's 273, the CLI, removed 2026-12-12); earlier: 213, 217, 230, 239 (`APP_NAME`) and the feedback lane (243 `DISPLAY_DELAY_MS`, 248 `APP_NAME` and breadcrumb timings), which may run at the same time. Mutex rule 1 cannot serialize two worktrees; the lane that merges second resolves the conflict when it merges `main`; Phase 59: 276 (Next.js, only if needed); Phase 57: 277 (`playwright`), 279 (`pretendard`) |
| `feedback-status` | `src/components/feedback/*`; `src/hooks/use-display-delay.ts` and tests | 243 creates; 232 (group-3 loader), 245–248 consume |
| `color-theme` | `src/lib/color-themes.ts`; `src/stores/color-theme-store.ts` and test; `src/components/layout/color-theme-toggle.tsx`; `src/app/layout.tsx` | 241; 239 (`layout.tsx` metadata); Phase 57: 278 (with `color-theme-provider.tsx`, `src/app/providers.tsx`, `theme-toggle.tsx`, `sidebar.tsx`), 279 and 280 (`layout.tsx`: fonts, `lang`) |
| `grid-shell` | `src/components/layout/grid-runtime.tsx`; `src/components/layout/breadcrumbs.tsx`; `src/components/layout/breadcrumb-deadline.tsx`; `src/components/grid/grid-view.tsx`; `src/hooks/use-grid-actions.ts`; `src/lib/grid-dnd.ts` and their tests | 244 (`grid-runtime.tsx`), 248, 249, and any SaaS task that names one of them; Phase 51: 251 (`grid-view.tsx`), 252 (`grid-runtime.tsx`, `breadcrumbs.tsx` conditional), 253 (`grid-runtime.tsx`); Phase 55: 267, 270 (`grid-runtime.tsx`), 272 (`grid-view.tsx`); Phase 60: 286 (`grid-runtime.tsx`, `use-grid-actions.ts`, `grid-view.tsx` drag data), 287, 288 (`grid-view.tsx`, `grid-cell.tsx`), 289 (`grid-runtime.tsx`, `grid-cell.tsx`; edit mode removed with `edit-mode-store.ts`, `edit-mode-overlay.tsx`, `use-breadcrumb-reveal.ts`); Phase 61: 291 (`grid-runtime.tsx`, creates through the owner), 292 (`grid-runtime.tsx`), 294, 295 (`grid-view.tsx`, `grid-cell.tsx`, `use-breadcrumb-reveal.ts`); Phase 65: 305 (`grid-view.tsx`); Phase 67: 310 (`grid-view.tsx`, the time), 311, 312, 313 (`grid-view.tsx`, `grid-cell.tsx`), 313 (`grid-dnd.ts`, `grid-runtime.tsx`, with `src/hooks/use-dnd.ts`, which the Calendar and the Ideas page share); Phase 68: 317 (`breadcrumb-deadline.tsx`) |
| `toast-anchor` | `src/hooks/use-toast-anchor.ts` and test; `src/stores/toast-anchor-store.ts` | 244 creates; 248 extends; Phase 60: 285 (the Toast place setting) |
| `toast-helper` | `src/lib/feedback/toast.tsx`, `src/lib/feedback/write-failure-toast.ts` and tests | Phase 57: 282; Phase 60: 285 (action rows, timer), 286 (the Move to Trash rows, the rolled-back trash toast's language and key); Phase 61: 291 (create toasts, a button without the timer); Phase 64: 302 (a toast asks an open window first) |
| `item-menus` | the menu model (`src/lib/menus/*`), the card menu component, `src/components/ui/context-menu.tsx` and tests | Phase 60: 287 creates; 288, 289, 290 extend |
| `visual-compare-maps` | `scripts/visual-compare/maps/grid.json`, `parts.json`; `scripts/visual-compare/run.mjs` | Phase 57: 277 creates; 281, 282; Phase 60: every task that moves a pairing label, adds a part or adds its scenes (Phase 57 mi-1); 287 adds the right-click step to `run.mjs`; Phase 61: 291 to 295; Phase 64: 301, 302; Phase 65: 303, 304, 305; Phase 67: 309 (a step's day, `plan.ts`), 311, 312, 313; Phase 68: 315, 316 |
| `grid-page-hosts` | `src/app/(grid)/page.tsx`; `src/components/layout/node-grid-body.tsx`; `src/components/layout/add-flow-context.tsx` | Phase 60: 287 (the Edit Node dialog fed by the menu), 289 (the empty-cell create by kind; edit mode removed); Phase 61: 291 (`add-flow-context.tsx`, if the owner needs it), 294; Phase 65: 305 (the edit request) |
| `cross-lane-tooling` | `tsconfig.json`; `vitest.config.ts`; the ESLint config; `package.json` scripts and the Deno pin | 255. The app lane may also touch these; the lane that merges second resolves the conflict when it merges `main`; Phase 64: 300 (the ESLint config), 306 (`vitest.config.ts`, `package.json`) |
| `backup-edge` | `supabase/functions/backup/*`; `supabase/functions/_shared/*` and tests | 255 creates; 257, 261; 275; Phase 62: 297 |
| `backup-client` | `src/lib/backup/backup-client.ts`; `src/hooks/use-backup.ts`; `src/components/layout/backup-button.tsx`; `src/components/layout/backup-dialog.tsx` and tests | 258 creates; 262 extends; 275 |
| `backup-constants` | `EDGE_REQUEST_TIMEOUT_MS` in `src/lib/constants.ts` (the `cross-lane` row) | 258 |
| `privacy-page` | `public/privacy.html` | 240; 258 (backup paragraph) |
| `ui-parts` | `src/components/ui/*`; `src/components/feedback/app-toaster.tsx`, `toast-part.tsx`, `status-icon.tsx`, `pending-loader.tsx`; `src/components/shared/date-first-deadline-picker.tsx`; `src/app/dev/parts/*`; `src/app/parts.css` and their tests | Phase 57: 279 creates the catalog route; 281, 282; Phase 60: 285 (toast), 287 (context menu, menu rows), 290 (Trash item menu specimen, confirms); Phase 61: 291 (toast), 292 (the overflow cue), 295 (the question and the notice); Phase 64: 301 (icon picker), 302 (refusal line, the question before text is lost); Phase 65: 303 (toggle, radio row, check, swatches, the date picker), 304 (the deadline question, the date picker's report of a closed time window); Phase 67: 311, 312, 313, 314 (`parts.css`); Phase 68: 315, 316 (the date picker, the deadline question), 317 (the check, the pulling window) |
| `locale` | `src/lib/locale/*`; `src/stores/locale-store.ts`; the resource shape in `src/lib/copy/*` and their tests | Phase 57: 280 creates; 281, 282 use the resources; Phase 67: 310, 311; Phase 68: 316 (a date's year) |
| `quick-capture` | `src/components/quick-capture/*`; `src/stores/quick-capture-store.ts`; `src/lib/dialog-layer.ts` | Phase 61: 291 (the dialogs' host), 292 (the palette removed); Phase 64: 302 (the idea window); Phase 65: 303, 304, 305 (`quick-capture-store.ts`) |
| `launcher` | `src/components/launcher/*`; `src/lib/utils/launcher-results.ts`; `src/lib/copy/launcher.ts`; `src/hooks/use-search.ts` | Phase 61: 292 creates; 293; Phase 64: 300 (`launcher.tsx`), 301 (`launcher-row.tsx`); Phase 65: 303 (`launcher.tsx`), 304 (the parent list, `launcher-row.tsx`), 305 (the parent list: an item's own full project) |
| `quick-add` | `src/components/grid/quick-add-field.tsx`; `src/hooks/use-grid-roving-focus.ts`; `src/components/grid/onboarding-hints.tsx` | Phase 61: 294 creates the field; 295; Phase 64: 302 (its question as the shared part) |
| `create-owner` | the create hook, the dialogs' host and `src/app/calendar/layout.tsx` | Phase 61: 291 creates; 292, 293, 294 use it; Phase 64: 300 (the toast gets its opening from the create hook), 301 (`default-project-look.ts`); Phase 65: 303, 304, 305; Phase 67: 312 (NEW), 314 (a taken cell, the toast's place); Phase 68: 318 (`create-dialogs.tsx`) |
| `project-look` | `src/lib/constants/node-icons.ts`; `src/lib/constants/color-palette.ts`; `src/lib/utils/project-color.ts`; the project icon component | Phase 64: 301 creates; Phase 65: 303 (`getRandomIcon` and the dialogs' own defaults go with their last caller, 304) |
| `create-dialogs` | `src/components/grid/create-node-dialog.tsx`, `create-bit-dialog.tsx`, `edit-node-dialog.tsx`, `dialog-fit`; `src/components/calendar/parent-node-selector.tsx`; `src/components/shared/date-first-deadline-picker.tsx` | Phase 65: 303, 304 (the picker), 304 (both create dialogs and the selector removed), 305 (the edit dialog and `dialog-fit` removed) |
| `item-window` | `src/components/item-window/*`; `src/hooks/use-edit-item.ts`; `src/components/grid/quick-add-field.tsx`; `src/lib/utils/cell-span.ts` | Phase 67: 309 (`item-form.ts`, `item-window.tsx`), 311 and 312 (`quick-add-width.ts`), 314 (`quick-add-field.tsx`); Phase 68: 318 |
| `reserved-cells` | `BREADCRUMB_RESERVED_CELLS` in `src/lib/db/supabase-calls.ts` (the static top-left block) | 227, 228 read it; 249 deleted it and stopped passing it |

## Next Numbers

- **Next planned implementation phase/task:** bundle 5: Phase 67 (app lane; Phase 66 beside it closed 2026-12-26), then Phase 68 (Task 315), and beside 68 Phase 69 (Task 319, db lane), which waits for Phase 67 only. After Phases 67 and 68 comes PROMOTION_MAP phase 6 (sidebar, Favorites and Appearance), planned by its own `/craft-docs`. Phase 59 holds Task 276 only for a later applying high or critical Next.js advisory, otherwise both numbers stay unused.
- **Next unallocated numbers:** Phase 70 / Task 321. Phases 42–69 and
  Tasks 213–320 are allocated (Phase 59 and Task 276 conditional, not
  created; Task 273 removed);
  retired Phases 36–40 and Tasks 180–208 keep their numbers; none may be
  reused for another meaning.
- Graph reconciliation: 181 accepted tasks (101–163 plus 105A, 166–172, 171A,
  173–179 plus 176A and 179A, 209–212, 213–240 plus 238A, 241–244, 245–250
  plus 245A, 251–254, 255–259, 260–264, 265–266, 267–272, 274–275,
  277–282, 283–284, 285–290, 291–308), thirty-six completed archives (Phases 23–31, 34, 35, 41–58, 60–66), two historical unaccepted transfer records
  (164/165), 29 retired tasks (180–208) in retired Phases 36–40, and two reserved
  phases (32–33).
- This amendment and C05/C06/flow review are accepted under their exact-artifact
  receipts. They approve planning, not task acceptance.
