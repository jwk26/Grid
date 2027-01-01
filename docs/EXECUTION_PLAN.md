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
> **Visual stage (2026-12-14):** bundle 1 is Phases 57–58 (Tasks 277–284),
> from the visual stage
> [promotion map](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md),
> which plans the rest of the stage one bundle at a time. Phase 58 closed on
> 2026-12-19 and Phase 57 on 2026-12-20. See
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
> pulled in the same save, the demo seed), and 67 (Tasks 309–314,
> app lane: the cards), side by side, both closed on 2026-12-26, then 68 (Tasks 315–318, 321, 322 and 334, app lane: the task window and the window that
> pulls deadlines), closed on 2026-12-28; three phases as the second exception (user). See
> [Visual Stage Bundle 5 — Phases 66–68](#visual-stage-bundle-5--phases-6668).
> **Trash and Archive (2026-12-26):** Phase 69 (Tasks 319–320, db lane), after Phase 67 and
> beside 68, planned out of order as an exception (user), closed on 2026-12-27. See
> [Trash and Archive Side Line — Phase 69](#trash-and-archive-side-line--phase-69).
> Bundle 6 (2026-12-27) is Phases 70 (Tasks 323–329, 332 and 333, app lane: the sidebar, the Favorites and
> the theme window) and 71 (Tasks 330–331, db lane: a step's place with its date, the last lock
> passes), closed on 2027-01-01 and 2026-12-29, side by side, both after Phase 68; planned while 68 was open, an exception
> (user), and matched with it once it had closed (2026-12-28). See
> [Visual Stage Bundle 6 — Phases 70–71](#visual-stage-bundle-6--phases-7071).
> Bundle 8 (2026-12-31) is Phases 72 (Tasks 335–340, db lane: undoing a restore, nothing archived on its own), beside
> Phase 70, then 73 (Tasks 341–349 and 359, app lane: the Archive screen) and 74 (Tasks 350–358, app lane: the Trash screen); planned
> while Phase 70 was open and before the Calendar, the third exception (user). See
> [Visual Stage Bundle 8 — Phases 72–74](#visual-stage-bundle-8--phases-7274).
> Bundle 7 (2027-01-01) is Phases 75 (Tasks 360–365 and 377, app lane: the Calendar's rules, after Phase 70) and 76 (Tasks 366–376 and 378, app
> lane: its screens, after 75); planned after bundle 8 and while Phases 70 and 72 were open, the fourth exception (user). Whether Phase 73 or
> these are built first the user decides. See
> [Visual Stage Bundle 7 — Phases 75–76](#visual-stage-bundle-7--phases-7576).
> Bundle 9 (2027-01-01) is Phases 77 (Tasks 381–382, db lane: an idea kept as done, candidates that stay; after Phase 72), 78 (Tasks 383–394, app lane: the
> Ideas page, writing and splitting, with 403 and 404; after 73 and 74) and 79 (Tasks 395–402 and 405, app lane: placing and finishing; after 77 and 78); planned before bundles 7 and 8 were built, the
> fifth exception (user). With it Phase 74 got Tasks 379 and 380, the question windows of the whole app. See
> [Visual Stage Bundle 9 — Phases 77–79](#visual-stage-bundle-9--phases-7779).
> Bundle 10 (2027-01-01) is Phases 80 (Tasks 406–409, 427 and 428, db lane: the demo items at a first sign-up, what a backup holds, what waited for Phase 73; after the deploy of 73), 81 (Tasks 410–416, app lane: the state screens, the narrow and the
> wide window, the path; after 73) and 82 (Tasks 417–426 and 429, app lane: the account; after 74, 80 and 81); planned before bundles 7 to 9 were built, the sixth exception (user). See
> [Visual Stage Bundle 10 — Phases 80–82](#visual-stage-bundle-10--phases-8082).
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
| Visual stage bundle 5 | `COMPLETED` (2026-12-28) | Phase 66 (Tasks 307–308, db lane) and Phase 67 (Tasks 309–314, app lane) ran side by side, both closed and archived (2026-12-26); Phase 68 (Tasks 315–318, 321, 322 and 334, app lane), which waited for both, closed and archived (2026-12-28). Bundle 6 follows. |
| Trash and Archive side line | `COMPLETED` (2026-12-27) | Phase 69 (Tasks 319–320, db lane), beside Phase 68, closed and archived (2026-12-27). |
| Visual stage bundle 6 | Completed (planned 2026-12-27; matched with Phase 68 as it closed, 2026-12-28) | Phase 70 (Tasks 323–329, 332 and 333, app lane) and Phase 71 (Tasks 330–331, db lane) ran side by side. Phase 68, for which both waited, is closed. Phase 71 closed and archived (2026-12-29), Phase 70 too (2027-01-01). |
| Visual stage bundle 8 | Planned (2026-12-31) | Phase 72 (Tasks 335–340, db lane) is open since 2027-01-01; Phase 70, beside it, has closed. Phase 73 (Tasks 341–349 and 359, app lane) waits for 70 and 72 and is matched with them first; Phase 74 (Tasks 350–358, app lane) waits for 73. Which of Phase 73 and the Calendar's phases (bundle 7) comes first the user decides. |
| Visual stage bundle 7 | Planned (2027-01-01) | Phase 75 (Tasks 360–365 and 377, app lane) waits for Phase 70 alone and is matched with it first; it may run beside Phase 72. Phase 76 (Tasks 366–376 and 378, app lane) waits for 75. Neither needs Phase 73, nor does 73 need them. |
| Visual stage bundle 9 | Planned (2027-01-01) | Phase 77 (Tasks 381–382, db lane) waits for Phase 72 alone. Phase 78 (Tasks 383–394, 403 and 404, app lane) waits for 73 and 74 and is matched with them first; its Tasks 394 and 404 wait for 77 too. Phase 79 (Tasks 395–402 and 405, app lane) waits for 77 and 78. |
| Visual stage bundle 10 | Planned (2027-01-01) | Phase 80 (Tasks 406–409, 427 and 428, db lane) waits for the deploy of Phase 73 and for 72 and 77. Phase 81 (Tasks 410–416, app lane) waits for 73. Phase 82 (Tasks 417–426 and 429, app lane) waits for 74, 80 and 81. Each app phase is matched with the code first. Task 426, and 425 with 429 and 426, can be left out. |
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
  309→310→311→312→313, 314  Phase 67 (app lane; completed 2026-12-26)
  →315→321→316→322→317→318→334  Phase 68 (app lane; completed 2026-12-28)

Trash and Archive side line:
  [Phase 67 Final Close]→319→320  Phase 69 (db lane; completed 2026-12-27)

Visual stage bundle 6, side by side, both after [Phase 68 Final Close]:
  323, 324→332→325→326→327→333→328→329  Phase 70 (app lane; 327 also after 323)
  330, 331  Phase 71 (db lane; completed 2026-12-29)

Visual stage bundle 8, 72 beside 70, then 73, then 74:
  335→336, 337, 338, 339, 340  Phase 72 (db lane; in this order; 339 also after 337)
  [Phase 70 Final Close]+[Phase 72 Final Close]→341→342→343, 342→344, 341→359, 343+344→346→347, 347+359→348→349, 345  Phase 73 (app lane)
  →379, 350, 351, 379+350→380, 350+351+380→352→353→354→355→356→357→358  Phase 74 (app lane)

Visual stage bundle 7, 75 after 70, then 76; before or after 73 as the user decides:
  [Phase 70 Final Close]→360→363, 361, 362→377, 377+363→364, 377+363→365  Phase 75 (app lane; worked as 360, 361, 362, 377, 363, 364, 365)
  →366, 367→368→369→370→371→372→373→374→375→376→378  Phase 76 (app lane; 368 after both 366 and 367)

Visual stage bundle 9, 77 after 72 beside any app phase; 78 after 73 and 74, then 79:
  [Phase 72 Final Close]→381, 382  Phase 77 (db lane; in this order)
  [Phase 73 Final Close]+[Phase 74 Final Close]→383→384→403→385→386→404→387, 386→390, 388, 389, 387+388+389+390→391→392→393→394  Phase 78 (app lane; 394 and 404 also after [Phase 77 Final Close]; without it 387 goes on after 386, and 404 comes last)
  [Phase 77 Final Close]+[Phase 78 Final Close]→395→396→397→398→399→405→400→401→402  Phase 79 (app lane)

Visual stage bundle 10, 80 after the deploy of 73; 81 after 73, then 82:
  [Phase 73 deployed]+[Phase 72 Final Close]+[Phase 77 Final Close]→406, 407→408, 427, 409, 428  Phase 80 (db lane; in this order)
  [Phase 73 Final Close]→410→411→412→413, 414, 416, 415  Phase 81 (app lane; 413 to 416 after 412)
  [Phase 74 Final Close]+[Phase 80 Final Close]+[Phase 81 Final Close]→417→418→419→420→421→423→424, 419→422, 423→425→429→426  Phase 82 (app lane; worked as 417 to 425, 429, 426; 426, or 425, 429 and 426, can be left out)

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
| Phase 60 | app | Completed | [Visual stage bundle 2: menus, the Grid keyboard, Move to Trash with Undo, edit mode retired](execution-plan/archive/phase-60.md) | 285–290 | Accepted and archived (2026-12-23); no migration; ISSUE-19-01, Phase 51 mi-1, Phase 57 mi-5 and mi-10 closed; mi-1 to mi-3, mi-6, mi-9, mi-14, mi-16 to mi-18, mi-24, mi-26, mi-29, mi-32 to mi-35 and mi-37 to mi-41 carried in `Issues_Deferred.md`. Trial #8 adopted (user, 2026-12-23); #13 and #14 in the ledger's Close. |
| Phase 61 | app | Completed | [Visual stage bundle 3: the launcher, quick add, create toasts, the deepest-level notice](execution-plan/archive/phase-61.md) | 291–295 | Accepted and archived (2026-12-24); no migration; Phase 60 mi-17 and mi-37 closed, mi-14 but for the idea window, mi-29 for the `+`; mi-5, mi-6 and mi-8 to mi-14 carried in `Issues_Deferred.md`. |
| Phase 62 | db | Completed | [Built-in Nodes off the Grid, and the pre-restore skip](execution-plan/archive/phase-62.md) | 296–297 | Accepted and archived (2026-12-24); two migrations and the backup function on production at the close; MI-1 closed; mi-1 to mi-3 carried in `Issues_Deferred.md`. |
| Phase 63 | db | Completed | [Visual stage bundle 4: the parent's deadline in the same save](execution-plan/archive/phase-63.md) | 298–299 | Accepted and archived (2026-12-24); one migration on production at the close; mi-1 carried in `Issues_Deferred.md`. |
| Phase 64 | app | Completed | [Visual stage bundle 4: a lint rule, project icons and colours, the idea window](execution-plan/archive/phase-64.md) | 300–302, 306 | Accepted and archived (2026-12-24); no migration; Phase 61 mi-14, Phase 60 mi-14 and mi-26 and ISSUE-16-02 closed, Phase 61 mi-5 and mi-6 for the idea window; mi-3 to mi-8 carried in `Issues_Deferred.md`. |
| Phase 65 | app | Completed | [Visual stage bundle 4: the create and edit windows](execution-plan/archive/phase-65.md) | 303–305 | Accepted and archived (2026-12-25); no migration; Phase 3 Issue 5, Phase 55 mi-2 and mi-3, Phase 60 mi-35, Phase 61 mi-5 and mi-8 and Phase 64 mi-5 closed, Phase 60 mi-34 and Phase 61 mi-6 for these windows; mi-1, mi-4 to mi-11 and mi-14 carried in `Issues_Deferred.md`. |
| Phase 66 | db | Completed | [Visual stage bundle 5: the deadlines inside pulled in the same save, the demo seed](execution-plan/archive/phase-66.md) | 307–308 | Accepted and archived (2026-12-26); two migrations on production at the close; Phase 62 mi-1 closed, Phase 63 mi-1 for `update_bit()`; mi-3 and mi-4 carried in `Issues_Deferred.md`. |
| Phase 67 | app | Completed | [Visual stage bundle 5: the cards](execution-plan/archive/phase-67.md) | 309–314 | Accepted and archived (2026-12-26); no migration; ISSUE-20-02, Phase 55 mi-4 and mi-7, Phase 57 mi-7, Phase 60 mi-6, mi-9 and mi-18, Phase 61 mi-11 and Phase 65 mi-5 to mi-7, mi-9 to mi-11 and mi-14 closed; mi-1 (tasks and steps), mi-3 to mi-5, mi-13, mi-18, mi-20 and mi-21 carried in `Issues_Deferred.md`. |
| Phase 68 | app | Completed | [Visual stage bundle 5: the task window and the pulling window](execution-plan/archive/phase-68.md) | 315–318, 321, 322, 334 | Accepted and archived (2026-12-28); no migration; Phase 60 mi-33 and mi-39, Phase 64 mi-7 and mi-8, Phase 65 mi-1 and mi-4, Phase 66 mi-3 and Phase 67 mi-21 closed, Phase 57 mi-4 and mi-9, Phase 60 mi-24 and Phase 67 mi-18 and mi-20 for this window and the path; MI-1, MI-5, mi-11 and the place of a step dated on the Calendar (mi-2) carried in `Issues_Deferred.md`. |
| Phase 69 | db | Completed | [What Trash and the Archive keep](execution-plan/archive/phase-69.md) | 319–320 | Accepted and archived (2026-12-27); four migrations on production at the close; Phase 63 mi-1 for `internal.lock_tree()` and `internal.lock_purge()`; mi-1, mi-2, mi-3, mi-5 and mi-6 carried in `Issues_Deferred.md`. |
| Phase 70 | app | Completed | [Visual stage bundle 6: the sidebar, the Favorites and the theme window](execution-plan/archive/phase-70.md) | 323–329, 332, 333 | Accepted and archived (2027-01-01); no migration; Phase 60 mi-40, Phase 67 mi-13 and the Calendar's dot of Phase 67 Task 310 closed; mi-7 (Phase 78), mi-8, mi-11 and mi-12 (the account phase) and mi-10 (before the link) deferred. |
| Phase 71 | db | Completed | [Visual stage bundle 6: a step's place with its date, and the last lock passes](execution-plan/archive/phase-71.md) | 330–331 | Accepted and archived (2026-12-29); two migrations on production at the close; Phase 56 mi-1 and Phase 63 mi-1 closed; mi-1 (for the Calendar phase) and mi-2 (for the next DB-lane phase) carried in `Issues_Deferred.md`. |
| Phase 72 | db | Planned | [Visual stage bundle 8: undoing a restore, and nothing archived on its own](#phase-72--undoing-a-restore-and-nothing-archived-on-its-own) | 335–340 | Waits for Phase 71 (closed 2026-12-29), so for nothing; open since 2027-01-01. Four migrations (335, 336, 337, 340). |
| Phase 73 | app | Planned | [Visual stage bundle 8: the Archive screen](#phase-73--the-archive-screen) | 341–349, 359 | Waits for Phases 70 and 72, closed and merged, and is matched with both before its first task. Never open together with another app phase unless the user decides it. No migration. |
| Phase 74 | app | Planned | [Visual stage bundle 8: the Trash screen](#phase-74--the-trash-screen) | 350–358, 379, 380 | Waits for Phase 73, closed and merged; not for the Calendar's phases. Tasks 379 and 380 are the question windows of the whole app (user, 2027-01-01). No migration. |
| Phase 75 | app | Planned | [Visual stage bundle 7: the Calendar's rules](#phase-75--the-calendars-rules) | 360–365, 377 | Waits for Phase 70, closed and merged, and is matched with it before its first task; not for 72 or 73. Never open together with another app phase unless the user decides it. No migration. |
| Phase 76 | app | Planned | [Visual stage bundle 7: the Calendar's screens](#phase-76--the-calendars-screens) | 366–376, 378 | Waits for Phase 75, closed and merged; not for 73. Never open together with another app phase unless the user decides it. No migration. |
| Phase 77 | db | Planned | [Visual stage bundle 9: an idea kept as done, and candidates that stay](#phase-77--an-idea-kept-as-done-and-candidates-that-stay) | 381–382 | Waits for Phase 72 alone, closed and merged; beside any app phase, deployed before or after 73. Two migrations. |
| Phase 78 | app | Planned | [Visual stage bundle 9: the Ideas page, writing and splitting](#phase-78--the-ideas-page-writing-and-splitting) | 383–394, 403, 404 | Waits for Phases 73 and 74, closed and merged, and is matched with the code before its first task; Tasks 394 and 404 also for 77. Never open together with another app phase unless the user decides it. No migration. |
| Phase 79 | app | Planned | [Visual stage bundle 9: the Ideas page, placing and finishing](#phase-79--the-ideas-page-placing-and-finishing) | 395–402, 405 | Waits for Phases 77 and 78, closed and merged. Never open together with another app phase unless the user decides it. No migration. |
| Phase 80 | db | Planned | [Visual stage bundle 10: demo items at a first sign-up, what a backup holds, the old archive functions](#phase-80--demo-items-at-a-first-sign-up-what-a-backup-holds-and-the-end-of-the-old-archive-functions) | 406–409, 427, 428 | Waits for Phase 73, closed, merged and deployed, and for 72 and 77; beside any app phase. The first DB-lane phase opened after that deploy. Five migrations and the Edge Function. |
| Phase 81 | app | Planned | [Visual stage bundle 10: the state screens, the narrow and the wide window, the path](#phase-81--the-state-screens-the-narrow-and-the-wide-window-the-path) | 410–416 | Waits for Phase 73, closed and merged, and is matched with the code before its first task. Never open together with another app phase unless the user decides it. No migration. |
| Phase 82 | app | Planned | [Visual stage bundle 10: the account](#phase-82--the-account) | 417–426, 429 | Waits for Phases 74, 80 (deployed) and 81, closed and merged, and is matched with the code before its first task. Never open together with another app phase unless the user decides it. No migration; manual linking turned on in production by the owner. |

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
| `D-KEYBOARD` | Keyboard or other drag-alternative placement entry. | Phase 79, Task 402 (user, 2027-01-01). |
| `D-TEXT` | Cross-surface wrapping, line count, expansion, and IME visual design. | Named separate topic; from Phase 57, `keep-all`, slot growth and the composition guard are in force (Tasks 279–280). |
| `D-ACCOUNT-BACKUP` | Automatic account backup and restore for signed-in accounts, and the first production dump with its restore test. | `2026-11-01-account-backup`; first candidate after the launch. |

Responsive/mobile redesign remains excluded; active implementation targets the declared desktop surface with 1024px minimum and stable 1920×1080 evidence. Staging failures never toast (feedback F08) until Phase 78, which tells them so (SPEC, What became of a command).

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

The two phases share `src/lib/db/` only through Phase 58 (Phase 57 reads it)
and the development state switch (Phase 57's language switch in
`src/components/dev/state-switch-panel.tsx`; Phase 58's new method in the
injection wrapper of `src/lib/dev/state-switch.ts`); the Shared-File Writer
Register lists them. The phase that merges second
takes `main`, runs `pnpm install`, fixes what the other side's change asks of
its own files and runs its full gate again (Shared-File Register,
`cross-lane`). Both phases starting on one day share the local Supabase: the
app-lane start leaves out the DB gates (trial #11 below).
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
covers all three phases; what changed on 2026-12-27 (Task 321, a dated step's place) is in the
[amendment's review](reviews/phase-68-amendment-flow-review.md).

A bundle of three phases is an exception for this bundle, as for bundle 4 (user,
2026-12-25): the window that pulls deadlines needs the database part, and the app work is
too large for one phase.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 66 | db | None. Runs beside Phase 67. Closed (2026-12-26) |
| 67 | app | None. Runs beside Phase 66. Closed (2026-12-26) |
| 68 | app | Phases 66 and 67, both closed and merged: it calls the store's new options (66) and uses the deadline marks, the tooltip of a cut title and the Grid's new cards behind the window (67). Closed (2026-12-28) |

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

## Phase 67 — Completed / Archived

Card Tasks 309–314 are accepted (2026-12-26); their task contracts, the shared rules that
Phase 68 takes over and the completion-time scope are in
[the Phase 67 archive](execution-plan/archive/phase-67.md). The cards of Home and of a project's
Grid as the board draws them, the rules behind them, moving a card with one answer for what is
shown, said and done, a project on Home with a deadline, and what quick add and its toasts had
left. No migration. Deferred: mi-1 (tasks and steps), mi-3 to mi-5, mi-13, mi-18, mi-20 and
mi-21 (rows in `Issues_Deferred.md`).

## Phase 68 — Completed / Archived

Task window Tasks 315–318, 321, 322 and 334 are accepted (2026-12-28); their task contracts, the shared
rules and the completion-time scope are in
[the Phase 68 archive](execution-plan/archive/phase-68.md). The task window as the board draws it, one
date button with suggested dates and times, a date on each step and the place it takes, the project's
chip above the title, and the window that asks what to pull along when a deadline moves earlier, beside
the path, in the task window and in the edit windows. No migration. Deferred: MI-1, MI-5, mi-11 and the
place of a step dated on the Calendar (mi-2) (rows in `Issues_Deferred.md`).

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
| 69 | db | Phase 67, closed and merged: both use the one local Supabase. No code of 67 is needed. Runs beside Phase 68. Closed (2026-12-27) |

- **Shared files of 68 and 69:** `docs/`, and the few in `src/` named here. In `src/` Phase 69 edits two comments of
  `src/lib/db/schema.ts` and a test's name (Task 319), and `src/hooks/use-archive.ts` with its test
  (Task 320), and from 2026-12-27 the Undo of a project: `src/hooks/use-move-to-trash.ts`, `src/lib/constants.ts`,
  `src/lib/dev/state-switch.ts` and, in `src/lib/db/`, the store, its interface, its calls and the generated types. Of these
  68 edits `supabase-store.ts` and `datastore.ts` at other places; both also add to `src/lib/copy/feedback.ts`,
  its table test and the copy table. The phase that merges second takes `main`, runs `pnpm install` and runs its full gate again.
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

## Phase 69 — Completed / Archived

Trash and Archive Tasks 319–320 are accepted (2026-12-27); their task contracts and
completion-time scope are in [the Phase 69 archive](execution-plan/archive/phase-69.md). A
project archived on its own stays in the Archive when the one above it is trashed or deleted
for good, and comes back to Home alone; a restore from Trash leaves the siblings there; the
Undo of a project's move is one call of its own. Four migrations reach production at the close
(ledger, Close). Deferred: mi-1, mi-2, mi-3, mi-5 and mi-6 (rows in `Issues_Deferred.md`).

## Visual Stage Bundle 6 — Phases 70–71

Authority: the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§1, §2, §3.6, §3.6a, §4 and §5; the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) R1, R3, R6, P5, "Sidebar
zone B" and "Visual stage bundle 6" (user, 2026-12-25 to 2026-12-27); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Sidebar, Appearance and
built-in cards, bundle 3", "Small windows", "Built-in Nodes in the sidebar only"); the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) with `copy/ko-copy.tsv`;
CLAUDE.md Architecture Rules 1, 2, 4, 6, 7, 8, 9 and 10 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 6](SPEC.md#visual-stage-amendment--bundle-6-2026-12-27),
[Sidebar](SPEC.md#sidebar-from-phase-70), [Favorites](SPEC.md#favorites-from-phase-70),
[Theme window](SPEC.md#theme-window-from-phase-70),
[Quick Capture](SPEC.md#quick-capture--entry-surface-modal--not-a-route),
[Item menus and Grid keyboard](SPEC.md#item-menus-and-grid-keyboard-from-phase-60),
[Grid cards](SPEC.md#grid-cards-from-phase-67) (Moving a card),
[Bit Detail Popup](SPEC.md#bit-detail-popup-modal--not-a-route) (A step's place),
[Account icon and modal](SPEC.md#account-icon-and-modal-sidebar-not-a-route),
[Account backup](SPEC.md#account-backup), [Toasts](SPEC.md#toasts),
[Feedback copy](SPEC.md#feedback-copy), [Write feel](SPEC.md#write-feel); SCHEMA
[Favorites](SCHEMA.md#favorites), [Locks](SCHEMA.md#locks),
[A step's place with its date](SCHEMA.md#a-steps-place-with-its-date-phase-71),
[Key Queries](SCHEMA.md#key-queries); DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) ("Parts (Phase
70)", "Theme presentation settings"); PLANNING_STANDARD §5.2 (Phase 70 and 71 rows), §5.4 and §6.

Flow review: [Phases 70–71 flow review](reviews/phase-70-71-flow-review.md).

Planned while Phase 68 was open, an exception to "one bundle at a time" (user, 2026-12-27), and matched with
it after it closed (2026-12-28).

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 70 | app | Phase 68, closed and merged on 2026-12-28, so nothing is left to wait for: no two app phases are open together, and it reads the path, the task window and the edit window as Phase 68 leaves them. No code or migration of 71 is needed. Closed (2027-01-01) |
| 71 | db | Phase 68, closed and merged on 2026-12-28, so nothing is left to wait for: it writes on the store's step methods, which Phase 68 rebuilt. No code of 70 is needed. Runs beside 70. Closed (2026-12-29) |

- **Shared files of 70 and 71:** `docs/`, and in `src/` `src/lib/db/supabase-store.ts`,
  `datastore.ts` and their tests: 70 writes `setFavorite()`, `softDeleteNode()` and `archiveNode()` (Task 323, with
  `snapshot-store.ts`, which 71 does not touch), 71 `updateChunk()` alone (Task 330). The phase that merges second takes `main`, runs `pnpm install` and runs its full gate again.
- **What 71 changes under 70 in the shared database:** nothing that a screen shows. Phase 70's code
  runs on either schema.
- **One local Supabase, one hold file** (`/tmp/griddo-local-supabase.hold`), by the rules of bundle 5
  ("Lanes and phase waits" there), with 70 in the place of 67 and 71 in the place of 66: both hold it for
  every use of the local database, 70 seeds each time it takes it, and 71 resets again after 70's close
  has run `pnpm test:db` on a schema without 71's migrations.
- **Unattended runs** (`/run-task`, `unattended.md`). Without a look and without a question to the user:
  323, 332, 330 and 331. 323 leans on no other task of its phase, 332 on 324 alone, once the user has seen it, and 330
  and 331 not on each other. Tasks of 70 and of 71 never run at the same time without the user. The others each set a new look, so one of
  them at most in a night, as its last task, and only when the user has seen the one before it.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@e77e248`,
  branch `proposals/bundle-6`, called "proposal" in the tasks below; the choices are in its
  `CHOICES.md` and in DECISION "Visual stage bundle 6". They are compared by eye. Where an older scene
  of the board shows something else, the proposal or the later decision wins.

## Phase 70 — Completed / Archived

Sidebar Tasks 323–329, 332 and 333 are accepted (2026-12-28 to 2027-01-01); their task contracts, the shared
rules and the completion-time scope are in
[the Phase 70 archive](execution-plan/archive/phase-70.md). One rail on every page in its final order, size and
language, its marks, the `+` menu, the Favorites with their drawer, chooser and dragging, backup from the account
window, and the theme window. No migration. Phase 60 mi-40, Phase 67 mi-13 and the Calendar's dot of Phase 67
Task 310 are closed; deferred: mi-7, mi-8 and mi-10 to mi-12 (rows in `Issues_Deferred.md`).

## Phase 71 — Completed / Archived

Step's place and lock Tasks 330–331 are accepted (2026-12-28 and 2026-12-29); their task contracts and
completion-time scope are in [the Phase 71 archive](execution-plan/archive/phase-71.md). One call can save a
step's date and its place; the store has the option, and the Calendar phase is its first caller. The last
functions that settled their locks again while holding the first ones let them go before another try. Two
migrations reach production at the close (ledger, Close). Phase 56 mi-1 and Phase 63 mi-1 are closed;
deferred: mi-1 and mi-2 (rows in `Issues_Deferred.md`).

## Visual Stage Bundle 8 — Phases 72–74

Authority: the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Visual stage bundle 8" (user,
2026-12-28 to 2026-12-31) and "Trash" (T-1 to T-3); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) "Archive, R18", "Archive by theme" and
"Trash, bundle 9"; the Korean-first [DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) (the reading view) with
`copy/ko-copy.tsv`; the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md) §3.8, §3.9, §3.9b, §4, §5 and §6; CLAUDE.md
Architecture Rules 1, 2, 3, 4, 6, 7, 8, 9 and 10 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 8](SPEC.md#visual-stage-amendment--bundle-8-2026-12-31),
[Archive screen](SPEC.md#archive-screen-from-phase-73),
[Archiving a project](SPEC.md#archiving-a-project-and-its-undo-from-phase-73),
[Restore toasts](SPEC.md#restore-toasts-from-phase-73), [Trash screen](SPEC.md#trash-screen-from-phase-74),
[Write feel](SPEC.md#write-feel), [Toasts](SPEC.md#toasts); SCHEMA [Hooks 4](SCHEMA.md#4-cascade-soft-delete-trash),
[5](SCHEMA.md#5-cascade-restore), [6](SCHEMA.md#6-cascade-hard-delete-permanent), [10](SCHEMA.md#10-archive-cascade) and
[11](SCHEMA.md#11-archive-restore), [Locks](SCHEMA.md#locks), [Key Queries](SCHEMA.md#key-queries), [Account
backup](SCHEMA.md#account-backup); DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) ("Parts (Phases 73 and 74)"); PLANNING_STANDARD §5.2 (Phase 72 to
74 rows), §5.4 and §6.

Flow review: [Phases 72–74 flow review](reviews/phase-72-74-flow-review.md).

Planned while Phase 70 is open and before the Calendar, the third exception to "one bundle at a time" (user, 2026-12-28).
Workflow trials of this `/craft-docs`: none; no open finding has a test condition that this run meets.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 72 | db | Phase 71, closed and merged on 2026-12-29, so nothing is left to wait for. No code of 70 is needed. Runs beside 70 |
| 73 | app | Phases 70 and 72, both closed and merged: it builds on the rail, the `+` menu and the menu of a Favorite (70), and calls the new store methods (72). Before its first task it is matched with both ("Before Phase 73 starts"). No two app phases are open together unless the user decides it; whether this one or the Calendar's comes first the user decides with the tables of bundle 7 ("What Phase 73 and these phases share") |
| 74 | app | Phase 73, closed and merged: its toasts, the place of an item, the found word and the chip. Not the Calendar's phase |

- **Shared files of 70 and 72:** `docs/`, and in `src/` `src/lib/db/supabase-store.ts`, `datastore.ts`, `supabase-calls.ts` and
  `src/lib/dev/state-switch.ts` with their tests, at other places: what is left of 70 (Tasks 325 to 329 and 333) writes no store
  method. In `scripts/visual-compare/` both change `run.mjs`, `plan.ts`, `plan.test.ts` and `maps/README.md` (70 with the scenes of its
  tasks, 72 in Task 339). 72 changes how an unknown outcome of a restore, a delete and Empty Trash ends, which no task of 70 leans on. The phase that merges second
  takes `main`, runs `pnpm install` and runs its full gate again.
- **What 72 changes under 70 in the shared database:** tasks and ideas archived on their own are gone, which today's Archive listed. No scene of 70
  shows them. 70's code runs on either schema.
- **Two local databases, a hold file for each** (user, 2027-01-01; CLAUDE.md, Local Supabase): 72 uses the first, 73 and 74 the second. Every use of a database takes its file, by the rules of bundle 5
  ("Lanes and phase waits" there). Phase 70 shared the first with 72 until its close.
- **What each task needs of the user** stands in the task: a look, words, or nothing. Every task still waits for the user's acceptance.
- **Unattended runs** (`/run-task`, `unattended.md`), once the phase is open. Tasks of 70 and of 72 never run at the same time without the user.
  - **Phase 72: all six,** one after the other; 336 after 335, 339 after 337, 340 last.
  - **Phase 73: 341, 342, 343, 344 and 359,** in this order. 345 leans on none of them and can run in any night; its small look waits for the user.
  - **Phase 74: 350 and 351,** which do not lean on each other. 379 and 380 each set a look.
  - The others each set a new look: one of them at most in a night, as its last task, and only when the user has seen the one before it.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@83958e0`, branch `proposals/bundle-8`, called "proposal" in the tasks
  below, with the choices at the top of its `PROPOSALS-8.md`; the chip on Trash is `grid-final-board@27d8668`, branch `proposals/bundle-7`. They are compared by eye.
  Where an older scene of the board shows something else, the proposal or the later decision wins.

## Phase 72 — Undoing a restore, and nothing archived on its own

DB lane, branch `phase-72/undo-restore`, after Phase 71 and beside Phase 70. A restore and an archive can be undone, with the dates that were; tasks and ideas
archived on their own go; the store tells what became of a restore or a delete whose answer was lost; the last three functions check what they locked. No screen
changes, but that today's Archive no longer lists such tasks and ideas; the two new functions have no production caller until Phase 73.

In the examples 집안일 is a project on Home, 이사 a project inside it, 이사 업체 비교 a task inside 이사.

**Task order:** 335 → 336 → 337 → 338 → 339 → 340. 336 leans on 335 (both change `internal.restore_tree()`) and 339 on 337; what the Archive waits for comes first. Six tasks, no user
visual judgment. 340 can be left out without touching the others, if the time is short (user, 2026-12-31); its row in `Issues_Deferred.md` then stays.

### Shared rules for every Phase 72 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task, on the first local database, under its hold file.
- **SQL:** the SQL function checklist (PLANNING_STANDARD §6), cross-account, concurrency and change-set tests, refusal tests that send the refused request, and an
  `expert` review before acceptance. Each changed body is taken from `pg_get_functiondef()` after a reset, not from migration text, which later migrations may have redefined.
- **Expand:** the code on `main`, open tabs and a rollback call these functions as today and read the same keys; an added key in `result` changes nothing for them. Each changed
  public function is called once through the REST endpoint with the arguments that `src/lib/db/supabase-calls.ts` on `main` sends. An `internal` function whose arguments
  change is dropped in its old form in the same migration.
- **A new client function** is named in the three places of the suites: `helpers/function-cases.ts`, `coverage.db.test.ts`, `delete-my-account.db.test.ts` (LEARNINGS, Phase 69).
- **Trees, not single rows:** states are made by the real functions on three levels, compared with the rule written once more apart from the SQL. After every step on a made-up tree: no
  item is live under one in the Archive; no item that is not in Trash lies under one in Trash, but for a Node archived on its own and what is below it; every item in Trash under an archived Node has an `archivedAt`; no Bit is archived on its own (Task 337 on); every item in Trash can be restored unless its Grid is full. A test sets the times itself, since two within 5 seconds count
  as one.
- **Migrations:** each task writes its own, so that each can be accepted alone.
- **Time:** the changed calls on the limit-sized account, old and new in turn in one run (LEARNINGS, Phase 71).
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval of the deploy, between 00:00 and 16:30 UTC, early in that window: (1) confirm that the previous
  17:00 UTC run succeeded for every backup target and record the kept date; (2) run `internal.dispatch_backups()` once and confirm every target; (3) read the counts of what Task 337 will delete
  and what it will correct in Trash (`supabase/tests/fixtures/lone-archives-count.sql`) and **write them into the ledger, without titles or account ids and without asking** (user, 2026-12-29), but for what stops the close and asks (SCHEMA Hook 10; user, 2027-01-01): tasks to be deleted that
  were archived since Phase 60 went live (2026-12-23 13:52 UTC), which were moved out of an archived project or came from an old tab, and ideas to be deleted that were archived since 2026-12-30 00:00 in Korea (2026-12-29 15:00 UTC), after
  the approval, and tasks to be deleted with the very `archivedAt` of a project, which were archived with it and moved out since (not one whose project was restored or deleted since), and Bits 1 to 5,000 ms from their project's time (0 closes mi-3); more than 0 of any, or anything to delete while there are two or more
  backup targets, stops the close and asks. The count runs directly before the push; (4) the
  migrations in one push (`db push --skip-vault`), the counts again, now 0 (but for the Bits near their project's time, which stay as they were), then the Security Advisor read: two new results expected, `undo_restore()` and `undo_archive_node()`, in the accepted
  class `authenticated_security_definer_function_executable`; (5) the merge. No Edge Function and no secret changes. A push that stops after some of the files is no broken state, since none leans on a later one; the rest is pushed before
  the merge, and a count that is not 0 stops the close, unless every such row is an idea that was archived after the push (the exception of PLANNING_STANDARD §6). After the merge the counts once more, written into the ledger and told to the user, since a restore that waited during the push still ran its old body, and a short check signed in on the deployed code: a test project archived and restored, sent to Trash and restored, a test task deleted for good, a test idea's row placed and undone, the Archive
  without single tasks, no console error. The ledger records each step's time, counts and result.

### Task 335: [x] The Undo of a restore, with the dates that were

**Files and actions:**
- A new migration, by SCHEMA Hook 5, "The Undo of a restore":
  - `internal.restore_tree()` also returns, for each row that it brings back, how it stood before; `restore_node()`, `restore_bit()` and `unarchive_node()` put it into `result.undo`. A call that writes nothing has no such key.
    `undo_trash_node()` and `unarchive_bit()` answer as before.
  - `undo_restore(p_undo jsonb)`, for both states. What a move to Trash or an archive takes along stands in `internal.trash_ids()` and in the body of `archive_node()`; the rule is called, not written again. For an idea the staged candidates go as in
    `trash_scratch()`, by one shared statement.
  - The cleanup leaves a project in Trash as long as a task directly inside it has not had its own 30 days (SCHEMA Hook 6, "A task's own date counts too"; user, 2027-01-01): one condition, for the roots and for the walk of `internal.purge_closure()`.
- `src/lib/db/supabase-calls.ts`, `datastore.ts`, `supabase-store.ts`, `command-schemas.ts` and tests: `restoreNode()`, `restoreBit()` and `unarchiveNode()` return the undo value, or `null`, with whether the item went to Home; `undoRestore(undo)`, server-confirmed, on the chain of the item, with
  its verdict: the item has its former time again. The value is handed back as it came and never written anywhere.
- `src/lib/dev/state-switch.ts`: `undoRestore` joins the injectable writes; `database.types.ts` (generated).
- `supabase/tests/undo-restore.db.test.ts` (new), `undo-restore-races.db.test.ts` (new), `change-set.db.test.ts` and the three places.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 1, 4, 5, 6, 10, 11 and 12, Locks, Result envelope; CLAUDE.md Rules 2, 6, 7, 9 and 10; PLANNING_STANDARD §6; DECISION "Visual stage bundle 8".

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: 이사 with 2 days left in Trash, restored and undone, has 2 days left again; 이사 업체 비교, restored out of 이사 and 집안일 in Trash, is undone
with both projects, and a later restore of 집안일 brings everything that it would have brought; 이사, archived on 2024-03-10 and restored to Home since 집안일 is in Trash, is undone and has that day and its place under 집안일 again.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's, written out here:
- **Each way back** and its Undo: into its Grid, own cell and another; with one and two trashed projects above; an item inside, a project and a task; a project from the Archive back to its Grid and to Home, the project above in Trash, in the Archive and deleted
  for good; from Trash into the Archive, and into an archived project; an idea with rows. After each the account equals the one before the restore but for `version`, `mtime` and Favorites, and one more restore of the item, and of the project above it, brings the same items as without the two.
- **Meanwhile:** something made, moved in, moved out, trashed, archived, unarchived or deleted for good, in the item, in a project above that came back, and beside it; a second item restored into the same project before the Undo of the first, both Undos in both orders (the first one first: the project stays, empty; the second one first: it goes back with the first); **by name:** 고정비, archived and then trashed, tasks b and c restored out of it one after the other, the Undo of b, after which 고정비 and c are in the Archive;
  집안일 restored from the Archive, its task b sent to Trash, the Undo, after which b is in Trash with an `archivedAt` and can be restored into 집안일; 집안일 with 이사 inside restored from Trash, and once from the Archive, then 이사 archived, the Undo, after which 이사 has its own cover and its new date; the item
  itself moved, trashed again, archived, deleted; the former parent moved, moved to a level that leaves no room, moved into the item, restored, deleted; a Favorite set; an idea with a new candidate.
- **Values:** `undo` null, no object, without `id`, with a time below 0, in the future, null for the named state, an unknown state, an id twice, `state: "archive"` with a Bit as `id` and with a Bit's time an hour from its Node's, another account's id, a system Node, a Chunk's id, 1,000 entries; the same call twice; `invalid_input`, `invalid_target`, `not_found` and `applied` without a write, each with nothing written.
- **30 days:** a former time older than 30 days, then the cleanup. A task sent to Trash between the restore and its Undo, in the item and in a project above: it keeps its 30 days, and so does its project; then both go; what else in it has expired goes before; the project above
  goes by its own date; a delete by hand and Empty Trash take both.
- **All:** every written row's `version` raised once and in `changes`, proven once by leaving a row out; cross-account; against a trash, a restore, an archive, an unarchive, a permanent delete, Empty Trash, the cleanup, a create inside, a move, `set_favorite()`, a Stage of the idea and
  `restore_account()` on one tree, in both orders, with no deadlock beyond those that SCHEMA Locks names; the calls of the deployed code; the time on the limit-sized account.
- **The store:** answered, refused, unknown (kept, not kept, unsettled), offline, an account left before the answer. The `expert` review.

**Commit message:** `feat(db): a restore can be undone with the dates that were`.

### Task 336: [x] The Undo of an archive

**Files and actions:**
- A new migration, by SCHEMA Hook 11, "The Undo of an archive": `undo_archive_node(p_id, p_archived_at)`, on `internal.restore_tree()` and `internal.lock_restore()`: the walk up takes every archived Node to the first live one, each with the members of its own window; a parent in Trash
  leads to Home. `internal.top_in_state()` keeps its rule for the restores. The locks are those of the topmost Node that comes back (SCHEMA Locks).
- `src/lib/db/supabase-calls.ts`, `datastore.ts`, `supabase-store.ts` and tests: `undoArchiveNode(id, archivedAt)`, which also tells whether the project went to Home, with its verdict (the Node is neither in the Archive nor in Trash); `state-switch.ts`: refused with
  `grid_full` or `invalid_target`; `database.types.ts` (generated).
- `supabase/tests/undo-archive.db.test.ts` (new), `restores-races.db.test.ts`, `change-set.db.test.ts` and the three places.

**Dependencies:** Task 335.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 1, 8, 10, 11 and 12, Internal functions (Cell picking), Locks; CLAUDE.md Rules 2, 7, 9 and 10; DECISION "Visual stage bundle 8" (user, 2026-12-31).

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: 이사 is archived, then 집안일; the Undo of 이사 brings 집안일 back with everything in it and 이사 in its own cell there, and the Undo of 집안일 afterwards writes nothing; with 집안일 in Trash the Undo of 이사 puts it on Home and says so.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's: 이사 alone, on each level, with projects, tasks and something in Trash inside; 집안일 archived after it by more and by less than 5 seconds, before it, and the project above 집안일 too; 집안일 in Trash, archived and then in Trash,
deleted for good, moved meanwhile; both Undos in both orders; an own cell free, taken, the left half full, the Grid full, Home full, a full Grid one level up, each `grid_full` with nothing written; live already, archived again later, in Trash; a time that is null, below 0 or another's; no Bit archived under a live Node in any of these;
every written row's `version` raised once and in `changes`; cross-account; against a trash, an archive, `restore_node()`, `unarchive_node()`, a permanent delete and the cleanup of 집안일, a create in the cell of 이사 and in another cell of 집안일, `set_favorite()`, another Undo and `restore_account()`, in both orders; the store as in Task 335; the time on the limit-sized account; the `expert` review.

**Commit message:** `feat(db): an archive can be undone, also when the project above went after it`.

### Task 337: [x] No task and no idea stays archived on its own

**Files and actions:**
- A new migration, by SCHEMA Hook 10, "No Bit archived on its own": the `internal` function, for one account or for all; its run for every account under the table locks of `20261054000000_archive_repair.sql`; and `restore_account()`, which calls it for the caller after the rows are in. One statement of what counts, shared by all three.
- `update_bit()` refuses to move a Bit that is in the Archive to another project (SCHEMA Hook 8; user, 2027-01-01), since such a move left it archived on its own.
- `supabase/tests/fixtures/lone-archives-count.sql` (new, read only, no title and no account id): how many tasks and ideas are deleted, with their steps and rows, and how many in Trash are corrected; the condition is the function's own text, since production does not have it at that moment.
- `supabase/tests/lone-archives.db.test.ts` (new), `restore-account.db.test.ts`, `archive-writes.db.test.ts`, `archive-scratch-commands.db.test.ts`, the made-up trees of `archive-stays.db.test.ts` (their check on every step), `coverage.db.test.ts`.
- `src/`: nothing. An open tab that still lists such an item gets `not_found`, and the account is read again.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing (the deletion is approved: user, 2026-12-29).

**Authority:** SCHEMA Hooks 6, 10 and 12, Account backup (Restore), Locks; CLAUDE.md Rules 7 and 10; PLANNING_STANDARD §6 ("Nothing out of sight", with its exception); DECISION "Visual stage bundle 8".

**Visual reference:** none.

**Observable acceptance:** on an account that holds a task archived by itself, an idea archived from the Ideas page and 이사 archived with its tasks, today's Archive shows 이사 with its tasks alone after the migration; a restore of a backup made before it shows the same; a task archived by itself that is in Trash is
still there and comes back into its project.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 72, that are this task's: a task with steps and an idea with rows and candidates, in the Archive and in Trash, under a live, an archived, a trashed and an archived and trashed project; 5,000 and 5,001 ms from the project's time, both ways round; what was archived with
its project, on three levels, untouched, its rows equal; a project archived on its own, untouched; two accounts at once; a second run that writes nothing; `version` raised for the corrected rows, no `mtime`; the old state made by the old functions, then the new migrations applied alone (`supabase migration up`, no reset), once by the
agent and recorded, with the count before and 0 after; `restore_account()` of a file with each of these, and of one without any, whose account then has the file's fingerprint; two restores in a row of an old file, the second with its save; the locks against each write that runs meanwhile; the agent's isolated-browser check of the
acceptance on today's screens. The `expert` review of the SQL and of what it deletes.

**Before acceptance:** the session recommends `/advise`, since this task deletes users' existing rows.

**Commit message:** `feat(db): only a project is archived; what was archived on its own goes`.

### Task 338: [x] The store knows what became of a restore or a delete whose answer was lost

**Files and actions:**
- `src/lib/db/supabase-store.ts` and tests: a verdict after an unknown outcome (SPEC Write feel) for `unarchiveNode()` and `unarchiveBit()` (neither in the Archive nor in Trash), `hardDeleteNode()` and `hardDeleteBit()` (the row is gone) and `emptyTrash()` (nothing is left of what was in Trash at the press; one that left Trash otherwise counts as gone).
- `emptyTrash()` reads the account again after every applied answer, whatever it deleted, before it resolves, so that a tab that emptied an empty Trash drops what it still lists (Phase 69 mi-2). A read that fails changes nothing of the answer.
- `src/lib/dev/state-switch.ts`: the unknown outcomes, kept and not kept, for these calls.
- `supabase/tests/supabase-store.db.test.ts` and `supabase-store-commands.db.test.ts`: the calls of `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and its recovery read go through the RPC and no longer through the store's methods, so that Phase 73 can remove those methods without touching `supabase/`.
- Today's screens stay: they say what they say, only later, once the read has settled. Their right words come with Phases 73 and 74 (Phase 68 MI-5).

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SPEC Write feel (Unknown outcome); CLAUDE.md Rule 6; PLANNING_STANDARD §6 (Snapshot discipline); Phase 68 MI-5, Phase 69 mi-2.

**Visual reference:** none.

**Observable acceptance:** with two tabs on Trash, a second tab that empties what the first one has emptied shows an empty Trash.

**Verification:** the full gate; unit tests of each call: answered, refused, unknown and kept, not kept, unsettled (the read failed; the read answered while the request was open), offline, an account left before the answer; Empty Trash with something trashed after the press, and with something restored in another tab; no request sent twice; each verdict proven once by
taking it away; `pnpm typecheck` stays green with `archiveBit()`, `unarchiveBit()`, `archiveScratch()`, `classifyArchiveScratchRecovery()` and `getScratchArchiveEligibility()` taken out of `DataStore` and what calls them in `src/` left aside (tried once, not committed); the agent's isolated-browser check of the two tabs.

**Commit message:** `feat(store): a lost answer of a restore or a delete is judged by what the account holds`.

### Task 339: [x] The board's covers and Trash rows as test data

**Files and actions:**
- `supabase/seed.sql` (local only, `dev` schema): `dev.seed_board_items(p_user uuid, p_variant text)`, executable by `service_role` alone, puts into one local guest what the board draws beside the seed. The app's own functions cannot make such
  times, and an app-lane phase does not edit `supabase/`. The board's scenes are different states, so there are variants, each `rest` with its own addition:
  - `rest`: the nine other covers of the Archive with their days (2024-03-10 among them), four of them under a project of the seed, and the eight other rows of Trash with their days left (30, 29, 23, 13, 12, 2 and 0), one of them from the Archive and one an idea with rows; 2024 이사 is among the covers with everything that `archive/read-long` draws, and the seed's 삭제한 소개 초안 gets the board's time, 20 minutes before, so that it is the newest of the nine; the seed's 집 구하기 moves to the board's day, 2026-11-20, with all its dates, so that the list has the years 2026 and 2024 alone whenever it is run (user, 2027-01-01);
  - `long`: enough rows of Trash for `trash/long`; `sep-child`: one item deleted earlier inside another; `parent-arch`: an item whose project is archived; `days`: rows with 30, 3, 1 and 0 days left, and a project with 2 days of its own that holds a task deleted today, so 30 (SCHEMA Hook 6, "A task's own date counts too").
- The names and counts are read from the board at `d32fc5f` and written as data; no code of the board is copied.
- `scripts/dev-fixtures/board-data.js`, its test and `scripts/visual-compare/maps/README.md`: an option of the fixture that calls it with the local secret key given as an argument, off by default, so that the scenes of other phases keep their data. `scripts/visual-compare/run.mjs`, `plan.ts` and tests: a scene of a map can name its variant; the tool seeds one guest for each variant that a run needs and hands over the local secret key, which it never prints.

**Dependencies:** Task 337, whose rule its rows keep.

**Needs of the user:** nothing.

**Authority:** PLANNING_STANDARD §5.4 (Same data before comparing) and §6 (SQL function checklist, (1)); CLAUDE.md §Workflow (Test data); Phase 57 mi-2.

**Visual reference:** the board's data of `#/archive/default/grid`, `list`, `read-long`, `#/trash/default/rest`, `sep-child`, `parent-arch`, `long`, `inner-before`; nothing is compared.

**Observable acceptance:** a guest seeded with `rest` has ten covers' projects in today's Archive and, in today's Trash, the nine rows of `trash/rest` with their days left, but for the last one: it goes 10 hours after the seeding, so today's Trash says 1 day and Phase 74's 오늘 삭제 예정, since today's says 0 only for what the cleanup at the app's start deletes (user, 2027-01-01); the other variants differ from it by their addition alone.

**Verification:** the full gate; a database test of each variant on a new guest (counts, days, no live item under a trashed or archived one, no Bit archived on its own, no cell used twice) and that no client role can call it; the catalog test that no code outside the local fixture refers to `dev`; the fixture's test; the agent's isolated-browser check of the acceptance.

**Commit message:** `test(fixtures): the board's covers and Trash rows for a local guest`.

### Task 340: [x] The three placement functions check what they locked

**Files and actions:**
- A new migration with `create or replace` of `place_direct_breakdown()`, `place_staged_candidate()` and `internal.undo_placement()`, no signature changed: they lock inside one block, take the ids that the lock statements return, and roll the block back when a row is missing or the set has changed; three tries, then `40001`, as `promote_bit_to_node()` since Phase 71 (SCHEMA Locks, Order).
- `supabase/tests/lock-settling.db.test.ts`; the placement suites stay unchanged and green. `Issues_Deferred.md`: Phase 71 mi-2 closes.

**Dependencies:** this phase's lifecycle gate. No other task leans on it.

**Needs of the user:** nothing, but the word whether it is left out when the time is short.

**Authority:** SCHEMA Locks (Order, Inbox, Restore), Inbox/Triage command functions; PLANNING_STANDARD §6; Phase 71 mi-2.

**Visual reference:** none.

**Observable acceptance:** none on screen. An idea's row placed while the account is restored from a backup is placed in the restored account or refused, and never leaves a task in a project that is trashed at that moment.

**Verification:** the full gate; for each of the three: the set unchanged (one try, the same answer as before, every result code of its suite), changed once and settled, changed three times (`40001`, nothing written), the target project and the idea each deleted and inserted again by `restore_account()` while the call waits; the two effects of Phase 71 mi-2, a `40P01`
with an Undo into the same project and a live item in a trashed project, each proven once on the old function; against a trash, a move and an archive of the target, in both orders; the operation's own retry and its reconcile function give the same answer as before; the time before and after on the limit-sized account; the old calls through REST; the `expert` review.

**Commit message:** `fix(db): a placement that waited for a restore locks the new rows`.

## Phase 73 — The Archive screen

App lane, branch `phase-73/archive`, after Phases 70 and 72. Archiving with a toast and Undo, the suggestion to archive, restoring with where it went, the covers, the list, the search and the reading view with its tree; the Ideas page
without its Archive. 20 scenes (PROMOTION_MAP §5: `archive/*` but `after`), 18 of them compared. No migration.

**Task order:** 341 → 342 → 343 → 344 → 359, then 346 → 347 → 348 → 349, each waiting for the one before (359 leans on 341 alone); 345 at any point once the phase is open. Ten tasks (359 was a part of 348, too large for one session and partly without a look: flow review, 2026-12-31); the first five have no screen of their own, though the toasts of 342 to 344 already show over today's screens. Seven user visual judgments planned (345: 1, 346: 2, 347: 1, 348: 2,
349: 1), 21 comparisons (346: 6, 347: 5, 348: 9, 349: 1).

### Before Phase 73 starts: matched again

A step of `/run-phase 73`, before the first task; what it changes in this plan is shown to the user and committed first. The plan was written on 2026-12-31 with Tasks 323, 324 and 332 of Phase 70 done.

- **The address of an archived project.** Task 326 dims the rows of the `+` menu at the address of a project that cannot be opened (이 프로젝트는 열 수 없어요), by `launcherTargets()` and `use-launcher-page.ts`; `grid-runtime.tsx` closes and opens things by the same `unavailable`. **Git shows no conflict here.** List every reader of
  `isNodeAvailable()` and of `unavailable`, and check for each that it gives a reading view what SPEC says (Archive screen; Launcher, "Where a new item goes"). Search for the readers of the address too: `gridOnScreen`, `gridInView`, `nodeIdOf`, `pageGridOf`, and what compares the path with the Archive's own address, as the rail does for its current place. Task 359 changes them.
- **The menu's Archive row.** Task 333 takes the rows out of the card for a Favorite's menu and leads one level up. Name the file that then runs `archive` and `trash`; Task 342 puts its one owner there.
- **The rail's width.** Task 324 made it 68, 56 and 48px: the widths of the reading area in Task 348 are counted from `--sidebar-width`, and the scenes are compared after it.
- **`grid-runtime.tsx`** (Tasks 324, 326, 332), `item-menu.ts`, `item-menu.tsx`, `feedback.ts`, `toast.tsx`, `maps/grid.json`: the tasks below are read again beside what 70 left.
- **Phase 72 as it closed:** the names and results of `undoRestore()` and `undoArchiveNode()`, and the variants of the test data of Task 339; no file in `supabase/tests/` calls a store method that Tasks 345 and 346 remove; was Task 340 left out.
- **If the Calendar's phase has closed before:** the chip's balloon with the whole path and `item-place.ts` may be there already. Then Tasks 341 and 346 use them, and only the look without a colour and the second line are new.
- **Numbers:** every file and line that the tasks name still exists; the rows of `Issues_Deferred.md` for this phase are the ones in PROMOTION_MAP §6, "Bundle 8", and what 70 added.

### Shared rules for every Phase 73 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both once, after merging `main`, on the second local database, under its hold file.
- **Database:** no task edits `supabase/`. A task that finds it needs SQL stops and reports to the user.
- **Look, copy:** as Phase 67's shared rules ([archive](execution-plan/archive/phase-67.md)); a row that a task moves gets its 영문 확정 in the same commit, by the English copy rule (SPEC). The words for assistive technology that the table has empty are proposed by the task and settled at its stage.
- **The one rule of what belongs to an archived project** is `archive-contents.ts` (Task 341); no screen or toast judges it again.
- **Reused, not built again:** `text-match.ts` (the rule of the search), `completion.ts`, `RESTORE_WINDOW_MS`, the project icon and colour functions, `project-chip.tsx`, the tooltip and menu parts, the overflow cue, `use-escape-layers.ts`, `usePendingAction()`, `format-date.ts`, the roving focus of the Grid.
- **Test data:** the comparisons use the guest with the board's items (Task 339), each scene the variant that its map names. That guest is over its limit of tasks, so every create on it is refused, and a check that creates something uses a plain guest.
- **Kept differences**, known before the first comparison: the list's icons in place of squares; the chip in every band; the new line under the title and the new empty title; `restored` with the toast of the proposal, in one place on every page; no `도움말` on the rail; dates that follow the seed; the ground of an entry in view as Phase 70 settled it.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test project with a sub-project and a task archived from its card, undone, archived again, found by its task, read as a grid and a tree, restored by 복원, undone, restored, sent to Trash; the Ideas page; the old address of an archived project; no console error.

### Task 341: [ ] What a cover holds, and where an item stands

**Files and actions:**
- `src/lib/utils/archive-contents.ts` (new, pure, with tests), by SCHEMA Key Queries, Archived projects: the covers; the contents of one, in reading order; projects, tasks and steps counted; tasks done of all; whether all is done, by `completion.ts`, which learns to count a given set in place of the live items; the three sorts and the groups by year; the search with its first match and the way to it; which cover holds a given Node.
- `src/lib/utils/item-place.ts` (new, pure, with tests): where an item stands or stood, as names and Nodes from the top ("홈 › …", "아카이브 › …", "아이디어"), and whether the project above it is live, in Trash (also when it is archived too), in the Archive or gone. `buildNodeTitlePath()` keeps its callers.
- `src/lib/utils/find-text.ts` (new, pure, with tests; from Task 371 if the Calendar came first): the parts of a title that a search matched, by the rule of `text-match.ts`, spaces aside. It takes `markMatches()` out of `launcher-results.ts`, and the launcher reads it from there; the launcher's found letters before and after.
- `src/hooks/use-archive-covers.ts` (new, with tests): the above, live, from one read, `null` until it is read; `datastore.ts` and `supabase-store.ts`: `getArchivedItems()` gives the Chunks too.

**Dependencies:** this phase's lifecycle gate and "Before Phase 73 starts".

**Needs of the user:** nothing.

**Authority:** SCHEMA nodes (Completion), Hooks 5, 10 and 11, Key Queries (Archived projects, Text search); SPEC Archive screen; CLAUDE.md Rules 2, 4 and 7; DECISION "Visual stage bundle 8".

**Visual reference:** none; nothing on screen uses it yet.

**Observable acceptance:** none on screen. From tests on the demo: 집 구하기 is one cover with 4 projects, 13 tasks and 10 steps, 13 of 13 done and all done; 수압 finds it by "망원동 투룸 보기 › 수압 확인하기".

**Verification:** gate; tests on trees of three levels: a project archived on its own inside a live, an archived and a trashed one, two of them one in the other, 5,000 and 5,001 ms apart; items in Trash inside; an empty project, one of empty projects, one with all done and one not, on Home and below; a Bit archived by itself (left out); a loop of parents (Phase 70 mi-1); the contents compared on
made-up trees with what `unarchive_node()` brings back, by the rule that the database suite writes apart (`archive-stays.db.test.ts`); names that begin with a digit, a Korean and an English letter, equal names; days on both sides of a new year in local time; a search over every kind, with and without spaces, by a word that the title has too; an account of the largest size, its time in the ledger.

**Commit message:** `feat(archive): what a cover holds, how it is found and where an item stands`.

### Task 342: [ ] Archiving with a toast and Undo

**Files and actions:**
- `src/lib/feedback/toast.tsx`, `src/components/feedback/toast-part.tsx`, `parts.css` and tests: a second button and a bold part of the sentence (SPEC Toasts), with specimens in the parts catalog. Pressing one ends both; the focus goes back as with one button.
- `src/hooks/use-move-to-archive.ts` (new, with tests), after `use-move-to-trash.ts`, sharing what is the same: the archive, its toast, `undoArchiveNode()` and every outcome (SPEC Archiving a project). It keeps the project above as it was before the archive: when there was one and the project comes back without one, since it was deleted for good, the toast is 휴지통-6 with 홈. It names the project that is on Home now, 이사 or one above it: `wentHome` of the answer (아카이브-104), and where that is null, or the answer was lost and the Undo is there after all, the projects above 이사 compared with those before. `{ wentHome: null }` also comes when nothing was written, since the project was archived again, so the item is read again before a toast (Phase 72 mi-2). `useArchiveActions()` goes; the card's menu and a Favorite's call it, and the way one level up stays with the menu.
- `src/hooks/use-move-to-trash.ts` and tests: no toast for another cell; an archived project can be moved to Trash with the number of its cover, and its Undo brings it back there. `supabase-store.ts`: `softDeleteNode()` and `softDeleteBit()` judge a lost answer by `deletedAt` alone, since a hidden item that is archived passes today's verdict without having gone.
- `src/lib/db/write-failure.ts`, `write-failure-toast.ts`, `supabase-store.ts`: a refused archive tells its reason, so that `invalid_target` has 알림-34 and any other 알림-33, each with its own title (Phase 69 mi-1 (a)).
- `src/lib/copy/archive.ts` (new), `feedback.ts`, `ko-copy.tsv` and `copy-table.test.ts`: 알림-30, 31, 33, 34, 아카이브-104, 106, 휴지통-6; 휴지통-4, 11, 125 and 126 take their new 확정 and 영문 확정, and 알림-11 leaves the code and its 확정.

**Dependencies:** Task 341.

**Needs of the user:** nothing now; the toast's look is judged in Task 346's second stage.

**Authority:** SPEC Archiving a project, Move to Trash and Undo, Toasts, Write feel, Feedback copy; SCHEMA Hook 11; CLAUDE.md Rules 2 and 6; PLANNING_STANDARD §6 (Feedback rules, a late answer); Phase 69 mi-1 (a).

**Visual reference:** none at a stage here; the part is measured on `grid-final-board@d32fc5f` `#/trash/default/restored` and compared by eye with the proposals `#/options/b8-suggest/c`, `b8-copy/a`, `b8-place/d`.
Copy: as above · Tokens: DESIGN_TOKENS "Parts (Phases 73 and 74)" · Behavior: SPEC Archiving a project.

**Observable acceptance:** 아카이브로 이동 in the menu of 캠핑 takes the card away and says '캠핑' 외 {n}개를 아카이브로 옮겼어요; 되돌리기 brings it back to its cell; the same from its Favorite; in a second tab that still shows a project which the first has trashed, 아카이브로 이동 says that it was moved to Trash in another tab and the card goes; a Move to Trash undone into another cell says nothing.

**Verification:** gate; tests of the part with one and two buttons, a bold place, a long title and a long path, both languages with the particles; of the owner: with nothing inside and with items at every depth, some in Trash and archived; answered, refused (`invalid_target`, `not_found`, another), unknown (kept, not kept, unsettled), offline, an account left; the Undo with each of these, `grid_full` in a Grid and on Home, to Home since the project
above is in Trash, with 집안일 archived after 이사 and both toasts pressed in both orders, a second press, from another page; two archives in a row; of a Move to Trash of an archived project, its number, its lost answer (kept, not kept, unsettled) and its Undo; the Undo of an archive with the project in Trash, deleted, archived again, and on Home since the one above was deleted; 집안일 on Home with 이사 inside it, answered and after a lost answer, for both reasons; that no caller of the older sentences is left; the agent's isolated-browser checks of the acceptance by pointer, by key and by touch, on Home, in a project and
on the project itself, with injected outcomes; at 1024×640; forced-colours mode; reduced motion; Korean and English; the toasts of a create, a move and a Favorite before and after.

**Commit message:** `feat(archive): an archive tells where it went and can be undone`.

### Task 343: [ ] Restoring, with where it went, 열기 and 되돌리기

**Files and actions:**
- `src/hooks/use-restore.ts` (new, with tests): the one owner of a restore from the Archive and from Trash: pending for its button, the toast by where the item stands after it (`item-place.ts`), 열기 through `use-open-item.ts`, 되돌리기 by `undoRestore()`, and every failure (SPEC Restore toasts).
- `src/lib/open-item.ts`, `src/hooks/use-open-item.ts`, `use-open-idea.ts` and tests: an archived project opens its address, an idea the Ideas page with it selected.
- `src/hooks/use-archive.ts`, `archive-group.tsx` and tests: today's Archive uses it, so that its sentences are right until Task 346 replaces it (Phase 69 mi-3, mi-6; Phase 68 MI-5 for the Archive). Trash takes it in Phase 74.
- `src/lib/db/supabase-store.ts` and tests: a restore whose applied answer has no `undo` (another tab made it first) reads the account again before it resolves, as `emptyTrash()` does, for `restoreNode()`, `restoreBit()` and `unarchiveNode()`, so that what is inside the project is not listed any more in Trash or in the Archive (Phase 72 mi-5).
- `src/lib/copy/archive.ts`, `trash.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 아카이브-17, 휴지통-8, 9, 10, 127, 아카이브-105, 알림-35, 공통-32.

**Dependencies:** Task 342.

**Needs of the user:** nothing now; the toast's look is judged in Task 346's second stage.

**Authority:** SPEC Restore toasts, Write feel, Toasts; SCHEMA Hooks 5 and 11; CLAUDE.md Rules 2, 3 and 6; Phase 68 MI-5, Phase 69 mi-3 and mi-6.

**Visual reference:** as Task 342.

**Observable acceptance:** on today's Archive 집 구하기, restored, says '집 구하기'를 홈에 복원했어요 with 열기 and 되돌리기; 되돌리기 brings it back with the day it had; with Home full it says 홈에 빈 칸이 없어 '집 구하기'를 복원하지 못했어요; a project trashed in another tab says so and its row goes.

**Verification:** gate; tests of every row of SPEC's table and every failure, for a project, a task and an idea, in both languages; a restore into another cell (not told); 열기 for each kind, after the item was moved, trashed or deleted meanwhile, with an open window that has text; 되돌리기 answered, refused, unknown (kept, not kept, unsettled), offline, twice, from another page, after the item was changed; the restore's lost
answer, kept (열기 alone), not kept (재시도), unsettled (nothing); restored by another tab first (열기 alone); a project above that is archived and in Trash; 재시도 after the item went; an account left; two restores in a row; the agent's isolated-browser checks of the acceptance with the dates read afterwards, by pointer, key and touch, with injected outcomes; Korean and English.

**Commit message:** `feat(archive): a restore says where it went and can be undone`.

### Task 344: [ ] The suggestion to archive a project that is done

**Files and actions:**
- `src/lib/utils/just-finished.ts` (new, pure, with tests): from the counts before and after a write, the outermost project that is all done now and was not.
- `src/hooks/use-archive-suggestion.ts` (new, with tests), mounted once beside the toasts: it follows this tab's own completions of a task or a step until the server has confirmed them, wherever they were made. The store tells of such a write in one place (`supabase-store.ts`), so that no screen has to.
- `src/lib/archive-suggested-mark.ts` (new, with tests), as `deepest-notice-mark.ts`: the device's list of ids, the last 200, one that cannot be written lasts as long as the page.
- `src/lib/copy/archive.ts`: 알림-32, with 메뉴-68 on its button.

**Dependencies:** Task 342.

**Needs of the user:** nothing now; its look, chosen on the proposal, is seen in Task 346's second stage.

**Authority:** SPEC Archiving a project (The suggestion), Toasts; SCHEMA nodes (Completion); CLAUDE.md Rules 1, 4 and 7; DECISION "Visual stage bundle 8".

**Visual reference:** by eye: proposal `#/options/b8-suggest/a`, `c`.

**Observable acceptance:** the last open task of 사이트 개편 › 디자인 checked on its card says '디자인'을 모두 끝냈어요 with 아카이브로 이동, which archives it; undone, unchecked and checked again, nothing shows; the last task inside a project of Home, three levels down, names the project of Home alone.

**Verification:** gate; tests of the pure function over trees of three levels: one, two and three levels done at once, an empty project inside, a level that stays open, Home, the Inbox; of the hook: a task's check on a card, in the menu, in its window, the last step of a task, a refused and an unknown completion, two in quick succession, a completion taken back before the answer; nothing after the last open task was moved, trashed, archived or
promoted, nor after another tab's change or a refetch; once for each project, with the mark there, unreadable and full; the outermost already named; the project gone before the button is pressed; the agent's isolated-browser checks of the acceptance by pointer, key and touch, on Home, a Grid and the Calendar with a task's window; both languages.

**Commit message:** `feat(archive): a project that is all done is suggested for the Archive once`.

### Task 359: [ ] Where an archived project's address leads, and how its columns lie

**Files and actions:**
- `src/hooks/use-node.ts` and tests: a routed Node is judged once, as a Grid, a reading view (with its cover) or unavailable; `isNodeAvailable()` keeps its meaning, live only. Until Task 348 the reading view's place shows today's unavailable screen; only the rail's mark, the `+`, the launcher and what closes are new.
- **Its readers take that one answer:** `grid-runtime.tsx`, `use-launcher-page.ts`, `create-target.ts`, `launcher-results.ts` and the `+` menu; by availability `create-dialogs.tsx`, `breadcrumb-deadline.tsx`, `use-node-actions.ts`; by the address `quick-add-field.tsx`, `use-create-item.ts`, `create-toast.ts`, `item-form.ts`, `use-open-item.ts`;
  the rail's current place, `sidebar.tsx` and `sidebar-rail.tsx`, which compares the path with the Archive's own address; and what the search of "Before Phase 73 starts" finds beside them. What closes for an unavailable Grid closes for a reading view (SPEC Route `/grid/[nodeId]`).
- `src/lib/utils/reading-layout.ts` (new, pure, with tests): the columns, which card stands beside which row, where a card goes when its parent is closed, which level pills show, the widths by the area's width.

**Dependencies:** Task 341.

**Needs of the user:** nothing.

**Authority:** SPEC Route `/grid/[nodeId]`, Archive screen (The reading view), Launcher (Where a new item goes), Quick Capture, Sidebar (The current place); CLAUDE.md Rules 3 and 4; Korean-first DECISION (2026-12-08 and 2026-12-09).

**Visual reference:** none.

**Observable acceptance:** at the address of an archived project the rail marks 아카이브, the `+` offers 프로젝트 (on Home) and asks a task for its parent, and a question about a move that was open there is gone; the address of a trashed project is as before.

**Verification:** gate; tests of the judgement for a live, an archived, a trashed, an archived and trashed, a missing, a built-in and another account's Node, and for a project inside each; of every reader named above on each of the three answers; of a project archived, restored and trashed in another tab while it is on screen with a create window, a quick-add text, a move question, a menu, the path's deadline and a task window open; of `+` and the launcher with Home full; of the rail's Tab stop there; of the
layout over trees of three levels: no task, no project, 1,000 tasks in one, all closed, one closed inside a closed one, every width from 226 to 346 and below; a loop of parents; the agent's isolated-browser checks of the acceptance, with Back and Forward on the production build.

**Commit message:** `feat(archive): the address of an archived project belongs to the Archive`.

### Task 345: [ ] The Ideas page without its Archive

**Files and actions:**
- `breakdown-panel.tsx`, `triage-workspace.tsx`, `scratch-pool.tsx` where they show it, `src/app/globals.css`, `parts.css` and tests: the completion card, "Scratch complete" with its Reopen, the sentences of its withdrawal and the recovery view go. With every row placed the Breakdown shows its ordinary empty look with Add.
- `use-archive-scratch.ts`, `use-can-archive-scratch.ts` and tests go; at the start of the Inbox a recovery descriptor in `sessionStorage` is removed unread. `inbox-triage.ts` loses the copy that has no reader.
- `src/lib/utils/scratch-completion.ts` (new, pure, with tests): whether every row of an idea is placed, from its rows and candidates (at least one placed row, no other one, no candidate), taken out of `use-can-archive-scratch.ts` and the `archiveEligible` of
  `use-scratch-breakdowns.ts` before they go. It has no caller until Phase 79 (Task 395; user, 2027-01-01).
- `datastore.ts`, `supabase-store.ts`, `supabase-command-calls.ts`, `command-schemas.ts`, `state-switch.ts` and tests: `archiveScratch()`, `getScratchArchiveEligibility()` and their recovery type go from the client. `archiveBit()` and `unarchiveBit()` go with Task 346, their last reader. The database functions stay until their contract (PROMOTION_MAP §4).
- Kept: an idea archived elsewhere (by an older tab) still leaves the page as one that was removed.
- `Issues_Deferred.md`: ISSUE-18-09 keeps its Remove target alone.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** one look at the page with every row placed, and the "ok" that nothing in it is missed.

**Authority:** SPEC Completion and Archive Scratch ("Until Phase 73"), Inbox/Triage State Ownership; CLAUDE.md Rules 1 and 9; PLANNING_STANDARD §6 (Inbox/Triage Persistence); DECISION "Visual stage bundle 8" (user, 2026-12-31).

**Visual reference:** none on the board; the page before and after.

**Observable acceptance:** when the last row of an idea is placed, nothing covers the rows and a new row can be written at once; the idea's trash button is there; nowhere on the page is Archive offered.

**Verification:** gate; a search of `src/` that finds no caller and no copy of the removed parts; tests of the page with the last row placed by drag, by the direct card and by Undo of a placement, with an open Add draft, an open title editor and a staged candidate; `Esc` in each of these; a reload onto an idea whose rows are all placed; a descriptor of an older tab, valid and broken; an idea archived in an older tab while it is selected; the pending, reconciling and
refused states of the other commands unchanged; the agent's isolated-browser checks of the acceptance and of a whole pass (write, stage, place, undo, trash) at 1920×960 and 1024×768; keyboard alone; the user's look.

**Commit message:** `feat(ideas): an idea is no longer archived`.

### Task 346: [ ] The covers

**Files and actions:**
- `src/components/archive/` (new files: the page, its head, a cover, the chip with its balloon): SPEC Archive screen, "The first page", "The chip", "Opening and the menu"; the older `archive-view.tsx`, `archive-group.tsx`, `use-archive.ts` and their tests go, and with them `archiveBit()` and `unarchiveBit()` in the client. Until Task 348 열기 is a click that leads to today's unavailable screen, and the user is told so at the stage.
- `src/components/shared/project-chip.tsx` and the tooltip: the whole path on the pointer and on focus, a second line, the look without a colour; the task window's chip takes the same balloon if the Calendar's phase has not brought it.
- `src/lib/menus/item-menu.ts` and `src/components/grid/item-menu.tsx`: the archived project's rows; `src/stores/archive-store.ts` (new): layout, sort and reading view as device preferences, the search and the place in the page for this session.
- Sort and the covers' roving focus; the focus after a cover goes (Phase 69 mi-5); the tab's title.
- `src/lib/copy/archive.ts`, `ko-copy.tsv`: 아카이브-1 to 8, 20, 92, 107, 108 and the words for assistive technology; `maps/grid.json`: the 6 scenes.
- `scripts/visual-compare/plan.ts` and tests: a scene with a key that the tool does not know is refused, before the first scene that writes (Phase 72 mi-7).
- `Issues_Deferred.md`: Phase 66 mi-4 and Phase 69 mi-5 close; Phase 57 mi-2 for the Archive.

**Dependencies:** Tasks 343 and 344.

**Needs of the user:** two looks (the covers with menu and chip; the toasts), and the words for assistive technology.

**Authority:** SPEC Archive screen, Restore toasts, Archiving a project, Item menus and Grid keyboard; SCHEMA Key Queries (Archived projects); CLAUDE.md Rules 1, 7 and 8; DECISION "Visual stage bundle 8"; mockup DECISION "Archive, R18".

**Visual reference:** `grid-final-board@d32fc5f` — `#/archive/default/grid`, `hover`, `menu`, `empty`, then `restored`, `home`, at 1920×960 = 6 comparisons. By eye: proposals `#/options/b8-place/d`, `b8-copy/b`, `e`; for the toasts `b8-suggest/a`, `c`, `b8-copy/a`, `c`, `d`.
Copy: as above · Tokens: DESIGN_TOKENS "Parts (Phases 73 and 74)" · Behavior: SPEC Archive screen.

**Observable acceptance:** the Archive of a new guest shows one cover, 집 구하기, with ⌂ 홈, its day, 프로젝트 4개 · 할 일 13개 and the ✓; a project inside 팀 워크숍, archived, has the chip 팀 워크숍, which loses its colour and says 상위 프로젝트가 휴지통에 있어 홈으로 복원돼요 once 팀 워크숍 is in Trash; 복원 in the menu brings it to Home with its toast; the last cover restored leaves 보관된 프로젝트가 없어요.

**Verification:** gate; tests of the page before the items are read (nothing is said to be empty), with none, one and 60 covers; of each sort, remembered after a reload, with a value it does not know; of the chip from Home, live, in Trash, in the Archive, deleted, renamed, given another colour, two levels up; of the menu by each way in; of a cover renamed, restored, trashed and deleted in another tab, with its menu open; of restore and trash with each outcome; the comparison tool on the 6; the agent's isolated-browser
checks of each observable line, by pointer, by key alone and by touch; the arrows over rows of unequal length and after a resize; `Delete`, held keys, focus after each way a cover goes; a long title, a long path in the balloon at each edge of the window; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640; forced-colours mode; reduced motion; Korean and English; the task window's chip before and after; the user's two stage judgments.

**Commit message:** `feat(archive): archived projects as covers`.

### Task 347: [ ] The list and the search

**Files and actions:**
- `src/components/archive/`: the list by years, the switch 표지 · 목록, the search field with its clear button, the line of its result, the match on a cover and in a row, nothing found.
- `parts.css`: the found word as one part for both screens, with a specimen; the first page in a narrow window (SPEC): the tools under the title at 1024, the number of items the first to go in the list.
- `src/lib/copy/archive.ts`, `ko-copy.tsv`: 아카이브-16, 18, 19 and the names of the field; `maps/grid.json`: the 5 scenes.

**Dependencies:** Task 346.

**Needs of the user:** one look (the list, the search, the narrow first page, the chip in a row).

**Authority:** SPEC Archive screen; SCHEMA Key Queries (Archived projects); mockup DECISION "Archive by theme" and of 2026-11-18 (icons); Korean-first DECISION (the match, 2026-12-06).

**Visual reference:** `grid-final-board@d32fc5f` — `#/archive/default/list`, `search`, `search-step`, `search-list`, `search-none` at 1920×960 = 5 comparisons. The chip in a row and the narrow window have no drawing and are shown at the stage.
Copy: as above · Tokens: as Task 346 · Behavior: SPEC Archive screen.

**Observable acceptance:** 목록 shows 2026 and 2024 with their projects and stays after a reload; 수압 shows 집 구하기 with 망원동 투룸 보기 › **수압** 확인하기 and '수압' · 10개 중 1개; 등대 shows 일치하는 결과가 없어요, and one press brings all back.

**Verification:** gate; tests of the list over years, with one and with many in a year, by each sort (by name it has no years); of the search over each kind in both layouts, with the count, a match in the title and inside, spaces, a very long match, a cover restored or renamed while it is found; of the field with Hangul composition, `Esc` (clears, then leaves), its focus; the comparison tool on the 5; the agent's isolated-browser checks of each observable line, by pointer,
by key alone and by touch; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640, with nothing cut or overlapping; 60 covers typed through, the time of a key in the ledger; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(archive): a list by years, and a search down to the steps`.

### Task 348: [ ] The reading view

**Files and actions:**
- **The address** (judged since Task 359) shows the view; a project inside an archived one leads to its cover by replacing the address. `?bit=` of an archived task is taken away as today. The tab's title.
- `src/components/archive/reading/` (new): the bar with its level pills, the toggle, 그리드 · 트리 (트리 is dimmed until Task 349), 복원; the cover with its facts and 차례; the cards, their folding and the lines that join them; the widths by a container query (346 → 280 → 226, then sideways); the cues.
- `parts.css`, `globals.css`; `src/lib/copy/archive.ts`, `ko-copy.tsv`: 아카이브-10 to 15, 22, 23, 93, 94, 97 to 103; `src/lib/copy/feedback.ts`: the unavailable screen without "or archived"; `maps/grid.json`: the 6 scenes.

**Dependencies:** Tasks 347 and 359.

**Needs of the user:** two looks (resting, folded and scrolled; long, narrow and sideways, with the chip on its cover), and the words for assistive technology.

**Authority:** SPEC Archive screen (The reading view), Route `/grid/[nodeId]`, Launcher (Where a new item goes), Quick Capture; SCHEMA Key Queries; CLAUDE.md Rules 3, 7 and 8; Korean-first DECISION (2026-12-08 and 2026-12-09); DECISION "Visual stage bundle 8".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/archive/default/read`, `read-folded`, `read-all-folded`, `read-scrolled` at 1920×960; stage 2: `read-long`, `read-side` at 1920×960, `read` at `/w1280` and `/w1024`, `read-side` at `/w1280` = 9 comparisons.
Copy: as above · Tokens: as Task 346 · Behavior: SPEC Archive screen.

**Observable acceptance:** a press on 집 구하기 shows its three columns and, at the left, its facts and 차례; the head of 매물 보기 closes it and 현장 둘러보기 moves up beside it; ← leads back to the covers with the search as it was; the address of 매물 보기, typed, leads to the same view at that card; 복원 leads to the Archive with its toast; 아카이브 is marked in the rail all the while; the address of a trashed project still says that it cannot be opened.

**Verification:** gate; tests of the view drawn from the layout of Task 359, with cards closed and opened; of the page while another tab restores, trashes, deletes, renames or archives anew; of `+`, the launcher and quick add on it; the
comparison tool on the 9; the agent's isolated-browser checks of each observable line, by pointer, by key alone (`Tab`, `Enter` on a head, `Esc`, ← with a layer open) and by touch; Back and Forward between covers, reading view, a Grid and the unavailable screen on the production build (Phase 48 mi-3); opened from a search, a toast's 열기, a bookmark; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640, and the board's sideways cases;
the largest project of a full account opened, its time in the ledger, over one second reported to the user; a long title in every place; forced-colours mode; reduced motion; Korean and English; the user's two stage judgments.

**Commit message:** `feat(archive): an archived project can be read`.

### Task 349: [ ] The tree

**Files and actions:**
- `src/components/shared/project-tree/` (new): a tree that draws from one Node id and its contents and knows nothing of the Archive, so that a live project can use it later (mockup DECISION, 2026-12-12); its layout as a pure function with tests; the switch 그리드 · 트리, remembered.
- `parts.css`; `maps/grid.json`: `tree`; `Issues_Deferred.md` and PROMOTION_MAP §6: what this phase closes.

**Dependencies:** Task 348.

**Needs of the user:** one look.

**Authority:** SPEC Archive screen (트리); mockup DECISION "Archive by theme" and "To discuss before `/craft-docs`" (settled 2026-12-12); CLAUDE.md Rules 1 and 8.

**Visual reference:** `grid-final-board@d32fc5f` — `#/archive/default/tree` at 1920×960 = 1 comparison.
Copy: 아카이브-94, the levels as in the reading view · Tokens: as Task 346 · Behavior: SPEC Archive screen.

**Observable acceptance:** 트리 shows 집 구하기 with every project, task and step in it, joined by lines, and is what the next project opens with, after a reload too; 그리드 brings the columns back.

**Verification:** gate; tests of the layout: three levels, steps, no steps, no task, one item, 1,000 tasks; of the remembered choice, unknown and missing; that the part imports nothing of `components/archive/`; the comparison tool on the one; the agent's isolated-browser checks of the acceptance, by pointer, key and touch; scrolled both ways by wheel, key and touch, with the cues; from a search, at the match; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640; a long title;
the largest project, its time; what a screen reader is told of the levels; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(archive): the same as a tree`.

## Phase 74 — The Trash screen

App lane, branch `phase-74/trash`, after Phase 73. The list and the selected item with everything in it, the search, restoring from every depth, deleting and emptying with the right words, the keys, and the chip; and before the screen the question windows of the whole app in one frame (Tasks 379 and 380; user, 2027-01-01). 53 scenes (PROMOTION_MAP §5: `trash/*` but `due-a`, and `toast/restored`),
52 of them compared. No migration.

**Task order:** 379, 350 and 351 first, in any order; 380 after 379 and 350; then 352 → 353 → 354 → 355 → 356 → 357 → 358, each waiting for the one before. Eleven tasks; 350 and 351 have no screen of their own. Ten user visual judgments planned (379 and 380: 1 each, 352: 2, the others from 353 on: 1 each), 54 comparisons (352: 14, 353: 10, 354: 6, 355: 11, 356: 9, 357: 4).

**Before it starts:** `/run-phase 74` reads the tasks again beside what Phase 73 left (`use-restore.ts`, `item-place.ts`, `find-text.ts`, the toast, the chip), and, if the Calendar's phase has closed, its row card, whose frame the rows of the list then take (Task 352).

### Shared rules for every Phase 74 task

- **Gates, database, look, copy, test data:** as Phase 73's shared rules.
- **The one rule of what a restore brings along** is `trash-contents.ts` (Task 350), with the 5-second window of `trash-move.ts`; the tree, the numbers, 먼저 삭제함 and the words of a toast read it.
- **Reused, not built again:** `use-restore.ts`, `item-place.ts`, `find-text.ts` and the found word, the chip, the toast (Phase 73); the questions (`trash-confirm.tsx`, as Tasks 379 and 380 leave it), the item menu's rows, `usePendingAction()`, the overflow cue, `format-date.ts` (days left, deleted on, deleted for good on).
- **Kept differences**, known before the first comparison: 위치 of a task as text until Task 358 and as a chip after it, where the board has text; the toasts in one sentence; no 도움말 on the rail; dates that follow the seed; the ground of an entry in view as Phase 70 settled it; the questions of `del-*`, `empty-dlg` and `search-empty` in the new frame and its words; `restored-moved` is not compared.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test project with a sub-project and a task trashed; the task restored out of the tree, undone, restored again; the project deleted for good; a search; the menu; no console error. 휴지통 비우기 is not pressed on the user's account.

### Task 379: [ ] The questions in one frame: text alone

**Files and actions:**
- `src/components/ui/alert-dialog.tsx`, `src/app/parts.css`, `globals.css` and tests: the frame (DESIGN_TOKENS "Parts (Phase 74, the questions)") as the one look of the alert part: `--confirm-width` 440px, `--grid-confirm-width` and `data-width="grid"` gone, title, text and buttons measured on the proposal.
- **Left as they are until the account phase:** the step of the account window that asks about its deletion (`account-modal.tsx`) and the one of the backup window that asks about a restore (`backup-dialog.tsx`) stand in the alert part and read `--confirm-width`: they get a width of their own of today's 480px and keep today's buttons. The deletion-grace dialog and the restoring screen do not use the part. List every user of the part first.
- `discard-question.tsx` (the idea window, the create and edit windows, quick add), `move-question.tsx`, `deepest-notice.tsx`, `trash-confirm.tsx` for one task and one idea: the frame; a task without steps with 휴지통-128. Red only for what cannot be brought back.
- The Ideas page's two questions take the frame with the part; their words and the black button are Task 394's and 392's.
- `src/lib/copy/trash.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 휴지통-128; the parts catalog: one specimen for each use.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** one look at the windows, from the catalog and in place.

**Authority:** SPEC Question windows; DESIGN_TOKENS "Parts (Phase 74, the questions)"; DECISION "Visual stage bundle 9" (user, 2027-01-01).

**Visual reference:** by eye: `grid-final-board@a63d4b3`, branch `proposals/bundle-9`, `#/options/b9-set`, A.
Copy: as above · Behavior: as each question has it today.

**Observable acceptance:** a task that was begun and left by `Esc`, a card dropped on a project, and 영구 삭제 of a task without steps ask in windows of one width with two equal buttons; the red button stands only in the first and the last; the account window looks as before.

**Verification:** gate; tests of every question: its words, the focus, `Esc`, a held `Enter`, a second press, the words while it fades out, as before; that no user of the part is left without a width; the agent's isolated-browser checks of each question where it is asked, by pointer, by key and by touch, at 1920×960, 1024×640 and with a title of 100 characters; the two asking steps of the account and backup windows, those windows themselves and the deletion-grace dialog measured before and after; the comparison scenes of earlier phases that show a question once more, with the new frame as a kept difference; forced-colours mode; reduced motion; Korean and English; the user's look.

**Commit message:** `feat(questions): one frame for what asks before it acts`.

### Task 350: [ ] What the Trash holds, at every depth

**Files and actions:**
- `src/lib/utils/trash-contents.ts` (new, pure, with tests), by SCHEMA Key Queries, Trashed items: the rows of the list in both orders; the tree of one with steps and an idea's rows; the numbers; the day on which an item goes for good and the days left, by the rule of Key Queries (a project waits for a task deleted later directly inside it; user, 2027-01-01); which items were deleted earlier; what a restore of an item brings with it; the search at every depth with the way to each match; the next selection after a row goes and after an inner restore.
- `src/hooks/use-trash.ts` (new, with tests): the above, live, from one read, `null` until it is read, with steps and rows; `getTrashedItems()` gives them too. `use-trash-data.ts` stays until Task 352.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 4, 5 and 6, Key Queries (Trashed items, Text search); SPEC Trash screen; CLAUDE.md Rules 2 and 4.

**Visual reference:** none; nothing on screen uses it yet.

**Observable acceptance:** none on screen. From tests with the board's items: nine rows in the order of `trash/rest`; the project of `sep-child` has five items inside, one of them deleted earlier.

**Verification:** gate; tests on trees of three levels: a project, a task and an idea in one order, equal times; a top row whose project is live, in the Archive, deleted, or whose grandparent alone is in Trash; one deleted earlier, 5,000 and 5,001 ms; from the Archive; the days of a project with a task directly inside deleted later, earlier, in the Archive or deeper, compared with `cleanup_expired_trash()` by the rule that the database suite writes apart from the SQL; steps not counted; what comes along compared on made-up trees with `restore_node()` and `restore_bit()` by the rule that the database suite writes apart; 30, 3, 1 and 0 days left, over midnight and a
change of the clock; the search over kinds and depths, spaces, several matches, a match in a row and inside it; the next selection at the top, in the middle, at the end, alone, during a search; a loop of parents; 1,000 rows, their time in the ledger.

**Commit message:** `feat(trash): what the Trash holds, at every depth`.

### Task 351: [ ] Deleting for good and emptying say what happened

**Files and actions:**
- `src/hooks/use-delete-forever.ts` (new, with tests): the one owner of a permanent delete and of 휴지통 비우기: pending, the toasts, every outcome by the store's verdict (SPEC Trash screen; Phase 68 MI-5). `use-trash-actions.ts` goes.
- `src/lib/feedback/toast.tsx`, `use-move-to-trash.ts`, `use-restore.ts`, `use-move-to-archive.ts`, and `use-calendar-actions.ts` if Phase 75 is there, and tests: a toast with an action knows the items it is about, and closes when they are deleted for good, here or in another tab (Phase 69 mi-1 (b)).
- `trash-group.tsx`, `trash-list.tsx` and tests: today's screen calls this owner and `use-restore.ts`, so that its words are right until Task 352 replaces it.
- `src/lib/copy/trash.ts`, `feedback.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 휴지통-14, 57, 58, 123; the older English rows go.
- `src/lib/db/supabase-store.ts` and tests: `cleanupExpiredTrash()` in a tab that still lists what another tab's cleanup deleted reads the account again, as `emptyTrash()` does (Phase 72 mi-4).

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing; the toasts are seen in Tasks 355 and 356.

**Authority:** SPEC Trash screen, Restore toasts, Write feel, Toasts, Feedback copy; CLAUDE.md Rule 6; Phase 68 MI-5, Phase 69 mi-1 (b) and mi-2.

**Visual reference:** none.

**Observable acceptance:** on today's Trash a project moved there and at once deleted for good leaves no 되돌리기 behind; a delete that fails says '{이름}'을(를) 영구 삭제하지 못했어요 without 재시도; a restored task says where it went.

**Verification:** gate; tests of each outcome of a delete and of emptying: answered, refused, `not_found`, unknown (kept, not kept, unsettled), offline, an account left; of toasts closed: the item itself, one inside it, a project whose Undo would bring it back, another tab's delete, the 30-day cleanup, and one that stays since it is about something else; two deletes in a row; both languages; the agent's isolated-browser checks of the acceptance with injected outcomes and two tabs.

**Commit message:** `feat(trash): a delete says what became of it, and its Undo goes with it`.

### Task 380: [ ] The questions with a list

**Files and actions:**
- `src/components/ui/question-list.tsx` (new, with tests), `parts.css`: the box of SPEC Question windows: a row with a project's drawing, a task's circle or an idea's bulb, its name and a number or a date; what is inside on its line; "외 {n}개".
- `deadline-question.tsx` and `pull-window.tsx`: the frame and the list; every word, rule, check and key stays (함께 조정; user, 2026-12-28).
- `trash-confirm.tsx`: 휴지통 비우기 with its three counts and 이 작업은 되돌릴 수 없어요; a project with what goes with it, from `trash-contents.ts` (Task 350), a project archived on its own inside it neither named nor counted. Today's Trash page uses it until Task 352 and the new one after it.
- `src/lib/utils/trash-contents.ts` and tests: what a permanent delete of a row takes along, in reading order, and the counts of everything in Trash by kind.
- `src/lib/copy/trash.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 메뉴-19 takes its new 확정.

**Dependencies:** Tasks 379 and 350.

**Needs of the user:** one look.

**Authority:** SPEC Question windows, Trash screen, Create and edit windows (A deadline later than the parent's), The pulling window; SCHEMA Hook 6; DESIGN_TOKENS as Task 379.

**Visual reference:** by eye: as Task 379, B.
Copy: as above · Behavior: SPEC Question windows.

**Observable acceptance:** 휴지통 비우기 says how many projects, tasks and ideas go; 영구 삭제 of 캠핑 names two things in it and 외 3개; a task dated later than its project shows both with the arrow, and 함께 조정 moves both as before.

**Verification:** gate; tests of the list: none, one, two and many inside, three levels, an item deleted earlier, a project archived on its own and what is below it, only ideas, zero of a kind, compared on made-up trees with what `hard_delete_node()` takes by the rule that the database suite writes apart; the suites of both deadline windows unchanged but for their look; an item that goes, comes back or is renamed in another tab while its question is open; the agent's isolated-browser checks of each window in every place that asks it (the create and edit windows, the task window, a step, the path, a card's move and, if it is there, the Calendar), by pointer, by key and by touch, at 1920×960 and 1024×640, with long titles and 40 rows to pull; forced-colours mode; reduced motion; Korean and English; the user's look.

**Commit message:** `feat(questions): what goes or changes stands in the window as a list`.

### Task 352: [ ] The two columns and the list

**Files and actions:**
- `src/app/trash/page.tsx`, `src/components/trash/` (new files: the page, the head, the list, a row, the selected item without its tree): SPEC Trash screen, "Two columns", "The left column", the facts and the two buttons of the right one; the item's menu by right-click, `…` and the menu keys. The older `trash-list.tsx`, `trash-group.tsx`, `use-trash-data.ts` and their tests go. The list answers `↑` and `↓` from here; the rest of the keys is Task 357's.
- `parts.css`: the panes, the row, the tag, the days left; `src/lib/copy/trash.ts`, `ko-copy.tsv`: 휴지통-1 to 3, 34 to 43, 45, 46, 50 and the words for assistive technology; the tab's title; `maps/grid.json`: the 12 scenes.
- `Issues_Deferred.md`: Phase 60 mi-29 for "Show children", which goes; Phase 57 mi-2 for Trash.

**Dependencies:** Tasks 350, 351 and 380.

**Needs of the user:** two looks (the page; its menu and the row that is busy), and the words for assistive technology.

**Authority:** SPEC Trash screen, Item menus and Grid keyboard; SCHEMA Key Queries (Trashed items); mockup DECISION "Trash, bundle 9"; DECISION "Trash" (T-2) and "Visual stage bundle 8".

**Visual reference:** `grid-final-board@d32fc5f` — stage 1: `#/trash/default/rest`, `empty`, `hover`, `focus`, `soon`, `sort-old`, `long`, `due-b` at 1920×960, `rest` at `/w1280` and `/w1024`; stage 2: `menu-dots`, `menu-right`, `menu-key`, `card-busy` at 1920×960 = 14 comparisons.
Copy: as above · Tokens: DESIGN_TOKENS "Parts (Phases 73 and 74)" · Behavior: SPEC Trash screen.

**Observable acceptance:** the Trash opens with its newest item selected at the left and its 위치, 삭제일 and 영구 삭제일 at the right; projects, tasks and ideas stand in one list; 오래된순 turns it round; an item with 2 days left says so in red and one on its last day 오늘 삭제 예정; an empty Trash is one box.

**Verification:** gate; tests of the page before the items are read (nothing is said to be empty), with none, one, nine and 200 rows, of each kind and tag, of the days, of the sort (not remembered), of the selection when the selected row goes in another tab, of the menu's rows and each way in; the comparison tool on the 14; the agent's isolated-browser checks of each observable line, by pointer, by key and by touch; 1920, 1440, 1280 and 1024 wide, 1024×640; a long title in both columns; the page over midnight; forced-colours mode; reduced
motion; Korean and English; the user's two stage judgments.

**Commit message:** `feat(trash): a list, and the selected item beside it`.

### Task 353: [ ] Everything inside the selected item

**Files and actions:**
- `src/components/trash/`: the tree at every depth, closed at first, 모두 펼치기 ↔ 모두 접기 and the opening of each project; the steps of a task and the rows of an idea; 복원 on every row; what was deleted earlier; an item from the Archive and one whose project is archived.
- `src/lib/copy/trash.ts`, `ko-copy.tsv`: 휴지통-47, 48, 54 and the names of the rows; `maps/grid.json`: the 10 scenes.

**Dependencies:** Task 352.

**Needs of the user:** one look, and the words for assistive technology.

**Authority:** SPEC Trash screen (The right column); SCHEMA Hook 5; DECISION "Trash" (T-2, T-3); mockup DECISION "Trash, bundle 9".

**Visual reference:** `grid-final-board@d32fc5f` — `#/trash/default/tree-closed`, `tree-one`, `tree-all`, `row-hover`, `row-busy`, `bit`, `scratch`, `archived`, `sep-child`, `parent-arch` at 1920×960 = 10 comparisons.
Copy: as above · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** 2024 연말정산 opens down to its receipts by one button; the pointer on 3월 영수증 스캔 shows its 복원; a task deleted three days before its project is faint and says 먼저 삭제함 · 27일 남음; a task shows its steps, an idea its rows.

**Verification:** gate; tests of the tree with three levels, one item, none, 500 items; what stays open when the data changes, another item is selected and the first again; each state of a row; a row that goes in another tab while it is open, focused or busy; the comparison tool on the 10; the agent's isolated-browser checks of each observable line, by pointer and by touch, where 복원 shows without a pointer; 1280 and 1024 wide, 1024×640; long titles at the deepest level; forced-colours mode;
reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): everything inside an item, each with its own restore`.

### Task 354: [ ] The search

**Files and actions:**
- `src/components/trash/`: the field, the number "1 / 9", ↳ on a row, the tree opened to its matches and the found word marked, nothing found; the second question's added sentence during a search, after its own (`trash-confirm.tsx`).
- `src/lib/copy/trash.ts`, `ko-copy.tsv`: 휴지통-5, 44, 55; `maps/grid.json`: the 6 scenes.

**Dependencies:** Task 353.

**Needs of the user:** one look.

**Authority:** SPEC Trash screen (Search); mockup DECISION "Trash, bundle 9" (Search); DECISION "Trash".

**Visual reference:** `grid-final-board@d32fc5f` — `#/trash/default/search-top`, `search-deep`, `search-multi`, `search-none`, `search-empty`, `empty-dlg` at 1920×960 = 6 comparisons.
Copy: as above · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** 영수증 finds 2024 연말정산 with ↳ 3월 영수증 스캔, and its tree stands open at every match; 휴지통 비우기 then says that all 9 go and not only what is seen; a cleared field brings the list back with the same item selected.

**Verification:** gate; tests of the selection while typing, of matches at three depths and in several rows, of a match restored or deleted, of the trees after the field is cleared, of the sentence for 0, 1 and several rows seen; Hangul composition; `Esc`; the comparison tool on the 6; the agent's isolated-browser checks of each observable line, by pointer, by key and by touch; 1024 wide; 200 rows typed through; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): a search at every depth`.

### Task 355: [ ] Restoring from the list and from the tree

**Files and actions:**
- `src/components/trash/`: `use-restore.ts` on the button, the menu and every row of the tree; the loader in the icon's place; the selection after it, and after its Undo the item that came back.
- `maps/grid.json`: the 11 scenes; no new copy.

**Dependencies:** Task 354.

**Needs of the user:** one look.

**Authority:** SPEC Trash screen (Restore), Restore toasts, Write feel; SCHEMA Hook 5; DECISION "Trash" (T-1, T-3) and "Visual stage bundle 8".

**Visual reference:** `grid-final-board@d32fc5f` — `#/trash/default/restoring`, `restored`, `inner-before`, `inner-after`, `restored-archive`, `restored-scratch`, `undoing`, `undone`, `fail-full`, `fail-other`, `#/toast/default/restored` at 1920×960 = 11 comparisons, one over the usual ten: one part in its states.
Copy: SPEC Restore toasts · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** 3월 영수증 스캔, restored out of the tree, says '3월 영수증 스캔'을 상위 프로젝트와 함께 홈 › … 에 복원했어요, and what was beside it stays in Trash as rows of their own; 되돌리기 makes one row of it all again with 13일 남음; an item of an archived project goes to 아카이브 › its project.

**Verification:** gate; tests of the selection after each kind of restore, during a search, of the last row, and after the Undo, with the page left and come back to; of every outcome on each of the three controls; the comparison tool on the 11; the agent's isolated-browser checks of each observable line with the days read afterwards, by pointer, by key and by touch, with injected outcomes and offline; a full Grid; two restores and their Undos in both orders; the item changed in another tab while its toast
shows; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): a restore from any depth, and back again`.

### Task 356: [ ] Deleting and emptying on the new screen

**Files and actions:**
- `src/components/trash/`: `use-delete-forever.ts` on the button, the menu and 휴지통 비우기 with their questions; the loaders; the selection after them.
- `maps/grid.json`: the 9 scenes; no new copy.

**Dependencies:** Task 355.

**Needs of the user:** one look.

**Authority:** SPEC Trash screen, Question windows, Write feel; mockup DECISION "Trash, bundle 9" (Failures, Pending); DECISION P2-5.

**Visual reference:** `grid-final-board@d32fc5f` — `#/trash/default/del-node`, `del-bit`, `del-scratch`, `deleting`, `deleted`, `del-fail`, `emptying`, `emptied`, `empty-fail` at 1920×960 = 9 comparisons.
Copy: as built · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** 영구 삭제 asks with the focus on 취소; confirmed, the button's icon turns into the loader, the row goes and the next one is selected; 휴지통 비우기 leaves the empty box and 휴지통을 비웠어요; a failure leaves everything as it was and says so.

**Verification:** gate; tests of the selection after each, of the question open while its item goes or changes in another tab, of a second press, of a restore during a delete and the other way round; every outcome on the button, the menu and 휴지통 비우기; the comparison tool on the 9; the agent's isolated-browser checks of each observable line, by pointer, by key and by touch, with injected outcomes and offline; a project with a project archived on its own inside, which stays in the Archive; a second tab;
forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): deleting for good and emptying, with the next item selected`.

### Task 357: [ ] The keys

**Files and actions:**
- `src/components/trash/`: the order of `Tab`, the list and the tree as one stop each with their keys, `Tab` to a row's 복원, the focus after a restore, a delete, emptying and their questions (SPEC Trash screen, Keyboard; Phase 60 mi-32); held keys.
- `src/lib/copy/trash.ts`, `ko-copy.tsv`: what is still empty of the words for assistive technology; `maps/grid.json`: the 4 scenes; `Issues_Deferred.md`: Phase 60 mi-32 closes.

**Dependencies:** Task 356.

**Needs of the user:** one look, and the words for assistive technology.

**Authority:** SPEC Trash screen (Keyboard); mockup DECISION "Trash, bundle 9" (Keyboard); Phase 60 mi-29 and mi-32.

**Visual reference:** `grid-final-board@d32fc5f` — `#/trash/default/key-list`, `key-detail`, `key-tree`, `key-rowbtn` at 1920×960 = 4 comparisons.
Copy: as above · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** without a pointer: an item is found, its tree opened, one thing in it restored and undone, another deleted for good, and the focus is never on the page.

**Verification:** gate; tests of every key in the list and the tree at their ends, in a closed and an open project, during a search, with one row and with none; of the focus after each way a row goes, here and in another tab, with a question or a menu open; held `Enter`, `Delete`, arrows; `Esc` in each layer; the comparison tool on the 4; the agent's isolated-browser check of the acceptance and of the whole screen by key alone, with what a screen reader is told; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): the whole screen by keyboard`.

### Task 358: [ ] A task's place as its chip

**Files and actions:**
- `src/components/trash/`: 위치 of a task as the chip with its balloon (SPEC Archive screen, The chip), without a colour when its project is in Trash or in the Archive; projects and ideas keep the text.
- `Issues_Deferred.md` and PROMOTION_MAP §6: what this phase closes.

**Dependencies:** Task 357. The chip is there since Phase 73, so the Calendar's phase is not waited for (user, 2026-12-28: the chip stands in one task of its own).

**Needs of the user:** one look.

**Authority:** SPEC Trash screen (The right column), Archive screen (The chip); DECISION "Visual stage bundle 6" (where the chips are built) and "Visual stage bundle 8".

**Visual reference:** by eye: `grid-final-board@27d8668`, branch `proposals/bundle-7`, `#/options/b7-chip/trash/tip`.
Copy: 아카이브-107 and 108 do not show here · Tokens: as Task 352 · Behavior: SPEC Trash screen.

**Observable acceptance:** 리스본 항공권 예약 shows the chip Lisbon, and the pointer or the focus on it 홈 › Travel › Lisbon; a task whose project is in Trash too has the chip without a colour.

**Verification:** gate; tests of the chip for a project that is live, in Trash, in the Archive (아카이브 › … in the balloon) and renamed; the agent's isolated-browser checks by pointer, by key and by touch, at each edge of a window of 1024×640; the scenes of Tasks 352 and 353 with a task selected once more, by eye; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(trash): a task's place as the chip of its project`.

## Visual Stage Bundle 7 — Phases 75–76

Authority: the real-use
[DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Visual stage bundle 7" (user, 2026-12-27 to
2027-01-01); the mockup [DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) "Calendar Pool", "Calendar card menu and creating
from Calendar", "Calendar Pool v3 and Calendar Ink" and "Calendar weekly view"; the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) "Calendar design two" and "Chosen on the drawings" with `copy/ko-copy.tsv`; the visual stage
[PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md) §1, §3.7, §5 and §6; CLAUDE.md Architecture Rules 1 to 9 and §Workflow; SPEC
[Visual Stage Amendment — Bundle 7](SPEC.md#visual-stage-amendment--bundle-7-2027-01-01),
[Calendar](SPEC.md#calendar-from-phases-75-and-76), [Bit Detail Popup](SPEC.md#bit-detail-popup-modal--not-a-route) (A step's place),
[The pulling window](SPEC.md#the-pulling-window-from-phase-68), [Item menus and Grid keyboard](SPEC.md#item-menus-and-grid-keyboard-from-phase-60),
[Write feel](SPEC.md#write-feel), [Toasts](SPEC.md#toasts); SCHEMA [Hook 2](SCHEMA.md#2-deadline-hierarchy-constraint),
[A step's place with its date](SCHEMA.md#a-steps-place-with-its-date-phase-71), [Key Queries](SCHEMA.md#key-queries); DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) ("Parts (Phase 76)"); PLANNING_STANDARD §5.2 (Phase 75 and 76 rows), §5.4 and §6.

Flow review: [Phases 75–76 flow review](reviews/phase-75-76-flow-review.md).

Planned while Phases 70 and 72 are open and before bundle 8 is built, the fourth exception to "one bundle at a time" (user, 2026-12-31).
Workflow trials of this `/craft-docs`: none; no open finding has a test condition that this run meets.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 75 | app | Phase 70, closed and merged, and nothing else: it writes in the Calendar's page and in `use-dnd.ts` after Tasks 324, 326, 328 and 332, and a step's place uses the store's pending `rule` of Task 323. Phase 71, whose option it calls, closed on 2026-12-29. No code or migration of 72 or 73 is needed. Before its first task it is matched with 70 ("Before Phase 75 starts") |
| 76 | app | Phase 75, closed and merged. Not Phase 73: whichever comes first builds the balloon of a chip |

- **Phase 73 and these two:** two screen phases are never open together (user, 2026-12-27). Which comes first, and whether any two run side by side, the user decides with [the tables below](#what-phase-73-and-these-phases-share); nothing here presumes an answer.
- **Beside Phase 72 (db):** 75 may run beside it. Shared files are `docs/`, `src/lib/db/supabase-store.ts`, `datastore.ts` and `state-switch.ts` with their tests, at other methods: 72 the restores, the deletes and their verdicts, 75 `updateChunk()` alone. What 72 changes in the
  database shows on no screen of these phases. The phase that merges second takes `main`, runs `pnpm install` and its full gate again.
- **Two local databases, a hold file for each** (user, 2027-01-01; CLAUDE.md, Local Supabase): 75 and 76 use the second, 75 from the point that CLAUDE.md names. Every use of a database takes its file, by the rules of bundle 5 ("Lanes and phase waits" there), and a phase that finds
  the second reset by another seeds again.
- **Unattended runs** (`/run-task`, `unattended.md`), once the phase is open. Tasks of an app phase and of 72 never run at the same time without the user.
  - **Phase 75: all seven.** None has a new look or a question; their words are settled. Each work plan gets the user's go-ahead before the night, so two nights: 360, 361, 362 and 377 in one, 363, 364 and 365 in the next, once the first four are accepted. Where one leans on the task before it in the same night (377 on 362; 364 and 365 on 363), its session compares its plan with that code before it begins, and stops if a requirement would change. Each still waits for the user's acceptance.
  - **Phase 76: 378 alone** needs no look; it can run in the night after the user has accepted 376. Each of the others sets one: one of them at most, as a night's last task, and only when the user has seen the one before it.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@65e8013`, branch `proposals/bundle-7`, called "proposal" in the tasks below. They are compared by eye. Where a scene of the board shows something else, the proposal or the later decision wins.

### What Phase 73 and these phases share

Read on 2027-01-01 from the plans of both and the code of `phase-70/sidebar`. "Behaviour" is what one side changes that the other leans on, also where no file is shared. **Text** means that the lines differ and the second to merge resolves them.

**Phase 75 and Phase 73**

| File or behaviour | Phase 73 | Phase 75 | Does one change what the other leans on |
|---|---|---|---|
| `src/lib/feedback/toast.tsx`, `toast-part.tsx` | 342: a second button and bold words | Not edited; 365 raises a toast with one button (되돌리기) and the line timer | **Leans on it.** 342 has to keep a toast with one button as it is, which its own verification holds. Right in either order |
| `src/lib/copy/feedback.ts`, `ko-copy.tsv`, `copy-table.test.ts` | 342, 343, 348: archive and restore rows | 377 (알림-23 goes), 363 (알림-42), 365 (알림-36 to 41) | No. Text; the test reads the whole table |
| `src/lib/db/supabase-store.ts`, `datastore.ts` | 341 (`getArchivedItems()`), 342 (verdict of a trash, reason of an archive), 344 (tells of a completion), 345, 346 (methods removed) | 362: `updateChunk()` with a place | No: no completion, trash or archive passes through it. Text |
| `src/lib/utils/completion.ts` | 341: learns to count a given set | 361, 364 call `getNodeCounts()` and `getNodeCompletions()` for 마감지남 and the pulling window | **Leans on it.** The counting of live items has to stay as it is, which 341 keeps by its default |
| `src/lib/dev/state-switch.ts` | 345 | 364: refusals of a date, which 365 uses | No. Text |
| `src/hooks/use-dnd.ts`, `src/app/calendar/*`, `src/components/calendar/*`, `src/lib/step-queue.ts`, `use-step-dates.ts` | Not edited | 360 to 365, 377 | No |
| An archived project in the Calendar | 342: an archive can be undone; 359: its address is a reading view | 361: what is archived is not in the list; it follows the live data | No: 75 reads `archivedAt` as today |
| The suggestion to archive | 344 hears of every completion from the store | 75 writes no status | No |
| The task window | 346 puts the balloon on its chip (`parent-line.tsx`) if it comes first | 377: its steps (`chunk-pool.tsx`) | No; other parts of one window |
| The second local database | The guest with the board's items (Task 339) | A plain guest | Only its hold file |

Nothing that one of them changes has to be there for the other. What they have in common is text: three files of words, two store files and the state switch.

**Phase 76 and Phase 73**

| File or behaviour | Phase 73 | Phase 76 | Does one change what the other leans on |
|---|---|---|---|
| **The balloon of a chip:** `project-chip.tsx`, `tooltip.tsx`, `parent-line.tsx` | 346: the whole path, a second line, a look without a colour; the task window's chip | 366: the whole path; the task window, the launcher | **Yes: one part.** The first builds it, the second uses it. Built side by side it would be made twice |
| `src/lib/utils/item-place.ts` | 341 creates it: names and Nodes from the top | 366 needs the same path | **Yes.** If 76 comes first, 366 creates it with what it needs, and 341 adds where an item stood and whether the one above is gone |
| `src/lib/utils/find-text.ts`, the found word in `parts.css` | 341, 347 | 371: the found letters in the left list | **Yes: one part,** as above. `markMatches()` of `launcher-results.ts` does this for the launcher already: the first of the two takes it out into `find-text.ts`, and the launcher reads it from there |
| **The place of the toasts:** `use-toast-anchor.ts` | 342 to 344 show theirs at the app's one place, on every page | 376 moves the stack beside the left list on the Calendar | **Leans on it.** A toast of 73 raised on the Calendar (the suggestion, an Undo) stands where 376 puts it. Right in either order; the second looks at it there |
| `src/lib/dialog-layer.ts`, `use-escape-layers.ts` | 348: what closes before the reading view | 376: the drawer as a layer | Text; the order of `Esc` is checked by the second on both pages |
| `scripts/visual-compare/run.mjs`, `plan.ts` | Not edited (Phase 72, Task 339, adds a scene's data) | 368: a scene can set the page's clock | No. Text with 339 |
| `src/lib/menus/item-menu.ts`, `src/components/grid/item-menu.tsx`, `copy/menu.ts` | 342 (the archive's owner), 346 (the rows of an archived project) | 372: the three shorter menus | Text. 76 has no Archive row and calls no archive |
| `src/hooks/use-move-to-trash.ts` | 342: no toast for another cell; an archived project can go to Trash | 372 calls it for a card of the Calendar | **Leans on it.** An Undo from the Calendar says what 342 settles; right in either order |
| **The suggestion to archive** | 344: one listener for every completion, mounted beside the toasts | 368: the circles of a task and of a step; 372: their menu rows | **Leans on it.** They go through the store's own writes, so it comes here by itself. 73 first: 368 checks it on the Calendar. 76 first: 344 checks it on the new cards, besides today's check |
| `src/components/launcher/launcher-row.tsx`, `launcher-results.ts`, `use-launcher-page.ts` | 359: where a new item goes, on a reading view | 366: the right end of a task's and a step's row | Text; other functions |
| `src/hooks/use-open-item.ts`, `src/lib/open-item.ts` | 343, 359: an archived project, an idea | 372: a project opens in the left list, not through these; a toast's 열기 stays theirs | No |
| `create-dialogs.tsx`, `use-create-item.ts`, `item-form.ts` | 359: read whether a Grid is there | 373 opens the window with a day, by the request as it is | No. Text at most |
| `src/components/layout/sidebar-rail.tsx` | 359: the current place | Not edited | No |
| A project archived or brought back while the left list is in it | 342, 343 | 370: the list goes up to the nearest place that is there | No: it follows the live data |
| `parts.css`, `globals.css`, `src/app/dev/parts/*`, `maps/grid.json`, `ko-copy.tsv`, `copy-table.test.ts` | 342 to 349 | 366 to 376, 378 | Text, in many places |
| The sizes beside the rail | 348: the reading area | 376: the Calendar's area | No: both read `--sidebar-width` |
| The user | Seven judgments | Thirteen judgments | One pair of eyes: side by side, each waits for the other |

**Phase 74 (the Trash) and both:** it waits for 73, so it can stand beside 75 or 76 only if the user lets two app phases run.

| File or behaviour | Phase 74 | Phases 75 and 76 | Does one change what the other leans on |
|---|---|---|---|
| The row card's frame | 352: the rows of its list take it when it is there | 368 builds it | **Yes,** in one direction: side by side, 352 draws a frame of its own, and a deferred row names it for the phase that closes second |
| The found word, the chip with its balloon | 354, 358 use them | 366, 371 use or build them | No: 73 or 76 has built them before |
| `use-move-to-trash.ts`, `copy/feedback.ts`, `parts.css`, `maps/grid.json`, `ko-copy.tsv` | 351 to 357 | 365, 366 to 376 | Text |
| `toast.tsx`, a toast that knows its items | 351: one with a button closes when its item is deleted for good | 365: the toast of a cleared date | **Leans on it.** 75 first: 351 covers `use-calendar-actions.ts` too. 74 first: 365 names its item. Side by side, the second to merge does it |
| The question windows (`alert-dialog.tsx`, `deadline-question.tsx`, `pull-window.tsx`) | 379, 380: one frame, the same words and rules | 364 asks with them on the Calendar | No: used, not edited. The later one looks at the Calendar's questions in the frame |
| Everything else of 75 | — | — | No |

### Before Phase 75 starts: matched again

A step of `/run-phase 75`, before the first task; what it changes in this plan is shown to the user and committed first. The plan was written on 2027-01-01 with Tasks 323 to 327 and 332 of Phase 70 done and 333, 328 and 329 open.

- **Git:** Phase 70 and this plan are both on `main`, and no other app phase is open unless the user has decided it.
- **The one drag hook.** What Tasks 328 and 332 left in `use-dnd.ts`, `grid-dnd.ts`, `drop-answer.ts` and `drag-announcements.ts`; that a Favorite's drag has a context of its own, so that no day can take it; that `isDragActive()` still knows the Calendar's drag.
- **The Calendar's page:** `src/app/calendar/layout.tsx` after Tasks 324 and 326, and its six tests (`src/app/calendar/*.test.tsx`).
- **The store's `rule`** (Task 323, `snapshot-store.ts`): its name and what `send` is given; Task 362 stands on it. `PlaceOption` of Phase 71 is beside it on `main`.
- **The Calendar's mark** reads `use-global-urgency.ts` (Task 325), which Task 361 changes.
- **Numbers:** every file that the tasks name still exists; the rows of `Issues_Deferred.md` for these phases are those in PROMOTION_MAP §6, "Bundle 7", and what 70 added.
- **If Phase 73 has closed before:** the tables above, read again as facts.

## Phase 75 — The Calendar's rules

App lane, branch `phase-75/calendar-rules`, after Phase 70. On today's screens: no press changes a day it was not meant for; the left list, the days and the sidebar's mark hold what they should, in their order; a drop gives the day and asks what it has to; a step's date and its place are one save, in the task
window too; a cleared date can be put back. No new look, no scene, no migration.

In the examples 사이트 개편 is a project on Home, 홈페이지 문구 쓰기 a task in it with the steps 후기 3개 고르기 and 문구 교정하기.

**Task order:** 360 → 361 → 362 → 377 → 363 → 364 → 365. 360 first (user, 2026-12-26). By what they lean on, 361 and 362 stand alone, 377 leans on 362, 363 on 360, 364 on 377 and 363, 365 on 363 and 377. Seven tasks, no user visual judgment. (377 was a part of 362, too large for one session: flow review, 2027-01-01.)
Between 363 and 364 a task without a date, dropped on the day its project is due at a time, is refused as later ones are today; 364 makes it a question.

The create window with a day is no task here: it takes one since Phase 65 (`CreateDialogRequest.due`, tested), and what opens it with a day is a look (Task 373).

### Shared rules for every Phase 75 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both once, after merging `main`, on the second local database, under its hold file.
- **Database:** no task edits `supabase/`. A task that finds it needs SQL stops and reports to the user.
- **Today's look stays:** what a rule needs on screen is an existing part (the deadline question, the pulling window, the toast). Today's English words on the Calendar stay until Phase 76; windows and toasts speak the device's language.
- **Needs of the user:** nothing in any task; all words are settled (user, 2027-01-01). The user sees the result at acceptance.
- **Tests first for a rule that protects a date:** each such test is proven once by taking out the line it protects.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test task without a date dropped on a day (all day), on a day past its project's deadline (the question, 취소), a date cleared and brought back, a step dated in the task window; the test items sent to Trash; no console error.

### Task 360: [ ] No press on a narrow month changes a day that it was not meant for

**Files and actions:**
- `month-grid.tsx` and a new test: what a day draws stays inside it at every width. Of the up to four tiles and dots as many show as fit, and "+N" counts the others, by a pure function with tests (`src/lib/utils/month-fit.ts`) from the cell's measured width; nothing reaches into the next day, Sunday's count included.
- `src/lib/calendar-dnd.ts`, `node-pool.tsx`, `items-pool.tsx`, `day-column.tsx`, `month-grid.tsx`, `compact-bit-item.tsx` and tests: each place an item can be dragged from has a prefix of its own (`placed:`, `pool:`, `node-pool:`), its real id only in `data`; `isDraggedFromDay()` stays the one judgement. Until now one item in both pools has one id twice.

**Dependencies:** this phase's lifecycle gate and "Before Phase 75 starts".

**Authority:** SPEC Calendar (A month; Dragging, An item can be on screen several times); PLANNING_STANDARD §6; Phase 67 mi-3, mi-6, mi-8.

**Visual reference:** none; today's tiles, fewer of them where they do not fit.

**Observable acceptance:** at 1024 wide a day with six items shows what fits and the right "+N", and a tile pressed at its right edge, dragged 12px away and back and let go where it was pressed writes nothing; the same task dragged from either pool lands on the day under the pointer.

**Verification:** gate; tests of the fit for 0 to 12 items at every width from 60 to 300px; of the ids, with one item in both pools and on a day; of a card lifted and let go inside its own list, in the other one, on its day, over the edge of two days; the agent's isolated-browser checks at 1024, 1152, 1280, 1370 and 1920 wide, by mouse and touch emulation: every tile of a full day pressed at each of its four edges, dragged 12px away
(a drag starts after 8) and back to the point of the press, and let go there, by touch after the hold, with the number of writes counted (none); the same run once on the code before the fix, where it has to write; each item dragged to the day left and right of it.

**Commit message:** `fix(calendar): what a day of the month draws stays inside it, and each card is dragged as its own`.

### Task 361: [ ] What the Calendar holds, and in which order

**Files and actions:**
- `src/lib/utils/calendar-items.ts` (new, pure, with tests): the items of a day in SPEC's order; the whole weeks of a month and of a week from Sunday; the month or months a week lies in; which week or month is looked at after a change of the view.
- `src/lib/utils/calendar-list.ts` (new, pure, with tests), by SCHEMA Key Queries, Left list: Past, the projects of a place, the tasks, the finished ones, a task's open steps, the search.
- `use-calendar-data.ts` and tests: reads through both; no Scratch with its steps and no built-in Node anywhere; one read for the page in place of one for each pool; the lists are made again only when their data, the day or a deadline's moment changes (`use-now.ts`). `use-global-urgency.ts` and tests: no Scratch counts.
- `calendar-store.ts`, `month-grid.tsx`, `weekly/page.tsx`: weeks from Sunday, from one place. `node-pool.tsx`, `items-pool.tsx`: today's pools draw the new order, without the built-in Nodes and ideas; the group 마감지남, the finished apart and the folded steps have no reader until Phase 76, so until then the Items pool begins with the tasks of Past, then Tasks, each with its open steps after it, and ends with the finished. `calendar/layout.tsx`: the one read, since the pools live there and the days in the pages.

**Dependencies:** this phase's lifecycle gate (after 360 by order alone).

**Authority:** SCHEMA Key Queries (All calendar items, Left list, Deadline urgency, Global urgency, Text search); SPEC Calendar (A week, A month, The head, The left list); CLAUDE.md Rules 2, 4 and 7; Phase 64 mi-4.

**Visual reference:** none.

**Observable acceptance:** the week begins on Sunday in both views; the Items pool begins with the task due first, whatever its priority, and holds no idea; an idea with a date of today is on no day and the sidebar's mark does not count it.

**Verification:** gate; tests over trees of three levels: an idea with a date and dated steps, built-in Nodes, finished, archived and trashed items, a project past its deadline with everything done; equal deadlines, all day and timed on one day, a timed one passing while the page is open; undated tasks over several projects; a week over two months, over a new year, over a change of the clock; February of four weeks, a month of six; midnight; the change of the view both ways; the
search by the rule of `text-match.ts`, a step found under its task, one title found twice; a task of Past once in today's pool; a loop of parents; the seed's 206 tasks and 85 steps, and an account of the largest size, with the time of each function in the ledger; that a change elsewhere in the account does not make the lists again; the agent's isolated-browser check of both views and the sidebar's mark, before and after.

**Commit message:** `feat(calendar): weeks from Sunday, a list by date, and no ideas among the tasks`.

### Task 362: [ ] The store places a step as its request goes out

**Files and actions:**
- `supabase-store.ts`, `datastore.ts` and tests: `updateChunk()` is given the rule of the place and not a finished neighbour: what shows and what is sent are computed from the rows below the entry (the `rule` of Task 323), so the neighbour is chosen as the request goes out, after every earlier write of the task's steps that the view knows. The server's argument is the one of Phase 71. The finished neighbour `{ after }` stays accepted beside the rule, and `orderAfter()` and `stepOrder()` stay exported: two suites in `supabase/tests/` use the first two, which this lane does not edit, and the queue uses the third until Task 377.
- `src/lib/utils/step-place.ts` and tests: for one step its neighbour, or that no row moves, from the list with its new date and with those that still wait counted as undated.
- `use-chunk-actions.ts` passes the option on. Nothing calls it with a place until Task 377.

**Dependencies:** this phase's lifecycle gate.

**Authority:** SCHEMA Hook 3, A step's place with its date; SPEC Bit Detail Popup (A step's place), Write feel (Unknown outcome, waiting writes); PLANNING_STANDARD §6 (Snapshot discipline); Phase 71 mi-1 (the neighbour; two places; a late answer; an unknown outcome).

**Visual reference:** none; nothing calls it yet.

**Observable acceptance:** none on screen. From a test on the real store: of 25일, 27일 and 31일 the third, given 26일, shows second at once, and the request names the first.

**Verification:** gate; tests proven once: a step whose delete is on its way is never the neighbour, also when the delete is refused or unknown; two places on their way with the first refused, answered late and unknown, and the order that the test's server then holds; a neighbour deleted in another tab; the unknown outcome kept, not kept and unsettled; a call given up unsent after twice the time limit; an answer after another tab turned the task into a project; a date that extends its
task; a list with gaps and with equal numbers; every call without a place as before.

**Commit message:** `feat(steps): a step's neighbour is chosen as its date is sent`.

### Task 377: [ ] A step's date and its place in one save

**Files and actions:**
- `src/lib/step-queue.ts` and tests: a date waits with its place; the holds stay as they are; `track()` covers a call with a place, so that a new step gets its number (`placeAfter()`) only once that call has settled; a move by hand lets the date go without a place. **The queue sends without a window:** its reader and its write come from whoever gives it a date, and a window adds only what it shows and holds (today nothing is sent for a task whose window was never open). **One choice waits for each
  step:** a newer date, or a clear, takes its place. Whoever gives a date says whether it takes a place. `forget()`, and the order sent after a date, go.
- `use-step-dates.ts`, `chunk-pool.tsx`, `waiting-due.ts` and tests: the chosen date shows while it waits; closing the window in any way sends it; one that moves its task's deadline carries the place too.
- `create-refusal.ts`, `copy/feedback.ts`, `copy-table.test.ts`: `reportStepOrderFailure()` and 알림-23 go with their only caller.
- `PLANNING_STANDARD.md` §6: the second exception to "one action, one call" ends; `Issues_Deferred.md`: Phase 71 mi-1.

**Dependencies:** Task 362.

**Authority:** SPEC Bit Detail Popup (A step's place, From Phase 75), Write feel; SCHEMA Hook 3; PLANNING_STANDARD §6 (one action, one call); every note of Phase 71 mi-1 (`Issues_Phase_71.md`).

**Visual reference:** none; the row slides and is marked as today.

**Observable acceptance:** with the steps 25일, 27일 and 31일 the third, given 26일, stands second at once, and one request goes; with the small window of its time open the row stays until it closes, and then the date, the time and the place are saved together; the window closed by `Esc` meanwhile saves them too.

**Verification:** gate; each note of mi-1 that Task 362 does not hold as a test on the real store and queue, proven once: three steps that waited together (days 1, 3, 5; the third 2, then the second 2: `a b c`); a step moved by hand while the date waits, and while it is on its way; a new step beside a place in a list with gaps (0, 4, 9), the place refused too; a step being deleted here while another is dated. A date given while no window of the task was ever open, with it closed and with it open; a
newer date and a clear while one waits. Each hold (the two small windows, the question, a drag, a title being typed, a press) opened before and during; a date that moves no row sent at once, and without a place, since a place also closes gaps; the window closed by `×`, `Esc`, a press outside, Back and a task trashed elsewhere; offline; the account left; one request for each date that is sent, counted; the agent's isolated-browser checks of the acceptance by pointer, key and touch, at 1920×960 and 1024×640, the order read from local Supabase afterwards, also with two places on their way and the first refused by an injected answer; the task
window's dates, deletes, new steps and reorder before and after.

**Commit message:** `feat(steps): a step's date and its place are saved together`.

### Task 363: [ ] A drop on the Calendar, judged apart

**Files and actions:**
- `src/lib/utils/calendar-drop.ts` (new, pure, with tests): what a drop comes to, from the item, the day or the left list, and the live rows, by every row of SPEC's table "What a drop does": nothing; a day with or without the item's time; the question about the parent; the pulling window; both; refused; cleared.
- `src/hooks/use-calendar-drop.ts` (new, with tests): the one owner of a drop on the Calendar, by pointer and later by key. The Calendar's part leaves `use-dnd.ts` with its `ConflictState`; what stays there is the Grid's. `calendar/layout.tsx` has a drag context of its own hook.
- **All day** for a task and a step without a time; what had a time keeps it, also over a change of the clock. A step that was cleared and has `time_all_day` left is all day.
- **Refused:** a step later than its task's deadline and than its project's too (`judgeStep()`, as the task window and the server judge) writes nothing and 알림-42 says why, in `copy/feedback.ts` and the copy table. Until Task 364 a drop that has to ask does what it does today.

**Dependencies:** Task 360.

**Authority:** SPEC Calendar (What a drop does, Dragging), Toasts (Use 2); SCHEMA Hook 2; CLAUDE.md Rules 2 and 6; Phase 67 mi-1.

**Visual reference:** none.

**Observable acceptance:** 접근성 점검 without a date, dropped on Friday, stands there without a time; a task at 15:00 keeps 15:00 on its new day; a step dropped past its task's deadline and 사이트 개편's too goes back and the toast says why.

**Verification:** gate; tests of the pure function for each kind × with a time, all day, without a date × earlier, the same day, later × fits, later than the parent, than the one above it, with later items inside and without × from a day and from a list; a parent without a deadline; a step past its project's deadline whose task has none, or one that is later itself; a task without a date on the very day its project is due at a time (all day ends later, so it has to ask); a day of 23 and of 25 hours; of the hook: one request or none for each, an item that another tab trashed, finished, moved or dated during the drag, an account left; the Calendar cases of
`use-dnd.writes.test.ts` and `calendar-drop-target.test.tsx` kept, moved to the new owner; the Grid's drags unchanged (its suites untouched); a Favorite let go on a day; the agent's isolated-browser checks with `scripts/dev-fixtures/drag.js` in both views, mouse and touch.

**Commit message:** `feat(calendar): a drop gives the day itself, and says why it cannot`.

### Task 364: [ ] What a drop asks

**Files and actions:**
- `use-calendar-drop.ts`, `calendar/layout.tsx` and tests: the deadline question (`deadline-question.tsx`) for a task and, in its words, for a step; the pulling window (`pull-window.tsx`, `listPull()`, `pullOf()`); first the one, then the other; the answer as one call (`extendParent`, `pull`, a step's place) after `readAccountAgain()` where a parent moves.
- A step's drop goes through `stepQueue()` of its task, whether its window is open, closed or was never opened (Task 377), so that it waits for what the window waits for. While it waits it shows on its new day.
- `deadline-conflict-modal.tsx` goes, and `handleConflictUpdateParent` and `handleConflictKeepChild` with it.
- The question closes with the press, keeps its words while it fades, and is not answered by a key or a second press that was meant for the drop.
- `state-switch.ts`: the refusal `deadline_exceeds_parent` can be forced for a task and a step. `Issues_Deferred.md`: Phase 57 mi-9, Phase 60 mi-24, Phase 67 mi-1 and its part of mi-20, Phase 68 Task 315 mi-2.

**Dependencies:** Tasks 377 and 363.

**Authority:** SPEC Calendar (What a drop does), Create and edit windows (A deadline later than the parent's; Editing), The pulling window; SCHEMA Hook 2, scenarios 1 to 3; DECISION "Visual stage bundle 5" and "bundle 7"; PLANNING_STANDARD §6 (one action, one call).

**Visual reference:** none new: the windows as Phases 65 and 68 built them, over the Calendar.

**Observable acceptance:** 접근성 점검, dropped after 사이트 개편's deadline, asks; 취소 leaves it on its day, 함께 조정 moves both in one save; 홈페이지 문구 쓰기, dropped before 문구 교정하기's day, opens the pulling window; 후기 3개 고르기, dropped on a later day than its brother and answered with 함께 조정 when that is past its task's deadline, stands under it when the task is opened.

**Verification:** gate; tests of each answer for a task, a project and a step, by pointer and by key; both questions one after another, each given up; the parent's deadline moved in another tab before the answer, during the read and before the server's answer; the item moved, finished, trashed or dated meanwhile; the read that fails; refused, unknown (kept, not kept, unsettled), offline; one request for one answer; a second drop while the first is on its way; a step's drop with its task's window never opened, closed and open; two steps of one task dropped one after the other on a slow answer, each on its new day meanwhile; a drop with its
task's window open and a small window in it, and with a delete of its neighbour on its way; the last words while the question fades; the launcher, Back and a toast's 열기 with a question open; the agent's isolated-browser checks of the acceptance in both views, by mouse, touch and key, at 1920×960 and 1024×640, in Korean and English, with injected refusals; what the server holds afterwards; the three other places of both windows before and after.

**Commit message:** `feat(calendar): a drop asks about the parent's deadline and about what is later inside`.

### Task 365: [ ] A cleared date can be put back

**Files and actions:**
- `use-calendar-actions.ts` and tests, the one owner of clearing, for the `×` and the bin of today's cards and a drop on the left list, later for the menu: the write, the toast once the server has confirmed it, 되돌리기, and every outcome. Plain functions behind the hook, as `use-move-to-trash.ts`, so that Undo works from any page.
- 되돌리기 writes the day and whether it was all day, without a pull, an extension or a place, only while the item still has no date: it reads the account again first (`readAccountAgain()`), since another device may have given one. A step's clear and its Undo go through `stepQueue()` too, so that no older date comes after them; 되돌리기 sends nothing while a date of the step waits, takes no place, and is judged again as it goes out. Refused with `deadline_exceeds_parent` it has its reason, without 재시도; another failure has 재시도.
- `use-calendar-drop.ts` calls it. `copy/feedback.ts`, `ko-copy.tsv`, `copy-table.test.ts`: 알림-36 to 알림-41 with their 영문 확정.

**Dependencies:** Tasks 363 and 377.

**Authority:** SPEC Calendar (Clearing a date), Toasts (Use 5, Timing, Bursts), Write feel; DECISION "Visual stage bundle 7" (user, 2026-12-31 and 2027-01-01); PLANNING_STANDARD §6 (Feedback rules, a late answer).

**Visual reference:** none; the toast with Undo of Phase 60.

**Observable acceptance:** 접근성 점검 dragged onto the left list loses its day and '접근성 점검'의 마감을 지웠어요 shows with 되돌리기, which brings back Friday 15:00; for a task due later than its project it says 프로젝트 마감보다 늦어 … and the task stays without a date.

**Verification:** gate; tests for a project, a task and a step, timed and all day, by each way: answered, refused, unknown (kept, not kept, unsettled), offline, an account left; the Undo with each of these, refused by the project and by the task, twice, from another page, after the item was dated here and in another tab that this one has not read, moved, finished, trashed, archived or renamed meanwhile; a step's clear while an earlier date of it waits, and its 되돌리기 while a newer one waits in the open task window; after its parent's deadline moved; that what is later inside is not asked about; a step's order unchanged by both; two items cleared in a row;
both languages with the particles; the agent's isolated-browser checks of the acceptance by mouse, touch and key, with injected outcomes; the toasts of a trash, a create and a Favorite before and after.

**Commit message:** `feat(calendar): clearing a date is told and can be undone`.

## Phase 76 — The Calendar's screens

App lane, branch `phase-76/calendar`, after Phase 75. The week, the month, the left list, dragging, the keys and the narrow window as the board and the proposals draw them, in the device's language, and the balloon of a chip in the launcher and the task window. 30 scenes (PROMOTION_MAP §5: `calendar/*`), 25 of them
compared. No migration.

**Task order:** 366 → 367 → 368 → 369 → 370 → 371 → 372 → 373 → 374 → 375 → 376 → 378, each waiting for the one before (366 and 367 do not lean on each other). Twelve tasks (378 was a part of 376, too large for one session: flow review, 2027-01-01), thirteen user visual judgments planned (368 and 370: 2, the others: 1 each), 29 comparisons (367: 1, 368: 3, 369: 2, 370: 7, 371: 3, 372: 3, 373: 4, 374: 2, 376: 4; 378 repeats them all). Until the
last task new parts stand beside today's.

**Before it starts:** `/run-phase 76` reads the tasks again beside what Phase 75 left (`calendar-items.ts`, `calendar-list.ts`, `use-calendar-drop.ts`, `use-calendar-actions.ts`), and, **if Phase 73 has closed before**, the chip's balloon, `item-place.ts`, `find-text.ts` and the found word, which Tasks 366 and 371 then use, and its suggestion, which Task 368 checks here.

### Shared rules for every Phase 76 task

- **Gates, database:** as Phase 75.
- **Look, copy:** as Phase 67's shared rules ([archive](execution-plan/archive/phase-67.md)). A row that a task moves gets its 영문 확정 in the same commit. The words for assistive technology that the table has empty are proposed by the task and settled at its stage.
- **No rule is judged again on a screen:** what is there and in which order comes from Task 361's functions, what a drop does from `use-calendar-drop.ts`, a cleared date from `use-calendar-actions.ts`, the level of a deadline from `urgency.ts`.
- **Reused, not built again:** the chip, the tooltip and menu parts, `use-menu-key.ts`, the roving focus (`grid-roving.ts` as the pattern), the sensors (`dnd-sensors.ts`), the strip of keys, the cue, the segmented choice, `format-date.ts`, `use-now.ts`, `use-move-to-trash.ts`, the completion writes of a card.
- **Container queries** on the Calendar's own area from the first task on (PLANNING_STANDARD §5.4, Widths); every task is looked at from 1024 to 1920, and Task 376 sets the steps.
- **The comparison map:** the board's day is 26 November; a step of the map names a day by its distance from today (Phase 67, Task 309), and the clock of the present time is set by the tool (from Task 368). The items that the board puts elsewhere than the seed are data differences.
- **Hidden themes:** the old `--calendar-*` values and the tests that pin today's look go with the part they belong to (PROMOTION_MAP §1).
- **Kept differences**, known before the first comparison: the older rail; no chip, no 마감지남 and no arrow on the board's list; the older step; D-DAY on what has passed today by its time, where the app says 마감지남; the names and dates of the seed.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test task dragged from the list to a day, moved, opened, finished, cleared and undone, in the week and the month; a step unfolded and dragged; the search; the launcher's chips; the test items sent to Trash; no console error.

### Task 366: [ ] The balloon of a chip

**Files and actions:**
- `src/components/shared/project-chip.tsx`, the tooltip part, `src/lib/utils/item-place.ts` (the path as names and Nodes) and tests: SPEC "The balloon of a chip", its sides and its place at an edge; one on the page at a time; none by touch. If Phase 73 came first all three are there.
- `parent-line.tsx`: the whole path in place of the cut name. `launcher-row.tsx`, `launcher-results.ts`, `use-search.ts`: the chip at the right end of a task's and a step's row, in 최근 too; the balloon follows the selected row.
- `parts.css`, specimens, the notes of the launcher's scenes in `maps/grid.json`.

**Dependencies:** this phase's lifecycle gate. **Needs of the user:** one look.

**Authority:** SPEC Calendar (The balloon of a chip), Launcher (Rows), Bit Detail Popup (Head); DECISION "Visual stage bundle 7"; CLAUDE.md Rule 8.

**Visual reference:** by eye: proposals `#/options/b7-chip/launcher/tip`, `launcher-key/tip`. Copy: none · Tokens: DESIGN_TOKENS "Parts (Phase 76)" · Behavior: SPEC.

**Observable acceptance:** 장소 typed in the launcher shows two tasks' chips 장소, and `↓` shows 홈 › 팀 워크숍 › 장소 and then 홈 › 캠핑 › 장소; a step's balloon ends in its task; in the task window the chip 사이트 개편 says 홈 › 사이트 개편.

**Verification:** gate; tests of the path for Home, three levels, a step, a loop, a renamed and a moved project; of pointer, key and touch; of two things hovered and focused at once; a path longer than the window; the launcher's rows with a long title and a long name; the comparison tool once more on the launcher's `find` and `typing` (the path replaced: a kept difference) and `task/open`; the agent's isolated-browser checks at every edge of the window; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(chip): a task's project says its whole path`.

### Task 367: [ ] The Calendar's head and its keys

**Files and actions:**
- `calendar-view-header.tsx` and its two pages: title, views, buttons, balloons with keys; `use-calendar-keys.ts` (new, with tests): `T`, `←`, `→`, `W`, `M`, and `/`, which goes to the Items pool's search until Task 370 brings the one search; `calendar-store.ts`: the one time that both views look at, by Task 361's functions; the tab's title.
- `src/lib/copy/calendar.ts` (new), `ko-copy.tsv`, `copy-table.test.ts`: 캘린더-41 to 43, 62, 63, 67 to 70, 74, 75, 날짜-29; `parts.css`; `maps/grid.json`: the scene.

**Dependencies:** this phase's lifecycle gate. **Needs of the user:** one look.

**Authority:** SPEC Calendar (The head), Copy and Localization; Korean-first DECISION (user, 2026-12-06); ISSUE-21-03.

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/key-tip` at 1920×960 = 1 comparison; by eye: proposal `#/options/b7-week/a`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** the title says 2026년 11월, a week on 2026년 11월 – 12월; the pointer on ‹ shows 이전 주 ←; `M` shows the month that was looked at in the week, `W` the same week again, `T` today; in the search field `t` is a letter.

**Verification:** gate; tests of every key with the focus in a field, on a card, on the rail, with a menu, a window, the launcher and a toast open, during a drag, with a modifier, held, in Hangul layout (by `code`); of the title over months and years in both languages; of the time kept over both views, a reload, midnight; the comparison tool on the one; the agent's isolated-browser checks by pointer, key and touch from 1024 to 1920; forced-colours mode; Back between the views on the production build; the user's stage judgment.

**Commit message:** `feat(calendar): one head for both views, with keys`.

### Task 368: [ ] The cards and the week

**Files and actions:**
- `src/components/calendar/row-card.tsx` (new, with specimens for every state): a project, a task with its chip, a step under its task's pale circle and name with its line and small circle; the circles finish and reopen through the writes of the Grid's card; the second line for the mark.
- `day-column.tsx`, `weekly/page.tsx`: seven days from Sunday, today's width, frame and circle, a pressed day, equal widths without today, the box 종일, the times, the line of the present time, the empty day, the cue; today's marks move at midnight. `compact-bit-item.tsx` and today's two forms of a card go as soon as the month and the list no longer read them.
- `copy/calendar.ts`, `ko-copy.tsv`: 캘린더-2, 29 to 35, 40, 66 and the names of the two circles; `parts.css`, `globals.css`; `maps/grid.json`: the 3 scenes. `scripts/visual-compare/run.mjs`, `plan.ts` and tests: a scene can set the page's clock, for the line of the present time.

**Stages:** two: the cards, with the step and the chip (in the week and as specimens), then the days.

**Dependencies:** Tasks 366 and 367. **Needs of the user:** two looks and the words for assistive technology.

**Authority:** SPEC Calendar (A week, The cards); SCHEMA Key Queries (All calendar items, Deadline urgency); DECISION "Visual stage bundle 7", R15; Korean-first DECISION "Calendar design two"; Phase 57 mi-4, Phase 64 mi-3, Phase 67 mi-4.

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/week`, `placed`, `day-crowded` at 1920×960 = 3 comparisons. By eye: proposals `#/options/b7-soft/c`, `b7-mark/b`, `b7-week/a`, `c`, `b7-chip/week/tip`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** today is the wide day; 홈페이지 문구 쓰기's step 후기 3개 고르기 stands under 오전 10시 with a small circle below its task's pale one, and pressing the small one finishes the step and not the task; 현재 오후 2:15 stands before 오후 3시; a press on Friday's head makes it wide; the next week has seven equal days.

**Verification:** gate; before the items are read no 여기로 끌어 오세요 and no count; tests of a day with nothing, only all day, only timed, both, 1, 20 and 60 items; of the line before, between and after, and on a day without a time; of midnight and a deadline that passes; of each circle: pressed, held, by key, refused, unknown, offline, the last step that finishes its task, a task with open steps finished and reopened; that the pale circle is no button; of a finished item, a project with everything done; the mark's second line by width; the comparison
tool on the 3; the agent's isolated-browser checks of each observable line from 1024 to 1920 and at 1024×640; a check that finishes a project's last task (with Phase 73 on `main`: its suggestion, once); a light blue block once seen in the week, looked for (Phase 67 ledger); long titles, English ones too; forced-colours mode; reduced motion; touch; Korean and English; contrast of the finished; the user's two stage judgments.

**Commit message:** `feat(calendar): the week, with tasks and steps that cannot be taken for one another`.

### Task 369: [ ] The month and the list of a day

**Files and actions:**
- `month-grid.tsx` rebuilt on the one-line form of the row card (how many fit by the cell's height, in place of Task 360's width), the neighbours' days, "+n"; `date-cell-popover.tsx` as the list of a day, built with the week's day; what opens there opens over the Calendar.
- `copy/calendar.ts`, `ko-copy.tsv`: 캘린더-21, 37, 날짜-30; `parts.css`; `maps/grid.json`: the 2 scenes. `Issues_Deferred.md`: Phase 14 popup `focus-visible`, Phase 57 mi-4, Phase 67 mi-5.

**Dependencies:** Task 368. **Needs of the user:** one look.

**Authority:** SPEC Calendar (A month); Korean-first DECISION "Calendar design two" (Month view: A); Phase 67 mi-3.

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/month`, `month-more` at 1920×960 = 2 comparisons. By eye: proposals `#/options/b7-chip/month/tip`, `more/tip`, `b7-mark/b/month`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** 26일 shows 전체 시간표 짜기, 팀 게임 and 오전 10시 후기 3개 고르기, the step with its short line, and +1, which opens the day's list beside it with 종일; the pointer on a line shows its path; `Esc` closes the list and +1 has the focus; 12월 1일 is paler and shows its items.

**Verification:** gate; tests of how many show at each height and for 0 to 30 items; of months of four, five and six weeks; of the list's place at every cell of the grid's edge; its items renamed, moved, finished and trashed in another tab, the last one gone; Task 360's check of short drags at the edges repeated on the new cells (no write); midnight while the month is open; before the items are read no count and no empty day; the comparison tool on the 2; the agent's isolated-browser checks from 1024 to 1920 and at 1024×640 with six weeks; `Esc`, `×`, a press outside, `Cmd+K` and Back with the
list open; forced-colours mode; touch; Korean and English; the user's stage judgment.

**Commit message:** `feat(calendar): the month with names, and a day's list`.

### Task 370: [ ] The left list

**Files and actions:**
- `src/components/calendar/left-list/` (new) in place of `node-pool.tsx` and `items-pool.tsx`: the search field (its results with Task 371), the pills, 마감지남, 프로젝트 opened in place, 할 일 with 완료 보기, each group scrolling by itself, closed and opened; its place when a project it is in goes away; its focus.
- `calendar-store.ts`: where the list is; the two device preferences, one that cannot be read or written lasts as long as the page. The pills and heads speak to assistive technology. Rows drag as today until Task 374.
- `copy/calendar.ts`, `ko-copy.tsv`: 캘린더-1, 25, 27, 28, 38, 65, 73, 78; `parts.css`; `maps/grid.json`: the 7 scenes. `Issues_Deferred.md`: Phase 64 mi-4.

**Stages:** two: `closed`, `done-shown`, `list-in` with 마감지남; then the four of the focus.

**Dependencies:** Task 369. **Needs of the user:** two looks and the words for assistive technology.

**Authority:** SPEC Calendar (The left list; Keys, focus and a narrow window); SCHEMA Key Queries (Left list); CLAUDE.md Rule 1; mockup DECISION "Calendar Pool" (v3).

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/closed`, `done-shown`, `list-in`, `focus-search`, `focus-pill`, `focus-project`, `focus-task` at 1920×960 = 7 comparisons. By eye: proposal `#/options/b7-late/b`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** a new guest sees 마감지남 4 with the red "!" over the projects; 사이트 개편 pressed opens in place with its projects and tasks, and the pill 홈 leads back; 완료 보기 shows the finished at the end and is on after a reload; closed, [왼쪽 목록] stands at the head, after a reload too.

**Verification:** gate; before the items are read no group is said to be empty and no number shows; `/` with the list open and closed; the balloon at the right of a chip and of a project, by pointer and by key; tests of each group with none, one, six and 300 rows and folded; of a project gone into three levels deep, renamed, moved, trashed, archived and brought back in another tab; of a task that passes its deadline and one that is finished while the list is open; the keys of every group, at both ends, over groups that are folded or gone; a storage that fails; the comparison tool on the 7; the agent's isolated-browser checks with the seed and with an account of the largest size, the time
to open and to scroll in the ledger (Phase 14, `toSorted()`); 1920 to 1024 wide and 1024×640; by key alone; touch; forced-colours mode; reduced motion; Korean and English; the user's two stage judgments.

**Commit message:** `feat(calendar): one left list, with what is past its deadline on top`.

### Task 371: [ ] The steps in the left list, and its search

**Files and actions:**
- `left-list/`: the arrow at the end of a task's title line, its steps on their line under the card (Task 368's step without its task's name); the results of the search in one list, a step's match under its task, the found letters, nothing found, the clear button. `find-text.ts` and the found word as one part (from Phase 73 if it came first): it takes `markMatches()` out of `launcher-results.ts`, and the launcher reads it from there; the launcher's found letters before and after.
- `copy/calendar.ts`, `ko-copy.tsv`: 캘린더-16, 17, 23, 24, 76, 77; `parts.css`; `maps/grid.json`: the 3 scenes.

**Dependencies:** Task 370. **Needs of the user:** one look.

**Authority:** SPEC Calendar (The left list); SCHEMA Key Queries (Left list, Text search); DECISION "Visual stage bundle 7" (user, 2026-12-31 and 2027-01-01).

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/search-title`, `search-step`, `search-none` at 1920×960 = 3 comparisons. By eye: proposals `#/options/b7-step/b`, `b/open`, `b7-mark/b`, `b/month`, `b7-chip/search/tip`, `search-project/tip`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** the arrow of 홈페이지 문구 쓰기 shows its two open steps on a line; a task without open steps has none; 후기 typed shows 홈페이지 문구 쓰기 with 후기 3개 고르기 under it; 등대 shows 일치하는 결과가 없어요 and one press clears it.

**Verification:** gate; tests of the arrow while steps are added, finished and deleted in another tab; of several tasks open at once, by key; of the search by title, step, both, finished, two projects of one name, spaces, one letter with 300 results; Hangul composition, `Esc` that clears and then leaves; a result renamed or trashed while it shows; the comparison tool on the 3; the agent's isolated-browser checks, 300 tasks typed through with the time of a key in the ledger; narrow widths of the list (320 and 240); touch;
forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(calendar): steps unfold in the left list, and one search finds all three`.

### Task 372: [ ] Opening, and the shorter menus

**Files and actions:**
- `item-menu.ts`, `item-menu.tsx`, `copy/menu.ts` and tests: the three menus of SPEC's table, for a card of a day, of a day's list, of the month and a row of the left list; `…`, right-click, the menu keys, a hold; no `⌫`.
- **Opening:** a task and a step over the Calendar in both views, the step with the focus on it; a project goes into the left list, which opens; 수정 by the one edit window, whose focus comes back to the card (the opener of Task 333).
- **The focus** after the task window, opened by a card and by its address, after a trash, a cleared date and an Undo. `use-calendar-actions.ts` and `use-move-to-trash.ts` do the rest.
- `ko-copy.tsv`: 캘린더-15, 72; `maps/grid.json`: the 3 scenes. `Issues_Deferred.md`: Phase 68 MI-1 (the Calendar).

**Dependencies:** Task 371. **Needs of the user:** one look.

**Authority:** SPEC Calendar (Opening and the menu; Keys, focus), Item menus and Grid keyboard, Move to Trash and Undo; mockup DECISION "Calendar card menu and creating from Calendar".

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/menu-task`, `menu-project`, `menu-step` at 1920×960 = 3 comparisons.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** the menu of 접근성 점검 has 열기 · 수정 · 완료로 표시 · 마감 지우기 ─ 휴지통으로 이동, that of 후기 3개 고르기 날짜 지우기 and no 휴지통; 팀 게임 opened shows its tasks in the left list, which was closed; a task opened in the month has its window over the month, and `Esc` gives the focus back to its card; `Delete` on a card does nothing.

**Verification:** gate; tests of the rows for each kind, state and place, in both languages; of each way in, with a menu at every edge and in the drawer; of each row with each outcome, and with the item gone meanwhile; of the focus after each, also when the card is now behind "+n" or in another week; the window opened by its address with its day in view, not in view and without a date; the comparison tool on the 3; the agent's isolated-browser checks by pointer, by key alone and by touch; Back on the production build; the
menus of the Grid, of a Favorite and of the rail before and after; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(calendar): a card opens where you are, with a menu about its date`.

### Task 373: [ ] A day: its `+`, its menu, its keys

**Files and actions:**
- `day-column.tsx`, `month-grid.tsx`: the pale `+`, a press on the empty part, the day's menu; the create window by `openCreateDialog()` with the day, all day, and no parent, which gives the focus back to the day. In the month a press on the cell no longer opens its list.
- `src/hooks/use-day-focus.ts` (new, with tests): the days as one Tab stop, and into a day and out of it.
- `copy/calendar.ts`, `ko-copy.tsv`: 캘린더-19, 20; `parts.css`; `maps/grid.json`: the 4 scenes.

**Dependencies:** Task 372. **Needs of the user:** one look and the words for assistive technology.

**Authority:** SPEC Calendar (Creating from a day; Keys, focus), Create and edit windows; mockup DECISION of 2026-11-15 and 2026-11-30; real-use DECISION P4.

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/day-hover`, `day-menu`, `day-focus`, `month-hover` at 1920×960 = 4 comparisons.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** a press under Friday's items opens 새 할 일 with 11월 27일 and the focus in the parent field, whatever the left list shows; made in 사이트 개편 it stands on Friday and the toast names the project; right-click there offers 11월 27일에 할 일 추가 and 프로젝트 추가; `→` `→` `Enter` goes from Wednesday into Friday's first card, `Esc` back to the day.

**Verification:** gate; tests of the press on an empty day, between two cards, on the box, the line, the cue, the head and the end of a drag; of a neighbour's day, a past day, a full day; of the window given up, created, refused and left open over a change of the week; of the arrows over weeks and months, at every edge, with items that come and go under the focus; `Enter` held; the comparison tool on the 4; the agent's isolated-browser checks by pointer, by key alone and by touch (a hold), from 1024 to 1920; what a screen reader is told of a day;
the create window from the rail and the launcher before and after; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(calendar): a day makes a task, and the days can be walked by key`.

### Task 374: [ ] Dragging

**Files and actions:**
- `calendar/layout.tsx`: a drag layer for the floating card (the Grid's as the pattern), upright, over everything; the pale origin; the tinted day; the lit list; the rail dimmed; the scrolling of a day and of a group under the pointer. Rows of steps drag too.
- `calendar-dnd.ts`: the left list as one target. What lands where is Phase 75's. After the drop the focus is on the item.
- `parts.css`; `maps/grid.json`: the 2 scenes with the tool's `drag` step.

**Dependencies:** Task 373. **Needs of the user:** one look, with a step while it is dragged, which nothing draws.

**Authority:** SPEC Calendar (Dragging and moving by key), Sidebar (While a card is dragged), Item menus (Touch); mockup DECISION (no tilt); Phase 67 mi-6, mi-8.

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/drag-list`, `drag-to-list` at 1920×960 = 2 comparisons.
Copy: none · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** 파비콘 교체 dragged from the list floats over the days, whole, and Friday is tinted; let go it stands among Friday's all-day items, in the order of the day (SPEC, Inside a day); 접근성 점검 dragged onto the list lights it and loses its date with its toast; a row moved a little inside the list writes nothing.

**Verification:** gate; tests of the targets with an item on screen three times (its day, 마감지남, its project), from each of them to a day, its own day, the list, the rail, the head, a toast and outside the window; of a day's list, which starts no drag; the comparison tool on the 2; the agent's isolated-browser checks with `scripts/dev-fixtures/drag.js` in both views, by mouse and touch emulation (a hold let go in place opens the menu), every case of Phase 75's drops once more with the writes counted; a drop on a day of the neighbouring month; `Esc`, a lost focus, a change in
another tab and midnight during a drag; the largest account, the time from the press to the lifted card in the ledger; a Favorite's drag on the Calendar; forced-colours mode; reduced motion; the Grid's drags before and after; the user's stage judgment.

**Commit message:** `feat(calendar): a dragged card floats, and the day under it lights up`.

### Task 375: [ ] Moving by key

**Files and actions:**
- `use-calendar-drop.ts` with the keyboard sensor: `Space` lifts, the arrows name a day by a pure function with tests, `Space`, `Enter` and `Tab` put down, `Esc` and the ways a drag on a Grid ends; held keys dropped; the day scrolled into view; from the left list to today.
- `drag-announcements.ts`: the words of a move over days, for a screen reader, with new rows of `ko-copy.tsv`; the strip of keys with its words.
- `Issues_Deferred.md`: Phase 60 mi-16, Phase 67 mi-20 (the Calendar).

**Dependencies:** Task 374. **Needs of the user:** one look at the strip over the days, and the spoken words.

**Authority:** SPEC Calendar (By key), Item menus (Keyboard drag), Grid cards (Moving a card); real-use DECISION shared rule 2.

**Visual reference:** by eye: proposal `#/options/b5-keymove`, B.
Copy: 공통-27 and the strip's rows · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** `Space` `→` `Space` on 접근성 점검 moves it from Friday to Saturday and the focus is on it there; `Space` twice writes nothing; in the month `↓` moves it a week; a row of the list, lifted, stands at today; past the project's deadline the same question comes; `Esc` takes it back.

**Verification:** gate; tests of the arrows at every edge of a week and of months of four to six weeks, on a neighbour's day, from the list with and without today in view, with the list closed by the drawer; every way a move ends; a held `Space` and arrow; each row of "What a drop does" once by key; the spoken words for lifted, over each day, put down, asked, refused and taken back, in both languages, with no id in them; the agent's isolated-browser checks by key alone in both views; the keys of the head and of the Grid's
own moves before and after; forced-colours mode; reduced motion; the user's stage judgment.

**Commit message:** `feat(calendar): a card can be moved to another day by key`.

### Task 376: [ ] The narrow window

**Files and actions:**
- The two steps of the narrow rule by container queries; the list as a drawer with its layer (`dialog-layer.ts`, `use-escape-layers.ts`), which steps aside during a drag and is not remembered; the short head of a day; the place of the toasts (`use-toast-anchor.ts`).
- `ko-copy.tsv`: 캘린더-71; `maps/grid.json`: 4 more.

**Dependencies:** Task 375. **Needs of the user:** one look, with a step at 1024, which nothing draws.

**Authority:** SPEC Calendar (Narrow), Toasts (Position); Korean-first DECISION "Chosen on the drawings" (1) and the badge of 2026-12-11; DESIGN_TOKENS "Parts (Phase 76)".

**Visual reference:** `grid-final-board@d32fc5f` — `#/calendar/default/week` at `/w1512`, `/w1280`, `/w1024` and `drag-list` at `/w1280` = 4 comparisons. By eye: proposals `#/options/b7-late/b/w1024`, `b7-week/a`.
Copy: as above · Tokens: as Task 366 · Behavior: SPEC Calendar.

**Observable acceptance:** at 1512 and 1440 the list is 240px and today twice as wide; at 1280 and 1024 the list starts closed with [왼쪽 목록] and its "!", opens over the days and steps aside when a card is dragged out of it; widened again, the list is there as it was; a step at 1024 can be read and told from a task.

**Verification:** gate; tests of the steps at each side of both limits by the area's width, with the rail's three widths; of the drawer by every way out, with a menu and a project gone into; of a window resized with the drawer, a menu, a drag and a question open; `/` with the drawer; a toast beside the list, closed and as a drawer; the comparison tool on the 4; the agent's isolated-browser checks of the whole Calendar at 1920, 1512, 1440, 1280 and 1024 wide and at 1024×640, in both views, with the seed and with the largest account, for overflow,
cut words and console errors; a new guest's first visit from the rail's "!"; by key alone; touch; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(calendar): the Calendar in a narrow window`.

### Task 378: [ ] What is left of the old Calendar goes

**Files and actions:**
- What no longer has a reader goes: the old cards and pools, `src/lib/animations/calendar.ts`, `--calendar-*` with the hidden themes' values, the English words, the tests of the old look. `month-fit.ts` of Task 360, if Task 369 left it without a reader.
- `DESIGN_TOKENS.md`, `SPEC.md`: the sections and lines that say "until Phase 76", and the file table; `Issues_Deferred.md` and PROMOTION_MAP §6: what this phase closes.

**Dependencies:** Task 376, accepted. **Needs of the user:** nothing.

**Authority:** PROMOTION_MAP §1 (Hidden themes are not maintained); DESIGN_TOKENS Calendar Visual Theme Contract; PLANNING_STANDARD §5.4.

**Visual reference:** the 29 comparisons of this phase once more; nothing may differ from what was accepted.

**Observable acceptance:** the Calendar looks and works as accepted in Task 376.

**Verification:** gate; a search of `src/` that finds no reader and no copy of what was removed; each behaviour that a removed test held named with the test that holds it now; the comparison tool on the 29 against the accepted state; the agent's isolated-browser check of both views, the Grid and the other pages that read `globals.css`; a device with a hidden theme stored; the size of the page's first load before and after.

**Commit message:** `refactor(calendar): the old Calendar is gone`.

## Visual Stage Bundle 9 — Phases 77–79

Authority: the real-use [DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Visual stage bundle 9" (user, 2027-01-01); the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) "Inbox/Triage status display", "Inbox, bundle 7, first pass" and "Inbox changes to main"; the Korean-first
[DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) ("Real-width check") with `copy/ko-copy.tsv`; the visual stage [PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§1, §3.10 to §3.10b, §4, §5 and §6; CLAUDE.md Architecture Rules 1 to 10 and §Workflow; SPEC [Visual Stage Amendment — Bundle 9](SPEC.md#visual-stage-amendment--bundle-9-2027-01-01), [Ideas
page](SPEC.md#ideas-page-from-phases-78-and-79), [Question windows](SPEC.md#question-windows-from-phase-74), [Inbox / Triage Workspace](SPEC.md#inbox--triage-workspace-rendered-for-systemrole-inbox), [Write
feel](SPEC.md#write-feel), [Toasts](SPEC.md#toasts); SCHEMA [Atomic command matrix](SCHEMA.md#atomic-command-matrix), [Inbox/Triage command functions](SCHEMA.md#inboxtriage-command-functions), [Hooks
3](SCHEMA.md#3-bit-auto-completion), [4](SCHEMA.md#4-cascade-soft-delete-trash), [5](SCHEMA.md#5-cascade-restore), [13](SCHEMA.md#13-staged-candidate-integrity) and
[15](SCHEMA.md#15-scratch-archive-eligibility); DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) ("Parts (Phases 78 and 79)"); PLANNING_STANDARD §5.2 (Phase 77 to
79 rows), §5.4 and §6.

Flow review: [Phases 77–79 flow review](reviews/phase-77-79-flow-review.md).

Planned before bundles 7 and 8 are built, the fifth exception to "one bundle at a time" (user, 2027-01-01).
Workflow trials of this `/craft-docs`: none; no open finding has a test condition that this run meets.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 77 | db | Phase 72, closed and merged, and nothing else (user, 2027-01-01). It changes three function bodies that 72 writes or leaves. It may run beside any app phase, and be deployed before or after Phase 73 |
| 78 | app | Phases 73 and 74, closed and merged: the page's Archive has left the same files, the questions have their frame, a toast can have what it needs. Before its first task it is matched with the code ("Before Phase 78 starts"). Its Tasks 394 and 404 wait for Phase 77 too, closed and deployed; the other tasks do not |
| 79 | app | Phases 77 and 78, closed and merged |

- **Phases 75 and 76 (the Calendar)** are waited for by neither. Two screen phases are never open together (user, 2026-12-27); the order of 73, 75 and 76 is the user's and nothing here presumes it. What is shared with them stands below.
- **Two local databases, a hold file for each** (user, 2027-01-01; CLAUDE.md, Local Supabase): 77 uses the first, 78 and 79 the second, each under its file, by the rules of bundle 5 ("Lanes and phase waits" there).
- **What waits for the deploy of Phase 73 in the database** (the second cleaning, the contract of the old archive functions) is no task here: it is the first DB-lane phase **opened after** that deploy, Phase 80 ([Next Numbers](#next-numbers); PROMOTION_MAP §3.10b; user, 2027-01-01).
- **Unattended runs** (`/run-task`, `unattended.md`), once the phase is open. An app-lane and a DB-lane task never run at the same time without the user.
  - **Phase 77: both,** 381 then 382.
  - **Phase 78: 383, 384, 403, 385, 386, 404, 388, 389 and 390,** in this order; 388 and 389 lean on nothing and can take any night. 387 too, since its sentences are settled before; its words for assistive technology wait for the morning. Each of these changes what stands on screen in no more than an outcome's place, with settled words.
  - **Phase 79: 395.**
  - The others each set a new look: one of them at most in a night, as its last task, and only when the user has seen the one before it.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@a63d4b3`, branch `proposals/bundle-9`, called "proposal" in the tasks below. Where a scene of the board shows something else, the proposal or the later decision wins.

### What these phases share with Phases 73 to 76

Read on 2027-01-01 from the plans and from the code of `phase-70/sidebar` and `phase-72/undo-restore`. "Behaviour" is what one side changes that the other leans on, also where no file is shared. **Text** means that the lines differ and the second to merge resolves them.

**Phase 77 and the app phases that may be open beside it**

| File or behaviour | The app phase | Phase 77 | Does one change what the other leans on |
|---|---|---|---|
| `src/lib/db/supabase-store.ts`, `datastore.ts`, `supabase-command-calls.ts`, `command-schemas.ts`, `state-switch.ts` | 73 (341, 342, 344, 345, 346: reads, verdicts, archive methods removed); 74 (350); 75 (362, 364) | 381: two methods; 382: a comment | No: other methods. Text |
| `supabase/tests/supabase-store-commands.db.test.ts`, `placement-undo-truth.db.test.ts` | Not edited | 382: call the reconcile functions by RPC | No. Phase 78 leans on it |
| An idea in Trash | 73 (343) and 74 (353, 355) restore it, name its rows, undo the restore | 382: its candidates come back; `undo_restore()` leaves them | **Yes, without a change of their code:** no sentence of 73 or 74 speaks of candidates. Whichever is later checks a restore of an idea with candidates once |
| The [Archive] of the Ideas page | 73 (345) removes it | 381: a done idea cannot be archived; the command stays | No: no screen makes a done idea before Phase 79 |
| Today's Calendar lists ideas and opens the task window on them, until Task 361 | 75 (361) takes them out | 381: its circle does nothing to an idea | No. The circle springs back, without a word, until 361 or Task 400 |
| Today's question before an idea goes to Trash | — | 382: nothing is removed any more | Its English line stays untrue until Task 394 (told to the user) |

**Phases 78 and 79 with 73 and 74, which are closed before**

| File or behaviour | 73 and 74 | 78 and 79 | What to look at when they are matched |
|---|---|---|---|
| `breakdown-panel.tsx`, `triage-workspace.tsx`, `scratch-pool.tsx`, `inbox-triage.ts`, `globals.css` | 345 takes the Archive out | every task | What 345 left; `scratch-completion.ts` is there |
| `src/lib/feedback/toast.tsx`, `toast-part.tsx` | 342: a second button, bold words; 351: a toast closes with its items | 384: a toast with 재시도 or 보기 that names a row | A toast about a row knows its idea, so that 351 closes it when the idea is deleted for good |
| `src/hooks/use-move-to-trash.ts`, `use-restore.ts`, `use-open-item.ts` | 342, 343, 351 | 394: the Undo of an idea; 405: a done idea opened | The verdict by `deletedAt`; 열기 of an idea |
| `alert-dialog.tsx`, `question-list.tsx` | 379, 380 | 392, 394 use them | Used only |
| `find-text.ts`, `project-chip.tsx` with its balloon, `item-place.ts` | 341, 346, 347 | 397 uses them | Used only |
| `completion.ts`, the suggestion to archive | 341, 344 | 400: an idea is finished | **An idea kept as done suggests nothing:** its parent is a built-in Node. 400 tests it |
| `supabase-store.ts`, `datastore.ts` | 341 to 346, 350 | 383, 404: every command's verdict, the reconcile methods removed | Other methods |

**Phases 78 and 79 with 75 and 76, whichever comes first**

| File or behaviour | 75 and 76 | 78 and 79 | Does one change what the other leans on |
|---|---|---|---|
| `src/hooks/use-dnd.ts` | 363: the Calendar's part leaves | 385, 390, 402: the Ideas page's part | No: parts of one file. Text. If 363 came first, the Ideas page's part may leave in the same way |
| `src/lib/drag-announcements.ts`, `dnd-sensors.ts`, the strip of keys | 375 | 390, 402 | **Leans on it.** Both add a surface to the same owner; the second follows the first's form |
| **The row card** | 368 builds it | 396: the map's cards take it | **Yes,** in one direction: if 76 is not there, 396 keeps the card of Phase 67 in the board's measures and a deferred row names it for 76 |
| `launcher-row.tsx`, `launcher-results.ts`, `use-search.ts` | 366: a task's place as its chip | 397 draws its results in the same row; 405: a done idea in the launcher | **Leans on it.** The chip's balloon is Phase 73's by then. If 366 is not there, 397 gives the chip to its own rows through a property of the row and the launcher keeps its text |
| `deadline-question.tsx`, `pull-window.tsx` | 364 uses them | Not edited (380 did, in Phase 74) | No |
| `use-global-urgency.ts`, `calendar-items.ts` | 361: no idea counts | Not edited; an idea's `status` | No |
| `use-toast-anchor.ts` | 376: the Calendar alone | The app's one place | No |
| `src/stores/triage-store.ts`, `use-inbox.ts` | Not edited | 391, 396, 405 | No. The sidebar's badge reads the second |
| `dialog-layer.ts`, `use-escape-layers.ts` | 376: the drawer | 390, 394, 401 | Text; the order of `Esc` is checked by the second on both pages |
| `parts.css`, `globals.css`, `maps/`, `ko-copy.tsv`, `copy-table.test.ts`, `src/app/dev/parts/*` | 366 to 378 | 384 to 402 | Text, in many places |
| The user | Thirteen judgments in 76 | Five in 78, eight in 79 | One pair of eyes |

**Phase 74's two question tasks (379, 380) with 73, 75 and 76:** `alert-dialog.tsx` and the two deadline windows are used, not edited, by 364; whichever is later looks at the Calendar's questions in the frame.

### Before Phase 78 starts: matched again

A step of `/run-phase 78`, before the first task; what it changes in this plan is shown to the user and committed first. The plan was written on 2027-01-01, before Phases 70 and 72 had closed and before 73 to 76 were built.

- **Git:** Phases 73 and 74 are on `main`, and no other app phase is open. Whether 77 is there decides where Tasks 394 and 404 stand.
- **What 345 left** of the page: the completion card, its copy and its CSS are gone; `scratch-completion.ts` is there with its tests; no reader of `isArchiveEligible` or the recovery descriptor is left.
- **The page's own files,** read again for their size and owners; every file, function and number that the tasks name still exists. `use-dnd.ts` after Phase 70 (Tasks 328, 332) and, if it is there, 363.
- **The toast, the frame, the found word, the chip:** their names and what they take (342, 351, 379, 341, 346).
- **The sidebar's bulb** and its badge (Phase 70, Task 325).
- **If Phase 76 has closed before:** the row card, the launcher's row, the drag's spoken words; the table above, read again as facts.
- **`Issues_Deferred.md`:** the rows for this page are those of PROMOTION_MAP §6, "Bundle 9", and what 70 and 73 to 76 added.

## Phase 77 — An idea kept as done, and candidates that stay

DB lane, branch `phase-77/done-ideas`, after Phase 72. An idea can be kept as done and reopened, and a done one takes no other change; an idea in Trash keeps its candidates, so every restore brings them back. No screen changes, and the two new functions have no production caller
until Phase 79. Two migrations.

In the examples 주말 여행 아이디어 is an idea with six rows, four of them staged.

**Task order:** 381 → 382. They lean on each other by order alone. Two tasks, no user visual judgment.

**Before it starts:** `/run-phase 77` reads the bodies as Phase 72 left them (`trash_scratch()`, `undo_restore()`, `internal.drop_candidates()`, the placement functions of Task 340 or not).

### Shared rules for every Phase 77 task

- **Gates:** the full CLAUDE.md gate, `pnpm test:db` and `pnpm check:edge` included, on every task, on the first local database, under its hold file.
- **SQL:** as Phase 72's shared rules: the SQL function checklist (PLANNING_STANDARD §6), bodies from `pg_get_functiondef()` after a reset, cross-account, concurrency, change-set and refusal tests that send the refused request, a migration for each task, an `expert` review before acceptance.
- **Expand:** the code on `main`, open tabs and a rollback call these functions as today and read the same keys. Each changed public function is called once through the REST endpoint with the arguments that the deployed code sends. Nothing is removed from `public`.
- **A new client function** is named in the three places of the suites: `helpers/function-cases.ts`, `coverage.db.test.ts`, `delete-my-account.db.test.ts`, and in `conformance.db.test.ts` among the commands without a reconcile function.
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval of the deploy, between 00:00 and 16:30 UTC, early in that window: (1) the previous run of every backup target confirmed, the kept date recorded; (2) `internal.dispatch_backups()` once, every target confirmed; (3) the number of ideas that are `complete` read and
  written into the ledger; (4) both migrations in one push, that number again, now 0, then the Security Advisor: two new results expected, `keep_scratch_done()` and `reopen_scratch()`, in the accepted class; (5) the merge. No Edge Function and no secret changes. Neither migration leans on the other. After the merge, a short check signed in on the deployed code: a test
  idea with two rows and one candidate sent to Trash and restored, with its candidate; that idea opened by its address and its circle pressed, after which a row can be added; a row added, staged, placed and undone; the test items sent to Trash; no console error. It may come before or after Phase 73's deploy.

### Task 381: [ ] An idea can be kept as done and reopened

**Files and actions:**
- A new migration, by SCHEMA (matrix rows Keep as done and Reopen; Inbox/Triage command functions; Hooks 3 and 15):
  - `keep_scratch_done(p_scratch_id, p_expected_version)` and `reopen_scratch(p_scratch_id, p_expected_version)`, with the locks of `archive_scratch()`.
  - `internal.active_inbox_scratch()` asks for `status = 'active'`; `unstage_candidate()` asks it too; `archive_scratch()` refuses a done Scratch. `internal.settle_bit()` leaves a Scratch's status.
  - **No other way to it** (Hook 15): `update_bit()` leaves it too, its other fields written, and with the status alone answers `applied` with the row and no write; `restore_account()` opens a complete Scratch of the file by its rows and candidates alone, in Trash or not.
  - Once: every Scratch that is `complete` becomes `active`, with `version + 1`.
- `src/lib/db/supabase-command-calls.ts`, `command-schemas.ts`, `datastore.ts`, `supabase-store.ts` and tests: `keepScratchDone()` and `reopenScratch()`, with the verdict of a lost answer as a pure function (`scratch-done-verdict.ts`, new), after `change-staged-type-verdict.ts`. `state-switch.ts`: both can be forced; `database.types.ts` (generated).
- `supabase/tests/done-scratch.db.test.ts` (new), `done-scratch-races.db.test.ts` (new), the command suites and the named places.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SCHEMA Atomic command matrix, Inbox/Triage command functions, Hooks 1, 3, 12, 13 and 15, Locks (Inbox), Result envelope; CLAUDE.md Rules 2, 7, 9 and 10; PLANNING_STANDARD §6 (Archive evidence guard); DECISION "Visual stage bundle 9".

**Visual reference:** none.

**Observable acceptance:** none on screen. From a test on the real store: an idea whose rows are all placed is kept as done; a row added to it from an older tab is refused and nothing is written; reopened, it takes the row.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 77, that are this task's:
- **Each of the two:** applied, `already_applied`, another version, missing, not a child of the Inbox, in Trash, archived, null arguments, another account's; for Keep as done an open row, a candidate, no row at all, rows deleted and none placed; both after each other, twice.
- **A done Scratch:** Add, Save title, Save row, Delete, Stage, Unstage, Change staged type, both placements, both Undos and Scratch Archive each sent once, refused with `invalid_target` and nothing written; all of them applied again after Reopen; moved to Trash and restored it is still done. A backup holds it and its restore brings it back done.
- **The gate proven** by taking its line out once for each command.
- **`update_bit()`** on an open and a done Scratch: the status alone, beside a title, a date and a priority, the deployed call through REST; the circle of today's task window on an idea opened from today's Calendar list and by its address, in the agent's isolated browser, after which a row can still be added. An ordinary Bit as before.
- **A backup** with a complete Scratch that has an open row, a candidate, no row, and with one whose rows are all placed, each restored, and each once more while it is in Trash: the last one is done there and after its restore.
- **Chunks:** a create, a check, an uncheck and a delete on a Scratch leave its status, and every suite of an ordinary Bit stays unchanged and green.
- **Together:** Keep as done against an Add, a Stage, an Undo of a placement, a title save and a Trash, in both orders: one of the two is refused or a conflict, never a done Scratch with an open row, no deadlock.
- **Once:** the old state made by `update_bit()`, then the new migration alone (`supabase migration up`, no reset), with the count before and 0 after; an ordinary complete Bit untouched.
- **All:** every written row's `version` raised once and in `changes`; cross-account; the calls of the deployed code through REST; the store: answered, refused, unknown (kept, not kept, changed, unsettled), offline, an account left. The `expert` review.

**Commit message:** `feat(db): an idea can be kept as done and reopened`.

### Task 382: [ ] An idea in Trash keeps its candidates

**Files and actions:**
- A new migration, by SCHEMA Hook 4 ("From Phase 77") and Hook 5: `trash_scratch()` writes the Scratch and the Inbox Node alone, keeps the Scratch's `mtime`, and takes null in place of the set; its `already_applied` and `reconcile_trash_scratch()` judge the Scratch alone; `undo_restore()` leaves candidates; `internal.drop_candidates()` goes with its last caller; `unstage_candidate()` refuses a Scratch in Trash or in the Archive (with Task 381's line, if that is there).
- `supabase/tests/supabase-store-commands.db.test.ts` and `placement-undo-truth.db.test.ts`: the reconcile functions are called by RPC and no longer through the store's methods, so that Phase 78 can remove those methods without touching `supabase/`, as Task 338 did for the archive; the other suites that say that candidates go (`trash-scratch-commands`, `conformance`, `undo-restore`, `restore-account`, `archive-stays`) say what holds now.
- `src/lib/db/command-schemas.ts`, `supabase-command-calls.ts`, `datastore.ts` and tests: the set of a Trash Scratch may be left out. Today's page goes on sending it.
- `supabase/tests/candidates-in-trash.db.test.ts` (new).

**Dependencies:** this phase's lifecycle gate; after 381 by order.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hooks 4, 5, 6, 12 and 13, Atomic command matrix (Trash Scratch), Account backup; CLAUDE.md Rules 7, 9 and 10; DECISION "Visual stage bundle 9" (user, 2027-01-01, in place of 2026-11-14).

**Visual reference:** none.

**Observable acceptance:** 주말 여행 아이디어, moved to Trash on today's page and restored in today's Trash, has its four candidates in their wells, in their old order.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 77, that are this task's:
- **There and back:** no candidate, one, and many of both types, with open and placed rows beside them, by `trash_scratch()` and `restore_bit()`: afterwards the account equals the one before but for the Scratch's `version` and the Inbox Node's `mtime`; twice in a row; the Undo of a placement made before the trash still works after the restore.
- **The set:** right, wrong, incomplete, empty while there are candidates, null, malformed. `already_applied` after each.
- **In Trash:** every Inbox command on the idea, its rows and its candidates refused with nothing written.
- **`undo_restore()`** of an idea restored with candidates, and with one that was staged after the restore.
- **Gone for good:** `hard_delete_bit()`, Empty Trash, the cleanup after 30 days and `delete_my_account()`, no row of the three tables left; a backup of an account with such an idea, restored, and one of an idea trashed by the old function.
- **Together:** a trash against a Stage, an Unstage, a Change staged type and a placement of a candidate, in both orders, without a deadlock.
- **The deployed code:** its calls through REST; the agent's isolated-browser check of the acceptance on today's pages, and that no other screen, number or limit shows a candidate of a trashed idea.
- **All:** change-set, cross-account; `pnpm typecheck` stays green with the `reconcile*` methods taken out of `DataStore` and what calls them in `src/` left aside (tried once, not committed). The `expert` review.

**Commit message:** `feat(db): an idea in Trash keeps its candidates`.

## Phase 78 — The Ideas page: writing and splitting

App lane, branch `phase-78/ideas-write`, after Phases 73 and 74. What became of every command of the page is judged from the account and told by a toast; the page speaks both languages; the list, the head with the rows, the candidates and the move to Trash as the board and the proposals draw them.
37 scenes (PROMOTION_MAP §3.10). No migration.

**Task order:** 383 → 384 → 403 → 385 → 386 → 404 → 387, with 388 and 389 in any place before 391, 390 after 386; then 391 → 392 → 393 → 394, each waiting for the one before. 394 and 404 wait for Phase 77, deployed, too; if it is not, they come last and the phase waits with its close. Fourteen tasks (403 and 404 were parts of 384 and 386, too large for one session: flow review, 2027-01-01), all but the last four without a new look.
Five user visual judgments planned (392: 2, the other three: 1 each), 38 comparisons (391: 9, 392: 15, 393: 10, 394: 4).

### Shared rules for every Phase 78 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge` on every task; the close runs both once, after merging `main`, on the second local database, under its hold file.
- **Database:** no task edits `supabase/`. A task that finds it needs SQL stops and reports to the user.
- **Look, copy:** as Phase 67's shared rules ([archive](execution-plan/archive/phase-67.md)); a row that a task moves gets its 영문 확정 in the same commit. The words for assistive technology that the table has empty are proposed by Task 387 and settled there.
- **A press writes once.** The whole page after every task: no request without a press, none twice, counted in the browser's network log.
- **Large files:** a task that rebuilds a part takes it out of `breakdown-panel.tsx` or `triage-workspace.tsx` into a file of its own, and leaves what it does not rebuild.
- **Reused, not built again:** the frame of the questions, the toast, the tooltip and menu parts, the overflow cue, `dropKeyRepeats`, `use-hold-focus.ts`, `use-escape-layers.ts`, `format-date.ts`, `text-match.ts`, `GridMouseSensor`, `drag-announcements.ts`, `use-move-to-trash.ts`.
- **Hidden themes:** Task 388 takes their CSS and tests out at once; no later task keeps any.
- **Kept differences**, known before the first comparison: the older rail with its tray and without the bulb; the questions in the new frame; the group 완료 in the list until Task 405; ages that follow the seed; the lower half in today's look until Phase 79.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test idea written, edited, staged as both kinds, changed from one to the other, taken out, placed and undone, moved to Trash and brought back by 되돌리기 with its candidate; the test items sent to Trash; no console error.

### Task 383: [ ] What became of a command is read from the account

**Files and actions:**
- `src/lib/db/inbox-verdicts.ts` (new, pure, with tests): for Add, Save title, Save row, Delete, Stage, Unstage, both placements, both Undos and Trash Scratch, what an account read afterwards says: done, not done, or changed meanwhile, by the postconditions of SCHEMA's matrix. The pattern is `change-staged-type-verdict.ts`, which joins them, as do the verdicts of Phase 77 when they are there. `placement-undo-verdict.ts` stays the owner of its rule.
- `src/lib/db/supabase-store.ts` and tests: an Inbox command without an answer waits for the snapshot's own refetch and answers by its verdict, or `unknown` when that read does not settle. One way for all of them, in place of the throw.
- `src/lib/dev/state-switch.ts`: a forced unknown outcome runs this path for every command, kept, not kept and unsettled.
- The `reconcile*` methods stay until Task 404, and today's page goes on as it is: it sees "unknown" only when the read failed.

**Dependencies:** this phase's lifecycle gate and "Before Phase 78 starts".

**Needs of the user:** nothing.

**Authority:** SPEC What became of a command, Write feel (Unknown outcome); SCHEMA Atomic command matrix; CLAUDE.md Rules 2, 6 and 9; PLANNING_STANDARD §6 (Authoritative operation state, Snapshot discipline).

**Visual reference:** none.

**Observable acceptance:** with the answer of an Add dropped after it was saved, the row is there and nothing says that it is not known.

**Verification:** gate; for each command a table of account states: before, after, changed by the same kind of command, by its inverse, by a trash, an archive, a restore of the account, the row or the idea gone, compared with the answers of the `reconcile_*` functions as their suites write them down, each difference explained; each condition proven once by taking it out; the store for each: answered, refused, unknown (kept, not kept, changed, unsettled), offline, an account left, a second command waiting behind it; no second request in any; what each code of a refusal is, for each command, held against the suites; a verdict of "not done" while the request still runs on the server and lands later, which the next read shows; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser check of each command with its
answer dropped, kept and not kept.

**Commit message:** `feat(ideas): a command without an answer is judged by what the account holds`.

### Task 384: [ ] One owner of what is told, and rows added and deleted

**Files and actions:**
- `src/hooks/use-idea-outcome.ts` (new, with tests): the one owner of what is told: the toast for each outcome and each code of SPEC's two tables, 재시도 and 보기. Plain functions behind the hook, so that a press works from any page. `src/lib/copy/ideas.ts` (new) with the rows 알림-43 to 55 and 아이디어-75, and the two of 만들기-92 and 93, in both languages; `copy-table.test.ts`, `ko-copy.tsv`.
- `use-scratch-breakdowns.ts`, `breakdown-panel.tsx` and tests: Add and Delete: the loader after the delay, no `?`, `!`, `Check again` or `Retry Add`.
- **보기:** the way to an idea and a row from any page, through `use-open-idea.ts` and the leaving of an open editor.

**Dependencies:** Task 383.

**Needs of the user:** nothing; the toasts are judged in Task 392.

**Authority:** SPEC What became of a command, Breakdown and Selected Scratch Context (Leaving an open editor), Toasts; CLAUDE.md Rule 6; PLANNING_STANDARD §6 (Feedback rules, a late answer, Item status rule).

**Visual reference:** none at a stage here; by eye: proposal `#/options/b9-changed/a`.

**Observable acceptance:** a row that could not be added stays in its field and a toast says '{줄}'을(를) 추가하지 못했어요 with 재시도, which adds it and clears the field; with the rows at their limit the toast says so and has no 재시도.

**Verification:** gate; tests of both commands by each outcome and each code, in both languages with the particles; 재시도: once, twice quickly, offline, while another command is on its way, while the first request still runs on the server, after the text in the field was changed (the field keeps what is typed now), after the row moved on, after the idea went, from another page, with an account left; 보기 with nothing written, a text begun in the same idea and in another, an editor open with a text that saves and with one that cannot be saved, the row gone, the idea gone;
no lock left after any of them (each way the surface can go, by the list of PLANNING_STANDARD §6); the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser checks with injected outcomes and two tabs.

**Commit message:** `feat(ideas): what was not saved says so once, in a toast`.

### Task 403: [ ] The editors without states of their own

**Files and actions:**
- `use-scratch-breakdowns.ts`, `breakdown-panel.tsx` and tests: the title's and a row's editor: the loader, 만들기-97 under the field, no recovery of a held save; the line 아이디어-155 with 아이디어-156 in place of the view with both texts; the typed text kept in its view when its row or idea is gone (아이디어-168 to 170). `ConditionalEditorPhase` loses what has no reader.
- A save that waits before the page moves on: the loader and 취소 in place of `Stay here`.

**Dependencies:** Task 384.

**Needs of the user:** nothing; the line and the view are judged in Task 392.

**Authority:** SPEC What became of a command, The head and the rows (Changed in another tab; The row is gone), Breakdown and Selected Scratch Context (Inline editing; Leaving an open editor); CLAUDE.md Rule 6; PLANNING_STANDARD §6 (as Task 384).

**Visual reference:** none at a stage here; by eye: proposal `#/options/b9-edit/a`.

**Observable acceptance:** a row edited in two tabs shows the other text under the field; 수정본으로 바꾸기 takes it, and 저장 once more keeps the own one.

**Verification:** gate; tests of both editors by each outcome and code; the line: the newer text taken, kept, changed again, equal to the own one; the row staged, placed, deleted or its idea trashed elsewhere, before and after 저장; a blur that saves; each way out of an open editor with each outcome; a composition open; no lock left; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser checks with injected outcomes and two tabs.

**Commit message:** `feat(ideas): a text that another tab changed is told under its field`.

### Task 385: [ ] Candidates and the move to Trash without states of their own

**Files and actions:**
- `use-staged-candidates.ts`, `staging-zone.tsx`, `triage-workspace.tsx` and tests: Stage, Unstage and Change staged type by `use-idea-outcome.ts`; the band over the wells, the status slot, the integrity cards and the held operations go; the hold of a projection until the snapshot has it stays (SPEC Durable Staging, MI-15).
- **Changing the type** gets its first caller: a candidate dropped on the other well (`use-dnd.ts`, `useTriageDnd`), which is refused there today; on its own well nothing, without a word. The held Stage and Unstage with their checks (`hold()`, `checkUnknownOperation`, `notifyCandidateGone`) leave that file here.
- `use-trash-scratch.ts`, `scratch-trash-dialog.tsx` and tests: the question closes with the press; the row waits with the loader; a failure is the toast. Today's words and frame stay until Task 394.
- `triage-workspace.tsx`: what tells of a stale drag or a placement that closed by itself becomes the toast 알림-52.

**Dependencies:** Task 403.

**Needs of the user:** nothing; the drop on the other well is judged in Task 393.

**Authority:** SPEC What became of a command, The candidates, Moving an idea to Trash, and back, Durable Staging; SCHEMA matrix (Change staged type), Hook 13; CLAUDE.md Rules 6 and 9.

**Visual reference:** none at a stage here.

**Observable acceptance:** the candidate 반려견 동반 숙소 찾기, dropped on the projects, stands first among them; one that could not be staged is a row again and the toast says so; nowhere on the upper half is there a `?`, a `!` or Check again.

**Verification:** gate; tests as Task 384 for these four commands; a candidate changed, taken out, placed or gone in another tab while it is dragged and while its command is on its way; the type changed twice quickly and there and back; the projection: no flicker and no candidate twice over a slow answer; the trash: confirmed, refused, unknown each way, the idea changed or trashed elsewhere while the question is open; no lock left; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser checks by mouse and touch with injected outcomes and two tabs.

**Commit message:** `feat(ideas): a candidate changes its type where it is dropped`.

### Task 386: [ ] Placing and its Undo without states of their own

**Files and actions:**
- `use-triage-placement.ts`, `use-triage-newly-placed.ts`, `hierarchy-explorer.tsx`, `newly-undo-slot.tsx`, `grid-explorer-search-results.tsx` and tests: a placement and its Undo by `use-idea-outcome.ts`; the reliability rail of the card and the `?` and `!` of the Undo slot go; a placement that was not done closes its card and leaves the source. After `cell_taken` 재시도 places into the nearest free cell of the same project.

**Dependencies:** Task 385.

**Needs of the user:** nothing.

**Authority:** SPEC What became of a command, Placing, Actual-card Newly Placed and Undo; CLAUDE.md Rule 6; PLANNING_STANDARD §6 (Authoritative operation state).

**Visual reference:** none.

**Observable acceptance:** a placement whose answer never comes closes its card, the candidate is there, and one toast offers 재시도; one into a full project says 빈 칸이 없어 … and offers nothing.

**Verification:** gate; tests as Task 384 for the four commands; a cell taken meanwhile, a full project, a target that went, moved or was archived, the limits of tasks and of projects; 재시도 after the candidate changed its type; the Undo of a project that got something and of one that is a Favorite; the focus after each (never on the page's body); no lock left; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser checks of a whole pass with each answer dropped once.

**Commit message:** `feat(ideas): a placement that failed closes its card and says so`.

### Task 404: [ ] The held lock and the reconcile methods go

**Files and actions:**
- `use-triage-operation-lock.ts` and tests: `holdUnknown`, `noteCheckStart`, `markSurfaceGone` and `surfaceGone` with the check on a return to normal go, and with them the last two lint exceptions (Phase 55 mi-1). It stays what keeps two commands apart.
- `datastore.ts`, `supabase-store.ts`, `supabase-command-calls.ts`, `state-switch.ts`, `state-switch-panel.tsx`, `forced-item-status.ts` and tests: the `reconcile*` methods and the states that nothing shows any more go. The database functions stay until their contract (PROMOTION_MAP §4).
- `status-icon.tsx`, the status tokens and their CSS: what has no reader goes; the loader stays.
- `Issues_Deferred.md`: Phase 51 mi-6, Phase 55 mi-1.

**Dependencies:** Task 386. **Phase 77, closed and deployed,** with `main` merged into this branch: then no file in `supabase/tests/` calls the methods any more (Task 382). If it is not there yet, this task waits for it and the others go on.

**Needs of the user:** nothing.

**Authority:** SPEC What became of a command; CLAUDE.md Rule 6; PLANNING_STANDARD §6 (Authoritative operation state); Phase 51 mi-6, Phase 55 mi-1.

**Visual reference:** none.

**Observable acceptance:** nothing changes on screen.

**Verification:** gate; a search of `src/` that finds none of the removed methods by name, no `Check again` and no held lock (the Pool's and the reveal's `reconcile…` of another meaning and the generated types stay); every surface of ST24, ST33, ST34, ST37 and ST38 (Phase 51) leaves no lock, as a list with its test; lint without the two exceptions, and the component compiled; `pnpm typecheck` with `supabase/tests/` in it; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser check of a whole pass.

**Commit message:** `refactor(ideas): nothing on the page waits for a check any more`.

### Task 387: [ ] The page speaks both languages

**Files and actions:**
- `src/lib/copy/ideas.ts` with tests: every word of the page, Korean from 확정 and English by the copy rule (SPEC English copy), its 영문 확정 in `ko-copy.tsv`; the words written in the components too. `inbox-triage.ts` goes with its test; `node-card.tsx`, `bit-card.tsx` and the state switch read the new file. Words without a reader are not moved.
- The page is a redrawn screen for the language from here on; ages by `format-date.ts` (`relative-time.ts` goes if nothing else reads it); plural and particles by the resources.
- **Every sentence of today has one of three ends,** listed in the work plan: kept with its row of the table (아이디어-158 to 173 were written for those that had none), replaced by another of SPEC Ideas page, or gone. A sentence without an end stops the task; none is made up.
- Words for assistive technology, proposed in one list with both languages: the 29 names that the table has empty, and what is spoken once when a row was added, saved, taken out of the candidates or placed, when a placement was undone, an idea moved to Trash, kept as done or reopened, and when a result of the map's search was shown.
- 마감지남 and 완료 on the map's cards take the words that the Grid's cards have.
- `Issues_Deferred.md`: Phase 61 mi-6 (the page's limit).

**Dependencies:** Task 404, or Task 386 when 404 waits for Phase 77, so that no word is moved that goes.

**Needs of the user:** the words for assistive technology, as one list of text; the page in Korean is seen in Task 391.

**Authority:** SPEC Copy and Localization, Ideas page; Korean-first DECISION; PLANNING_STANDARD §5.4 (Screen copy); Phase 61 mi-6.

**Visual reference:** none; today's look with Korean words.

**Observable acceptance:** the page in Korean has no English but the user's own text and NEW; in English it reads as the copy rule says; the toasts, the page and its spoken words are in one language.

**Verification:** gate; the copy-table test for every row of the page; a search for string literals in `src/components/triage/`; tests of names with and without a final consonant, 0, 1 and many; the agent's isolated-browser checks of every state of the page in both languages at 1920 and 1024 for cut and overflowing words; the switch of the language with a text begun, which stays; before and after, that nothing but words, and what their length moves, differs.

**Commit message:** `feat(ideas): the page in Korean and English`.

### Task 388: [ ] The old themes leave the page

**Files and actions:**
- `src/app/globals.css`: the rules for retro-mac, neumorphism and claymorphism that name a part of the Ideas page go (about 2,000 lines name one, most of the file's second half), and the page's rules and variables that only they read. What those rules share with another page stays, the one that hides `.scratch-trash-dialog__mark` in the account, backup, deletion-grace and restoring windows too, until Task 394 takes the mark out.
- `inbox-triage-theme-realization.test.tsx` and the theme-only assertions of the page's other tests go; what they check of slots, roles and accessibility without a theme moves into the component's own test.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** PROMOTION_MAP §1 (Hidden themes are not maintained; user, 2026-12-14); PLANNING_STANDARD §5.4 (Hidden themes); CLAUDE.md Rule 8.

**Visual reference:** none.

**Observable acceptance:** nothing changes on screen.

**Verification:** gate; the built CSS smaller, its size in the ledger; the computed styles of every element of the page, and screenshots pixel by pixel, before and after in the same states: at rest, hover, focus, drag over each target, each editor, each card of placing, the search, empty, at 1920×960 and 1024×768; the same for the Grid, the Calendar, Trash, the Archive and the windows, at rest; a search that no removed class or variable has a reader; the no-flash script and the hidden themes' stored value as before.

**Commit message:** `refactor(styles): the hidden themes' rules for the Ideas page go`.

### Task 389: [ ] The page's scenes and their data

**Files and actions:**
- `scripts/visual-compare/maps/ideas.json` (new) and `README.md`: the 65 scenes with the steps that bring each up in `main`, by slots that exist or by selectors until the parts have them; the forced outcomes by the state switch.
- `scripts/dev-fixtures/board-data.js`, its test: an option that puts into the guest, through the app's own functions, what the board shows beside the seed on this page: the rows, candidates, long titles and equal names of each scene, in variants as Task 339's. What another tab must do (arrivals, an idea gone, a row changed) the fixture does with a second session. Ages cannot be made and are data differences. The done ideas come with Task 395.
- `Issues_Deferred.md`: Phase 57 mi-2 for this page, but the done ideas.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** PLANNING_STANDARD §5.4 (Comparison tool, Same data before comparing); CLAUDE.md §Workflow (Test data); Phase 57 mi-2.

**Visual reference:** the board's data of `#/ideas/default/*` at `grid-final-board@d32fc5f`; nothing is judged.

**Observable acceptance:** the tool brings up each of the scenes that today's page can show, and says for the others what is missing.

**Verification:** gate; the fixture's test; one run over all scenes with its failed steps listed and explained; the demo guest and the scenes of the other maps unchanged.

**Commit message:** `test(fixtures): the Ideas page's scenes with their data`.

### Task 390: [ ] Drags and focus that were left open

**Files and actions:**
- `use-dnd.ts` (`useTriageDnd`), `drag-announcements.ts` and tests: the sensors of the Grid, so that no click follows a drag that `Esc` cancelled (Phase 67 mi-18); what is spoken names the row, never an id, in the page's language (mi-20).
- `breakdown-panel.tsx`, `scratch-pool.tsx` and tests: `dropKeyRepeats` on what opens and answers the two questions (Phase 60 mi-29) and the one about leaving; a held `Enter` there adds no half-typed row, and 삭제 후 이동 closes the toast of a create that is no longer about what is seen (Phase 61 mi-9).
- `triage-workspace.tsx` and tests: the window about an idea that went elsewhere holds the focus only while nothing lies over it (Phase 64 mi-6).
- A candidate dropped on the rows goes back (ISSUE-18-16): checked and closed. `Issues_Deferred.md`: these rows.

**Dependencies:** Task 386; the words of 387 if it is there, otherwise 387 moves these.

**Needs of the user:** nothing.

**Authority:** the named rows of `Issues_Deferred.md`; SPEC Ideas page; PLANNING_STANDARD §6 (a late answer keeps to what it was asked about).

**Visual reference:** none.

**Observable acceptance:** `Enter` held on a row's trash button leaves the question open until it is pressed anew; with the account window open and the idea trashed elsewhere, `Tab` stays in the account window.

**Verification:** gate; each defect as a test that fails on the code before, and reproduced once in the browser, or named as not reproducible; held `Enter`, `Space` and `Escape` on each question; a drag cancelled over each target by mouse and touch; what a screen reader is told, read from the live region; the page at rest and in each state that the task does not touch, pixel by pixel before and after at 1920×960 and 1024×768; the agent's isolated-browser checks with two tabs.

**Commit message:** `fix(ideas): held keys, cancelled drags and the focus under a window`.

### Task 391: [ ] The list

**Files and actions:**
- `src/components/triage/`: the list as a file of its own in place of `scratch-pool.tsx`: the head with its number, the search with its `×`, 최신순 and 오래된순, the rows with their age, trash button and NEW, the folded list with its dot, the empty page (SPEC The list). `poolStatus` and its band go.
- The bulb in place of the tray, here and in the rows' part (Phase 70 mi-7). Folded at first under 1440px; a choice made by hand lasts as today.
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`, specimens; `Issues_Deferred.md`: Phase 70 mi-7.

**Dependencies:** Tasks 387, 388, 389 and 390.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (The list), Scratch Pool (what it keeps); mockup DECISION "Inbox changes to main"; Korean-first DECISION (Real-width check).

**Visual reference:** `grid-final-board@d32fc5f` — `#/ideas/default/rest`, `row-actions`, `collapsed`, `arrival`, `empty-inbox`, `search`, `search-hidden`, `search-none` at 1920×960, `rest` at `/w1024` = 9 comparisons, each judged for the list alone (`row-actions` also shows a row's own buttons: looked at again by eye in Task 392).
Copy: 아이디어-1, 11, 51, 63, 65 and the names of Task 387 · Tokens: DESIGN_TOKENS "Parts (Phases 78 and 79)" · Behavior: SPEC Ideas page.

**Observable acceptance:** the search for 여행 says "2 / 7" and keeps the open idea at the right when it is not among them; an idea written in another tab stands in the list with NEW until it is selected; at 1280 the page opens with the list folded.

**Verification:** gate; tests of the number with and without a search, of NEW in both forms of the list, its end by selecting and by leaving, several at once, one that goes again; of the trash button by pointer, focus and touch; of the folding at 1439 and 1440, by hand, by writing, over a reload; of none, one and 200 ideas; the selection's rules as their tests have them; the comparison tool on the 9; the agent's isolated-browser checks of each observable line, by pointer, key and touch; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640; a title of 200 characters; Hangul in the search; forced-colours
mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): the list of ideas`.

### Task 392: [ ] The head and the rows

**Files and actions:**
- `src/components/triage/`: the head, the row, its editor and the field as files of their own, taken out of `breakdown-panel.tsx` (SPEC The head and the rows): the buttons that change places in title edit, the dashed row with its tag, NEW on the row added last, the line of a change elsewhere, the cue, the empty looks, the question about leaving, the view of a text whose row is gone.
- The question before a row goes: the frame of Task 379, 아이디어-18 and 19, red. One size for a button in every state (Phase 57 mi-8 (a)).
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`, specimens; `Issues_Deferred.md`: Phase 57 mi-8 (a).

**Dependencies:** Task 391.

**Needs of the user:** two looks (the head and the rows at rest and in edit, with the line of a change and the view of a text whose row is gone; the field, its toasts and the empty looks).

**Authority:** SPEC Ideas page (The head and the rows; What became of a command), Breakdown and Selected Scratch Context (what it keeps); mockup DECISION "Inbox changes to main"; DECISION "Visual stage bundle 9".

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — stage 1: `#/ideas/default/sort-old`, `row-locked`, `title-edit`, `title-empty`, `row-edit`, `row-empty`, `row-delete`; stage 2: `departure`, `empty-break`, `empty-deleted`, `add-type`, `add-sending`, `add-done`, `add-done-old`, `add-unconfirmed` = 15 comparisons. By eye: proposals `#/options/b9-edit/a`, `b9-changed/a`, and `b9-set` for the question, which win over `row-delete` and the toast of `add-unconfirmed`.
Copy: 아이디어-12, 16 to 19, 45, 47, 52, 64, 67 to 71, 86, 149, 155, 156, 168 to 170 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** a row added shows at once where it belongs once the server has answered, with NEW, which the next one takes over; in title edit 취소 and 저장 stand where 수정 and the sort were and nothing else moves; in an area of 440px the buttons stand under the title.

**Verification:** gate; tests of each state of the row, the editor and the field by pointer and key, with a composition open; NEW over a sort change and another idea; the head at 439, 440 and 441px of its area; the row's height in every state; 200 rows with the cue at both ends; the comparison tool on the 15; the agent's isolated-browser checks of each observable line, by pointer, key and touch, with injected outcomes and a second tab; the widths of Task 391; a row of 1,000 characters; forced-colours mode; reduced motion; Korean and English; the user's two stage judgments.

**Commit message:** `feat(ideas): the idea and its rows`.

### Task 393: [ ] The candidates

**Files and actions:**
- `src/components/triage/`: the wells and the candidates in place of `staging-zone.tsx` (SPEC The candidates): the numbers, the empty well, a project's card and a task's row, both wells lit during a drag, "1 NEW" and NEW for what came from elsewhere; the drag token with its outline; the strip 후보에서 빼기 with its motion (ISSUE-18-08, ISSUE-18-09).
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`, specimens; `Issues_Deferred.md`: these two rows.

**Dependencies:** Task 392.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (The candidates), Durable Staging (what it keeps); mockup DECISION "Inbox changes to main"; Korean-first DECISION (Real-width check).

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/staging-new`, `stage-drag`, `stage-sending`, `stage-done`, `retype-node-drag`, `retype-node-done`, `retype-bit-drag`, `retype-bit-done`, `unstage-return`, `unstage-strip` = 10 comparisons.
Copy: 아이디어-2, 3, 50, 60, 150, 151 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** a row dragged over the candidates lights both wells and darkens the one under it; a project dropped on the tasks becomes the first of them; the strip comes in with the drag and goes with it.

**Verification:** gate; tests of every drop: a row and a candidate on each well, the rows, the strip, nothing, with the right and the other type; the numbers during a slow answer; a well at 83, 84 and 85px; arrivals during a drag and while it is scrolled; 60 candidates with the cue; a title of 200 characters; the comparison tool on the 10; the agent's isolated-browser checks by mouse and touch of each observable line, with injected outcomes and a second tab; the widths of Task 391; the token over every ground; forced-colours mode; reduced motion, where the strip does not move; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): the candidates and their two wells`.

### Task 394: [ ] Moving an idea to Trash, and back

**Files and actions:**
- `scratch-trash-dialog.tsx`, `use-trash-scratch.ts`, `use-move-to-trash.ts` and tests: the question in the frame, 아이디어-5 and 6, a black button, without the lines about rows, candidates and the text that was begun; the command without the set of candidates; the hidden `.scratch-trash-dialog__mark` goes from every window that carries it, with its rule; the toast of a move with 되돌리기, whose owner is the one of every other item.
- **After 되돌리기** the idea is selected again, unless a text is begun or edited in another idea or something is being placed or on its way; from another page nothing is opened (user, 2027-01-01).
- The window about an idea that went elsewhere (아이디어-23 to 25, 84 to 88, 160 to 163, 171 to 173) in the board's look with the line timer, standing still with a text begun.
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`; `src/lib/copy/ideas.ts`; PROMOTION_MAP §6.

**Dependencies:** Task 393; **Phase 77, closed and deployed,** with `main` merged into this branch, since the question no longer says that anything is lost.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (Moving an idea to Trash, and back), Move to Trash and Undo, Question windows, Scratch Pool (External removal); SCHEMA Hook 4; DECISION "Visual stage bundle 9".

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/trash-confirm`, `trash-confirm-rows`, `trash-toast`, `removed-elsewhere` = 4 comparisons. By eye: proposal `#/options/b9-set` for the question, which wins over the first two.
Copy: as above, 알림-2, 4, 54, 휴지통-4 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** 주말 여행 아이디어 with two projects and two tasks as candidates goes to Trash; 되돌리기 brings it back selected, with the four in their wells; with a text begun in the next idea meanwhile, it comes back into the list and the screen stays.

**Verification:** gate; tests of the question by pointer and key, with and without candidates and with a text begun; the move: answered, refused, unknown each way, offline, an account left; the idea changed, trashed or deleted for good elsewhere while the question or the toast shows; 되돌리기: each outcome, twice, after another idea was selected, with a text in the field, a title or a row in edit, a placing card open, a command on its way, from another page, on an empty page; two ideas trashed and brought back in both orders; the last idea; during a search that does not hold it; the window: five seconds, 멈추기, 바로 옮기기, a text begun
before and while it counts, copied, an archived and a deleted idea, the next idea gone too, the account window over it; the comparison tool on the 4; the agent's isolated-browser checks of each observable line on local Supabase, the candidates read from it afterwards; the widths of Task 391; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): an idea goes to Trash and comes back whole`.

## Phase 79 — The Ideas page: placing and finishing

App lane, branch `phase-79/ideas-place`, after Phases 77 and 78. The map with its heads and its search, placing, an idea kept as done and reopened, the narrow window, and last moving by key. 28 scenes (PROMOTION_MAP §3.10). No migration.

**Task order:** 395 → 396 → 397 → 398 → 399 → 405 → 400 → 401 → 402, each waiting for the one before. Nine tasks (405 was a part of 400, too large for one session: flow review, 2027-01-01), the first without a look. 402 can be left out (user, 2027-01-01); the exception to "what the pointer can do the keyboard can" then gets a row in `Issues_Deferred.md`. Eight user visual judgments planned (396 to 402 and 405: 1 each), 29 comparisons (396: 3, 397: 4, 398: 12, 399: 5, 405: 2, 400: 3).

**Before it starts:** `/run-phase 79` reads the tasks again beside what Phases 77 and 78 left and, if they are there, 75 and 76 (the tables above).

### Shared rules for every Phase 79 task

- **Gates, database, look, copy, a press writes once, large files, reused:** as Phase 78.
- **Kept differences**, known before the first comparison: the older rail; the name in a column's head (proposal) where the board has the level alone; a task's place as its chip; the trash button of a done idea; ages and dates of the seed; the card of Phase 67 in the map if Phase 76 is not there.
- **Production:** no migration, so the merge is the deploy. After it, a short check signed in: a test idea with two rows, one placed from the candidates and one directly, an Undo, both placed again, kept as done, found by the launcher, reopened, finished again, moved to Trash from the group and brought back; the test items sent to Trash; no console error.

### Task 395: [ ] What the map, its search and the done ideas hold

**Files and actions:**
- `src/lib/utils/map-arrivals.ts` (new, pure, with tests): which items of a column came from elsewhere, are held, or show with NEW; what a press, five seconds, a drag and a pointer over the column change. The clock is given.
- `src/lib/utils/grid-explorer-search.ts` and tests: the results in two groups in today's order, the found parts by `find-text.ts`, "1 / 2" for equal ones.
- `src/lib/utils/idea-list.ts` (new, pure, with tests): open and done ideas in their orders, the search over both, the number of each, the next idea after one goes, is finished or comes back.
- `src/lib/utils/scratch-completion.ts` (from Task 345): when the panel shows, with a text begun, after 다시 열기 and after a row was added.
- `use-inbox.ts`, `use-triage-newly-placed.ts`, `use-grid-explorer-search.ts` read through them; nothing new is drawn. `scripts/dev-fixtures/board-data.js`: the three done ideas, by `keep_scratch_done()`.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SPEC Ideas page (The list, The map, All rows placed); SCHEMA Hook 15, Key Queries (Scratches of the Ideas page); CLAUDE.md Rules 2 and 4; PLANNING_STANDARD §6 (Dedicated Explorer query boundary, Archive evidence guard).

**Visual reference:** none.

**Observable acceptance:** none on screen.

**Verification:** gate; tests of arrivals: one, several, in two columns, during a drag, with the pointer there, one that goes or moves while held; what this tab made itself, never held: a placement, its Undo, a create by `+`, the launcher and the create window, a move, 되돌리기 of a trash and of an archive; a column opened anew, another idea selected, a reload, a clock that jumps; of the list with equal times, a done idea trashed and restored, 200 ideas; of the panel over every order of placing, undoing, adding, deleting, reopening and leaving; the time of each on an account of the largest size in the ledger.

**Commit message:** `feat(ideas): what the map holds back and which ideas are done`.

### Task 396: [ ] The map

**Files and actions:**
- `src/components/triage/`: the map's columns, heads and cards as files of their own, taken out of `hierarchy-explorer.tsx` (SPEC The map): "1층 집안일" with the whole name in a tooltip, the cards (the row card of Phase 76 if it is there), the cue, "1 NEW" and NEW by Task 395, the empty column.
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`; `Issues_Deferred.md`: P29-01 and, without the row card, a row for Phase 76.

**Dependencies:** Task 395.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (The map), Grid Explorer and dedicated search (what it keeps); mockup DECISION "Inbox changes to main" ("N new"); DECISION "Visual stage bundle 9" (1).

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/ex-new`, `ex-new-shown`, `ex-empty` = 3 comparisons; `rest` once more by eye. By eye: `#/guide/default/ideas/3` for the heads.
Copy: 아이디어-48, 51, 60, 73, 95 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** a press on 집안일 opens the next column under 1층 집안일; a task made there in another tab waits behind 1 NEW and comes after five seconds, later when the pointer rests on the column.

**Verification:** gate; tests of the heads with no, a short and a long name, a project renamed, moved or gone while it is open; of the scroll, path and anchor rules as their tests have them; of "1 NEW" by pointer, key and touch; the comparison tool on the 3; the agent's isolated-browser checks with a second tab; 100 items in a column; a card's tooltip; 1920, 1512, 1440, 1280 and 1024 wide, 1024×640; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): the map under the idea`.

### Task 397: [ ] The map's search

**Files and actions:**
- `grid-explorer-search-results.tsx`, `launcher-row.tsx` (used, or given what it lacks), and tests: the results over the columns in two groups and the launcher's rows, a task's place as its chip with the balloon, a finished task dim, "1 / 2", nothing found (SPEC The map, Search).
- `parts.css`, `maps/ideas.json`.

**Dependencies:** Task 396.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (The map), Launcher (the row), The balloon of a chip; DECISION "Visual stage bundle 6" (where the chips are built) and "bundle 9".

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/ex-search-open`, `ex-search`, `ex-search-none`, `ex-revealed` = 4 comparisons. By eye: `grid-final-board@27d8668`, `#/options/b7-chip/ideas/tip`.
Copy: 아이디어-13 to 15, 46, 59, 158 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** 장소 finds two projects and four tasks with the letters marked; the pointer on a task's chip says its whole path; a choice closes the search and shows the item in its column.

**Verification:** gate; the suites of the search's states, keys and focus kept; tests of the groups and arrow keys across them, of a result that goes, moves or is renamed meanwhile, of a drag that closes the search and its text kept; the comparison tool on the 4; the agent's isolated-browser checks by pointer, key and touch; Hangul typed through; 300 results; the launcher's rows before and after; the widths of Task 396; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): the map's search in the launcher's rows`.

### Task 398: [ ] Placing: the targets and the card

**Files and actions:**
- `src/components/triage/`: the targets during a drag and the card of placing as a file of its own (SPEC Placing): a column that refuses red only under the pointer, 여기에 배치; the three cards in their column or, when one is taller, at the lower right of the map with its column painted; the path of up to two lines; a full project; the 100 characters.
- `use-triage-placement.ts`: only what the look needs. `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`, specimens.

**Dependencies:** Task 397.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (Placing), Pointer placement and commit reliability (its steps and rules stay); mockup DECISION "Inbox changes to main"; Korean-first DECISION (Real-width check).

**Visual reference:** `grid-final-board@d32fc5f` — `#/ideas/default/node-targets`, `bit-targets`, `place-confirm`, `confirm-full`, `direct-drag`, `direct-choose`, `direct-long`, `direct-deep`, `direct-confirm`, `title-shorten`, `title-over` at 1920×960, `title-over` at `/w1024` = 12 comparisons, two over the usual ten: one part in its states.
Copy: 아이디어-8 to 10, 53, 54, 58, 61, 62, 72, 76, 77, 90, 91, 93, 167 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** a project candidate over 3층 turns that column red and no other; dropped on 행정 the card names 집안일 › 행정; at 1024 the card that asks for a shorter name lies at the lower right, whole, and its column is painted.

**Verification:** gate; the suites of the placement's steps, focus and keys kept; tests of each target for a row and both candidates, on each level, full, too deep; of the card's place at a column of every height, with the cue, while the map scrolls and the window changes; a target that goes, fills up or is renamed while the card is open; the comparison tool on the 12; the agent's isolated-browser checks by mouse and touch with `scripts/dev-fixtures/drag.js`; `Esc` in each card; the widths of Task 396; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): where a row can go, and the card that asks`.

### Task 399: [ ] Placed, not placed, and back

**Files and actions:**
- `src/components/triage/`: the placed item with NEW and its Undo, its reasons (아이디어-72, 74, 157, 159, 164 to 166) in the tooltip, the source that waits, the card on its way, a placement that failed; the trash button's reason while something is placed.
- `use-triage-newly-placed.ts`, and `ownerIsActive` in `supabase-store.ts`, which does not look at the status today: an idea that is done is a reason of its own, one in Trash another. `parts.css`, `maps/ideas.json`.

**Dependencies:** Task 398.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (Placing; What became of a command), Actual-card Newly Placed and Undo (what it keeps); SCHEMA Hook 15.

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/place-sending`, `place-newly`, `place-failed`, `undo-why`, `trash-why` = 5 comparisons.
Copy: 아이디어-72, 74, 75, 92, 96, 157, 159, 164 to 166 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** a placed task stands first among the tasks with NEW and ↶, which brings the candidate back; once a step was added to it ↶ is dim and says 배치한 뒤에 바뀌었어요; a placement that failed leaves the candidate and one toast.

**Verification:** gate; the suites of the Undo's eligibility and order kept; tests of each reason, several placed, a project with something placed into it, an Undo from a search result; the focus after each; the comparison tool on the 5; the agent's isolated-browser checks with injected outcomes and a second tab; the widths of Task 396; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): a placed item, and the way back`.

### Task 405: [ ] The group of done ideas

**Files and actions:**
- `src/components/triage/`: the group 완료 in the list: its head, rows and trash button, folded and open, in a search and without an open idea (SPEC Done ideas), by `idea-list.ts`. Until Task 400 a done idea is made by the fixture alone; selected, it shows its head and nothing that can be changed.
- `use-inbox.ts`: the badge counts open ideas. `launcher-results.ts`, `use-open-idea.ts`: a done idea opens its group. `triage-store.ts`: the group's state.
- `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`; `Issues_Deferred.md`: Phase 57 mi-4 (finished ideas) and mi-2.

**Dependencies:** Task 399.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (Done ideas), Launcher; SCHEMA Key Queries (Scratches of the Ideas page), Hook 15; CLAUDE.md Rule 7; DECISION "Visual stage bundle 9" (2, 3).

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/done-collapsed`, `done-open` = 2 comparisons. By eye: proposal `#/options/b9-done/b`, which wins over `done-open`.
Copy: 아이디어-49 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** the three done ideas stand under 완료 3, the last finished on top; the launcher finds 중고 자전거 팔기 and opens the group on it; the badge does not count them.

**Verification:** gate; tests of the group with none, one and 100, in a search, folded, with no open idea; the launcher's result for a done idea from every page; its trash and its return in its old place, done; the reload; the contrast of its pale words; the comparison tool on the 2; the agent's isolated-browser checks by pointer, key and touch; the widths of Task 396; forced-colours mode; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): done ideas have a group of their own`.

### Task 400: [ ] An idea is finished, and reopened

**Files and actions:**
- `src/components/triage/`, `use-idea-done.ts` (new, with tests): the panel, 완료로 남기기 and 다시 열기 through `keepScratchDone()` and `reopenScratch()`, the done idea's head, locked field and empty rows (SPEC All rows placed, done and reopened). 휴지통으로 이동 in the panel asks nothing; the trash button of a done idea asks as any.
- `bit-detail-popup.tsx`: no circle for an idea. `use-idea-outcome.ts`: 알림-50, 51. `parts.css`, DESIGN_TOKENS table, `maps/ideas.json`.

**Dependencies:** Task 405.

**Needs of the user:** one look.

**Authority:** SPEC Ideas page (All rows placed, done and reopened; Moving an idea to Trash); SCHEMA matrix (Keep as done, Reopen), Hook 15; CLAUDE.md Rules 7 and 9; DECISION "Visual stage bundle 9" (2, 3).

**Visual reference:** `grid-final-board@d32fc5f`, at 1920×960 — `#/ideas/default/complete-choice`, `done-selected`, `reopened` = 3 comparisons. By eye: proposal `#/options/b9-done/a`, which wins over `done-selected`.
Copy: 아이디어-21, 79 to 83, 날짜-39 · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** the last row placed brings the panel; left and come back to, it is there again; 완료로 남기기 moves the idea into 완료, the badge goes from 7 to 6 and the next idea is selected; 다시 열기 brings it back without the panel until a row is added or placed anew; trashed from the group and brought back it keeps its place and its "2분 전 완료".

**Verification:** gate; tests of the panel by Task 395's rule on the page, with a text begun and cleared, a title in edit, after an Undo, after 다시 열기 with an Undo and the same row placed again; of both commands by every outcome, 재시도 included; a row added, staged or undone elsewhere in the moment of 완료로 남기기 (changed meanwhile, the panel goes); an idea finished, reopened or trashed elsewhere with a text begun, which stays and can be copied; the address with `?bit=` of an idea; no suggestion to archive and no toast after finishing;
the comparison tool on the 3; the agent's isolated-browser checks of each observable line by pointer, key and touch, the stored rows read afterwards; the widths of Task 396; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): an idea is kept as done, and opened again`.

### Task 401: [ ] The narrow window, and the page as a whole

**Files and actions:**
- `src/components/triage/`, `parts.css`: what is left at 1024 to 1440: the open list over or beside the page (the two ways shown to the user), the wells, the heads; each rule on its own area's width, the folding of the list on the window's.
- The focus after a task's window that was opened by its address closes (Phase 68 MI-1).
- What is left of today's parts, classes, variables and copy without a reader goes; the recipes of the page in `docs/recipes/` and the sections of DESIGN_TOKENS that it replaces say so. `Issues_Deferred.md`, PROMOTION_MAP §6.

**Dependencies:** Task 400.

**Needs of the user:** one look at 1280 and 1024, and which way the list opens at 1024.

**Authority:** SPEC Ideas page; Korean-first DECISION (Real-width check); PLANNING_STANDARD §5.4 (Widths); Phase 68 MI-1.

**Visual reference:** by eye: `grid-final-board@d32fc5f`, `#/ideas/default/rest` and `title-over` at `/w1024`, compared in Tasks 391 and 398.
Copy: none new · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** at 1024×640 every scene of the page can be used without a part that is cut off or out of reach.

**Verification:** gate; all 65 scenes brought up once more at 1920×960 with the comparison tool, their differences against the accepted ones; every state at 1512, 1440, 1280, 1152 and 1024 wide and 1024×640 with the list folded and open, counted for overflow and cut words; the window made narrower and wider with an editor, a card and a search open; an account of the largest size, with the time to open the page, to select an idea and to start a drag, before and after this bundle; a search for what has no reader; the agent's isolated-browser check of a whole pass by pointer and touch; forced-colours mode; Korean and English;
the user's stage judgment.

**Commit message:** `feat(ideas): the page in a narrow window`.

### Task 402: [ ] Moving by key

**Files and actions:**
- `use-dnd.ts` (`useTriageDnd`), `drag-announcements.ts`, the strip of keys (`src/components/grid/drag-signals.tsx`) and a pure function for the nearest place (`src/lib/utils/idea-key-targets.ts`, new) with tests: SPEC Moving by key.
- The grip and a candidate as stops of `Tab`, one for the rows and one for each well, with the arrows inside. `src/lib/copy/ideas.ts`, `ko-copy.tsv`: the spoken words.
- EXECUTION_PLAN, `D-KEYBOARD`: ended for this page.

**Dependencies:** Task 401.

**Needs of the user:** one look, and the spoken words as a list of text.

**Authority:** SPEC Ideas page (Moving by key), Architecture Decision 12, Item menus and Grid keyboard (the strip); DECISION "Visual stage bundle 9" (6).

**Visual reference:** by eye: proposals `#/options/b9-keys/a`, `b`.
Copy: proposed by the task · Tokens: as Task 391 · Behavior: SPEC Ideas page.

**Observable acceptance:** without a pointer: a row is lifted by `Space`, staged as a task, changed to a project, placed into 행정 through its card, undone, and the last one finishes the idea; `Esc` puts back what is lifted.

**Verification:** gate; tests of the nearest place in each direction for a row and both candidates, with the columns scrolled, a place that refuses, nothing in that direction; of `Space`, `Enter` and `Esc` in a field, an editor, a card and a menu; what is lifted changed or gone in another tab; held keys; the strip at the last row and at every edge of the window; what a screen reader is told, each step; the drags by mouse and touch unchanged (their suites untouched); the agent's isolated-browser check of the whole page by key alone; 1024×640; forced-colours mode; reduced motion; Korean and English; the user's stage judgment.

**Commit message:** `feat(ideas): rows and candidates moved by key`.

## Visual Stage Bundle 10 — Phases 80–82

Authority: the real-use [DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md) "Visual stage bundle 10" (user, 2027-01-01), "P7 and P8" and "The path's deadline and menu"; the mockup
[DECISION](brainstorming/2026-11-10-default-theme-concept/DECISION.md) "Account, state screens and first visit, bundle 10"; the Korean-first [DECISION](brainstorming/2026-11-17-korean-first/DECISION.md) ("Round ②-다") with
`copy/ko-copy.tsv`; the visual stage [PROMOTION_MAP](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md) §1, §3.10b, §3.11, §3.11a, §3.15, §4, §5 and §6; CLAUDE.md Architecture Rules 1 to 10 and §Workflow; SPEC [Visual Stage Amendment — Bundle
10](SPEC.md#visual-stage-amendment--bundle-10-2027-01-01), [Signing in from a guest](SPEC.md#signing-in-from-a-guest-from-phase-82), [Account window](SPEC.md#account-window-from-phase-82), [State screens](SPEC.md#state-screens-from-phase-81), [The path's current
project](SPEC.md#the-paths-current-project-from-phase-81), [Account backup](SPEC.md#account-backup), [Question windows](SPEC.md#question-windows-from-phase-74), [Toasts](SPEC.md#toasts), [Copy and Localization](SPEC.md#copy-and-localization); SCHEMA [Account
preparation](SCHEMA.md#account-preparation), [Demo items at the first sign-up](SCHEMA.md#demo-items-at-the-first-sign-up-from-phase-80), [Account backup](SCHEMA.md#account-backup), [Hook 10](SCHEMA.md#10-archive-cascade); DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) ("Parts (Phases 81 and 82)"); PLANNING_STANDARD §5.2 (Phase 80 to 82 rows), §5.4 and §6.

Flow review: [Phases 80–82 flow review](reviews/phase-80-82-flow-review.md).

Planned before bundles 7, 8 and 9 are built, the sixth exception to "one bundle at a time" (user, 2027-01-01). Workflow trials of this `/craft-docs`: none; no open finding has a test condition that this run meets.

### Lanes and phase waits

| Phase | Lane | Waits for |
|---|---|---|
| 80 | db | Phase 73, closed, merged **and deployed** (its Task 406 removes what 73's code no longer calls), and Phases 72 and 77 by order, since one DB-lane phase is open at a time. It may run beside any app phase |
| 81 | app | Phase 73, closed and merged: the path's menu archives with its toast and Undo (342), and the address of an archived project leaves the unavailable screen (359). Not 74, 80 or the Calendar |
| 82 | app | Phases 74, 80 and 81, closed and merged: the frame of the questions and their list (379, 380), the server's part, the sign-in buttons and the balloon (413). 80 deployed before 82 is |

- **Two screen phases are never open together** (user, 2026-12-27). Where 81 and 82 stand among 76, 78 and 79 is the user's; nothing here presumes it.
- **What can be left out and how.** The last three tasks of Phase 82 are made so that they can be taken out by the user's word, without touching the others:
  - **Task 426 alone** (another account chosen the second time): what then happens stands in the task.
  - **Tasks 425, 429 and 426 together** (the whole signing in from a guest): what then happens stands in Task 429. 426 leans on the other two and never stays without them.
- **The way of a first sign-up** is put off (user, 2027-01-01; PROMOTION_MAP §3.15). Before Task 423 starts, the session asks once whether its direction is there; if it is, it is settled and written into the documents first.
- **Local databases** (CLAUDE.md, Local Supabase): 80 uses the first, 81 and 82 the second. **Tasks 429 and 426 use the first for the user's own sign-ins,** under its hold file and while no DB-lane task runs, from a worktree whose `.env.local` names the first; its schema is then the one of `main`.
- **Unattended runs** (`/run-task`, `unattended.md`), once the phase is open. An app-lane and a DB-lane task never run at the same time without the user.
  - **Phase 80: all of them,** one after the other.
  - **Phase 81: 410 and 411;** **Phase 82: 417, 418 and 425.** Their words are settled; the names for assistive technology wait for the morning.
  - 426 can be built at night once the window of 429 was seen; neither is done before the user has signed in.
  - The others each set a new look: one of them at most in a night, as its last task, and only when the user has seen the one before it.
- **Proposals for what the board lacks** (PLANNING_STANDARD §5.4): `grid-final-board@a63d4b3`, branch `proposals/bundle-9`, called "proposal" below. Where a scene shows something else, the proposal or the later decision wins.

### What these phases share with Phases 72 to 79

Read on 2027-01-01 from the plans and the code of `main` `166ed1fe`. "Behaviour" is what one side changes that the other leans on, also where no file is shared. **Text** means that the lines differ and the second to merge resolves them.

| File or behaviour | The other phase | Here | Does one change what the other leans on |
|---|---|---|---|
| `archive_bit()`, `unarchive_bit()`, `archive_scratch()`, `classify_archive_scratch_recovery()` | 73 (345, 346) removes their last callers | 406 removes them | **Yes.** A tab that was not reloaded since before 73 gets an error for an archive of a task or an idea. 406 waits for the deploy |
| The function of Task 337 | 72 wrote it; 77 keeps candidates in Trash | 406 runs it again | No |
| `ensure_account()`, `internal.copy_demo_seed()` | 72 to 79 do not change them | 407, 408 | No. A seed that phases 12 or 13 change needs nothing: each guest's marks are made with its own copy |
| `supabase-calls.ts`, `database.types.ts`, `command-schemas.ts` | 72, 73, 77, 78 | 406 to 409 | No: other functions. Text |
| An idea kept as done | 77, 79 | 407: its status is not in its mark | No. A demo idea that was only kept as done goes at the sign-up, as one that was only staged |
| The pages' files under `src/app/` | 74 (`trash/`), 76 (`calendar/`), 78, 79 | 411 moves `(grid)/`, `calendar/`, `trash/` and `dev/` into `(app)/`, without a change in them | **Yes, in their paths:** the plans of 74 to 76, 78 and 79 name the old ones. Whichever is later reads the new path; 411 corrects the plans that are still open |
| `breadcrumbs.tsx`, `use-breadcrumb-reveal.ts`, `breadcrumb-deadline.tsx` | 73 (359: an archived address) | 416 | **Leans on it:** 416 starts from what 359 leaves |
| `item-menu.ts`, the card's menu and its one owner | 73 (342, 346), 76 (372) | 416 is one more caller | **Leans on it.** 76 and 416: text |
| `grid-unavailable.tsx`, `screen-block.tsx` | 73 (348, 359): an archived project no longer shows it | 412 | No |
| `alert-dialog.tsx`, `question-list.tsx` | 74 (379, 380) | 420, 421, 429 use them; 420 and 421 end the width of 480px that 379 leaves | **Leans on it** |
| `toast.tsx`, `use-open-item.ts`, `launcher-open.ts` | 73 (342, 343), 74 (351), 78 (384) | 418: 열기 closes the account's window first; a toast of a failed deletion | No. Text |
| `feedback.ts` | 73, 74, 78 add and remove rows | 410 and 417 move the states' and the account's rows out | No. Text, in many lines: each of the two is one commit |
| `globals.css` (`@container grid-cell`), the cards | 76 (368: the row card), 79 (396: the map) | 415: a wide form for cells alone | No: neither of those cards stands in a cell |
| `ideas.ts`, the drafts of the Ideas page | 78 (384 to 394) | 418: opening the account's window saves no row draft | **Yes, in one direction:** the rule is `data-presentation-toggle`. Whichever is later tries it once |
| `inert` layers, `use-escape-layers.ts`, `dialog-layer.ts` | 76 (376), 78 (390, 394) | 413, 416, 419, 429 | Text; the order of `Esc` is checked by the second |
| `parts.css`, `maps/`, `ko-copy.tsv`, `copy-table.test.ts`, `state-switch.ts`, `src/app/dev/parts/*` | every screen phase | 410 to 426 and 429 | Text, in many places |
| The user | thirteen judgments in 76, thirteen in 78 and 79 | six in 81, seven in 82, and the sign-ins of 429 and 426 | One pair of eyes |

### Before Phase 81 and before Phase 82 start: matched again

A step of `/run-phase 81` and of `/run-phase 82`, before the first task; what it changes in this plan is shown to the user and committed first. The plan was written on 2027-01-01, before 72 to 79 were built.

- **Git:** the phases it waits for are on `main`, no other app phase is open; for 82 also that 80 is deployed.
- **For 81:** the menu's owner as 342 and 346 left it, and how a caller says "one level up" (Phase 70 Task 333); what 359 made of an archived address in the path; every reader of `ScreenBlock`, `Screen` and `.triage-shell--frame`.
- **For 82:** that manual linking is on in both local auth servers, asked by a request; the frame, the list and the two widths that 379 and 380 left; the sign-in buttons and the balloon of 413; the names and answers of 407 to 409; the account's files and tests as they then are (Phase 70 and its follow-up changed them last).
- **The way of a first sign-up:** is its direction there.
- **Numbers:** every file, function and row that the tasks name still exists; `Issues_Deferred.md` against PROMOTION_MAP §6, "Bundle 10", and what was added since.

## Phase 80 — Demo items at a first sign-up, what a backup holds, and the end of the old archive functions

DB lane, branch `phase-80/guest-items`, after the deploy of Phase 73 and after 77. What waited for Phase 73 in the database is done; a guest that becomes an account keeps what was made and edited and loses the demo items nobody touched; the backup function tells what a backup holds. No screen changes, and nothing calls the new parts until Phase 82. Five migrations, one
deploy of the Edge Function.

In the examples a guest moved 여행, renamed 사이트 개편, and made the task 여권 사진 inside 재테크.

**Task order:** 406 → 407 → 408 → 427 → 409 → 428. 408 leans on 407; the others lean on nothing. Six tasks (427 and 428 came with the flow review, 2027-01-01), no user visual judgment. 427 can be left out without touching the others.

**Before it starts:** `/run-phase 80` checks that Phase 73 is deployed, reads the bodies as 72 and 77 left them, and whether Phase 79 is deployed: then this phase also takes the `reconcile_*` functions (PROMOTION_MAP §3.10b), as a task of its own that is added and shown first.

### Shared rules for every Phase 80 task

- **Gates, SQL, a new client function:** as Phase 77's shared rules, `pnpm test:db` and `pnpm check:edge` on every task, on the first local database, under its hold file.
- **Expand,** but for Task 406, which is a contract: every other call of the deployed code behaves and answers as before; an added key in `result` changes nothing for it. Each changed public function is called once through the REST endpoint with the arguments that the deployed code sends.
- **Irreversible:** 406, 408 and 427 delete rows that no backup of a guest and, for 406, only the account's own backups hold. Each gets the `expert` review of its SQL before acceptance, and `/advise` is recommended for each while it waits for it.
- **Production close** (CLAUDE.md §Workflow Production and Backup): after the user's approval of the deploy, between 00:00 and 16:30 UTC, early in that window: (1) the previous run of every backup target confirmed, the kept date recorded; (2) `internal.dispatch_backups()` once, every target confirmed; (3) two counts read and written into the ledger, without titles or ids: what
  the cleaning of 406 will delete and correct, which stops the close and asks by the rules of Phase 72 (SCHEMA Hook 10, the same numbers of `lone-archives-count.sql`; user, 2027-01-01), and the accounts that are no guests and have a `seeded_at`, which must be 0; the users that the first run of 427 would delete; (4) the migrations in one push, the first count again, now 0, and the accounts that are no guests and have marks, 0, then the Security Advisor: one new result expected, `count_guest_items()`, in the accepted class; (5) the Edge Function, then its preflight and one `contents` call from the production origin on the hosted gateway; (6) the merge. No secret changes.
  After the merge, a short check on the deployed code: a fresh guest enters with its demo items, signed in: a manual backup and its list, no console error. The manual linking of the auth server stays off until Phase 82.

### Task 406: [ ] Nothing archived on its own, once more, and the old archive functions go

**Files and actions:**
- A new migration: the function of Task 337 once for every account, under the table locks that it took then; then `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and `classify_archive_scratch_recovery()` are dropped, with their grants and any `internal` function that has no other caller.
- `supabase/tests/`: their suites go or keep what still holds without them (a task archived with its project; an old backup); the lists of functions (`function-cases.ts`, `coverage.db.test.ts`, `delete-my-account.db.test.ts`, `conformance.db.test.ts`). `database.types.ts` (generated).
- SCHEMA: the functions' rows, matrix row Archive Scratch and Hook 15's older form go, each statement that names them read again; CLAUDE.md Rules 7 and 9 and PLANNING_STANDARD's rows likewise.

**Dependencies:** this phase's lifecycle gate; the deploy of Phase 73.

**Needs of the user:** nothing.

**Authority:** SCHEMA Hook 10 ("No Bit archived on its own"), Hooks 11 and 15; PROMOTION_MAP §3.10b and §4; CLAUDE.md Rules 7, 9 and 10 and §Workflow Production; PLANNING_STANDARD §6 (Nothing out of sight).

**Visual reference:** none.

**Observable acceptance:** none on screen. An idea archived from an older tab after Phase 72 is gone after the migration; the four functions answer as functions that do not exist.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, that are this task's: the old state made by the old functions, then this migration alone (`supabase migration up`, no reset), with the counts before and 0 after; a task archived with its project, one in Trash, a Node, every `mtime` untouched; a second run that changes nothing; no caller in `src/`, in the code of the deployed commit, in a function body (`pg_get_functiondef()`) or in a policy; each dropped name refused through the REST endpoint; a backup that holds such an item restored without it; the remaining archive and Undo suites unchanged and green; the time on the limit-sized account. The `expert` review.

**Commit message:** `feat(db): what was archived on its own goes once more, with the functions that made it`.

### Task 407: [ ] What a guest made is told from the demo

**Files and actions:**
- A new migration, by SCHEMA Demo items at the first sign-up: `internal.demo_marks` with its policies and grants; `internal.copy_demo_seed()` writes the marks in its own transaction; one `internal` function computes an item's content for both sides, one names what stays; `count_guest_items()`.
- `src/lib/db/supabase-calls.ts`, `database.types.ts` (generated) and tests: `callCountGuestItems()`, without a caller.
- `supabase/tests/demo-marks.db.test.ts` (new), with the rule written once more apart from the SQL in `helpers/`; the named places of the suites.

**Dependencies:** this phase's lifecycle gate; after 406 by order.

**Needs of the user:** nothing.

**Authority:** SCHEMA Demo items at the first sign-up, Account preparation, RLS and grants; CLAUDE.md Rules 5 and 10; PLANNING_STANDARD §6 (SQL function checklist, Account isolation); DECISION "Visual stage bundle 10".

**Visual reference:** none.

**Observable acceptance:** none on screen. For the guest of the examples the number is 2: 사이트 개편 and 여권 사진; for a guest from before this phase it is `null`.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, "The marks" and "Every touch", with a parent's deadline extended, a deadline pulled along, a status that followed the steps, a promotion, and an idea's date and steps written by its address, each touch made by the real function that the app calls, on a project, a task and an idea at each depth; the seed's own content equal to its marks right after the copy, whatever defaults and triggers do; random sequences of 200 actions against the rule of the tests; a guest without marks, without `seeded_at`, an account; the limit-sized guest with its time; a guest's entry before and after, its time and its rows; no client role reads the table; cross-account; the marks in no snapshot, export or fingerprint; guest cleanup and `delete_my_account()` leave none. The `expert` review.

**Commit message:** `feat(db): what a guest made is told from the demo`.

### Task 408: [ ] The demo items nobody touched go at the first sign-up

**Files and actions:**
- A new migration, by SCHEMA Demo items at the first sign-up: `ensure_account()` clears once, in its transaction, and answers `demo_cleared`.
- `src/lib/db/supabase-calls.ts`, `src/lib/auth/session.ts` (types alone) and tests: the added key is read and kept, without a use.
- `supabase/config.toml`: `enable_manual_linking = true`, for the local auth servers alone; both are started again by the lane that owns each (CLAUDE.md, Local Supabase).
- `supabase/tests/demo-clearing.db.test.ts`, `demo-clearing-races.db.test.ts` (new).

**Dependencies:** Task 407.

**Needs of the user:** nothing to look at. Acceptance after `/advise`, since it deletes a user's rows for good.

**Authority:** SCHEMA Demo items at the first sign-up, Hook 6, Locks; CLAUDE.md Rule 10; PLANNING_STANDARD §6 (A guest loses nothing unknowingly); DECISION "Visual stage bundle 10" (user, 2026-12-04 and 2027-01-01).

**Visual reference:** none.

**Observable acceptance:** the guest of the examples, made an account in the local database, has at its next entry 사이트 개편 without the tasks nobody touched, 재테크 with 여권 사진, and no 여행.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, "The clearing": what is left equals what 407's rule names, on every state of its tests, and the number told before equals it; a guest called a hundred times loses nothing; two entries at once, an entry against each kind of write, `restore_account()` and `delete_my_account()`, in both orders, without a deadlock; a failure in the middle leaves everything; Trash, the Archive, a Favorite, a placed row whose idea goes and the Undo of that placement; no orphan in the five tables; what stays is unchanged but for what left it; limits counted anew; the answer of a second call without the key; the change-set test with every deleted id in `changes`; the deployed code's call through REST; the gate proven by taking the guest's check out once. The `expert` review.

**Commit message:** `feat(db): a guest that becomes an account keeps its own items alone`.

### Task 427: [ ] A sign-in that nobody went on with leaves nothing behind

Decided by the user (2027-01-01): an exception to "real accounts are never deleted automatically" (S23), for users that never had an account here.

**Files and actions:**
- A new migration: `internal.cleanup_guests()` also deletes an auth user who is no guest, has no `accounts` row and whose creation and last sign-in are both more than 7 days ago, one at a time and checked again under its lock, as the guests without a row are.
- `supabase/tests/`: the suite of the cleanup. SCHEMA Guest cleanup holds the rule.

**Dependencies:** this phase's lifecycle gate; after 408 by order.

**Needs of the user:** nothing to look at. Acceptance after `/advise`, since it deletes users for good.

**Authority:** DECISION "Visual stage bundle 10" (user, 2027-01-01); SCHEMA Guest cleanup, Account preparation; PLANNING_STANDARD §6 (SQL function checklist, Account isolation).

**Visual reference:** none.

**Observable acceptance:** none on screen. Someone who chose an unused Google account and then 게스트로 계속 leaves no name and email on the server after 7 days, and can sign up with that account as a guest later.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, "Accounts never entered"; a real account however old, one in its grace period, one just deleted; an entry (`ensure_account()`) that runs at the same time, in both orders, which never leaves an account row without its user; no `r2_deletions` row for a user who had no backup; the count of what the first run on production will delete, read before. The `expert` review.

**Commit message:** `feat(db): a sign-in that nobody went on with is cleaned up`.

### Task 409: [ ] What a backup holds

**Files and actions:**
- `supabase/functions/_shared/backup-contents.ts` (new, pure, with tests), `request.ts`, `response.ts`, `backup/index.ts`: the mode `contents` by SCHEMA Account backup ("What a backup holds"), with `resolveBackupName()`, the store's read and the unpack limit that a restore uses.
- `src/lib/backup/backup-client.ts` and tests: `readBackupContents(name, etag)`, its answers and its timeout (`REQUEST_TIMEOUT_MS`), never sent again, without a caller. `forced-backup.ts`, `state-switch.ts`: each answer can be forced.

**Dependencies:** this phase's lifecycle gate; after 408 by order.

**Needs of the user:** nothing.

**Authority:** SCHEMA Account backup; SPEC Account backup (Browser calls), Account window (The restore's question); PLANNING_STANDARD §6 (Server code boundary, Edge outcomes); CLAUDE.md Rules 1 and 2; DECISION "Visual stage bundle 10".

**Visual reference:** none.

**Observable acceptance:** none on screen. For the backup of an account with 36 projects the client gets that number, the five titles edited last and their dates.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, "What a backup holds": a daily and a pre-restore file, one of an older format, empty, oversized, cut off, no JSON, gone, changed; items in Trash, archived and built-in left out, equal times; another account's name in every form, a guest's token, an expired one; nothing written in `backup_status`, `restore_staging` or the store; no title in the log; its time and memory on the limit-sized account; the other modes' suites unchanged and green. On the local function with real files, then the hosted gateway at the close.

**Commit message:** `feat(backup): the function tells what a backup holds`.

### Task 428: [ ] The backups of an account that was a guest, and of a run that stopped halfway

**Files and actions:**
- A new migration: `internal.backup_targets()` gives the later of the user's creation and its first identity's other than email, so that `dispatch_backup_summary()` counts the 36 hours from the day the guest became an account (flow review, G5).
- The same migration and `supabase/functions/_shared/run.ts` with its tests: a run records its upload when it happens, so that one that fails afterwards leaves no older fingerprint behind (Phase 62 mi-2; SCHEMA Account backup, Status). SCHEMA Backup functions, and the `service_role` list with its catalog test and `database.types.ts` if a function is added. The deployed function's calls keep working on the new schema.
- `supabase/tests/`: the suites of the dispatch and of the runs; the dates of Task 297's cases no longer lean on the current UTC day (Phase 62 mi-3). `Issues_Deferred.md`.

**Dependencies:** this phase's lifecycle gate; after 409 by order, since both change the function.

**Needs of the user:** nothing.

**Authority:** SCHEMA Backup functions, Account backup (Status, Retention); CLAUDE.md §Workflow Backup; PLANNING_STANDARD §6 (Edge outcomes, SQL function checklist); Phase 62 mi-2 and mi-3.

**Visual reference:** none.

**Observable acceptance:** none on screen. An account that was a guest for five days and has no backup 36 hours after it became one raises the owner's alert once.

**Verification:** the full gate; the cases of PLANNING_STANDARD §5.2, Phase 80, "Backups of an account that was a guest": a guest of 5 days and of 30 hours before the summary, an ordinary account, two identities, one linked later; a run that uploads and then fails at `identity.json`, at the listing and at the pruning, after which a card moved there and back is not `unchanged`; the deployed function against the new schema and the new one's calls; the other backup suites unchanged and green; the suite run with the clock at 23:59 UTC. The `expert` review.

**Commit message:** `fix(backup): an account that was a guest is watched from the day it became one`.

## Phase 81 — The state screens, the narrow and the wide window, the path

App lane, branch `phase-81/state-screens`, after Phase 73. Every screen that stands in the app's place has one frame and speaks the device's language, an error and an unknown address have one too, a phone's visitor sees what Grid is, cards grow on a large screen, and the path's current project has its menu. 35 scenes (PROMOTION_MAP §3.11), 34 of them compared. No migration.

**Task order:** 410 → 411 → 412 → 413; 414, 415 and 416 after 412 in any order. Seven tasks; the first two have no new look. Six user visual judgments planned (412: 2, 413 to 416: 1 each), 34 comparisons (412: 13, 413: 5, 414: 12, 415: 2, 416: 2).

### Shared rules for every Phase 81 task

- **Gates, database, look, copy:** as Phase 73's shared rules.
- **Behavior stays:** when a screen shows, in which order, what its buttons do and what is sent is as today (SPEC App-level screens); a task that finds it must change stops and asks.
- **Reused, not built again:** `status-icon.tsx`, the button and balloon parts, `use-display-delay.ts`, `use-inert-body.ts`, the tooltip of a cut title, the menu parts.
- **Forced states** (Task 410) bring up what cannot be made by hand, in development alone. A forced screen sends nothing.
- **Kept differences**, known before the first comparison: no `도움말` on the rail; `unav-plus` without its menu, as Phase 70 settled it; general icons for GitHub and Google (R22); dates that follow the seed; the narrow picture, which is taken from the app; the language's name under the narrow button.
- **Production:** no migration, so the merge is the deploy. After it, a short check: an unknown address; the narrow window on a real phone with 링크 공유 and the language; the path's menu with an archive and its 되돌리기; no console error.

### Task 410: [ ] The state screens speak both languages, and can be called up

**Files and actions:**
- `src/lib/copy/states.ts` (new, with tests), out of `feedback.ts`: every row of SPEC App-level screens, Narrow window and the unavailable Grid in Korean and English (상태-1 to 3, 8, 12 to 30 and 48, which is the deleted account's button alone; 좁은창-2 to 6, 20, 21), by the English copy rule. `app-frame.tsx`, `grid-unavailable.tsx` read it; the tab title is unchanged.
- `src/lib/auth/forced-entry-state.ts` (new), `state-switch.ts`, `state-switch-panel.tsx` and tests: each entry state with each reason and variant can be forced; nothing of it in the production bundle.
- `scripts/visual-compare/maps/states.json` (new), `plan.ts`, `maps/README.md`: the 35 scenes with their sizes and forced states.
- `ko-copy.tsv`, `copy-table.test.ts`.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** nothing.

**Authority:** SPEC Copy and Localization, State screens (Language), App-level screens, Development state switch; PLANNING_STANDARD §5.4; Korean-first DECISION.

**Visual reference:** none; today's look with the settled words.

**Observable acceptance:** with the device in Korean a load that fails says Grid를 불러오지 못했어요 with 재시도, in English its English pair; the account's expired screen has no reason line.

**Verification:** gate; tests of each state, reason and variant in both languages; no English literal left in the two files; a language changed while a screen stands; the production bundle searched for the switch's marker; the comparison tool run once on every scene, its differences listed for 412 to 416, none closed here; the agent's isolated-browser check of each forced state at 1920×960 and 1024×640 for overflow.

**Commit message:** `feat(states): the screens in the app's place speak the device's language`.

### Task 411: [ ] An error and an unknown address have a screen

**Files and actions:**
- **The app gets a route group of its own:** `src/app/(app)/layout.tsx` (new) holds what `Providers` mounts for the app (the frame with its entry, the windows, the toasts), and `(grid)/`, `calendar/`, `trash/` and `dev/` move into it, with only their import paths changed; the development state switch goes into the group too; the root layout keeps `<html>`, the fonts, the themes and the language. The addresses stay.
- `src/app/not-found.tsx` (new): outside the group, so that no entry runs and no guest is made; in a narrow window it stands itself, as the error screen does. Both set the tab title.
- `src/app/error.tsx` (new): at the root, above the group's layout, so that an error anywhere in the app, its windows and the rail included, takes the whole app away with its keys; none inside the group. `src/app/global-error.tsx` (new) for the root layout, with its own `<html>` and styles; when the language cannot be read it is Korean.
- All three in today's frame with 상태-26 to 30, with tests. Read the guide of the installed Next.js first (`node_modules/next/dist/docs/`); if it does not behave so, stop and show another way.
- SPEC Routes and Key File Paths, CLAUDE.md Key Paths, and the tasks of this plan that are still open: the moved paths.

**Dependencies:** Task 410.

**Needs of the user:** nothing; the look comes with 412.

**Authority:** SPEC State screens (Two new screens), Routes; CLAUDE.md Rules 1 and 3.

**Visual reference:** none here.

**Observable acceptance:** `/nothing-here` says 없는 페이지예요, 홈으로 가기 leads Home; a page that throws says 문제가 생겼어요 and 새로고침 loads it again, in place of Next.js's own English page.

**Verification:** gate; an error thrown while drawing in a page, in the Grid's layout, in the sidebar, in the task window, in the launcher, in the root layout and in an effect, after which Cmd+K, `Esc` and the toasts do nothing; every address of today, with Back, Forward and `?bit=`, before and after the move, and no second mount of the frame between the Grid, the Calendar and Trash; the catalog's toasts and the scenes of `/dev/parts/sidebar` as before; one that comes back after 새로고침; an unknown address with a session, without one (no anonymous sign-in sent), with an expired one, in a narrow window; `/grid/<unknown>`, which stays the unavailable Grid; on the production build, since development draws its own overlay; the HTTP status 404; the focus on the button; both languages, and no stored language.

**Commit message:** `feat(states): an error and an unknown address have a screen of ours`.

### Task 412: [ ] One frame for the state screens

**Files and actions:**
- `src/components/layout/state-screen.tsx` (new) in place of `screen-block.tsx` and the `Screen` of `app-frame.tsx`; `grid-unavailable.tsx`, the three files of 411, the loading screen, the Turnstile host's place; `parts.css`, `globals.css`; specimens in the catalog.
- `grid-unavailable.tsx`: its focus rule is done only once the button has the focus (Phase 51 mi-4).
- `scripts/visual-compare/maps/states.json`; `Issues_Deferred.md`.

**Dependencies:** Tasks 410 and 411.

**Needs of the user:** two looks: the frame; the unavailable Grid with the toasts that only inform.

**Authority:** SPEC State screens, App-level screens, Toasts; DESIGN_TOKENS "Parts (Phases 81 and 82)"; Phase 51 mi-4.

**Visual reference:** grid-final-board@d32fc5f — stage 1: `#/states/default/loading`, `security`, `load-net`, `load-other`, `guest-turnstile`, `guest-rate`, `deleted`, `cand-error`, `cand-404`; stage 2: `unav`, `unav-plus`, `toast-offline`, `toast-rollback` = 13 × 1 × 1 (1920×960) = 13 comparisons.
Copy: as Task 410 · Tokens: as above · Behavior: SPEC App-level screens.

**Observable acceptance:** loading, a failed load and a deleted account stand in one frame on the faint cells, each with its icon, and the first button has the focus.

**Verification:** gate; the comparison tool before each stage; tests of the focus on every screen, of a loading that ends within the delay, of the widget's place while the screen changes under it; twenty loads of the unavailable Grid right after a seed, the focus on 홈으로 가기 each time, and with the idea window, the launcher and a menu open over it; the mounted app and its `inert` layers as before; the agent's isolated-browser checks at 1920×960, 1024×640; forced-colours mode; reduced motion; both languages; the user's stage judgments.

**Commit message:** `feat(states): one frame for the screens in the app's place`.

### Task 413: [ ] The expired screens, the sign-in buttons and the privacy balloon

**Files and actions:**
- `src/components/shared/sign-in-buttons.tsx`, `privacy-note.tsx` (new, with tests): the two buttons with their waiting state, and the small text with its balloon (계정-8, 9, 14, 42, 46, 53), for these screens and for Task 423.
- `app-frame.tsx`: the two expired screens, 280px wide, in the order that SPEC names; `public/privacy.html` is unchanged.
- `parts.css`, the catalog, `maps/states.json`, `ko-copy.tsv`, `copy-table.test.ts`.

**Dependencies:** Task 412.

**Needs of the user:** one look, with the names for assistive technology.

**Authority:** SPEC State screens, Account window (개인정보 처리방침), Session expiry; DESIGN_TOKENS as Task 412; Korean-first DECISION (2026-12-04).

**Visual reference:** grid-final-board@d32fc5f — `#/states/default/exp-account`, `exp-info-hover`, `exp-info-open`, `exp-info-key`, `exp-guest` = 5 comparisons.
Copy: as above · Behavior: SPEC Session expiry.

**Observable acceptance:** an account whose sign-in ended sees GitHub, Google and 게스트로 계속 under each other with the focus on GitHub; 개인정보 처리방침 opens its balloon by `Enter`, and `Esc` closes it alone.

**Verification:** gate; the comparison tool; tests of each button, a second press, a start that fails, a return without an answer, which brings this screen back; the balloon by pointer, press, key and touch, not by the focus alone, at the window's edge and at 1024×640; forced-colours mode; both languages; the user's stage judgment.

**Commit message:** `feat(states): the expired screens with their buttons and the privacy note`.

### Task 414: [ ] The narrow window says what Grid is

**Files and actions:**
- `src/components/layout/narrow-notice.tsx` (new, with tests), out of `app-frame.tsx`; `src/lib/share-link.ts` (new, pure but for its two browser calls, with tests): sharing, copying, and the address shown when neither works.
- `public/narrow/` (new): the picture in Korean and English, taken from the app with the board's data by a script kept in `scripts/`, so that it can be taken again before the link (PROMOTION_MAP §3.15).
- `parts.css`, the catalog, `maps/states.json`.

**Dependencies:** Task 412.

**Needs of the user:** one look, also on their own phone if they like.

**Authority:** SPEC State screens (The narrow window), Account entry (1), Copy and Localization; DESIGN_TOKENS as Task 412; mockup DECISION (2026-11-17).

**Visual reference:** grid-final-board@d32fc5f — `#/narrow/default/pic`, `pic-shared`, `pic-copied` at 360, 390, 768 and 900 = 12 comparisons; the language by eye: proposal `#/options/b9-lang/narrow`.
Copy: 좁은창-2 to 6, 20, 21 · Behavior: SPEC State screens.

**Observable acceptance:** at 390px Grid's picture, its sentence and 링크 공유 stand over the app; 링크 공유 opens the phone's sheet or says 복사했어요; English changes all of it on the spot; widening the window brings the app back with its draft.

**Verification:** gate; the comparison tool; tests of sharing done, closed, refused, missing, and copying done, refused, missing; the address is Home's, never an item's; no guest made while narrow; the keys, the `inert` app, the Turnstile host and a dialog under the notice as before; a change of the language under an open dialog; the picture's weight in the ledger and its text for assistive technology; 320px and a low window without a cut; a press area of 44px; touch; forced-colours mode; reduced motion; the user's stage judgment.

**Commit message:** `feat(states): a narrow window shows what Grid is and shares its address`.

### Task 415: [ ] Cards grow in a large cell

**Files and actions:**
- `src/app/globals.css` (`@container grid-cell`), `parts.css` and tests: the wide form by DESIGN_TOKENS Responsive Grid Node Tokens.
- `maps/states.json`: both scenes at 2560.

**Dependencies:** this phase's lifecycle gate; after 412 by order.

**Needs of the user:** one look, in a picture at full size, since their screen is narrower.

**Authority:** DESIGN_TOKENS Responsive Grid Node Tokens (A wide form); SPEC Grid cards; mockup DECISION (2026-11-17).

**Visual reference:** grid-final-board@d32fc5f — `#/grid/default/home-w2560`, `project-w2560` = 2 comparisons.

**Observable acceptance:** in a window 2560px wide a project's drawing and name are 1.25 times as large, a task covers as many cells as before, the sidebar is unchanged.

**Verification:** gate; the comparison tool; cells of 119 and 120px, and of 120px with 89 and 90px of height; the quick-add field, a card being dragged, a cut title and its tooltip, NEW, the deadline mark, the hover `+` in the wide form; the earlier grid scenes at 1920 and below unchanged (re-run, 0 new differences); a browser zoom of 50 %; the user's stage judgment.

**Commit message:** `feat(grid): cards grow in a large cell`.

### Task 416: [ ] The path's current project has its menu

**Files and actions:**
- `breadcrumbs.tsx`, `use-breadcrumb-reveal.ts` and tests: the current place as a button with icon, name and `▾`, its menu by the card's owner without 열기, the path held while it is open, one level up after an archive or a trash, by Phase 70 Task 333's and Phase 73 Task 342's way.
- `src/lib/menus/item-menu.ts`: the surface without 열기; the path's words in the device's language (Home's name, its label).
- `parts.css`, the catalog, `maps/states.json`, `ko-copy.tsv`, `copy-table.test.ts`.

**Dependencies:** Task 412 by order.

**Needs of the user:** one look at what was chosen on a sketch, with the names for assistive technology.

**Authority:** SPEC The path's current project, Breadcrumb reveal and Home button, Item menus and Grid keyboard, Archiving a project, Move to Trash and Undo; CLAUDE.md Rule 2; DECISION "The path's deadline and menu".

**Visual reference:** grid-final-board@d32fc5f — `#/grid/default/project-crumb`, `project-crumb-drag` = 2 comparisons, for the path around it; the button and `▾` are shown to the user as a proposal at the stage.

**Observable acceptance:** inside 캠핑 a press on its name in the path opens 편집, 즐겨찾기에 추가, 아카이브로 이동, 휴지통으로 이동; 아카이브로 이동 leads to the place above with the toast, and 되돌리기 brings 캠핑 back.

**Verification:** gate; the comparison tool; tests of each row, answered, refused, unknown and offline; the place above for a project on Home and at each depth; the same project renamed, archived or trashed in another tab while the menu is open; the path folding, held, dragged over; `Esc` in order with a window, the date's small window and a drag; `Tab`, the menu key, Shift+F10, right-click, touch; a name of 100 characters beside six places, its tooltip; the deadline chip and a cleared date beside it; the earlier path and toast tests unchanged; 1920×960 and 1024×640; forced-colours mode; both languages; the user's stage judgment.

**Commit message:** `feat(path): the current project has its menu in the path`.

## Phase 82 — The account

App lane, branch `phase-82/account`, after Phases 74, 80 and 81. One window holds the account with its backup, the restore, the deletion and the language; a guest's window leads to an account that keeps the guest's items. 44 scenes (PROMOTION_MAP §3.11), 42 of them compared. No migration; one setting of the auth server.

**Task order:** 417 → 418 → 419 → 420 → 421 → 422 → 423 → 424 → 425 → 429 → 426, each waiting for the one before: 421 takes the last reader of a width that 420 leaves, 423 the file that 421 leaves; 422 leans on 419 alone. Eleven tasks (429 was a part of 425, too large for one session: flow review, 2027-01-01); 417, 418 and 425 have no new look. Seven user visual judgments planned (419 to 424 and 429: 1 each, 426 in the look of 429), 42 comparisons (419: 14, 420: 9, 421: 4, 422: 8, 423: 7).

### Shared rules for every Phase 82 task

- **Gates, database, look, copy:** as Phase 73's shared rules; the first local database in Tasks 429 and 426 as "Lanes and phase waits" says.
- **Every rule of backup, restore and deletion stays** (SPEC Account backup; PLANNING_STANDARD §6, Edge outcomes): what is sent, when, and what an answer means. The suites of today's two windows are moved, not rewritten; a case that goes is named with its reason.
- **Reused, not built again:** `backup-controller.ts`, `restore-controller.ts`, `backup-slot.ts`, `forced-backup.ts`, `pendingButton`, `useOpening()`, `useHeldWhileClosing()`, `swallowSecondPress()`, `question-list.tsx`, the sign-in buttons and the balloon (413), `format-date.ts`.
- **Kept differences**, known before the first comparison: `dot-red` and `dot-yellow` are not compared (the marks of Phase 70); the two questions by the proposal; daily rows without a time; the language line under the window's older end; general icons for GitHub and Google (R22).
- **Production close:** no migration. With the user, before the merge: manual linking is turned on in the auth server's settings (the owner, in the dashboard; the ledger records when), which the deployed code does not notice; then the hosted server is asked once, as a guest, for the address of a link, which is not followed. After the merge: an account's window with a manual backup, a backup's list and its question, closed without a restore; and the sign-ins of PLANNING_STANDARD §5.2, Phase 82,
  on production: a fresh guest with one made task becomes the account of an identity that the user names, and keeps the task; a fresh guest meets that account again, answers 게스트로 계속 and then enters it. Which account this may be, and whether it is deleted afterwards, the user says before. If it fails the code goes back to the merge before, and only when that is deployed the setting is turned off: the other way round every guest's sign-in would fail. Without 425, 429 and 426 the setting and these sign-ins go.

### Task 417: [ ] The account's words in both languages, and its states to call up

**Files and actions:**
- `src/lib/copy/account.ts` (new, with tests), out of `feedback.ts`: 계정-1 to 11, 14 to 46, 48, 53 to 55 and 상태-5 to 7, 9 to 11, 31 to 37 in Korean and English, with `formatBackupTime()` and `formatBackupDate()` on `format-date.ts`. `account-modal.tsx`, `backup-dialog.tsx`, `deletion-grace-dialog.tsx`, `restoring-screen.tsx`, `account-button.tsx` read it. Until Task 429 the guest's sentence keeps today's meaning (계정-12, with 게스트 in place of 손님) on this branch alone, since 계정-11 is not true yet.
- `state-switch.ts`, its panel, `forced-backup.ts`: what 42 scenes need and cannot be made by hand.
- `scripts/visual-compare/maps/account.json` (new); `ko-copy.tsv`, `copy-table.test.ts`.

**Dependencies:** this phase's lifecycle gate.

**Needs of the user:** the five names for assistive technology in the morning (계정-42 to 46 as far as 413 left them, 상태-44, 45).

**Authority:** SPEC Copy and Localization, Feedback copy, Account backup; Korean-first DECISION ("Restore list", 2026-12-12).

**Visual reference:** none; today's look with the settled words.

**Observable acceptance:** the account's window, its backup and the deletion speak Korean; a daily backup is 11월 16일 (월), one saved before a restore 11월 14일 (토) 오후 9:41 with 복원 전 저장.

**Verification:** gate; tests of every sentence in both languages with dates over midnight, a new year, 오전 and 오후, two time zones; no English literal left in the five files; the older suites green with the new words alone changed; the comparison tool run once on every scene, its differences listed for the later tasks; the production bundle searched for the switch's marker.

**Commit message:** `feat(account): the account's windows speak the device's language`.

### Task 418: [ ] The deletion outlives its window, and the focus stays

**Files and actions:**
- `src/lib/auth/account-deletion.ts` (new, with tests): one owner of the deletion's request outside the window: pending for every rail, a second press does nothing, a failure shown by the window or, when it is gone, by a toast (계정-61; Phase 70 mi-8).
- `account-modal.tsx`, `backup-dialog.tsx` and tests: every waiting button by `pendingButton` (Phase 60 mi-34); after a failed deletion and a restore that failed while its window faded, the focus is on the button that asked (Phase 70 mi-12); `data-presentation-toggle`, and 열기 and the browser's Forward close them first, as the theme window does (Phase 70 mi-11).
- `feedback.ts` or `account.ts`, `Issues_Deferred.md`.

**Dependencies:** Task 417.

**Needs of the user:** nothing.

**Authority:** SPEC Account window (the last five points), Account backup (One step back at a time; When the page changes), Toasts; Phase 60 mi-34, Phase 70 mi-8, mi-11 and mi-12.

**Visual reference:** none; the toast is the part as it is.

**Observable acceptance:** 계정 삭제 pressed and the page changed from the Calendar to Trash: a failure says 계정을 삭제하지 못했어요; meanwhile the button on the new page does nothing.

**Verification:** gate; tests of the deletion answered, refused, unknown, late, with its window open, closed, on another page and in a second tab, and of an account left meanwhile; each waiting button's focus after success and failure; 열기 of a toast, Forward and Back with each step open; a row draft of the Ideas page kept without a save; the older suites of both windows; the agent's isolated-browser checks with injected outcomes, by pointer and key, on the production build for Back and Forward.

**Commit message:** `fix(account): a deletion is always answered, and no wait takes the focus`.

### Task 419: [ ] One window for the account and its backup

**Files and actions:**
- `src/components/account/account-window.tsx`, `account-steps.ts` (pure), `backup-section.tsx` (new, with tests), out of `account-modal.tsx` and `backup-dialog.tsx`: the window with its steps, the head, 백업 with its one line, the note, 계정 삭제 and 로그아웃. The steps of the list, the restore and the deletion stand in it in today's look until 420 and 421; the guest's variant until 423.
- `account-button.tsx`: one window to open, and the way back from a restore into it.
- `parts.css`, the catalog, `maps/account.json`; `Issues_Deferred.md` (Phase 48 mi-1: its close is done; the neumorphism buttons stay with phase 16).

**Dependencies:** Task 418.

**Needs of the user:** one look at the window with its line in every state.

**Authority:** SPEC Account window, Account backup; DESIGN_TOKENS "Parts (Phases 81 and 82)"; mockup DECISION bundle 10.

**Visual reference:** grid-final-board@d32fc5f — `#/account/default/signed`, `bk-checking`, `bk-running`, `bk-yellow`, `bk-gray`, `bk-red-large`, `bk-red-other`, `bk-readfail`, `bk-pressing`, `bk-unchanged`, `bk-ratelimited`, `bk-notstarted`, `bk-finishing`, `key-focus` = 14 comparisons.
Copy: as Task 417 · Behavior: SPEC Account backup.

**Observable acceptance:** the account's entry opens one window with the name, the backup's line, 복원… and 지금 백업; 지금 백업 answers in that line; the title and the `×` stay where they are while a step changes the height.

**Verification:** gate; the comparison tool; the moved suites of both windows; one status read when an account's window opens and none for a guest; each step entered and left by its way back, `Esc`, `×`, a held key, a double click, a change of the page; a run that ends while the window is closed, a run of another tab; a restore that changed nothing comes back into the window with its reason, once; the badge of the rail and the line never contradict each other; a name of 100 characters, no name, no email; 1920×960, 1024×640 and a height of 600 with the longest step; forced-colours mode; reduced motion; both languages; the user's stage judgment.

**Commit message:** `feat(account): one window for the account and its backup`.

### Task 420: [ ] The list of backups, and what a backup holds

**Files and actions:**
- `src/components/account/backup-list.tsx`, `restore-question.tsx`, `use-backup-contents.ts` (new, with tests), out of `backup-dialog.tsx`, which goes with its last part: the list, and the question with its bold date, the five items and the numbers from Task 409.
- `parts.css`, the catalog, `maps/account.json`; `Issues_Deferred.md` (Phase 56 mi-2: Default done, retro-mac with phase 15).

**Dependencies:** Task 419; Task 409. If 409 should be late, the window goes out without the list (user, 2027-01-01).

**Needs of the user:** one look.

**Authority:** SPEC Account window (The list of backups; The restore's question), Account backup (Restore), Question windows; SCHEMA Account backup; DESIGN_TOKENS as Task 419, "Parts (Phase 74, the questions)"; DECISION "Visual stage bundle 10".

**Visual reference:** grid-final-board@d32fc5f — `#/account/default/rs-list`, `rs-loading`, `rs-failed`, `rs-empty`, `rs-confirm`, `rs-changed`, `rs-unsupported`, `rs-notapplied`, `rs-ratelimited` = 9 comparisons; by eye and before `rs-confirm`: proposal `#/options/b9-account/restore`.
Copy: 계정-16, 31 to 38, 54, 55, 63, 64 · Behavior: SPEC Account backup.

**Observable acceptance:** a press on 11월 14일 (토) asks with that date in bold and names 홈페이지 문구 쓰기 and four more; 복원 can be pressed before they are there; without an answer the window asks without them.

**Verification:** gate; the comparison tool; the moved suites of the restore; the contents late, failed, changed, of an old format, of a backup left meanwhile (its answer is not shown for another one), asked once for each opening; the height while the list comes, without a jump of the buttons under the pointer; no item, fewer than five, a zero of a kind; long titles; 12 backups at 1024×640; a real restore there and back on the first local database by `pnpm check:restore` and by hand, under its hold file; forced-colours mode; reduced motion; both languages; the user's stage judgment.

**Commit message:** `feat(account): a restore shows what the backup holds`.

### Task 421: [ ] Deleting the account says what goes

**Files and actions:**
- `src/components/account/deletion-question.tsx` (new, with tests), out of `account-modal.tsx`: the question with its four numbers; `src/lib/utils/account-counts.ts` (new, pure, with tests).
- `alert-dialog.tsx`, `globals.css`: the width of 480px that Task 379 left goes with its last reader.
- `parts.css`, the catalog, `maps/account.json`.

**Dependencies:** Tasks 419 and 420.

**Needs of the user:** one look.

**Authority:** SPEC Account window (The deletion's question; A deletion outlives the window), Deletion-grace dialog, Question windows; DESIGN_TOKENS as Task 420; DECISION "Visual stage bundle 10".

**Visual reference:** grid-final-board@d32fc5f — `#/account/default/del-confirm`, `del-busy`, `del-fail`, `del-done` = 4 comparisons; by eye and before `del-confirm`: proposal `#/options/b9-account/delete`.
Copy: 계정-1, 3, 17, 18, 39, 40, 61 · Behavior: SPEC Account window.

**Observable acceptance:** 계정 삭제 names 38 projects, 214 tasks, 7 ideas and 11 backups and waits for the red button; 취소 has the focus.

**Verification:** gate; the comparison tool; the numbers against the snapshot with items in Trash, archived and built-in ones, and a zero of a kind; the number of backups known, not yet, failed; the moved suites of the deletion and those of 418; no user of the width left; a deletion on the second local database, with its sign-in again within the grace period; forced-colours mode; both languages; the user's stage judgment.

**Commit message:** `feat(account): the question about a deletion says what goes`.

### Task 422: [ ] The grace period and the restoring screen in the new look

**Files and actions:**
- `deletion-grace-dialog.tsx`, `restoring-screen.tsx`, `parts.css`, `globals.css` and tests: the look; the last `scratch-trash-dialog` classes that the account's files used go if nothing else reads them.
- the catalog, `maps/account.json`.

**Dependencies:** Task 419.

**Needs of the user:** one look.

**Authority:** SPEC Deletion-grace dialog, Account backup (Restoring screen, Way out), Account window; DESIGN_TOKENS as Task 419.

**Visual reference:** grid-final-board@d32fc5f — `#/states/default/grace`, `grace-zero`, `grace-busy`, `grace-fail`, `restoring`, `restoring-other`, `restoring-lost`, `restoring-lost-fail` = 8 comparisons.
Copy: 상태-5 to 7, 9 to 11, 31 to 37, 44, 45 · Behavior: unchanged.

**Observable acceptance:** signing in to an account that will be deleted shows until when it can be cancelled, with the day and the time, and the time left in a box that keeps its height at zero.

**Verification:** gate; the comparison tool; the older suites unchanged but for words and roles; the count over midnight, at zero, with a wrong device clock; the keys that reach nothing under them; another tab; forced-colours mode; reduced motion; 1024×640; both languages; the user's stage judgment.

**Commit message:** `feat(account): the grace period and the restoring screen in the new look`.

### Task 423: [ ] The guest's window

**Before it starts** the session asks the user once whether the direction for the way of a first sign-up is there (PROMOTION_MAP §3.15). If it is, this task is written anew first; if not, it is built as the board draws it.

**Files and actions:**
- `src/components/account/guest-window.tsx` (new, with tests) in place of the guest's variant of `account-modal.tsx`, which goes: the title, one sentence, the buttons and the balloon of Task 413, the line of a sign-in that did not complete.
- `parts.css`, the catalog, `maps/account.json`.

**Dependencies:** Tasks 419 and 421.

**Needs of the user:** the answer above, and one look.

**Authority:** SPEC Account window (A guest; 개인정보 처리방침), Account icon and modal (the return from a provider); DESIGN_TOKENS as Task 419; Korean-first DECISION (2026-12-04).

**Visual reference:** grid-final-board@d32fc5f — `#/account/default/guest`, `guest-info-hover`, `guest-info-open`, `guest-info-focus`, `guest-info-key`, `guest-leaving`, `guest-error` = 7 comparisons.
Copy: 계정-8 to 11, 14, 41, 42, 46, 53 (the sentence by Task 429; until then the one of Task 417 in its place, a kept difference) · Behavior: as today.

**Observable acceptance:** a guest's entry opens 게스트로 둘러보는 중이에요 with GitHub above Google; a press shows that it is on its way; a return without an answer opens the window again with its line.

**Verification:** gate; the comparison tool; the moved suites of the guest's variant; the return with an error, without one, by Back from the browser's cache, while the window is narrow; a start that fails; the balloon as in 413; no way to a backup; 1024×640; forced-colours mode; both languages with the longer sentence; the user's stage judgment.

**Commit message:** `feat(account): the guest's window`.

### Task 424: [ ] The language can be changed

**Files and actions:**
- `src/components/account/language-line.tsx` (new, with tests) in both windows: a globe, the segmented choice, its name 언어 (계정-62); the narrow notice's text of Task 414 shares its owner.
- `src/stores/locale-store.ts` only if needed; `state-switch-panel.tsx`: the development switch goes; `parts.css`, the catalog.
- SPEC Copy and Localization: the interim statements about the switch go.

**Dependencies:** Tasks 419 and 423.

**Needs of the user:** one look.

**Authority:** SPEC Account window (The language), Copy and Localization, Architecture Decision 17; DECISION "Visual stage bundle 10" (4).

**Visual reference:** by eye: proposal `#/options/b9-lang/signed`, `guest`; no comparison.

**Observable acceptance:** English in the account's window turns the window, the rail and the page behind it into English at once, the window stays and the choice has the focus; after a reload it is still English.

**Verification:** gate; tests of the change in each step, with a backup running and a toast on screen; what is being written on each page is kept; a second tab takes it with its next load or at once, as the store does today; `<html lang>`; a screen that is not redrawn yet, listed by page; arrow keys and `Tab` in the choice; storage that refuses; no flash at the next load; 1024×640; forced-colours mode; the user's stage judgment.

**Commit message:** `feat(account): the language is changed in the account's window`.

### Task 425: [ ] What a sign-in from a guest means, without a screen

**Files and actions:**
- `src/lib/auth/guest-sign-in.ts` (new, pure, with tests): which trip this was and what its answer means: linked, has an account, not completed. The marker in `sessionStorage` holds the trip, the provider and whether the visitor was asked.
- `src/lib/auth/session.ts` and tests: `signInFromGuest()` links (`linkIdentity()`); the return is judged by the above, after the one refresh of SPEC point 3; `enterExistingAccount()` is **one step of its own**, the second trip and what follows its return, so that Task 426 can put its check there; an account with items to lose is told as a state that waits for an answer; `demo_cleared` is handed on by the tab that got it;
  other tabs repeat entry when the kind of their user changed, compared with what each holds itself, also by `TOKEN_REFRESHED`; the name falls back to the newest identity's.
- `state-switch.ts`: each answer of each trip. No button calls any of it yet: the guest's window signs in as before until Task 429.

**Dependencies:** Tasks 407, 408 and 423.

**Needs of the user:** nothing.

**Authority:** SPEC Signing in from a guest (points 1 to 4, 6 and 7), Account entry, Session expiry; SCHEMA Demo items at the first sign-up; CLAUDE.md Rules 1 and 10; PLANNING_STANDARD §6 (A guest loses nothing unknowingly); DECISION "Visual stage bundle 10" with its measurements.

**Visual reference:** none.

**Observable acceptance:** none on screen; today's sign-ins are unchanged.

**Verification:** gate; a fake auth server that answers as measured on 2027-01-01 and as its source v2.197.0 says: each code in the query, in the hash and in both (`identity_already_exists` for another user and for the guest itself, `email_exists`, `email_not_confirmed`, a refusal, one not known); each trip cancelled, left by Back, closed, reloaded, with an older marker, on a narrow window; a link whose exchange failed and a tab closed before it, then pressed again: no question, the items right; the number late, failed, `null`, 0 and many; a refresh that fails; a lost answer of `ensure_account()` after the link;
  two tabs, with either one first at each step; a name from the identity alone; the older suites of entry, expiry and the return unchanged and green; the expired screens still sign in without linking; no token in a log or an address. An `expert` review of the sign-in flow.

**Commit message:** `feat(auth): what a sign-in from a guest means`.

### Task 429: [ ] A guest's items go along into the first account

**Files and actions:**
- `guest-window.tsx`: the buttons call `signInFromGuest()`, and the sentence becomes 계정-11.
- `src/components/account/two-ways-question.tsx` (new, with tests): 어느 쪽으로 계속할까요? with the number, or without; the toast of 계정-60, once.
- `account.ts`, `ko-copy.tsv`, `copy-table.test.ts` (계정-11, 56 to 60), `parts.css`, the catalog.

**Dependencies:** Task 425; manual linking on in the local auth servers (408).

**Needs of the user:** one look at the window; **their own sign-ins with GitHub and Google** on the first local database (the list in PLANNING_STANDARD §5.2, Phase 82, but for the account chosen the second time).

**Authority:** SPEC Signing in from a guest, Account window (A guest), Question windows, Toasts; DESIGN_TOKENS "Parts (Phases 81 and 82)"; PLANNING_STANDARD §6 (A guest loses nothing unknowingly); DECISION "Visual stage bundle 10".

**Visual reference:** by eye: proposal `#/options/b9-existing/b`.
Copy: as above, 상태-1 · Behavior: SPEC Signing in from a guest.

**Observable acceptance:** a guest who made 여권 사진 presses GitHub로 로그인 for the first time and comes back to the same Home with it, without the demo items nobody touched and with one toast; the next guest who does the same with that GitHub is asked 어느 쪽으로 계속할까요? and can stay.

**If it is left out** (the user's word alone; Tasks 425 and 426 then go too):
- **What the visitor meets:** the buttons sign in as today. Every sign-in opens that provider's own account, a new one empty, and the guest's items stay behind and are deleted 7 days after the last visit.
- **The guest's window must not say otherwise:** 계정-11 would be untrue. Its sentence says that the items are not moved, in words that the user approves then.
- **On the server** the functions of 407 and 408 stay without a caller and never clear anything, since no guest becomes an account. Manual linking stays off in production.
- **What changes with it, in one commit:** SPEC Signing in from a guest, Account window (A guest), Toasts use (3) and Question windows ("Two ways"); SCHEMA Account preparation ("From Phase 82"); CLAUDE.md Rule 1, Production (the auth server's setting) and Backup ("a guest that became an account"); `second-session.ts` in PLANNING_STANDARD's two rows of §6; the note in SPEC Account icon and modal; `config.toml`'s setting, by the next DB-lane phase; DESIGN_TOKENS ("The two ways"); PLANNING_STANDARD §5.2, Phase 82, and "A guest loses nothing unknowingly"; 계정-11 and 56 to 60, 65 and 66; the sign-ins of this phase's production close; DECISION; a row in `Issues_Deferred.md` with this text.

**Verification:** gate; tests of the window with a number, without, `Esc`, a second press, a reload while it asks, over a narrow window; the toast once, in one of two tabs, and not without a clearing; the agent's isolated-browser checks with every forced answer, by pointer, key and touch, at 1920×960 and 1024×640; forced-colours mode; both languages; then the user's sign-ins, each followed by a count of the items in the database: a new identity, with the account's name in the window; an existing account with and without items; the same email by the other provider. `/advise` is recommended while it waits for acceptance. The user's stage judgment.

**Commit message:** `feat(account): a guest becomes the account and keeps its items`.

### Task 426: [ ] An account never used is not entered unasked

Apart from Tasks 425 and 429 by the user's wish (2027-01-01): it can be left out while they stay.

**Files and actions:**
- `src/lib/auth/second-session.ts` (new, with tests): a second client with a storage key of its own in `sessionStorage` (`autoRefreshToken` and `detectSessionInUrl` off) completes the second trip beside the guest's session, asks `get_snapshot()` once and answers used, never used or unknown; then it hands its session over, or ends it at the auth server for this browser alone and forgets it. `eslint.config.mjs` names the file beside `session.ts`.
- `session.ts`: `enterExistingAccount()` takes it when there are items to lose. Nothing else of 425 changes.
- `two-ways-question.tsx`: its second use, 처음 쓰는 계정이에요 (계정-58, 59, 65, 66, 상태-1). `state-switch.ts`, the catalog, `copy-table.test.ts`.

**Dependencies:** Task 429.

**Needs of the user:** their own sign-ins with two Google accounts, one of them never used with the local Grid, together with those of 429 if they like.

**Authority:** SPEC Signing in from a guest (point 5); CLAUDE.md Rule 1; PLANNING_STANDARD §6 (A guest loses nothing unknowingly); DECISION "Visual stage bundle 10" (Another account chosen the second time).

**Visual reference:** the window of Task 429 in its second use, seen in the same look.

**Observable acceptance:** a guest with 여권 사진 answers 원래 계정으로 로그인 and then chooses a Google account that was never used: 처음 쓰는 계정이에요, and 게스트로 계속 leaves everything as it was. The unused account that was declined leaves a user without data on the server, which Task 427 cleans up after 7 days; until then, and for good without 427, a guest's items cannot go along into it.

**If it is left out** (the user's word alone; Tasks 425 and 429 stay as they are):
- **What the visitor meets:** whatever account is chosen the second time takes the guest's place at once. One that has data opens, as meant. **One never used opens as a new, empty account; the guest's items are gone, and no screen says that this is not the account they meant.** They were told once, in the window before, that the items cannot be seen again.
- **No way back:** the guest's session is no longer in the browser. Its rows stay on the server until the cleanup 7 days after the last visit, where nobody can reach them.
- **How often:** only for a guest with items of its own, who has an account already, goes on to it, and then picks another, unused account in Google's second chooser.
- **What changes with it, in one commit:** point 5 of SPEC goes but for what it says about leaving it out; the last clause of PLANNING_STANDARD's "A guest loses nothing unknowingly"; the second sign-in session in CLAUDE.md Rule 1, and `second-session.ts` in PLANNING_STANDARD's two rows and `eslint.config.mjs`; SPEC Question windows ("one who chose an account never used"); DESIGN_TOKENS ("The second window"); the case in PLANNING_STANDARD §5.2, Phase 82; 계정-65 and 66 and the second use of the window; DECISION; a row in `Issues_Deferred.md` with this text.

**Verification:** gate; tests of each answer: an account with data, empty but used, being deleted, never used, no answer, a late one, a refusal; the guest's session and its refresh untouched until the hand-over, also over its own expiry meanwhile; a reload, a closed tab, Back and a second tab at each point; nothing of the second session left in any storage after every end, and no token in a log; only one client refreshes; 새 계정으로 시작 enters without a third trip; with no items the check is not made; **the suites of Tasks 425 and 429 green with this task's code taken out** (tried once, not committed); then the user's sign-ins: an account used and one never used, chosen the second time. An `expert` review of the sign-in flow.

**Commit message:** `feat(account): an account never used is not entered unasked`.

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
| `copy` | `src/lib/copy/inbox-triage.ts`; `src/lib/copy/inbox-triage.test.ts` | 128, 138, 140, 141, 143, 144, 147, 148, 150, 151, 153, 154, 157, 160, 162, 210; Phase 78: 387 (moved to `ideas.ts`) |
| `global-theme` | `src/app/globals.css` | 129, 138, 140, 141, 143, 144, 147, 148, 150, 151, 153, 154, 157, 160, 162, 176A, 179A, 210, 211; THEMES; feedback lane 241, 243–248; 258 (R3 loop, BK-4 lamp); Phase 57: 279, 281, 282; Phase 61: 292 (the removed windows' width token), 294 (the empty cell under the pointer); Phase 64: 301, 302; Phase 65: 303, 304 (their tokens); Phase 67: 310, 311, 312, 313; Phase 68: 315, 322; Phase 70: 324, 332, 325, 329; Phase 73: 345, 348; Phase 76: 368, 378 (`globals.css`); Phase 74: 379; Phase 78: 388, 391 to 394; Phase 79: 396 to 401, 405; Phase 81: 412, 415; Phase 82: 419, 421, 422 |
| `triage-state` | `src/stores/triage-store.ts`; `src/stores/triage-store.test.ts` | 127, 130, 134, 141, 150, 161, 163, 209, 212, 250; Phase 61: 291 (the idea request); Phase 79: 405 |
| `triage-preferences` | `src/stores/triage-preferences-store.ts`; `src/stores/triage-preferences-store.test.ts` | 127, 130, 132, 250 |
| `breakdown-component` | `src/components/triage/breakdown-panel.tsx` | 132, 136, 137, 138, 139, 140, 142, 143, 145, 147, 148, 159, 160, 161, 162, 176A, 179A, 210, 211 (conditional); BREAKDOWN, ARCHIVE, 245, 233 (offline source); Phase 51: 253, 254; Phase 64: 306; Phase 73: 345; Phase 78: 384, 403, 387, 390, 392 |
| `breakdown-component-test` | `src/components/triage/breakdown-panel.test.tsx` | 101 plus every `breakdown-component` writer; Phase 51: 253, 254; Phase 64: 306; Phase 73: 345; Phase 78: 384, 403, 387, 390, 392 |
| `workspace-component` | `src/components/triage/triage-workspace.tsx` | 129, 136, 137, 139, 140, 141, 145, 149, 152, 155, 159, 160, 161, 163, 171A, 176A, 179A, 209 (handoff extraction), 210, 212; POOL, BREAKDOWN, STAGING, PLACE, ARCHIVE; 230 (orphan path), 245, 246; Phase 51: 253 (conditional), 254; Phase 61: 291 (the idea request); Phase 64: 306, 302 (the removal panel under an open window); Phase 73: 345; Phase 78: 385, 387, 390 to 394; Phase 79: 400, 401, 405 |
| `workspace-component-test` | `src/components/triage/triage-workspace.test.tsx` | 101 plus every `workspace-component` writer; 230, 245, 246; Phase 51: 253 (conditional), 254; Phase 55: 272; Phase 61: 291; Phase 64: 306, 302; Phase 73: 345; Phase 78: 385, 387, 390 to 394; Phase 79: 400, 401, 405 |
| `pool-component` | `src/components/triage/scratch-pool.tsx` | 130, 136, 141, 144, 161, 210, 212 (conditional); POOL; Phase 73: 345; Phase 78: 387, 390, 391 (replaced) |
| `pool-component-test` | `src/components/triage/scratch-pool.test.tsx` | 101 plus every `pool-component` writer; Phase 73: 345; Phase 78: 387, 390, 391 (replaced) |
| `staging-component` | `src/components/triage/staging-zone.tsx`; `src/components/triage/staging-zone.test.tsx` | 133, 142, 145, 146, 147, 148, 176A; STAGING, 246; Phase 78: 385, 387, 393 (replaced) |
| `drag-token` | `src/components/triage/triage-drag-token.tsx`; `src/components/triage/triage-drag-token.test.tsx` | 133, 142; STAGING; Phase 78: 393 |
| `explorer-component` | `src/components/triage/hierarchy-explorer.tsx` | 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272; Phase 67: 310 (the time), 311, 312 (only where a card's props change); Phase 78: 386, 387; Phase 79: 396, 398, 399 |
| `explorer-component-test` | `src/components/triage/hierarchy-explorer.test.tsx` | 101, 134, 149–158, 210; EXPLORER, PLACE, 247; Phase 51: 253; Phase 55: 272; Phase 64: 306; Phase 67: 310, 311, 312 (the cards' old looks); Phase 78: 386, 387; Phase 79: 396, 398, 399 |
| `explorer-results` | `src/components/triage/grid-explorer-search-results.tsx`; `src/components/triage/grid-explorer-search-results.test.tsx` | 151, 158, 171A (conditional); EXPLORER, PLACE, 247; Phase 78: 386, 387; Phase 79: 397 |
| `actual-node-card` | `src/components/grid/node-card.tsx` | 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251; Phase 55: 272; Phase 60: 287, 288, 289; Phase 67: 311, 312, 313; Phase 78: 387 (its words) |
| `actual-node-card-test` | `src/components/grid/node-card.test.tsx` | 101, 155, 156, 157, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 51: 251; Phase 60: 287, 288, 289; Phase 67: 311, 312, 313 |
| `actual-bit-card` | `src/components/grid/bit-card.tsx` | 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 55: 271, 272; Phase 60: 287, 288, 289; Phase 67: 310, 312, 313; Phase 78: 387 (its words) |
| `actual-bit-card-test` | `src/components/grid/bit-card.test.tsx` | 101, 155, 156, 157, 176, 179A; EXPLORER, PLACE only after their exact Q01 approval; 247 (Undo slot); Phase 60: 287, 288, 289; Phase 67: 310, 312, 313 |
| `theme-realization-test` | `src/components/triage/inbox-triage-theme-realization.test.tsx` | THEMES, 176A, 179A, 210, 211; 166 creates, later writers extend while preserving earlier assertions; 241, 245–247; Phase 57: 281, 282 remove the theme-only assertions of the parts they rebuild; Phase 78: 388 (removed) |
| `theme-transition-test` | `src/app/theme-transition.test.ts` | CONFORM, 241; Phase 57: 278 |
| `breakdown-hook` | `src/hooks/use-scratch-breakdowns.ts` | 132, 136, 137, 245, 232, 233; Phase 51: 254; Phase 64: 306; Phase 73: 345; Phase 78: 384, 403 |
| `breakdown-hook-test` | `src/hooks/use-scratch-breakdowns.test.tsx` | 101, 132, 136, 137, 245, 232, 233; Phase 51: 254; Phase 64: 306; Phase 73: 345; Phase 78: 384, 403 |
| `operation-lock` | `src/hooks/use-triage-operation-lock.ts` | 209; Phase 51: 254; Phase 78: 404 |
| `operation-lock-test` | `src/hooks/use-triage-operation-lock.test.tsx` | 136, 137, 139, 145, 152, 156, 161, 209; Phase 51: 254; Phase 78: 404 |
| `inbox-hook` | `src/hooks/use-inbox.ts` | 209, 212; Phase 79: 395, 405 |
| `inbox-hook-test` | `src/hooks/use-inbox.test.tsx` | 101, 130, 209, 212; Phase 79: 395, 405 |
| `candidate-hook` | `src/hooks/use-staged-candidates.ts`; `src/hooks/use-staged-candidates.test.tsx` | 131, 145, 146, 176A, 246, 230 (orphan path); Phase 78: 385 |
| `triage-dnd` | `src/hooks/use-dnd.ts`; `src/hooks/use-triage-dnd.test.ts` | 142, 145, 146, 149, 152, 163, 248, 249; Phase 51: 253, 254; Phase 78: 385, 390; Phase 79: 402 |
| `explorer-search-hook` | `src/hooks/use-grid-explorer-search.ts`; `src/hooks/use-grid-explorer-search.test.tsx` | 135, 151, 158, 171A; Phase 79: 395 |
| `placement-hook` | `src/hooks/use-triage-placement.ts`; `src/hooks/use-triage-placement.test.tsx` | 152, 153, 154, 161; Phase 78: 386; Phase 79: 398 |
| `newly-hook` | `src/hooks/use-triage-newly-placed.ts`; `src/hooks/use-triage-newly-placed.test.tsx` | 155, 156, 157, 158, 161, 209; Phase 78: 386; Phase 79: 395, 399 |
| `completion-hook` | `src/hooks/use-can-archive-scratch.ts` | 159, 160; Phase 73: 345 |
| `completion-hook-test` | `src/hooks/use-can-archive-scratch.test.ts` | 101, 159, 160; Phase 73: 345 |
| `archive-coordinator` | `src/hooks/use-archive-scratch.ts`; `src/hooks/use-archive-scratch.test.ts` | 161, 162, 171A; Phase 73: 345 |
| `runtime-fixture-test` | `src/components/layout/grid-runtime.test.tsx` | 101, 163; proposed P31-R01 only after Q03 repair approval; 244, 248, 249; Phase 51: 252, 253 (conditional); Phase 70: 324, 332, 326; Phase 81: 412, 416 |
| `saas-db-tests` | `supabase/tests/helpers/*`; `supabase/tests/coverage.db.test.ts` | 213, 216, then every task that adds a database function; Phases 52–54: 256, 257, 260, 261, 265; Phase 58: 283; Phase 62: 296, 297; Phase 63: 298; Phase 66: 307, 308; Phase 69: 319, 320; Phase 71: 330, 331; Phase 72: 335, 336, 337, 339, 340; Phase 77: 381, 382; Phase 80: 406, 407, 408, 427, 428 |
| `saas-zod` | `src/lib/db/schema.ts`; `src/lib/db/schema.test.ts`; `src/lib/db/boundary-cases.ts`; `src/lib/db/command-schemas.ts` (Inbox command schemas) | 214; 274; Phase 58: 284; Phase 69: 319 (two comments); Phase 71: 330 (the place of a Chunk); Phase 77: 381, 382 (`command-schemas.ts`) |
| `saas-snapshot` | `src/lib/db/snapshot-store.ts` and test | 217, 226, 227, 231, 233; 256 (parser test), 258 (`backup` value); Phase 66: 307 (a write over several records); Phase 70: 323 (an effect computed from the rows below it) |
| `saas-store` | `src/lib/db/supabase-store.ts` and test | 226, 227, 231, 232, 233, 249 (no-op removal); 274; Phase 58: 284; Phase 60: 286 (a restore's unknown outcome waits for the refetch); Phase 61: 291 (the offline toast's language), 292 (`searchAll()`); Phase 63: 299 (the parent extension); Phase 66: 307 (what is pulled, a Chunk's `ReportOption`, a dead branch); Phase 68: 322 (`deleteChunk`), 317 (`getChildDeadlineConflicts` removed), 316 (`reorderChunks`, its report); Phase 70: 323 (`setFavorite`, a trash and an archive of a Favorite); Phase 71: 330 (`updateChunk`); Phase 72: 335, 336 (two Undos, what a restore answers), 338 (verdicts, Empty Trash); Phase 73: 341 (`getArchivedItems`), 342 (a refused archive's reason), 344 (a completion told), 345, 346 (archive methods without a caller removed); Phase 74: 350 (`getTrashedItems`); Phase 75: 362 (`updateChunk()` with the rule of a place); Phase 77: 381 (two methods); Phase 78: 383 (the verdicts of the Inbox commands), 404 (the reconcile methods removed); Phase 79: 399 (an open owner) |
| `saas-datastore` | `src/lib/db/datastore.ts` | 226, 227, 228, 230; 249, 243 (development-only injection wrapper); 274; Phase 58: 284; Phase 61: 291 (`ReportOption`), 292 (the `searchAll()` result); Phase 63: 299 (the options of `createNode`, `createBit`, `updateNode`, `updateBit`); Phase 66: 307; Phase 68: 317 (the same removal), 316 (`reorderChunks`, its report); Phase 70: 323 (a comment); Phase 71: 330 (the place of `updateChunk`); Phase 72: 335, 336; Phase 73: 341, 345, 346; Phase 74: 350; Phase 75: 362; Phase 77: 381, 382; Phase 78: 383, 404 |
| `saas-dexie` | `src/lib/db/indexeddb.ts` | 226, 227, 230; 249 if Phase 46 has not removed the file |
| `saas-dnd` | `src/hooks/use-dnd.ts` | 227, 232; 248, 249; Phase 60: 286 (the built-in flag in `DragActiveItem`), 287 (no drag from a busy card), 288 (keyboard drag by `Space`); Phase 70: 332 (no delete target), 328; Phase 75: 363 (the Calendar's part leaves) |
| `saas-bit-detail` | `src/components/bit-detail/bit-detail-popup.tsx` | 227, 232; Phase 51: 252 (unavailable Bit); Phase 55: 271; Phase 60: 286 (Move to Trash), 287 (the title-focus intent), 290 (the window menu); Phase 61: 292 (focus on one step); Phase 65: 303 (the date picker it shares), 305 (the title-focus wish); Phase 68: 315, 316, 317, with `chunk-pool.tsx` and `chunk-item.tsx`; 321 (the date picker it shares); 322 (`parent-line.tsx`, `chunk-pool.tsx`); 334; Phase 75: 377 (`chunk-pool.tsx`); Phase 76: 366 (`parent-line.tsx`); Phase 79: 400 (no circle for an idea) |
| `saas-env-example` | `.env.local.example` | 213, 217, 236; 255 |
| `saas-session` | `src/lib/auth/session.ts` | 228, 235, 236, 238; 249 (stops passing the reserved block); 266 (cancel); Phase 80: 408 (an added key); Phase 82: 418, 425, 429, 426 |
| `saas-frame` | `src/components/layout/app-frame.tsx` and test | 228, 234, 235, 236, 238; Phase 51: 252 (shared screen block); 262 (restoring screen mount), 266 (deletion-grace dialog) |
| `saas-sidebar` | `src/components/layout/sidebar.tsx`; `src/components/layout/account-button.tsx` | 232 (kept toast in `sidebar.tsx`), 234, 235; 248 (Home button and order); Phase 51: 252 (disabled `+`); Phase 52: 258 (`Backup` button; app lane in parallel, so 258 merges `main` when it starts and the lane that merges second resolves the conflict); Phase 60: 286 (no delete target while a built-in card is dragged), 289 (the Pencil removed), 290 (the built-in menu); Phase 61: 292 (the launcher button, the `+`'s focus and held `Enter`); Phase 62: 296 (one look for the built-in entries); Phase 67: 310 (the Calendar's dot); Phase 70: 324, 332, 325, 326, 327, 333, 328, 329; Phase 73: 359 (the current place) |
| `saas-providers` | `src/app/providers.tsx` | 228, 232; 244 (Toaster position, colour, stack limit); Phase 61: 291 (the create dialogs' host), 292 (the launcher) |
| `aging-and-cards` | `src/components/grid/bit-card.tsx`, `node-card.tsx` and tests; `src/lib/utils/aging.ts`, `completion.ts` | Phase 55: 271, 272; Phase 67: 310 (`completion.ts`, `urgency.ts`, `aging.ts`, and `bit-card.tsx` for the time), 311, 312; Phase 73: 341 (`completion.ts`) |
| `node-type` | `src/lib/db/schema.ts` (`Node`) and every `Node` test factory | Phase 56: 274 adds `favoriteOrder`; Phase 55 tasks that add factories carry it after merging `main` |
| `feedback-copy` | `src/lib/copy/feedback.ts` | 228, 232, 235, 236, 238; 244 (creates it if first), 245; Phase 51: 252; 258, 262, 266; Phase 55: 267; Phase 56: 275 (if the daily entry line lives there); Phase 60: 285, 286, 290; Phase 61: 291, 295; Phase 64: 302; Phase 65: 303, 304, 305; Phase 67: 314; Phase 70: 323, 325, 326; Phase 73: 342, 343, 348; Phase 74: 351; Phase 75: 377, 363, 365; Phase 78: 384 (only if a row of the toasts stays there) |
| `saas-db-types` | `src/lib/db/database.types.ts` (generated) | 214 and every task that adds a migration; 256, 260, 265; 274; Phase 58: 283; Phase 63: 298; Phase 66: 307; Phase 71: 330; Phase 72: 335, 336; Phase 77: 381; Phase 80: 406, 407, 408 |
| `saas-supabase-config` | `supabase/config.toml`; `supabase/seed.sql` | 213, 229, 236; 255 (Vault and edge secrets from `.env.local`); 256 (`[db.vault]` removed, Vault entries by a local script); Phase 62: 296 (`seed.sql`); Phase 72: 339 (`seed.sql`); Phase 80: 408 (manual linking) |
| `inbox-copy-saas` | `src/lib/copy/inbox-triage.ts` | 227, 230 (orphan copy); 245, 246, 247; Phase 73: 345; Phase 78: 387 (moved to `ideas.ts`) |
| `saas-hooks` | the 17 hook files of Task 226 | 226, 227, 230; 245 (`use-scratch-breakdowns.ts`), 246 (`use-staged-candidates.ts`), after Phase 45; Phase 55: 271 (`use-global-urgency.ts`), 272 (the aging hook); Phase 67: 309, 310 (`use-global-urgency.ts`), 309 (`use-calendar-data.ts`); Phase 68: 316, 317 (the action hooks); Phase 75: 361 (`use-global-urgency.ts`, `use-calendar-data.ts`), 365 (`use-calendar-actions.ts`) |
| `state-switch` | the development state switch (feedback F30) | 243 creates it; 231, 233 extend it; 245–247 consume it; 258, 262, 266 extend it; Phase 57: 280 (the language switch in the panel); Phase 58: 284 (the injection wrapper); Phase 60: 286 (a `not_found` answer for the restore injections); Phase 66: 307 (the injection wrapper, if the new option needs it); Phase 70: 323 (`setFavorite` can be refused), 325 (the badge and the Calendar's level); Phase 72: 335, 336, 338; Phase 73: 345; Phase 75: 364; Phase 77: 381; Phase 78: 383, 404, 387; Phase 80: 409; Phase 81: 410; Phase 82: 417, 424 (the language switch goes), 425, 426 |
| `cross-lane` | `package.json`; `pnpm-lock.yaml`; `src/lib/constants.ts` | Phase 55: 268 (Next.js), 272 (aging thresholds) (Phase 56's 273, the CLI, removed 2026-12-12); earlier: 213, 217, 230, 239 (`APP_NAME`) and the feedback lane (243 `DISPLAY_DELAY_MS`, 248 `APP_NAME` and breadcrumb timings), which may run at the same time. Mutex rule 1 cannot serialize two worktrees; the lane that merges second resolves the conflict when it merges `main`; Phase 57: 277 (`playwright`), 279 (`pretendard`) |
| `feedback-status` | `src/components/feedback/*`; `src/hooks/use-display-delay.ts` and tests | 243 creates; 232 (group-3 loader), 245–248 consume; Phase 78: 404 |
| `color-theme` | `src/lib/color-themes.ts`; `src/stores/color-theme-store.ts` and test; `src/components/layout/color-theme-toggle.tsx`; `src/app/layout.tsx` | 241; 239 (`layout.tsx` metadata); Phase 57: 278 (with `color-theme-provider.tsx`, `src/app/providers.tsx`, `theme-toggle.tsx`, `sidebar.tsx`), 279 and 280 (`layout.tsx`: fonts, `lang`); Phase 70: 329 (`color-theme-toggle.tsx` replaced) |
| `grid-shell` | `src/components/layout/grid-runtime.tsx`; `src/components/layout/breadcrumbs.tsx`; `src/components/layout/breadcrumb-deadline.tsx`; `src/components/grid/grid-view.tsx`; `src/hooks/use-grid-actions.ts`; `src/lib/grid-dnd.ts` and their tests | 244 (`grid-runtime.tsx`), 248, 249, and any SaaS task that names one of them; Phase 51: 251 (`grid-view.tsx`), 252 (`grid-runtime.tsx`, `breadcrumbs.tsx` conditional), 253 (`grid-runtime.tsx`); Phase 55: 267, 270 (`grid-runtime.tsx`), 272 (`grid-view.tsx`); Phase 60: 286 (`grid-runtime.tsx`, `use-grid-actions.ts`, `grid-view.tsx` drag data), 287, 288 (`grid-view.tsx`, `grid-cell.tsx`), 289 (`grid-runtime.tsx`, `grid-cell.tsx`; edit mode removed with `edit-mode-store.ts`, `edit-mode-overlay.tsx`, `use-breadcrumb-reveal.ts`); Phase 61: 291 (`grid-runtime.tsx`, creates through the owner), 292 (`grid-runtime.tsx`), 294, 295 (`grid-view.tsx`, `grid-cell.tsx`, `use-breadcrumb-reveal.ts`); Phase 65: 305 (`grid-view.tsx`); Phase 67: 310 (`grid-view.tsx`, the time), 311, 312, 313 (`grid-view.tsx`, `grid-cell.tsx`), 313 (`grid-dnd.ts`, `grid-runtime.tsx`, with `src/hooks/use-dnd.ts`, which the Calendar and the Ideas page share); Phase 68: 321, 317 (`breadcrumb-deadline.tsx`); Phase 70: 324, 332, 326, 328; Phase 73: 359, 348 (`grid-runtime.tsx`), 359 (`breadcrumb-deadline.tsx`); Phase 81: 416 (`breadcrumbs.tsx`) |
| `toast-anchor` | `src/hooks/use-toast-anchor.ts` and test; `src/stores/toast-anchor-store.ts` | 244 creates; 248 extends; Phase 60: 285 (the Toast place setting); Phase 70: 324 (the rail's width); Phase 76: 376 |
| `toast-helper` | `src/lib/feedback/toast.tsx`, `src/lib/feedback/write-failure-toast.ts` and tests | Phase 57: 282; Phase 60: 285 (action rows, timer), 286 (the Move to Trash rows, the rolled-back trash toast's language and key); Phase 61: 291 (create toasts, a button without the timer); Phase 64: 302 (a toast asks an open window first); Phase 70: 323; Phase 73: 342 (two buttons, a bold place, a refused archive); Phase 74: 351 (a toast closes with its items); Phase 78: 384; Phase 82: 418, 429 use it |
| `item-menus` | the menu model (`src/lib/menus/*`), the card menu component, `src/components/ui/context-menu.tsx` and tests | Phase 60: 287 creates; 288, 289, 290 extend; Phase 70: 326 (a group's words), 327, 333; Phase 73: 342, 346; Phase 76: 372; Phase 81: 416 |
| `visual-compare-maps` | `scripts/visual-compare/maps/grid.json`, `parts.json`; `scripts/visual-compare/run.mjs` | Phase 57: 277 creates; 281, 282; Phase 60: every task that moves a pairing label, adds a part or adds its scenes (Phase 57 mi-1); 287 adds the right-click step to `run.mjs`; Phase 61: 291 to 295; Phase 64: 301, 302; Phase 65: 303, 304, 305; Phase 67: 309 (a step's day, `plan.ts`), 311, 312, 313; Phase 68: 315, 321, 316, 322; Phase 70: 324 to 329, 332, 333; Phase 72: 339 (`run.mjs`, `plan.ts`, `README.md`: a scene's test data); Phase 73: 346 to 349; Phase 74: 352 to 357; Phase 76: 366 to 376; Phase 78: 389 (`ideas.json`), 391 to 394; Phase 79: 396 to 400, 405; Phase 81: 410 (`states.json`), 412 to 416; Phase 82: 417 (`account.json`), 419 to 423 |
| `grid-page-hosts` | `src/app/(grid)/page.tsx`; `src/components/layout/node-grid-body.tsx`; `src/components/layout/add-flow-context.tsx` | Phase 60: 287 (the Edit Node dialog fed by the menu), 289 (the empty-cell create by kind; edit mode removed); Phase 61: 291 (`add-flow-context.tsx`, if the owner needs it), 294; Phase 65: 305 (the edit request) |
| `cross-lane-tooling` | `tsconfig.json`; `vitest.config.ts`; the ESLint config; `package.json` scripts and the Deno pin | 255. The app lane may also touch these; the lane that merges second resolves the conflict when it merges `main`; Phase 64: 300 (the ESLint config), 306 (`vitest.config.ts`, `package.json`) |
| `backup-edge` | `supabase/functions/backup/*`; `supabase/functions/_shared/*` and tests | 255 creates; 257, 261; 275; Phase 62: 297; Phase 80: 409, 428 |
| `backup-client` | `src/lib/backup/backup-client.ts`; `src/hooks/use-backup.ts`; `src/components/layout/backup-button.tsx`; `src/components/layout/backup-dialog.tsx` and tests | 258 creates; 262 extends; 275; Phase 70: 325 (the button removed, the dialog's guest variant); Phase 80: 409; Phase 82: 417 to 420 (`backup-dialog.tsx` replaced) |
| `backup-constants` | `EDGE_REQUEST_TIMEOUT_MS` in `src/lib/constants.ts` (the `cross-lane` row) | 258 |
| `privacy-page` | `public/privacy.html` | 240; 258 (backup paragraph); R22 (not in Phases 81 and 82) |
| `ui-parts` | `src/components/ui/*`; `src/components/feedback/app-toaster.tsx`, `toast-part.tsx`, `status-icon.tsx`, `pending-loader.tsx`; `src/components/shared/date-first-deadline-picker.tsx`; `src/app/dev/parts/*`; `src/app/parts.css` and their tests | Phase 57: 279 creates the catalog route; 281, 282; Phase 60: 285 (toast), 287 (context menu, menu rows), 290 (Trash item menu specimen, confirms); Phase 61: 291 (toast), 292 (the overflow cue), 295 (the question and the notice); Phase 64: 301 (icon picker), 302 (refusal line, the question before text is lost); Phase 65: 303 (toggle, radio row, check, swatches, the date picker), 304 (the deadline question, the date picker's report of a closed time window); Phase 67: 311, 312, 313, 314 (`parts.css`); Phase 68: 315, 321 (the date picker, its older form gone, the catalog), 316 (the deadline question), 322 (the project's chip), 317 (the check, the pulling window); Phase 70: 323 (`app-toaster.tsx`), 324 to 329, 332, 333; Phase 73: 342 (the toast), 346 (the chip and its balloon), 347 (the found word), 346 to 349 (`parts.css`); Phase 74: 352 to 354 (`parts.css`); Phase 76: 366 (tooltip), 368 to 376 (`parts.css`, specimens); Phase 74: 379, 380 (`alert-dialog.tsx`, the questions, `question-list.tsx`); Phase 78: 391 to 394; Phase 79: 396 to 401, 405; Phase 81: 412 to 416 (specimens); Phase 82: 419 to 426, 429 (421: the alert's older width goes) |
| `locale` | `src/lib/locale/*`; `src/stores/locale-store.ts`; the resource shape in `src/lib/copy/*` and their tests | Phase 57: 280 creates; 281, 282 use the resources; Phase 67: 310, 311; Phase 68: 316 (a date's year); Phase 76: 367 (a week over two months); Phase 78: 387; Phase 81: 410 (`states.ts`), 414; Phase 82: 417 (`account.ts`), 424 |
| `quick-capture` | `src/components/quick-capture/*`; `src/stores/quick-capture-store.ts`; `src/lib/dialog-layer.ts` | Phase 61: 291 (the dialogs' host), 292 (the palette removed); Phase 64: 302 (the idea window); Phase 65: 303, 304, 305 (`quick-capture-store.ts`); Phase 70: 326, 327 (`dialog-layer.ts`), 333 (`quick-capture-store.ts`); Phase 76: 376 (`dialog-layer.ts`) |
| `launcher` | `src/components/launcher/*`; `src/lib/utils/launcher-results.ts`; `src/lib/copy/launcher.ts`; `src/hooks/use-search.ts` | Phase 61: 292 creates; 293; Phase 64: 300 (`launcher.tsx`), 301 (`launcher-row.tsx`); Phase 65: 303 (`launcher.tsx`), 304 (the parent list, `launcher-row.tsx`), 305 (the parent list: an item's own full project); Phase 70: 326 (the table of targets), 333 (the parent list); Phase 73: 359 (where a new item goes); Phase 76: 366 (`launcher-row.tsx`, `launcher-results.ts`, `use-search.ts`); 341 or 371, whichever comes first (`launcher-results.ts`: `markMatches()` moves); Phase 79: 397 (`launcher-row.tsx`), 405 (`launcher-results.ts`) |
| `quick-add` | `src/components/grid/quick-add-field.tsx`; `src/hooks/use-grid-roving-focus.ts`; `src/components/grid/onboarding-hints.tsx` | Phase 61: 294 creates the field; 295; Phase 64: 302 (its question as the shared part); Phase 73: 359 |
| `create-owner` | the create hook, the dialogs' host and `src/app/calendar/layout.tsx` | Phase 61: 291 creates; 292, 293, 294 use it; Phase 64: 300 (the toast gets its opening from the create hook), 301 (`default-project-look.ts`); Phase 65: 303, 304, 305; Phase 67: 312 (NEW), 314 (a taken cell, the toast's place); Phase 68: 318 (`create-dialogs.tsx`); Phase 70: 324, 326 (`src/app/calendar/layout.tsx`), 333 (`create-dialogs.tsx`); Phase 73: 359 (`use-create-item.ts`, `create-dialogs.tsx`); Phase 75: 361, 363, 364, Phase 76: 370, 374, 376 (`src/app/calendar/layout.tsx`) |
| `project-look` | `src/lib/constants/node-icons.ts`; `src/lib/constants/color-palette.ts`; `src/lib/utils/project-color.ts`; the project icon component | Phase 64: 301 creates; Phase 65: 303 (`getRandomIcon` and the dialogs' own defaults go with their last caller, 304) |
| `create-dialogs` | `src/components/grid/create-node-dialog.tsx`, `create-bit-dialog.tsx`, `edit-node-dialog.tsx`, `dialog-fit`; `src/components/calendar/parent-node-selector.tsx`; `src/components/shared/date-first-deadline-picker.tsx` | Phase 65: 303, 304 (the picker), 304 (both create dialogs and the selector removed), 305 (the edit dialog and `dialog-fit` removed); Phase 68: 321 (the picker) |
| `item-window` | `src/components/item-window/*`; `src/hooks/use-edit-item.ts`; `src/components/grid/quick-add-field.tsx`; `src/lib/utils/cell-span.ts` | Phase 67: 309 (`item-form.ts`, `item-window.tsx`), 311 and 312 (`quick-add-width.ts`), 314 (`quick-add-field.tsx`); Phase 68: 318, 321, 334 (`use-edit-item.ts`); Phase 73: 359 (`item-form.ts`) |
| `favorites` | `src/lib/utils/favorites.ts`; `src/hooks/use-favorites.ts`; the Favorites parts under `src/components/layout/` | Phase 70: 323 creates the first two, 327 the parts; 333, 328 |
| `drop-answer` | `src/lib/utils/drop-answer.ts`; `src/lib/drag-announcements.ts`; `src/components/grid/drag-signals.tsx` and tests | Phase 70: 332 (no delete target), 328; Phase 76: 375 (`drag-announcements.ts`); Phase 78: 390; Phase 79: 402 |
| `calendar-screen` | `src/app/calendar/*`; `src/components/calendar/*`; `src/stores/calendar-store.ts`; `src/lib/calendar-dnd.ts`; `src/lib/utils/calendar-items.ts`, `calendar-list.ts`, `calendar-drop.ts`; `src/hooks/use-calendar-*.ts`, `use-day-focus.ts`; `src/lib/copy/calendar.ts` | Phase 75: 360, 361 (creates the first two functions), 363 (the drop), 364, 365; Phase 76: 367 to 376, 378 |
| `step-dates` | `src/lib/step-queue.ts`; `src/lib/utils/step-place.ts`; `src/hooks/use-step-dates.ts`, `waiting-due.ts`, `use-chunk-actions.ts`; `src/lib/feedback/create-refusal.ts` | Phase 68: 316 creates; Phase 75: 362, 377, 364 and 365 (a drop and a clear use the queue) |
| `chip-balloon` | `src/components/shared/project-chip.tsx`; `src/lib/utils/item-place.ts`, `find-text.ts` | Phase 68: 322 (the chip); then the first of Phase 73 (341, 346) and Phase 76 (366, 371) creates the rest, and the other uses it; Phase 79: 397 uses it |
| `archive-screen` | `src/lib/utils/archive-contents.ts`, `item-place.ts`, `find-text.ts`; `src/hooks/use-move-to-archive.ts`, `use-restore.ts`; `src/components/archive/`; `src/stores/archive-store.ts`; `src/lib/copy/archive.ts` | Phase 73: 341 creates the first three, 342 and 343 the hooks and the copy, 344, 359 (`reading-layout.ts`), 346 (the screen and the store), 347, 348, 349; Phase 74: 351 (the hooks) |
| `trash-screen` | `src/app/trash/page.tsx`; `src/components/trash/`; `src/lib/utils/trash-contents.ts`; `src/hooks/use-trash.ts`, `use-delete-forever.ts`; `src/lib/copy/trash.ts` | Phase 73: 343 (`trash.ts`); Phase 74: 350, 351 create; 352 to 358; Phase 74: 379, 380 (`trash-confirm.tsx`, `trash-contents.ts`) |
| `move-to-trash` | `src/hooks/use-move-to-trash.ts`; `src/lib/open-item.ts`; `src/hooks/use-open-item.ts` | Phase 73: 342, 343; Phase 74: 351; Phase 78: 394; Phase 79: 405 (`use-open-item.ts`) |
| `reserved-cells` | `BREADCRUMB_RESERVED_CELLS` in `src/lib/db/supabase-calls.ts` (the static top-left block) | 227, 228 read it; 249 deleted it and stopped passing it |
| `ideas-page` | the files of the page taken out of `breakdown-panel.tsx`, `triage-workspace.tsx`, `scratch-pool.tsx`, `staging-zone.tsx` and `hierarchy-explorer.tsx`; `src/hooks/use-idea-outcome.ts`, `use-idea-done.ts`; `src/lib/copy/ideas.ts`; `src/lib/db/inbox-verdicts.ts`, `scratch-done-verdict.ts`; `src/lib/utils/scratch-completion.ts`, `map-arrivals.ts`, `idea-list.ts`, `idea-key-targets.ts`, `grid-explorer-search.ts`; `scratch-trash-dialog.tsx`, `use-trash-scratch.ts`, `use-open-idea.ts` | Phase 73: 345 (`scratch-completion.ts`); Phase 77: 381 (`scratch-done-verdict.ts`); Phase 78: 383 to 387, 391 to 394, 403, 404; Phase 79: 395 to 402, 405 |
| `state-screens` | `src/components/layout/app-frame.tsx`, `screen-block.tsx` (then `state-screen.tsx`), `grid-unavailable.tsx`, `narrow-notice.tsx`; `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx`; `src/components/shared/sign-in-buttons.tsx`, `privacy-note.tsx`; `src/lib/copy/states.ts`; `src/lib/auth/forced-entry-state.ts`; `src/lib/share-link.ts` | Phase 73: 348, 359 (the unavailable screen's reader); Phase 81: 410, 411, 412, 413, 414; Phase 82: 423, 424 |
| `app-routes` | `src/app/(grid)/`, `src/app/calendar/`, `src/app/trash/`, `src/app/dev/` (from Task 411 under `src/app/(app)/`); `src/app/layout.tsx`, `providers.tsx` | Phase 74: 352; Phase 75: 360 to 365; Phase 76: 367 to 378; Phase 81: 411 moves them |
| `account-window` | `src/components/layout/account-button.tsx`, `account-modal.tsx`, `backup-dialog.tsx`, `deletion-grace-dialog.tsx`, `restoring-screen.tsx`; `src/components/account/*`; `src/lib/copy/account.ts`; `src/lib/auth/account-deletion.ts`, `guest-sign-in.ts`, `second-session.ts` | Phase 74: 379 (a width); Phase 82: 417 to 426, 429 |

## Next Numbers

- **Next planned implementation phase/task:** Phase 72 (db lane, Tasks 335 to 340) of bundle 8, open. In the app lane, free since Phase 70 closed (2027-01-01), comes either Phase 73 (after 72 too) or Phase 75 (the Calendar's rules, then 76, its screens); the user decides which, with the tables of bundle 7. Once 72 has closed the DB lane has Phase 77 (Task 381). The Ideas page (78, then 79) comes after 73 and 74, Phase 81 after 73, and the account (82) after 74, 80 and 81.
- **The first DB-lane phase that is opened after Phase 73 is deployed** is Phase 80 (PROMOTION_MAP §3.10b and §3.11a; user, 2027-01-01), its Task 406. Whatever else it changes, it (1) runs the function of Task 337 once more for every account (SCHEMA Hook 10), its close counting first and asking by the same rules (user, 2027-01-01), with the count after, and (2) removes `archive_bit()`, `unarchive_bit()`, `archive_scratch()` and
  `classify_archive_scratch_recovery()` with their suites. **Phase 77 is not it,** also when it should be deployed later than 73. If it is opened after Phase 79 is deployed, it also takes the `reconcile_*` functions; otherwise a later DB-lane phase does.
- **Next unallocated numbers:** Phase 83 / Task 430. Phases 42–82 and
  Tasks 213–429 are allocated (Phase 59 and Task 276 removed before they were created, user, 2026-12-28; Task 273
  removed);
  retired Phases 36–40 and Tasks 180–208 keep their numbers; none may be
  reused for another meaning.
- Graph reconciliation: 207 accepted tasks (101–163 plus 105A, 166–172, 171A,
  173–179 plus 176A and 179A, 209–212, 213–240 plus 238A, 241–244, 245–250
  plus 245A, 251–254, 255–259, 260–264, 265–266, 267–272, 274–275,
  277–282, 283–284, 285–290, 291–334), forty-one completed archives (Phases 23–31, 34, 35, 41–58, 60–71), two historical unaccepted transfer records
  (164/165), 29 retired tasks (180–208) in retired Phases 36–40, and two reserved
  phases (32–33).
- This amendment and C05/C06/flow review are accepted under their exact-artifact
  receipts. They approve planning, not task acceptance.
