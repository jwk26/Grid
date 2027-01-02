# Real-Use Feedback (2026-11-10) — Classification and Index

## Table of Contents

- [Metadata](#metadata) · [Summary](#summary) · [Items](#items) · [Decisions](#decisions-user-2026-11-10) · [Open questions](#open-questions)
- [Frame](#frame-user-agreed-2026-11-10) · [Coverage matrix](#coverage-matrix-homes-follow-the-decisions-below-superseded-rows-say-so) · [Shared rules](#shared-rules-user-2026-11-10) · [Publish line](#publish-line-user-2026-11-10) · [Aging](#aging-user-2026-11-10)
- [P2 option menu](#p2-option-menu) · [P3 command input](#p3-command-input-user-2026-11-10) · [P4 Add/Edit dialog](#p4-addedit-dialog) · [Sidebar zone B](#sidebar-zone-b-user-2026-11-10) · [System Nodes in the guide](#system-nodes-in-the-first-run-guide-user-2026-11-10)
- [P1 card family](#p1-card-family) · [P5 sidebar](#p5-sidebar) · [P7 and P8](#p7-and-p8-user-2026-11-11) · [Trash](#trash-user-2026-11-11-r17-completed) · [Phases](#phases-user-2026-11-11) · [Discussion order](#discussion-order-user-agreed-2026-11-10)

Later sections amend earlier ones where they differ (for example P5-1 withdraws
R7 and changes zone C).

## Metadata

- Created: 2026-11-10
- Updated: 2026-11-11 (control tower discussion closed: shared rules, publish line, P1–P5, P7–P8, Trash, phases); 2026-12-12 (Phases: after the mockup; Phases 55 and 56 promoted; Supabase CLI v3 out of Phase 56); 2026-12-14, 2026-12-21 and 2026-12-24 (visual stage bundles 1 to 4); 2026-12-26 (Trash and Archive, a DB phase of its own); 2026-12-27 (visual stage bundle 6); 2026-12-31 (visual stage bundle 8)
- Readiness: draft
- Category: planning index
- Source project: GridDO
- Source topic: the user's real-use feedback after the Phase 54 merge (raw text and code check in `NOTES.md`)
- Source prototype: n/a (favorites reference: `2026-05-18-favorites`, view-only)
- Tags: real-use-feedback, sidebar, settings, context-menu, system-nodes, calendar, favorites, create-flow, command-palette, search, trash, archive, scrollbar, urgency, oauth-branding
- Dependencies: `2026-10-17-theme-scope-replan` (theme stage index), `2026-10-20-command-palette-default-behavior`, `2026-10-31-first-run-grid-tour`, `2026-05-18-favorites`, `2026-05-26-create-modal-design`, `2026-10-31-grid-bit-card-footprint`, `2026-04-28-archive-view-and-restore`, `2026-04-28-quick-capture-entry-surface`

## Summary

The user used Grid for real after the backend phases (51–54) and wrote 21
feedback items (R1–R21), then answered the control tower's first review
(R22 added). This entry gives each item its kind, lane and the topic it joins,
records the user's decisions, and lists what is still open. It is an index, like
`2026-10-17-theme-scope-replan`; each group gets a code-ready decision before
`/craft-docs`.

The feedback moves the FE/Visual pass: much of it changes how things work, not
only how they look. Surfaces whose function is about to change are not themed
first.

## Items

Kind: **Fix** = a spec gap or defect; **Rule** = a small rule change;
**Interaction** = a behavior change whose shape is mostly given; **IA** =
information architecture; **Function** = what a surface is for; **Visual** =
theme-stage look; **Config** = production configuration.

| ID | Item | Kind | Lane | State |
|---|---|---|---|---|
| R1 | Sidebar zones and order; Backup into Account; theme and dark mode into Settings | IA | app | decided; edit mode retired (P2-1) |
| R2 | Sidebar hide | — | — | **dropped** (user) |
| R3 | Drag time: no icon swap; unusable sidebar icons dim | Interaction | app | decided; zone B rule below |
| R4 | Inbox and Archive in one place (Grid by default, or the sidebar) | IA | app | decided |
| R5 | Calendar becomes a system Node | IA | **db** | decided (direction) |
| R6 | Favorites: one concept, sidebar slots, drawer | IA | **db** | decided (Sidebar zone B); flag storage open |
| R7 | Settings button | — | — | **withdrawn** (user, 2026-11-11; P5-1) |
| R8 | Right-click option menu on Node and Bit | Interaction | app | decided |
| R9 | Replace the top-right `...` with another visible entry | Interaction | app | decided, UI open |
| R10 | Limit the Bit by the drop-zone size | IA | **db** | decided (in `2026-10-31-grid-bit-card-footprint`) |
| R11 | A completed Bit drops the near-deadline alert | Fix | app | decided |
| R12 | Theme the Create/Edit dialogs, after R21 | Visual | app | decided |
| R13 | One "Item" for Node and Bit | — | — | **replaced by R21** (user) |
| R14 | Calendar Pool: align its top item with the sidebar; theme it | Fix + Visual | app | decided |
| R15 | Calendar Node/Bit cards use the Inbox Explorer cards | Visual | app | decided |
| R16 | Hidden scrollbars with an overflow cue; Calendar first | Rule | app | decided |
| R17 | Trash: depth, search, sort, layout, cards | Function + Visual | app | decided, restore confirm open |
| R18 | Archive purpose and UI | Function + Visual | app | **settled in the concept/mockup session** (user) |
| R19 | Search placeholder and scope | Rule | app | decided, Scratch search is new scope |
| R20 | Replace "Fixed Menu" with an `esc` hint | Fix (copy) | app | decided |
| R21 | One search input; create targets; Add Node / Add Bit; `+` menu | IA | app | decided, `+` header open |
| R23 | **Production defect:** `+` on the Inbox page offers Node and Bit; Node fails with "Couldn't create … Try again.", Bit silently becomes a Scratch; the parent list offers Inbox and Archive | Fix | app | found 2026-11-10; the user confirmed on the Archive page too (Node and Bit both fail); basket, first (user) |
| R24 | The create dialogs do not fit a 1920×1080 window (cut at top and bottom; usable only at 90% zoom) | Fix | app | found 2026-11-10; basket, first (user) |
| R22 | Google sign-in shows the Supabase project domain and no logo | Config (+ app) | — | last, right before the link (user); options in `NOTES.md` |

## Decisions (user, 2026-11-10)

- **R1:** the sidebar has three internal zones, top to bottom: **A** Home, Add,
  Search; **B** system Nodes and Favorites; **C** Trash, Settings, Account
  (amended 2026-11-11 by P5-1: no Settings; C is Trash, Appearance, Account,
  with light/dark/system inside Appearance).
  Users never see the zone names; dividers separate the zones. Color theme and
  dark/light move into Settings; Backup moves into Account.
- **R2:** dropped. Hiding a 48px sidebar gains too little.
- **R3:** nothing on the sidebar is usable during a Node or Bit drag, so every
  sidebar icon dims; icons are never swapped during a drag.
- **R4:** a system Node is on the Grid or on the sidebar, never both. Its Grid
  card shows no badge.
- **R5:** ~~Calendar becomes a system Node next to Inbox and Archive.~~ **Changed (user,
  2026-12-26): the Calendar is no stored project.** It was to be one so that it could
  stand in a cell of Home; since 2026-11-22 the three built-in entries stand in the
  sidebar only, so nothing needs its row. The screen is the same and its address stays
  `/calendar/weekly` ("Visual stage bundle 6"). The first-run
  guide does not lead with moving them; ~~the right-click menu of the three
  system Nodes offers "Add to sidebar"~~ (their menu is Open alone, 2026-11-22).
- **R6:** one Favorite concept. Zone B holds at most 5 entries (system Nodes and
  Favorites; five Favorites whatever the built-in entries, user, 2026-11-16); beyond that a drawer button opens the rest. Dotted Node
  placeholders in zone B signal that a Node can be dragged there. The favorites
  UI is new, not the qc prototype's.
- **R7:** a Settings button — **withdrawn 2026-11-11** (P5-1). Account still
  holds account-level actions (sign-in, Backup, deletion).
- **R8:** a right-click option menu on Node and Bit cards (Open, Edit, Archive,
  Move to Trash), reachable from the keyboard too.
- **R9:** a visible entry to the same menu stays, but not the current top-right
  `...`: it is hard to see and hard to hit, especially while the hovered card
  is scaled. Another UI is to be designed.
- **R10, R11, R12, R14:** agreed as listed.
- **R13:** the "Item" concept is dropped (see R21).
- **R15:** correction of the feedback: the icons (lucide) stay; the unthemed
  part is the Calendar Node/Bit cards (Nodes have no theme at all). Calendar
  uses the Inbox Explorer Node/Bit cards, which are rectangular.
- **R16:** scrollbar chrome stays hidden and scrollable areas get an overflow
  cue. Calendar first; if it works, Inbox follows.
- **R17:** Trash shows the whole depth of a trashed Node (today only one level
  through "show children"); search; sort by newest and oldest; a confirmation
  before Restore; a two-column layout; the Inbox Staging Node/Bit cards.
- **R18:** the user explores Archive; the result is settled in the concept/mockup session (see Publish line).
- **R19:** Chunk search stays. Placeholder: "Search Scratch, Node, Bit,
  Chunks..". Searching app features (for example dark mode, profile) is
  deferred.
- **R20:** agreed.
- **R21:** outside a specific Grid level, a new Node goes on L0. A Bit always
  needs a parent: wherever no parent is implied (L0, the palette), the parent
  selector appears; it is redesigned and shared by the Add dialog and the
  palette. The sidebar `+` and Cmd+K show Add Node and Add Bit separately; the
  Add dialog has a Node/Bit toggle.

## Open questions

- ~~**R6 storage (DB):** where the Favorite flag and the Favorites order live (a
  column on `nodes` or a table); Phase 56 `/craft-docs`.~~ Settled 2026-12-12:
  a column on `nodes` (Phases, "Phases 55 and 56 promoted").
- ~~**Favorites and the Trash or Archive:** whether a trashed or archived
  Favorite is still a Favorite after its restore; the storage keeps the value
  until the sidebar phase's `/craft-docs` decides (Phase 56 flow review).~~
  Settled 2026-12-26: it is not (Phases, "Trash and Archive, a DB phase of its own").
- **R9:** the replacement UI for the top-right `...`: concept/mockup session.
- **R18:** Archive's function and UI: concept/mockup session.
- **R22:** which option, if any; decided last, right before the link.
- **First-run guide:** where "seen" is stored (account or device) and its steps
  (`2026-10-31-first-run-grid-tour`); at the guide's phase.
- Look-level questions handed to the concept/mockup session are listed in its
  handoff, not here.

## Frame (user agreed, 2026-11-10)

FE/Visual and R1–R22 are planned in three layers plus side lines, top to
bottom:

- **Layer 1 – shared parts**, built once: P1 the Node/Bit card family (square
  Grid card, wide Explorer card for Explorer and Calendar, Staging card for
  Inbox and Trash); P2 the option menu (one menu per item kind, the same
  everywhere); P3 the command input (Cmd+K and search in one); P4 the Add/Edit
  dialog with the parent selector (Scratch capture included); P5 the sidebar
  zones and slots; P6 the overflow cue; P7 the app-state screen frame; P8 the
  breadcrumb and Home (see Part inventory).
- **Layer 2 – surfaces**, assembled from the parts: Grid, Calendar, Trash,
  Archive, Inbox/Triage, Settings, Account, breadcrumb and Home, app-state
  screens and dialogs (loading, failure, expiry, restoring, narrow window,
  backup, deletion grace), first-visit guidance (Welcome, tour, ghost hints).
- **Layer 3 – skins:** the new default theme first, as the first skin of the new parts (no
  repaint in `griddo`), then `retro-mac`, `neumorphism`, `claymorphism`.
- **Side lines:** DB (data changes the parts need); a small-fix basket
  (fixes and tests unrelated to the layers).

Done means every row of the coverage matrix has a home.

**Theme skins (user, 2026-11-10):**

- Every part gets its theme hook (a class or data attribute that the
  `.theme-*` CSS targets) when it is built in Layer 1; components never branch
  on the theme id (Architecture Rule 8).
- The new default theme is painted when a part is built. The other themes follow in one phase
  per theme, after the parts are stable.
- Each part's option sheet shows all four themes in rough form, so the
  structure fits every theme; only the new default theme is built then.
- A theme whose skin is unfinished is hidden from the theme list until its
  phase closes. Whether `retro-mac` or `neumorphism` are finished before the
  link is published is a publish-line question.
- The Paper UI made so far (`prototype/default-theme`) is discarded; the default
  theme is designed again from the start. The branch itself stays as it is.
- The Paper concept (cream paper, ink, serif) is discarded too. A new default
  theme concept is made from a few reference images (view-only: mood and
  direction, never copied). Its name and theme id are open; "Paper" and `paper` in this entry and in SPEC (SaaS S40) are not a decision for the new theme. Kept from
  the old topic: its measured contrast results and its list of structural
  changes and conflicts, as a checklist the new theme must answer.

**Part inventory (user, 2026-11-10):** parts are built in four tiers, bottom
up.

- **Tier 0 – tokens:** color (surface, text, accent, status, the three urgency
  levels), type (heading, body, scale), spacing, radius, depth (shadow,
  border, elevation), motion, focus ring.
- **Tier 1 – basic parts:** button (primary, secondary, danger, icon), text
  input (single, multi-line), **segmented toggle** (Node / Bit), check,
  **searchable select** (parent selector), dropdown menu, **context menu**,
  popover, tooltip, dialog and confirm dialog, toast, status icon, pending
  indicator, count badge, date picker, scroll area with the **overflow cue**.
  Bold = not in the code today.
- **Tier 2 – composite parts:** P1 card family (Grid, wide Explorer, Staging,
  and a **list row** for Trash, Archive and search results), P2 option menu,
  P3 command input, P4 Add/Edit dialog with the parent selector, P5 sidebar,
  P6 overflow cue, **P7 app-state screen frame**, **P8 breadcrumb and Home**.
- **Tier 3 – surfaces** are assemblies, not parts.
- A part needs at least two users (surfaces); otherwise it stays inside its
  surface.
- A development-only **parts catalog** route renders every real part in all
  four themes, light and dark; it is the place for visual checks and for each
  theme phase's completeness check. The catalog and the tier-0 tokens come
  first.
  **Amended (user, 2026-12-13, `2026-11-10-default-theme-concept` "Dark mode
  after the launch", "Every phase until the link"): until the link is
  published the catalog renders light only; dark comes with the dark-mode
  work after the link (PLANNING_STANDARD §5.2 "Dark mode until the link").**

## Coverage matrix (homes follow the decisions below; superseded rows say so)

Homes: **L1-Pn** part, **L2** surface, **L3** skin, **DB** side line,
**Basket**, **After** (after the link is published), **Dropped**, **Policy**
(a product decision first).

### R items

| Row | Home | Note |
|---|---|---|
| R1 | L1-P5 | edit mode retired (P2-1) |
| R2 | Dropped | user |
| R3 | L1-P5 | with R6 drop target |
| R4 | L1-P5 | rule on `hiddenFromGrid` |
| R5 | DB + L1-P2 | "Add to sidebar" in the menu |
| R6 | DB + L1-P5 | favorites UI new |
| R7 | Withdrawn | no Settings button (P5-1) |
| R8 | L1-P2 | keyboard path |
| R9 | L1-P2 | = ISSUE-19-01 |
| R10 | DB | footprint topic, after P1 |
| R11 | Basket | completed Bit urgency |
| R12 | L1-P4 → L3 | after R21 |
| R13 | Dropped | replaced by R21 |
| R14 | Basket (alignment) + L2 Calendar | |
| R15 | L1-P1 → L2 Calendar | wide Explorer card |
| R16 | L1-P6 | Calendar first, then Inbox |
| R17 | L2 Trash | uses P1 Staging card, P3 search |
| R18 | L2 Archive | concept/mockup session |
| R19 | L1-P3 | Scratch search is new scope |
| R20 | L1-P3 | |
| R21 | L1-P3 + L1-P4 | |
| R22 | Policy | last, right before the link (user) |

### Earlier FE/Visual map

| Row | Home | Note |
|---|---|---|
| ① new default theme (was Paper, `prototype/default-theme`) | L3 (first skin) | the Paper UI and concept are discarded (user, 2026-11-10); the new theme's name and id are not decided |
| ② card look per theme (`2026-10-20-grid-card-theme-alignment`) | L1-P1 → L3 | before ③ (user, 10-31) |
| ③ Bit card footprint (`2026-10-31-grid-bit-card-footprint`) | DB | measured on the P1 card |
| ④ Claymorphism (`2026-10-20-claymorphism-polish`) | L3 | hide or finish: decided at the publish line |
| ④ sidebar and breadcrumb skins (`2026-10-20-app-shell-theme-coverage`) | L1-P5 + L2 breadcrumb/Home → L3 | |
| ④ theme ledger items | L3 | rows below |
| ⑤ first-run tour (`2026-10-31-first-run-grid-tour`) | L2 first-visit guidance | last: teaches the final interactions |
| ⑤ Cmd+K (`2026-10-20-command-palette-default-behavior`) | L1-P3 | |
| ⑤ create modal (`2026-05-26-create-modal-design`) | L1-P4 | |
| ⑥ small fixes and tests | Basket | rows below |
| ⑦ Favorites (`2026-05-18-favorites`) | DB + L1-P5 | = R6 |
| ⑦ Review Mode (`2026-04-28-review-mode`) | After | user |
| ⑦ quarterly calendar (`2026-05-26-quarterly-calendar-view`) | L2 Calendar | in scope; designed in the concept/mockup session (user) |
| ⑦ Triage scheduling (`2026-04-28-triage-scheduling`) | After | user |
| ⑦ Archive auto-cleanup (`2026-05-26-archive-auto-cleanup`) | L2 Archive | decided with R18 |
| ⑦ rollup and focus (`2026-04-28-node-rollup-focus-aging`) | After | user; its aging revision is discussed now (aging is a P1 card state) |
| ⑦ visual archive (`2026-05-18-visual-archive-app`) | Out of Grid scope | user; a workflow idea |
| ⑧ stale brainstorming docs (about 5) | Basket (docs) | status marks only (1st control tower D7) |

### Deferred ledger (`Issues_Deferred.md`, all 30 active rows)

| Row | Home | Note |
|---|---|---|
| P3 Issue 5 icon picker keyboard | L1-P4 | |
| P14 Calendar `toSorted()` note | After | only if measurable |
| P14 popup focus-visible | L2 Calendar | |
| ISSUE-16-02 Scratch modal focus trap | L1-P4 | |
| ISSUE-18-08 remove-target animation | L2 Inbox | |
| ISSUE-18-09 remove-target and Archive ring polish | L2 Inbox | |
| ISSUE-18-16 drop a staged item back on Breakdown | L2 Inbox | |
| ISSUE-18-22 duplicate titles | Policy | |
| ISSUE-19-01 `⋯` too subtle | L1-P2 | = R9 |
| ISSUE-20-02 Bit card has no theme | L1-P1 → L3 | = ② |
| ISSUE-21-03 weekly header label | L2 Calendar | |
| P29-01 Explorer card gap and theme debt | L1-P1 → L3 | |
| P34 MI-6 retro-mac Explorer locked pane | L3 | |
| P45 MI-24 retro-mac state screens on dither | L3 | |
| P48 mi-1 account modal and neumorphism dialog hover | L3 + L2 Account | |
| P48 mi-2 retro-mac app screens on dither | L3 | |
| P48 mi-3 `next dev` blank after Back | Basket | dev tooling |
| P48 mi-4 ghost hints not implemented | L2 first-visit guidance | |
| P48 mi-5 Bit overlap at 1024px | DB | = ③ |
| P48 mi-6 no keep-alive | — | operations, none planned (stays in the ledger) |
| P50 mi-7 neumorphism Newly title | L3 | |
| P50 mi-10 first drag landed one cell off | Basket | on recurrence |
| P51 mi-1 live-read test timing | Basket | on recurrence |
| P51 mi-3 `?bit=` on a cold prerendered load | Basket | |
| P51 mi-4 focus on `BODY` once | Basket | on recurrence |
| P51 mi-6 Inbox `Check again` | Basket | |
| P53 mi-5 DP-VQ01 test under load | Basket | fix (user, 11-09) |
| P53 mi-3 restore list shows copy time | Basket | before a real recovery |
| P53 mi-4 restore staging at higher caps | DB | with the byte limit |
| Manual dump retirement | DB | first SQL phase `/craft-docs` |

### Outside FE/Visual, kept so nothing is lost

| Row | Home |
|---|---|
| H1, H2 GridDO `CLAUDE.md` (MI numbering sentence, Workflow section size) | the FE `/craft-docs` |
| byte limit, Supabase CLI v3 | DB side line candidates (CLI v3: out of Phase 56, revisited after v4 ships; Phases, "Supabase CLI v3 out of Phase 56") |
| decision 1 (publish line, B′ proposed) | next in the discussion order |

## Shared rules (user, 2026-11-10)

Every layer, the concept/mockup session included, follows these:

1. **Same item, same menu.** A Node or Bit has the same option menu wherever it
   appears (Grid, sidebar, Calendar, Trash, search results); only items that
   cannot apply there are left out.
2. **Keyboard parity.** Whatever the pointer can do, the keyboard can do (for
   example the option menu opens with the context-menu key and `Shift+F10`).
3. **Fix the part, not add a device.** A missing signal or a worry is solved in
   the part first (for example a restore toast that says where the item went),
   before a new confirmation, placeholder or hint is added.
4. **Visible means finished.** What a visitor can see is finished; what is not
   finished is hidden (for example an unfinished theme leaves the theme list).

## Publish line (user, 2026-11-10)

- The portfolio link is published only after every feature under discussion
  here is implemented, **the `retro-mac`, `neumorphism` and `claymorphism`
  skins included** (user, 2026-11-10). The After rows wait for after the link
  (below).
- **R18:** Archive's purpose and UI are settled in the new default theme's
  concept/mockup session (`2026-11-10-default-theme-concept`), not here; this
  topic waits for that result.
- **R22:** the sign-in branding comes last, right before the link is
  published.
- **After the link** (user, 2026-11-10): Review Mode, Triage scheduling, the
  Node rollup and focus overlay, the visual idea archive app (a cross-project
  workflow idea, not a Grid feature; the parts catalog covers part of its
  need), feature search, the Calendar `toSorted()` note.
- **Quarterly calendar is in scope** (user, 2026-11-10): designed in the
  concept/mockup session and implemented before the link
  (`2026-05-26-quarterly-calendar-view`; Nodes only, a drop sets the deadline
  to the quarter's last day; app lane, no new column).
  **Amended (user, 2026-12-03, `2026-11-10-default-theme-concept` "Order of
  the remaining visual work"): the quarterly calendar moves to after the
  launch.** Dark mode × 5 also waits for after the link (user, 2026-12-12,
  same entry "Dark mode after the launch"); the three skins stay before it.
  (Recorded here by the documents-stage session, 2026-12-12, so this line no
  longer reads as current.)

## Aging (user, 2026-11-10)

- Aging is a P1 card state. Its **rules** (levels, thresholds, which items,
  completed and urgent items) are settled here with P1; its **look** per theme
  (saturation, opacity, texture or another device) is settled in the
  concept/mockup session.
- Every theme must be able to change the aging look, so the aging values go
  through theme tokens instead of the hard-coded filter strings in
  `src/lib/utils/aging.ts` (the gap in `NOTES.md` §Aging check).
- The draft revision in `2026-04-28-node-rollup-focus-aging` §Aging Revision is
  input to the rules, separate from the rollup (After).

## P2 option menu

- **P2-1 edit mode (user, 2026-11-10):** edit mode and its sidebar Pencil are
  retired. The option menu takes Edit and Delete; creating in an empty cell
  moves to an empty-cell context menu (New Node here / New Bit here) plus a
  faint `+` on an empty cell under the pointer. The ghost hints of P48 mi-4 are
  settled in the same place. Zone A stays Home, Add, Search. (Closes the R1
  edit-mode question.)

- **P2-2 menu items (user, 2026-11-10):** a menu is chosen by the item's kind
  and state, never by the surface, so a live Bit has the same menu on the
  Grid, the Calendar, the sidebar and in search results. Frequent actions
  first; irreversible ones last, below a separator.

  | Item (state) | Menu |
  |---|---|
  | Node (live) | Open · Edit · Add to Favorites / Remove from Favorites ─ Archive · Move to Trash |
  | Bit (live) | Open · Edit · Mark as complete / Mark as active · Promote to Node (only when allowed today) ─ Archive · Move to Trash |
  | System Node (Inbox, Archive, Calendar) | Open (without Add to sidebar / Move to Grid since 2026-11-22) |
  | Empty cell in a level 0 or 1 Node's Grid | New Node here · New Bit here |
  | Empty cell in a level 2 Node's Grid | New Bit here (no Node below level 2; control tower correction, 2026-11-10) |
  | Empty cell on L0 | New Node here (a Bit always needs a parent) |
  | Trashed item | Restore ─ Delete permanently (with confirmation) |
  | Archived item | settled with R18 in the concept/mockup session |

  Sidebar entries use the menu of what they are (a Favorite uses the Node
  menu). Chunks and Scratch get no option menu; they are edited inside their
  own surfaces.

- **Unavailable actions (user, 2026-11-10):** an action the item's kind never
  supports is left out of the menu (for example Move to Trash on a system
  Node); an action that is unavailable only now stays in place, dimmed, with a
  short reason (for example Promote to Node). Shared rule 4 hides unfinished
  features, not actions that are unavailable at the moment.
- **Promote to Node (user, 2026-11-10):** the client condition "the Bit has
  Chunks" is dropped (SCHEMA §9 never required it); a Bit without Chunks
  becomes an empty Node in the same cell. The remaining conditions show as a
  dimmed item with a reason: a title over 100 characters ("Shorten the title to
  100 characters") and a parent at level 2 ("Already at the deepest level").
  The Inbox condition never shows, since Scratch has no option menu. Server
  failures (account limits, `grid_full`) report through the failure toast.
- **P2-3 (closed by P2-2):** the same menu opens wherever the item appears.
- **P2-4 opening the menu (user, 2026-11-10):** click opens the item as today
  (a Node's Grid, a Bit's detail); right-click opens the menu at the pointer;
  the visible entry (R9, look in the concept/mockup session) opens the same
  menu next to the card; from the keyboard, the context-menu key or
  `Shift+F10` opens it, `Enter` opens the item and `Delete` moves it to Trash,
  with the shortcuts shown faintly in the menu; a long press opens it on touch
  screens at 1024px or wider (to confirm in the chosen menu primitive). The
  Grid is one Tab stop with arrow-key movement inside it (roving focus), empty
  cells included, so the empty-cell menu is reachable from the keyboard. Code
  check to do first: Bit cards take focus (`tabIndex`), Node cards show no
  focus hook in `node-card.tsx`.

- **P2-5 Trash confirmation (user, 2026-11-10):** Move to Trash has no
  confirmation dialog. It hides the item at once, as today, and shows a toast
  "Moved to Trash · Undo" (with the count for a Node with children, for example
  "Moved 'Work' and 12 items to Trash · Undo"). Undo is a Restore: it is
  server-confirmed, shows a short pending state, and a Node whose cell was
  taken meanwhile returns to the nearest free cell (until 2026-12-29: which the toast
  says; "Visual stage bundle 8"). After
  the toast, Restore in Trash does the same. Confirmation dialogs stay only for
  irreversible actions: Delete permanently and Empty Trash. The edit-mode delete
  dialog goes with edit mode (P2-1).

## P3 command input (user, 2026-11-10)

One input replaces the Search overlay and the current palette; Cmd+K and the
sidebar Search button open it.

- **P3-1 empty input:** Actions (Add Scratch, Add Node, Add Bit; Add Scratch
  selected) and the 5 most recently edited items, sorted by `mtime` (no
  browser storage; Architecture Rule 1).
- **P3-2 typing:** results grouped Actions → Node → Bit → Chunk → Scratch, up
  to 5 per group with "more"; titles that start with the query first, then
  titles that contain it, ties by most recent `mtime`; each row shows its path.
- **P3-3 fallback rows:** the list always ends with "Add '<query>' as Scratch /
  Node / Bit", the query becoming the title.
- **P3-4 opening a result:** a Node opens its Grid; a Bit opens its parent's
  Grid with the Bit's detail; a Chunk opens its Bit's detail with the step
  marked; a Scratch opens the Inbox with that Scratch focused (new: Scratch is
  not in `searchAll()` today).
- **P3-5 keys:** `↑↓`, `Enter`, `Esc` (with the `esc` hint, R20). The number
  keys `1` and `2` are removed, since digits are search text now; Cmd+K then
  `Enter` adds a Scratch (Add Scratch is preselected). SPEC §Command Palette
  changes with it at `/craft-docs`.
- **P3-6 Tab into an action (Raycast-style):** with an action row selected,
  `Tab` puts a chip such as "[Add Bit]" before the input and the typed text
  becomes the title; with a result row selected, `Tab` does nothing; on an
  empty input `Backspace` or `Esc` removes the chip. `Enter` creates at once:
  a Scratch; a Node in the current Grid (or L0) at the first free cell; a Bit
  under the current Node, or else after a second chip "Parent:" where a Node is
  searched and picked. `⌘Enter` from any chip opens the P4 dialog with the
  title filled. P3-3 and P3-6 both stay (text first, or action first).
  "The typed text" is what is typed after `Tab`: the text that found the
  action goes (user, 2026-12-24, Task 293). The second chip "Parent:" is
  gone too: a chip is a finished answer, so the empty input asks 어느
  프로젝트에 만들까요? instead (user, 2026-12-24, Task 293). The launcher's
  search leaves spaces out of account, and shows the titles that hold the
  text as it was typed first, which changes P3-2's order (user, the same day).

## P4 Add/Edit dialog

- **P4-1 `+` menu (user, 2026-11-10):** two groups, each with one line, in the
  order Scratch → Node → Bit: **Scratch** "write it now, place it later" and
  **Node · Bit** "create it in place". No "New Item" header (the word was
  dropped with R13). Wording and look: concept/mockup session. Closes the R21
  `+` question.

- **P4-2 one dialog with a Node/Bit toggle (user, 2026-11-10):** it opens on
  the type of the entry used (Add Node, New Node here → Node; Add Bit, New Bit
  here → Bit). Switching keeps the shared fields (title, icon, deadline) and
  remembers the type-only fields while the dialog is open (Node: color; Bit:
  parent, description, priority); nothing is stored after it closes. Where no
  Node can be made (a level 2 Grid) the Node side is dimmed with "Already at
  the deepest level". A title too long for the chosen type (Node 100, Bit 200)
  is never cut: a count warning shows and Create stays disabled until it fits.
  Editing opens the same dialog as "Edit Node" / "Edit Bit" without the toggle
  (the only type change is Promote, Bit to Node). (A Bit has no icon and no
  description here, `2026-11-10-default-theme-concept`; the parent changed in
  Edit Bit moves the Bit: "Visual stage bundle 4".) The toggle is one Tab stop
  with `←→` (radio-group behavior), the same rule as the icon picker, which
  closes deferred P3 Issue 5.

- **P4-3 fields (user, 2026-11-10):** Node: title (required, 100), icon,
  color, deadline with all-day. Bit: parent (required), title (required, 200),
  description (multi-line), icon, priority, deadline with all-day. (There is no
  all-day button: a date without a time is all day, user, 2026-12-24, "Visual
  stage bundle 4".) A parent
  implied by the Grid shows as one line ("in Projects · Change"; without "in",
  user, 2026-12-24, same place); otherwise the
  selector is open. Icon and color have defaults. A deadline later than the
  parent Node's opens the existing deadline-conflict dialog. All fields show
  at once (the quick path is P3-6). No status field (a new Bit starts active)
  and no Chunks (added in the Bit detail). Keys: focus starts in the title;
  `Enter` in the title creates; `⌘Enter` creates from anywhere; `Esc` closes,
  asking first only when something was typed (an irreversible loss; which ways
  out ask, and what counts in an edit: "Visual stage bundle 4"). Layout and
  look: concept/mockup session.

- **Calendar create (user, 2026-11-10):** the Calendar uses the same `+` menu
  (Scratch included; missing today), the same dialog and the same Cmd+K. The
  Node the Pool is drilled into is the implied parent for a Bit (today's
  behavior made a rule).
- **P4-7 create from a date (user, 2026-11-10):** an empty area of a Calendar
  date opens, by right-click or a faint `+` under the pointer, a menu whose
  items prefill the deadline: a day in the weekly or monthly view offers "New
  Bit on <date>" and "New Node on <date>" (that day, all-day); a quarter column
  offers "New Node in Q<n>" (the quarter's last day, all-day; Nodes only).
  Date cells move by arrow keys and open the menu by the menu key (shared rule
  2; check today's Calendar keyboard behavior at implementation). Whether a
  weekly time slot also prefills a time depends on the weekly view's slots:
  concept/mockup session.

- **P4-4 parent selector (user, 2026-11-10):** search first, browsing kept.
  Typing finds Nodes at every level, each row with its path, ordered as in P3-2;
  an empty input shows the 3 most recently edited Nodes, then today's
  drill-down browsing. Only live ordinary Nodes (levels 0–2) are listed:
  system Nodes and trashed or archived Nodes are left out (kind), a Node whose
  Grid is full is dimmed with "Grid is full" (now). Keys: `↑↓`, `Enter`, `→`
  into a Node, `←` back out. The dialog's Parent field and the Cmd+K
  "Parent:" chip are the same part (the chip itself is gone, P3-6; the list
  stays the same part). Hidden scrollbar with the overflow cue
  (R16).
- **Dialogs fit the window (user, 2026-11-10; R24):** every dialog keeps its
  title and buttons visible at 1024px wide and on a short laptop height; when
  its content is taller, only the inside scrolls (hidden scrollbar, overflow
  cue). The icon picker becomes one button that opens a small grid instead of
  four inline rows; the description field has no resize handle and grows to a
  maximum height. **User preference for the layout:** a wide dialog in two or
  three columns rather than a tall single column; the concept/mockup session
  decides the layout (check that it still works at 1024px wide).
- **P4-5 placement (user, 2026-11-10):** the Grid is read as two halves of 9
  columns. A new Node starts at the left half's top-left cell (column 1, row
  1); a new Bit starts at the right half's top-left cell (column 10, row 1).
  Each takes the first free cell in reading order (left to right, top to
  bottom) inside its own half, and only when that half is full the other half.
  This replaces today's nearest-cell search from (3,3) for a Node and (16,3) for
  a Bit and applies to `+`, Cmd+K and the Calendar date menu; the empty-cell
  menu still uses its cell, and server placement (restore, unarchive,
  promotion, system Nodes) is unchanged. It also eases R10, since new Bits
  start mid-Grid. A Node in the top-left cell may sit under the revealed
  breadcrumb for a moment, which F26 already accepts. After creating, a new
  card on the current Grid is briefly marked (look: concept/mockup session);
  one created elsewhere gets a toast "Created '<title>' in <Node> · Open". A
  full Grid dims Add Node / Add Bit with "This Grid is full". The dialogs'
  "nearest available cell" line changes with it.
- **P4-6 Scratch (user, 2026-11-10):** the quick Scratch window (title only)
  stays; `+` → Scratch and Cmd+K → Add Scratch open it, and the P3-6 chip
  creates without it. ISSUE-16-02 (its focus trap) closes when it is rebuilt.
  What it does after `Enter`: "Visual stage bundle 4".
- **Small-fix basket now (user, 2026-11-10):** R23 and R24 go first in the
  small-fix basket, and the basket phase (app lane) may open now, without
  waiting for the rest of this discussion. R23 is fixed in the decided
  direction (the Inbox, Archive and Calendar pages count as outside a Grid:
  a Node goes to L0, a Bit needs a picked parent, the picker leaves out system
  Nodes; the refusal message no longer says "Try again" for a refusal that a
  retry cannot fix). R24 gets the interim inside-scroll only; the redesign
  waits for the mockup.

## Sidebar zone B (user, 2026-11-10)

Amended since: five Favorites besides the built-in entries (2026-11-16); the three built-in
entries stand here always and are never dragged (2026-11-22); where a dropped project goes,
and the keyboard's way ("Visual stage bundle 6", 2026-12-25 to 2026-12-27).

- Zone B has two parts with a thin divider: the **system part** (Inbox,
  Calendar, Archive, fixed order, 0–3 slots) and the **Favorites part**.
- A system Node in the sidebar is **moved** there (it leaves the Grid, R4,
  stored as `hiddenFromGrid`). A Favorite is a **shortcut** (the Node stays in
  its Grid; a new per-account flag, DB). A system Node never becomes a
  Favorite.
- Zone B shows at most 5 entries in all; system Nodes take their slots first
  and Favorites fill the rest. Only Favorites overflow into the drawer, so the
  Inbox badge is never hidden.
- Drags: a system Node dropped anywhere in zone B goes to its fixed place in
  the system part (a Favorite pushed past the limit moves to the drawer); an
  ordinary Node adds a Favorite; a Bit is not accepted and zone B dims with the
  rest (R3); a system Node dragged from the sidebar onto an empty Grid cell
  moves there; a Favorite dragged out of the sidebar removes only the
  shortcut. Only Favorites can be reordered.
- During a Node drag only the part that will take it lights up, with a short
  label ("Move to sidebar" for a system Node, "Add to Favorites" for an
  ordinary Node); the label's look belongs to the concept/mockup session.
- The dotted placeholders show only in the Favorites part, only while it has
  free slots (at most 2).

## System Nodes in the first-run guide (user, 2026-11-10)

- Users will not easily see why Inbox, Archive and Calendar are treated
  differently; the Welcome/first-run guide explains it.
- **Wording (user, 2026-11-10):** they are **built into Grid** (the concept
  session's correction: "not containers" was wrong, since Inbox and Archive do
  hold items). Built in is why they cannot be renamed, archived or trashed and
  why they move instead of becoming Favorites. Each one's role follows: Inbox
  collects what has no place yet, Archive keeps what is done, Calendar shows
  deadlines by date. Image: the user's Nodes are trays the user put on the
  desk; the system Nodes are the drawers built into it.
- Following shared rule 3, the card says it by itself: a distinct built-in
  card variant in P1 (look in the concept/mockup session), with the guide's
  one step on top.

## P1 card family

- **P1-1 aging rules (user, 2026-11-11):**
  - a. A Node's age is the most recent edit of the Node or anything inside it
    (any depth), computed at render time from the snapshot (Architecture Rule
    4; no DB change). Today the cascade reaches one parent only, so an L0 Node
    whose work happens deeper fades on Home.
  - b. A completed Bit, and a Node whose Bits are all complete, do not fade;
    the completed look shows alone.
  - c. A Bit or Node at urgency level 1–3 or past its deadline does not fade;
    the deadline signal wins (answers the concept session's question).
  - d. Three levels on a weekly scale: Fresh 0–6 days, Stagnant 7–13,
    Neglected 14+ (replaces 0–5 / 6–11 / 12+; the four-level draft is not
    taken).
  - e. Grid cards only (not Calendar, search or Trash). System Nodes never age.
    Moving or opening an item does not reset its age.
  - f. Scratch aging in the Inbox waits for after the link.
  - The look (only the surface fades, text keeps its contrast, through theme
    tokens) belongs to the concept/mockup session.
  - **Scope confirmed (user, 2026-12-12):** aging stays as above — a Node's
    age reaches every depth (rule a), Grid cards only (rule e), with the
    mockup's amendments (completed, urgent and future-deadline items do not
    age). No decision ever limited aging to the items right under Home; the
    "items directly inside only" rule belongs to the Node progress count and
    completion (`2026-11-10-default-theme-concept` "Card information",
    "Completion rule"), not to aging.

## P5 sidebar

- **P5-1 Settings and Appearance (user, 2026-11-11):**
  - The light/dark toggle gains **System** (follows the OS; next-themes
    supports it).
  - **No Settings button** (R7 is withdrawn: nothing to put in it). Zone C
    keeps Trash, Appearance and Account.
  - The theme picker stays on the sidebar as an **Appearance** button and opens
    its own theme selection surface with a **preview of each theme**. Themes are
    the work the user most wants a portfolio reader to see. Unfinished themes
    stay hidden (shared rule 4). Its look: concept/mockup session.
  - The light/dark/system choice lives **inside the Appearance surface** (a
    three-way choice above the theme previews, so each theme can be shown in
    both modes); zone C is Trash · Appearance · Account.
    **Amended (user, 2026-12-13, `2026-11-10-default-theme-concept` "Dark
    mode after the launch", "Every phase until the link"): the launch ships
    light only, so the light/dark/system choice stays hidden and a system dark
    preference shows light until the dark-mode work after the link; no phase
    before the link plans or checks it (PLANNING_STANDARD §5.2 "Dark mode
    until the link").**
  - Keyboard shortcuts and Replay guide become **Cmd+K actions** ("short",
    "?", "guide" find them); `?` outside a text field opens the shortcuts sheet
    directly. These are two actions, not the deferred feature search (R19).

## P7 and P8 (user, 2026-11-11)

- The app-state screens (P7: loading, load failure, guest creation failure,
  security check, session expired, account being deleted, account deleted,
  narrow window, restoring, Grid unavailable) and the breadcrumb and Home (P8)
  keep their SPEC behavior; only their look goes to the concept/mockup
  session, with P45 MI-24, P48 mi-1 and mi-2 for the theme phases.
- The narrow-window notice is treated as an introduction screen, since it is
  all a phone visitor sees: one line on what Grid is, and a request to open it
  on a desktop (wording: concept/mockup session).

### The path's deadline and menu (user, 2026-12-26)

Found in use at Task 311: a deadline cleared by mistake inside a project takes its chip
with it, and nothing on that screen sets it again. Chosen on a sketch:

- **The deadline chip stays without a deadline,** as the calendar icon alone, without
  words. It opens the same calendar. Phase 68, Task 317, which rebuilds that file.
- **The current project** shows its icon before its name and a small `▾` after it, not
  bold text alone; the levels above stay text. Not chosen: bold text as today; a dark
  ground, which reads as a selected button.
- **Its menu** opens by click and by right-click, and is the card's menu without Open:
  Edit ─ Archive · Move to Trash, and the Favorites row once the card has it. No deadline
  row: the chip beside it and Edit have it. The path stays shown while the menu is open.
  After Archive or Move to Trash the screen goes to the level above, with Undo.
- **Archive gets a toast with Undo,** the same from the card's menu and from this one;
  today the card's menu archives without a word. The Archive screen's phase builds it
  (PROMOTION_MAP §3.8), before the breadcrumb's.
- The look and the menu come with the breadcrumb's phase, so that it is drawn once.

## Trash (user, 2026-11-11; R17 completed)

- **T-1:** Restore has no confirmation. It restores at once and shows a toast
  that names where the item went, with Open and Undo ("Restored 'Work' to Home
  · Open · Undo"; until 2026-12-29 a different cell than the original was stated too:
  "Visual stage bundle 8"). Undo sends it back to Trash. Confirmations stay only for Delete permanently and Empty Trash
  (P2-5).
- **T-2 two columns:** the left column holds search, sort (Newest / Oldest),
  Empty trash and the list of trashed items (Staging cards, days left); the
  right column shows the selected item: where it was (path), when it was
  deleted, days left, Restore / Delete permanently, and its whole tree at every
  depth (expand and collapse). This replaces the one-level "show children".
- **T-3:** every row of the right column's tree has its own Restore. Restoring
  an inner item restores its trashed ancestors with it (today's parent-chain
  rule), not its siblings; the toast names the ancestors that came back.
  Whether the server functions do this as is: check at implementation.
  (Checked 2026-12-26: they bring the siblings too; Phase 69 changes them. One
  exception, user, 2026-12-26: a project that was archived on its own goes back to the
  Archive without its trashed parent.)
- Search covers titles at every depth; a match inside a trashed Node selects
  that Node's row and marks the match in the tree. The list moves by `↑↓`; the
  menu key opens the trashed-item menu (P2-2).

## Phases (user, 2026-11-11)

**Now (independent of the mockup):**

- **Phase 55 (app):** the small-fix basket and the rule changes that leave the
  look as it is. R23 first, R24 interim inside-scroll, R11, the R14 Pool
  alignment, P53 mi-5, P51 mi-6, P51 mi-3, P53 mi-3; aging rules a–e (P1-1),
  the Promote Chunk condition (P2), the half-Grid placement (P4-5). Its
  `/craft-docs` also does H1 and H2 on GridDO `CLAUDE.md` (the MI numbering
  sentence; trimming the Workflow section).
- **Phase 56 (db), alongside:** Supabase CLI v3, the Favorites storage (R6;
  additive, unused until the sidebar phase), and the manual dump retirement
  (this becomes the first SQL phase after Phase 54, B17).

**After the concept/mockup session (order fixed; numbers, contents and merges
of phases decided at their `/craft-docs` once the mockup exists):** tier-0
tokens and the parts catalog (the production default stays `griddo` until the
switch) → P2 menu, Grid roving focus, edit-mode removal, Trash Undo → P3
command input and P4 dialog → P1 card family and the aging look → R5 Calendar
Node, R6 Favorites and P5 sidebar with Appearance (db + app; the client learns
the `calendar` role before the server creates it, per expand; no Calendar Node since
2026-12-26) → R10 Bit
footprint (db, measured on the P1 card) → surfaces (Calendar with quarterly
and date create, Trash, Archive) → P7, P8, first-run guide and the switch of
the default theme → `retro-mac`, `neumorphism`, `claymorphism` skins, one phase
each → R22 → publish the link.

Rough size from past pace: about 14 phases and 55–70 tasks, about 6–8 weeks
after the mockup; the three skins are the largest variable.

**After the mockup (user, 2026-12-12, "네 진행합시다" to the documents-stage
session's proposal):**

- Phase 55 and Phase 56 were never planned while the mockup ran. They are
  promoted first, so `main` moves again; the mockup promotion is prepared
  alongside.
- Phase 55 drops two items the mockup made moot: the R14 Pool alignment (the
  Calendar Pool is redesigned, not restyled: `2026-11-10-default-theme-concept`
  "Calendar Pool") and P51 mi-6 (Inbox status display B removes the per-row
  "Check again": same entry, "Inbox/Triage status display"). Aging rules a–e
  (P1-1) are promoted with the mockup's amendments: a Bit with a future
  deadline does not age ("Aging pause", 11-19), and rule c reads the two
  urgency levels ("Urgency levels change", 11-13). Whether the urgency-level
  change itself lands in Phase 55 or with the card family is settled at Phase
  55's `/craft-docs`. The rest of Phase 55, and Phase 56, stay as above.
- Alongside, the mockup promotion is prepared: the open lines of the three
  DECISION entries (this one, `2026-11-10-default-theme-concept`,
  `2026-11-17-korean-first`) swept and classed; the hand-over items that live
  only in the mockup handoffs or the old board's `ORDERS.md` gathered into
  `2026-11-10-default-theme-concept` "For the control tower"; a table of
  superseded rules; token values measured on rendered final-board scenes, not
  read from the board's CSS.
- The order after the mockup above is unchanged here. Its numbers, contents
  and merges are set at each `/craft-docs`; the documents-stage session's
  open proposals for that (Korean copy resources and fonts with the first
  visual phase, an Ink skin phase, the board-made icons, the old themes during
  the rebuild) are not decisions yet.

**Before the first visual phase (user, 2026-12-12, on the documents-stage
session's round-2 sheet: "그 외는 권장, 제안대로 좋아", with item 4 answered
"기능 안내 넷은 출시전에 넣어야 해"):**

- **Old themes during the rebuild:** from the first visual phase on, only the
  new default theme is visible in production; the old `griddo`, `retro-mac`,
  `neumorphism` and `claymorphism` skins are hidden, and each theme returns to
  the list when its skin phase closes. The dark switch is hidden (launch in
  light mode). This replaces "the production default stays `griddo` until the
  switch" above: new parts are built and checked in the new default theme
  only. The link is not published yet, so only the user sees the mixed screens
  of the rebuild weeks.
- **Four additions to the order above:**
  1. Korean groundwork goes with the first visual phase (tokens and parts
     catalog): Korean and English copy resources from
     `2026-11-17-korean-first/copy/ko-copy.tsv`, Korean fonts per theme, the
     particle choice after a typed name, the date forms, and Enter during
     Korean composition never submitting.
  2. The 아이디어 screen (Inbox/Triage) joins the surfaces step; its DB part
     (the one-step staging type change command, retiring the Inbox Archive
     command) goes to a DB phase right before it.
  3. The task window (Bit detail) goes with the card family phase.
  4. An Ink skin phase comes first among the skins, right after the switch of
     the default theme; five themes in all (`2026-11-10-default-theme-concept`
     "For the control tower": "No Ink theme phase in the 57–68 list").
- **The four feature guides (아이디어 · 캘린더 · 아카이브 · 런처) stay
  before the link** (the session proposed moving them after it; the user
  declined).
- **Grid Note waits for after the link** (`2026-11-14-grid-note`).
- **Visual task size (user, 2026-12-12, "좋다 이렇게 진행해보자"):** past
  prototype-to-production work missed the drawing even with small tasks
  (Phase 35: 8 of 21 first judgments asked for changes, 36 issue items, two
  repair tasks; Phase 34's placement went through seven cycles), because the
  differences were found by the user's eye, data differed between prototype
  and app, and theme CSS layers overrode each other. So:
  1. The first task of the first visual phase builds the **comparison tool**
     and the **board-data fixture**. The tool shows a final-board scene and
     the same `main` screen at 1:1 with the same data and window size, pairs
     elements by the fixed `data-*` slot names of the kit tables (a mapping
     where the board lacks them), and lists the computed-style differences
     (colour, size, spacing, border, radius, shadow, type) with side-by-side
     crops. The working session runs it before every user stage and either
     closes each difference or states why it stays; the user judges what
     remains and the feel. The fixture reproduces the board's Korean demo
     world (`2026-11-17-korean-first/copy/ko-demo.tsv`).
  2. After that: **a task is one surface, a stage is 5–10 scenes**, and a
     surface's first stage is its resting scene (structure before states).
     A stage whose first judgment fails twice stops the task (`/run-task`
     "not converging"), and its remainder becomes a new task.
  3. The first visual phase measures the first-judgment pass rate (Phase 35:
     13 of 21). If it stays low, tasks go back to the smaller size.
- **Workflow trial in Phase 55 (user, 2026-12-12):** Phase 55 runs each task
  in **one Opus (effort high) `/run-task` session with no advisory session**.
  It talks to the user, writes the work plan, the ledger and the checkpoints,
  and does the visual rounds itself. Spec-complete pieces go to single-use
  Sonnet `worker` subagents. An `expert` subagent reviews the work plan, every
  stage that changes logic and the finish, and its result is written in the
  ledger as the advisory review would be. Phase 56 keeps the current
  workflow (Sonnet working session and Opus advisory session). The result is
  compared with Phases 51–54 at Phase 55's close (user relays, rounds to
  visual acceptance, defects after acceptance, usage per task, the user's
  sense of it) and decides the workflow for the visual phases. Skills and the
  global Model Use Rule change only after the trial, in a workflow session.
- **The visual stage waits (user, 2026-12-12):** the visual stage's
  `/craft-docs` waits until Phases 55 and 56 close and their results are
  reviewed with the user; it does not run beside them.

**Phases 55 and 56 promoted (user, 2026-12-12, at their `/craft-docs`; each
answer the session's recommendation):**

- **Urgency levels:** the two-level change ("Urgency levels change",
  `2026-11-10-default-theme-concept`) lands with the card family phase, not
  Phase 55. Phase 55 changes no look; aging no longer depends on the levels
  (below), and R11 does not either.
- **Aging rules as promoted:** with the Aging pause (a Bit or Node whose own
  deadline is ahead does not age, 11-19) rule c is contained in a simpler
  rule: an item with a deadline, ahead or past, does not age. So only an
  incomplete item without a deadline ages. Rule b reads the Node completion
  rule decided on 2026-11-18 (`2026-11-10-default-theme-concept` "Completion
  rule"), not "every direct Bit complete".
  **Waiting Nodes (user, 2026-12-12, flow review Q4, choice (나) in the
  documents-stage session):** a Node without its own deadline does not age
  while it has at least one live open item directly in its Grid and every
  such open item has its own deadline ahead (they are waiting, not
  forgotten); complete items are not counted as open, an empty child Node is
  left out as in the completion rule, and a child Node counts as waiting only
  by its own deadline. Only the items directly inside count, the same reach as
  the progress count and completion.
- **P53 mi-3 moves to Phase 56:** its cause is the Edge Function's list
  (`supabase/functions/_shared/backup-list.ts`), which only the DB lane may
  change; the fix shows and sorts daily files by their date slot.
- **R6 storage:** one nullable column on `nodes` (`favorite_order`), not a
  table; Phase 56 adds it with its write function, unused until the sidebar
  phase (expand). The limit of shown Favorites stays a screen rule.
- **Flow review answers (user, 2026-12-12, "ok" in the documents-stage
  session; each the recommendation unless noted):** Q1 — a create refused for
  `deadline_exceeds_parent` shows the dialog's deadline line (`… deadline
  cannot exceed parent deadline.`), and `account_missing` keeps the retry
  line. Q2 — a complete Bit shows no `Done?` overlay (Task 271); its date
  colour waits for the card family phase. Q3 — see "Daily backup rows" below.
  Q4 — changed: "Waiting Nodes" above. Q5 — the Phase 56 close keeps the
  previous night's daily backup as its recovery point and starts early in the
  morning; with no Grid use in between, the gap is none. Q6 — closed without a
  rule change (CLAUDE.md keeps "two lanes may be open at once; at most one
  DB-lane phase").
- **Next.js upgrade in Phase 55 (user, 2026-12-12, on the documents-stage
  session's plan review):** Task 268 moves Next.js from 16.2.1 to the latest
  16.x and rechecks Phase 51 mi-3 there. This is new scope (the basket listed
  only P51 mi-3, whose deferred row waits for "the next Next.js upgrade"),
  taken now because it is cheaper before the visual rework; it shares Phase 55
  with the workflow trial.
- **Daily backup rows show a date, not a time (2026-12-12, on the same
  review; amends `2026-11-17-korean-first` "Restore list", 12-04, "every row
  the exact time"):** a daily backup row shows its date and weekday with no
  time, because a file copied in a recovery keeps no time of its own (Phase 53
  mi-3; the file name holds only the date). Pre-restore rows keep their exact
  time from their file name. Phase 56 Task 275 changes the data and the
  current list; the list's final look stays with the account phase.
- **Scope:** only the parts of this entry that Phases 55 and 56 need are
  promoted now (Readiness stays `draft` for the rest).

**Supabase CLI v3 out of Phase 56 (user, 2026-12-12, at the Task 273 work-plan
review in the advisory session; the session's recommendation):** the move to
CLI v3 was placed in Phase 56 on 2026-11-11 for its timing (an empty DB lane)
without weighing the move itself. Weighed now: v2 still receives security and
broken-behavior fixes with no end date; v3.0.0 shipped 2026-11-02 and 3.6.0 on
2026-12-10, with breaking changes in 3.2 and 3.5 and a v4 pre-release line
since 2026-11-05; first-hand user reports are scarce; the move brings no
product gain, and it would change the production-close commands (no target now
means local, `--remote` replaces `--db-url`/`--linked`/`--project-ref`, hosted
changes need `--yes`, a bare `db dump` dumps the local database) in the close
that first runs without the manual dump. Task 273 is removed and the
repository keeps CLI 2.121.0. **Revisit:** after CLI v4 ships as a stable
release (user), or earlier if Supabase announces the end of v2 fixes or a fix
the project needs exists only in v3 or later; the next major move then starts
from these notes (`Issues_Deferred.md` row).

**After Phases 55 and 56 (user, 2026-12-13, in the post-55/56 review session;
"너의 제안대로 진행하자", each the session's recommendation):**

- **Trial #8 judged: continue it into the visual phases, not adopted yet.**
  The numbers of Phases 55 and 56 are not compared as prices: the two phases
  differ in kind (six app tasks with a framework upgrade against two DB tasks).
  What counts: relays fell from about 4 per task (Phase 56; Phases 51–54 about
  5.6) to 0, the user found one session with no relays clearly easier, and no
  defect was found after acceptance in either phase. What the trial did not
  test: visual rounds (one user visual check in six tasks), which make up most
  of the visual phases. So the first visual phase runs its tasks the Phase 55
  way again, by a ledger-header trial line (skills unchanged), and the trial is
  judged at the close of the first visual phase that has at least 5 user
  visual judgments (the first one, or the next if it has fewer).
  **Amended (user, 2026-12-14): the trial is judged at Phase 57's close
  whatever the count** (five was an arbitrary number). The close reports how
  many user visual judgments Phase 57 had; if they were fewer than planned
  (six) and the advisory view is that more testing is worth it, continuing
  into the next phase is discussed then, not decided in advance. The trial
  rule gains:
  - **Independent review safeguards.** In Phase 55 the `expert` was
    independent in context only: the working session wrote the review request
    (what to look at, and whether a stage needed a review) and judged the
    findings itself (its own "Not applied"). The advisory way kept both with
    the reviewer, so its design avoided self-grading; its only gaps were
    trusting the browser evidence and one advisory session reviewing its own
    earlier approvals. Added: (a) the finish review gets only the plan's task
    text, `git diff` and the gate results, not the session's account in the
    ledger; (b) the review request follows a fixed form the session only fills
    in (task, stop); (c) a marked finding (code path, trigger and consequence)
    is applied by default, and the session may not drop it alone: a rebuttal
    goes to the user beside the reviewer's own words.
  - **A worker count in the per-task line** (`workers <n>`), since three
    Phase 55 tasks ran without the `worker` half unnoticed.
  - **An advisory session comes back** beside the next task if a defect of a
    kind an advisory review would have caught is found after acceptance
    (same judgment, recorded in claude-workflow #8; added here by the visual
    stage's `/craft-docs`, 2026-12-14, where the flow review found it
    missing).
- **Fewer user stops: a two-track trial.** Phase 55 stopped 22 times in six
  tasks; one was a visual check, about seven carried a real choice, and about
  fourteen were go-aheads or acceptances on the evidence, mostly "as
  recommended". An approval the user cannot judge in depth adds waiting, not
  safety; tests, the independent reviews and per-task commits carry the
  safety. Trial: tasks with no visual judgment run on without stopping (work
  plan, review, build, review, gate, commit, then the next task of the phase)
  and stop only for (1) a product choice the documents do not settle, (2) a
  scope change, (3) anything irreversible (production, data), (4) a marked
  finding the session disputes, (5) repeated failure; the user accepts in
  batches on one digest sheet (what changed, what was decided as recommended,
  each one reversible, findings not applied, proposed deferrals), and `[x]`
  is given there. Visual tasks stop only at visual judgments and at real
  choices. Inside this track the user's go-ahead is given in advance (a change
  to the user's own "no implementation without explicit approval" rule, for
  the trial only). Production approvals at a close stay. Trial ground: the DB
  phase that runs beside the first visual phase.
- **The visual stage is promoted one bundle at a time.** Its `/craft-docs`
  makes (1) a promotion map of the whole visual stage (`PROMOTION_MAP.md`:
  every phase bundle with its decisions, board scenes, carried deferred items,
  DB needs and what must come before it; no tasks), the overall direction,
  and (2) the canonical documents and the execution plan for the first
  bundle only: the first visual phase and one DB phase beside it. ~~The next
  bundle is planned while the first is built, and so on.~~ (Replaced, user,
  2026-12-24: a bundle is planned once the one before it has closed, as all
  three so far were.) (One exception, user, 2026-12-26: the DB phase for Trash and the
  Archive, below.) Why: past phases had
  to be changed or removed when a decision moved mid-phase (the 2026-11-11
  order changed within a month: R14 and P51 mi-6 dropped, Korean groundwork
  and an Ink skin phase added, the old-themes rule, Task 273 removed at its
  work-plan review), and a screen or feature seen in use can turn out worse
  than planned; a short plan absorbs both. Costs: more `/craft-docs` runs,
  and an early phase could settle something a later one needs (the map
  guards that). Never tried before, so it runs as a workflow trial in real
  use: filed as a `craft-docs` finding (needs-test), judged after the visual
  stage's first bundles, and the `craft-docs` skill changes only after that.
- **The DB phase of the first bundle** is chosen at the visual stage's
  `/craft-docs`, after the map: it shows the user two or three candidates
  with reasons, by two tests — needed earliest in the map's order, and
  unknown to today's screens (expand). Candidates from the promotion
  preparation (06): the one-step staging type change command, Trash restore
  beside an archived parent, retiring Bit-only archive (N13), retiring the
  `reconcile_*` functions (N12), the demo Archive cover (N14), guest data
  becoming the account at first sign-up (N15), skipping the pre-restore save.
  Built-in Nodes sidebar-only and the Calendar Node wait, since the screens
  must learn them first. More than one task suits the two-track trial.
- **The Next.js 16.5.x security release announced for 2026-12-15:** when it
  is out, its advisory is read first against what this app uses (static
  pages, `next/navigation`, `next/font`, no Next.js server code). If it
  applies, it ships at once as a one-task app-lane phase with the full gate
  and a production check; if not, the first visual phase's first task takes
  it. **Replaced (user, 2026-12-14, on the advisory session's review 4,
  after "not very urgent; check once before the launch"):** the session
  that starts Phase 57 (`/run-phase 57`) reads the advisory and writes one
  ledger line (applies or not, severity, why); an advisory that comes late
  or during Phase 57 is read when it comes, by the same rule. If it applies
  to this app **and** its severity is high or critical, it ships at once as
  Phase 59 (Task 276 alone, "Waits for: none", the full gate, a production
  check after the merge); Phase 59 starts even while Phase 57 is open,
  merges first, and Phase 57 then takes `main`. Otherwise (it does not
  apply, or it is low or moderate) nothing is added to Phase 57: "Next.js to
  the latest patch of the time" joins the checks before the link. **The test
  of "applies" is corrected:** "no Next.js server code" (2026-12-13) was
  incomplete. The app has no middleware, server action, `next/image` or
  static export, but `/grid/[nodeId]` is a dynamic route, so on Vercel the
  Next.js server (App Router, React Server Components) handles requests;
  advisories of the kind that reach App Router apps without server
  functions of their own (as the December 2025 RSC one did) apply. So an
  advisory applies when it reaches App Router or RSC request handling or a
  dynamic render path; one only about middleware, image optimization or
  server actions does not. The site is reachable on the internet before the
  link is published, so high and critical do not wait.
  **Amended (user, 2026-12-24):** an advisory about middleware, image
  optimization or server actions is judged by its own preconditions, not by
  its kind, as the Phase 57 start already did for the two `/_next/image` ones.
  **Ended (user, 2026-12-28):** none of this is done any more ("Next.js is not checked any more", below).
- **Workflow findings:** not urgent now. Both trials run as ledger-header
  trial lines, so no skill changes first; this session comments on #8 and
  files the two-track trial as a finding. The user opens a workflow session
  before the first visual phase's `/run-phase` (user, 2026-12-13), with
  whatever findings have gathered by then; it applies #3 there: `run-phase`
  writes an `apply-now` finding only as a reminder, so without #3 applied,
  that phase's `expert` reviews would go back to dropping findings without
  full evidence, which safeguard (c) relies on. #4 (short advisory Review
  entries) waits for the #8 judgment (user, 2026-12-13): if #8 is adopted and
  the advisory session goes, #4 closes as superseded with #5 and #7; if #8 is
  not adopted, #4 is applied then.

**Visual stage bundle 1 (user, 2026-12-14, at the visual stage's first
`/craft-docs`, on the session's homework sheet and the advisory session's
review 1, "ok"; each the recommendation unless noted):**

- **The promotion map** (`PROMOTION_MAP.md` in this folder) is approved as
  the overall direction, with its proposals: the map lives in this folder;
  the "switch of the default theme" happens in the first visual phase (the
  old-themes rule above leaves no later switch); the surfaces run Calendar →
  Archive → Trash → 아이디어 (Trash restores into Archive by the Archive
  rules); a shared part is built by the first phase that uses it; each phase
  moves the copy of the screens it redraws into the copy resource, so the
  rebuild weeks show Korean and English side by side. Conditions from the
  review: the Next.js condition read as decided on 2026-12-13 (corrected in
  the map); the first visual phase is "mixed, not broken" (today's screens
  keep working on the new values, then an overflow and contrast check; the
  old themes and the dark switch hidden and the name "Grid" shown in today's
  picker); its catalog shows the tier-1 parts the code has today, while the
  missing tier-1 parts and every tier-2 part come with their first user; one
  user visual judgment is one stage that judges a rendered result against
  the board; the plan carries the trial lines (#8, #11, #12, #3, the #10
  test).
- **Phase 58 (db) builds the one-step staging type change command** (DTC
  "Staging type change"), with its tests and its client side, with no caller
  until the 아이디어 phase. It does not settle Keep as done / Reopen (N8): it
  only reads and records how today's functions treat a status change on a
  Scratch, as input for the 아이디어 phase. Not chosen: Trash restore beside
  an archived parent (the restored item would stay out of sight on today's
  screens until the Archive phase) and skipping a duplicate pre-restore save
  (no screen needs it; it adds an Edge Function deploy to the close).
- **Language:** a device preference (no database work), Korean first; the
  switch lives in the account dialog, drawn in the account phase, with a
  development switch in the parts catalog until then. Since Grid is a
  portfolio whose first reader may not read Korean, the first-visit guide
  phase checks that such a reader finds the English switch; Korean first with
  no browser detection (`2026-11-17-korean-first`, 2026-12-03) stays.
- **Theme ids:** `griddo` stays the id of the new default theme, labelled
  "Grid" (stored values stay valid); Ink is `ink`; `retro-mac`,
  `neumorphism` and `claymorphism` keep theirs. A device whose stored theme
  is hidden keeps the stored value, but `data-color-theme` carries the
  visible theme; a stored dark mode shows light until the link.
- **The canonical draft's proposals (user, 2026-12-14, "(A)–(F) 권장대로" with
  the advisory session's review 3):**
  - (A) A token keeps its name when its role is the same and only its value
    changes; new roles get new names; an alias only for a renamed token.
    `--primary` stays the default action colour (its value becomes ink),
    `--accent` stays the neutral hover surface, `--urgency-1/2/3` stay until
    the card family phase, and the board's lime takes new `--selection-*`
    names.
  - (B) Hidden themes are not maintained once Phase 57 makes them
    unreachable (tested in the no-flash script and the store): a phase that
    rebuilds a part removes that part's hidden-theme CSS and the theme-only
    assertions of its tests, keeping behavior and role checks without a
    theme; the first skin phase removes the rest before it draws.
  - (C) The Next.js release: superseded the same day by the replaced
    paragraph above (Phase 59 only for an applying high or critical
    advisory; otherwise a check before the link).
  - (D) The Change staged type command has no reconcile function: after an
    unknown outcome the client refetches the snapshot and classifies the
    rows by the command's matrix rule. Phase 58's client task unit-tests the
    three verdicts (applied, not applied, conflict) on snapshot rows and that
    an unknown outcome is never resent (`CLAUDE.md` Rule 6).
  - (E) A candidate whose type changes goes to the top of its new list: its
    `createdAt` becomes the time of the change, as a Stage puts a new
    candidate on top ("what was just touched is on top"); the board's
    `ideas/retype-node-done` was the only drawing of it.
  - (F) Where the kits name a fixed `data-*` slot differently, the later kits'
    names (neumorphism, claymorphism) win and retro-mac's map onto them;
    retro-mac's notice window is `data-surface="toast"`, placed by the "Toast
    place" presentation setting.
  - Added by the review: after Phase 57's switch to the new values, a finding
    that blocks use (clipped text, a control out of reach, body text below
    the contrast minimum) is fixed in that task with the smallest change, and
    one that only looks awkward goes to the phase that redraws the screen;
    the composition-guard task lists every text field it covers, with the
    count, and tests each; the token inventory copied into the public
    repository carries no local board address (boards are cited by
    repository, commit and route).
- **Flow review answers (user, 2026-12-14, on the advisory session's review
  4):** W5 — Phase 57 uses the 공통 and 날짜 copy only in the parts it
  restyles and in the parts catalog; today's screens keep their English until
  redrawn (as (마) of the map). W9 — the Next.js paragraph above, replaced.
  W12 and W13 — the two lines added after the flow review (the advisory
  session coming back, under "After Phases 55 and 56"; Phase 58 running the
  two-track trial in the #8 way, in the map) are approved as diffs, under the
  global rule that a requirement-changing decision is committed after the
  user approves its diff. Added: Phase 58's advance go-ahead becomes a ledger
  Decision line at its `/run-phase`, so the working session has a recorded
  basis for not stopping.

**Visual stage bundle 2 (user, 2026-12-21, at the bundle 2 `/craft-docs`,
on the session's eight questions, "Q3만 제외하고 모두 권장대로"; each the
recommendation):**

- **No DB phase beside it.** None of the DB work open now is worth a close
  of its own: skipping a duplicate pre-restore save needs no screen; Trash
  restore beside an archived parent still needs its placement settled ("beside"
  as inside the parent or at Archive's top) and stays out of sight on
  today's screens until the Archive phase; guest items into the account
  wait for N15 and N16. The next DB phase, planned with bundle 3 and
  starting after bundle 2's merge, takes the built-in Nodes off the Grid
  (which needs bundle 2 first) together with the pre-restore skip, so one
  close carries both.
- **The sidebar `+` menu scenes move to the sidebar phase.** `menu/full-point`
  and `menu/full-keys` (the `+` menu on a full Grid) go from map phase 2 to
  phase 6, which builds the `+` menu groups and the never-disabled `+` (map
  §3.6). Phase 6 also settles the `+` menu labels: the user's 2026-11-26
  line drops 추가 (아이디어 · 프로젝트 · 할 일), while the copy table's
  공통-9, 12 and 13 and the board read "… 추가" (worker text).
- **Bit menu Edit before the Edit Bit dialog:** until the create and edit
  dialog phase builds the Edit Bit dialog, Edit opens the task window with
  focus in its title field.
- **Add to Favorites stays hidden until the sidebar phase** (shared rule 4:
  today's sidebar shows no Favorites, so the item would change nothing
  visible). The sidebar phase adds the item with the Favorites part and
  weighs Phase 56 mi-1 as `set_favorite`'s first caller; board scenes that
  show the item keep the difference with this reason.
- **A single item sent to Trash is named in its toast:** "'{이름}'을(를)
  휴지통으로 옮겼어요 · 되돌리기" (English "Moved '{name}' to Trash"),
  following "Menus and toasts, bundle 4" (2026-11-13) and the 아이디어 screen's
  아이디어-22. The copy table's 알림-2 확정 (no name, from the board's drawing)
  is corrected to this form; the many-item toast stays 알림-3.
- **The menus, toasts and confirm windows bundle 2 redraws show the device
  language**, also over a screen not yet redrawn (an English Grid shows a
  Korean menu until the card family phase); SPEC Copy and Localization
  "Resources" gains this line. They render only when opened, so Phase 57
  mi-5 (Korean before hydration) does not arise.
- **The built-in cards stay on the Grid until the DB phase takes them off.**
  Bundle 2 removes "Remove from L0 Grid" and "Show on L0 Grid"; a built-in
  card still on a Grid shows a menu with Open only, and cannot be taken off
  the Grid in the meantime. Not chosen: hiding the cards in the client only,
  since the server still counts their cells as taken, so a cell that looks
  empty would refuse a drop or a create.
- **The task window's `…` menu holds two rows (Q3, user, 2026-12-21, after
  the session's look at Asana, Todoist and Trello, whose detail views show no
  Open and leave out what the view already has a control for):** Promote to
  Node (프로젝트로 올리기) · Move to Trash, as the board draws it. Promote is
  shown dimmed with its reason when unavailable, never hidden. Under shared
  rule 1 the window leaves out Open, Edit and Mark as complete because the
  window itself already does them (it is open, its title field edits, its
  check completes).
- **Bundle 2's task split (user, 2026-12-21, with the advisory session's
  note):** six tasks in this order — the toast with Undo and the line timer;
  Move to Trash with Undo; the card menus opened by pointer, with each kind's
  rows; the Grid keyboard with the keyboard-opened menus; the empty-cell
  menus with edit mode removed; the task window, built-in and Trash item
  menus with the two confirm windows. Trial #8 is judged with N = 6.
- **Canonical review answers (user, 2026-12-21, "ok" on the advisory
  session's review 1 and its second note):** the Grid keeps today's keyboard
  drag, started by `Space` only (`Enter` opens), with the roving focus
  standing aside during the drag; on touch, holding a card lifts it, a
  release without ever passing the 5px tolerance opens the menu, a move drags
  (a card brought back before the release is a cancelled drag), and a long
  press on an empty cell opens its menu, with "the `…` always shown where
  there is no hover" kept only as the fallback for the user if the gesture
  cannot be shared; until Bits span cells, a cell under a wide Bit card stays
  its own stop and a focused stop draws its ring above neighbouring cards;
  after an unknown outcome the refetch decides: kept, the Undo toast; not
  kept, the rolled-back failure toast as for a failure; unsettled, no toast,
  and the app never restores the item itself (Restore in Trash does); the
  menu's `↵` and `⌫` only name the Grid shortcuts (`⌫` does nothing inside a
  menu).
- **Flow review answers (user, 2026-12-21, "D1–D4 권장대로" with the advisory
  session's review 2):**
  - D1 — Promote from a menu: the menu closes at once and the `…` of the card
    or window that opened it shows the loader, staying visible while the
    loader runs; the card is busy until the answer (its menu does not open
    again, `Delete` and `Backspace` do nothing on it, and it does not start a
    drag: the flow review's N2, shown to the user with the plan); success turns the Bit
    into a Node in the same cell, a failure shows the failure toast. The card
    menu and the task window behave alike (shared rule 1).
  - D2 — While a built-in card is dragged, the "Drop here to delete" target
    does not appear (a built-in Node never goes to Trash: P2 "Unavailable
    actions"); the Move to Trash owner also refuses a built-in Node before any
    write.
  - D3 — Undo with no answer: the toast stays "되돌리는 중…" until the
    snapshot refetch settles; the item back closes it (with the
    nearest-free-cell toast if its cell changed), the item still in Trash
    shows 휴지통-4 with 재시도, a refetch that settles nothing closes it with
    nothing. Undo
    while offline: the offline toast, and the Undo toast returns to its Undo
    button with its timer running. Never resent. The store's restore waits for
    that refetch on an unknown outcome (no new `DataStore` method); the Trash
    screen's own restore keeps today's behaviour until the Trash phase.
  - D4 — Accessible names and tooltips on cards and cells (the `…`, an empty
    cell's place) follow the screen language: English until the card family
    phase wraps the Grid; their Korean rows are written in Phase 60.

**Visual stage bundle 3 (user, 2026-12-24, at the bundle 3 `/craft-docs`,
on the session's six questions: "만들었어요 에는 되돌리기가 불필요해. 보드에
있지만 없애자", the rest "모두 권장 대로"):**

- **Two phases side by side:** the launcher and quick add (app), and the DB
  phase that bundle 2 named: the built-in Nodes off the Grid with the
  duplicate pre-restore save skipped.
- **The "만들었어요" toast has no Undo**, although the board draws one
  (`toast/created`). This replaces "Undo is in the toast" (2026-11-12),
  "optimistic, with the usual Undo toast" (2026-11-24) and "creating on the
  current Grid now also shows a toast with Undo" in
  `2026-11-10-default-theme-concept`. An item made by mistake goes to Trash
  like any other (its menu, or `Delete`). The toast for an item made in
  another place keeps 열기, and the one for an idea keeps 보기. An item that
  appears on the screen in view has its toast too, though it says what the eye
  sees (user, same day, against the session's proposal to leave that one out).
- **A press on another empty cell while the quick-add field is open only
  finishes that field:** with text it creates the item, without text it
  closes, and no new field opens in the pressed cell. Almost all of a Grid is
  empty cells, so otherwise no press could simply close the field.
- **The quick-add field of a task grows up to 4 cells now**, before Bits can
  span cells (R10). The task is still stored in the one clicked cell and its
  card is drawn as today (135 to 210px). This is the interim rule that the
  promotion map asked of this bundle.
- **The launcher's 단축키 보기 stays hidden until the first-visit guide and
  help phase** builds the shortcuts window it opens (shared rule 4), and so
  does the guide command (P5-1). The board scene `launcher/command` moves to
  that phase.
- **The deepest-level notice shows once per device.** The mark is kept in the
  browser (`CLAUDE.md` Rule 1 names it); no database work. Where the guides
  keep "seen" (N2) stays open.
- **A new project's default icon and rotating colours start with quick add**,
  not with the create dialog phase, since quick add makes projects first: the
  stored icon value and the colour order are settled now, the icon is drawn
  with a similar icon the app has, and the card family phase brings the board's
  drawing.
- **Settled by the session and told to the user in the same round:**
  - The launcher's 최근 lists projects, tasks and ideas, not steps: the board
    draws a step there, but a step stores no edit time (SCHEMA chunks). An
    edited step brings up its task.
  - On an action row `Enter` opens the window that the same row of the `+`
    menu opens, and `Tab` creates inside the launcher (P3-6).
  - A title over the limit is never cut: one line says why, as the user
    decided for the idea window (Phase 60 mi-26).
  - The "만들었어요" toast also follows a create from today's create dialogs.
  - The parent list is built here, since the launcher uses it first; the
    create dialog phase mounts it in its dialog.
  - Phase 60 mi-14 (all but the idea window), mi-17 and the `+` part of mi-29
    are fixed here.
  - `ensure_account()` keeps the built-in Nodes off the Grid at every entry,
    so a restored old backup is put right too. The sidebar's dimmed look for a
    hidden built-in entry goes in the same phase; between the migration and
    the deploy of its close the entries can look dimmed for a few minutes.
  - The pre-restore skip works from the backups written after it: older files
    carry no fingerprint of their own to compare, so a save is made as today.
    A match with today's daily file does not count, since the next run of the
    day overwrites it, and the account fingerprint leaves `version` out, since
    a restore raises it on every row (`2026-11-17-korean-first`, the same
    entry; both found while writing SCHEMA). The release therefore backs up
    every account once.
  - On the Calendar the launcher always asks for a task's parent, whatever the
    Pool shows (`2026-11-10-default-theme-concept` "Calendar card menu and
    creating from Calendar", 2026-11-15, which is later than "Calendar create"
    above).
  - On an unavailable Grid the launcher dims its project and task rows
    (상태-40), as no write starts there (stabilization ST30). The built-in
    pages are no search results: their stored titles are not their names on
    screen.

- **Flow review answers (user, 2026-12-24, "ok" to the two questions shown with
  the plan; each the recommendation):**
  - **The quick-add field holds text that cannot be created** (a title over the
    limit, or offline): `Enter`, a press outside (a card or a button too), `Tab`
    and `Cmd+K` only show the reason, and the page does not change. `Esc` asks
    before it drops the text; a step back in the browser is not stopped, and the
    text goes with it.
  - **A failed quick add gives only its toast while another window is open** (a
    dialog, a menu, the launcher, a task window) or something is dragged: a field
    that came back would take the cursor from it. Otherwise the field returns
    with its text.
  - Told in the same round: the task dialog's title takes 200 characters (P4-3;
    the code stopped at 100), and a quick-added task gets one fixed list icon.

- **Two wishes from the look at quick add (user, 2026-12-24, "ok" to the
  session's proposal):**
  - **A cut title can be read in full.** A project's or a task's card on the Grid
    whose title is cut shows it whole in a tooltip (the tooltip part), on the
    pointer and on keyboard focus, never while something is dragged or a menu is
    open. The Ideas page's Explorer cards do this already. It is built with the
    card family phase, which redraws the cards and their ellipsis.
  - **A right-click between two cells opens nothing**, the browser's menu
    included (Phase 60 mi-37, brought forward to Phase 61). The rest of the app
    keeps the browser's menu, so text fields keep Paste.
- **The quick-add field's words are shorter (user, 2026-12-24, after Phase 61).**
  While empty it shows 프로젝트 or 할 일, without 이름, which was cut in one cell
  even at 1920px. The `↵` stays as Task 294 has it, left out only where one cell
  is too narrow; a field without it was tried and put back (user, 2026-12-24).

**Visual stage bundle 4 (user, 2026-12-24, at the bundle 4 `/craft-docs`, on the
session's six questions, a workflow session's review of them and the session's
answer to that review; "ok"):**

- **Three phases, two of them side by side:** a small DB phase (Phase 63), beside
  it an app phase with what needs no database (Phase 64: a lint rule, the project
  icons and the eight colours, the idea window), and after both the create and edit
  windows (Phase 65). An open phase takes `main` only at its own close, so the
  windows, which need the database part, cannot be in a phase that runs beside it.
  - **A bundle of three phases is an exception, for this bundle only** (user,
    2026-12-24): the rule stays one or two. It splits the same scope so that part of
    it can run beside the DB phase; it adds no scope.
  - The refusal line and the question before text is lost are built in Phase 64, for
    the idea window, and reused in Phase 65 (user, 2026-12-24). The icon picker is
    built in Phase 64 as a part, seen in the parts catalog only; its button and its
    place in a window come with Phase 65.
  - The one local Supabase is held not only while a window waits for the user but
    also during Phase 64's own browser checks and its reviews (user, 2026-12-24).
- **A deadline later than the parent's is one question and one save.** The
  windows ask 상위 프로젝트의 마감일도 함께 늦출까요? (**words replaced (user, 2026-12-26):**
  SPEC "A deadline later than the parent's"), and the item and its parent's
  deadline are saved together or not at all. Not chosen: two requests, whose
  second can fail and leave only the parent changed.
  - The question also comes for a project, made or edited in these windows; until
    now an edited project could be later than its parent without a word. The
    breadcrumb's date and a move by drag stay as they are.
  - Only the parent itself is moved. Its own parent may then be the earlier one;
    nothing asks about that.
  - An item that is already later than its parent is asked about only when its
    date or its parent is changed, never when only its title is.
  - A project's date moved before those of tasks inside it is saved in its edit window
    without a question, as today; the breadcrumb's date goes on asking. No screen marks
    the tasks that are then late against their project, though SCHEMA Hook 2 describes
    a mark: the card family phase settles it. (Settled, user, 2026-12-25: no mark on the
    cards, and from Phase 68 a window asks in both places; "Visual stage bundle 5".)
- **The deadline button that adds seven days is called 일주일 뒤 / In a week**
  (it was "Week", and 이번 주 in the copy table). What it does stays. 이번 주 토요일
  was not chosen: on a Saturday it would be 오늘.
- **A project has one of eight colours**, the board's; the free colour field goes.
  Every theme paints a project by its colour number, and a free colour has none.
  - The colours given by themselves (quick add, the launcher, a new window) come
    from the same eight.
  - A colour stored before, whatever it is, counts as the nearest of the eight,
    and the stored value is not changed. A table from today's ten colours to the
    eight would not do: the demo projects alone hold 68 others. Colours that
    differ today can look alike from the card family phase on.
    - Nearest by the look, with lightness counted at a quarter (user, 2026-12-24, Task
      301, on a rendered table): the eight are all light, and counted fully a dark gold
      came out lime and none of the demo's 85 projects yellow or pink.
- **The idea window closes once the idea is saved**, and the launcher's toast says
  so with 보기. Refused or offline, the window and its text stay. The line "Idea
  captured!" and its two buttons, Capture another included, go.
- **Leaving a window asks when something that could have been saved would be
  lost.** In a create window and the idea window that is a title; in an edit
  window any change, a date or a colour too. `Esc`, `×`, 취소, a press outside and
  열기 or 보기 on a toast ask alike.
  - **A step back in the browser keeps the window** when there is something to lose, by
    the same measure: the page behind it goes back and the window stays with its text, as
    the idea window does; with nothing to lose it closes. (The session had proposed that
    the text goes; its first question had also said wrongly that quick add drops its text
    then, while it makes its item.) The item still goes where it was going when the window
    was opened.
  - **A project's window says where it goes whenever that is not the Grid behind it**, in
    one read-only line like a task's parent: 홈 when it is opened on the Calendar, Trash,
    the Ideas page or Archive, and the project's name after a step back (the line said
    홈에 until the proposals below). The session had
    proposed it for a step back only (user, 2026-12-24).
  - While a save runs, closing the window asks nothing, and a toast tells the outcome.
- **The parent of a task can be changed in its edit window**, and saving then moves
  the task: it takes a free cell there as a new one does and leaves the Grid in
  view, so a toast says where it went, with 열기.
- **Settled by the session and told to the user in the same rounds:**
  - The board's 37 icon drawings are used in these windows, the parent list and the
    launcher; the cards take them in the card family phase, so until then a card
    and its window draw the same icon in two styles. The 2×2 default icon has no
    drawing on the board: the phase draws candidates and shows them.
  - 수정 in a task's menu opens the edit window, no longer the task window.
  - A task's description is not in these windows. One written before stays in the
    task window until the phase that redraws it.
  - A project on Home has no deadline field, as since Phase 10. (Replaced, user,
    2026-12-25: it has one, for those who want it; "Visual stage bundle 5".)
  - The question about the parent comes when the date or the parent is chosen;
    nothing is saved before 만들기 or 저장.
  - The Calendar's `+` asks for a task's parent, as the launcher does there
    (`2026-11-10-default-theme-concept`, 2026-11-15), whatever the Pool shows.
  - The windows have no description line, so Phase 55 mi-3 has nothing left to
    word.
  - The project's edit window and the lines for a refusal are not drawn on the
    board: each is shown as a proposal at its stage, with the words that the copy
    table lacks. These, the 2×2 icon and a full parent may be chosen before the
    phases need them, on proposals drawn in the board repository beside this
    planning (user, 2026-12-24); what is chosen is recorded here.
- **Chosen on the proposals (user, 2026-12-24; Default, light mode only).** Drawn in
  the board repository: `grid-final-board@956ef7a`, branch `proposals/bundle-4`, whose
  `CHOICES.md` is the source of this list. Where an older scene of the board
  (`create/esc-confirm`, `bit-filled`, `edit-bit`, `parent-change` and others) shows
  something else, this list wins.
  - **The 2×2 default icon is B, 격자판:** one board divided into four, with one item in
    one cell (`#/options/b4-cells`; the drawing is `b` in `src/icons/cells-candidates.tsx`).
    Not chosen: A four separate squares, C a drawer, D a cell inside a cell.
  - **The icon window** has the default first and then the 37. Their names: 기본 for the
    2×2 icon, 폴더 for Folder (`#/create/default/node-cells`).
  - **The refusal line is text only:** the `!` icon and the text in the danger colour, as the
    failure line of the account window (`#/options/b4-refusal`, A). Not chosen: B, a pale
    band. In the create and edit windows it stands right above the buttons, outside the part
    that scrolls (`#/create/default/refused`); in the idea window right under the input
    (`#/create/default/refused-idea`). Its words:

    | Case | Words |
    |---|---|
    | The task limit is reached | 할 일이 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. |
    | The project limit is reached | 프로젝트가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. |
    | The limit in the idea window (the same limit as the tasks') | 할 일과 아이디어가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. |
    | Not known whether it was saved | '{이름}'이(가) 저장됐는지 확인하지 못했어요. (알림-16, unchanged) |
    | The chosen parent went away meanwhile | 이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요. |
    | Any other failure, a create | 만들지 못했어요. 다시 시도해 주세요. |
    | Any other failure, an edit or an idea | 저장하지 못했어요. 다시 시도해 주세요. |

  - **The question before text is lost says what is thrown away, and its left button is 취소
    everywhere,** which has the focus. This replaces 이어서 작성 in these windows
    (`#/options/b4-discard`, `#/create/default/edit-node-esc`). Not chosen: words like
    작성을 그만둘까요?.

    | Window | Heading | Body | Buttons |
    |---|---|---|---|
    | A new task | 이 할 일을 버릴까요? | 적은 내용은 사라져요 | 취소 · 지우기 |
    | A new project | 이 프로젝트를 버릴까요? | 적은 내용은 사라져요 | 취소 · 지우기 |
    | The idea window | 이 아이디어를 버릴까요? | 적은 내용은 사라져요 | 취소 · 지우기 |
    | A project's edit | 바꾼 내용을 버릴까요? | 프로젝트는 바꾸기 전 그대로 남아요 | 취소 · 버리기 |
    | A task's edit | 바꾼 내용을 버릴까요? | 할 일은 바꾸기 전 그대로 남아요 | 취소 · 버리기 |

  - **A project's edit window** has the fields of its create window in the same order (제목 ·
    아이콘 · 색 · 마감일) under the heading 프로젝트 수정 (`#/create/default/edit-node`).
  - **There is no 종일 button** (replaces P4-3's all-day and "All day" in
    `2026-11-10-default-theme-concept` "Create and edit dialog layout"). A date alone is
    all day. Once a date is chosen a 시간 pill appears, and 시간 지우기 in its small window
    keeps the date and makes it all day again; in the create and the edit windows alike
    (`#/create/default/edit-node-time`). (From 2026-12-25, user, at Task 303: a `×` stands on
    the date and one on the time, in place of the row's last `×` and of 시간 지우기 in the
    small window; another day keeps a time that was given.) The word 종일 that the deadline question shows when
    both dates are the same day is not a button and stays.
  - **The parent line drops 에:** "{이름} · 변경" (`#/create/default/parent-full`). The line
    that says where a project goes drops it too: "{이름}", or 홈.
  - **A parent with no empty cell:** a red edge, as a title over its limit has, and one line
    under it, 빈 칸이 없어요. 다른 프로젝트를 골라 주세요.; the create button is dimmed and the
    title's `↵ 만들기` is hidden (`#/create/default/parent-full`). Not chosen: the line
    without the edge (`#/create/default/parent-full-line`).
  - **In the parent list the present parent has a tag, 현재, beside its name,** in lime; when it
    is in both 최근 and 둘러보기, both have it. The right end keeps only the path and `›`
    (`#/options/b4-current`, A). Not chosen: B the whole row in lime, C a group of its own at
    the top. A full project is dimmed with 빈 칸이 없어요: it cannot be chosen, and its `›`
    still goes in (`#/create/default/parent-full-list`).
  - **The moved toast:** "'{이름}'을(를) {이름}(으)로 옮겼어요" (the second name in quotes too: user, 2026-12-28) with 열기, in the look of the
    created toast (`#/toast/default/moved`).

**Visual stage bundle 5 (user, 2026-12-25, at the bundle 5 `/craft-docs`: thirteen
answers given before it, what was chosen on the proposals, the session's three questions,
"1~3은 추천대로", and the answers on the draft):**

- **Three phases, two of them side by side:** a small DB phase (Phase 66), beside it
  the cards (Phase 67, app), and after both the task window and the window that pulls
  deadlines (Phase 68, app). The pulling window needs the database part, which an open
  phase cannot take before its own close. The rule stays one or two phases for a
  bundle; this is the second exception.
- **What a task's description and icon hold stays stored and leaves the screen.** The
  new task window has neither (`2026-11-10-default-theme-concept` "Grid screens and Bit
  detail"). Nothing is moved into a step or deleted. Turning a task that has a
  description into a project asks nothing, though the text goes with the task. Not
  chosen: showing an old description read-only.
- **No mark on a card that is later than its project.** Whoever left it later did so
  knowingly in a window, and once the project's own deadline passes its card says
  마감지남. `deadline-conflict-overlay.tsx` goes, and so does the overlay that SCHEMA
  Hook 2 described.
- **Moving a deadline earlier asks once about what is then later inside**, in one window
  with a list, a check on every row and two buttons, "{이름}만 당기기" and "함께 당기기"
  (words and look: "Chosen on the proposals" below; the buttons' words are replaced there).
  - It comes only when something inside is later than the new date, also when a deadline
    is set for the first time. Moving a deadline later asks nothing.
  - It lists what is inside **down to the last level**, each level one step further in:
    tasks, sub-projects with what is in them, and steps. Unchecking a row unchecks what
    is inside it. A finished item or step, one that is early enough and one without a
    date are not listed.
  - What is inside a sub-project **without a deadline** is not listed, nor is a step of a
    task without one: Grid holds an item to the deadline right above it and to no other
    (SCHEMA Hook 2).
  - **A pulled item keeps its time:** 22일 오후 3시 becomes 16일 오후 3시, as a date changed
    in the edit window keeps its time (user, 2026-12-25, Task 303). When that would be
    later than the deadline right above it, it takes that deadline's time.
  - `×` and `Esc` give up the change of the date.
- **A step's date and time can be chosen in the task window** (the requirement of
  2026-11-26), under the step's title, and cleared with a `×` ("Chosen on the proposals"
  below). A date later than the task's asks whether to move the task's deadline too, as
  the Calendar does. A date that would pass the project's deadline as well, which the
  database refuses, asks nothing: a line says why it cannot be saved, shown at its stage.
  When a task's or a project's deadline is moved earlier, later steps are in the pulling
  window like everything else.
- **A drop on the Calendar** that moves a deadline earlier does not ask until the Calendar
  phase brings the pulling window there.
- **A project on Home may have a deadline**, in a field that can stay empty. The board
  drew it so, but it was never written down. It replaces Phase 10's "L0 Node = no
  deadline", which hid the field on Home and left those projects out of the Calendar and
  its dot. This bundle changes all of them together: the create and edit windows, the
  cards, the Calendar's dot and today's Calendar screens.
- **A project whose items are all done has no urgency colour**, whatever its deadline, as
  a finished task has none (R11).
  - **A project on Home too:** once everything in it is done, its passed deadline shows as
    a plain date, without 마감지남, and does not count for the Calendar's dot. It does not
    get the finished look, since a project on Home is never complete (2026-11-19), and the
    aging rules stay as they are. A new task in it brings the urgency back. An empty
    project counts as before (user, 2026-12-25, settled ahead of the sidebar bundle).
- **NEW goes when the Grid it is on is left.** A card made for another Grid has it when that
  Grid is opened next.
- **Failed creates are not merged:** each has its own toast with its title, three at most
  in view as before. 알림-14 is no longer used.
- **A project that goes away while a title is typed into it** (moved to Trash in another
  tab) is told: "'{이름}'을(를) 만들지 못했어요" keeps the title readable.
- **A long title in the task window** shows up to three lines, then "…" with the whole
  title in a tooltip; while it is edited it unfolds.
- **The demo's two tasks archived on their own** (예전 로고 시안, 지난 분기 회고 노트) go
  from the seed: only projects are archived now. The Archive example 집 구하기 stays as
  settled on 2026-12-02 (N14): a guest gets it with the seed, with the content that the
  board draws; an account without the seed gets it from the Archive guide's phase. Tasks
  archived on their own in other accounts (N13) are settled with the Archive phase, not
  here.
- **Chosen on the proposals (Default, light mode only):** `grid-final-board@3aabf08`,
  branch `proposals/bundle-5`, whose `CHOICES.md` is the source of this list. Where an
  older scene of the board shows something else, this list wins.
  - **The pulling window** (`#/options/b5-pull`): the heading "{이름} 마감일이 {날짜}로
    당겨져요." with the date underlined in lime; under it "마감일보다 늦은 **할 일 {n}개**와
    **하위 프로젝트 {n}개**가 있어요.", naming only the kinds that are there; the groups 할 일
    and 하위 프로젝트, a sub-project with its icon in its colour and what is inside it joined
    by a line; a checked row "11월 22일 → **11월 16일**", an unchecked one "11월 20일 그대로";
    everything checked at first; a row 모두 on top when the list is long, and the list
    scrolls. "함께 당기기" has the focus and cannot be pressed when nothing is checked. Not
    chosen: pulling without asking, a red date in the heading.
    **Replaced (user, 2026-12-26, on rendered pages, Phase 67 Task 313):** 조정 in place of
    당기기 and 늦추기: "{이름} 마감일이 {날짜}로 조정돼요.", "{이름}만 조정", "함께 조정"; the items by
    their titles, "마감일보다 늦은 **{이름}** 외 {n}개가 있어요.", without the groups' headings; the
    old date of a checked row struck through in a lighter grey. The rest stands.
    **The deadline question, changed (user, 2026-12-28, after use in production):** titles alone made the
    user stop to think what each one was, so the question says what each is and its name:
    "할 일 '**{이름}**'의 마감일이 상위 프로젝트 '**{이름}**'보다 늦어요.", "상위 프로젝트 '**{이름}**'의 마감일도
    함께 조정할까요?"; a sub-project and a step in the same way (할일창-1, 11, 70, 73 to 75). Not
    chosen: the kinds without the names; the new date in the second sentence, which the box above
    it shows.
    **The same form elsewhere (user, 2026-12-28, on rendered pages):** the pulling window says
    "프로젝트 '**{이름}**'의 마감일이 {날짜}로 조정돼요." (할 일 for a task), "마감일보다 늦은 '**{이름}**' 외 {n}개가
    있어요.", "'**{이름}**'만 조정"; the question before a move "할 일 '{이름}'을(를) 프로젝트 '{이름}'(으)로 옮길까요?",
    for a project 프로젝트 in place of 할 일; the toasts of a create, a move and a move into a full project quote the project too, without
    the kinds. 홈 has no quotes, nor has 새 할 일 or 새 프로젝트 for an empty title in an
    edit window (the session's rule, as in the deadline question) (할일창-43 to 45, 51, 76 to 78; Grid-44 to 46; 알림-7, 17, 18, 28, 29).
  - **Steps in the pulling window** (`#/options/b5-pull-steps`): a later step stands right
    under its task, joined by a line from the task's check, inside a sub-project too.
    "마감일보다 늦은 **할 일 {n}개**, **단계 {n}개**, **하위 프로젝트 {n}개**가 있어요." For a task's own
    deadline the same window lists its later steps alone, in the group 단계. (The sentence and
    the heading **replaced (user, 2026-12-26)** as above.) A third level
    of projects takes the same line one step further in; it is not drawn (user).
  - **A step's date** (`#/options/b5-step-a`, A, under the title): a step without a date has
    one calendar button at the right end of its row, before the reorder button; a step with
    one has no such button but quiet pills under its title, "11월 14일 ×" and "오전 10:00 ×",
    with a dashed pill 시간 where no time is given. The calendar and the time window open
    under what was pressed and follow the rules of the create window. A finished step
    without a date has no calendar button. ~~A date does not move the step in the list.~~ (Replaced, user, 2026-12-27: "After the look at the task window".) The
    question's words are a draft, set at the stage. Not chosen: B beside the title (the
    session's pick), C behind a press.
  - **The date row at the top of the task window** is the create window's: ~~오늘 · 일주일 뒤 ·~~
    the date `×` · the time `×`. (One date button: user, 2026-12-27, below.)
  - **A long task card** takes up to four cells and stops before the next card and at the
    right edge, ending in "…"; it grows again when the way is free. The same at 1024
    (`#/options/b5-span`, A). Not chosen: growing to the left, two cells.
  - **Moving a card by keyboard** (`#/options/b5-keymove`, B): the origin and the target
    look as with the mouse, the card is lifted further aside (22, −20px), and a strip
    under it says "← ↑ ↓ → 옮기기 · Space 놓기 · Esc 취소"; on the last row it stands above.
  - **Dragging over a taken cell** (`#/options/b5-onto`, A): over a project the lime target
    with the pill "안으로 옮기기"; over a task the card fades under hatching with the pill
    "할 일이 있는 칸이에요".
  - **The task window's title** (`#/options/b5-title`, 2): three lines, the circle and the
    `…` at the height of the first.
  - **The toast "만들었어요" stays at the top left**, also over a field being typed in. It
    goes after 4 seconds or with its `×`, which leaves the field and its text (Phase 65
    mi-6 closed).
- **Settled by the session and told to the user in the same rounds:**
  - The database function that saves a project, and the one that saves a task, take the
    list of what is pulled as one more argument, so an edit window saves its title, its
    date and what is pulled in one call. The calls of today's screens stay as they are.
  - In an edit window the question comes when the date is chosen; 저장 writes everything.
  - A card with a deadline of its own does not fade: the aging pause of 2026-11-19 is
    later than the scenes that draw both (`grid/project-aging-due`, two cards of
    `grid/home`).
  - The toast of an account limit is not merged either.
  - A create whose cell another tab took is sent once more, into the nearest empty cell,
    after a definite refusal only; never after an unknown outcome.
  - A title of a task or a step over 200 characters is not cut without a word: a line says
    why.
  - The field that stays open at the account limit (Phase 61 mi-11) is kept as SPEC says.
  - The map cards of the Ideas page are the same part and change with the cards; its
    staging cards wait for the 아이디어 phase.
  - A task turned into a project gets the default 2×2 icon.
  - A screen reader hears a moved card's title and place: "'우유', 3행 5열".
- **Answers on the plan (user, 2026-12-26, "ok" to both and to what the flow review changed):**
  - **A guest may hold 110 projects and 320 tasks** (100 and 300 until then), since the
    archived example takes part of that room.
  - **One exception to "one action, one call":** a create refused because its cell is taken is
    sent once more, into the nearest empty cell; never after an unknown outcome.
  - A drop on a project that cannot take the card asks nothing: the card goes back and a toast
    says why.
  - Beside the path a typed time is saved once its small window closes, not at each digit.
  - In an edit window, 저장 pressed right after a time was typed brings the pulling window first,
    and its answer goes on with that save.
- **Order inside the phases (user, 2026-12-25), so that work can be left to a night:** the
  two tasks of Phase 66 do not lean on each other, and quick add with its toasts does not
  lean on the look of the cards. Tasks of 66 and of 67 never run at the same time without
  the user, since 66 resets the database that both use; once 66's tasks are done, 67 can
  go on in the same night. The comparison tool's maps, which pick days by their
  number and break in January, are mended before the first task that compares a screen.

**After the look at the task window (user, 2026-12-27, Phase 68; Task 315's look and the two answers after it).**
Where the board or an older line shows something else, this wins:

- **The parent's deadline** left the row under the title: a bare date beside the task's own could not be told from it. A
  line above the title has the project's icon, its name and its deadline, "1월 10일 마감", without a tooltip. The board has the
  date alone in the row (`task/*`).
- **The project's line, changed after the look at Task 316** (user, 2026-12-27; Task 322):
  - The project is a **chip**, its icon and its name on one pale ground of its colour, in place of the tile with its
    ink edge and the name, as chosen for the Calendar's task cards (`#/options/b7-soft/c`, `grid-final-board-bundle-7@54b38de`).
  - A chip is for a **task only**. A project does not show the project above it: with its own icon that is too much.
    (One exception, user, 2026-12-29: the covers of the Archive, "Visual stage bundle 8".)
  - The **deadline** is always the day, "프로젝트 마감 1월 10일", as text without a box or a colour, also when it is near or has
    passed: chosen on pictures of the window (Task 322, stage 2). ~~From seven days before "D-7", as on the project's card.~~
    (Taken back the same day.) Not chosen: a pale blue box, and a box with an edge.
- **The priority has its colour** in the task window and, from Task 321, in the create and edit windows; the board draws it
  without one. The Grid's task cards keep theirs as they are, in the same place and without a colour (user, 2026-12-27), after
  drawings of a full Grid: the colour alone, the right end, the circle, a band, the word without its box, and the priority over the
  title with the deadline under it or at the right. A project gets no priority (user, 2026-12-27).
- **One date button** in place of 오늘, 일주일 뒤 and the date (board: `task/*`, `create/*`): with a deadline today two of them said
  the same thing. It opens a list, 오늘 · 내일 · the weekend · 일주일 뒤 · 달력에서 고르기…, each with its day. Reference: the
  list of Apple's Reminders. Two suggestions of one day are one row (Friday: 내일 and 이번 주말; Saturday: 다음 주말 and
  일주일 뒤). Not chosen: the suggestions over an open calendar (the session's pick), and understanding typed words.
- **Suggested times** under the two fields: 오전 9:00, 오후 12:00, 3:00, 6:00, 9:00, without 아침, 점심 and the like beside them.
- **The path's deadline** uses the same part, so that the older form of the picker goes.
- **A dated step takes its place by time**, and can be moved freely afterwards; it replaces "A date does not move the step in
  the list" (2026-12-25, below "A step's date"). A changed date places it anew, a cleared one does not. In a list mixed by hand it
  goes under the last step that is not later. The date and the order are two calls. The moved row stays in view and has the
  focus. Steps pulled along with an earlier deadline keep their order. A drop on the Calendar keeps the order until the
  Calendar phase brings the rule.
- **Proposed by the session and confirmed (user, 2026-12-27):** on a Saturday and a Sunday the weekend is 다음 주말, the first
  Saturday after today; of two names for one day the first stays; the path's small window stays open after a choice; among the
  steps finished ones count too, and a day without a time counts as its end; the moved row slides and is marked for a moment;
  a step order made by hand before the date is saved wins over the automatic place; beside the path a time that is being typed is
  saved also when the Grid is left, without a question, and after a clear the small window stays open (Task 317). A suggested time that is past already stays in the list, since a
  typed one can be past too and a list that changes by the hour confuses.

**Trash and Archive, a DB phase of its own (user, 2026-12-26; the five questions of its
preparation answered with the recommendation, and those that its `/craft-docs` added):**

Example: 집안일 on Home holds the project 이사, and 이사 holds the task 이사 업체 비교. 이사
was archived on its own when it was done.

- **An exception to "one bundle at a time".** One DB phase (Phase 69) is planned now, while
  bundle 5 is being built, and built after Phase 67 has closed, beside Phase 68. Nothing in it was
  left to decide, Phases 67 and 68 do not edit `supabase/`, and the DB lane is empty. The
  sidebar bundle keeps the rule: it is planned once bundle 5 has closed (changed 2026-12-27, "Visual stage
  bundle 6"). The phase waits for 67
  because both use the one local database, not because of its code.
- **Why now and not before the Archive screen:** the first point below happens in the app
  as it is today, and what is lost is lost for good.
- **이사 stays in the Archive when 집안일 goes to Trash,** and stays there when 집안일 is deleted
  for good, by hand, by Empty Trash or after 30 days. Until now it went along without a
  word. The rule is the same when 집안일 is in the Archive too and is sent to Trash from there:
  what was archived together with it goes, what was archived on its own stays.
- **Restoring 이사 then puts it on Home,** also after 집안일 is gone, and it stays there when
  집안일 is restored later. Its place is the first empty cell of the left half, and of the right half
  when the left is full, as a new project's.
- **Both in the Archive, 이사 archived on its own:** restoring 이사 brings 이사 alone, to Home, and
  집안일 stays in the Archive: the same rule as when 집안일 is in Trash (user, 2026-12-26, at the
  approval of these documents; until now 집안일 came out with it). What was archived together with
  집안일 still brings it out, and so does a task its project.
- **A task inside 이사, both projects in the Archive:** restoring 이사 업체 비교 brings 이사 with it, to
  Home, and 집안일 stays in the Archive, as when 이사 itself is restored (user, 2026-12-26, at the
  approval of the plan; until now 집안일 came out too).
- **Each has its own 30 days in Trash:** 이사, sent there from the Archive 29 days after 집안일, is not
  deleted with 집안일 the next day but after its own 30 days. Deleting 집안일 for good by hand and
  Empty Trash still delete it (user, 2026-12-26, at the approval of the plan).
- **From the Archive to its own Grid:** its old cell, or the first empty cell of the left half
  when that is taken (as decided on 2026-11-14; the function took the nearest one).
- **What had already gone along** is put back into the Archive once, when the phase is
  deployed. It is counted before that and the count is shown to the user; with none, nothing
  is done.
- **A task of an archived project, restored from Trash, goes into that project** in the
  Archive. It works so today, for a project inside one as well: the records that call it
  refused were wrong and are corrected.
- **A restore from Trash leaves the siblings there** (T-3), which the function did not do.
- **Trash and Archive take a project out of the Favorites,** with the projects inside it. An
  Undo or a restore does not bring it back; it has to be added again. The same save does it.
- **Both in Trash, 이사 restored:** 이사 goes back to the Archive alone and 집안일 stays in Trash.
  T-3's "its trashed ancestors come back with it" holds for an item that needs its parent,
  not for a project that was archived on its own.
- **An old tab:** archiving or restoring from the Archive what another tab has put in Trash is
  refused and told. The restore replaces a rule of 2026-10-25, by which the call said
  "done" while the item stayed in Trash.
- **Settled by the session and told to the user:** a task that was archived on its own still goes
  to Trash with its project, since it cannot stand on Home, and keeps the nearest empty cell when it is
  restored (whether tasks archived on their own go on existing is N13); an item that goes
  back to the Archive takes no cell; of the lock item left from Phase 63 (mi-1) the two
  functions that this phase changes are done.
- **Known limit:** a backup made before the phase is deployed still holds 이사 in Trash, and
  restoring it brings that back. Such a backup can stay for longer than five weeks: the
  retention counts files, not days, and an account in which nothing changes never deletes
  one (SCHEMA Account backup, Retention).
- **Left out:** retiring the archive of single tasks (N13), the new Archive and Trash screens with
  their toasts (map 8 and 9), and the sidebar bundle.

**Visual stage bundle 6 (user, 2026-12-25 to 2026-12-27: the ten questions of its
preparation, and its `/craft-docs`):**

- **An exception to "one bundle at a time"** (user, 2026-12-27). The sidebar bundle is
  planned while Phase 68 is open, on three conditions: only the plan is made now; the plan
  is merged and code is written once Phase 68 has closed, so two app phases are never open
  together; before the merge the plan is matched again with Tasks 317 and 318 and with
  what Phase 68's close changes.
- **Two phases side by side** (user, 2026-12-27): the sidebar, the Favorites and the theme
  window in one app phase (Phase 70), and beside it a small DB phase (Phase 71), which saves
  a step's date and its place in one call (below).
- **The Calendar is no stored project** (user, 2026-12-26). It replaces R5, and the DB phase
  before the Calendar screen goes. The address stays `/calendar/weekly`, and its sidebar
  entry gets the same menu as the other two, Open alone.
- **A project sent to Trash or to the Archive is no Favorite any more,** and neither an Undo
  nor a restore makes it one again (user, 2026-12-26; built by Phase 69 on the server).
- **A Favorite stays where it is dropped** (user, 2026-12-26 and 2026-12-27). Between the
  second and the third it becomes the third; on a dotted slot it becomes the last. With five
  shown already, the lowest of the five goes to the front of the drawer. It replaces "goes to its
  last visible slot" (mockup DECISION, 2026-11-16); the board's `drag-node-full` draws the
  old rule. Between two Favorites the place is shown by the line that reordering has, and
  the user sees it at Task 328's stage (user, 2026-12-27; **replaced there on 2027-01-01,** below). By the chooser it fills the next free
  slot, as the last one shown. **By the menu it comes first, and the others move down one; with all
  places taken the lowest goes to the front of the drawer** (user, 2027-01-01, at Task 327's stage). It replaces
  "the last one shown, the fifth when all five are taken", where a second add sent the one just added into the drawer.
- **Dragging at Task 328's stage** (user, 2027-01-01):
  - The others make way for what is held, as apps do on a phone, in place of the line.
  - What is held stays at the pointer. On the sidebar a card goes on as its icon, with a short motion, pale where nothing takes it. Not chosen: a card that stops at the
    sidebar's edge, since the pointer cannot be stopped and would leave it behind.
  - A Favorite held outside has a minus at its corner and 놓으면 제거, in place of 즐겨찾기에서 제거.
  - A card from Home can go into the drawer, which opens when it is held on its button, after 0.1s.
  - The drawer's button is two white boxes with three dots, in place of "+2" in a circle. Not chosen: a folder of small icons, which crowds small things together in a theme of large, plain
    icons; a line icon with a count; a star or a colour on it.
- **The `+` menu reads 아이디어 · 프로젝트 · 할 일,** without 추가 (user, 2026-12-26, as said on
  2026-11-26). The launcher's rows keep "… 추가", since nothing else there says what they do.
- **Backup until the new account window** (map phase 11): the sidebar's Backup button goes and
  today's account window gets a row Backup, which opens today's backup window. A guest has no
  backup and no row (user, 2026-12-26). With it goes the window that told a guest about
  backups; the privacy note still says that signed-in accounts are backed up.
- **Chosen on the proposals (user, 2026-12-25; Default, light mode only):**
  `grid-final-board@e77e248`, branch `proposals/bundle-6`, whose `CHOICES.md` is the source of
  this list. Where an older scene of the board shows something else, this list wins.
  - **The theme window with one theme** (`#/options/b6-theme/a`, A): as wide as the board's,
    the one preview at the left, no 밝게 · 어둡게 · 시스템. Not chosen: a window as narrow as
    its content (the session's pick).
  - **The order of the Favorites by keyboard** (`#/options/b6-favmove`, A): `Space` lifts, `↑`
    `↓` move, `Space` drops, `Esc` cancels, with the strip of keys. Not chosen: two rows in the
    menu.
  - **The page in view is inside the closed drawer** (`#/options/b6-drawer`): no mark. Opened,
    the drawer marks its row.
  - **The dotted slots** (`#/options/b6-slot`, A and B): the pointer shows 자주 여는 프로젝트는
    즐겨찾기에 고정해 두세요, the first-visit guide's own line; a press opens a small window to
    choose a project, which leaves out what is a Favorite already.
- **Settled at the `/craft-docs` (user, 2026-12-27: "ok" to five points, with additions):**
  - A Favorite stays where it is dropped before the five are full too (above).
  - **A project sent to Trash or to the Archive from its Favorite's menu while it is on
    screen,** or while a project inside it is: the screen goes to the level above the project
    that was sent. Example: in 캠핑 › 장비, sending 캠핑 from the sidebar leads to where 캠핑
    stood. The same rule as the path's menu (2026-12-26).
  - `Delete` on a focused Favorite does nothing, and its menu shows no `⌫`: who wants to take
    away a shortcut must not trash a project.
  - The Home button shows no name inside a project, where the path unfolds in that place.
  - The three failure toasts, each with a full stop as the app's other failure toasts: "'{이름}'을(를)
    즐겨찾기에 추가하지 못했어요.", "'{이름}'을(를) 즐겨찾기에서 제거하지 못했어요.", "즐겨찾기
    순서를 바꾸지 못했어요."
- **Answers on the plan (user, 2026-12-27, both as recommended):**
  - A Favorite that is dragged and let go on another part of the sidebar, on 휴지통 too, goes back
    to its place: it is neither removed nor trashed. Only outside the sidebar it leaves the Favorites.
  - In a window too low for the whole sidebar it scrolls, without a scrollbar, so that 계정 is
    never out of reach (the longest one needs about 580px, about 620px with 도움말).
- **A step's date and its place in one save** (user, 2026-12-27; Phase 71). Until now they are
  two saves, and when the second fails the step has its new date in its old place. The
  database function and the store learn it now; the Calendar phase is its first caller and
  moves the task window to it too, and then "The date and the order are two calls" (above,
  "After the look at the task window") ends with its exception in PLANNING_STANDARD §6.
- **What is left of the lock order goes into Phase 71 too** (user, 2026-12-27), as a task and a
  migration of its own, so that it can be left out without touching the other. Three changes that
  overlap, such as a move, a trash and a Favorite from several tabs, can today end one of them with
  a failure; no data breaks. Phase 56 mi-1 waited for the first caller of the Favorites, which is Phase
  70; Phase 63 mi-1 closes with it.
- **Settled by the session and told to the user** (the preparation's list, 2026-12-25 and
  2026-12-26, and this round):
  - A Favorite shows its change at once; a failure takes it back with a toast; a success says
    nothing and there is no Undo.
  - Reordering and taking out work on every page; dropping a card in needs a Grid. A card that
    is a Favorite already lights nothing. A card let go on the sidebar where nothing takes it
    goes back to its cell; today it moves to the nearest cell of the first column.
  - **Nothing is trashed by a drop on the sidebar any more.** R3 says that icons are never
    swapped during a drag, and the board draws no such target. The menu, `Delete` and the task
    window's menu stay.
  - In a window under 700px of height four Favorites show, and the fourth place is the one
    that the menu fills.
  - The whole sidebar is one `Tab` stop, `↑` and `↓` move in it.
  - The name shows on the pointer and on keyboard focus, on the account button too. This
    replaces its missing tooltip of 2026-10-30.
  - The Calendar's mark has the two colours of the cards, and the red "!" once something is
    past; the board's middle orange (`cal-2`) is not used.
  - The `+` menu has no launcher line at its foot: the launcher's button shows its key.
  - The theme window stays open after a choice. Its previews are pictures of the running app,
    one for each theme and language, made with the comparison tool; they are taken again
    before the link.
  - 도움말 stays hidden until its phase.
  - Adding a project that was just placed from the Ideas page ends the Undo of that placement,
    without a word.
- **Where the chips and their tooltips are built** (user, 2026-12-27, at the Calendar's
  preparation; drawn in `grid-final-board@27d8668`, branch `proposals/bundle-7`): the Calendar,
  the launcher's search and the task window in the Calendar phase, as one part; 위치 of the
  Trash screen in its phase; the search of the Ideas page's map in its phase. Until then the
  launcher keeps its path as text.
- **The count of 아이디어 is no alarm** (user, 2026-12-31, at the look of Task 325). One quiet grey badge at every number, "99+"
  from 100; the amber from 8 and the red from 15 go, which came from the time when the page was an inbox to empty (mockup
  DECISION, "keeps main's tones"). So the only red on the rail is a real warning. Not chosen: ink with lime at every number, no number.
- **아이디어 has a light bulb** (user, 2026-12-31): the tray looked too like the box of 아카이브. A project can have a light bulb
  too, in its colour; accepted. The trays inside the Ideas page change in the 아이디어 phase. Not chosen: a sticky note, a notebook with a pen.
- **The `+` menu, at the look of Task 326** (user, 2026-12-31). Its left edge stands on the first line of the Grid, 14px from the rail, on every page; not
  chosen: on the rail's line (cramped), 8px from it. Its icons are the light bulb, the 2×2 of a project and the circle of a task, in
  the launcher, the empty cell's menu, the create window and the idea window too; not chosen: the light bulb alone. At an unavailable
  address 프로젝트 and 할 일 are only dimmed: the page says "Couldn't open this Grid." beside them. The launcher and the create window keep 상태-40.
- **The account says one thing at a time** (user, 2026-12-31, at the look of Task 325, after Apple's combined status icon of the iPhone Duo). The
  person stands in a ring, dashed for a guest; one badge names the matter by its drawing, a crossed Wi-Fi or a cloud, in place of the
  check, the "!" and the dot. Three matters only: offline, a failed backup, no backup check in 7 days. An unstable connection shows nothing: it would be
  seen too often. When two meet, offline shows, since nothing can be saved now; the balloon lists both. Not chosen: one ring
  for all three (its red does not say "backup"), two badges.
- **Today's account window is put in order** (user, 2026-12-31): name and `×` on top, Backup as a row with its state, the two account actions
  below. The board's new window stays with the account phase (11).
- **After the look on production** (user, 2027-01-01):
  - **The account's windows go back one step at a time.** `Esc`, `Close` and `Cancel` go from a restore's confirmation to the list, to the backup, to the account; from
    the deletion's confirmation to the account; only then does the window close. The `×` of the account and a change of the page close at once. It holds for the
    account phase's window too, whose steps are the same. It replaces "Esc as in main" (mockup DECISION, bundle 10) for the steps.
    A restore's confirmation starts on `Cancel`, as the deletion's does (user, 2027-01-01): going back gives the focus to the row, and quick presses of `Enter` would restore otherwise.
  - **The drawer's balloon** says 즐겨찾기 더 보기, without the number, in its name too.
  - **The dotted slots stay as they are:** two at most while there is room (four Favorites: one). Not chosen: one fewer with each Favorite from the first on.
- **Left out:** 도움말 (map 12), the new account window and the language switch (11), finished
  ideas left out of the badge (10), the light and dark choice (after the link).

**Next.js is not checked any more (user, 2026-12-28):** its version and its security advisories
are no longer looked at on a schedule. What was planned goes: Phase 59 with Task 276, the reading of
advisories when a phase starts and closes, the move to the latest patch before the link, and the
move to 16.5.3 that the Phase 68 close had left for the time before Phase 70. When it is needed the
user brings it up. The records of the readings that were made stay as they are.

**Visual stage bundle 8: the Archive screen, the Trash screen and the DB phase before them (user,
2026-12-28 to 2026-12-31: the seven questions of the preparation, and its `/craft-docs`):**

- **An exception to "one bundle at a time"** (user, 2026-12-28). These three phases are planned while Phase 70
  is open, on five conditions:
  - Only the plan is made now. "Two screen phases are never open together" (user, 2026-12-27) stays. Whether the
    Archive is built beside the Calendar the user decides once both plans have their lists of files.
  - The Archive's phase starts after Phase 70 and the new DB phase have closed and are merged, and it is matched
    with the result of 70 first; the plan keeps that as a step of its own.
  - The DB phase starts after Phase 71 and runs beside 70, so the plan may be merged while 70 is open; the close of 70
    then brings the documents together.
  - The Archive (map 8) is planned before the Calendar (map 7). Which of the two is built first is open. The
    Trash (9) comes after the Archive.
  - Three phases in one bundle, as in bundles 4 and 5.
- **Undoing a restore gives the original dates back** (user, 2026-12-29), in Trash and in the Archive: an item with 2 days
  left has 2 days left again, and a project archived on 2024-03-10 keeps that day. That is why the DB phase exists.
- **Undoing an archive while the project above was archived too** (user, 2026-12-31). 이사 inside 집안일 is archived, then
  집안일, while the toast of the first still shows. 되돌리기 on 이사 brings 집안일 back whole, with 이사 in its own place there.
  The first answer of the same day, that 집안일 comes back alone and the rest by its own 되돌리기, is replaced: the tasks of
  집안일 would have stayed in the Archive, where a task has no cover, and nothing would have shown them. It differs from the
  Trash (2026-12-27), where what is left is listed and can be restored one by one.
- **Tasks and ideas that were once archived on their own are thrown away** (user, 2026-12-29: not needed, it was mock data).
  The new screen has no place for them. It replaces "existing archived Bits need a home" (mockup DECISION, 2026-11-14)
  and closes N13. On production they go by a migration at the close of the DB phase, with no count shown and no question, but for some
  cases that stop the close and ask (user, 2027-01-01): a task archived since Phase 60 went live (2026-12-23 13:52 UTC), which was
  moved out of an archived project or came from an old tab; a task with the very `archivedAt` of a project, which was archived with it
  and moved out since; and an idea archived since 2026-12-30 00:00 in Korea, since the
  [Archive] of the Ideas page still works and the mock data that was approved is that of up to 2026-12-29. It also stops when a task stands within 5 seconds of its project's time but not at it, and when there is
  anything to delete while there are two or more backup targets. A restore of an old backup does not ask: that it drops such an idea, or a
  task that was moved out of its archived project, is accepted (user, 2027-01-01). The
  ordinary order of that close (backup, approval of the deploy) stays. What was archived together with its project is not
  meant and is never deleted. A backup that still holds such items is restored without them.
- **The Ideas page loses its [Archive] in the Archive's phase,** since ideas do not go to the Archive (user, 2026-11-14).
  The whole card that covers the rows once all of them are placed goes with it: the rows' ordinary look stays, a new
  row can be written, and an idea that is done with goes to Trash by the button that is there (user, 2026-12-31).
  완료로 남기기 stays with the 아이디어 phase.
- **The address of an archived project opens its reading view** (direction: user, 2026-11-14; told 2026-12-28).
- **The suggestion to archive** (user, 2026-12-29) also comes for a project on Home, once for each project; when several
  levels are finished at once, only for the outermost. One line, "'디자인'을(를) 모두 끝냈어요 · 아카이브로 이동"
  (`#/options/b8-suggest/a`).
- **A cover from Home carries the ✓** as the board draws it (user, 2026-11-19 and 2026-12-25; told 2026-12-28). The rule
  for the cards of the Grid does not change.
- **A cover's band shows the project above as a chip** (user, 2026-12-29; `#/options/b8-place/d`): the chip and the balloon
  of the Calendar in place of the path as text. From Home it stays "⌂ 홈".
  - The balloon says the whole path. When the project above is in Trash or in the Archive the chip loses its colour, its icon
    becomes that of Trash or of the Archive, and the balloon has a second line, in the user's words: "상위 프로젝트가 휴지통에
    있어 홈으로 복원돼요", "상위 프로젝트도 아카이브에 있어 홈으로 복원돼요". Once the project above is deleted for good it
    is "⌂ 홈".
  - The list and the reading view's cover get the same chip; nothing draws those two, so they are shown at their stage.
  - It is an exception to "a chip is for a task only", and it ends the rule that shortens a long path with "…" in the middle
    (Korean-first DECISION, 2026-12-06). The white band and its thin line stay.
  - The part and its balloon are built by whichever of the Calendar's and the Archive's phases comes first.
- **Toasts say one sentence, on both screens** (user, 2026-12-29), and **a different cell is not told any more** ("그렇게
  중요한 문제도 아니야"): it replaces that part of T-1 and P2-5, for the Undo of Move to Trash too. The words are in the copy
  table (아카이브-1, 17, 20, 21, 104 to 108; 휴지통-4, 7, 8, 11, 58, 123, 125 to 127; 알림-11, 30 to 35).
- **An empty Archive** (user, 2026-12-29; `#/options/b8-copy/e`, `b`): "보관된 프로젝트가 없어요" in the middle, without a text
  under it. The line under the title, with covers or without: "성공과 실패의 경험을 모두 담아 미래의 자산으로 남겨 두세요". The
  Archive guide's start window has the same line (안내-133); the guide's phase settles that the two do not stand one over the other.
- **Work without a look comes first in each phase** (user, 2026-12-31), as tasks of its own; each task says what it needs of the
  user (a look, words, nothing), and those that can be left to a night are named. In the DB phase what the Archive waits for comes
  first and the lock of the three placement functions (Phase 71 mi-2) last, so that it can be left out.
- **Answers on the plan** (user, 2026-12-31, both as recommended):
  - Two things restored out of one trashed project and both undone, the first one first: the project that had come back with them stays
    in its place, empty. Nothing is lost, and it can be moved to Trash.
  - An item restored with a project that goes back to the Archive: "'영수증'을 상위 프로젝트와 함께 **아카이브 › 고정비**에 복원했어요",
    the sentence of 휴지통-8 with the Archive's path.
- **Proposals:** `grid-final-board@83958e0`, branch `proposals/bundle-8`; the choices are at the top of its `PROPOSALS-8.md`.
- **Settled by the session and told to the user** (2026-12-27 to 2026-12-31):
  - An archived project's own cover alone shows it; a project above it that is archived too counts and shows nothing of it.
  - Layout, sort and the reading view's two views are remembered by the device; a search is not, but it is still there on the way
    back from the reading view.
  - A search in the Archive also finds steps, in Trash only titles of projects, tasks and ideas.
  - What was made in a project within the seconds after its restore goes back with it when the restore is undone, and comes back with it
    later. A project above that came back too stays when something else is in it by then.
  - When the answer of a restore is lost but it went through, its toast has 열기 alone, since the original dates are not known.
  - The suggestion comes only on the device where the last task or step was finished, and that device remembers it.
  - On the reading view `+` and the launcher do what they do on the Archive: a project goes to Home, a task asks for its parent.
  - What was archived on its own and is in Trash already is not deleted: it becomes an ordinary item of Trash.
  - Ideas archived between the close of the DB phase and the deploy of the Archive's phase are cleaned up by the first DB phase after that.
- **Left out:** 완료로 남기기 and the removal of the Scratch Archive functions (map 10), the Archive guide (13), the screens for reading errors (11),
  putting back a cleared deadline that is later than its project's (settled with the Calendar), the four themes and dark mode.

**Visual stage bundle 7: the Calendar screen (user, 2026-12-27 to 2027-01-01: the seven questions of its
preparation, and its `/craft-docs`):**

Example: 사이트 개편 on Home holds the task 홈페이지 문구 쓰기 with the steps 후기 3개 고르기 and 문구 교정하기.

- **An exception to "one bundle at a time"** (user, 2026-12-31). The Calendar is planned before bundle 8 (Phases 72 to
  74) is built, on three conditions:
  - Only the plan is made now. "Two screen phases are never open together" (user, 2026-12-27) stays. Whether the
    Archive (Phase 73) or the Calendar is built first, or both together, the user decides once this plan is there; the
    plan says nothing of it beforehand.
  - The Calendar's code starts after Phase 70 has closed and is merged, and the plan is matched with it first.
  - The plan is right whether Phase 73 comes before or after; what differs is written for both cases.
- **Phase 75 is the next app phase after 70** (user, 2027-01-01), then 73, then 76 (user, later that day).
- **Two phases** (user, 2027-01-01): first the rules, which have no new look (the month in which a date can change comes
  first; user, 2026-12-26), then the screens. In between, today's screens ask the new questions.
- **What is past its deadline** stands in a group of its own at the top of the left list, called 마감지남, in the week and the month
  (user, 2026-12-27; `#/options/b7-late/b`). The tasks of the left list go by date, no longer by priority.
- **A task's card names its project with the chip** over its title, in the week, the left list and the group 마감지남 (user,
  2026-12-27; `#/options/b7-soft/c`). A project's card has none. In the month a task shows the chip's icon alone.
  - The whole path shows in a balloon, by pointer and by key: on the chip, on a project in a day, in the month, its "+n" list and
    the Calendar's search, on a task in the month. The launcher's search and the task window's chip take the same balloon in this
    bundle; the Trash and the Ideas page in theirs (`#/options/b7-chip/…/tip`).
- **A week without today** has seven days of one width; a press on a day's head widens that day (user, 2026-12-27; `#/options/b7-week/a`, `c`).
- **A week over two months** is headed "2026년 11월 – 12월", over two years "2026년 12월 – 2027년 1월" (user, 2026-12-27).
- **Steps can be dragged from the left list and are folded away** (user, 2026-12-31). The mark that unfolds them is the arrow alone at the right
  end of the title's line, after the badge (user, 2027-01-01; `#/options/b7-step/b`). Not chosen: the number of steps beside
  the chip (the session's pick), a line of its own at the foot of the card.
- **A step has to look unlike a task everywhere on the Calendar** (user, 2027-01-01: "할 일과 단계가 너무 구분되지 않아"): in a day, in the month, where the
  two are drawn the same today, in the "+n" list, the left list and the search. On today's card the task's name has no
  mark and the step has a task's circle, so the task reads as a sub-project and the step as a task. The step keeps a circle, since it belongs to a
  task, but a small one at the end of a line that comes down from its task's circle (user, 2027-01-01; `#/options/b7-mark/b`).
  - On a day and in the "+n" list the card is the task's own: its project's chip, the task's circle and name, both pale, since the circle there is a sign
    and cannot be pressed, and under them the step with the small circle, which finishes the step alone. In the left list and the search the
    step's row hangs on the same line under its task's card. In the month's one line the small circle has a short line before it.
  - Not chosen: the small circle alone, the small circle filled with the project's colour, and the three forms drawn before them (`#/options/b7-unit`: a line
    without a card, a coloured piece, a band at the left).
- **A cleared deadline that cannot be put back** because it is later than its parent's is told with its reason; the database does not change
  (user, 2026-12-31).
- **A step's date waits with its place** while the small window of its time is open, and both are saved as it closes (user,
  2026-12-31). Known and accepted: with the browser's tab closed meanwhile the date is not saved.
- **A step's menu says 날짜 지우기,** since a step has a date and no deadline; a task's and a project's stay 마감 지우기 (user, 2027-01-01).
  It replaces 캘린더-15 for a step.
- **The new toasts** (user, 2027-01-01), each one sentence: "'{이름}'의 마감을 지웠어요", for a step "'{이름}'의 날짜를 지웠어요", both with 되돌리기;
  "프로젝트 마감보다 늦어 '{이름}'의 마감을 되돌리지 못했어요", for a step "할 일 마감보다 늦어 '{이름}'의 날짜를 되돌리지 못했어요"; for any
  other reason "'{이름}'의 마감을 되돌리지 못했어요" (a step: 날짜를); a step dropped later than its project's deadline
  "프로젝트 마감보다 늦어 '{이름}'의 날짜를 옮기지 못했어요".
- **Accepted as proposed** (user, 2026-12-27: "나머지는 제안대로"): a press on the empty part of a day opens the create window with that day, in the month
  too, where the "+n" opens the day's list; no `×` on a card; ideas are not in the left list, and one that has a deadline shows neither on its
  day nor in the sidebar's mark; the rest of the preparation's list "말씀이 없으면 이대로 두는 것", promoted into SPEC and SCHEMA.
- **Settled by the session and told to the user** (2027-01-01):
  - A date waits with its place whenever a row must not move (also during a drag, a question, a title being typed), so that one rule holds. One
    that moves no row is saved at once, and closing the task window saves what waits.
  - The group 마감지남 holds projects and tasks, no steps; what is in it is not listed again under 할 일, and it stays when the list
    goes into a project.
- **Answers on the plan** (user, 2027-01-01, all three as recommended):
  - What has no time and is dropped on a day stands in the day's fixed order (projects, tasks, steps, then as in the left list), not at the end of its
    group (mockup DECISION, 2026-11-15): an end would not last over a reload.
  - The launcher's 최근 rows of tasks get the chip too, as its results do.
  - A task without a time, dropped on the very day its project is due at a time, asks about the project's deadline, since all day ends later; so does a step
    on the day its task is due at a time. The create window does the same.
- **Proposals:** `grid-final-board`, branch `proposals/bundle-7`: `27d8668` for the choices of 2026-12-27, `65e8013` for the arrow and the step's circle.
- **Left out:** the quarterly view (after the link), the Calendar guide and its invitation (map 13), its lines in the shortcuts sheet (map 12), any
  database work (Phase 71 did it).

**Visual stage bundle 9: the Ideas page, its DB phase and the questions of the whole app (user, 2027-01-01: the seven questions of its
preparation, the question windows, and its `/craft-docs`):**

Example: the idea 주말 여행 아이디어 has six rows, four of them staged.

- **An exception to "one bundle at a time"** (user, 2027-01-01). The Ideas page is planned before bundles 7 and 8 (Phases 72 to 76) are built, on three
  conditions:
  - Only the plan is made now. "Two screen phases are never open together" (user, 2026-12-27) stays.
  - The code of its screens starts after Phase 73 has closed, since the page's Archive has to leave the same files first, and the plan is matched with the
    code then, as a step of its own.
  - The order of 75, 73 and 76 is open and the plan presumes none. (Settled later that day: 75, 73, 76; "Visual stage bundle 8".)
- **Three phases** (user, 2027-01-01): a DB phase (77), then the upper half of the page, writing and splitting (78, 37 scenes), then the lower half, placing
  and finishing (79, 28 scenes).
  - **77 holds only keeping an idea as done, reopening it, and the candidates that stay, and waits for Phase 72 alone** (user). Nothing was found that
    forbids to deploy it before Phase 73.
  - **What was put off until after Phase 73** (the second cleaning of what was archived on its own, the old archive functions) is the work of the first DB phase that is
    opened after Phase 73 is deployed, and not of 77 (user).
  - The screens wait for Phase 74 too, which builds the frame of the questions (below).
- **The map's column head says the level and the project,** "1층 집안일" (user). It settles the two older records: the guide's sketch (2026-11-26) wins over the
  heads without a name (2026-12-04) and over the scenes of `ideas/*`.
- **The panel of an idea whose rows are all placed** comes each time the idea is opened, as long as nothing was chosen; only right after 다시 열기 it stays away (user).
  Its 휴지통으로 이동 asks nothing, since it is one of two answers already and can be undone; the trash buttons of the list and of the head ask (user).
- **A finished idea can be moved to Trash** from its row and beside 다시 열기, as an open one (user; `#/options/b9-done/a`, `b`).
- **A trashed idea comes back with its candidates,** by 되돌리기 and by a restore from Trash alike (user). It replaces the rule of 2026-11-14 (mockup DECISION, "Archive, R18"), by
  which they came back as ordinary rows. The three lines "… 사라져요" leave the question before it. An idea trashed before the DB phase is deployed has lost its
  candidates already.
- **A row that another tab changed while it is edited here:** the text typed here stays, and one line under the field says "다른 탭에서 '…'(으)로 수정됐어요" with 수정본으로 바꾸기, in the
  user's words; 저장 once more keeps the own text (user; `#/options/b9-edit/a`). Not chosen: both texts side by side.
- **Moving by key** comes as the last task of the bundle, so that it can be left out (user; `#/options/b9-keys/a`, `b`). It ends the exclusion of 2026-07-14.
- **되돌리기 of an idea moved to Trash selects that idea again** (user). Only while a text is being written or edited in another idea by then, the screen stays as it is.
- **The sentences of the toasts** as the preparation proposed them (user). **보기 never throws away what is being written** (user): the same idea keeps the text of
  the field; another idea asks 계속 쓸까요? first; a row or a title that is being edited is saved first.
- **재시도 sends the same request again, by a press only.** Settled on 2026-11-12 (mockup DECISION, "Inbox/Triage status display"); `CLAUDE.md` Rule 6 said that an unknown
  outcome is never sent again and is worded anew (user, 2027-01-01).
- **The questions of the whole app have one frame with three uses** (user; `#/options/b9-set`): 440 wide, title 18, text 14.5, buttons 42 high that share the width.
  - **Text alone** when the answer is only yes or no; **a list** when several things go or change at once; **two ways** when the answers are two roads and no 취소.
  - **A red button only for what cannot be brought back.** 휴지통으로 이동 of an idea is black, which it was not.
  - An item's own drawing stands in a list, the default project drawing where projects are counted together; tasks and ideas are counted apart.
  - **Where:** two tasks of Phase 74 build the frame and move the questions that the app has; the Ideas page and the account screens then use it (user). The
    account's deletion, the restore of a backup and the two ways (a guest who has an account) stay with the account phase (map 11).
  - The list of a project that is deleted for good names only what really goes: a project archived on its own stays (SCHEMA Hook 6) and is not in it.
- **Settled by the session and told to the user** (2027-01-01):
  - The deadline question and the pulling window take the look of the drawing and keep the app's words of 2026-12-28 (함께 조정), which the drawing does not have.
  - The two questions about a move and the notice of the deepest level take the frame too.
  - A finished idea keeps its place among the finished ones and its "2분 전 완료" when it was in Trash meanwhile. (The preparation had it come back at the top after a restore
    from Trash.)
  - A task without steps is deleted with "이 할 일을 영구 삭제해요", one with steps with today's sentence.
  - The launcher finds finished ideas and opens their group; the folded list shows open ideas alone; an idea whose rows were all deleted gets no panel; a placement from a
    finished idea cannot be undone until it is reopened; a text that was being written when another tab trashed its idea waits without a countdown.
  - Accepted with the canonical documents: the question about an idea closes with the press and its row stays until the server has answered; a toast of its own, "'{아이디어}'을(를) 휴지통으로 옮기지 못했어요"; after
    다시 열기 no panel until a row is added, one is placed anew or the page is left; a reload selects an open idea, never a finished one; the map's "1 NEW" also holds back what was moved or restored into a column; the task window shows no circle for an
    idea.
  - While something is being placed or is on its way 되돌리기 leaves the screen as it is too, since another idea cannot be selected then.
  - Found by the flow review: today's Calendar lists ideas, and the circle of the task window could finish one there, which Phase 77 would then lock without a word. The database leaves the status of an idea alone on that way; the circle springs back.
  - From the deploy of Phase 77 until that of Phase 78 today's question still says that staged items are removed, although they come back.
- **Proposals:** `grid-final-board@a63d4b3`, branch `proposals/bundle-9`; the choices are at the top of its `PROPOSALS-9.md`.
- **Left out:** the account screens (map 11), the Ideas guide and its invitation (13), dark mode and the other themes, the removal of the `reconcile_*` functions, which a DB phase
  after Phase 79 does.

**Visual stage bundle 10: the account, the state screens, the narrow and the wide window, the path (map 11), and their DB phase (user, 2027-01-01: the six
questions of its preparation, the question windows, and its `/craft-docs`):**

Example: a guest wrote five tasks, and signs in with GitHub.

- **An exception to "one bundle at a time",** the sixth (user, 2027-01-01). The bundle is planned before bundles 7, 8 and 9 (Phases 72 to 79) are built, on two
  conditions:
  - Only the plan is made now. "Two screen phases are never open together" (user, 2026-12-27) stays.
  - The phases it waits for are named: the path's menu comes from Phase 73, the frame of the questions from Phase 74. Matching the plan with the code when it
    starts is a step of its own.
- **Two screen phases** (user, 2027-01-01): first the frame and the notices (35 scenes: 19 of `states/*`, `narrow/*`, the four of `grid/*`), then the account (44: `account/*`,
  `states/grace*`, `states/restoring*`). Bringing the guest's items into the account comes last, so that it can be taken out if the identity link, which Supabase
  still calls beta, does not hold.
- **A guest who made or changed something and has an account already** is asked before entering it, in the window with two ways: "어느 쪽으로 계속할까요?", 게스트로 계속, and
  원래 계정으로 로그인 with "게스트로 만든 항목 5개는 다시 볼 수 없어요" (user; `#/options/b9-existing/b`). No red. It replaces the notice after the sign-in (2026-12-04).
- **Another account chosen the second time** (user, 2027-01-01): an account that was never used is not entered until the visitor was told. The guest stays meanwhile, and a window says 처음 쓰는 계정이에요 with
  게스트로 계속 and 새 계정으로 시작. This check is a task of its own, which can be
  left out without the rest of signing in from a guest (user). Then that account opens at once and empty, the guest's items are gone, and the visitor had only been told that they cannot be seen again, not that the account is a new one. Not chosen: taking the items along, which needs a function that deletes the new, empty account and a third trip to Google.
- **A sign-in that never became an account here is deleted after 7 days** by the daily cleanup (user, 2027-01-01; Task 427), since its name and email would otherwise stay with no way to delete them. It is an exception to S23 (real accounts are never deleted automatically), for users without any data here. The same provider's account can then sign up
  from a guest and take the items along.
- **What counts as touched** when the demo items are cleared at the first sign-up:
  - Only what was edited stays. What was moved or made a Favorite was not touched (user).
  - **An idea of the demo** stays only if a row was added, edited or deleted; a row staged or placed does not count. A task that a placement made is the visitor's and stays (user).
- **After a sign-up one toast,** only if something was cleared (user).
- **The language** is changed in the last line of the account window, which has a globe and no word (its name for assistive technology: 언어), and by a small text in the
  narrow window's notice (user; `#/options/b9-lang/signed`, `guest`, `narrow`).
- **개인정보 처리방침** is a balloon now; its page comes with R22 (user).
- **The deletion of the account and the restore of a backup** stay steps of the account window, 560 wide, in the frame of the questions (user; `#/options/b9-account/delete`, `restore`).
- **The restore's question shows what the backup holds:** the five items edited last and the three counts. This part of the preview comes before the link; looking
  through a whole backup stays after it. If its server part is late, the window goes out without the list (user).
- **The identity link is measured first and apart from the DB phase** (user, 2027-01-01), on the first local database as soon as it is free, with the user signing in. The plan is written from its result.
  **Measured 2027-01-01** (local auth server v2.197.0 with manual linking on, supabase-js 2.118.0, the demo seed, the user signing in with GitHub and Google):
  - **A new identity:** the guest's user id and all its rows stay; the token says `is_anonymous: false` from the code exchange on, without a refresh; `ensure_account()` applies.
  - **An identity of an existing account:** back at the app with `error_code=identity_already_exists` in the query and in the hash; the guest's session and rows stay. A plain sign-in without
    `prompt=select_account` then opens that account; the way to GitHub and back took under two seconds.
  - **The same email by the other provider** (the test account's email set to match in the local database): back with `error_code=email_exists`, the guest stays; a plain sign-in then opens the existing account and
    adds the second provider to it. So no account splits, and both codes mean "has an account already".
  - **Google shows its chooser again the second time,** when the visitor enters the existing account (seen by the user, 2027-01-01); GitHub does not. The plan says so.
  - Not measured: the hosted auth server, a cancel at the provider while linking, several tabs.
- **Settled by the session and told to the user** (2027-01-01): the DB phase opens after Phase 73 is deployed, and so takes what the first DB phase after it has to do (map §3.10b).
  - **Edited or only moved** is told by the content, kept as a mark when the demo items are copied: today's columns cannot tell an idea's row that was edited from one that was staged. A change taken back counts as none; a guest from before the DB
    phase has no marks and keeps every item.
  - The number in "항목 {n}개" comes from the server by the same rule, with edited demo items in it; projects, tasks and ideas are counted, steps not. If it cannot be read the question stands without a number (new words).
  - A demo idea that was only staged, placed or kept as done goes at the sign-up; one that got a row, lost one or had its text changed stays.
  - Found by the flow review: the owner's alert about a missing first backup is counted from the day a guest became an account, not from the guest's first visit.
  - If the recent items of a backup cannot be read, the restore is asked without them.
- **Put off: the way of someone who signs up for the first time** (user, 2027-01-01; map §3.15). It is the first screen that a visitor sees after trying Grid as a guest and deciding to
  sign up, so the user first looks at how real SaaS products do it, gathers references and settles a rough direction; then it is discussed again. Nothing about it is chosen: not one window or two
  ways, not the words of the buttons, not a page of its own. Until then the guest's window is planned as the board draws it (`account/guest`), in a task of its own.
- **Proposals:** `grid-final-board@a63d4b3`, branch `proposals/bundle-9`.

## Gaps closed after the audit (user, 2026-11-11)

An audit of this discussion against this entry found three points that were
lost or dropped unanswered; the user settled them:

- **Keyboard-first flow in the first-run guide:** the flow the user has in mind
  is to add Nodes, Bits and Scratch quickly with Cmd+K rather than by clicking
  the sidebar, and to keep the screen for the work itself; the Welcome/first-run
  guide introduces that flow and leads users into it (from the raw R2 text).
  Only the sidebar hide of R2 is dropped; this direction stands, and P3
  (command input, Tab chips) serves it.
- **Existing accounts and the R4 rule:** no one-time move. The rule "a system
  Node in the sidebar is hidden from the Grid" applies as it is; if an existing
  account's Inbox or Archive ends up somewhere odd, the user rearranges it.
- **R5 Calendar Node details** (void since 2026-12-26: the Calendar is no stored project,
  "Visual stage bundle 6"; the dot stays on its sidebar entry): it follows the Archive View pattern (a system
  Node without children whose surface is the view). The urgency dot is not
  moved to the card: system Node cards on the Grid show no badge or dot (R4),
  and the dot stays on the sidebar Calendar entry, so while Calendar sits on
  the Grid no dot shows. Whether its view lives at `/grid/<id>` like the
  Archive or keeps the `/calendar/*` routes is settled at that phase's
  `/craft-docs`.

## Discussion order (user agreed, 2026-11-10)

1. Shared rules (the same item has the same menu everywhere; keyboard parity;
   fix the part rather than add a device; what is visible is finished).
2. The publish line (decision 1 and the After/Dropped rows above).
3. Parts: P2 menu → P3 input with P4 dialog → P1 card family → P5 sidebar.
4. Remaining surfaces: Trash, Archive (after the user's exploration).
5. Phases.
