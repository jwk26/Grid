# Phase 55 — Real-use basket

## Completion-time scope

Closed 2026-12-13. Tasks 267–272 are user-accepted. App lane, on branch
`phase-55/real-use-basket`, beside the DB lane's Phase 56, which merged first
(this branch took `main` before Task 268, `fd832ed4`). The Inbox and Archive
pages create like Home (a Node at L0, a Bit with a required parent), and the
parent selector lists only live ordinary Nodes at levels 0–2, never below a
left-out one, with the `can't hold it` refusal line (267); the DP-VQ01 and
Scratch-conflict tests wait for the rendered `Copied`, Next.js and
`eslint-config-next` move to 16.5.1 with nine reasoned lint disables (mi-1)
and no `AGENTS.md`, and Phase 51 mi-3 and Phase 53 mi-5 close (268); the
create and edit dialogs keep their title and buttons in view with an inner
scroll (269); dialog creates start in the kind's half of the Grid (270); a
complete Bit has no urgency blink, no `Done?` overlay and no Calendar dot, and
a Bit without Chunks can be promoted (271); aging uses 0–6 / 7–13 / 14+ days,
a Node's age over every live depth, and pauses for a deadline, completion and
a waiting Node, from one account-wide pass (`useAgingInputs`) (272). No
migration: the merge is the deploy. Workflow trial #8 ran here (one Opus
`/run-task` session per task with `expert` and `worker` subagents, no advisory
session); its result is judged in the post-55/56 review session (user,
2026-12-13). The post-merge production check is done and recorded by that
session (user, 2026-12-13). Deferred: mi-1 (no task bound), mi-2 and mi-3 (P4
dialog phase), mi-4, mi-6 and mi-7 (card family phase).

## Task contracts at close

Rule changes and fixes that leave the look as it is (DECISION "Phases",
Phase 55). Branch `phase-55/real-use-basket`.

**Workflow trial (user, 2026-12-12; workflow issue #8):** each task runs in one
Opus (effort high) `/run-task` session with no advisory session; spec-complete
pieces go to single-use Sonnet `worker` subagents; an `expert` subagent
reviews the work plan, every stage that changes logic and the finish, written
in the ledger as `Review (expert, …)`. The close compares the phase with
Phases 51–54 (user relays, rounds to acceptance, defects after acceptance,
usage per task, the user's sense of it). The visual task size rule
("Visual task size") starts with the first visual phase, not here.

**Task order:** 267 → 268 → 269 → 270 → 271 → 272, each waiting for the one
before (267, 269 and 270 share the create dialogs and `grid-runtime.tsx`; 271
and 272 share `bit-card.tsx`; 268 changes the framework under all of them).

### Shared rules for every Phase 55 task

- **Gates:** the CLAUDE.md gate without `pnpm test:db` and `pnpm check:edge`
  on every task; the phase close runs both once under the Local Supabase
  rule. Until Task 268 lands, every gate names the Phase 53 mi-5 test and its
  result.
- **Database:** no task edits `supabase/`, adds a migration or resets the
  local database; a task seeds again after a DB-lane reset. A task that finds
  it needs SQL stops and reports to the user.
- **Look:** no colour, size, spacing or motion changes beyond what a task
  names; the urgency levels stay three. Pure rules live in `src/lib/utils/`
  with unit tests (SPEC Architecture Decision 14).
- **Checks:** the agent runs every functional check (tests, and the isolated
  Playwright browser on local Supabase seeded by
  `scripts/dev-fixtures/inbox-triage.js`). Only Task 269 has a user visual
  checkpoint (PLANNING_STANDARD §5.2).
- **Review:** the workflow trial above; every task gets an `expert` review of
  its finish before acceptance.
- **Production:** no migration, so the merge is the deploy.
- **Daily-use findings:** a bug the user finds in real use during the phase
  goes into the Phase 55 ledger; the user decides by its size whether it joins
  this phase or is deferred.

### Task 267: [x] Create from outside a Grid (R23)

**Files and actions:**
- `src/components/layout/grid-runtime.tsx` and test: on a system Node's route
  (`systemRole` `inbox` or `archive_view`), Add Node creates at L0
  (`parentId` null, level 0, L0 occupancy) and Add Bit opens the dialog with
  the parent selector required and no default parent; a system Node is never
  passed as a dialog parent. Every place that reads the routed Node for a
  create follows: the Node dialog's `level` (L0's fields, so no Deadline field
  appears for a Node going to Home), the parent-deadline check (none for L0),
  the Bit's `effectiveParentId` (the chosen parent only) and the
  no-empty-cell `{target}` (`Home` for a Node). Ordinary routes are
  unchanged.
- `src/components/calendar/parent-node-selector.tsx` and test: list only live
  ordinary Nodes, levels 0–2: leave out `systemRole !== null`, `deletedAt`,
  `archivedAt` and every Node below a left-out one, at every drill level.
- `src/app/calendar/layout.tsx` and test: the Calendar creates keep their
  targets (Node at L0; Bit under the drilled-into Node) and use the same
  selector rules: a drilled-into Node that fails them (the Inbox, the Archive,
  a trashed or archived Node) is not preselected, and the selector opens with
  no parent.
- `src/lib/feedback/create-refusal.ts`, `src/lib/copy/feedback.ts` and tests:
  the create-refusal lines of SPEC §Feedback copy (a retry can change it:
  `Try again`; `invalid_target`, `parent_inactive`, `not_found`: the
  `can't hold it` line; `account_missing`: the `Try again` line;
  `deadline_exceeds_parent`: the existing deadline
  line, matched by its `DeadlineConflictError` from `supabase-store.ts`, and
  tested with the server's refusal, not a hand-made code; `account_limit` as
  today).

**Dependencies:** this phase's lifecycle gate.

**Authority:** R23; P4 "Small-fix basket now"; SPEC Quick Capture Create
(Outside a Grid, Parent selector) and §Feedback copy; real-use `NOTES.md`
"R23 and R24 code check".

**Observable acceptance:** on the Inbox page, Add Node creates a Node on Home
and Add Bit asks for a parent; neither creates a Scratch nor shows a refusal;
on the Archive page both work the same way, and the Node dialog there shows
Home's fields (no Deadline field); with the Calendar Pool drilled into the
Inbox or the Archive, Add Bit opens the selector with no parent; the parent
selector, from Home, the Inbox, the Archive and the Calendar, never offers the
Inbox, the Archive, a trashed or archived Node, or a Node inside one; a create refused for
`invalid_target` (forced) shows the `can't hold it` line without `Try again`,
and an unknown outcome still shows `Try again`.

**Verification:** gate; unit tests for the target choice per route and the
selector filter; a test per refusal code; an isolated-browser check by the
agent of both pages and the selector.

**Commit message:** `fix(create): treat system Node pages as outside a Grid and hide system Nodes from the parent selector`.

### Task 268: [x] Test timing and the Next.js recheck (Phase 53 mi-5, Phase 51 mi-3)

**Files and actions:**
- `src/components/triage/triage-workspace.test.tsx` (and the test helpers it
  uses): find why "renders the dedicated DP-VQ01 surface paused with every
  full source-labeled draft" fails under full-suite load (the deferred row's
  lead: it does not wait for the state change behind the `Copied` button);
  make it wait on the observable state, not on time; no product change unless
  the cause is in product code, which then stops for the user.
- `package.json`, `pnpm-lock.yaml`: `next` and `eslint-config-next` (pinned
  together, 16.2.1 today) to the latest 16.x release at the task's start; fix
  only what the upgrade breaks.
- Recheck Phase 51 mi-3 on the production build (`pnpm build` and `next
  start`): a cold load of `/calendar/monthly?bit=<missing id>`, `/?bit=<id>`
  then `Esc`, and `/trash?bit=<archived Bit id>`.

**Dependencies:** Task 267.

**Authority:** `Issues_Deferred.md` rows Phase 53 mi-5 ("Fix the test in the
FE/Visual pass", user 2026-11-09) and Phase 51 mi-3 ("Recheck at the next
Next.js upgrade", user 2026-11-05); DECISION "Phases" (Phase 55 basket) and
"Phases 55 and 56 promoted" (the upgrade itself, user 2026-12-12).

**Observable acceptance:** five consecutive full `pnpm test` runs pass with
that test included; the app runs on the new Next.js version with the full
gate green and no new console error on Home, a Grid, the Inbox, the Calendar
and Trash; the ledger records the mi-3 recheck result per route. If the three
loads remove `?bit=` and close the popup, mi-3 goes to the user to close; if
not, the result goes to the user, who decides its size (no hook-local
workaround: Phase 51 rejected A2).

**Verification:** gate five times for the test; the production-build loads by
the agent.

**Commit message:** `chore(deps): move to the latest Next.js 16 and stabilize the DP-VQ01 workspace test`.

### Task 269: [x] Create and edit dialogs fit the window (R24 interim)

**Files and actions:**
- `src/components/grid/create-node-dialog.tsx`,
  `src/components/grid/create-bit-dialog.tsx`,
  `src/components/grid/edit-node-dialog.tsx` and their tests (and the shared
  dialog primitive only if the fit cannot be done per dialog): header (title)
  and footer (buttons) stay in view; the fields between them scroll inside
  with the scrollbar chrome hidden, in every theme; the dialog height is capped
  by the viewport. The four-row icon grid and the description field keep their
  look (the redesign is the P4 phase).

**Dependencies:** Task 268.

**Authority:** R24; P4 "Dialogs fit the window" (interim only, "Small-fix
basket now"); SPEC Quick Capture Create (Fit).

**Observable acceptance:** at 1920×960 (a 1920×1080 screen's content area)
and at 1024×768, the Create Bit dialog with the parent selector open, the
Create Node dialog and the Edit Node dialog show their title and buttons
without page zoom; the fields scroll inside by wheel, touch and keyboard
(Tab into a hidden field scrolls it into view); in `retro-mac`, `neumorphism`
and `claymorphism`, light only, nothing overflows (dark is not checked:
PLANNING_STANDARD §5.2 "Dark mode until the link", user 2026-12-13).

**Verification:** gate; tests that the header and footer sit outside the
scroll region; the agent's checks at both sizes in all four themes; the user's
visual check of the three dialogs in `griddo` light at 1920×960 in the
prepared window.

**Commit message:** `fix(dialogs): keep create and edit dialog actions in view with an inner scroll`.

### Task 270: [x] Start new items in their own half of the Grid (P4-5)

**Files and actions:**
- A new pure function in `src/lib/utils/` (beside `bfs.ts`) and its test:
  given the occupied cells and the kind (Node or Bit), return the first empty
  cell of the kind's half (Node columns 0–8, Bit columns 9–17) in reading
  order, then of the other half in the same order, else none.
- `src/components/layout/grid-runtime.tsx` and `src/app/calendar/layout.tsx`
  and tests: every dialog create in `auto` placement uses it; an edit-mode
  empty-cell create keeps its cell; `findNearestEmptyCell` stays for its
  other callers (drag moves, Show on Grid).
- `create-node-dialog.tsx`, `create-bit-dialog.tsx`: the description lines of
  SPEC §Feedback copy.

**Dependencies:** Task 269.

**Authority:** P4-5; SPEC Quick Capture Create (Placement) and §Feedback copy.

**Observable acceptance:** on an empty L1 Grid, three new Nodes land in
columns 0, 1, 2 of row 0 and three new Bits in columns 9, 10, 11 of row 0;
with the left half full, a new Node takes the right half's first empty cell;
with both full, the dialog shows the no-empty-cell line and keeps the title;
a create on an edit-mode empty cell lands in that cell; from the Calendar and
from L0 the same rule holds in the target Grid.

**Verification:** gate; unit tests for both halves, overflow and full;
the agent's browser check of the five cases.

**Commit message:** `feat(grid): place new Nodes from the left half and new Bits from the right half`.

### Task 271: [x] A complete Bit has no urgency; Promote without Chunks (R11, P2)

**Files and actions:**
- `src/components/grid/bit-card.tsx` and test: no urgency blink for a Bit
  with `status === "complete"`, and no past-deadline `Done?` overlay on it
  (its question is already answered); the rest of the completed look,
  the date colour included, is unchanged (card family phase).
- `src/hooks/use-global-urgency.ts` and test: leave out complete Bits.
- `src/components/bit-detail/bit-detail-popup.tsx` and test: drop `hasChunks`
  from `canPromote`; the other conditions stay.

**Dependencies:** Task 270.

**Authority:** R11; P2 "Promote to Node"; SPEC Complete Bit urgency, Bit
Detail Popup (Promote to Node); SCHEMA Key Queries (Global urgency), Hook 9.

**Observable acceptance:** a complete Bit due tomorrow does not blink on the
Grid, and with it as the only near-deadline item the Calendar sidebar dot does
not show; a complete Bit past its deadline shows no `Done?` overlay; marking it active again brings both back; a Bit without Chunks in an
L1 Grid offers Promote to Node and becomes an empty Node in the same cell; a
Bit in an L3 Grid (inside a level-2 Node) or with a title over 100 characters still does not offer it.

**Verification:** gate; tests for the three changes; the agent's browser
check, Promote included on local Supabase.

**Commit message:** `fix(grid): stop urgency on complete Bits and allow promoting a Bit without Chunks`.

### Task 272: [x] Aging rules (P1-1 with the mockup's amendments)

**Files and actions:**
- `src/lib/utils/completion.ts` and test: Node completion by SCHEMA (direct
  live Nodes and Bits, recursive, empty Nodes left out, level 0 never), over
  the snapshot's Nodes and Bits.
- `src/lib/utils/aging.ts` and test, `src/lib/constants.ts`: thresholds 0–6 /
  7–13 / 14+; the item's age as SCHEMA Key Queries (Aging state) defines it
  (a Node's latest `mtime` over every live depth); no state for a system
  Node, an item with a deadline, a complete Bit, a complete Node, or a
  waiting Node (no own deadline, at least one live open item directly
  inside, and every such item with its own deadline ahead; user,
  2026-12-12). The filter values stay.
- The aging read: one account-wide pass per snapshot change (a hook over the
  snapshot, not a walk per card render) computes each Node's age and
  completion; `src/components/grid/node-card.tsx`, `bit-card.tsx`,
  `grid-view.tsx` and `src/components/triage/hierarchy-explorer.tsx` (which
  renders the same cards in the Inbox Explorer) read it, with tests. The
  cards fade where they do today (the Grid and the Inbox Explorer); Calendar,
  search and Trash show none.
- No seed change (the fixture lives in `supabase/seed.sql`, DB lane): ages
  are set in unit and component tests with an injected clock; the browser
  check moves Playwright's clock past the thresholds on the seeded data for
  the thresholds, deadline and complete cases (the server stamps `mtime`, so
  the depth and completion cases are component tests only).

**Dependencies:** Task 271.

**Authority:** P1-1 rules a–e; DECISION "Phases 55 and 56 promoted" (aging as
promoted); mockup "Completion rule", "Aging and deadlines", "Aging pause";
SCHEMA nodes Completion, Hook 1 (age note), Key Queries (Node completion
check, Aging state).

**Observable acceptance:** with the clock moved forward: a Bit untouched for
6 days is fresh and for 7 stagnant, 14 neglected; the same Bit with any deadline, ahead or past, or
complete, is fresh; an L0 Node whose own `mtime` is 20 days old but with a Bit
two levels down edited today is fresh; an L1 Node whose direct Nodes and
Bits are all complete is fresh (an L0 Node never completes, so it ages by its
age); an L1 Node without its own deadline whose open items directly inside
all have their own deadline ahead is fresh (waiting), and the same Node with
one open item without a deadline, or with one past its deadline, ages by its
age; a complete item inside does not count as open, an empty child Node is
left out, and a child Node without its own deadline does not count as
waiting; a Node with an empty child Node and one active Bit
ages by its age; the Inbox and the Archive never fade; an Inbox Explorer
card follows the same rules as its Grid card.

**Verification:** gate; unit tests for completion and aging over every
case above; the agent's browser check on seeded data.

**Commit message:** `feat(grid): age items weekly over every depth and pause aging for deadlines and completion`.
