# Planning & Verification Standard

> **Purpose:** Prevent the three failure modes that cause document-driven development to break down:
> plan omission, false completion, and implementation deviation.
>
> **Consumed by:** `/craft-docs`, `/run-phase`, `/run-task`, and `/end-phase`
> **Owned by:** The project — skills execute the process, this document defines it.
> **2026-10-03 amendment status:** **User-approved 2026-10-03**, recorded in the
> historical [planning-standard receipt](receipts/Craft_Docs.inbox-triage-theme-realization-planning-standard.json).
> The regional-realization and staged-verification rules below derive
> from the [approved current promotion map](brainstorming/2026-10-03-inbox_triage_theme_realization/PROMOTION_MAP.md),
> [design receipt](receipts/Craft_Docs.inbox-triage-theme-realization-design.json)
> and [execution-plan receipt](receipts/Craft_Docs.inbox-triage-theme-realization-execution.json).
> **SaaS conversion amendment (promotion ①):** 2026-10-22, from the
> [SaaS DECISION](brainstorming/2026-10-21-saas-conversion/DECISION.md) S12,
> S14, S20, S29–S38. §5.3 names the local Supabase test data; §6 updates the
> Core items for the account snapshot and adds
> [Database, Accounts And Network](#database-accounts-and-network) with the SQL
> function checklist.
> **Feedback lane amendment (promotion ②):** 2026-10-22, from the
> [feedback DECISION](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
> F01–F33. §5.1 points to the archived binding contracts; §5.2 retires the
> Phase 40 / Task 208 matrix and adds Phases 49–50; §6 adds the item status,
> toast, breadcrumb and state-switch checks and the F03 loader exception.
> **Lanes and lessons amendment:** 2026-11-04, from the LEARNINGS review
> (user-approved). §5.3 drops the Phase 45 start; §6 defines the test-gate
> lanes by role instead of by phase number and takes the SQL, snapshot and
> unknown-outcome lessons from LEARNINGS, each with its provenance.
> **Stabilization amendment (Phase 51):** 2026-11-04, from the
> [stabilization DECISION](brainstorming/2026-11-04-stabilization-pass/DECISION.md)
> ST19, ST26, ST33, ST34 and ST37. §5.2 adds Phase 51; §6 "Authoritative operation
> state" adds one read-only check per return to normal connection after outage
> evidence.
> **Real-use amendment (Phases 55–56):** 2026-12-12, from the
> [real-use feedback DECISION](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
> "Phases 55 and 56 promoted". §5.2 adds Phases 55 and 56. §6 is unchanged.
> **Workflow update — 2026-10-15:** §2 Enforcement, §3, §5.2–5.3 and §6 now name
> the 3rd-generation skills and `CLAUDE.md` instead of the Codex adapter and
> receipts. See [WORKFLOW](WORKFLOW.md#workflow-lineage).
> **Prior Inbox/Triage amendment status:** **User-approved 2026-07-28.**
> **Canonical-to-production parity amendment:** **User-approved 2026-07-28.**
> The exact pre-receipt artifact is identified in the maintenance receipt
> below.
> **Historical production derivation evidence:** reviewed Fresh planning-standard SHA-256
> `24c2e879bfd006c04da23d80830108a0f85d4693e3367e3825e9841b5bc05119`
> is read-only evidence, not canonical authority. The foundation authority was the
> approved map `90022e7`, recipe package `7a15451`, SCHEMA `8101658`, SPEC
> `53c3fe9`, DESIGN_TOKENS `39ad25b`, clean EXECUTION_PLAN `dbe5b6b`, and
> clean flow review `c4e8d29` receipts.
> Their completion-time statements remain historical. Current amendment
> acceptance is owned by matching exact-artifact receipts, not by the preserved
> Draft headings in an approved map/design/plan snapshot.

## Table of Contents

1. [Three Failure Modes](#1-three-failure-modes)
2. [Inference Boundary Rules](#2-inference-boundary-rules)
3. [Flow-Trace Review](#3-flow-trace-review)
4. [Gap Resolution Protocol](#4-gap-resolution-protocol)
5. [User-Visible Verification](#5-user-visible-verification)
   - [Regional first-submission quality](#51-regional-first-submission-quality)
   - [Applicable-theme verification and retained full gate](#52-applicable-theme-verification-and-retained-full-gate)
   - [Visual checks and independent dispositions](#53-visual-checks-and-independent-dispositions)
6. [Architecture Conformance Checklist](#6-architecture-conformance-checklist)

---

## Historical Inbox/Triage PLANNING_STANDARD Approval Receipt — 2026-07-28

- **Gate:** the reusable planning, typed-prerequisite, flow-review,
  user-visible verification, and architecture-conformance rules required by
  the approved Phase 23–33 campaign.
- **User disposition:** approved through the user's 2026-07-28 instruction to
  complete every canonical document through the final independent flow review.
- **Approved artifact:** commit `ddaf116`, containing the exact pre-receipt
  `docs/PLANNING_STANDARD.md` whose SHA-256 is
  `0ee0feef14a2f32df7fbc7e3710ae407527f94259f33a47e90e4f22f7fc8c947`.
- **Parent receipts:** promotion map `90022e7`, recipe package `7a15451`,
  SCHEMA `250a1b5`, SPEC `53c3fe9`, DESIGN_TOKENS `39ad25b`, and
  EXECUTION_PLAN `92c6d4a`.
- **Preserved project rules:** the core griddo architecture checklist, active
  lifecycle filters, system-field guards, Phase 8 verification history, and
  omission-audit origin remain in force.
- **Fresh reusable additions:** typed Decision-prerequisite edges, separate
  flow ownership/readiness status, lifetime-correct hook/store ownership,
  complete atomic postconditions, monotonic CAS/ABA coverage, no general
  operation log, audit retention, dedicated Explorer search, exact Undo
  semantics, VQ no-fallback, and source/rendered evidence separation.
- **Acceptance boundary:** this receipt accepts no implementation, task,
  phase, issue, branch, publication, VQ decision, or `[x]` marker. All twelve
  prerequisites remain open and all five selected deferrals remain deferred.
- **Historical next legal action:** perform the independent production flow review against
  the receipt-bearing canonical chain and complete Phase 23–33 plan; record
  ownership and readiness as separate outcomes.

### Canonical-To-Production Parity Receipt — 2026-07-28

- **Gate:** add one reusable, blocking pre-approval rule for factual parity
  between canonical claims and current production source.
- **User disposition:** approved on 2026-07-28 after independent hash/diff
  review and an explicit clarification of evidence granularity.
- **Approved artifact:** commit
  `e841ab4f49d8daa14f4d1ae3b858b035c3a2b48e`, containing the exact
  pre-receipt `docs/PLANNING_STANDARD.md` whose SHA-256 is
  `e9686fd2dcf34db58ad783c4c71265f306761b01f5ec2621ecdde594c011a746`.
- **Rule:** before an affected canonical gate, `$craft-docs` enumerates current
  production constants, paths, exports/signatures, stores/indexes, routes, and
  owners claimed in code examples, prose tables, or constraint cells; it
  inspects exact source and records the targeted command and result.
- **Evidence granularity:** one evidence block in the same canonical document
  may cover multiple explicitly named literals/sections and their production
  sources. Repetition in every table cell is not required.
- **Applied evidence:** targeted `rg` inspection of `docs/SCHEMA.md`,
  `src/lib/constants.ts`, and `src/lib/db/schema.ts` confirmed
  `GRID_COLS = 18`, `GRID_ROWS = 9`, shared `gridXSchema` / `gridYSchema`
  derivation, and both Node/Bit uses before the SCHEMA maintenance gate.
- **Preserved scope:** this rule changes no product meaning, data shape,
  execution task, flow owner, VQ, deferral, implementation, or acceptance
  marker. Historical receipts above remain historical evidence; the current
  authority chain is named in the document header.
- **Skill follow-up:** the next approved `craft-docs` efficiency/refactor pass
  should add a low-cost mechanical extractor/checker for production symbols
  and the canonical code/table claims that cite them. That tool is not part of
  this project-document gate and is not claimed implemented here.
- **Historical next legal action:** the canonical-document campaign is complete. Do not
  invoke implementation until `run-phase`, `run-task`, and `end-phase` adapter
  fields are refreshed and separately approved.

### Targeted planning-standard amendment provenance — 2026-10-03

Selected DECISION D07–D08, D10–D28 and the approved promotion map's C05
own this amendment; D33 supplies only this campaign's direct-review owner.
The map's exact artifact is
`3b95de179fcc10568f8967a89a5f9eb9adaa5f11`, SHA-256
`261d233c76d1641bccb7f4381035d3b10b79b3c61826237f9e71a04a32ad0d79`.
The approved design artifact is `fef8617c2ecf3b8a9fe0335974cbc892d23a05b4`,
SHA-256 `888a61ff583016d984d8f3209e72af5688254e9cd7b68e07d9e181bdf80fa14b`;
the approved execution artifact is `ce020ab2654fab7b9c200bb4d4a28f69de7c31d4`,
SHA-256 `d344fb149cd6be555aaeb03a45384a30d99561b53bd43f2497406802230e3b12`.
Their linked receipts own later acceptance without changing those artifact bytes.

This is a project-specific realization/verification amendment, not a new
behavior, storage model, numeric design value or global lifecycle procedure.
Existing persistence, transaction, state-lifetime, copy, DP and deferral
contracts remain unchanged. No prototype, browser or product gate was executed
for this document; requirements below are future checks, not current passes.
The preserved Phase 8 note and July receipts are historical scopes, not an
extra correction limit or current matrix requirement for the new theme tasks.

---

## 1. Three Failure Modes

### 1. Plan Omission

A user-visible flow exists in PRD/SPEC but no task owns it clearly enough in EXECUTION_PLAN.md.

- **Phase:** Document phase (`$craft-docs` final independent review)
- **Mechanism:** Flow Ownership Review
- **Goal:** Prevent gaps before implementation starts

### 2. False Completion

A task is marked done but its acceptance criteria were not actually satisfied.

- **Phase:** Implementation phase (per-task/flow-cluster verification)
- **Mechanism:** Observable acceptance criteria + user-visible verification
- **Goal:** Make "done" harder to claim without evidence

### 3. Implementation Deviation

Code contradicts the intended architecture, abstraction, or reactive model.

- **Phase:** Closing/merge phase (`$end-phase` architecture review)
- **Mechanism:** Architecture Conformance Review
- **Goal:** Catch structural violations before merge

---

## 2. Inference Boundary Rules

Three tiers:

- **User-visible decisions** — MUST be explicit in the plan. What the user clicks, what opens, what route/state changes, what happens at boundaries.
- **Architectural invariants** — MUST be explicit in the plan OR checked by conformance review. Abstraction boundaries, reactive model guarantees, data flow patterns, migration-sensitive rules.
- **Developer-visible implementation details** — MAY be left to implementer judgment. React patterns, hook internals, CSS details within a token system, error handling for impossible states.

**Rule of thumb:** if a user would notice the decision, it must be explicit. If only a developer would notice, it can be inferred — unless it's an architectural invariant.

For source-backed visual work, CSS mechanics within approved owners are an
implementation detail; choosing an unsourced font, geometry, icon, status or
behavior is not. Trace appearance to its exact recipe/source/DP and confirm
the rendered result rather than substituting a theme-wide default. A measured
conflict with a retained decision returns only the affected element/state to
its user-owned prerequisite; neither a prototype nor adjacent chrome chooses
the outcome. The current map's Q01/Q02 boundaries remain in force.

### Code-Readiness Invariant

Five rules govern what may appear in an active execution plan:

1. **Code-ready runnable tasks.** Every runnable implementation slice must be
   implementable from its task spec and approved canonical authority without
   another product, design, or policy choice. Developer-visible mechanics may
   be inferred only inside the declared boundary.

2. **Typed Decision prerequisites.** An unresolved user-owned decision appears
   as a named gate with its owner, missing decision, exact resume condition,
   and explicit dependency edge to the affected task or task slice. A runnable
   non-code decision task may collect and record the matching decision in the
   plan or ledger; the dependent implementation remains non-runnable until that
   decision is recorded and committed.
   Silence never selects a fallback, and the gate may not hide unresolved
   architecture, persistence, product scope, or policy.

3. **Readiness is dependency-aware.** A plan may preserve approved future
   implementation behind Decision prerequisites while independent foundations
   remain runnable. Flow ownership can be complete while implementation
   readiness is blocked. Reports name the smallest blocked slice; an open edge
   must not transitively block unrelated foundations through a blanket phase
   dependency.

4. **Deferred work stays deferred.** Unscheduled features and intentionally
   deferred scope stay in the project-declared deferred owner rather than
   entering an active task. A Decision prerequisite is not a holding area for
   speculation; it exists only when approved active scope depends on the user
   decision.

5. **Canonical-to-production facts are checked, not copied from memory.**
   Before a canonical draft or execution plan that names a current production
   constant, path, export/signature, store/index, route, or owner becomes
   approval-ready, enumerate every affected claim in code examples **and** in
   prose tables or constraint cells, inspect the exact production source, and
   record the targeted command and result. Code-like bounds or invariants stay
   symbol-derived rather than duplicating a current literal. A descriptive
   current-value literal may remain only when its production symbol/source and
   parity evidence are explicit. Any mismatch reopens the owning upstream
   document. Parity evidence may be centralized once in the same canonical
   document when it unambiguously names every affected literal or section and
   its production source; it need not be repeated in every table cell. Flow
   ownership PASS does not substitute for factual parity.

**Enforcement:** `/craft-docs` checks canonical-to-production parity before
asking for the affected document's approval. `/run-phase` checks the active
plan, the prerequisite graph, recorded decisions and drift against the code
before creating the branch or worktree. `/run-task` rechecks the selected
task/slice and stops when a required decision is missing.

---

## 3. Flow-Trace Review

### Purpose

Trace every user-visible/system-critical flow from the selected approved
authority through canonical contracts and the execution plan. For a
Brainstorming amendment, use the selected DECISION and complete approved map;
do not treat the historical `docs/prd.md` or nearby notes as current authority.
Verify each segment's task/file/action, data effects and observable acceptance.

### When it runs

After EXECUTION_PLAN.md is generated or materially amended by `/craft-docs`,
with the required canonical approval chain. The `expert` subagent, independent
from the plan author, performs it, and the review repeats until no Gap remains.
A drafting audit is not the final flow-review pass. (The 2026-10-03 amendment
was reviewed directly by its Control Tower under D33. That exception was not
standing.)

### Flow-trace table template

```markdown
# Flow-Trace Review — [Phase/Scope]

**Reviewed:** YYYY-MM-DD
**Inputs:** selected approved source/map, canonical contracts named in `CLAUDE.md`, approved execution plan and actual affected diffs
**Decision prerequisites:** [IDs, owners, recorded decision or scope-out status]

## Flow-Trace Table

| # | Flow / exact source citation | Entry / actor / authority | States and data effects | Task / file / action | Observable acceptance | Decision Prerequisite / Record | Boundary Cases | Ownership Status |
|---|------------------------------|--------------------------|------------------------|----------------------|-----------------------|--------------------------------|----------------|------------------|

Ownership Status: ✅ Owned | ⚠️ Weak | ❌ Gap | ⏸️ Deferred

An open Decision prerequisite does not by itself make ownership weak: the flow
may be fully owned while its implementation remains blocked. Never collapse
flow ownership and implementation readiness into one status.
Expand only the states that apply, including empty/loading/error/interruption/
cancel/retry and transaction/recovery boundaries. Read-only presentation
consumers do not become command owners. Check the complete flow index and
actual changed sections, not only a packet, item count or new-task subset.

## Gaps Found (if any)

| # | Flow | Gap Type | Description | Recommended Resolution |
|---|------|----------|-------------|----------------------|

## Summary

- Flows traced: N
- Fully owned: N
- Weak: N
- Gaps: N
- Deferred: N
- Decision prerequisites: N open / N closed / N explicitly scoped out
- Open prerequisite IDs and exact blocked task or task slices: [list]
- Flow ownership: PASS / GAPS FOUND
- Implementation readiness: READY / BLOCKED_PENDING_USER_DECISIONS / BLOCKED_OTHER
```

### Review artifact location

`docs/reviews/phase-N-flow-review.md` (or `docs/reviews/scope-description-flow-review.md` for non-phase-based reviews)

---

## 4. Gap Resolution Protocol

When the flow-trace review identifies a gap, the resolution must be one of:

1. **Amend the execution plan** — add or strengthen task ownership, acceptance criteria, or boundary case handling
2. **Revise upstream document** — if the gap reveals a SPEC/SCHEMA ambiguity, resolve it in the upstream document first, then amend the plan
3. **Add an explicit defer note** — if the flow is intentionally out of scope, add a defer note with rationale to Cross-Cutting Concerns or the relevant task

**Never proceed to implementation with known ownership gaps.** An open typed
Decision prerequisite is not an ownership gap, but its dependent implementation
slice remains blocked. Re-run the review on affected sections after amendments.
Surface to the user if the review loop exceeds 3 iterations.

---

## 5. User-Visible Verification

### Purpose

Reduce false completion by making "done" concretely verifiable for user-facing tasks.

### How it works

- User-facing tasks (those that change user-visible behavior) are identified by their **acceptance criteria** — written as verification questions describing **user-visible outcomes confirmable in the running app**. This is the load-bearing convention in this project.
- The `Visibility: User-facing` tag is **optional** here: the execution plan has historically relied on these observable acceptance criteria rather than the tag, and `$end-phase` identifies user-facing tasks by them. Add the tag only if the project later adopts tagging as a convention.
- Verification happens close to implementation time — per task or per small flow cluster (2-3 tightly related tasks completing one user-visible flow)
- `$end-phase` confirms verification was completed, but does not duplicate it

### Observable acceptance criteria examples

**Good (observable):**
- "Click + at Level 1-2 → Node/Bit chooser popover appears with two options"
- "Right-click a Node, choose Edit → its edit window opens with its title, icon and colour filled in"
- "When the schema-owned grid capacity is exhausted, click + → the approved full-grid feedback appears"
- "Calendar button displays a colored dot when any active item has a deadline within 7 days"

**Bad (not observable):**
- "Urgency dot appears on Calendar button" (when? what triggers it? what does it look like?)
- "BitCard shows completion state" (what does completion look like? strikethrough? gray? both?)
- "Creation flow works at all levels" (what specifically happens at each level?)

These examples illustrate observability, not new capacity, wording or product
threshold authority. Actual limits, actions and copy come from their owning
approved contracts.

### 5.1 Regional first-submission quality

These rules apply to approved Inbox/Triage prototype-to-production realization,
not every unrelated task. From Phase 57, work on a surface drawn on the final
board follows [§5.4](#54-the-final-board-as-the-visual-answer-key) instead. DESIGN_TOKENS
[realization and token ownership](DESIGN_TOKENS.md#prototype-to-production-realization-and-token-ownership)
owns the visual boundary; the
[shared binding contracts](execution-plan/archive/phases-36-40-retired.md#future-theme-realization--shared-binding-contracts)
(archived with retired Phases 36–40, 2026-10-22) owned the exact region order,
component/test owners and task-local outputs of Phases 34–35.
The external `/Users/jwk/Documents/docs/prototype-to-production.md` is reusable
methodology context only, not a canonical approval or executable source.

**Before implementation and first submission:** independently match logical
data, selection, query/sort/edit/staged state and browser conditions. For each
visible frame, title, meta line, button, icon, row, input, empty state and
decoration, connect prototype source/DOM → computed style/geometry → the actual
production owner. Resolve element-specific typography, coordinates/dimensions,
spacing, colors/background, border/radius and shadow after fonts/theme/layout
settle. A CSS declaration or common theme-font assumption is not that evidence.

Keep two contracts: the exact adopted appearance, and preserved production
commands/state/lifetime/copy/accessibility/focus. Include production-only
Save/Cancel, attached status, pending/error/locked/recovery and replacement
search states; their absence from the prototype is not removal authority.
Retained DP realization supplies its exact approved surface. An unsupported
new surface or measured contract conflict remains an affected-slice user
decision, never a nearby card/dialog/chrome fallback.

After the first implementation, inspect fresh original-size 1:1 comparisons,
repair observable differences within the approved owners,
and compare again **before the first user submission**. Disclose any retained
difference and reason; resizing, cropping away a difference or presenting only
the most similar state does not prove fidelity. No numeric score or new pixel
threshold substitutes for the user's visual judgment.

Hover, focus, DnD and adopted animation require actual triggers, transitions,
interruption/retrigger and reduced-motion checks as applicable; one settled
image cannot prove them. Commands and authoritative success remain controlled
by canonical behavior, not animation timing. Use actual mounted pointer/
keyboard/focus/state changes, separately from direct component tests.

Each region needs explicit user visual disposition before the next region.
For paired themes, record separate results for both. Keep earlier accepted
regions/themes usable when extending shared semantic components or aliases.
Routine correspondence, measurement, implementation and bounded internal
refinement may stay in the same coherent approved Working scope; no separate
contract-only session or extra generic approval sentence is required. New
design decisions, owner expansion and the `/run-task` stop conditions
remain their own gates. A pending remainder cannot be hidden to advance.

### 5.2 Applicable-theme verification and retained full gate

This amendment supersedes the former blanket **Phase 23–33 eight-theme visual
verification** predicate for the current continuation. It does not revise
completed phase evidence, reopen Phase 30 or relax unchanged architectural
invariants. The approved execution plan's transfer register moves unaccepted
164/165 responsibilities; it does not accept them or claim their checks passed.

| Current scope | Applicable verification | Completion boundary |
|---|---|---|
| Phase 31 technical close (completed) | Accepted Task 163 integration, separately approved corrections, affected route/state/focus and unrelated-surface preservation; adapter logical technical gates and issue dispositions at the actual close candidate. | No eight-theme visual-completion or Task 165 pass is claimed. Transfer does not excuse a known failure. Q03 repair, Q04 correction/disposal guards, Q05 tier/disposition and Q06 dependent-output proof retain their exact approved-plan boundaries. |
| Phases 34–35 regional tasks (36–39 retired) | Assigned theme(s), light-first matched 1920×1080 / DPR 1 / zoom 100% region states. Direct semantic/behavior tests plus fresh rendered/interaction evidence. Verify prior accepted neighboring regions and other themes/modes affected by shared changes. | Per-region user visual disposition and technical results are separate. Do not substitute a prior experiment, light-only result or self-review for broader conformance. |
| Supported-theme completion, plan L7 | Assigned theme(s) × supported light/dark × 1024px and 1920×1080 desktop viewports; all nine recipes, applicable DP/editor/reliability/recovery states, contrast/focus/non-color cues, reachability, touch targets, motion and theme-state preservation. Earlier themes/unrelated surfaces receive scope-appropriate regression checks. | Each assigned theme needs its own disposition. Light-only work is not a finished theme; a structural/behavior repair returns to its named owner rather than hiding in CSS conformance. |
| Phase 41 hotfix (Tasks 209–212) | Shared behavior in every theme; Retro Mac light/dark realization plus GridDO base. The Pool row restructure (Task 210) is a shared change: check Pool rows in all eight themes at 1920×1080 light, Retro Mac also dark. | The user's Retro Mac visual disposition plus technical gates; other themes' full realization stays with Phases 35–39. |
| Phase 40 / Task 208 (retired) | Retired with Phases 36–40 (feedback F28, 2026-10-22). Its data and command matrices pass to the SaaS database suites (Tasks 216, 219–224); its visual matrices to the theme stage, which sets its own gate. | No retained full-gate promise remains in this plan. |
| Phase 49 (Tasks 241–244, completed) | `griddo`, `retro-mac` and `neumorphism` for correct rendering and `claymorphism` only for not breaking (F29), light and dark, 1920×1080 and 1024px; the four themes after Task 241. | The user's per-task disposition plus technical gates; per-theme finishing belongs to the theme stage. |
| Phase 50 (Tasks 245–250, completed) | As Phase 49, on local Supabase, with every status state forced by the development state switch, and the Inbox at 1024px with the Pool open (MI-21). | As Phase 49. |
| Phase 51 (Tasks 251–254, stabilization) | Task 252 only: the user sees two scenes, the unavailable Grid in `griddo` light and dark; the agent checks `retro-mac`, `neumorphism` and `claymorphism`, light and dark, for the same app-frame parts and theme classes (ST19). Tasks 251, 253 and 254 change no look: tests and the agent's isolated-browser checks. | The user's per-task disposition plus technical gates; text on the `retro-mac` dither stays theme-stage debt (Phase 48 mi-2). |
| Phases 52–54 (Tasks 255–266, account backup) | Tasks 258, 262 and 266 only: the user sees the fewest scenes that show the new look, in `griddo` light and dark (258: the sidebar button with the red dot and the account dialog; 262: the restoring screen; 266: the deletion-grace dialog); the agent checks every state the development state switch forces, the guest dialog and the reduced-motion variants, and `retro-mac`, `neumorphism` and `claymorphism`, light and dark, for the reused classes. Other tasks change no look. | The user's per-task disposition plus technical gates; per-theme finishing stays with the theme stage. |
| Phase 55 (Tasks 267–272, real-use basket) | Task 269 only: the user sees the three dialogs (Create Bit with the parent selector open, Create Node, Edit Node) in `griddo` light at 1920×960; the agent checks them at 1920×960 and 1024×768 in all four themes, light only, for overflow (dark is not checked, user 2026-12-13: "Dark mode until the link" below). Tasks 267, 268, 270, 271 and 272 change rules, not the look: tests and the agent's isolated-browser checks. | The user's per-task disposition plus technical gates; no look is finished here (the P4 dialog and P1 card phases own it). |
| Phase 56 (Tasks 274–275, Favorites storage, restore list; Task 273 removed 2026-12-12) | Task 275 only: the user sees the backup list with copied daily files and a pre-restore file in `griddo` light; the agent checks the other three themes in light for the changed entry text. Dark is not checked (user, 2026-12-13, at the close): dark mode waits for after the link (default-theme-concept DECISION "Dark mode after the launch"), and dark changes colors, not the text geometry this check is about. Task 274 changes no look. | The user's per-task disposition plus technical gates. |
| Phase 57 (foundation: tokens, parts catalog, Korean groundwork, comparison tool) | Default (`griddo`) light only; the hidden themes are not checked (§5.4). The user judges the `DP-VIS-01` sheet, the token render check and each catalog part group against the board at 1920×960. The agent runs the comparison tool on every catalog part page at 1920×960 and 1024×768; after the switch to the new values, checks today's main screens for overflow and contrast at 1920×960 and 1024×768 (the screens and their count are in the task; a finding that blocks use is fixed there with the smallest change, one that only looks awkward goes to the phase that redraws the screen: DESIGN_TOKENS Visual Stage Contract, token rule 6); checks Korean and English with the development switch where a task moves copy; and proves the hidden themes and dark mode unreachable by tests. Tasks 277 (tool and fixture), 278 (theme set) and 280 (Korean groundwork) change no designed look: tests and the agent's checks. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 58 (the Change staged type command) | No look: the database suites (`pnpm test:db`: the command's results, versions, cross-account and concurrency cases) and the client unit tests. | Technical gates; acceptance on the digest sheet of the two-track trial (#12). |
| Phase 60 (menus and Grid keyboard; Tasks 285–290) | §5.4, Default (`griddo`) light only: the user judges each stage against the board; the agent runs the comparison tool before every stage on that stage's scenes (43 over the phase; `grid/*-focus` at 1920×960 and 1024×768, the rest drawn at 1920 only: "board at 1920", 5 × 2 + 38 × 1 = 48 comparisons) and checks `main` at 1024×768 for overflow where the board has no 1024 drawing; every new or changed part is also checked in the real screen (a real toast stack with `sonner`, a menu on a real card, the focus ring on a real Grid) and in forced-colours mode for its hot, open and focus states; a stage that changes a shared part used on today's screens shows those screens before and after (trial #8 R4), from the task's mixed-screen list; Korean and English with the development switch for every string it moves; keyboard paths (Tab, arrows, the context-menu key, `Shift+F10`, `Ctrl+Enter`, `Enter`, `Delete`, `Backspace`, `Esc`, a `Space` keyboard drag and its edge with the roving focus) and reduced motion in the agent's isolated-browser checks; a touch emulation check (Playwright `hasTouch`: a long press released in place opens the menu, a press moved past 5px drags, a long press on an empty cell opens its menu); the `menu/span-s2/s3/s4-*` scenes compare the menu's place against the `…` on today's one-cell Bits, the card width kept as a difference until the Bit span; the focus ring of a stop partly covered by a wide Bit card is checked visible. Task 286 changes behavior, not a drawn look: tests and the agent's checks, with the toast seen in Task 285's stage. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 61 (launcher and quick add) | §5.4, Default (`griddo`) light only, on its 39 scenes: the user judges each stage against the board; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960: the 24 `grid/*` scenes, the 9 that draw the launcher window (`open`, `find`, `reopen`, `create`, `chip`, `chip-parent`, `dim-deep`, `typing`, `outside`), `launcher/made` and the 2 toasts = 36; at 1024×768 the 8 `grid/*` scenes whose width matters (`home-qa-typing`, `home-qa-long`, `project-qa-w1`, `-w2`, `-w4`, `-block`, `project-qa-ask-esc`, `project-deep-tip`) = 8; 44 comparisons. The launcher is compared as a window, not with the page behind it, which later phases redraw. `launcher/inside`, `opened` and `pack` draw no launcher: they are checked as steps of the flow, not compared. `main` is checked for overflow at 1024×768 where the board has no 1024 drawing, and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: keyboard paths (`Cmd+K` from a card, an empty cell, a task window, an open menu and a dialog; `↑` `↓` `Enter` `Tab` `Backspace` `Esc` `⌘Enter`; focus given back), Hangul composition in the launcher's input and the quick-add field, a touch tap on an empty cell, reduced motion, Korean and English with the development switch, forced failures, unknown outcomes and offline for every create path, and today's screens before and after where a shared part changes. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 62 (built-in Nodes off the Grid, the pre-restore skip) | One small look: the sidebar's Inbox and Archive entries without the dimmed look, seen by the user in Default light at 1920×960 beside a Home without the two cards. The rest is tests and the agent's checks: the database suites (`pnpm test:db`: a new account, an existing account with visible system Nodes, a trashed or archived system Node, a full L0 Grid, an account just restored from an older file, a second call that writes nothing, cross-account), `pnpm check:edge`, a restored account whose fingerprint equals its file's, the restore run's unit tests (match with a pre-restore file, with an earlier daily file, with today's file, with an older daily file that the next prune removes (before and after today's file exists), no metadata, a failed read), two restores in a row on local Supabase, the first making its pre-restore file and the second making none, and Home, the sidebar and the Ideas and Archive pages in the isolated browser. | The user's disposition of the one look plus technical gates; the production close (CLAUDE.md). |
| Phase 63 (the parent's deadline in the same save) | No look: the database suites (`pnpm test:db`) for `create_bit()`, `create_node()` and `update_node()`: the argument left out, `false` and `true`, each with a deadline that fits, one that does not and none; a parent without a deadline, on Home, trashed, archived, a built-in one and another account's; all-day against timed on the same day; a move with a new parent; a parent that becomes later than its own; the parent's `version` raised once and its row in `changes`; two calls on one parent at once and an extension against a move, in both orders; a full Grid and the account limit with the argument given; and that every call of the deployed code still works, by its old arguments. The client unit tests of the store's options, the pending layer and an unknown outcome. | Technical gates; the production close (CLAUDE.md). |
| Phase 64 (hook-boundary lint rule, project icons and colours, idea window) | §5.4, Default (`griddo`) light only: the user judges the icons with the picker, and the idea window, one stage each. 4 comparisons before those stages, each at 1920×960: the picker of `create/node-icon` as a part, `launcher/open` and `launcher/chip-parent` for the icons in the rows (compared in Phase 61 with Lucide's icons), `create/scratch`. The 2×2 icon, the refusal line and the words that the copy table lacks follow the user's chosen proposal, or are shown as proposals. Every new part in the real screen and in forced-colours mode, and `main` at 1024×768 for overflow. The agent's isolated-browser checks: the picker in the parts catalog by keys alone; every icon of the 37 and the default at the sizes of the launcher; a stored name without a drawing; a stored colour outside the eight, a grey one too; the idea window opened by every way in and left by every way out, with and without text, over a task window, on every page; Hangul composition; a held `Enter`; a forced refusal, a forced unknown outcome (kept, not kept, unsettled), the account limit by a unit test, and offline; a toast's 열기 with the window open; Back; focus given back; reduced motion; Korean and English; the launcher, quick add and its question before and after. Tasks 300 and 306 change no look: the rule proven by a component that breaks it; the compiled test run proven by three defects put back; the four ways out of an open editor on the Ideas page; tests. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 65 (create and edit windows) | §5.4, Default (`griddo`) light only, on its 16 scenes: the user judges each stage against the board; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 the 12 with no size of their own (`bit-new`, `bit-filled`, `node-new`, `node-icon`, `calendar`, `too-long`, `deep`, `edit-bit`, `from-calendar`, `parent-change`, `due-conflict`, `esc-confirm`); at the size each is drawn in, `size-1024` and `size-1024-calendar` (1024×640), `low` and `low-end` (1280×600) = 16 comparisons. The window is compared, not the page behind it. `main` is checked for overflow at 1024×768 in every state, and every new part in the real screen and in forced-colours mode. A project's edit window and a full parent follow the user's chosen proposal, or are shown as proposals. The agent's isolated-browser checks: every way in and every way out, with and without text; the keyboard (`Tab` through the whole window, the arrows of the toggle, the priority, the colours and the icons, `Enter`, `⌘Enter`, `Esc` in each layer, held keys, focus given back); Hangul composition in the title and the parent search; a toast pressed over the open window; Back on the production build (Phase 48 mi-3); forced refusals, unknown outcomes and offline for a create, an edit, a move and an extension; the item, its parent or its Grid gone meanwhile in another tab; touch emulation; reduced motion; Korean and English; and today's screens before and after where a shared part changes (the date picker, the parent list). | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 66 (what is inside pulled in the same save, the demo seed) | No look: the database suites (`pnpm test:db`). For `p_pull` of `update_node()` and `update_bit()`: left out, null and empty; an entry of each kind at each depth, from a Node on Home down to a Chunk; an entry that is finished, trashed, archived, moved out, early enough, deleted, inside another Node or another account's (each left as it is); a value later than the record right above it as another tab left it (left as it is); a deadline that another tab already set (the entries written all the same); a value later than the new deadline, a repeated or malformed entry, a call that leaves the item without a deadline (each refused, nothing written); all-day against timed on the same day; together with an extension of the parent, a new title and a move; every written row's version raised once and in `changes`, the parents' `mtime`; two pulls at once, a pull against a move, a trash, a Chunk edit and a restore, in both orders; and that every call of the deployed code still works, by its old arguments. For the seed: a new guest's counts, no Bit archived on its own, 집 구하기 with its 5 Nodes, 13 Bits and 10 Chunks under one `archived_at`, no cell taken by it, its restore and its trash, a guest seeded before left alone, a guest's new limits (110 Nodes, 320 Bits) and a real account's old ones; a promoted Bit's Node with `Cells`. The client unit tests of the store's option, the pending layer, a rollback of everything at once and an unknown outcome. | Technical gates; the production close (CLAUDE.md). |
| Phase 67 (cards; what quick add has left) | §5.4, Default (`griddo`) light only, on its 11 scenes: the user judges the project card, the task card and moving, one stage each, against the board; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 the 7 with no size of their own (`home`, `project`, `project-newly`, `project-aging-due`, `project-drag-away`, `project-drag-back`, `project-drag-bit-back`); at the size each is drawn in, `home-w1440`, `project-w1440`, `home-w1152`, `project-w1152`; `home` and `project` once more at 1024×768 = 13 comparisons. The proposals `b5-span`, `b5-keymove` and `b5-onto` are compared by eye. `main` is checked for overflow at 1024×768, every new part in the real screen and in forced-colours mode, and the Ideas page's map cards, the Calendar and the sidebar's dot before and after. The agent's isolated-browser checks: the circle by pointer and by touch, against a drag, a click and the menu's row; the keyboard drag from end to end, over a taken cell, on the last row and at an edge, with what a screen reader is told; a wide card beside a card, at the right edge, with a card dropped on a cell it covers and with one taken away; the tooltip at each edge of the window; the blink once, and not under reduced motion; a clock moved over midnight and past a deadline; a project of Home given a deadline, shown on its card, in both Calendar views and in the dot, and the same with everything in it done and then with a new task in it; touch emulation; Korean and English. The rules (urgency, progress, completion, the redraw, the widths) by unit tests. What quick add has left changes no designed look but the fade at the right end: three creates refused in a row, a project trashed in another tab while a title is typed, a cell taken in another tab, a create made while leaving the page. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 68 (task window, a step's date, the pulling window) | §5.4, Default (`griddo`) light only, on its 8 scenes at 1920×960 (`task/open`, `empty`, `adding`, `reorder`, `long`, `deadline`, `time`, `conflict`) = 8 comparisons, and 4 more for the date row of Task 321 (`task/open` and `empty` again, `create/bit-filled` and `node-new` of Phase 65), and `task/open` once more for Task 322, the window and not the page behind it; the user judges the window, the date row with its suggestions (and a drawing of the Grid's cards with coloured priorities beside today's), a step's date, the project's chip with the look of its deadline, and the pulling window, one stage each. The proposals `b5-title`, `b5-step-a`, `b7-soft/c`, `b5-pull` and `b5-pull-steps` are compared by eye; a third level in the pulling window, the words of the question about a step's date and the line for a date past the project's deadline are shown at their stage. `main` is checked at 1024×768 and 1024×640 in every state, and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: every way in (the card by click and by key, the Calendar, a toast's 열기, the launcher) and every way out, with the focus given back; the title at one line, three lines and more, read and edited; `Tab` through the whole window; a step added, edited, reordered by pointer and by key, dated, cleared and deleted; Hangul composition with `Enter` and `Esc` in every field; a date changed from each of the four places with nothing, one kind and every kind later inside, down to the last level; each answer of the pulling window by pointer and by key; an item moved, finished or trashed in another tab while a question is open; the question about the parent followed by the pulling window; forced refusals, unknown outcomes and offline, everything rolled back together; Back on the production build; a task with a stored description opened, edited and turned into a project; touch emulation; reduced motion; Korean and English; the Calendar and the edit windows before and after. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 69 (what Trash and the Archive keep) | No look: the database suites (`pnpm test:db`), on trees of three levels made by the real functions, each state also at the lowest level. **Sending:** a project archived on its own inside a trashed one, inside an archived one that is trashed, below a project already in Trash, and two of them one in the other, each staying whole; what was archived together, and a task archived on its own, going along; the 5-second window from both sides; an archive and an unarchive of an item in Trash refused; Favorites cleared on the project and inside it, not on what stays, and not back after Undo, restore and unarchive. **Deleting:** a permanent delete, Empty Trash and the 30-day cleanup with a project that stays (left in the Archive, on level 0, no parent, its levels below right, its own trashed items by their own date), and one that is in Trash too: trashed earlier, together and later than the outer one (deleted with it by hand and by Empty Trash, by the cleanup on its own date). **Coming back:** from Trash without siblings, at every depth; a task inside an archived project, and a project inside one, whose project above is in the Archive, in Trash and live; both projects in Trash; from the Archive to a free cell, a taken one, a full left half and a full Grid; to Home, alone, with the project above in Trash, in the Archive and deleted, that one restored after it; what was archived together, and a task, bringing its project out; no cell taken by what goes to the Archive, on a full Grid; nothing live left under a project in Trash, also when three of these happen within 5 seconds. **The one repair:** the old state made by the old function, only the new migrations applied, run twice, with rows that must not match (trashed alone from the Archive, archived after the trash, a task archived on its own), and two accounts at once. **All:** every written row's `version` raised once and in `changes`, the parents' `mtime`; cross-account; each pair of trash, archive, unarchive, restore, permanent delete, cleanup, `set_favorite()`, a create and `restore_account()` that meet on one tree, in both orders; a backup and its restore of a trashed project that holds an archived one; every call of the deployed code by its old arguments. The rule of what stays is written a second time apart from the SQL and compared with it on made-up trees. The agent's isolated-browser check of today's Trash and Archive screens. | Technical gates; the count of the repair shown to the user; the production close (CLAUDE.md). |
| Phase 70 (sidebar, Favorites, `+` menu, theme window) | §5.4, Default (`griddo`) light only, on its 53 scenes: the user judges the rail, its marks (two stages: the badge and the Calendar, the account), the `+` menu, the Favorites, the chooser, dragging and the theme window, against the board; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 the 46 of `sidebar/*` and `menu/full-*` that can be compared (all but `cal-2`) and 4 of `theme/*` (`modal`, `hover`, `focus`, `close`, with one theme: the differences to the proposal's one preview kept); `sidebar/full-8` and `drawer` once more at 1280×720 and 1024×640 (the board's addresses with `/w1280` and `/w1024`); `grid/home` and `grid/project` of Phase 67 once more at 1920×960 and 1024×768, now beside the board's rail = 58 comparisons. `theme/picked` and `theme/hidden` need a second theme: unit tests with two and five visible themes, and the window's specimen in the parts catalog. The proposals `b6-theme/a`, `b6-favmove` and `b6-slot` are compared by eye, and a project dropped between two Favorites, which nothing draws, is shown at the stage of dragging. `main` is checked on every page that has the rail (Home, a Grid of each level, Ideas, Archive, Trash, both Calendars, an unavailable Grid) at 1920×960, 1440×900, 1280×720, 1024×768 and 1024×640 for overflow and for what stands beside the rail (the path, the toasts), and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: the rail by `Tab`, `↑`, `↓`, `Enter`, the menu keys, `Esc`, held keys, from Home into the revealed path; every small layer closed by a step back in the history, on the production build; the `+` on every page, on a full Home, a full Grid, a level 2 Grid and an unavailable one; 0, 1, 4, 5, 6 and 12 Favorites, in windows over and under 700px of height, resized while the drawer is open; added by menu, slot and drag, removed by menu and drag, moved by mouse, touch and key, into and out of the drawer; a card let go on every part of the rail that takes nothing; a Favorite let go over a cell, a card and the path; a project sent from its Favorite's menu while it, a project inside it and another page is on screen, with Undo, a refusal and offline; a Favorite renamed, moved, trashed, archived and removed in another tab; forced refusals, unknown outcomes and two moves in quick succession; the account window's row for an account and none for a guest; each backup and connection mark by the state switch; a device with a hidden theme stored; Hangul in the chooser; touch emulation; reduced motion; Korean and English; today's screens before and after where a shared part changes. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 71 (a step's place with its date, the last lock passes) | No look: the database suites (`pnpm test:db`). For `p_place` of `update_chunk()`: the cases of SCHEMA "A step's place with its date", Tests; every written row in `changes`, the `mtime` of the Bit and its Node, the versions; cross-account; that every call of the deployed code still works, by its old arguments. For the locks, each function on its own terms first (its suites as they are, unchanged), then what the change is for: a Bit moved, a Node moved and a tree changed between the first lock and the check, made by two open transactions; `restore_account()` that replaces the rows while a Chunk edit, a Bit's trash, a move and a promotion wait; the three calls of Phase 56 mi-1 (a move, a trash, `set_favorite()`) and of a step's edit beside a move and `set_favorite()`, in every order, without `40P01`; a set that never settles ends in `40001` after three tries with nothing written; each race proven once against the old function, where it fails. The client unit tests of the store's option, its pending layer, a rollback of both at once and an unknown outcome. | Technical gates; the production close (CLAUDE.md). |
| Phase 72 (undoing a restore and an archive, nothing archived on its own, lost answers, the last locks) | No look: the database suites (`pnpm test:db`), on trees of three levels made by the real functions, compared with the rule written once more apart from the SQL. **The Undo of a restore:** for each way back that `restore_node()`, `restore_bit()` and `unarchive_node()` know (into its Grid, to another cell, with the projects above, into the Archive, to Home with the project above in Trash and in the Archive, an idea), the account before the restore equals the account after its Undo but for `version`, `mtime` and Favorites; a later restore then brings the same items as it would have without the two; something new, moved in, moved out, trashed, archived or deleted meanwhile, inside the item, inside a project above; the former parent moved, on its way to a deeper level, inside the item, deleted; an item whose 30 days ended; twice; malformed, foreign, future and null values. **The Undo of an archive:** alone; with the project above archived after it, before it and within 5 seconds, trashed, deleted; the project above it too; a taken cell, a full Grid, a full Home, nothing written; live already, archived again, in Trash; no Bit archived under a live Node in any of these. **Nothing archived on its own:** a task and an idea with rows and candidates, in the Archive and in Trash, under a live, an archived and a trashed project, 5,000 and 5,001 ms apart; what was archived with its project untouched; two accounts at once; twice; a backup file that holds each of them, restored; a file without any, equal to its account afterwards. **The locks:** each placement function with its rows replaced by a restore while it waits, proven once on the old function. **All:** every written row's `version` raised once and in `changes`; cross-account; each pair with a trash, a restore, an archive, a delete, the cleanup, a create, `set_favorite()` and `restore_account()` on one tree, in both orders; every call of the deployed code by its old arguments, reading its old result. The client unit tests of the two new store methods and of the verdicts (kept, not kept, unsettled, offline), and the agent's isolated-browser check of today's Trash and Archive screens. | Technical gates; the numbers of the cleaning written into the ledger, without a question (user, 2026-12-29) but for what stops the close (SCHEMA Hook 10; user, 2027-01-01); the production close (CLAUDE.md). |
| Phase 73 (Archive screen, archiving, the suggestion) | §5.4, Default (`griddo`) light only, on 18 of its 20 scenes: the user judges the covers with their toasts, the list and search, the reading view (two stages) and the tree, and sees the Ideas page without its card; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 all 18 (`grid`, `home`, `hover`, `menu`, `restored`, `empty`, `list`, `search`, `search-step`, `search-list`, `search-none`, `read`, `read-long`, `read-folded`, `read-all-folded`, `read-scrolled`, `read-side`, `tree`), and where the board draws a narrow form once more `read` at 1280 and 1024 and `read-side` at 1280 = 21 comparisons. `read-path-long` and `read-path-tip` are not compared (a task archived on its own; the shortened path). The proposals `b8-suggest/a` and `c`, `b8-place/d` and `b8-copy/a` to `e` are compared by eye. The first page and the reading view are checked in `main` at 1920, 1512, 1440, 1280 and 1024 (§5.4 Widths), 1024×640 too, and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: an account with none, one, 60 covers and one project of the largest size, with the time to open it; every way in and out of the reading view, its address opened afresh, by Back on the production build, for a project inside, in Trash, deleted, another account's; `+` and the launcher on it; the project restored, trashed and deleted in another tab while its cover, menu or reading view is open; an archive from the card, a Favorite and the suggestion, with Undo, a refusal, an unknown outcome (kept, not kept, unsettled) and offline; a restore to each place of [Restore toasts](SPEC.md#restore-toasts-from-phase-73) with 열기 and 되돌리기, the dates read afterwards; the suggestion after a task's check, a last step, on Home, over several levels, once only, and none after a move, a trash or another tab's change; the Ideas page with every row placed, a new row, and a descriptor left by an older tab; keyboard alone; touch emulation; Hangul in the search; reduced motion; Korean and English; today's toasts before and after. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 74 (Trash screen) | §5.4, Default (`griddo`) light only, on 52 of its 53 scenes: the user judges the question windows with text alone and with a list (Tasks 379 and 380, by eye), the two columns with the list, its menu and busy row, the tree, the search, restoring, deleting, the keys and the chip; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 the 51 of `trash/*` (all but `due-a`, which is board only, and `restored-moved`, whose sentence went) and `toast/restored`; `rest` once more at 1280 and 1024 = 54 comparisons. The proposal `b7-chip/trash/tip` is compared by eye. `main` is checked at 1920, 1440, 1280 and 1024 and at 1024×640, and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: a restore from the list and from every depth of the tree to each place of [Restore toasts](SPEC.md#restore-toasts-from-phase-73), its Undo with the days left read afterwards; a full Grid, a refusal, an unknown outcome (kept, not kept, unsettled) and offline for a restore, a delete and 휴지통 비우기; the selection and the focus after each; an item restored, deleted and emptied in another tab while it is selected, while its question is open and while its toast shows; every question of the app in its new frame, where it is asked (`#/options/b9-set` by eye), the list of a project with a project archived on its own inside, which it does not name; a second tab that empties an empty Trash; a search with matches at three depths, cleared, and 휴지통 비우기 during it; items with 30, 3, 1 and 0 days left (the test data of Phase 72 has them); an idea with rows; an item deleted earlier; an item of an archived project; 200 items; keyboard alone; held keys; touch emulation; Hangul in the search; reduced motion; Korean and English. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 75 (the Calendar's rules) | No new look: unit tests, and the agent's isolated-browser checks on today's screens; the user sees the sentences of the new toasts and today's Calendar at acceptance. **The month:** a drag of 12px away from every edge of every tile and back, let go where it was pressed, at 1024, 1152, 1280, 1370 and 1920 wide, by mouse and touch, writes nothing, and wrote on the code before the fix; every other drag writes only to the day under the pointer. **What is in it:** the left list and the days over trees of three levels with ideas, built-in Nodes, finished, archived and trashed items, over a new year, a change of the clock and midnight; the seed's 206 tasks and 85 steps, with the time in the ledger. **What a drop does:** every row of SPEC's table for a project, a task and a step, with and without a time, each answer of each question by pointer and by key, both questions after one another; the parent moved, the item moved, finished or trashed in another tab while a question is open; refused, unknown (kept, not kept, unsettled) and offline; the one request of each; a pool to a pool, a day to a pool, its own day (Phase 67 mi-6 and mi-8). **A step's date with its place:** every condition of Phase 71 mi-1 as a test of its own, each proven once by taking its line out: several that waited, a step being deleted, a new step beside a place, a move by hand after the choice, two places with the first refused, a late answer, a newer choice, a task whose window was never open; the window closed in each state; the same by a drop with and without the window open. **Clearing and its Undo:** each kind, timed and all day, refused by each parent, the item dated, moved or trashed meanwhile. Korean and English. | Technical gates; the user's acceptance. |
| Phase 76 (the Calendar's screens, the balloon of a chip) | §5.4, Default (`griddo`) light only, on 25 of its 30 scenes: the user judges the cards with the week, a day's `+` and menu, the month with a day's list, the left list, the steps in it, the search, dragging, moving by key, the narrow window and the balloon, one stage each, against the board; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 all 25 (`week`, `placed`, `month`, `day-hover`, `day-menu`, `day-focus`, `month-hover`, `month-more`, `search-title`, `search-step`, `search-none`, `menu-task`, `menu-project`, `menu-step`, `drag-list`, `drag-to-list`, `closed`, `focus-search`, `focus-pill`, `focus-project`, `focus-task`, `list-in`, `day-crowded`, `done-shown`, `key-tip`), and where the board draws a narrow form once more `week` at 1512, 1280 and 1024 and `drag-list` at 1280 = 29 comparisons. The five `create*` scenes were built by Phases 65 and 68 and are not compared. The proposals `b7-late/b`, `b7-soft/c`, `b7-week/a` and `c`, `b7-chip/*/tip`, `b7-step/b`, `b7-mark/b` and `b5-keymove` are compared by eye; where a scene draws a step, a task without its chip or a list without 마감지남, the proposal wins. Nothing draws a step at 1024 and while it is dragged, and keys on a day: shown at their stage. `main` is checked at 1920, 1512, 1440, 1280 and 1024 wide and at 1024×640 in both views with the list open, closed and as a drawer, for overflow and cut words, and every new part in the real screen and in forced-colours mode. The agent's isolated-browser checks: the page before the items are read; a new guest and an account of the largest size, with the time of a drag's start and of a key in the search; the create window opened from a day of each view; every way in and out of a menu, the "+n" list, the drawer and the task window, with the focus given back, by Back on the production build; the whole Calendar by key alone; every drag by mouse, touch emulation and key from each place an item can stand in to a day, a neighbour's day, the list, the rail and nowhere; an item on screen three times; midnight and a deadline that passes while the page is open; items renamed, moved, finished, trashed and given a date in another tab, with a menu, a list or a drag open; a check that finishes a project's last task (from Phase 73 its suggestion); the launcher's and the task window's chips before and after; Hangul in the search; reduced motion; Korean and English. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 77 (an idea kept as done, candidates that stay) | No look: the database suites (`pnpm test:db`). **Keep as done and Reopen:** applied, already applied, another version, missing, not a Scratch, in Trash, archived, another account's; an open row, a candidate, nothing placed; both after each other. **A done Scratch:** each of the commands that the gate holds, Unstage and Scratch Archive sent once and refused with nothing written, and all applied after Reopen; a Trash and a restore, after which it is done with its old `mtime`; the Chunk writes and `update_bit()` leave a Scratch's status, with the status alone and beside another field, a restored backup makes a complete Scratch with an open row active and keeps one whose rows are all placed, in Trash too, and an ordinary Bit's suites stay unchanged and green. **Candidates in Trash:** none, one and many of both types, trashed and restored by `restore_bit()`, equal to before but for the Scratch's `version`; a set submitted, a wrong one and null; every command on a candidate of a trashed Scratch refused; `undo_restore()` of an idea; a permanent delete, Empty Trash, the cleanup and a backup with its restore; a Scratch trashed by the old function. **Together:** Keep as done against an Add, a Stage, an Undo of a placement and a Trash, in both orders, without a deadlock; cross-account; every written row in `changes`; every call of the deployed code by its old arguments; the one-time step on the old state by the new migrations alone. The store's verdicts (kept, not kept, changed, unsettled, offline), and the agent's isolated-browser check of today's Ideas and Trash pages. | Technical gates; the production close (CLAUDE.md). |
| Phase 78 (the Ideas page: writing and splitting) | §5.4, Default (`griddo`) light only, on its 37 scenes (PROMOTION_MAP §3.10): the user judges the list, the head with the rows (two stages), the candidates, and moving to Trash; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 all 37, `rest` once more at 1024 = 38 comparisons. `b9-edit/a`, `b9-changed/a` and the two questions of `b9-set` are compared by eye and win over `trash-confirm`, `trash-confirm-rows` and `row-delete`. **The outcome of every command** of the page by unit tests, each verdict proven once by taking it out: done, not done, refused by each code of SPEC's table, changed meanwhile, not known; 재시도 of each, twice, after the rows moved on and offline; what it was about gone by then; no reconcile function called and no request sent without a press. The look of the page before and after the tasks without one. The agent's isolated-browser checks: a whole pass by mouse and touch; two tabs on one idea (a row edited, staged, placed and deleted elsewhere while it is edited here; the idea trashed with a text begun); 보기 with a text begun in the same and in another idea; held keys; the account window over the page; 200 rows; every width from 1024 to 1920 and 1024×640; forced-colours mode; reduced motion; Korean and English. | The user's per-stage disposition plus technical gates; the phase counts its user visual judgments and its first-judgment pass rate (§5.4). |
| Phase 79 (the Ideas page: placing and finishing) | §5.4, Default (`griddo`) light only, on its 28 scenes (PROMOTION_MAP §3.10): the user judges the map, its search, the targets with the cards of placing, what was placed, the group of done ideas, the panel with a done idea, the narrow window and moving by key; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 all 28, and `title-over` once more at 1024 = 29 comparisons. `b9-done/a` and `b`, `b9-keys/a` and `b`, `b7-chip/ideas/tip` and the heads of `guide/ideas/3` are compared by eye and win over the scenes. The agent's isolated-browser checks: arrivals held, pressed, after five seconds, during a drag and under the pointer, several at once, one that goes again; the panel at the last placement, on opening, with a text begun, after 다시 열기, after an Undo; an idea finished, reopened and trashed in another tab; a done one found by the launcher, trashed, restored, with its place and its time; the Undo of a placement from a done idea; the badge; each column as a target, full, too deep, at 1024×640 with the floating card; the whole page by key alone; `main` at 1920, 1512, 1440, 1280 and 1024; an account of the largest size; forced-colours mode; reduced motion; touch emulation; Hangul in the search; Korean and English. | As Phase 78. |
| Phase 80 (demo items at a first sign-up, what a backup holds, what waited for Phase 73) | No look: the database suites (`pnpm test:db`), `pnpm check:edge` and the function's unit tests. **The marks:** one for each copied project, task and idea, none for a system Node, equal to the content computed once more apart from the SQL; a seed that fails leaves neither. **Every touch, one at a time, on a project, a task and an idea at each depth:** each content column changed (stays) and changed back (goes); a move, a Favorite, a trash, a restore, an archive, a stage, a change of type, a placement and its Undo, an order of steps (goes); a row added, edited, deleted (stays); what was made inside a demo project, moved in, moved out. Random sequences of a visitor's actions, compared with the rule written once more apart from the SQL. **The clearing:** never for a guest, never twice, never another account; nothing of what stays changes but for what went; Trash and the Archive; two entries at once and a write of another tab meanwhile, without a deadlock; a guest without marks; the change-set test with the deleted ids; the time on the limit-sized guest. **`count_guest_items()`** equals what the clearing then leaves. **What a backup holds:** another account's file, a guest, a name that is none, a changed `etag`, an old format, an oversized file, an empty account; no row, run or limit changed and no title in a log; the hosted gateway before the merge. **Backups of an account that was a guest:** the mark of its first backup counted from its first identity; a run that uploaded its file and then failed. **Accounts never entered:** one 6 and one 8 days old without an `accounts` row, with one, a guest, one signing in while the job runs. **The second cleaning and the contract:** the counts before and after; no caller in `src/`, in the deployed code or in a function; each removed name refused. | Technical gates; the `expert` review of each SQL task, `/advise` for the clearing; the production close (CLAUDE.md). |
| Phase 81 (state screens, the narrow and the wide window, the path) | §5.4, Default (`griddo`) light only, on its 35 scenes (PROMOTION_MAP §3.11): the user judges the frame, the unavailable Grid with the informing toasts, the expired screens, the narrow notice, the wide cells and the path, one stage each; the agent runs the comparison tool before every stage on that stage's scenes. At 1920×960 the 18 of `states/*` but `toast-limit`, and `grid/project-crumb` and `project-crumb-drag`; the 12 of `narrow/*` at the width each is drawn in; `grid/home-w2560` and `project-w2560` at 2560 = 34 comparisons. The agent's isolated-browser checks: every screen forced once, its focus and its buttons, in both languages, at 1920×960, 1024×640 and, where it can show there, 390; an error thrown in a page, in a layout and in the root, and an unknown address with a session, without one (no guest made) and in a narrow window; sharing closed, refused and missing, copying refused; the unavailable Grid after a seed, twenty times; cells of 119 and 120px, and a wide but low window; the path's menu by pointer, right-click and keys, while it folds, with a long name, in both orders with `Esc`, after an archive, a trash, a refusal and their Undo; forced-colours mode; reduced motion. | The user's per-stage disposition plus technical gates. |
| Phase 82 (the account window, signing in from a guest) | §5.4, Default (`griddo`) light only, on its 44 scenes (PROMOTION_MAP §3.11): the user judges the window with its backup line, the list with the restore, the deletion, the guest's window, the two blocking dialogs and the two ways, one stage each; the agent runs the comparison tool before every stage on that stage's scenes, at 1920×960 all but `dot-red` and `dot-yellow` = 42 comparisons. `b9-lang/*`, `b9-account/*` and `b9-existing/b` are compared by eye and win over `del-confirm`, `rs-confirm`. Every state of today's two windows and its tests kept; each step by `Esc`, its way back, `×`, a held key, a double click and a change of the page; a deletion that fails with the window open, closed, on another page; 열기 and the browser's Forward over the window; the list of a backup late, missing and failed; the language changed in each step. **Signing in from a guest,** by unit tests with a fake auth server: each of SPEC's seven points, each error code, each trip cancelled, left by Back and reloaded, two tabs, a lost answer of `ensure_account()`. **With the user, on the first local database, GitHub and Google:** a new identity; an existing account with and without items; the same email by the other provider; another account, used and never used, chosen the second time; the guest and its items are there after every one that does not enter. | The user's per-stage disposition; the user's own sign-ins; technical gates; after the deploy one first sign-up on production with an account that the user names. |
| Later visual-stage phases | §5.4: Default light at 1920×960 and 1024×768 for every compared scene, plus the widths where the area's narrow rules trip; wide layouts also at 1512, 1440 and 1280. Each phase's row is added at its `/craft-docs`. | The user's per-stage disposition plus technical gates. |
| Skin phases (Ink, retro-mac, neumorphism, claymorphism) | That theme, light, every scene of the phase's coverage rows at 1920×960, plus its trip widths and 1024; the theme's own board rows and kit pages. | The user's per-theme disposition; a structural need returns to the part's owner phase. |

**Dark mode until the link (user, 2026-12-13; default-theme-concept DECISION
"Dark mode after the launch", 2026-12-12):** until the link is published, no
phase designs, finishes or checks a dark look. Every visual check, the user's
and the agent's, runs in light only, and a phase plan's verification matrix
names light only; where an earlier row of this table or a recipe names
"light/dark" or "light and dark", read light. The launch ships light only (the
dark switch hidden, a system dark preference showing light), and the token
table keeps its dark column empty. In the "Supported-theme completion, plan
L7" row, "Light-only work is not a finished theme" reads: until the link a
theme is finished in light, and its dark finish belongs to the dark-mode work.
A topic DECISION passage written before 2026-12-12 that asks for dark (a
catalog or a check in light and dark, a dark/system switch) reads the same
way. Dark mode × 5 is planned as its own work after the link, as a value pass
over the semantic tokens.

Use the full gate declared in `CLAUDE.md`, with the approved task's direct test
targets. This section changes the applicable visual matrix, not the gate
commands or the skill procedure. A browser-dependent claim needs a fresh check
in the running app on the current code; a build pass, timestamps or an earlier
capture do not establish it.

### 5.3 Visual checks and independent dispositions

Check visual work in the running app with test data, never the user's own data
or the production database. The app runs on local Supabase,
signed in as a local test user seeded by the fixture script (`CLAUDE.md` Test
data).
Screenshots and browser output are shown to the user at a URL they can open and
are not committed. There is no per-task evidence report, assets directory or
capture count. The task's ledger checkpoint states briefly what was compared
(theme, region, state, comparison partner), the differences retained and why,
and the user's first judgment separately from the final disposition, so that
first-submission quality stays visible. Keep prototype native versus derived
fixtures and production-only states explicit. Never commit runtime, cache or
generated output, and never reuse past experiment code or assets.

Keep product/source disposition, implementation state, technical results and
user visual acceptance separate. Automated checks and implementer self-review
never declare visual acceptance or `[x]`; visual acceptance does not turn a
failed technical gate into a pass. A meaningful remaining difference requires
explicit user disposition. Task and phase acceptance follow `/run-task` and
`/end-phase`. This document records no new acceptance itself.

### 5.4 The final board as the visual answer key

From Phase 57 (visual stage; real-use `DECISION.md` "Visual task size" and
"Visual stage bundle 1"; the mockup `DECISION.md` "Round 2"). Every task
that builds or changes a surface drawn on the final mockup board follows this
section; §5.1 stays the Inbox/Triage-era rule for work outside it.

**The board.** Private repository `jwk26/grid-final-board`, branch `main`,
pinned at `d32fc5f` (routes `#/<screen>/<theme>/<state>`, `retro.html#/…`,
`neu.html#/…`, `clay.html#/…`); the old versioned board with the kit results
is branch `theme-board` at `ced637d`. Cite them by repository, commit and
route or file, never by folder path or port.

**What each source owns.**

| Fact | Authority | Canonical home |
|---|---|---|
| Behavior, data, rules, permissions | the DECISION entries (`2026-11-10-real-use-feedback`, `2026-11-10-default-theme-concept`, `2026-11-17-korean-first`) as promoted | SCHEMA, SPEC |
| Screen copy, Korean with its English pair | `2026-11-17-korean-first/copy/ko-copy.tsv`, columns 확정 and 영문 확정 (SPEC "English copy") | the copy resources (SPEC [Copy and Localization](SPEC.md#copy-and-localization)) |
| Colour, type, size, radius, border, shadow, motion values | computed styles of rendered board scenes and the kit results | DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57) token table |
| Fixed `data-*` slots, theme presentation settings | the kit results and `guide-targets.md` | DESIGN_TOKENS Visual Stage Contract |
| Layout, shape, state appearance | final-board scenes | the task's Visual reference line |
| Motion, timing, keyboard, drag, focus order | the DECISION text (the board is mostly still pictures) | SPEC, DESIGN_TOKENS [Motion Language](DESIGN_TOKENS.md#motion-language) |

The board never supplies behavior. A scene that is the only evidence for a
behavior stops the task for a decision (`/craft-docs` and `/run-task` stop
rules).

**Task format.** Each visual task names its answer key and multiplies it out,
for example:

```
Visual reference: grid-final-board@d32fc5f — #/trash/default/rest, #/trash/default/search-top,
  #/trash/default/empty (themes: Default; widths: 1920×960, 1024×768) = 3 × 1 × 2 = 6 comparisons
Copy: ko-copy.tsv 휴지통-1…40 · Tokens: DESIGN_TOKENS Visual Stage Contract · Behavior: SPEC §Trash
```

**Proposals for what the board lacks** (from bundle 4, user 2026-12-24). A look
or a wording that a plan needs and the board does not draw can be proposed in the
board repository before its task: on a branch of its own, in a separate worktree,
since the comparison tool runs only on a checkout that is clean and at `d32fc5f`.
What the user chooses is recorded in the topic's DECISION with branch, commit and
route, and the task cites it as its visual reference beside the board's scenes; it
is compared by eye at the stage, not by the tool. A choice that is not made in time
is shown at the stage as before.

**Comparison tool and task size.** Phase 57's comparison tool renders a
board scene and the same `main` screen 1:1 with the same data and window
size, pairs elements by their fixed `data-*` slots (a per-surface mapping
where the board has none), and lists the computed-style differences (colour,
size, spacing, border, radius, shadow, type) with side-by-side crops. The
working session runs it before every user stage, and again before Finish if a
later fix changed the look, and either closes each
difference or states why it stays; the user judges what remains and the
feel. A task is one surface; a stage is 5–10 scenes; a surface's first stage
is its resting scene. A stage whose first judgment fails twice stops the task
(`/run-task` "not converging"), and its remainder becomes a new task. Each
phase records its first-judgment pass rate (Phase 35: 13 of 21); if it stays
low, tasks go back to a smaller size.

**User visual judgments.** One user visual judgment is one stage in which the
user judges a rendered result against the board (a group of catalog parts, a
render check of the token table, a stage of a surface). The ledger counts
them per phase. The task's last stage is judged at its Finish stop, after the
reviews and the full gate (user, 2026-12-24).

**Coverage.** The promotion map assigns every row of the board's scene table
(`src/final/table.ts`, 486 rows) and every theme-only row of the retro-mac,
neumorphism and claymorphism boards to a phase, or marks it after the link,
gone or board only. A phase plan names its scenes; it is not approved while a
row of its scope is unassigned.

**Same data before comparing.** Compare with the same data, state, theme,
mode and viewport. The board draws one Korean demo world that follows the
guest seed (`copy/ko-demo.tsv`). The board-data fixture reproduces that
world through the app's own guest entry (a fresh local guest, whose first
`ensure_account` copies the seed; user, 2026-12-18, Task 277); until a surface's scenes have
it, data differences are listed apart from appearance differences and never
counted as matches or misses.

**Measuring the board.** Read computed styles, not the board's CSS. Board
traps: some scenes sit in a scaled stage (`getBoundingClientRect` returns
scaled values; use `offsetWidth`/`offsetHeight` or a 100px ruler); urgent
cards blink for about 1.8 s after load (wait 2.4 s); park the pointer off
the Grid before a capture, or an empty-cell `+` appears; a hash change does
not reload (go through `about:blank` between scenes); the grey label at the
bottom left is board chrome; confirm that the declared fonts loaded
(`document.fonts`) on both sides.

**Not carried over.** Board code, CSS, class names and scene components
(`CLAUDE.md` References); board-only scenes (option sheets, comparisons,
checklists, copy pages); leftovers listed in the mockup DECISION "Gathered
from the mockup handoffs"; rules a later decision removed (for example drag
tilt). Drawings made for Grid (icons, pixel icons, guide pictures) may be
imported as assets after review (`CLAUDE.md` References).

**Kept although the board lacks it.** Production states, commands, focus
behavior and accessibility the board does not draw (pending, error, locked,
recovery, unknown outcome, screen-reader names) stay; their look follows the
nearest drawn state of the same family and is shown to the user as a
proposal. Absence from the board never removes anything.

**Later decisions beat earlier drawings.** Where a DECISION line is later
than a scene and differs, the DECISION wins and the checkpoint lists the
difference. Where the board and a canonical document conflict on anything
but appearance, stop and ask.

**Widths.** Narrow-window rules work on the width of their own area
(container queries), not the window, since the rails differ per theme. Wide
layouts (Archive, 아이디어, Calendar) are checked at 1920, 1512, 1440, 1280
and 1024 in `main`, since the board drew 1920 frames scaled down.

**Hidden themes.** From Phase 57 only the visible themes are checked. Once a
hidden theme is unreachable (Phase 57, tested), the theme's CSS and the
theme-only assertions of its tests are not maintained: a phase that rebuilds
a part removes them for that part, keeping its behavior and role checks
(`data-*` slots, accessibility) without a theme, and the first skin phase
removes the rest before it draws (user, 2026-12-14, (B)).

**Checkpoint record.** The ledger checkpoint lists the scenes compared
(route × theme × width, with the total), the differences kept with their
reasons (a later DECISION, out of scope, data difference, not fixable here),
and the user's first judgment apart from the final disposition. Screenshots
are shown at a URL the user can open, never committed.

---

## 6. Architecture Conformance Checklist

This checklist is **project-specific**. It is derived from the project's canonical documents and the architecture rules in `CLAUDE.md`. `/end-phase` reads this section and enforces checks at two levels.

### Tier: Blocking

Violations of core architectural invariants. **Must be fixed before close-out / merge**, or the standard itself must be explicitly amended/deferred by the user.

#### Core Project Architecture

- [ ] **DataStore facade:** No component or hook imports `dexie` or `@supabase/supabase-js` directly for data access. All data access goes through `DataStore` interface methods. Only the store implementations import their libraries: `src/lib/db/supabase-client.ts`, `supabase-store.ts` and `snapshot-store.ts`; `src/lib/auth/session.ts` for auth, and from Phase 82 `src/lib/auth/second-session.ts`, which `session.ts` alone uses; and from Phase 52 `src/lib/backup/backup-client.ts` for the backup Edge Function, used by components only through `src/hooks/use-backup.ts` (backup B2). Hooks use `liveRead` for reactive subscriptions.
- [ ] **Reactive reads:** All data reads that feed UI are live: `liveRead` over the account snapshot. No one-time fetches for data that should be live (parent nodes, breadcrumbs, calendar items).
- [ ] **URL-driven navigation:** Routes follow canonical pattern: `/` (L0), `/grid/[id]` (L1+), `?bit=[id]` (popup). No programmatic state-based routing that bypasses URL.
- [ ] **Zod write-boundary:** Zod validation at write boundary only (`createNodeSchema.parse()`, `createBitSchema.parse()`, etc.). No read-path validation. The database constraints and the write functions' checks are the final gate (S12); client Zod gives immediate feedback.
- [ ] **State ownership by lifetime:** Durable domain truth stays behind DataStore/repository APIs. `triage-store.ts` owns the app-session selection, Pool query/collapse/scroll, and Explorer path/open-column/column-scroll state enumerated by SPEC. It may also hold mounted-page coordination state only when all of these hold: the state must be shared across separate component trees or several mounted hook instances; it is listed in SPEC's Mounted Inbox page session row; it is never persisted; and it ends by the reset rule SPEC gives it. Page-mounted hooks own drafts, search requests/results, Placement, Archive presentation, and Newly Placed/Undo. Pure data-query hooks do not import Zustand; a page/workflow coordinator may read only the declared app-session selectors needed to coordinate these owners. Stores never import DataStore or duplicate durable candidates.
- [ ] **Hook API boundary:** UI components import hooks, not DataStore. Hooks are the reactive data boundary. From Phase 64 `pnpm lint` enforces it (`eslint.config.mjs`, "The hook boundary"): everything in `src/` outside `src/hooks` imports only types from `datastore`, `supabase-store`, `supabase-calls`, `snapshot-store` and `supabase-client`; left out are tests, `src/lib/db/`, `src/lib/auth/session.ts` and `src/lib/dev/state-switch.ts`. A review still looks for what it does not see: the store of the session controller (`getSessionController().store`), a plain function that a hook's file exports and that reads or writes (`isIdeaLive()`, `promoteBit()`), and a second client made from `@supabase/supabase-js` (one is meant: `second-session.ts`, from Phase 82).
- [ ] **Lifecycle active-filter (archive sweep):** Every "active items" query filters `archivedAt = null` alongside `deletedAt = null` (L0 grid rendering also excludes `hiddenFromGrid = true`). Covers grid contents, node completion, calendar items, items pool, deadline urgency, global urgency, text search, grid occupancy, aging. Trash queries key off `deletedAt` only. (Added Batch 1 — SCHEMA.md Key Queries.)
- [ ] **Nothing out of sight:** no function leaves an item where no screen shows it: from Phase 72 no Bit is archived on its own or under a live Node, no item that is not in Trash lies under one in Trash, but for a Node archived on its own and what is below it, no live item lies under one in the Archive, and every item in Trash under an archived Node has an `archivedAt` (SCHEMA Hooks 4 to 6, 10 and 11). A change of what a restore, an archive or their Undo takes along is tested for both. One exception, for a time: until Phase 73 is deployed the Ideas page's [Archive] still archives a Scratch, and a tab opened before that deploy can archive one, or a Bit, later too; the first DB-lane phase opened after Phase 73 is deployed, not Phase 77, cleans up what they made (SCHEMA Hook 10, "No Bit archived on its own"), and until then it is no finding. A second one: a task archived by itself within 5 seconds of its project, left in the Archive by a restore of the project above (Phase 72 mi-3; SCHEMA Hook 10, "Accepted limits"). (User, 2026-12-29, 2026-12-31 and 2027-01-01.)
- [ ] **System-managed field guard:** `createNodeSchema` / `createBitSchema` never accept `systemRole`, `hiddenFromGrid`, or `archivedAt`. These are set only by system seeding (internal full-schema path) or the archive hooks — never from a user-facing create path. (Added Batch 1.)
- [ ] **System node lifecycle exclusion:** System nodes (`systemRole !== null`) are never soft-deleted/trashed or archived (Hooks 4 and 10). From Phase 60 the app writes no `hiddenFromGrid` change; the sidebar still lists them, and from Phase 62 no Grid shows one (`ensure_account()` keeps the flag true). (Added Batch 1.)
- [ ] **Unit tests run compiled code:** `pnpm test` compiles the files of `src/`, not the tests, with the React Compiler and the options that Next.js gives it (`vitest.config.ts`; `compiled-probe.test.tsx` fails without it). A fake hook tells React of its change, or gives a new object, as the real one does (`src/hooks/fake-hook-test-utils.ts`); a `useMemo` that makes something again for each X uses X in its body, since the compiler drops a dependency that the body does not read; a module's `let` that is read again after an `await` is read by a call, since the compiler takes it for a constant. (Phase 61 MI-1; Phase 64, Task 306)
- [ ] **A late answer keeps to what it was asked about:** an answer, a question, an open menu or a focus return that outlives its dialog, item or page changes only its own. After an `await` a component checks that the opening it began in is still shown (`src/hooks/use-opening.ts`); a question is sent once and closes only itself; a component that stays mounted resets its open menus, pickers and questions when its item changes; focus goes back only when nothing else has it. Fixing one place, search every `await` followed by a state change and every dialog fed by state that its page does not own. (Phase 60, Tasks 287, 289 and 290: a deadline was written to another Node, and to another Bit and its parent.)

#### Inbox/Triage Persistence And Authoritative Commands

- [ ] **Authoritative operation state:** No optimistic projection becomes
  mutation authority. Source truth remains visible until an authoritative
  result or complete postcondition is known. `pending` and `reconciling` are
  used only for genuine unresolved outcomes, preserve the operation identity
  and required locks, and do not imply a generic visual treatment. A lock held
  on an unknown outcome has a way out on every path: list each way the surface
  that could end it can disappear (no `reconcile` call, the row or candidate
  leaves the list, the panel remounts) and give each one a read-only check:
  at most once per path, and once more on a return to normal connection
  while that surface is gone, only after outage evidence (a failed probe or
  the browser's `offline` event) arrived since its last check or when that
  check started while the real connection was not normal; never a resend and
  never a timed retry loop (Phase 50, Tasks 245, 245A and 246; stabilization
  ST26, ST33, ST34, ST37, Phase 51). **From Phase 78** there is no held lock and no
  `reconcile` call: a command without an answer is judged once, by a pure function over the
  account read again after the request ended, and the lock ends with that verdict, with a
  toast when it is not "done" (SPEC [What became of a command](SPEC.md#what-became-of-a-command)).
- [ ] **Monotonic CAS / ABA protection:** Node, Bit, ScratchBreakdown, and
  StagedCandidate records use the revisions approved by SCHEMA. Every create
  starts at `version = 1`; every successful logical direct mutation advances
  the affected record exactly once. Breakdown Add/Delete also advances the
  surviving Scratch Bit aggregate version, and Stage/Unstage/Placement/Undo
  advance the surviving row/candidate owner required by SCHEMA. A parent whose
  only change is derived `mtime` does not advance. Public payloads cannot set
  versions, and verification catches both missing and double increments across
  direct, breadcrumb, and Hook 1/3/10/11 cascade paths.
- [ ] **Atomic complete postconditions:** Each canonical Add/Edit/Delete,
  Stage/Unstage, staged/direct Placement, source-aware Undo, Archive and Trash
  Scratch command validates and writes its complete postcondition
  in one repository transaction. Reconciliation classifies complete
  precondition, complete postcondition, or conflict; it never accepts one-sided
  success, compensates one side, selects another target, or retries from a
  heuristic. The authoritative result family is `applied`, `already_applied`,
  `not_applied`, `rejected`, and `conflict`; transport `unknown` is not a sixth
  repository result. Only an authoritative `not_applied` permits an allowed
  manual retry with the same stable ID. From Phase 78 재시도 sends the same command with the
  same IDs and versions after an outcome that is not known too, by the user's press and never by
  itself: the versions let it take effect once (user, 2027-01-01). Keep as done and Reopen
  (Phase 77) are such commands.
- [ ] **No general operation-log shortcut:** A general operation log, journal,
  outbox, or offline mutation queue is not introduced without a later canonical
  decision. `PendingOperationRecovery` identity cannot be reused as general
  mutation history, and the in-memory pending-write layer is never persisted or
  resent.
- [ ] **Durable Staging authority:** Breakdown rows remain dedicated
  `scratchBreakdowns` records outside Chunks. Durable `stagedCandidates` own
  staged truth and join display content from the authoritative source row;
  UI/session stores hold no candidate truth or candidate label snapshot.
  Breakdown rows and candidates do not participate in Bit auto-completion.
- [ ] **Archive evidence guard:** Inbox/Triage completion and Archive
  eligibility require an active Scratch, at least one persisted consumed row,
  zero unconsumed rows, and zero `stagedCandidates`, then revalidate the same
  facts in the Archive transaction. Empty history, all-staged rows, or rows
  removed without consumption never qualify; never rely on empty-array
  `every()` behavior. From Phase 73 there is no Archive of an idea; the same facts
  decide, in the app and again in the database, when an idea can be kept as done
  (SCHEMA Hook 15), and no command changes a done one until it is reopened (Phase 77).

#### Inbox/Triage Search And Mounted-Session Projection

- [ ] **Workflow-hook ownership:** The existing `useTriageDnd` export in
  `src/hooks/use-dnd.ts` owns Mouse/Touch sensors, drag snapshot, release-time
  drop intent, and feedback coordination, but no persistence sequencing;
  `use-triage-placement.ts` owns Placement state and atomic-command dispatch,
  and `use-archive-scratch.ts` owns Archive blockers, recovery, reconciliation,
  and terminal handoff. Components coordinate these hooks but never sequence
  repository writes.
- [ ] **Dedicated Explorer query boundary:** Whole-hierarchy Inbox/Triage
  search uses its dedicated traversal, ranking, cancellation, stale-response,
  ancestor-chain, breadcrumb, and path owners. It never extends or reuses
  global `searchAll()` / `use-search.ts`, never navigates to the general Grid
  route, and never creates a second path model. Valid result selection may
  update the canonical Inbox Explorer path and reveal state exactly as SPEC
  defines.
- [ ] **Page-session Newly Placed boundary:**
  `use-triage-newly-placed.ts` owns mounted-page marker/pinning, operation
  provenance, dependency projection, and Undo availability. Scratch, Grid
  column/path, theme, and locale changes preserve them; route exit or reload
  ends them. No Newly Placed field is persisted on Node, Bit, Breakdown, or
  candidate records.
- [ ] **Source-aware Undo:** Undo validates the actual created result and every
  dependency before mutation. Both variants atomically delete that exact
  created Node/Bit and restore the source row. A staging-source Undo also
  recreates the durable candidate; a direct-source Undo creates no candidate.
  Non-reversible results remain ordinary records and lose only the temporary
  Undo affordance.

#### Database, Accounts And Network

- [ ] **SQL function checklist (S38):** every database function states and
  satisfies: (1) its schema: `dev` only for local fixture code created by
  `supabase/seed.sql`, `public` only if the client calls it, otherwise
  `internal`; (2) its owner: `griddo_writer` for writes, the caller
  (`security invoker`) for reads, `postgres` for `internal.cleanup_guests()`,
  which `pg_cron` runs and which deletes auth users (SCHEMA §Account deletion
  fallback, recorded by Task 218), and for the `pg_cron` backup dispatch
  functions; the caller for the backup functions, which run as `service_role`
  with an explicit user id (SCHEMA §Backup functions, backup B9);
  (3) an empty `search_path` and schema-qualified names; (4) `EXECUTE` revoked
  from `public`, `anon` and `authenticated`, then granted to `authenticated`
  only for an exposed function, and to `service_role` only for a backup
  function and `internal.account_fingerprint`; (5) the locks of SCHEMA §Locks, taken before
  its checks and in the fixed order; (6) the result envelope with complete
  `changes`; (7) the account limits on every create path; (8) three tests:
  cross-account, concurrency and change-set match. Every task that changes SQL
  gets an `expert` review before acceptance. Lessons that refine these points:
  - (1) plpgsql resolves names at run time, so a local pass does not prove a
    function runs on production; a catalog test rejects a `dev.*` reference
    outside local fixture code (Phase 48, Task 237).
  - (5) a function that takes a parent id from the client checks the parent's
    role right after locking it and before locking any child row (Phase 44,
    Tasks 222–223).
  - A guard built from arguments is wrapped in `coalesce(…, false)`, since a
    null guard skips its `when` branch; test each null argument on a record
    where the other rules would pass (Phase 44, Task 224).
  - (8) a change-set test resets the `mtime` values before each call, since
    every write in one test transaction shares `now()`, and is proven once by
    dropping a row from the function's `changes`, which must fail it (Phase 43,
    Task 219).
  - A change applied to many functions is generated from
    `pg_get_functiondef()` after a reset, not from migration text, which later
    migrations may have redefined; a shared check stays executable by its
    `security invoker` callers (Phase 48, Task 235).
- [ ] **Account isolation (S14, S29):** RLS on every table with
  `(select auth.uid())` for client roles and `(select internal.uid())` for
  `griddo_writer`; composite foreign keys inside an account; no table
  write grant for a client role; `coverage.db.test.ts` passes; no client role
  can execute an `internal` function. Cross-account tests are blocking for
  every phase that adds a table or function. From Phase 52, `service_role`'s
  privileges in `app`, `internal` and `public` equal the SCHEMA §RLS and
  grants list (catalog test; `dev` and Supabase's own schemas excluded).
- [ ] **A guest loses nothing unknowingly** (from Phase 82; user, 2027-01-01): the clearing of demo items removes only what equals its mark (SCHEMA
  [Demo items at the first sign-up](SCHEMA.md#demo-items-at-the-first-sign-up-from-phase-80)), never for a guest and never without a mark; no sign-in takes a guest's place while it has items of its own
  before the visitor was told, and the account that takes it is known by then (this last clause goes, by the user's
  decision alone, if the check of SPEC [Signing in from a guest](SPEC.md#signing-in-from-a-guest-from-phase-82), point 5, is left out).
- [ ] **Server code boundary (backup B1, B10):** the only server code outside
  the database is the backup Edge Function in `supabase/functions/backup/`. It
  takes the user id only from the verified JWT's `sub`, or from the scheduled
  call authenticated by the shared secret, never from a request body, and it
  refuses a JWT whose `is_anonymous` claim is true.
  `supabase/functions/_shared/` holds no Deno or Node globals and passes both
  `tsc` and `deno check`; `pnpm check:edge` passes (once it is on `main`, from the Phase 52 merge). No new function or server
  runtime appears without a canonical decision. A browser-facing function path is
  proven on the hosted gateway before the merge (a CORS preflight right after
  the deploy and one call from the production origin), since the local Kong
  gateway adds CORS headers the hosted one does not (Phase 52, Task 259 MI-1).
- [ ] **Edge outcomes (backup B3–B7):** a backup or restore call that ends
  without an answer is never resent; its outcome comes from a status read sent
  after the request ended, and a restore's from its staging row, never from
  elapsed time. `EDGE_REQUEST_TIMEOUT_MS`, the function's wall clock and the
  `interrupted` threshold keep the SCHEMA §Account backup relation.
- [ ] **One action, one call (S08):** a user action is one function call;
  components and hooks never sequence several writes for one action. One exception
  (SPEC Quick add; user, 2026-12-26; from Phase 67): a create that names a cell and is
  definitely refused because the cell is taken (`cell_taken`) is sent once more, into the
  nearest empty cell of the account as read again; never a third time, and never after an
  unknown outcome. A second one (SPEC Bit Detail Popup, "A step's place"; user, 2026-12-27; from
  Phase 68): a date or a time chosen for a step is saved, and then the new order of the steps, in a
  second call; never after a date that was refused or is unknown, and a failed order leaves the date.
  It ends with Phase 75, which uses Phase 71's one call in the task window and on the Calendar (SCHEMA Hook 3; user, 2026-12-27): from then on a date and its place are one call.
- [ ] **Snapshot discipline (S07, S31, S32):** the snapshot base changes only
  from envelopes and refetches; a refetch sent before a write settled is
  discarded; a pending write is never persisted or resent; an unknown outcome
  refetches and keeps or rolls back, judged only from a refetch sent after the
  request ended (Phase 47 MI-1); a live read never sends a request whose answer
  changes the snapshot, and judges from the snapshot rows with a pure function
  instead (Phase 45, Task 228).
- [ ] **Migrations and production (S21, S34):** the schema changes only
  through `supabase/migrations/`; a phase that changes SQL closes with no new
  class of Security Advisor warning beyond the accepted list in SCHEMA
  §Database tests, and follows the CLAUDE.md Production order; a new instance
  of an accepted class (for example a new client write function's
  `authenticated_security_definer_function_executable`) is recorded in the
  ledger with its reason, and anything else is shown to the user, who accepts
  it there or has it fixed (user, Phase 53 Task 264). The CLI count is
  compared only with a baseline read the same way: `supabase db advisors
  --linked --project-ref <ref> --type security --level info` from a
  directory without `.env.local`, recorded with its flags; `--db-url` runs a
  smaller lint set whose count is not comparable (Phase 53 Task 264), and the
  default level drops the INFO results (Phase 54 close). In Phase 43 the CLI did not report the definer lint, while in
  Phase 53 the `--linked` read did; whether its count equals the dashboard
  list is unchecked, so the dashboard list stays the authority. No secret key
  in Git or client code. A security setting is proven by
  a request it refuses, since a check that reads the same with the setting on
  and off proves nothing (Phase 48, Task 240). A script that creates rows on
  production also cleans up on SIGINT and SIGTERM (Phase 48, Task 240), and
  its zero-residue count has a positive control that shows the place it
  watches held what the run wrote (Phase 53, Task 264 expert M1). `supabase
  secrets set` runs from a directory without `.env.local`, since the CLI also
  loads that file, and the names and sha256 digests are checked right after
  (Phase 53, Task 264 MI-5). A
  production `supabase db push` runs with `--skip-vault`, and the committed
  `config.toml` holds no section that a production deploy or push sends to the
  target with local values (`db push` upserts `[db.vault]`); a CLI upgrade
  checks that list again in the CLI's source (Phase 52, Tasks 255 MI-2 and
  259).
- [ ] **Test gate and lanes (S20, F33):** every DB-lane task runs
  `pnpm test:db`; an app-lane phase never edits `supabase/`, never adds a
  migration and never resets the DB lane's database; it works on the second
  local database and runs `pnpm test:db` there, only at its close (CLAUDE.md
  Local Supabase).
- [ ] **Feedback rules (F02, F11, F13, F14):** toasts go through the shared
  helper and only for the uses SPEC [Toasts](SPEC.md#toasts) lists; toast, app-state and blocking copy
  lives in `src/lib/copy/feedback.ts`; `DISPLAY_DELAY_MS` postpones
  presentation and never decides success.
- [ ] **Item status rule (F01, F03–F09):** every item-attached Inbox status is
  an icon, emphasis and tooltip on the item through the
  [Feedback Status Surfaces](DESIGN_TOKENS.md#feedback-status-surfaces) roles;
  success shows nothing on screen and is announced politely; only `?` and `!`
  add emphasis and never in the destructive red; decision surfaces keep their
  sentences; an Inbox status never toasts; an unavailable status control uses
  `aria-disabled`, never `disabled`. From Phase 78 an item shows the loader alone, and
  what was not done is a toast (SPEC [What became of a command](SPEC.md#what-became-of-a-command)).
- [ ] **Toasts, breadcrumb and switch (F12, F15, F22–F26, F30):** the toast stack
  sits at the top-left of the work area in the status tokens and lets the
  pointer through during a drag; no Grid cell is reserved for the breadcrumb,
  only its segments and chip take the pointer, and its Tab order comes from DOM
  placement; every server-side cell choice goes through
  `internal.pick_free_cell` and the client passes no reserved cells (F34,
  Task 249); the development state switch is
  absent from production builds.

#### Theme, Decision-Prerequisite, And Evidence Conformance

- [ ] **Shared production ownership:** Inbox/Triage uses one shared production
  component tree. Do not promote duplicate prototype routes, mock stores,
  variant/test controls, separate candidate handles, or route-local mutation
  architecture.
- [ ] **Semantic role/state and theme mapping:** Components expose canonical
  `data-triage-role` and composable `data-triage-state` bindings for `working`,
  `selected`, `staged`, `invalid`, `unavailable`, `pending-confirmation`,
  `pending`, `reconciling`, `success`, `newly-placed`, `completed`, and
  `local-alert`. Theme differences flow through semantic tokens/classes and
  approved realization components; outside the theme picker, components do not
  branch on `data-color-theme` or split into per-theme implementations. From
  Phase 57 they may read a theme presentation setting listed in DESIGN_TOKENS
  [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57),
  never a theme id, and a shared part carries its fixed `data-*` slots from
  its first build.
  Independent states never collapse into one flag, remain distinguishable by
  non-color cues, and do not use repeated blink, pulse, ping, bounce, spin, or
  flicker as ambient status; the F03 loader's rotation after the display delay,
  static under reduced motion, is the one exception. Extend existing semantic token → region/element/
  state alias → centralized theme/mode values consumed by shared elements;
  not every pixel needs a token, and theme-ID JSX forks, test-ID styling or
  accumulating override patches are not the realization method.
- [ ] **Decision-prerequisite no-fallback:** A user-owned visual/content gate
  does not authorize an exact effect, duration, copy, placement, layout, icon,
  or per-theme value until its matching decision is recorded (a Phase 24 DP
  receipt or a later decision committed to the plan). Adjacent dialogs, cards,
  search bodies, chrome, generic statuses, and existing global tokens are not
  substitutes.
- [ ] **Source-only versus rendered evidence:** Source declarations, rendered
  observations, and user-visible acceptance evidence are labeled separately.
  A rendered-fidelity claim names the route, state, stable viewport, theme/mode,
  and actual capture or interaction evidence. Source-only recipes are never
  rendered proof, and their observed literals are not copied as exact production
  values unless an approved adoption trace grants that authority.
- [ ] **First-submission fidelity:** For an approved source-backed region,
  perform the element-level actual-rendered comparison and internal refinement
  in §5.1 before presenting the first result. Page colors, CSS-string checks or
  a wide screenshot alone are not proof of every child element/state.
- [ ] **Applicable-theme staged verification:** Apply §5.2's regional,
  supported-theme and phase matrices to the exact task scope.
  Evidence covers contrast, `focus-visible`, non-color cues, reduced motion,
  touch targets, hidden-scrollbar reachability, section-scoped overlays and
  recipe/state facts without inventing mobile or absent-prototype coverage.
  The Phase 40 full-campaign matrix is retired (feedback F28, 2026-10-22): its
  data and command checks pass to the SaaS database suites and its visual
  matrices to the theme stage. Phase 31 technical close was not campaign
  completion.
- [ ] **No clipping or shared-style leakage:** Fixed height/overflow must not
  hide editors, actions, status, recovery, caret or focus. Check actual loaded
  fonts/cascade/geometry and regress previously accepted regions/themes when
  shared structure changes. A measured DP/geometry conflict requires the
  affected-slice Q02 disposition, not silent styling discretion.
- [ ] **Centralized copy and deferral boundary:** Shared English labels, status
  text, accessible names, and theme display aliases are centrally owned. From
  Phase 57 the Korean and English resources, the particle helper, the date
  formatter and the composition guard (SPEC [Copy and Localization](SPEC.md#copy-and-localization))
  are the only owners: a redrawn screen takes its strings from the resources,
  and Enter during IME composition never submits or commits in any text field.
  The Neumorphism water-lens and keyboard Placement entry remain outside
  implementation until their own approved promotion; the shared BitCard
  redesign belongs to the card family phase.

### Tier: Advisory

Important issues that should be surfaced and recorded, but do not automatically block closing. Closing continues with explicit acknowledgement.

- [ ] **File organization:** New files follow `CLAUDE.md` Key Paths, SPEC Key
  File Paths, and the approved EXECUTION_PLAN. Utilities, hooks, stores,
  components, tests, and review artifacts stay with their declared owner.
- [ ] **Snapshot-first presentation:** Routine reads over the account snapshot
  do not invent loading chrome; the only loading surface is the app-level
  loading screen after `DISPLAY_DELAY_MS`. Genuine pending, transport-unknown, and reconciliation states
  preserve usable authoritative content rather than replacing whole surfaces
  with a generic spinner or skeleton; any waiting indicator, the F03 loader
  included, corresponds to a real unresolved operation.

### Updating this checklist

When canonical architecture or `CLAUDE.md` rules change, update this checklist to match. The checklist should always reflect current approved intent. When adding new items, explicitly assign them to Blocking or Advisory.

---

## Phase 8 Verification Note

Phase 8 is a pilot for surface recipe-based implementation fidelity. At closing:
- Take screenshot(s) of the Bit Detail surface in light and dark mode
- Compare against `docs/DESIGN_TOKENS.md` § Surface Recipes → Bit Detail Surface (gone with Phase 68, which redrew the window)
- Compare against `references/bitdetail0.png`
- Fix clear, meaningful deviations only — do not iterate beyond one correction pass
- Record the implementation/verification findings in `docs/reviews/phase-8-workflow-pilot-record.md`
- Before considering Phase 8 fully closed, write a workflow update recommendation based on the pilot evidence

---

## Origin

This standard was developed from a comprehensive omission audit of the griddo project (2026-03-26). The audit identified 20 items across five tiers, including plan omissions, false completions, and implementation deviations. See `docs/OMISSION_AUDIT.md` for the full remediation record.

The key lesson: the biggest risk in document-driven development is not missing implementation — it is that behaviors promised in PRD/SPEC often do not get strong enough ownership in EXECUTION_PLAN.md, especially around interaction details that look inferable but are not safe to leave implicit.
