# griddo — Technical Specification

> **Scope:** Architecture, routing, file organization, and page layouts. Data model lives in SCHEMA.md. Design values live in DESIGN_TOKENS.md.
> **Inbox/Triage amendment status:** **User-approved 2026-07-28.**
> **Production derivation evidence:** Fresh reviewed SPEC SHA-256
> `ec1ee6ac1d4781f332eeab66bcf2a24355c32936f4608c866ed43f651df5ed89`
> is read-only evidence, not canonical authority. Production authority is the
> approved map content at `114b032` with receipt `90022e7`, the approved recipe
> package at `c511105` with receipt `7a15451`, and the production SCHEMA content
> at `6be49f8` / SHA-256
> `0fb1fb17f55a507b2a799d6f485fc764324d0287090b51a025df6248535c47ca`
> with receipt `250a1b5`.
> This draft derives only the approved `docs/SPEC.md` promotion row from the
> selected topic [decision](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/DECISION.md),
> approved [promotion map](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/PROMOTION_MAP.md),
> and approved [SCHEMA](SCHEMA.md). It is not authority for
> `DESIGN_TOKENS.md`, planning, or production until the SPEC gate passes. The
> approved recipe [navigation index](recipes/inbox-triage-visual-recipe-index.md)
> supplies navigation and the `VQ-01`–`VQ-12` non-invention boundary only; it
> creates no product behavior or visual authority.
> **Baseline locator note:** promotion-map citations into the prior SPEC refer
> to the file at production base `a3c679c` (SHA-256 `d6434098...`). Line
> numbers are historical locators and are not rewritten after this replacement.

---

## Scratch Trash Amendment — 2026-10-15

From [`DECISION.md`](brainstorming/2026-10-15-scratch-trash-hotfix/DECISION.md)
H04–H16 (Phase 41). Adds Scratch Trash from the Pool and the Retro Mac
Context `[X]`, the Undo active-Scratch condition, and selection of a Scratch
captured while the Inbox is mounted. The DP-VQ03 departure-sheet behavior is
unchanged; only its Retro Mac realization changes in the recipe.

## SaaS Conversion Amendment — 2026-10-22

From [`DECISION.md`](brainstorming/2026-10-21-saas-conversion/DECISION.md)
S01–S43 (promotion ①, [`PROMOTION_MAP.md`](brainstorming/2026-10-21-saas-conversion/PROMOTION_MAP.md))
and, within its S41 boundary, the feedback topic's
[`DECISION.md`](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
F02, F11, F13, F14, F16 (copy alignment) and F17–F20. griddo becomes a SaaS
with Supabase as the per-account source of truth. Amends Architecture
Decisions 1–3, 7, 9, 11 and 15 and adds 19–21; replaces the "No auth" routing
rule; adds [Account Entry And App States](#account-entry-and-app-states),
[Feedback And Network States](#feedback-and-network-states) and
[Environments And Hosting](#environments-and-hosting). The user-facing product
name is "Grid"; inside the project the name stays griddo (S06). Multi-device
use gets no extra work (S03). The rest of the feedback topic (Inbox item
status, toast position and colour, the breadcrumb reveal) is promotion ②
([Feedback Lane Amendment](#feedback-lane-amendment--2026-10-22)).

## Feedback Lane Amendment — 2026-10-22

From [`DECISION.md`](brainstorming/2026-10-18-staging-item-status-feedback/DECISION.md)
F01, F03–F10, F12, F15, the F16 create-dialog change and dropped breadcrumb
toast, and F21–F33 (promotion ②,
[`PROMOTION_MAP.md`](brainstorming/2026-10-18-staging-item-status-feedback/PROMOTION_MAP.md)).
Inbox item status becomes an icon, emphasis and a tooltip on the item, and
success shows nothing on screen ([Item status presentation](#item-status-presentation));
toasts move to the top-left of the work area and keep their hues blended into
each theme ([Toasts](#toasts)); the breadcrumb hides behind a sidebar Home
button and reserves no Grid cell
([Breadcrumb reveal and Home button](#breadcrumb-reveal-and-home-button)); the
last selected Scratch persists per device; the theme set shrinks to four
(`griddo`, `retro-mac`, `neumorphism`, `claymorphism`). The lane has two
phases (F33): Phase 49 (the theme set, the shared status primitives, the
toasts and the create dialogs) closes before Phase 45; Phase 50 (the Inbox
surfaces, the breadcrumb reveal with the zone removal, the last Scratch)
follows Phase 45. Until a task lands, the code keeps today's behavior.

## Stabilization Amendment — 2026-11-04

From [`DECISION.md`](brainstorming/2026-11-04-stabilization-pass/DECISION.md)
ST09–ST36 (Phase 51, Tasks 251–254). A Node's address that the account cannot
use shows one [unavailable Grid](#route-gridnodeid-level-1-3-grid) screen with
the sidebar `+` disabled; the Bit popup closes itself for a Bit the account
cannot use; the Scratch modal's auto-close waits for a pointer already over
it; on the Inbox every surface that handles `Esc` is an `Esc` layer; a
not-applied Undo whose block clears takes no focus; a held Inbox command
whose surface is gone is checked once when it goes and again, read-only, on a
return to normal after outage evidence. System Nodes have no aging (SCHEMA). Until a task lands,
the code keeps today's behavior.

## Account Backup Amendment — 2026-11-05

From the account-backup [`DECISION.md`](brainstorming/2026-11-01-account-backup/DECISION.md)
and the deletion-grace [`DECISION.md`](brainstorming/2026-10-31-account-deletion-grace-period/DECISION.md)
under the backup [`PROMOTION_MAP.md`](brainstorming/2026-11-01-account-backup/PROMOTION_MAP.md)
(B1–B18; Phases 52–54). The first server code outside the database, one
backup Edge Function ([Architecture Decision 1](#architecture-decisions));
the sidebar `Backup` button (until Phase 70) and the backup dialog, the restoring screen and the
deletion-grace dialog ([Account backup](#account-backup),
[App-level screens](#app-level-screens)); the Edge request timeout and the
restore's outcome rules; and the deploy order with functions and secrets
([Environments And Hosting](#environments-and-hosting)). Until a task lands,
the code keeps today's behavior.

## Real-Use Amendment — 2026-12-12

From the real-use feedback [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
("Phases": Phases 55 and 56 promoted; R11, R23, R24, P2 Promote, P4-5, P1-1)
and the mockup's completion rule and aging pause
([`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)).
Phase 55: creating from the Inbox, Archive and Calendar pages treats them as
outside a Grid, the parent selector lists only live ordinary Nodes, and a
refusal that a retry cannot fix no longer says `Try again`
([Quick Capture](#quick-capture--entry-surface-modal--not-a-route)); the
Node and Bit dialogs keep their title and buttons in view; new items start in
their own half of the Grid; a complete Bit has no urgency; Promote no longer
needs Chunks ([Bit Detail Popup](#bit-detail-popup-modal--not-a-route));
aging follows SCHEMA Key Queries. Phase 56: daily backups are listed by their
date ([Account backup](#account-backup)). No look changes beyond these. Until
a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 1, 2026-12-14

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
and the real-use [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
("Part inventory", "Before the first visual phase", "Visual task size",
"Visual stage bundle 1"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
and the Korean-first [`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md).
Phase 57: the new default theme replaces the old `griddo` look; only visible
themes apply and the app shows light only
([Architecture Decisions](#architecture-decisions) 10 and 17); Korean is the
default language with English as a device setting, and the copy resources,
particles, dates and the composition guard follow
[Copy and Localization](#copy-and-localization); a development-only parts
catalog route ([Routes](#routes)). Phase 58: the Change staged type command
exists in the database and `DataStore` with no caller (SCHEMA). Screens not
yet redrawn keep their structure on the new values. Until a task lands, the
code keeps today's behavior.

## Visual Stage Amendment — Bundle 2, 2026-12-21

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.2 and the real-use [`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md)
(P2, shared rules, "Visual stage bundle 2"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Card menu entry, R9", "Menus and toasts, bundle 4", "Archive, R18",
"Inbox changes to main" (line timer), "Trash, bundle 9", "Built-in Nodes in
the sidebar only"). Phase 60: one menu per item kind and state, opened by
right-click, the card's `…` or the keyboard; the Grid as one Tab stop with
arrow keys; edit mode retired
([Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60));
Move to Trash without a confirmation, with an Undo toast and the line timer
([Move to Trash and Undo](#move-to-trash-and-undo-from-phase-60),
[Toasts](#toasts)); the Bit menu without Archive
([Direct Archive](#direct-archive-context-menu)); the menus, toasts and
confirm windows it redraws in the device language
([Copy and Localization](#copy-and-localization)). No database change. Until a
task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 3, 2026-12-24

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.3 and §3.3a and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) (P3,
P4-5, "Visual stage bundle 3"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Command input, parent picker and create dialog, bundle 5", "Left-click
quick add", "Quick add details", "Deepest-level notice", "No draft state",
"Built-in Nodes in the sidebar only") and the Korean-first
[`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md) (round ③,
the launcher's hints; the pre-restore skip). Phase 61 (app): one launcher
replaced the Search overlay and the command palette
([Launcher](#launcher-modal--not-a-route-from-phase-61)); a click or `Enter`
on an empty cell opens a title field in it
([Quick add](#quick-add-on-an-empty-cell-from-phase-61)); a create says so in
a toast ([Toasts](#toasts)); the deepest level is explained once per device
([Deepest-level notice](#deepest-level-notice-from-phase-61)). Phase 62 (db):
the built-in Nodes leave the Grid (Architecture Decision 15), and a restore
skips a pre-restore save that a kept backup already holds
([Account backup](#account-backup)). Until a task lands, the code keeps
today's behavior.

## Visual Stage Amendment — Bundle 4, 2026-12-24

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.4 and §3.4a and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) (P4,
"Visual stage bundle 4"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md)
("Create and edit dialog layout", "Command input, parent picker and create
dialog, bundle 5", "Node icons", "Calendar card menu and creating from
Calendar"). Phase 63 (db): a create and a project's edit can extend the parent's
deadline in the same save (SCHEMA Hook 2). Phase 64 (app, beside it): the idea
window is redrawn ([Quick
Capture](#quick-capture--entry-surface-modal--not-a-route)), with the refusal line
and the question before text is lost that the next windows reuse; a new project
gets one of eight colours, and the project icons come in. Phase 65 (app, after
both): one window creates and edits projects and tasks
([Create and edit windows](#create-and-edit-windows-modal--not-a-route-from-phase-65)).
What the board does not draw, and its words, the user chose on proposals (2026-12-24;
DECISION "Visual stage bundle 4", "Chosen on the proposals").
Until a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 5, 2026-12-25

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.5 and §3.5a and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) (P1, "Visual
stage bundle 5"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Card
information", "Aging and urgency channels", "Motion", "Dragging back to the origin
cell", "Small windows", "Grid screens and Bit detail", the step's date of 2026-11-26).
Phase 66 (db): a deadline moved earlier can take what is later inside along in the same
save (SCHEMA Hook 2), and the demo seed has one archived project. Phase 67 (app, beside
it): the cards of the Grid ([Grid cards](#grid-cards-from-phase-67)) and what quick add
has left; a project on Home may have a deadline. Phase 68 (app, after both): the task
window ([Bit Detail Popup](#bit-detail-popup-modal--not-a-route)) with a date on each
step, and the window that asks what to pull along ([The pulling
window](#the-pulling-window-from-phase-68)). What the board does not draw the user chose
on proposals (2026-12-25; DECISION "Visual stage bundle 5", "Chosen on the proposals").
Until a task lands, the code keeps today's behavior.

## Trash and Archive Amendment — Phase 69, 2026-12-26

From the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Trash and
Archive, a DB phase of its own") and the map's §3.9a. Phase 69 (db) changes what the
Trash and Archive functions do, not a screen: a project archived on its own stays in the
Archive when the project above it goes to Trash, a restore from Trash leaves the siblings
there, a restore from the Archive has its own cell rule, a project archived on its own comes
back to Home when the project above is in Trash or in the Archive too, and Trash and Archive take a project out of the Favorites (SCHEMA Hooks
4 to 7, 10 and 11, Favorites). Today's screens call the same functions and need no change,
but for the Archive's list, which follows every change of the account's data, a refused restore included, and the Undo of a project, which has a function of its own (SCHEMA Hook 5); the new screens and their toasts come with their phases (PROMOTION_MAP §2, 8 and 9).
Until a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 6, 2026-12-27

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.6 and §3.6a and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) (R1, R3, R6, P5, "Sidebar
zone B", "Visual stage bundle 6"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Sidebar,
Appearance and built-in cards, bundle 3", "Small windows"). Phase 70 (app): the rail in its final
order and in the device's language ([Sidebar](#sidebar-from-phase-70)), the
[Favorites](#favorites-from-phase-70), the `+` menu ([Quick
Capture](#quick-capture--entry-surface-modal--not-a-route)) and the [theme
window](#theme-window-from-phase-70); backup opens from the account window. Phase 71 (db, beside it):
a step's date and its place can go in one save (SCHEMA Hook 3); no screen changes. The Calendar
stays a page of its own and gets no stored Node (R5 changed). What the board does not draw the
user chose on proposals (2026-12-25; DECISION "Visual stage bundle 6", "Chosen on the
proposals"). Until a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 8, 2026-12-31

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.8, §3.9 and §3.9b and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage bundle 8",
"Trash"), with the mockup
[`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Archive, R18", "Archive by
theme", "Trash, bundle 9") and the Korean-first
[`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md) (the reading view of 2026-12-08 and
2026-12-09). Phase 72 (db, beside Phase 70): a restore and an archive can be undone, nothing but a project stays archived on
its own, and the store judges a lost answer of every restore and delete (SCHEMA Hooks 5, 10 and 11). Phase 73 (app, after
both): the [Archive screen](#archive-screen-from-phase-73) with its reading view, [archiving with a toast and
Undo](#archiving-a-project-and-its-undo-from-phase-73), and the Ideas page without its Archive. Phase 74 (app, after 73): the
[Trash screen](#trash-screen-from-phase-74). Whether Phase 73 or the Calendar's phase is built first is open. Until a
task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 7, 2027-01-01

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.7 and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage bundle 7"), with the
mockup [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Calendar Pool", "Calendar
card menu and creating from Calendar", "Calendar weekly view") and the Korean-first
[`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md) ("Calendar design two"). It was planned after
bundle 8. Phase 75 (app): the rules of the [Calendar](#calendar-from-phases-75-and-76) on today's screens, and a
step's date with its place in one call, in the task window too. Phase 76 (app, after 75): the week, the month, the left list, dragging and
the keys, and the balloon of a chip in the launcher and the task window. No database work. Phase 75 is the next
app phase after 70 (user, 2027-01-01); whether the Archive's phase (73) or 76 comes first is open. Until a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 9, 2027-01-01

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.10 to §3.10b and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage bundle 9"), with the
mockup [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Inbox/Triage status display",
"Inbox, bundle 7", "Inbox changes to main"). Phase 74 gets the [question windows](#question-windows-from-phase-74) of the whole
app. Phase 77 (db, after 72): an idea can be kept as done and reopened, and one in Trash keeps its candidates (SCHEMA Hooks 4
and 15). Phase 78 (app, after 73 and 74) and Phase 79 (app, after 77 and 78): the [Ideas page](#ideas-page-from-phases-78-and-79).
Until a task lands, the code keeps today's behavior.

## Visual Stage Amendment — Bundle 10, 2027-01-01

From the visual stage
[`PROMOTION_MAP.md`](brainstorming/2026-11-10-real-use-feedback/PROMOTION_MAP.md)
§3.10b and §3.11 and the real-use
[`DECISION.md`](brainstorming/2026-11-10-real-use-feedback/DECISION.md) ("Visual stage bundle 10", "P7 and P8", "The path's deadline and menu"), with the
mockup [`DECISION.md`](brainstorming/2026-11-10-default-theme-concept/DECISION.md) ("Account, state screens and first visit, bundle 10") and the
Korean-first [`DECISION.md`](brainstorming/2026-11-17-korean-first/DECISION.md) ("Round ②-다"). Phase 80 (db, after the deploy of 73): the demo items at a first
sign-up, what a backup holds, and what waited for Phase 73. Phase 81 (app, after 73): the [state screens](#state-screens-from-phase-81), the narrow and the wide
window, [the path's current project](#the-paths-current-project-from-phase-81). Phase 82 (app, after 74, 80 and 81): the [account
window](#account-window-from-phase-82) and [signing in from a guest](#signing-in-from-a-guest-from-phase-82).
Until a task lands, the code keeps today's behavior.

## Inbox/Triage SPEC Approval Receipt

- **Gate:** the complete production-adapted Inbox/Triage amendment in this
  document, including its architecture, state ownership, copy boundary, file
  owners, and `VQ-01`–`VQ-12` non-invention boundary.
- **User disposition:** approved through the prior detailed Fresh SPEC review
  and the user's 2026-07-28 instruction to carry every canonical document
  through the final flow review rather than stopping after SCHEMA.
- **Approved artifact:** commit
  `285e84809ba5d06d75a6fd29299f7f816e95874a`, containing the exact
  pre-receipt `docs/SPEC.md` whose SHA-256 is
  `f1157dbba76ad53fc5c6a5d524b7ad74a02099c93ab53b218ae755ebe1024778`.
- **Parent receipts:** promotion map `90022e7`, recipe package `7a15451`, and
  SCHEMA `250a1b5`.
- **Resolved naming questions:** `Q-NAME-03` is owned by the exact proposed
  Explorer and placement paths in this SPEC; `Q-NAME-04` is owned by proposed
  `src/lib/copy/inbox-triage.ts`. These are target paths, not claims that the
  files already exist.
- **Preserved boundary:** the five absent replacement surfaces remain blocked
  behind user-owned Decision prerequisites, and the seven existing-surface
  state gaps authorize semantic behavior but no invented exact visual values.
  This receipt accepts no implementation, task, or phase.
- **Next legal action:** derive only `docs/DESIGN_TOKENS.md` from the approved
  SPEC and recipe package, then stop at its own durable gate before planning.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Decisions](#architecture-decisions)
- [Routes](#routes)
- [File Organization Conventions](#file-organization-conventions)
- [Page Layouts](#page-layouts)
- [Account Entry And App States](#account-entry-and-app-states)
- [Feedback And Network States](#feedback-and-network-states)
- [Environments And Hosting](#environments-and-hosting)
- [Inbox/Triage State Ownership](#inboxtriage-state-ownership)
- [Copy and Localization](#copy-and-localization)
- [Inbox/Triage Visual Decision Prerequisites](#inboxtriage-visual-decision-prerequisites)
- [Responsive Breakpoints](#responsive-breakpoints)
- [Key File Paths](#key-file-paths)

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Next.js (App Router) | 16 | Routing, layouts, static shell |
| Language | TypeScript | 5.x strict | Type safety across the codebase |
| UI Runtime | React | 19 | Component model, hooks, concurrent features |
| Styling | Tailwind CSS | 4.x | Utility-first styling |
| Component Library | shadcn/ui (Radix primitives) | latest | Accessible, composable UI primitives |
| Icons | Lucide React | latest | Icon library for Nodes, Bits, sidebar, and UI elements |
| Validation | Zod | 3.x | Runtime schema validation at data boundaries |
| Backend | Supabase (Postgres, Auth) via `@supabase/supabase-js` | latest | Per-account source of truth; RLS; every write is a Postgres function called over RPC (SCHEMA §Database Functions) |
| Local database tooling | Supabase CLI (pinned dev dependency) + Docker Desktop | pinned | `supabase start`, migrations, generated types, `pnpm test:db` |
| Bot protection | Cloudflare Turnstile | — | Guards anonymous sign-in in production |
| Server function | Supabase Edge Functions (Deno) | Supabase-hosted | Phase 52: the one backup function ([Architecture Decision 1](#architecture-decisions)); code in `supabase/functions/`, checked by `pnpm check:edge` |
| Object storage | Cloudflare R2 (S3 API) | — | Phase 52: account backups, outside Supabase ([Account backup](#account-backup)) |
| Scheduling | `pg_cron` + `pg_net` | Supabase extensions | Daily guest cleanup; from Phase 52 the daily backup and summary calls to the function |
| Monitoring | Healthchecks.io | — | Phase 52: emails the owner on a failed or missing daily backup summary and a missed monthly restore check |
| Hosting | Vercel Hobby | — | Client app from `main`; no Next.js server code of our own, but the dynamic `/grid/[nodeId]` route is rendered by Next.js's App Router on Vercel |
| Theming | next-themes | latest | Dark/Light mode; until the link is published the app shows light only (Decision 10) |
| Fonts | Hanken Grotesk, Pretendard Variable (default theme, from Phase 57) | — | Latin and Korean UI text; SIL Open Font License; per-theme faces in DESIGN_TOKENS |
| Dates | date-fns | 4.x | Date arithmetic — aging, urgency, calendar rendering; display goes through the locale date formatter ([Copy and Localization](#copy-and-localization)) |
| State Management | Zustand | 5.x | Lightweight client state — sidebar, drag state, calendar view |
| Animation | Motion (Framer Motion) | latest | Sinking effects, floating animation, vignette, magnet snap |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable | latest | Grid reordering, calendar scheduling, timeline ordering |
| Package Manager | pnpm | latest | Fast, disk-efficient dependency management |

---

## Architecture Decisions

1. **Client Components by default; server code only in Supabase** — the app runs in the browser, with no Next.js server code (S21). The account's data lives in Supabase Postgres and is read and written from the client (S02, S08). Server code lives only in Supabase: the database functions and, from Phase 52, one Edge Function for account backup and restore, which holds what the browser must never hold (the R2 keys and `service_role` access; backup B1). No other Edge Function or server runtime is added without a canonical decision. Server Components are used only for static layout shells (root layout, page skeletons). Any component that reads data or handles interaction is a Client Component.

2. **DataStore abstraction (two-layer)** — Data access has two independent abstraction boundaries. **Command/repository layer:** All writes, including the approved Inbox/Triage CAS and atomic commands, go through `DataStore` (`src/lib/db/datastore.ts`). From Phase 45 its implementation is the Supabase store (`src/lib/db/supabase-store.ts`), which sends every write as one database function call (SCHEMA §Database Functions) and answers reads from the account snapshot; Phase 46 removed the Dexie implementation. Components never sequence repository writes. **Reactive layer:** All read subscriptions go through custom hooks (`src/hooks/use-*.ts`). They subscribe to the account snapshot store, and their return shapes stayed the same as under Dexie `liveQuery` (S07). Components import hooks rather than the store. The Supabase store preserves the approved conditional-write, version, postcondition, and reconciliation semantics in SCHEMA. **Account-level requests** that are not domain writes stay outside `DataStore` in their own modules: sign-in, account preparation and the deletion request in `src/lib/auth/session.ts`, and from Phase 52 the backup function calls in `src/lib/backup/backup-client.ts`, reached by components only through `src/hooks/use-backup.ts` (backup B2). They follow the same never-resend rule after an unknown outcome.

3. **Reactive data via custom hooks** — Components subscribe through custom hooks (`useGridData`, `useBitDetail`, `useCalendarData`, and the global `useSearch`). The Inbox target adds `useStagedCandidates` and `useGridExplorerSearch` under the exact target paths in [Key File Paths](#key-file-paths). Hooks read the in-memory account snapshot (Decision 19); a snapshot change re-renders its subscribers. Reactive delivery does not prove that a mutation committed, that a source is orphaned, or that a cached value is authoritative. Inbox commands converge only through the typed repository result and command-specific reconciliation contract in SCHEMA. The global `useSearch()` / `searchAll()` pair remains separate and is never extended or reused as Grid Explorer search.

4. **URL-driven grid navigation** — The current grid position is encoded in the URL (`/` for Level 0, `/grid/[nodeId]` for deeper levels). This enables browser back/forward navigation through the grid hierarchy. Breadcrumbs and URL stay in sync.

5. **Bit detail via query parameter** — Opening a Bit detail popup appends `?bit=[bitId]` to the current URL. Browser back closes the popup. This works from both grid and calendar views.

6. **Computed values at render time** — Aging state, Node completion, deadline urgency, and Bit and Node progress are computed during rendering from stored data (see SCHEMA.md). Never stored. Aging's time-free part (each item's age, Node completion, the waiting deadline) comes from one account-wide hook pass per snapshot change (`useAgingInputs`, Phase 55), and progress and a task's steps from another (`useCardCounts`, Phase 67; the steps of the shown Grid's Bits alone); the state itself is resolved at render against the time of `useNow`, which changes at local midnight, when a shown deadline passes and when the tab is looked at again (Phase 67), and which the functions of aging and urgency take as an argument. This avoids stale derived state and simplifies the write path.

7. **Zod validation at write boundary; the database is the final gate** — Data is validated with Zod schemas (SCHEMA.md) when entering the DataStore (create/update operations), for immediate feedback. The database is the final gate: CHECK, unique and foreign-key constraints and the checks inside the write functions, because client code can be changed in the browser (S12; SCHEMA §Validation layers). Data read from the snapshot is trusted — no runtime validation on reads. This keeps read paths fast.

8. **Domain-grouped shared components** — Shared components are organized by domain (`grid/`, `calendar/`, `bit-detail/`, `layout/`, `trash/`, `quick-capture/`, `triage/`, `archive/`, from Phase 61 `launcher/`) under `src/components/`. Page-specific components live in `_components/` within their route folder.

9. **Client state is split by lifetime, not by convenience** — Zustand remains appropriate for cross-cutting application/session UI state, but it is never a second domain database. Durable Nodes, Bits, Breakdown rows, `StagedCandidate` records, versions and archive state live behind the DataStore boundary defined by SCHEMA, in Postgres (S02). The account snapshot (Decision 19) is a disposable app-session cache, never a source of truth. The Inbox target removes candidates and duplicated candidate labels from `triage-store.ts`; candidate display joins the authoritative source Breakdown row. Page-mounted workflow hooks own drafts, placement, archive presentation, and Newly Placed/Undo projections. Only the two Inbox sort directions and the last selected Scratch (feedback F27, Phase 50) use a device-local persisted preference store. See [Inbox/Triage State Ownership](#inboxtriage-state-ownership).

10. **next-themes for dark/light theming** — Dark/Light mode via `next-themes` provider in root layout. Theme token switching is handled through CSS custom properties in `globals.css`, referenced by Tailwind classes. No conditional class logic in components. Until the link is published the app shows light only (from Phase 57): the dark switch is hidden, and neither a stored dark choice nor a system dark preference applies `.dark` (DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)).

11. **Authoritative Inbox/Triage commands; write feel by group** — Ordinary writes follow the four groups in [Write feel](#write-feel) (S15): optimistic with rollback, immediate hide, or server-confirmed, last-write-wins, never resent by the app after an unknown outcome. Inbox/Triage Add, Save, Delete, Stage, Unstage, Change staged type (Phase 58), placement, Undo, Scratch Archive, and Trash Scratch follow SCHEMA's atomic command/result contract. Pending source truth remains visible and locked until `applied`/`already_applied`, `not_applied`, `rejected`, or `conflict` is authoritative. An unknown transport outcome retains the same operation ID and reconciles (Change staged type, Phase 58: by the snapshot refetch and its matrix rule, with no reconcile function); it is never treated as success, blindly resent, or compensated one side at a time. From Phase 78 every one of them is judged by that refetch, and 재시도 can send the same command once more by the user's press, since its versions let it take effect only once ([Ideas page](#ideas-page-from-phases-78-and-79)). These flows require meaningful pending, failure, conflict, and recovery states. No general operation log, journal, outbox, or offline mutation queue is introduced; the pending-write layer (Decision 19) lives only in memory, and a pending write is never persisted or resent.

12. **@dnd-kit with domain-specific input contracts** — Grid, calendar, timeline, and Inbox/Triage use the shared library while preserving domain-specific rules. General Grid DnD retains its existing keyboard support (from Phase 60 a keyboard drag starts with `Space` only, since `Enter` opens the focused card: [Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60); the Calendar shares the sensors, so `Enter` on an item's title opens it there too; user, 2026-12-23). Inbox placement entry is deliberately Mouse/Touch pointer DnD only in this promotion: Mouse starts after 8px; Touch uses 250ms delay with 5px tolerance. Breakdown rows remain grip-only, while a staged candidate's whole card/row is the activator and uses the pointer-centered `TriageDragToken`. No placement button, keyboard drag mode, destination picker, hidden shortcut, or unfinished alternative is added; keyboard/drag-alternative placement remains deferred until Phase 79, which brings the move by key to the Ideas page ([Moving by key](#moving-by-key); user, 2027-01-01).

13. **Motion for all animations** — The PRD specifies jiggle mode, sinking effects, floating animation, vignette transitions, magnet snap, and task-tossing. Motion (Framer Motion) handles all of these declaratively. CSS-only would be insufficient for the interaction-driven animations griddo requires. Animation variants defined per domain in `src/lib/animations/`.

14. **Pure utility functions for algorithms** — BFS auto-placement (drag moves, Inbox placement, the create from the empty-cell menu and, from Phase 61, quick add) and the placement of dialog and launcher creates (`create-placement.ts`), aging state computation, urgency level computation, and Node completion check are pure functions in `src/lib/utils/`. No side effects, independently testable.

15. **System Nodes retain route identity and lifecycle** — Every account has two system Nodes (`systemRole: 'inbox' | 'archive_view'`), created and normalized by `ensure_account()` at session start (S13; SCHEMA §Account preparation; defaults in SCHEMA § Default System Nodes). They use `/grid/[nodeId]`; `GridRuntime` dispatches Inbox to the Triage workspace and Archive View to its existing surface. The Inbox amendment adds no route and does not replace this owner. System Nodes cannot be archived or trashed; `hiddenFromGrid` controls L0 visibility and the sidebar still exposes them. From Phase 60 the app writes no change to `hiddenFromGrid` ("Remove from L0 Grid" and "Show on L0 Grid" leave the sidebar menu); from Phase 62 the built-in Nodes are never on a Grid (user, 2026-11-22: they live in the sidebar only), since `ensure_account()` keeps the flag true at every entry (SCHEMA §Account preparation); until then a built-in card on a Grid has a menu with Open only. The built-in card, its menu and its drag rules then draw nothing, and the card family phase removes their code. Direct Archive and Archive View restore remain separate from Scratch completion. Completion never auto-archives.

16. **Inbox/Triage DnD opens a guarded placement state machine** — Drag targets distinguish valid, invalid, and pending-confirmation semantics before any write. Release-time hit testing chooses the actual pointer-under target after edge auto-scroll. Direct placement, optional staged Result Title, target-column confirmation, pending/reconciling, failure, and rollback are distinct states owned by the proposed `useTriagePlacement` hook; `useTriageDnd` remains the pointer/drop-intent coordinator. `TriageWorkspace` composes these owners but owns neither persistence nor sequential writes. Full/stale targets disable or end the current flow without alternate-target selection, partial compensation, or silent retry.

17. **Color themes share semantics; presentation changes preserve work** — Color theme remains a second visual axis over dark/light, with `<html data-color-theme="...">`. From Phase 57 the set is five: `griddo` (the new default theme, labelled "Grid"), `ink`, `retro-mac`, `neumorphism` and `claymorphism`; only themes on the visible list apply (from Phase 57 only `griddo`; each other theme joins when its skin phase closes), and a device whose stored theme is not visible keeps the stored value but shows the default (DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)). Product components consume semantic variables, fixed `data-*` slots, state attributes and theme realization components; they do not duplicate routes or branch on theme ID, and may read a listed theme presentation setting instead. A theme or locale change is presentation only: it preserves selected Scratch, Pool state/query, Add/Edit drafts, Explorer path/search/reveal, open Placement/Archive state, operation IDs and pending/reconciling flows, and Newly Placed/Undo. It neither saves, cancels, refetches, navigates, starts a duplicate mutation, nor translates user-authored text. Moving focus to the toggle is an explicit exception to inline-editor valid-blur save; the draft remains open and focus stays on the toggle, or in the theme window that it opens (Phase 70).

18. **Selected Inbox/Triage promotion supersedes the Phase 22 surface assumptions only in its declared scope** — The four-area ratios, system-node route dispatch, global search (the launcher's from Phase 61), Archive View, Direct Archive, Calendar behavior, current card foundations, and unrelated responsive scope are retained. The selected topic supersedes invisible developer-only section labels, compact Selected Scratch Context, UI-only candidates, active-column Explorer search, the combined generic placement dialog, the simple archive bar/global confirmation, consumed-row strike-through, Add-on-blur creation, and the claim that Inbox mutations need no pending/error states. The Pool still auto-collapses only on the first printable Breakdown key and honors the per-Scratch manual-reopen exception. Visual behavior is constrained by [Inbox/Triage Visual Decision Prerequisites](#inboxtriage-visual-decision-prerequisites); source absence never deletes selected behavior or authorizes a nearby fallback.

19. **Account snapshot with a pending-write layer** — At session start the client loads the whole account with `get_snapshot()` into an in-memory snapshot; views, search and render-time compute run over it as today (S07, S19). The snapshot has two layers: the server-confirmed base and an ordered list of pending writes. The view is the base with the pending writes applied on top. Function results (SCHEMA §Result envelope) and refetches change only the base; a pending write leaves the list when it settles, applied or rolled back; writes to one record are sent in order (S31, S32). A refetch sent before a write settled is discarded and sent again, so an older read never overwrites a newer result. From Phase 75 an answer does not bring back a row that was there when its request went out and has left the base since (another tab made a project of the task); one read follows. Results for different records can arrive out of commit order, so an envelope row whose `version` is lower than the base row's is ignored (tables with `version`; an equal version applies). A rejection whose reason depends on other rows (`not_found`, `cell_taken`, `parent_inactive`, `grid_full`, `invalid_target`) is followed by one refetch, since another device may have changed rows the envelope does not carry; `account_limit` and `invalid_input` are not (user, 2026-10-24). The snapshot is refetched when a tab becomes visible or focused and after reconnecting (S17), and dropped on reload and sign-out. It is not a per-query cache and not a sync engine; Realtime is deferred.

20. **Account entry without auth routes** — A visit without a session becomes an isolated guest through Supabase anonymous sign-in; GitHub or Google sign-in from the account modal gives an own account (S10, S23). There is no sign-in page and no new route. Tabs share the session: when another tab changes the signed-in user, this tab drops its snapshot and repeats entry behind the loading frame (user, 2026-10-22). See [Account Entry And App States](#account-entry-and-app-states).

21. **Network failure is a visible state, not an offline mode** — v1 has no offline editing. Loading, load failure, connection states, unknown outcomes and session expiry follow [Feedback And Network States](#feedback-and-network-states) (S16, S26–S28). The display delay `DISPLAY_DELAY_MS` (300ms) only postpones presentation and never decides success (F02).

---

## Routes

| Route | Purpose | Rendering | File |
|-------|---------|-----------|------|
| `/` | Level 0 grid — root Nodes | Route-group layout + Client grid | `src/app/(grid)/page.tsx` |
| `/grid/[nodeId]` | Grid view inside a Node (Level 1-3) | Route-group layout + Client grid | `src/app/(grid)/grid/[nodeId]/page.tsx` |
| `/calendar/weekly` | Calendar:Weekly — global weekly schedule | Client | `src/app/calendar/weekly/page.tsx` |
| `/calendar/monthly` | Calendar:Monthly — global monthly overview | Client | `src/app/calendar/monthly/page.tsx` |
| `/trash` | Trash zone — soft-deleted items | Client | `src/app/trash/page.tsx` |

**Route-group layout:** Grid routes (`/` and `/grid/[nodeId]`) share a `(grid)` route group with a common layout at `src/app/(grid)/layout.tsx`. This layout renders `GridRuntime`, a client wrapper that owns sidebar, breadcrumb, shared DnD boundary, and add-flow orchestration. Page components are thin grid-content renderers — they do not manage shell chrome.

**Auth without auth routes (S23).** There is no sign-in page, callback route or middleware. Every route needs a session, and a visit without one gets a guest session first ([Account entry](#account-entry)). OAuth returns to `/`, where supabase-js completes the sign-in in the browser.

**Bit detail popup:** Not a route. Triggered by `?bit=[bitId]` query parameter on any grid or calendar page. The popup component reads the query param and renders accordingly.

**Launcher (from Phase 61):** Not a route. One window for finding, opening and creating, opened by `Cmd+K` (`Ctrl+K`) or the sidebar's magnifier button on any page ([Launcher](#launcher-modal--not-a-route-from-phase-61)). It replaced the Search overlay and the command palette.

**Edit mode:** retired in Phase 60 (real-use DECISION P2-1): Edit and Move to Trash are in the item menus, and creating in an empty cell is quick add ([Quick add](#quick-add-on-an-empty-cell-from-phase-61), Phase 61) and the empty-cell menu ([Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60)).

**Parts catalog (development only, from Phase 57):** `/dev/parts` renders every real shared part in the visible themes, light only, in the states its slots allow, with the development language switch (DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)). In a production build the route answers not found and its code is not in the bundle, as with the [development state switch](#development-state-switch).

**System Node surfaces:** Not new routes. The Inbox and Archive View system Nodes use `/grid/[nodeId]`; `GridRuntime` dispatches on `systemRole` to render the Triage workspace or Archive View surface instead of the standard grid.

**Quick Capture entry surface:** Not a route. The `+` entry surface is a menu from the sidebar `+` button, an overlay on the current page, as is the idea window.

**Create and edit windows:** Not a route. One window over any page, opened by a request ([Create and edit windows](#create-and-edit-windows-modal--not-a-route-from-phase-65)).

---

## File Organization Conventions

| Category | Location Pattern | Example |
|----------|-----------------|---------|
| Pages | `src/app/{route}/page.tsx` | `src/app/(grid)/grid/[nodeId]/page.tsx` |
| Layouts | `src/app/{route}/layout.tsx` | `src/app/layout.tsx` |
| Page Components | `src/app/{route}/_components/{name}.tsx` | `src/app/calendar/monthly/_components/month-grid.tsx` |
| Shared Components (by domain) | `src/components/{domain}/{name}.tsx` | `src/components/grid/node-card.tsx` |
| UI Primitives (shadcn) | `src/components/ui/{name}.tsx` | `src/components/ui/button.tsx` |
| Hooks | `src/hooks/use-{name}.ts` | `src/hooks/use-grid-data.ts` |
| DataStore Interface | `src/lib/db/datastore.ts` | — |
| DataStore Implementation | `src/lib/db/supabase-store.ts` (from Phase 45) | — |
| Database migrations and tests | `supabase/migrations/*.sql`; `supabase/tests/*.db.test.ts` | — |
| Edge Function and its shared pure modules (Phase 52) | `supabase/functions/backup/`; `supabase/functions/_shared/{name}.ts` with `{name}.test.ts` beside it | `_shared/retention.ts` |
| Account-level client modules outside `DataStore` | `src/lib/auth/session.ts`; `src/lib/backup/backup-client.ts` (Phase 52) | — |
| Validation Schemas | `src/lib/db/schema.ts` | — |
| Pure Utilities | `src/lib/utils/{name}.ts` | `src/lib/utils/bfs.ts` |
| Pure Domain Queries / Ranking | `src/lib/utils/{domain}-{purpose}.ts` | proposed `src/lib/utils/grid-explorer-search.ts` |
| Constants | `src/lib/constants.ts` | — |
| Core English Copy Resources | `src/lib/copy/{domain}.ts` | proposed `src/lib/copy/inbox-triage.ts` |
| Animation Variants | `src/lib/animations/{domain}.ts` | `src/lib/animations/grid.ts` |
| Types | `src/types/{domain}.ts` | `src/types/index.ts` |
| Zustand Stores | `src/stores/{name}-store.ts` | `src/stores/color-theme-store.ts`, `src/stores/toast-anchor-store.ts` |
| Providers | `src/app/providers.tsx` | — |
| Unit / Component Tests | co-located `*.test.ts` / `*.test.tsx` | `src/components/triage/triage-workspace.test.tsx` |

**Component location rule:** Used by one page only → co-locate under `_components/` in that route folder. Used by 2+ pages → `src/components/{domain}/`.

**Shared component domains:**

| Domain | Contents | Used by |
|--------|----------|---------|
| `grid/` | `grid-view.tsx`, `grid-cell.tsx`, `node-card.tsx`, `bit-card.tsx`, `cell-menu.tsx`, `item-menu.tsx`, `quick-add-field.tsx` (Phase 61); `create-dialogs.tsx` (Phase 61), the one host of the create and edit window (`item-window/`, Phase 65) | Grid pages; the dialogs, all pages |
| `bit-detail/` | `bit-detail-popup.tsx`, `chunk-pool.tsx`, `chunk-item.tsx`, `step-date.tsx` (Phase 68) | Grid + Calendar (popup opens from both) |
| `calendar/` | `calendar-view-header.tsx`, `node-pool.tsx`, `items-pool.tsx`, `day-column.tsx`, `compact-bit-item.tsx` | Both calendar views |
| `layout/` | `sidebar.tsx`, `breadcrumbs.tsx`, `theme-toggle.tsx`, `theme-window.tsx` (Phase 70), `color-theme-provider.tsx`, `app-theme-provider.tsx` (from Task 278) | All pages |
| `trash/` | `trash-list.tsx`, `trash-group.tsx`, `trash-confirm.tsx` | Trash page only (but may move to shared if trash preview is added elsewhere) |
| `item-window/` | `item-window.tsx`, `title-field.tsx`, `icon-field.tsx`, `parent-field.tsx`, `item-form.ts` (its rules); shown by `grid/create-dialogs.tsx`, the one host | Create and edit windows (Phase 65) |
| `quick-capture/` | `entry-surface.tsx`, `idea-window.tsx`, `quick-capture-overlays.tsx`, which mounts the `+` menu, the idea window and the launcher over every page | Quick Capture |
| `launcher/` (from Phase 61) | The launcher window, its rows and the parent list | All pages; the parent list also in the create and edit windows from Phase 65 |
| `triage/` | Current coordinators plus proposed `grid-explorer-search-results.tsx` and placement affordance bodies | Inbox/Triage workspace, system node `inbox`; `triage-workspace.tsx` coordinates composition and operation locks but does not own domain persistence |
| `archive/` | `archive-view.tsx`, `archive-group.tsx` | Archive View surface, system node `archive_view` (Batch 1) |

---

## Page Layouts

### Route: `/` (Level 0 Grid)

- **Structure:** Full-width 18x9 grid occupying the main content area. Fixed icon-rail sidebar (always visible, `w-12`; from Phase 70 by the window's size). The breadcrumb is not revealed on L0; the sidebar Home button shows the current page ([Breadcrumb reveal and Home button](#breadcrumb-reveal-and-home-button); until Phase 50 a fixed breadcrumb shows the "Home" root-only state).
- **Content:** Nodes only. No Bits at Level 0.
- **Sidebar:** [Sidebar](#sidebar-from-phase-70). Until Phase 70 a permanent narrow icon rail, always visible, identical across all levels. Icons: Home (top-most, on every route; feedback F21, Phase 50), account icon (right below Home, S23; [Account icon and modal](#account-icon-and-modal-sidebar-not-a-route)), from Phase 52 `Backup` (right below the account icon; [Account backup](#account-backup)), + (add), Search (from Phase 61 the launcher, in the same place with the same icon), Calendar (top); Trash, dark/light Theme toggle (hidden from Phase 57 until the link), Color Theme toggle (bottom). Phase 47 adds the account icon and Phase 50 the every-route Home button; whichever lands second keeps the order Home, account icon, `+` (F33). Until Phase 50, Home shows only on Calendar and system-Node routes, as today. No fold/unfold mechanism.
- **Empty Home:** a Home with no Node is an empty Grid (user, 2026-12-24). The first-visit guide phase brings the guide.
- **Interactions:** Click Node → navigate to `/grid/[nodeId]`. Dark/light Theme toggle (hidden from Phase 57 until the link), the [theme window](#theme-window-from-phase-70), the launcher, the item menus and the Grid keyboard ([Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60)), quick add on an empty cell ([Quick add](#quick-add-on-an-empty-cell-from-phase-61)). DnD enabled.
- **Visual:** Level 0 background color (`--grid-bg-l0`). Standard grid line density. No depth effects at Level 0.

### Route: `/grid/[nodeId]` (Level 1-3 Grid)

- **Structure:** An 18x9 grid of cells that touch, inside the frame's padding (from Phase 67; DESIGN_TOKENS, The Grid's ground). The breadcrumb is revealed over the grid's top-left from the sidebar Home button and reserves no cell ([Breadcrumb reveal and Home button](#breadcrumb-reveal-and-home-button); until Phase 50 a fixed breadcrumb sits at the top-left and the cells under it are blocked). Fixed icon-rail sidebar (same as Level 0, no remount on navigation).
- **Level 1-2 content:** Nodes (left zone, ~5-6 columns) + Bits (right zone, ~6-7 columns). 2-way split is a soft guide — items can be placed anywhere.
- **Level 3 content:** Bits only, full-width grid. No Node creation allowed.
- **Unavailable Grid** (stabilization ST13–ST19, Phase 48 mi-7). When the
  account's data has no Node with this id, or the Node has `deletedAt` or
  `archivedAt` set, the route shows one unavailable screen instead of the Grid:
  a permanently deleted Node, another account's link, Back or reopening the
  address after sign-out, a deleted guest, and a Node in Trash or Archive
  (Back or Forward after moving it there). The Node's own fields decide, since
  Trash and Archive mark the whole subtree; `hiddenFromGrid` never makes a
  Node unavailable, and a system Node is unavailable only when missing. The
  screen is judged only after the account data has been read and the Node
  value belongs to the routed id, so a valid Grid never shows it during
  navigation; a Grid whose Node becomes unavailable while open (another tab,
  then a refetch) turns into the screen, and back when the Node is restored.
  It sits inside the Grid shell beside the sidebar, with no breadcrumb, and
  uses the app-level screen parts (title as the page's `h1`, one reason line,
  one button, as on [App-level screens](#app-level-screens); copy in
  [Feedback copy](#feedback-copy), Dialogs and shell); focus moves to
  `Go to Home` when it appears (ST36), which navigates to `/`. No write into that Grid starts
  from it: the sidebar's `+` opens, since an idea can still be written (user, 2026-11-17),
  and its rows 프로젝트 and 할 일 are dimmed, without a reason, since this screen says it (user, 2026-12-31); and
  when the screen appears every create and confirm surface of the Grid shell
  closes (not the `+` menu, whose two rows dim; the Node and Bit create
  dialogs however opened, from Phase 65 the create and edit window when its item
  would go into that Grid, an open item
  or empty-cell menu, from Phase 61 a quick-add field, and the move
  confirmations); the
  idea window and, from Phase 61, the launcher stay (ST30).
  In the launcher the project and task rows are dimmed there. Focus moves to
  `Go to Home` only after those close (and after a Bit popup that closes on
  the same read) and only when no dialog layer is open;
  an open layer, such as the idea window, keeps its focus. Drops
  need no change, since nothing on the screen can be
  acted on (ST32). The write functions already refuse a
  parent in Trash or Archive (`parent_inactive`); the screen replaces a Grid
  that looked writable and rolled each write back.
  **From Phase 73** a Node in the Archive is not unavailable: its address opens its [reading
  view](#archive-screen-from-phase-73). One in Trash stays unavailable, also when it was archived before. What closes when a Grid
  becomes unavailable while it is open closes too when it becomes a reading view, the `+` menu apart, whose rows then go where they go
  from the Archive.
- **Sidebar:** the same as on Home ([Sidebar](#sidebar-from-phase-70)). What its `+` can make here: [Quick Capture](#quick-capture--entry-surface-modal--not-a-route).
- **Depth visual effects:**
  - Grid line density increases with level (thinner, denser lines).
  - Background color changes per level (`--grid-bg-l1` through `--grid-bg-l3`) — progressively cooler/darker.
- **DnD:** Grid repositioning and drag-to-child enabled. Breadcrumb ancestor drops work too (`breadcrumbs.tsx`; a Bit cannot drop on Home). Drag onto node asks first; a project that cannot take the card refuses with a toast and no question (from Phase 67).
- **Bit detail:** Click a Bit → URL updates to `?bit=[bitId]` → popup opens (see Bit Detail Popup below).

### Item menus and Grid keyboard (from Phase 60)

Real-use DECISION P2 (P2-1 to P2-5), shared rules 1, 2 and 4 and "Visual
stage bundle 2"; mockup DECISION "Card menu entry, R9", "Menus and toasts,
bundle 4", "Archive, R18", "Grid screens and Bit detail" and "Built-in Nodes
in the sidebar only". Looks: DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
(the menu part, Task 282, and the Phase 60 additions).

**One menu per kind and state** (shared rule 1, P2-2). The item's kind and
state choose its menu, never the surface; frequent rows first, the
irreversible or leaving rows last, after a separator (─). A row that the
kind never supports is absent; a row unavailable only now stays, dimmed, with
a short reason under its label (P2 "Unavailable actions").

| Item (state) | Rows |
|---|---|
| Node (live, ordinary), on its card and from Phase 70 as a [Favorite](#favorites-from-phase-70) | Open · Edit · Add to Favorites / Remove from Favorites (from Phase 70; hidden until then: shared rule 4; user, 2026-12-21) ─ Archive · Move to Trash |
| Bit (live, active) | Open · Edit · Mark as complete · Promote to Node ─ Move to Trash (no Archive: mockup DECISION "Archive, R18") |
| Bit (live, complete) | Open · Edit · Mark as active · Promote to Node ─ Move to Trash |
| Built-in Node (Inbox, Archive View), in the sidebar (and on a Grid until Phase 62); from Phase 70 the sidebar's Calendar too, which has no Node (user, 2026-12-26) | Open |
| Empty cell on Home (L0) | New Node here |
| Empty cell in a level 0 or 1 Node's Grid | New Node here · New Bit here |
| Empty cell in a level 2 Node's Grid | New Bit here |
| Bit, in its own task window's `…` | Promote to Node ─ Move to Trash: the window already opens, edits its title and completes, so Open, Edit and Mark as complete are left out (shared rule 1; user, 2026-12-21) |
| Trashed item | Restore ─ Delete permanently (with confirmation); built in Phase 60, mounted by the [Trash screen](#trash-screen-from-phase-74) in Phase 74 |
| Archived Node, on its cover or its row in the Archive's list (from Phase 73) | Open ─ the reading view · Restore ─ Move to Trash; nothing inside the reading view has a menu |
| Calendar cards, the rows of its left list and of a day's list (from Phase 76) | the shorter menus of the [Calendar](#calendar-from-phases-75-and-76) |

Scratch and Chunks have no menu; an Inbox-parented Bit never shows one.
Labels come from the copy table (공통-2 열기, 공통-5 수정, 공통-6 완료로 표시,
메뉴-10 완료 취소, 공통-42 프로젝트로 올리기, 공통-4 휴지통으로 이동, 메뉴-66
여기에 새 프로젝트, 메뉴-67 여기에 새 할 일, 공통-10 복원, 메뉴-9 영구 삭제);
the Node menu's Archive row is 메뉴-68 아카이브로 이동, and a card's `…` is named
"'{이름}' 메뉴" (공통-17; user, 2026-12-23).

**What each row does.**
- **Open:** a Node's Grid, a Bit's task window (`?bit=`), a built-in Node's
  page; the same as a click on the card.
- **Edit:** the item's edit window ([Create and edit
  windows](#create-and-edit-windows-modal--not-a-route-from-phase-65)). Closed, it gives
  the focus back to the card, or once the task was moved to the cell it left.
- **Mark as complete / Mark as active:** the completion toggle
  ([Write feel](#write-feel) group 1).
- **Promote to Node:** server-confirmed (group 3; SCHEMA Hook 9): the menu
  closes at once and the `…` of the card or window that opened it shows the
  loader, staying visible while the loader runs; the card is busy until the
  answer (its menu does not open again, `Delete` and `Backspace` do nothing
  on it, and it does not start a drag); success turns the Bit into a Node in
  the same cell, as today. The card menu and the task window behave alike (user, 2026-12-21,
  D1). Dimmed with its reason when the title is over the Node limit (메뉴-16
  "제목을 {n}자 이하로 줄여 주세요", `{n}` = 100) or the parent is a level 2
  Node (공통-34 "이미 가장 깊은 층이에요", which shows when both hold; user,
  2026-12-23). Server refusals (an account limit,
  `grid_full`) report through the failure toast (알림-12). With no answer the Bit
  stays busy until the snapshot refetch settles: still a Bit, the failure
  toast; gone, or not settled, nothing (user, 2026-12-22).
- **Add to Favorites / Remove from Favorites** (from Phase 70): [Favorites](#favorites-from-phase-70).
- **Archive:** the Node archive, an immediate hide (group 2); from Phase 73 with a toast and Undo ([Archiving a project](#archiving-a-project-and-its-undo-from-phase-73)).
- **Move to Trash:** [Move to Trash and Undo](#move-to-trash-and-undo-from-phase-60).
- **New Node here / New Bit here:** the create window for that kind, placed in
  that cell (it keeps its cell; when something took it meanwhile, the nearest
  empty one). The window gives the focus back: on cancel to that cell, after a
  create to the cell the item landed in, so to the new card (user,
  2026-12-23). After a step back in the history a window
  with something in it stays, and its item goes where it was going ([Create and edit
  windows](#create-and-edit-windows-modal--not-a-route-from-phase-65), Closing). A left click on an empty cell is
  [quick add](#quick-add-on-an-empty-cell-from-phase-61) from Phase 61.
- **Restore, Delete permanently:** as the Trash screen does today
  ([Route: `/trash`](#route-trash-trash-zone)); from Phase 74 as [Trash screen](#trash-screen-from-phase-74) says, and from
  Phase 73 Restore in the Archive as [Archive screen](#archive-screen-from-phase-73) says.
- A dimmed row takes focus (so its reason is read) and runs nothing, by
  pointer or by `Enter`.

**Opening** (P2-4; R9).
- A click opens the item, as today.
- **Right-click** on a Node or Bit card, an empty cell or a row of the Favorites' drawer
  opens its menu with its top-left corner at the pointer, on an entry of the sidebar beside it, since there the menu would cover the icon (user, 2027-01-01); the browser's
  own menu does not show there, nor on the frame around the cells, where no
  menu opens (user, 2026-12-24). A text field, the quick-add field included,
  keeps the browser's menu.
- **The `…` entry** sits at a Node or Bit card's top-right: a 24×24px hit
  area, hidden at rest, shown while the pointer is over the card, while the
  card has keyboard focus and while its menu is open, on a layer that does
  not move with the card's lift; moving the pointer from the card to the `…`
  keeps the card's pointer state, so the entry does not flicker. The menu
  hangs under the `…`, its right edge at the `…`'s right edge, and the `…`
  shows pressed while the menu it opened, or one opened by key, is open (a menu
  opened by right-click leaves it unpressed; as the board draws both; user,
  2026-12-23; ISSUE-19-01 closes here).
- **Keyboard:** on a focused card or empty cell, the context-menu key,
  `Shift+F10` or `Ctrl+Enter` (macOS's own key for it, since a Mac has no
  context-menu key and its `F10` is often taken; user, 2026-12-23) opens the menu under the card or cell, left edges aligned, with
  focus on its first row; with no room below, it stands above the card. A
  `contextmenu` event that no pointer made opens the same menu, since the system
  may keep the key and send the page only that. Its Open
  takes the focus along, as `Enter` on the card does.
- **A built-in entry of the sidebar** (from Phase 70 a Favorite too, whose touch hold lifts it as a card's does) opens its menu by the same keys and by a
  `contextmenu` event that no pointer made, beside the entry (tops aligned, on the first line of the Grid as the `+` menu,
  so it covers no other entry; user, 2026-12-23 and 2026-12-31), by right-click, and by a press held
  half a second (the empty cell's hold); the release does not open the page
  (user, 2026-12-23). A click and `Enter` go to the page, once for a held key.
  Open runs once the menu has closed, as a click on the entry does, so the
  Ideas screen's leave question comes first. While its menu is open the entry keeps the grey circle of the pointer and a row of the
  drawer its grey (user, 2027-01-01); the current place stays lime.
- **Touch** at 1024px or wider: on a card, pressing and holding lifts it as
  today's touch drag does (250 ms); lifting the finger without having moved
  opens the menu at the press, and moving drags. "Without having moved" means
  the finger never went past the drag's 5px tolerance while pressed: a card
  lifted, moved and brought back to its own cell before the release is a
  cancelled drag, not a menu. Either way nothing is written, as with any drop on
  the item's own cell; a Bit card wider than its cell lands by its first cell
  (from Phase 60). On an empty cell, where nothing can be dragged,
  a long press opens the menu, half a second with the same 5px. If the drag and menu primitives cannot be made
  to share the gesture (checked first in Phase 60), the user decides; the
  fallback on record is showing the `…` at all times where the device has no
  hover (`hover: none`), which changes the card's look.
- A menu that would leave the window moves inside it. A menu keeps one width
  whatever the Bit's span (the menu part's widths).
- A row runs by a click made in the menu or by its own key press, never by the
  release or the key repeat of the press that opened the menu: near the window's edge the menu moves under the pointer (Task 287).
- Inside a menu `↑`/`↓` move (dimmed rows included), `Enter` runs the row and
  `Esc` closes it, returning focus to what opened it; the menu part keeps its
  own keys. Open shows a faint `↵` and Move to Trash a faint `⌫`: they name
  the Grid shortcuts, and inside a menu `⌫` does nothing. One menu is open at
  a time, and the cell whose menu is open shows the open-cell look.

**Grid keyboard** (P2-4, shared rule 2).
- An ordinary Grid (Home or a Node's Grid) is one Tab stop. The arrow keys
  move the focus one cell in their direction over all 18×9 cells, empty cells
  included; once a Bit is stored over several cells (a later database phase, after the
  cards are measured; until then every Bit holds one cell), it is one stop (arriving on any
  of its cells focuses the card, leaving goes on from its edge); at an edge
  the focus stays. Until then a Bit card can be wider than its cell and cover
  the cells beside it, from Phase 67 at most three and never one that holds a card
  ([Grid cards](#grid-cards-from-phase-67), Width): a covered cell stays its own stop,
  and a focused stop (card or cell) draws
  its focus ring above the neighbouring cards. Tab into the Grid returns to the cell last focused on that page
  (Home or a Node's Grid, remembered for as long as the tab lives), otherwise
  the top-left cell. To assistive technology it is a `grid` of rows and cells.
- On a focused card: `Enter` opens it, a menu key ("Opening", above) opens
  its menu, and `Delete` or `Backspace` moves it to Trash (nothing on a
  built-in card, and nothing while the focus does not show: after a press or a
  drag by mouse the first key only shows it, in Firefox the first arrow; user, 2026-12-23). What `Enter`
  opens takes the focus: a Bit's task window, which gives it back to the card
  when it closes, and a Node's Grid, on its stop (user, 2026-12-23). A key held
  down acts once, arrows aside; a key with a modifier is not the Grid's, but for the menu keys. No key
  of the Grid acts while a dialog layer is open over it. On a focused empty
  cell: the same menu keys open the empty-cell menu (Mac keyboards have no
  context-menu key: `Ctrl+Enter`), and `Enter` opens the quick-add field
  (Phase 61).
- The focus look is the ink ring of the focus ring tokens, one line after a gap
  (`DP-VIS-01` 5), on a card or inside an empty cell, which also shows a `+`;
  the focused card shows its `…`. Each stop has an accessible name (a
  card its title, an empty cell its place, "빈 칸, 6행 4열": Grid-28; user,
  2026-12-23). When the focused card leaves its cell (Trash, a
  move), the focus stays on that cell, and a card that arrives there takes it: an item
  brought back by Undo, or the Node that a Bit became. Pressing Undo by key gives
  the focus back to where it was before the toast. After a drop the focus
  follows the card, back too when the move is refused.
- **Keyboard drag** (Architecture Decision 12; user, 2026-12-21): today's
  keyboard drag stays and starts with `Space` only (`Enter` opens). While a
  card is dragged the arrow keys move the drag, one cell for a press and never
  past an edge, and the roving focus stands aside; `Space` drops, as `Enter`
  and `Tab` do; a drop on a taken cell does what it does by mouse, a Node asking
  "Move into …?" (from Phase 67 in the words of [Grid cards](#grid-cards-from-phase-67)) and a Bit's cell refusing the move (user, 2026-12-23), so the card goes back at
  once, with no write and no toast; `Esc`
  cancels the drag only, and so do a press by pointer, which then does what it
  does (a toast lets it through, as during any drag), the focus going to another
  element (`Alt+T`; it then comes back to the card, and a second `Alt+T` reaches
  the toasts) and a step back in the history; the Calendar's drag by key (from Phase 76: [Calendar](#dragging-and-moving-by-key)) ends the same way; after the drop the focus is on the moved
  card. The drag library's own `tabIndex` on each card gives way to the
  roving `tabIndex` (one stop at 0, the rest −1). From Phase 67 its look and its
  spoken words are those of [Grid cards](#grid-cards-from-phase-67), Moving a card. The
  Inbox and Archive View pages keep their own keyboard rules.

**Edit mode retired** (P2-1). No Pencil, overlay, jiggle, delete X,
edit-mode click-to-edit, edit-mode empty-cell `+` or `Esc` layer; the
Calendar's disabled pencil goes too. Edit and Move to Trash are in the item
menus and creating in an empty cell is in the empty-cell menu; drag and drop
are unchanged.

### Grid cards (from Phase 67)

Real-use DECISION P1, "Two wishes from the look at quick add" and "Visual stage bundle 5";
mockup DECISION "Card information", "Motion", "Aging and urgency channels", "Dragging back
to the origin cell", "Small windows". Looks: DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phases 67 and
68)". The cards of Home and of a Node's Grid; the menus, the keys and what a click does
stay as [above](#item-menus-and-grid-keyboard-from-phase-60).

**A project's card** fills its one cell: its icon in its colour, the title on one line,
under it the progress, and at the top left its own deadline.
- **Progress** is how many of the Nodes and Bits directly in its Grid are complete, of how
  many: "1/7". Empty projects inside it are not counted, and a project with nothing
  counted shows no number (SCHEMA `nodes`, Completion).
- **Complete:** the finished look, without a deadline's urgency (user, 2026-12-25). A
  project on Home is never complete; once everything in it is done, its deadline shows as
  a plain date, also when it has passed, until something new is in it (user, 2026-12-25).
- What is urgent inside a project does not show on its card.

**A task's card:** a circle, the title on one line, then the deadline and the priority
when it has them, and under them a bar with "1/3" when it has steps. It has no icon.
- **The circle** completes the task and brings it back, as the menu's row does, and does
  not open the window. A press that moves drags the card. It is no stop of its own, since
  the Grid is one Tab stop: by keyboard the menu does it.
- **Complete:** a filled circle and a struck title, as the board draws it; no urgency.
- There is no `Done?` over a task whose deadline has passed: its two buttons never did
  anything. The deadline says 마감지남, and the circle is there.

**The deadline on a card** is its text alone, without a time: "D-7" to "D-1", "D-DAY", the
date from eight days on, 마감지남 once it has passed (날짜-1 to 날짜-4, Grid-24). Its colour
has two levels (SCHEMA Key Queries, Deadline urgency). An urgent card blinks twice when
its Grid opens and not again; not under reduced motion. No card marks a deadline that is
later than its project's (user, 2026-12-25).

**Aging** (SCHEMA Key Queries, Aging state) takes the colour out of the drawing, or of the
border and the circle, in two steps, and leaves the text at its contrast. A card with a
deadline of its own does not age, though older scenes draw both.

**Time alone redraws the cards:** at local midnight, when a shown deadline passes, and
when the tab is looked at again. Nothing is fetched for it.

**Width of a task's card** (user, 2026-12-25). As many whole cells as its content needs,
four at most; it stops before a cell that holds another card and at the right edge of the
Grid, and what does not fit ends in "…". It is counted again whenever the title, the
deadline, the window or a card in its way changes, so it grows back when the way is free.
In the data the task still holds its one cell: the cells it covers are empty there, so a
card can be dropped or moved into one, and the wide card then stops before it. A press or
a right-click on a covered cell belongs to the card over it, beside the card's own edge too.
In one cell the deadline and the priority stand under the circle, from the card's left edge,
and a priority without room beside the deadline takes the next line, so nothing is left out
(user, 2026-12-26). The corner of the `…` counts as needed there, so a title that would reach
it takes a second cell. A title that still does (no free cell, or a wider card
that its title just fills) has its tooltip as if it were cut; beside the `…` its end fades,
and on a card without a deadline and a priority, whose title stands lower, it stays whole.

**A cut title** is shown whole in a tooltip, on the pointer and on keyboard focus, never
while something is dragged or a menu is open, and only when it is cut.

**NEW.** A card made in this tab, by quick add, the launcher, the create window or the
empty cell's menu, carries NEW until the Grid it is on is left (user, 2026-12-25); one made
for another Grid has it when that Grid is opened next. It is not stored: a reload ends it.
An item that comes back (Undo, Restore) is not new, and a move makes none new: one that is
new keeps its NEW inside its Grid. On a new project with a
deadline NEW stands at the top right and the deadline keeps its corner; a little smaller; in a
cell too narrow for the word (under 74px, windows of about 1400px) NEW is its dot alone there
(user, 2026-12-26). While the `…` shows (pointer, keyboard focus, open menu), a NEW that it would lie
over is hidden, and its place stays: every NEW beside a deadline, and in a cell under 74px one on a
project without a deadline too (user, 2026-12-28).

**Small windows** (mockup DECISION "Small windows"). Below 84px of cell width or 90px of
height the cards take a first smaller form, below 56px or 72px a second one; the text
stays readable and what a card says changes only its form, as the board draws it: the
priority is its first letter in the second one. There the `…`, while it shows, lies over
the deadline.

**Moving a card.**
- **By mouse or touch** the card itself follows the pointer, not tilted. Its origin stays
  as a faint place, and the cell that would take it shows the drop target. Back over its
  origin, the origin is the drop target and the card lies on it without its shadow.
- **What shows is what the drop does.** A project or a segment of the path under the
  pointer takes the card; otherwise the cell under the card's first cell does, and when a
  project stands in that cell, the project, as in a drag by key. So a wide card that would
  land elsewhere than the pointer says so before it is dropped (Phase 65 mi-14). No cell takes it while the pointer is over the sidebar or left of the window.
  On the sidebar a project can go into the [Favorites](#favorites-from-phase-70), and every card goes on there as its icon.
- **Over a taken cell** (user, 2026-12-25): a project that can take it shows the drop
  target and says 안으로 옮기기; a task, whose cell takes nothing, fades under hatching and
  says 할 일이 있는 칸이에요. A cell that a wide task only covers is empty, so it shows the
  drop target, over that card.
- **A project that cannot take the card,** or a segment of the path that cannot (its Grid is
  full, the move would go into itself or below the deepest level), shows no target: a drop
  there asks nothing, the card goes back, and a toast says why. Until Phase 67 it asks first
  and fails after.
- **A task that is due after the project** it is moved into (user, 2026-12-26) can go in. Once
  the move is confirmed, [the question about the parent's
  deadline](#create-and-edit-windows-modal--not-a-route-from-phase-65) asks, as in the edit
  window: 함께 조정 moves the task and the project's deadline in one call, 취소 leaves both as
  they were. The account is read again first, and when the task is due later by then than the
  question showed, it asks again with that date; when it cannot be read nothing is sent and a
  toast says that the task stayed. The task's date as it was just read, never later than the one
  shown, goes in the same call, so that both get that one, also when an earlier edit of the
  task's date is refused meanwhile. It closes as the move is sent. Until Phase 67 such a move was sent and came back without a reason. A moved
  project is not held to the deadline of the new one (SCHEMA Hook 2).
- **By keyboard** origin and target look the same, the card is lifted further aside so
  that the target can be seen, and a strip under it names the keys: ← ↑ ↓ → 옮기기 · Space
  놓기 · Esc 취소. It follows the card and stands above it where there is no room below, as on
  the last row; over a project it stands under the words 안으로 옮기기.
- **Spoken:** a screen reader hears the card's title and its place, "'우유', 3행 5열", when
  it is lifted, moved, dropped and put back, never an internal id (Phase 60 mi-18); over a
  project, a task or the path what a drop there does. A drop that asks
  is left to its question. A card is described by its deadline, its priority
  and its progress, then by how it is moved.
- **The questions before a move into another project** (a drop on a project, a drop on the
  path) are one alert in the device language that names the card and the place in its title, with
  no text under it since a move loses nothing (user, 2026-12-26), with the focus on 취소, and keeps its words while it closes. It closes as the move is sent. 이동 judges again: a
  toast tells when the project has filled up or gone meanwhile.

**Where else the parts appear.** The map cards of the Ideas page are the same components
and take the project icons, the deadline with its two levels and a task without an icon;
their layout and their own rules ([Grid Explorer](#grid-explorer-and-dedicated-search))
stay until that page's phase, as do its staging cards. From Phase 67 the Grid, its cells and
its cards speak the device language, names for assistive technology included: they are drawn
only once the account has been read, so no server-rendered Korean comes first. The path keeps
English until its phase; the sidebar speaks the device's language from Phase 70.

### Quick add on an empty cell (from Phase 61)

Mockup DECISION "Left-click quick add", "Quick add details" and "No draft
state"; real-use DECISION "Visual stage bundle 3". On an ordinary Grid (Home or
a Node's Grid).
- **Opening.** A click or tap on an empty cell, or `Enter` on a focused one,
  opens a title field in that cell. With a mouse an empty cell under the
  pointer shows a faint face and a `+`. While a menu or a dialog is open the
  first press only closes it. A right-click, a long press and the menu keys
  keep the empty-cell menu, whose rows open the create window.
- **What it makes.** Always the kind the Grid takes by default, whichever half
  the cell is in: a project on Home, a task inside a project. It lands in that
  cell; if something took it meanwhile, in the nearest empty one. From Phase 67 that holds
  for a cell that another tab took and this one did not know of: when the server refuses
  the create because the cell is taken, the account is read again and the create is sent
  once more, into the nearest empty cell; a second refusal is a failure, and so is a read
  that fails. The same holds for the create window opened from a cell's menu. It is not sent
  again when the cell turns out to hold an item of the same kind and title, which an earlier
  create that did not settle can have made. Nothing is sent
  again after an unknown outcome. No deadline
  and no priority.
- **Default look** (mockup DECISION, user 2026-11-24): a project gets the icon
  `Cells` and the palette colour after the one of the account's most recently
  created ordinary Node, the first colour when there is none or when that colour
  is not in the palette (the demo projects' are not). From Phase 64 the palette is
  the eight project colours, and a colour outside it counts as the nearest of them
  (SCHEMA `nodes`), so the next one always follows it. A task gets the icon
  `ListTodo`, which its card shows no longer (Phase 67). The
  launcher uses the same. The icon is drawn with a similar icon of the app's set; from Phase 64
  the launcher and the parent list, and from Phase 65 the create and edit windows,
  draw the project icons of DESIGN_TOKENS ("Project icons"), and the cards follow in
  the card family phase.
  The create window starts with the same icon and colour.
- **The field.** It shows 프로젝트 or 할 일 (Grid-5, Grid-6; user,
  2026-12-24) while empty and a small `↵` at its right end, left out where one cell is too narrow
  for both (in a window under about 1570px; user, 2026-12-24, Task 294). A project's field stays one cell; a
  task's grows with its text, cell by cell, to 4 cells at most, and shrinks
  again; where one cell is narrower than what stands beside the text (a window
  about 1024px wide) it opens two cells wide when the next one is free. It stops before a cell that holds an item and at the Grid's edge; more
  text scrolls inside it, faded at each end where more text lies (the right end from
  Phase 67, Phase 65 mi-11), but not at an end where the caret stands. The task is stored in its one cell; from Phase 67 its card is
  as wide as its content needs, by the same rule
  ([Grid cards](#grid-cards-from-phase-67), Width).
- **`Enter`** creates; on an empty field it does nothing, and during Hangul
  composition it only ends the composition. The focus goes to the new card. One
  field makes one item, whatever follows its `Enter`.
- **`Esc`** closes an empty field and leaves nothing. With text it asks 쓰던
  글을 지울까요? (Grid-1, Grid-2) with 취소, which has the focus and goes back to
  the field, and 지우기.
- **Leaving the field in any other way** (a press outside, `Tab`, `Cmd+K`, a
  step back in the history) creates the item when there is text and closes the
  field when there is none. A press on a card or a button also does its own
  action; a press on another empty cell does nothing more, so no new field
  opens there (user, 2026-12-24); a right-click or a long press there still opens
  its menu. A syllable still being composed is taken with
  the rest. Another browser tab or window is
  not leaving, nor is a press on a toast. Nothing is kept as a
  draft.
- **Too long a title** (project 100, task 200) is never cut: a line under the
  field says why (메뉴-16), as soon as the title is over the limit (user,
  2026-12-24, Task 295).
- **When nothing can be created** from the text in the field (too long a title,
  or offline; an empty field closes as always) the field holds
  its text: `Enter`, a press outside, `Tab` and `Cmd+K` show the reason (the line,
  or the offline toast), leave the focus in the field and do nothing else. A
  press on a card or a button does not act either; only the toasts can still be
  pressed (Undo, 열기, their close), and the field stays as it is, unless what was
  pressed leaves the page. `Esc` asks as above. A step
  back in the history still leaves the page, and the text goes with it.
- **Failure.** The card appears at once ([Write feel](#write-feel) group 1). A
  create that is rolled back puts the field back in its cell with its text,
  when that Grid is still shown, the cell is still empty, no other field is
  open, no dialog, menu, launcher or task window is open and nothing is dragged;
  otherwise only its toast shows, which names the title. The toast shows either
  way. "Still shown" means the same visit of that Grid. The field comes back
  after a press in progress has ended. While its text is untouched, a page
  change does not send it again, and it closes if a card turns out to be in its
  cell.
- When the Grid becomes unavailable the field closes with the other create
  surfaces and creates nothing (ST30). From Phase 67 a text that was in it is told by the
  toast of a failed create, "'{이름}'을(를) 만들지 못했어요" (알림-13), so that it can still
  be read (user, 2026-12-25). When the app goes with its account (a sign-out, an expired
  session, a restore) no toast names it.
- **A toast over the field** stays where it is: it goes after its 4 seconds or with its
  `×`, and a press on it leaves the field and its text as they are (user, 2026-12-25;
  Phase 65 mi-6).

### Deepest-level notice (from Phase 61)

Mockup DECISION "Quick add details" (user, 2026-11-22). The first time a device
shows the Grid of a level 2 Node, a dialog over the blurred screen says 더 이상
하위 프로젝트를 만들 수 없어요 (Grid-26) with one line on focusing on tasks
(Grid-27) and 확인 (Grid-4), which has the focus. It waits while a dialog, a
task window or a menu is open. Closing it in any way gives the focus to the
Grid's stop and marks it as seen in
`localStorage` (a device mark, no domain data: `CLAUDE.md` Rule 1), so it shows
once per device, whatever the account (user, 2026-12-24). Without storage it
shows once per page load.

### Move to Trash and Undo (from Phase 60)

Real-use DECISION P2-5; mockup DECISION "Menus and toasts, bundle 4", "Grid
screens and Bit detail" (Move to Trash in danger red), "Inbox changes to main"
(the line timer), "Trash, bundle 9" (Undo and failures); "Visual stage bundle
2" (the single-item toast names the item).
- **No confirmation** from any entry: the menu row (danger red), `Delete` or
  `Backspace` on a focused card, and the task window's menu. Nothing is trashed by a drop: the
  sidebar has no place to delete, since nothing on it changes during a drag (R3). The item hides at once ([Write feel](#write-feel) group
  2). The
  Move to Trash path refuses a built-in Node before any write (user,
  2026-12-21, D2). Confirmations stay only for Delete permanently and Empty Trash. The
  Scratch exception of the task window stays.
- **The toast** appears when the server confirms the move (a failure brings
  the item back with the rolled-back failure toast and no Undo toast). After
  an unknown outcome the refetch decides (`WriteOutcomeUnknownError.kept`):
  `true`, the Undo toast; `false`, the item is back and the rolled-back
  failure toast shows, as for a failure; unsettled, no toast shows, and the
  app never restores the item on its own (the user restores it from Trash if
  they want it back). The toast reads
  "'{이름}'을(를) 휴지통으로 옮겼어요" (알림-2) for an item with nothing live
  inside, "'{이름}' 외 {n}개를 휴지통으로 옮겼어요" (알림-3) for a Node with
  items inside, where `{n}` counts the live Nodes and Bits at every depth that
  go to Trash with it (Chunks, and items already in Trash or Archive, are not
  counted); action 되돌리기 (알림-1). It runs the 6-second line timer
  ([Toasts](#toasts)); every Move to Trash has its own toast. Keyboard users
  reach the stack with `sonner`'s hotkey (`Alt+T`, the Toaster's default),
  and focus stops the timer; the toast is announced politely with its
  action.
- **Undo** is a restore of that item (`restore_bit`, and for a Node from Phase 69
  `undo_trash_node`, until then `restore_node`; server-confirmed, group 3). For a Node it brings
  back everything that went to Trash with it, or nothing, also when something inside was restored
  first and has brought the Node back alone; what was sent to Trash again later stays there
  (SCHEMA Hook 5, "The Undo of a move"; user, 2026-12-27). The toast switches at once to "되돌리는 중…"
  (알림-4) with no buttons and its timer stopped; its loader appears after
  `DISPLAY_DELAY_MS`, as every server-confirmed loader does. On success the toast closes and
  the item is back in its cell; if the cell was taken meanwhile it is in the
  nearest free cell (the server's rule), and until Phase 73 the toast turns into one that says
  so (알림-11, after 휴지통-7: a success, 4 seconds, no action). The item's cell
  is read from its row in Trash when Undo is pressed, since a trash keeps it. **From Phase 73** a different
  cell is not told: the toast closes as after any Undo (user, 2026-12-29), and the failure sentences are one
  sentence each (휴지통-4, 11, 125, 126). A project in the Archive can be moved to Trash too, from its cover; its Undo and
  its restore bring it back there, and `{n}` counts the projects and tasks of its cover. After a lost answer its own `deletedAt` decides,
  not that it is archived. Items trashed
  more than 5 seconds earlier on their own stay in Trash, as with Restore; what
  is inside a Node and went to Trash within the 5 seconds before it comes back with it, in
  whatever order several Undos are pressed. Failures: no empty cell, 휴지통-11, with no
  Retry; another failure, 휴지통-4 with 재시도 (상태-2) and the line timer; for a Node that is back
  already, 휴지통-126 and 휴지통-125 in their place, which speak of what is inside it (Phase 69).
  With no answer the toast stays "되돌리는 중…" until the snapshot refetch
  settles: the item back closes it (with the nearest-free-cell toast if its
  cell changed), for a Node only when nothing of its move is left in Trash; the item still in Trash shows 휴지통-4 with 재시도; a refetch
  that settles nothing (it failed, or it answered while the request was still
  open) closes it with nothing (the connection display speaks for the
  connection; the user can check Trash). Offline, the offline toast shows and
  the toast returns to the button that was pressed, Undo or 재시도, and starts a
  new 6 seconds, the line timer with it (user, 2026-12-22). An item no longer
  in the snapshot (deleted for good, or the account was left) sends nothing
  and closes the toast (user, 2026-12-22); if it was deleted for good in
  another tab and this one has not read that yet, 휴지통-4 shows once. When an
  account is left or read again from the start (a sign-out, an expiry, another
  user, an account screen, a restore that replaced it, a cancelled deletion),
  every toast closes and an answer that comes later is told to nobody, so no
  toast names an item of it. Nothing
  is ever resent: 재시도 is the user's press after the refetch settled that
  the restore did not apply (user, 2026-12-21, D3). Undo works from any page
  while its toast shows; after it, Restore in Trash does the same.

### Breadcrumb reveal and Home button

Feedback F21–F26 (Phase 50, Tasks 248–249). Looks: DESIGN_TOKENS
§Feedback Status Surfaces (`DP-FB-01`).

- **Home button.** At the very top of the sidebar on every route (F21), above the `+`, until Phase 70 with the
  account icon between them. It navigates to `/`. On L0 it shows as the
  current page (`aria-current="page"`) and reveals nothing; on pages without a
  breadcrumb (Inbox, Archive, Calendar, Trash) hovering it reveals nothing.
- **Hidden by default.** On a Node's Grid the breadcrumb is hidden and is
  revealed over the grid's top-left by: hover or keyboard focus on Home or on
  the breadcrumb; entering a Node, for 3 seconds; and any Node or Bit drag, for
  the whole drag (F22). There is no dwell-on-Home gesture.
- **Hiding** (F23). 1 second after the pointer and focus have left both Home
  and the breadcrumb's segments and deadline chip, with a 0.3 second fade. It
  stays while hovered, focused or while its deadline picker is open. The entry
  reveal ends after 3 seconds unless hovered or focused. A quick-add field that
  opens folds it at once, since it could lie under it (from Phase 61). `Esc` hides it at once
  when nothing above it is open. `Esc` closes one layer per press, top-most
  first: the dialog layer (a dialog, the Bit popup, the launcher, the
  `+` menu, the Scratch
  modal, from Phase 60 an open item or empty-cell menu, and from Phase 70 the drawer, the
  chooser and the theme window), then a quick-add
  field (from Phase 61), then the deadline picker, then the
  breadcrumb (user, 2026-10-22). In the dialog layer the Bit popup is the
  lowest: a menu, a popover, the deadline question, the Add step field, a
  step's title edit and a step's drag, each over it or in it, take the press
  first, and a held `Esc` closes one of them (Phase 60).
  During a drag `Esc`
  only cancels the drag. On the Inbox the Triage drag is such a drag, and the
  explorer search, an open Breakdown editor, the Breakdown Add field, the
  Placement affordance and the Archive completion area are layers below the
  dialog layer, so one press closes only
  that layer. An open Inbox layer that refuses `Esc` while locked still counts
  as the top layer: the press does nothing (stabilization ST20,
  ST35, Phase 50 mi-8). After `Esc` hides it,
  the hover and focus triggers stay suppressed until the pointer or focus
  leaves Home and the breadcrumb and comes back; `Esc` pressed on a segment
  moves focus to Home, so a focused element is never hidden.
- **The current project** from Phase 81 is a button with a menu ([The path's current project](#the-paths-current-project-from-phase-81)).
- **Motion** (F23). It unfolds out of the Home button (about 0.26 seconds) and
  folds into it (about 0.35 seconds), and Home is briefly emphasized as it
  lands, so the user learns where it went. Reduced motion: no movement, the
  breadcrumb appears and disappears in place.
- **Pointer** (F24). While shown, only its segments and the deadline chip take
  the pointer; the rest of the bar lets it through, so a card under it stays
  clickable, and "hovered" above means a segment or the chip. During a drag
  each ancestor segment is a drop target (the ancestor-move confirmation and
  the no-Bit-on-Home rule stays: Home is still a target for a Bit, so the drop does
  not reach a card under the segment, and is refused with no write and no dialog); of a path too long for the
  window a segment takes it only where it shows, and elsewhere what lies there does; only the segment under the pointer shows that
  it will take the drop, with a light hover-level signal, and the other
  ancestors are not marked (user, 2026-10-31, Task 248: teaching the ancestor
  drop belongs to a future first-visit Grid tour). The rest of the bar lets
  the pointer through to the cells beneath and the deadline chip hides, so the
  top-left cells stay droppable. The surface keeps its resting look (no added
  transparency) (user, 2026-10-31, Task 248).
- **Layering.** The breadcrumb sits above grid cells and cards and below the
  drag overlay, popovers, dialogs, the Bit popup and the launcher. The toast
  stack sits below it while it is shown ([Toasts](#toasts)).
- **The deadline chip from Phase 68:** moving the date earlier asks through [the pulling
  window](#the-pulling-window-from-phase-68), in place of a question that was about the
  opposite case. The chip opens the date row of the create and edit windows (Fields, Deadline), whose small window stays
  open after a choice, so that a time can follow a date (user, 2026-12-27); a time is taken once its
  small window closes, not at each digit (user, 2026-12-26), and also when the Grid is left, where nothing is asked
  (user, 2026-12-27); nor is it asked about when the press that ended it opened a task window, the launcher or another
  window (user, 2026-12-27). Its question waits for a drag to end, and a question that the drop opens counts as such a window. A clear leaves the small window open with the focus on its date button. Without a deadline
  the chip stays as its calendar icon alone, named 마감일 추가 for assistive technology and
  in its tooltip, and opens the same small window, so a deadline cleared by mistake is set
  again in the same place (user, 2026-12-26). Its look and its colour near a deadline
  are the breadcrumb phase's.
- **One row** (F25). The `Due …` deadline chip moves into the breadcrumb row;
  the current Node's deadline is therefore visible only while the breadcrumb
  is shown, which the user accepted (rechecked at the Phase 50 checkpoint). The
  breadcrumb stays in the accessibility tree. In Tab order its segments come
  right after the Home button, and focusing a segment reveals it. This order
  comes from DOM placement (the breadcrumb follows the Home button in document
  order), never from a positive `tabindex`. The tab title carries the current
  Node's name, and the other pages carry their own name, so several open tabs
  can be told apart ([Feedback copy](#feedback-copy)).
- **No reserved cell** (F26). No Grid cell is reserved for the breadcrumb: Add,
  placement and drops treat every cell alike. The zone measurement and store,
  the `isCellBlocked` guards, `runBreadcrumbZoneMigration` (the Phase 45 no-op
  included) and its `settings` markers are removed (SCHEMA §Not ported).
  The client no longer passes reserved cells to the server functions that
  choose a cell (SCHEMA §Internal functions, feedback F34), so a new account, a
  restore, an unhide or a promotion may land under a segment of the revealed
  bar (Task 249).
- Below 1024px the reveal is a desktop feature (S42 (4)).

### The path's current project (from Phase 81)

Real-use DECISION "The path's deadline and menu" (user, 2026-12-26). The last place of the path shows the project's icon, its name and a small `▾`; the places above stay text.

- **A press, a right-click, the menu key and Shift+F10** open the menu of the project's card without 열기 ([Item menus](#item-menus-and-grid-keyboard-from-phase-60)), from the same owner: 편집, the row for the Favorites, 아카이브로 이동, 휴지통으로 이동.
- **The path stays** while the menu is open, and `Esc` closes the menu first. The focus goes back to the button.
- **After 아카이브로 이동 or 휴지통으로 이동** the screen goes to the place above, with the toast and its 되돌리기 of [Archiving a project](#archiving-a-project-and-its-undo-from-phase-73) and [Move to Trash](#move-to-trash-and-undo-from-phase-60). Refused or not done, the screen stays.
- **A long name** ends in "…" and can be read in full by its tooltip; icon and `▾` always show. While something is dragged it is no target and opens nothing.
- It is a button named by the project, with `aria-haspopup="menu"` and `aria-current="page"`.

### Sidebar (from Phase 70)

Real-use DECISION R1, R3, P5, "Sidebar zone B" and "Visual stage bundle 6"; mockup DECISION
"Sidebar, Appearance and built-in cards, bundle 3", "Small windows" and "Built-in Nodes in the
sidebar only"; Korean-first DECISION "One sidebar on every screen". Looks: DESIGN_TOKENS [Visual
Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phase 70)". One
rail, the same on every page that has it; it does not fold.

**Its three zones**, a line between A and B and the free space before C, their names never shown (user, 2026-12-29):

| Zone | Entries, from the top |
|---|---|
| A | 홈 · 추가 · 런처 |
| B | 아이디어 · 캘린더 · 아카이브, a short line, the [Favorites](#favorites-from-phase-70) |
| C, at the bottom | 휴지통 · 테마 · 계정. 도움말 joins between 테마 and 계정 in the guide phase and is hidden until then |

Backup opens from the account window ([Account backup](#account-backup)).

- **Names** are in the device's language. A balloon beside the entry shows its name on the pointer
  and on keyboard focus: the launcher's with its key, a Favorite's whole title, the account's
  its name or, while something needs attention, that in words. Home shows none on a
  page where it reveals the path, which unfolds in the same place (user, 2026-12-27). No balloon
  shows while something is dragged or while the entry's own menu or window is open.
- **Size** (mockup DECISION "Small windows"). By the window's width the rail is 68px, 56px under
  1440 and 48px under 1152, its buttons 44, 38 and 36px. By the window's height the buttons are
  38px under 760 and 36px under 700, and the space between them shrinks; of the two the smaller
  button counts. Nothing that can be pressed is under 24px. The longest rail (three zones, the
  drawer, and five Favorites, or four in a window under 700px) fits 1024×640. In a window too low
  for it the rail scrolls, without a scrollbar, and the entry with the focus is always in view (user, 2026-12-27). What stands beside the rail (the page, the path, the
  toasts) follows its width from one value.
- **The current place.** Home, a built-in page, the Calendar in either view, Trash, a Favorite and a
  row of the drawer carry the same mark and `aria-current="page"`. Inside a project that lies
  under a Favorite, that Favorite carries a lighter mark, every one of them when several are on the
  path. A closed drawer shows nothing of what is in it (user, 2026-12-25). When the place changes, the mark comes with a short motion,
  the same on every page, and on the first one of a tab only when that is Home; an entry whose list or window is open has the mark's
  look and motion too, without `aria-current` (user, 2026-12-29). The bar at the left edge
  and the dot on the pointer go.
- **Keyboard.** The rail is one Tab stop, a toolbar to assistive technology: `↑` and `↓` move over
  its entries, dotted slots and the drawer's button included, and stop at its ends. The path follows Home, so when
  the rail's stop is Home it comes after the rail by `Tab`, and when the stop lies below, before it. Tab enters at the entry
  that had the focus last on this visit of the page, otherwise at the current place, otherwise at Home. When the
  entry with the focus goes (a Favorite removed, sent away or gone in another tab), the next one in its place has it, else the one
  above; among the Favorites that is what stands at its place now, a dotted slot, the drawer's first one or its button too, never 휴지통; after the drawer's last row the last Favorite shown; and when the page changes with it, the page has it. `Enter` does what a click does, once for a held key.
- **Menus.** The three built-in entries open a menu with Open alone, the Calendar too (user,
  2026-12-26), and a Favorite the project's menu, as [Opening](#item-menus-and-grid-keyboard-from-phase-60)
  says. Elsewhere on the rail a right-click opens nothing, the browser's menu neither (user, 2026-12-29). A menu, the drawer, the chooser and the `+` menu close when the page changes under them,
  by a step back in the history too (Phase 60 mi-40).
- **The marks.** 아이디어 carries the number of ideas (all of them until the 아이디어 phase tells the
  finished ones): none at 0, "99+" from 100, in one quiet look at every number:
  it tells how many are kept and is no alarm (user, 2026-12-31). 캘린더 carries
  the most urgent level of the account (SCHEMA Key Queries, Global urgency): a dot in the colour of
  `near` or `soon`, or a red "!" once something is past. 계정 stands in a ring, dashed for a
  guest, and carries one badge whose drawing names what needs attention: offline (a crossed Wi-Fi, red), the last backup failed (a
  cloud, red) or no backup check in 7 days (a cloud, amber). When the connection and the backup both do, offline shows, since nothing can be saved
  now, and the backup again once back online; the balloon lists both in words. An unstable connection shows nothing (user,
  2026-12-31). Nothing on the rail moves while a backup runs. Each mark is part of its
  entry's name for assistive technology and keeps an edge in forced-colours mode.
- **While a card of a Grid or an item of the Calendar is dragged** the icons stay what they are, and what takes nothing dims
  (the Ideas page's own drags get this with their phase). For a
  task that is the whole rail, for a project on a Grid, moved by pointer, all but the Favorites
  ([Favorites](#favorites-from-phase-70), Dragging). There is no place to delete on the rail. A card
  let go over the rail where nothing takes it goes back to its cell and nothing is written.

### Favorites (from Phase 70)

Real-use DECISION R6, "Sidebar zone B" and "Visual stage bundle 6". A Favorite is a shortcut to an
ordinary Node, which stays in its Grid; the data holds which Nodes and their order (SCHEMA
[Favorites](SCHEMA.md#favorites)), the rest is this section.

**What shows.** Up to five Favorites, four in a window under 700px of height, each as its project's icon
in its colour, without progress, deadline or aging. The others are in the drawer, whose button
is a drawing of two boxes with three dots, without a colour or a number (user, 2027-01-01); its balloon and its name say 즐겨찾기 더 보기 (사이드바-34), without how many (user, 2027-01-01). While there is room, dotted slots show it, two at most (four Favorites: one;
five: none). A new account and the demo have none.
- A Favorite shows only while its project and every project above it are neither in Trash nor in
  the Archive, so one inside a project that is just being sent goes with it at once.
- **The drawer** opens beside its button, on a click or `Enter`: icon and title for each row, the
  current place marked, the same menu, one Tab stop with `↑` and `↓` that starts at the page in view, else at the first row. It shows six rows and a
  half, then scrolls with the cue 아래에 더 있어요, and a long title takes more lines (Task 327). `Esc`, a press outside
  and a change of the page close it, and the focus goes back to the button. The menu of a row opens over the open
  drawer and gives the focus back to the row; when what it opens closes the drawer, as an edit window does, the
  drawer's button has the focus afterwards.
- A click or `Enter` on a Favorite opens its Grid, from the Ideas page after its leave question. The press that opens the drawer finishes
  a time typed beside the path as one that opens a menu does: it is saved, and nothing is asked.

**Adding and removing.**
- **By menu:** a project's menu has 즐겨찾기에 추가 (공통-15) after Edit, or 즐겨찾기에서 제거
  (사이드바-14) when it is one; on its card and on the Favorite itself.
- **By a dotted slot:** the pointer or the focus shows 자주 여는 프로젝트는 즐겨찾기에 고정해 두세요
  (안내-104); a press opens the chooser beside it (user, 2026-12-25), 즐겨찾기에 추가할 프로젝트
  (사이드바-32) over the launcher's search field and [parent list](#launcher-modal--not-a-route-from-phase-61) with its keys. It lists the projects of
  every level that are no Favorites yet; one that is a Favorite is left out, and what is inside it is found by typing. The `›` shows only on a project that holds one that can be chosen. Here a full Grid dims nothing. A choice adds the project and
  closes it; `Esc`, a press outside and a change of the page only close it, and the focus goes back to the slot. When another tab fills its slot the open chooser hangs from the next one, and with none left it closes (Task 333).
- By the menu it comes first, and the others move down one; with all places taken the lowest shown goes to the front of the drawer (user, 2027-01-01).
  By a dotted slot it fills the next free slot, as the last one shown.
- **Writing** is an ordinary write ([Write feel](#write-feel) group 1): the new order shows at once, a
  failure takes it back with its toast (알림-25 to 알림-27), a success says nothing, and there is no Undo.
  One action is one call of `set_favorite()`, which carries a place, so the calls of one account go in turn.
- **Motion** (user, 2027-01-01): an added Favorite grows into its place while the others slide to make room, and a removed
  one shrinks away while they close up, in 0.2s; a refusal the same way back. None at the first drawing, with another page,
  as the window's height changes, and under reduced motion.
- **Trash and Archive** take a project out of the Favorites, with those inside it, in the same save; a refusal brings
  them back, an Undo or a restore does not (user, 2026-12-26).

**A Favorite's own menu** is the project's: Open · Edit · 즐겨찾기에서 제거 ─ Archive · Move to Trash,
without the `⌫`, since `Delete` and `Backspace` do nothing on a Favorite (user, 2026-12-27). A closed
edit window gives the focus back to it.
- **When the project that is sent is on screen, or a project inside it is,** Archive and Move to Trash lead to the
  level above the project that was sent: the Grid it stood in, or Home (user, 2026-12-27). Example: in
  캠핑 › 장비, sending 캠핑 leads to the Grid that held 캠핑. The address of the page in view is
  replaced, so a step back does not return to it; one that was opened on the way, as 캠핑 before 장비, stays in the
  history and shows the unavailable screen (user, 2027-01-01; from Phase 73, for an archive, the reading view). When the server refuses, the card is back in that Grid and the toast says why. Offline nothing is sent
  and the screen stays.

**Dragging.**
- **They make way** (user, 2027-01-01, in place of the line of reordering of 2026-12-27). Where something held would go a place opens and the
  others move aside, in 0.2s, as apps do on a phone; outside the rail they close up. So what shows is what the drop leaves. It holds for a card, a
  Favorite, the rows of the drawer and a move by key alike.
- **What is held stays at the pointer.** On the rail every card goes on as its icon, a task as a circle: it shrinks into it as the pointer comes on
  the rail and grows back beside it, in 0.18s, without that motion under reduced motion. Until then the card lies over the rail, not behind it. One that the Favorites
  cannot take (a task, a Favorite already) is pale there under the pointer that forbids, and let go it goes back to its cell (user, 2027-01-01).
- **A project's card into the Favorites**, on Home and in a Grid, by pointer. The Favorites light up with 즐겨찾기에
  추가 beside them, not for one that is a Favorite already, nor for a card moved by key, which finds no way there. It goes where it is let go (user,
  2026-12-26 and 2026-12-27): between two Favorites, or on a dotted slot as the last. With all places taken the lowest shown goes to the front of the drawer, whose button shows
  while the card is over the Favorites; up to a row under the last one, but never on 휴지통 and what stands beside it, which a low window brings near, it takes the last place shown. The
  project does not move in its Grid. While the pointer is over the rail or the open drawer no cell is a target.
- **Into the drawer** (user, 2027-01-01). Held on the drawer's button, by pointer, a card or a Favorite opens it after 0.1s, so that passing over it does not, and its rows make
  way; let go on the button it comes first in the drawer. The drawer closes as the pointer leaves, and a second after a drop in it, unless a press or a key in it has shown that it is used. The open drawer and the gap before it take
  nothing out, so that a near miss removes nothing.
- **A Favorite**, on every page, and a row of the open drawer. It lifts as a card does (8px with a
  mouse, a hold by touch, which opens its menu when it is let go in place). The built-in entries dim. Outside the rail
  it has a minus at its corner and the words 놓으면 제거 (사이드바-51) beside it (user, 2027-01-01), and letting go there removes it. Let go on the rail outside the Favorites, on 휴지통 too, it goes back to its place: nothing is
  removed and nothing is trashed (user, 2026-12-27). A Favorite never
  moves its project: no cell, card or segment of the path takes it. A press on a Favorite leaves an open drawer open, its click closes it.
  A step back in the history cancels the drag, and a second button does not end it.
- **By keyboard** (user, 2026-12-25): `Space` lifts a Favorite, `↑` and `↓` move it one place and
  stop at the ends, `Space` drops it, `Esc` puts it back. From the last place shown `↓` goes on into the drawer, which
  opens for it without taking the focus; dropped there, its row has the focus; on the way back, and when it is put back, the drawer closes again. The Favorite stands beside its place, with the strip that names the keys: ↑ ↓ 옮기기 · Space 놓기 · Esc 취소 (Grid-31, Grid-32, 공통-27). A screen reader hears its
  title and its place. A press by pointer, another focus or a step back in the history cancels, as for a card.

### Theme window (from Phase 70)

Real-use DECISION P5-1 and "Visual stage bundle 6"; mockup DECISION "Sidebar, Appearance and built-in
cards, bundle 3". 테마 / Appearance on the rail opens a wide dialog over the page.
- **One preview for each visible theme:** a crop of the running app in that theme, the rail and a few
  cards, at 80 % of its real size, with the theme's name under it; the one in use has a ring and 사용 중
  (테마-10). It is a picture file, one for each theme and language, made with the comparison tool from the guest's demo,
  whose projects it first moves to the first cells, since a crop does not reach where they stand: those with a Korean title in the Korean picture, those with an English one in the English (Task 329). One that does not load leaves an empty ground with the name.
- The window is 1180px wide however many themes there are (user, 2026-12-25). In a smaller browser window the
  crops are cut narrower and lower, never scaled, and the window with them: 356px wide, 330 under 1440 and 280 under 1152; 250px high, 178 under 760. It scrolls inside when it must.
- The previews are one Tab stop, which starts on the theme in use; the arrows move over them,
  `↑` and `↓` by a row, stop at the ends and choose nothing, and a click, `Enter` or `Space` chooses. The whole app changes at once and the window stays open.
- The choice stays a device preference, as before (DESIGN_TOKENS, Theme set): a device whose stored
  theme is hidden shows Grid in use and keeps its value until something is chosen.
- `×` (its balloon: 닫기, Esc), `Esc`, a press outside and a change of the page close it; the focus goes back to its button. What a toast opens closes it too.
- 밝게 · 어둡게 · 시스템 are not in it until the link (P5-1, 2026-12-13).

### Bit Detail Popup (Modal — not a route)

- **Trigger:** `?bit=[bitId]` query parameter. Opens from grid or calendar.
- **Unavailable Bit** (stabilization ST31): after the read, a Bit the account
  does not have, or one with `deletedAt` or `archivedAt` set, removes `?bit=`
  with `router.replace` and the popup closes, on every route. The popup never
  closes before its read. A Bit the popup itself moved to Trash that comes
  back on a failed write does not reopen it.
- **Structure (from Phase 68;** mockup DECISION "Grid screens and Bit detail"; real-use
  DECISION "Visual stage bundle 5"). A centered window over a blurred background, in the
  device language, with the focus kept inside it: `Tab` goes round in it, and what the page
  behind does with the focus does not take it away. A menu, the launcher or a toast over it
  can have it.
  - **Head:** first the project that the task is in, to read only: a chip with its icon and its name
    on a pale ground of its colour, the name cut with "…" and a tooltip when it is long, from Phase 76 the whole path in a [balloon](#the-balloon-of-a-chip) in its place (a chip is for a
    task only: a project gets none for the one above it; user, 2026-12-27), and its deadline as the day itself,
    "프로젝트 마감 1월 10일" (할일창-65), always so and without a colour, however near or past it is (user, 2026-12-27, in place
    of "D-7" and the colours of the project's card), without a tooltip (user, 2026-12-27). Without a deadline the chip stands
    alone; an idea has no such line. What stands under it is the task's own (user, 2026-12-27, in place of a bare date
    in the row below, which could not be told from the task's). Then
    the title with the completion circle and the `…` at the height of its first
    line; under it one row: the priority in its colour
    (user, 2026-12-27), the
    task's own deadline, and the ring that shows how many steps are done. There is no icon
    and no description: what is stored of either stays untouched.
  - **Steps:** one list in the user's order, whether a step has a time or not.
  - **The field for a new step** is always the last row. `Enter` adds the step and the
    field stays for the next one. Only `Enter` adds: when the focus leaves the field its text
    stays in it, and it goes with the window, since a half-typed step is not saved (user,
    2026-12-23). The step shows at once and the field is empty for the next one; refused, its
    text comes back when the field is still empty, and a toast names it (offline only when the
    text does not come back). After an
    unknown outcome it does not come back, since the step may be there. A new order waits for
    the steps on their way.
  - The head and the field stay in view; when the steps do not fit, only they scroll, with
    the cue 아래에 더 있어요.
- **Title.** Up to three lines, then "…" at the end of the third, with the whole title in a
  tooltip on the pointer and on keyboard focus, only when it is cut (user, 2026-12-25).
  While it is edited it unfolds and shows whole. It wraps by word, and a word longer than
  the line breaks. At rest it is a button, for a step's title too: a press or `Enter` begins
  the edit. `Enter` ends it, puts no line break in and leaves the focus on the title. It folds
  once the press that left it is over, so that what is pressed does not move under the pointer.
- **Deadline.** The date row of the create and edit windows ([Create and edit
  windows](#create-and-edit-windows-modal--not-a-route-from-phase-65), Fields): the date and
  the time, a `×` on each, and another day keeps the time. Here every choice is saved at
  once, a time when its small window closes and not at each digit. Later than the parent's,
  it asks the deadline question of those windows, and 함께 조정 saves both in one
  call; earlier than some step's, it asks through [the pulling
  window](#the-pulling-window-from-phase-68), but not about a time that is saved as the window closes.
  A yes about the project's deadline holds for that project alone (Phase 68 mi-10). As in an edit window, such a save
  reads the account again first. When the task is by then in another project that is due earlier than the date, nothing is
  sent and the question comes again for that one, or a toast tells it when the window is closed, another question
  is open or the task is becoming a project. When the account cannot be read, or the task is gone, nothing is sent and a toast tells it.
  The chosen date shows in the window meanwhile. A newer date sent before the read is over, the stored date chosen again, a change of
  the date after the window was closed, or Trash from this window ends that save; a time saved as the window closes, and
  a promotion, wait for it.
- **A step's date and time** (user, 2026-11-26 and 2026-12-25; proposal
  `#/options/b5-step-a`). A step without a date has a calendar button at the right end of its
  row, before the reorder button; a finished one has none. With a date the button is gone
  and the date stands under the title as a pill with a `×`, and beside it the time with its
  own, or 시간 (만들기-89) while there is none. What is pressed opens the small window of the date or the time
    under it or, with no room there, beside the window, and else above it (user, 2026-12-27), never over the head; with
    room on no side it scrolls inside. It follows its button as the list scrolls. The rules are those of the deadline
    row above.
  - **A step's place** (user, 2026-12-27, in place of "a date does not move the step"). A date or a time chosen
    here puts the step in its place by time: right after the last step that is not later than it, or, when all are
    later, right before the first of them. Compared are the steps with a date, finished ones too, a day without a
    time as its end (user, 2026-12-27); the others stay where they stand. It does not move when
    no other step has a date, when the nearest dated step above it, if any, is not later and the nearest dated one below
    it, if any, not earlier, or when a date or a time is cleared. So of 27일 and 31일 a new 29일 stands right
    under 27일, and in a list mixed by hand as 31, 25, 27 under 27일, the rest untouched.
    Afterwards it can be moved anywhere: a move never changes a date, and nothing stops it.
  - **Until Phase 75** the date is saved first and the order after it, two calls (PLANNING_STANDARD §6). The order goes only once the
    date is known to be saved by its answer, not after an unknown one, also when a later read finds it saved; when the order
    fails the date stays, and the step where it was, and a toast says so. From Phase 71 one call can carry both (SCHEMA
    Hook 3, "A step's place with its date"; user, 2026-12-27).
  - **From Phase 75** the date and the place go in that one call, and both are saved or neither (user, 2026-12-27 and 2026-12-31).
    - Whenever the row must not move, as below (a small window or a question open, a drag, a title being typed, a press in progress), the date waits with its place and
      shows as chosen meanwhile. A date for which no row moves goes at once, unless another date of the task waits, or a date, a delete or an order of its steps has no answer yet; a cleared one always does. Before the task goes to Trash or becomes a project, what waits goes without its place. Closing this window, in any way, saves what waits; with the browser's tab closed meanwhile it
      is not saved (user, 2026-12-31).
    - The neighbour is chosen as the call goes out, once every delete, new step and earlier place of the task has ended. Of several that waited each has a call of its own, in the order they were chosen, and those that still wait count as undated.
    - One choice waits for each step: a newer date or a clear takes its place. A date chosen where the task's window is not open, as by a drop on the Calendar, goes the same way.
    - A step moved by hand after its date was chosen stays where it was put, and the date goes without a place. A new step takes its number only once a place on its way has settled.
    - Refused, the date and the place go back together with one toast; after an unknown outcome one verdict covers both. A failed order has no toast of its own any more.
  - After a date the focus is on the step's 시간 or its time at once, whether the row moves or not, so that a time can
    follow; when the date is not saved and the 시간 goes with it, on the calendar button
    (a finished step's title). The moved row stays in view; it slides to its place (at once under reduced motion) and is marked for a moment
    (user, 2026-12-27). If the steps were reordered by hand meanwhile, no order is sent; during a
    drag it waits for the drop (user, 2026-12-27), and so it does while a step's small window or its question is open or a
    step's title is being typed, or a press is in progress, so that no row moves under what the user does; steps that waited together are placed
    in the order they were chosen, until Phase 75 by one order, from then on each by its own call (user, 2026-12-27). It goes also when the window has closed meanwhile. If the user has scrolled or gone elsewhere, neither the list nor the focus follows.
  - Not placed by this rule: steps that are pulled along with an earlier deadline keep their order, and a step dated
    by a drop on the Calendar keeps its place until Phase 75, and takes it by this rule from then on, by the same queue.
  - Later than the task's deadline, it asks whether to move that too, a time once its window
    closes, and yes saves both in one call, as a drop on the Calendar does; 취소 takes back
    what was chosen. For a task without a deadline it asks nothing. The question is the
    deadline question's part; it says "단계 '{이름}'의 날짜가 할 일 '{이름}'의 마감일보다 늦어요." (할일창-70), since a step has a date and no deadline, and asks about the task's (할일창-75).
  - A date that passes the project's deadline too cannot be saved (SCHEMA Hook 2, scenario
    3): nothing is asked and nothing is sent, and a line under the step says why until the
    next choice (할일창-69, on the same day with the time, 할일창-71; user, 2026-12-25 and 2026-12-27). It also goes when a
    deadline has moved so that the date would be accepted (user, 2026-12-27).
- **Nothing is cut without a word.** Over 200 characters a title or a step keeps what was
  typed, is not saved, and a line says why (만들기-34).
- **Close:** Click outside, press ESC, or browser back (removes `?bit` param).
- **Keys** (Phase 60): `Enter` or `Space` held on a button or a step's checkbox
  acts once. `Esc` in the field for a new step or in a step's title drops what was
  typed there and leaves the focus in that field or on that title; with nothing typed in the
  field for a new step it closes the window (user, 2026-12-26). An `Esc` that ends a Hangul
  composition ends nothing else. The window's title being typed, and a time in its open small
  window, is saved however the window closes (`Esc`, a click
  outside, Back), as when the field loses the focus; not when the Bit went away
  meanwhile (user, 2026-12-23). A half-typed step is not. A refused save, offline
  included, leaves the text in the open field, a step's title too, to be sent when
  the field is left again (the title also when the window
  closes); refused as it closes, its toast says so and the text is gone, and so is a title over
  its limit, or a step's title still in its field when the window closes by a step back or
  another tab deletes the step. A save
  with an unknown outcome is not sent again. A field that is left as it was writes nothing.
- **Focus** (from Phase 68). The window takes the focus however it was opened. Closed, it
  gives it back to the card it was
  opened from, by a click too, also when the launcher or the idea window was open over it
  meanwhile; opened by its address over its Grid, to the task's card. A task that is no longer
  available leaves no wish for the focus behind. A step that is deleted passes the focus on to
  the next step's title, or to the field for a new one.
- **Moving a step.** By mouse and by touch (held for a quarter of a second) at its reorder
  button, by key with `Space` or `Enter` there. A screen reader hears its title and its place in the list. A drag that
  `Esc` cancels leaves no click behind.
- **Scratch exception (Phase 41, H21):** for an Inbox-parented Bit the window's
  `…` menu is not shown, nor before the parent is read. Scratch Trash goes only through the Inbox
  Trash Scratch flow.
- **Promote to Node** (P2, Phase 55): runs for an ordinary Bit whose title
  fits the Node limit (100) and whose parent is below level 2, with or
  without Chunks; a Bit without Chunks becomes an empty Node in the same cell
  (SCHEMA Hook 9). The client condition "the Bit has Chunks" is dropped. The window's `…` menu holds Promote to Node ─ Move to Trash, and
  Promote shows dimmed with its reason instead of hidden
  ([Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60)). A
  description that is stored goes with the task, without a question (user, 2026-12-25);
  Move to Trash follows [Move to Trash and Undo](#move-to-trash-and-undo-from-phase-60).

### Calendar (from Phases 75 and 76)

Real-use DECISION "Visual stage bundle 7"; mockup DECISION "Calendar Pool", "Calendar card menu and creating from Calendar", "Calendar Pool v3 and Calendar Ink" and "Calendar
weekly view"; Korean-first DECISION "Calendar design two" and "Chosen on the drawings" (1). What is in it: SCHEMA [Key Queries](SCHEMA.md#key-queries), All calendar items and Left list. Looks: DESIGN_TOKENS
[Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phase 76)". Grid is no schedule: the Calendar shows the days that projects, tasks and steps are due, without hours to fill.

Phase 75 brings the rules, on today's screens: [What a drop does](#what-a-drop-does), [Clearing a date](#clearing-a-date), weeks from Sunday, the order of the left list and what is not in it, and that no
press on a narrow month can change a day it was not meant for. Phase 76 brings everything else here. In the examples 사이트 개편 is a project on Home, 홈페이지 문구 쓰기 a task in it, 후기 3개 고르기 a step of that task.

**The head.** At the left the title, in the middle 주간 · 월간, at the right ‹, 오늘, ›. The title is the month, "2026년 11월"; a week that lies in two months names both, "2026년 11월 – 12월", over a new year "2026년 12월 – 2027년
1월" (user, 2026-12-27). Each button has a balloon with its name and its key.
- **Keys** (user, 2026-12-06): `T` today, `←` and `→` the week or month before and after, `W` and `M` the two views, `/` the search of the left list, which opens when it is closed. They do nothing in a text field, with a modifier, during
  a drag, or while a menu or a dialog layer is open; `←` and `→` move inside the days or the left list when the focus is there. The button of a pressed key looks pressed for a moment.
- The two views keep the time that is looked at: from a week to the month that holds most of its days, and back to that week while the month is the same; to another month's first week, or today's when it holds today. A week opened from a
  month and not turned goes back to that month, whichever holds most of its days (user, 2027-01-01). What was looked at stays until the app is loaded again, which begins with today. The sidebar opens the week.
- After midnight today's marks and the line of the present time move by themselves.

**A week** has seven days from Sunday, and no hours.
- **Today** is three times as wide as another day, has a strong frame and a circle around its number. In a week without today all seven are of one width (user, 2026-12-27). A press on the head of a day gives that day the
  width and a second press takes it back; the frame and the circle stay today's.
- **Inside a day** what has no time comes first, then what has one, by time, each with its time above it, "오후 3시". When both are there, the first ones stand in a pale box headed 종일; alone they have no box. Equal ones: projects, tasks,
  steps, then by the order of the left list; an item that was just dropped takes this place too (user, 2027-01-01, in place of "at the end of the group", mockup DECISION 2026-11-15).
- **The present time** is a thin line with 현재 오후 2:15 between what is past and what is to come, in today's column, only when something there has a time.
- An empty day says 여기로 끌어 오세요. A day that is too full scrolls inside, with 아래에 더 있어요.

**A month** draws whole weeks from Sunday; the days of its neighbours are paler and show their items too. A day shows up to three items, each in one line and with its name, what has no time first; the others are "+2". In a low window it shows as many as
fit. A cell never scrolls and nothing in it reaches over its edge. Items with a time begin with it; there is no box and no line of the present time.
- **"+n"** opens the list of that day beside the cell, built as a day of the week. It is there to read and to open from; nothing is dragged in it. `Esc`, `×` and a press outside close it.

**The cards.** The row card that the Ideas page's map takes too in its phase (DECISION R15).
- **A task:** over its title the [chip](#the-balloon-of-a-chip) of the project it is in, then its circle, its title and the mark of its deadline (D-5, D-DAY, 마감지남; SCHEMA Deadline urgency). The circle finishes and reopens it as on a Grid's card. A finished task stays on its day, struck
  through and without a mark. Aging is not shown. When the card is too narrow for the circle, three letters and the mark, the mark goes to a line of its own.
- **A project:** its icon in its colour, its title, the mark. It has no chip (user, 2026-12-27). One in which everything is done has no mark.
- **A step** has to read as a part of its task and never as a task (user, 2027-01-01): the chip of the project, the task's circle and name, both pale, and below them, at the end of a line that comes down from that circle, the step with a
  **small circle**, its title and its mark. The pale circle is a sign and cannot be pressed; the small one finishes the step alone. Its pressable area is at least 24px.
- **In the month's one line** a task has the chip's icon alone between its circle and its title, a step its small circle with a short line before it, and no mark but a project's.

**Opening and the menu.** A click or `Enter` opens: a task its window, a step that window with the focus on the step, both over the Calendar, in the month too (until Phase 76 the month goes to the item's Grid). A **project** opens in the left list, which goes into it, and
opens when it is closed; the Calendar never leads to a Grid by it. The menu comes by right-click, `…`, the menu keys and a hold, on the cards of the days, of a day's list and of the left list, as [Item menus](#item-menus-and-grid-keyboard-from-phase-60) says, with fewer rows, since the Calendar is about when:

| Item | Rows |
|---|---|
| Task | 열기 · 수정 · 완료로 표시 (완료 취소) · 마감 지우기 ─ 휴지통으로 이동 |
| Project | 열기 · 수정 · 마감 지우기 ─ 휴지통으로 이동 |
| Step | 열기 · 완료로 표시 (완료 취소) · 날짜 지우기 |

- 마감 지우기 and 날짜 지우기 are absent on an item without a date. There is no 프로젝트로 올리기, 즐겨찾기 or 아카이브. `Delete` and `Backspace` do nothing here and the menu shows no `⌫`: on a calendar they could as well mean the date.
- A card has no `×`, and the left list no bin.

**The left list** holds what can be given a day. It has no title; at the top the button that closes it, the search, and the places as pills.
- **마감지남** (user, 2026-12-27): the projects and tasks past their deadline, with their number and the red "!" of the sidebar, in the week and the month; without any there is no such group. A row has its day in place of the mark. More than five scroll inside. It can be folded, and it is the same
  wherever the list has gone into.
- **프로젝트:** the projects of Home. A press goes into one: its projects and then its tasks open right under it, its neighbours stay, and the places above fold into the pills, 홈 › 사이트 개편, each of which leads back. 할 일 folds meanwhile.
- **할 일** with the number of the open ones: every open task of the account but those in 마감지남. At its right 완료 보기 with the number of finished ones, when there are any; pressed, they stand at the end.
- **The steps of a task** are folded away (user, 2026-12-31). A task with open steps has an arrow at the end of its title's line, after the mark (user, 2027-01-01); it shows them as rows that hang on a line under the card, each with its small circle and its mark, and each can be dragged.
- The groups share the height and scroll each by itself, with 아래에 더 있어요.
- **Search** finds projects, tasks and steps in one list, projects first; finished ones too, whatever 완료 보기 says, and no ideas. A step's match hangs under its task's card as above. The found letters are marked. Nothing found: 일치하는 결과가 없어요 with what is looked at, and a button that clears it.
- **The device remembers** that it is closed and that finished ones are shown (CLAUDE.md Rule 1: device preferences); not one that a narrow window closed, and not the place or the search, which last as long as the page.
- Closed, it leaves the screen, and [왼쪽 목록] stands at the left of the head, with the red "!" when something is past.

#### The balloon of a chip

One part with the chip (user, 2026-12-27): on the pointer, and when the card or row is reached by key, the whole path of where the item is, "홈 › 사이트 개편", for a step its task's name as well. By touch there is none.
- On the chip in a day, a day's list, the left list and the search; on a project's card in a day, a day's list, the month and the search, whose place nothing else tells ("홈" for one on Home); on the whole line of a task or a step in the month.
- It stands over what is in a day, at the right of the chip in the left list, at its left at the end of a row.
- **The launcher's results** (from Phase 76): a task's and a step's row has the chip at its right end in place of the path; a project's and an idea's keep the path as text. **The task window's chip** has the same balloon in place of the one that says a cut name.
- The part is built by the first of Phase 73 and Phase 76. The other uses it as it is; the second line and the look without a colour are the Archive's.

#### Dragging and moving by key

- What is dragged floats under the pointer, upright, over everything, and leaves a pale empty place; the day under the pointer is tinted as a whole, the mark changes after the drop. What takes nothing dims, the rail as [Sidebar](#sidebar-from-phase-70) says.
- **Where it lands:** on the day, or the left list, that shows under the pointer; beside them nothing happens (user, 2026-12-26). The days of the neighbouring months take it too. Nothing turns the week or the month during a drag. Nothing is dragged out of a day's list, and a Favorite let go on a day gives it no date: it leaves the Favorites, as anywhere outside the rail ([Favorites](#favorites-from-phase-70), Dragging; user, 2027-01-02).
- **An item can be on screen several times** (on its day, in 마감지남, in its project): each is dragged as its own, and only one that came from a day can lose its date.
- **By key:** `Space` lifts the focused card. In a week `←` and `→` move it a day, in a month the four arrows, and it stops at the edge of what is shown; one from the left list starts at today, or at the first day shown. `Space`, `Enter` or `Tab` puts it down, `Esc` and everything else that ends a drag on a Grid takes it back. The strip of
  keys stands below. A held key lifts and drops nothing twice (Phase 60 mi-16). Each step is spoken with the title and the day, in the device's language.
- After a drop the focus is on the item where it then is.

#### What a drop does

One rule for the pointer and the keys (from Phase 75). Let go on its own day, nothing is written.

| Dropped | On a day |
|---|---|
| Any item with a time | keeps its time on the new day (user, 2026-12-26) |
| Any item without one | the day, all day (until Phase 75 a task and a step got its first minute) |
| A project | its parent's deadline is not looked at (user, 2026-12-24) |
| A task later than its project's deadline | [the deadline question](#create-and-edit-windows-modal--not-a-route-from-phase-65) in its words, 취소 · 함께 조정; yes saves both in one call |
| A step later than its task's deadline | the question about a step's date (할일창-70, 75); yes saves both in one call |
| A step later than its task's deadline and its project's too | nothing is saved, and a toast says why: "프로젝트 마감보다 늦어 '{이름}'의 날짜를 옮기지 못했어요" |
| A project or a task earlier than something inside | [the pulling window](#the-pulling-window-from-phase-68); its answer goes in the same call |
| A step | takes its place by time in its task, in the same call as its date ([A step's place](#bit-detail-popup-modal--not-a-route)) |

- **All day ends later than a time:** a task without a time, dropped on the very day its project is due at 15:00, is later than it and asks, as the create window does, and so is a step without a time on the day its task is due at a time (user, 2027-01-01).
- When both are needed, the question about the parent comes first. Until the answer the item stands where it was; 취소 leaves it there. The question closes with the press, not with the server's answer (Phase 67 mi-20), and draws its last words while it goes (Phase 60 mi-24).
- From the answer on the item stands on its new day, also while the account is read and while a step's date waits for its place. Dropped back on the day it has stored, or on the left list when it has none, what waits is taken back.
- A step back or forward in the history takes an open question away, and nothing is written. After a question the focus is on the card that was dragged, or on the item on its day.
- A save that moves the parent's deadline reads the account again first, as in the edit window ([Editing](#create-and-edit-windows-modal--not-a-route-from-phase-65)): with a newer deadline the question comes again, and when the item is gone nothing is sent.
- A card of a day let go on the left list, wherever in it, loses its date, as by its menu. One that came from the list keeps it (user, 2026-12-26).

#### Clearing a date

마감 지우기, 날짜 지우기 and a drop on the left list clear the date at once and ask nothing. Once the server has confirmed it a toast tells it, with 되돌리기 (use 5 of [Toasts](#toasts)): "'{이름}'의 마감을 지웠어요", for a step "'{이름}'의 날짜를 지웠어요".
- **되돌리기** brings back the day, with its time when it had one. It moves no step, pulls nothing along and asks nothing. An item that was given a date meanwhile, on another device too, keeps that one: the account is read again before anything is sent. From the press on a task or a step stands on its day of the Calendar again, a project once it is sent (Phase 75 Task 365). Cleared, dated, trashed or gone meanwhile, nothing is sent and the toast goes.
- **It can be refused** (user, 2026-12-31): a date may be later than its parent's, when the parent's was moved and the item was left, and the server compares again when it comes back; a project is not held to the one above it, as by a drop. The toast says why: "프로젝트 마감보다 늦어 '{이름}'의 마감을 되돌리지 못했어요", for a step "할 일 마감보다 늦어 '{이름}'의
  날짜를 되돌리지 못했어요". Any other failure: "'{이름}'의 마감을 되돌리지 못했어요" (a step: 날짜를), with 재시도 as [Move to Trash](#move-to-trash-and-undo-from-phase-60) has it.

#### Creating from a day

- On the pointer the empty part of a day shows a pale `+`. A press there opens the [create window](#create-and-edit-windows-modal--not-a-route-from-phase-65) for a task with that day, all day, and no parent, the focus in its parent field; whatever the left list has gone into (user, 2026-11-15 and 2026-11-30). In the month too, where the list of a day now opens by its "+n" alone.
- Right-click, a hold and the menu keys open "11월 27일에 할 일 추가" · "11월 27일에 프로젝트 추가".
- The sidebar's `+` and the launcher fill in no day.

#### Keys, focus and a narrow window

- **The days** are one Tab stop, a grid to assistive technology, whose days say their date and how many items they have. In a week `←` and `→` move between the days, in a month the four arrows. `Enter` on a day with items goes into them and `Esc` comes back to the day; `↑` and `↓` move over them, "+n" included; on an empty day `Enter` opens the create window. The menu keys work on a day and on an item.
- **The left list:** `Tab` goes from the search to the pills, 마감지남, 프로젝트 and 할 일, each one stop. Inside `↑` and `↓` move; on a project `→` unfolds and `←` folds, `Enter` goes in; on a task with steps `→` and `←` show and hide them.
- **The task window closed** gives the focus back to the card it was opened from; opened by its address, to the item on its day, else to that day, else to 오늘 (Phase 68 MI-1).
- **Narrow** (user, 2026-12-10), by the width of the Calendar's own area. First, when another day would be under 140px, the list goes from 320 to 240px and today from three to two times a day. When another day would still be under 125px, the list starts closed and [왼쪽 목록] opens it as a drawer over the days, which `Esc`, its button or a press outside
  close and which steps aside as soon as something is dragged out of it. The head of a narrow day says how many items it has by the number alone.
- Toasts stand at the top left of the days, not over the left list.
- Before the account's items are read nothing is said to be empty. The tab's title is 캘린더 in the device's language.

### Route: `/calendar/weekly` (Calendar:Weekly)

Until Phase 76, with the rules of Phase 75; from then the [Calendar](#calendar-from-phases-75-and-76).

- **Structure:** Two-panel layout. Left panel + right schedule area. Sidebar on left.
- **Header (Batch 2):** Weekly and Monthly share a calendar view header. Header contains title + muted subtitle, Weekly/Monthly view switch, previous/today/next navigation, and consistent focus-visible styling. Day/Year controls are not introduced unless future scope adds those views.
- **Left panel — Node Pool (top, larger section):**
  - Level 0 Nodes shown as icons only (hover for title tooltip). A
    level 0 Node with a deadline is on its day in both views and counts for the
    Calendar's dot (user, 2026-12-25; from Phase 67).
  - Click a Node → drill down to show sub-Nodes (with `>` chevron) and Bits inside.
  - Back arrow (`<`) to navigate up.
  - Search input within pool.
  - Both Nodes and Bits are draggable to the schedule.
- **Left panel — Items Pool (bottom, smaller section):**
  - Merged pool of all Bits and Chunks across the project.
  - From Phase 75 (Task 361) in the order of the left list (SCHEMA Key Queries, Left list): the tasks past their deadline, the other open ones, the finished, each with its open steps after it; a finished step only in a search. No idea and no built-in Node in either pool. In a project the Node pool shows its projects by row and column, then its tasks in the same order. When the open project is gone it shows the nearest one above that is there.
  - Scrollable with search input.
- **Right — Weekly Schedule:**
  - 7 vertical day columns (Sun–Sat), tall and scrollable.
  - "Drop items here" placeholder in empty columns.
  - Drag item from pool to day column → sets deadline to that day ("on a day"). An item keeps the time it has, and on its own day nothing is written (user, 2026-12-26). One without a time gets the day, all day, and a Chunk later than its Bit's deadline and its Node's too goes back with a toast (from Phase 75: [What a drop does](#what-a-drop-does), with its questions).
  - **1 item in a day:** Standard Bit component.
  - **2+ items:** Compact list (colored left border, title, time on right, date badge in corner).
  - **No-time items** at the top of the day column. Timed items below, sorted earliest→latest; equal ones as the [Calendar](#calendar-from-phases-75-and-76) says.
  - **Overflow:** "+N more" indicator. Click → column expands vertically with vignette effect, hiding adjacent columns.
  - **Collapse expanded:** ESC key or click any area in the column except on Bits.
- **Unschedule:** Drag item from its day to a pool, or ✗ button on hover. Clears deadline. An item dragged from a pool and let go on a pool keeps its date (user, 2026-12-26).
- **Where a drop lands** (weekly and monthly; user, 2026-12-26): on the day or the pool that shows under the pointer; beside them all nothing happens. A card cannot be moved by key here until Phase 76: lifted and put down, it stays.
- **Batch 2 visual contract:** Day columns consume calendar theme variables for background, border, radius, and shadow. Existing expandable-column behavior, DnD, unschedule actions, and item interactions are preserved.

### Route: `/calendar/monthly` (Calendar:Monthly)

Until Phase 76, with the rules of Phase 75; from then the [Calendar](#calendar-from-phases-75-and-76).

- **Structure:** Two-panel layout. Same left panel as Weekly. Right = calendar grid. Sidebar on left.
- **Header (Batch 2):** Same shared calendar view header as Weekly. Month title and year subtitle are displayed separately.
- **Left panel:** Identical to Weekly — Node Pool (top) + Items Pool (bottom). Same drill-down, search, and drag behavior.
- **Right — Monthly Grid:**
  - Standard calendar grid: 7 columns (Sun–Sat), rows for weeks of the month.
  - Batch 2 visual target uses tight `gap-px` calendar grid lines instead of separated card gaps.
  - Weekday header uses a theme-aware header background.
  - Date cells consume calendar theme variables for background, border, radius, and shadow.
  - Today is shown as a circular date badge.
  - The days of the neighbouring months that complete the first and the last week show their items too (user, 2026-12-26).
  - First-of-month labels use `MMM d` format (for example, `May 1`); other days use day number only.
  - Items appear as compact Node tiles and Bit/Chunk dots on date cells with parent color indicators. Of a day's items its foot shows as many as fit, four at most, projects first, and "+N" counts the others; nothing reaches over the day's edge (Phase 75, Task 360).
  - During a drag the month does not scroll by itself; a week out of sight is reached with the wheel, by touch not in the same drag (user, 2027-01-01).
  - Drag items from pools to date cells (same deadline-setting behavior as Weekly).
  - Click a date cell → popover showing all items scheduled for that day in a list view. Items in the popover are clickable → navigates to item's grid location.
  - Popup item controls must have visible `focus-visible` styling.

### Route: `/trash` (Trash Zone)

Until Phase 74; from then the [Trash screen](#trash-screen-from-phase-74).

- **Structure:** List view with sidebar. No grid.
- **Grouped view:** A deleted Node appears as a single entry with child count indicator (e.g., "Work — 3 Nodes, 8 Bits"). Click to expand and reveal children.
- **Per-item actions:** Restore, Delete permanently.
- **Global actions:** "Empty trash" button to permanently delete all.
- **Retention label:** Each item shows "X days until permanent deletion" based on `deletedAt` + 30 days.
- **Restore behavior:** Returns to original parent grid. BFS nearest-empty-cell if original position occupied. Auto-restores parent chain if parent was also trashed. From Phase 69 those parents come back alone, without what else they hold, and an item that was in the Archive goes back there and takes no cell (SCHEMA Hook 5).
- **What a trashed Node leaves behind** (from Phase 69): a project archived on its own is not in Trash with it; it stays in the Archive, also when the Node is deleted for good (SCHEMA Hooks 4 and 6).
- **From Phase 60:** the Delete permanently and Empty trash confirmations keep
  focus on Cancel and fill their danger button red (the alert part), with
  their copy from the resources (the body 메뉴-15 for a Node, 휴지통-12 for a
  Bit, 휴지통-13 for a Scratch, which its parent, the Inbox Node, tells from a
  Bit; 메뉴-17, 18, 19, 20). A body shows the words for what goes in bold:
  프로젝트; 할 일 and 단계; 아이디어 and 줄 (project; task and steps; idea and
  rows; user, 2026-12-23). They speak the device's language, while the buttons that
  open them stay English until the screen is redrawn; the `Enter` that opened one
  answers nothing while it is held. The Trash item menu (Restore ─ Delete
  permanently) is built in Phase 60 and mounted by the Trash screen phase.

### Trash screen (from Phase 74)

Real-use DECISION "Trash" (T-1 to T-3) and "Visual stage bundle 8"; mockup DECISION "Trash, bundle 9". What is in it: SCHEMA
[Key Queries](SCHEMA.md#key-queries), Trashed items. Looks: DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phases 73 and 74)". The screen speaks the device's language.

**Two columns.** The left one is 456px wide, 360 under 1440 and 300 under 1152; the right one takes the rest, its content up to 880px.

**The left column:** the title 휴지통 with the number of rows, "1 / 9" while searching; 30일이 지나면 영구 삭제돼요; the search; 최신순 ·
오래된순; 휴지통 비우기; the list.
- The list mixes projects, tasks and ideas by the time they were deleted. It is the newest first each time the page opens, with the top row
  selected. It scrolls inside the column, with the cue 아래에 더 있어요.
- A row shows the project's icon, a task's circle or an idea's note, the title, the deadline as plain grey text, the number of items inside
  or of an idea's rows, and the days left: 1 to 3 days in red text, the last day 오늘 삭제 예정 on red. A project that came from the Archive
  has the tag 아카이브.
- The days left and 영구 삭제일 name the day on which the item really goes (user, 2027-01-01): 30 days after 삭제일, but for a project that holds a
  task deleted later than it, directly inside, 30 days after that task, since the project waits for it (SCHEMA Key Queries, Trashed items; Hook 6). So 이사 with
  2 days of its own and 메모, deleted today, says 30일 남음, and 메모 inside says the same. 삭제일 and the order stay those of the item itself.
- The number of items counts everything inside in Trash, what was deleted earlier too; steps are not counted.
- Empty: one box, 휴지통이 비었어요, without search, sort and 휴지통 비우기.

**The right column** is the selected item: its kind with the number inside, its title, 위치, 삭제일, 영구 삭제일, 복원, 영구 삭제, and below everything
in it.
- **위치** of a task is its project's chip with the balloon ([Archive screen](#archive-screen-from-phase-73), The chip); of a project
  and an idea the path as text: "홈 › 사이트 개편", "아이디어", "아카이브" for a project that came from there, "아카이브 › {이름}" for an item whose
  project is in the Archive. It is the path as it is now. The chip has no second line in its balloon here, since a restore puts the task into that project wherever it is.
- **The tree** shows every depth, closed at first; one button opens or closes all (모두 펼치기, 모두 접기), and each project its own. A task
  shows its steps and an idea its rows, to read only.
- Every row of the tree has 복원, shown on the pointer, on focus and while it runs. What was deleted earlier on its own is a faint row with 먼저 삭제함 ·
  {n}일 남음: a restore of the project above leaves it in Trash, its own brings the projects above with it.

**Search** finds titles of projects, tasks and ideas at every depth; steps and rows are not searched (the Archive finds steps). A row found by something
inside shows "↳ {이름}"; selected, its tree is open down to every match, which is marked. Nothing found: 일치하는 결과가 없어요. The search and the sort
end with the page.

**Restore** asks nothing. It is server-confirmed: the icon of the pressed button becomes the loader. Then the toast of [Restore toasts](#restore-toasts-from-phase-73)
shows, and the next row is selected, the previous one at the end; after a restore from the tree, the first item that became a row of its own, or the next row when
none did.

**영구 삭제 and 휴지통 비우기** ask first, with the focus on 취소, in the [question window](#question-windows-from-phase-74). While a search is active the second question adds 검색에 보이는 {n}개만이
아니라 {n}개 모두 삭제돼요. (휴지통-55).
- Done: 휴지통-14 or 휴지통-57. Not done: 휴지통-123 or 휴지통-58, without 재시도.
- What is deleted for good closes every toast that offers to bring it back or to send it there again (Phase 69 mi-1).
- After 휴지통 비우기 the account is read again, so that a second tab that finds the Trash empty already shows it empty (Phase 69 mi-2).

**A lost answer** of a restore, a delete or 휴지통 비우기 follows the store's verdict: done counts as done, not done as a failure, and when it is not known nothing is said
([Write feel](#write-feel); Phase 68 MI-5). Offline nothing is sent, the offline toast shows, and the row and its buttons stay.

**Keyboard.** `Tab` goes: search, sort, 휴지통 비우기, the list, 복원, 영구 삭제, 모두 펼치기, the tree.
- The list is one stop: `↑` and `↓` move the selection, `Home` and `End` to its ends, the menu key and `Shift+F10` open the item's menu
  (복원 ─ 영구 삭제), as a right-click and the row's `…` do.
- The tree is one stop: `↑` and `↓` over its rows, `→` opens or goes to the first one inside, `←` closes or goes to the one above, `Tab` to the 복원 of that row.
- After a restore or a delete the focus is on the newly selected row, or on the title when the list is empty (Phase 60 mi-32). A held `Enter` opens and closes nothing twice (mi-29).
- Buttons are named with their item ("'{이름}' 복원").

### Launcher (Modal — not a route, from Phase 61)

Real-use DECISION P3 (P3-1 to P3-6), P4-5 and "Visual stage bundle 3"; mockup
DECISION "Command input, parent picker and create dialog, bundle 5" and "⌘K /
Search renamed"; Korean-first DECISION round ③ (the hints). Looks:
DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
"Parts (Phase 61)". One window finds, opens and creates; on screen it is
런처 / Launcher. It replaced the Search overlay and the command palette
(Task 292).

**Opening and closing.**
- `Cmd+K` (`Ctrl+K`) on any page, or the sidebar's magnifier button. An open
  menu or small popover closes first (an item's menu, the `+` menu, a date
  picker). `Cmd+K` does nothing while something is
  dragged, on the Ideas page too, or while a modal dialog or a blocking screen
  is open: a create, edit, account, backup or, from Phase 70, theme dialog, a question, the idea
  window, the restoring and narrow-window screens, the deletion-grace dialog
  (Phase 60 mi-17). A task window is not one of them: the launcher opens above
  it.
- It stands near the top of the window, centred, 640px wide, with no veil: the
  page behind stays visible. The input has the focus.
- `Esc` closes it, and so does a press outside, which does nothing else. With
  a chip and an empty input, `Esc` and `Backspace` remove the last chip
  instead (P3-6). What was typed is not kept and nothing is asked. Closed
  without opening anything, it gives the focus back to what had it, the task
  window under it included (Phase 60 mi-14). What the page itself would focus
  while the launcher is open (a row that was added, an editor that closed) gets
  it then when what had it is gone; the typing stays in the launcher.
- A question of the page that comes while it is open (a deadline conflict after a
  late answer, the leave question after 열기 on a toast, an idea removed
  elsewhere) closes it, since it would lie under it; the keys that answer it
  do nothing for the first half second. Once the question is answered, the focus goes back as above.
- Its targets belong to the page it was opened on, so it closes, making nothing,
  when that page changes under it (a step back in the history, 열기 on a toast)
  or its Grid becomes unavailable. A change of the path or of `?bit=` counts, so
  a step back that takes away the task window under it closes it too.
- A held key acts once, `↑` and `↓` aside, and the `Enter` that opened a window
  never submits it.
- The digits are text; `1` and `2` are no shortcuts any more (P3-5).

**Empty input** (P3-1): the group 동작 with 아이디어 추가 (selected),
프로젝트 추가 and 할 일 추가, then 최근 with the 5 most recently edited
projects, tasks and ideas (SCHEMA Key Queries, Recently edited). Steps are not
in it: they store no edit time (user, 2026-12-24).

**Typing** (P3-2, P3-3): the groups 동작 → 프로젝트 → 할 일 → 단계 → 아이디어,
each with up to 5 rows and then "{종류} {n}개 더 보기" (런처-37), which shows the
rest of that group in place; order inside a group: SCHEMA Key Queries, Text
search. An action joins 동작 when its name contains the query. Spaces do not count, in titles and in names: 할일 finds 할 일 추가 and 우유사기 finds 우유 사기; in each group the titles that hold the text as it was typed come first (user, 2026-12-24). The matched
letters are marked. The rows always belong to the text in the input: `Enter`
acts on nothing that was found for an earlier text. After the results always come three rows: "'{이름}'
아이디어로 추가", "… 프로젝트로 추가", "… 할 일로 추가" (안내-3 to 안내-5),
the query being the title; with no result, 찾는 항목이 없어요 (안내-73) stands
above them. Selected at first: the first result, otherwise the first action
that matches, otherwise the first add row. A list longer than the window
scrolls inside with the cue 아래에 더 있어요 (공통-23).

**Rows.** A result shows its icon, its title and, at the right end, its path
without the item itself: 홈 for a project on Home, 아이디어 for an idea, a
step's path ending in its task; from four levels on, "… › " and the last two. From Phase 76 a task's and a step's row, in 최근 too (user, 2027-01-01),
has its project's chip there instead, with the whole path in a [balloon](#the-balloon-of-a-chip).
`↑` and `↓` move the selection over the rows, a dimmed row being skipped;
the pointer selects the row it moves over, not one that is drawn under it
while it rests. A footer names what the keys do for the
selected row. The window is a dialog with one combobox and its list; the focus
stays in the input, and a dimmed row's reason is part of its name.

**Opening a result** (P3-4; `Enter` or a click): a project opens its Grid; a
task its Grid with its task window; a step the task window with the focus on
that step (the ordinary focus ring; no new look); an idea the Ideas page with
that idea selected, from any page. What opens takes the focus, as `Enter` on a
card does, and so does what was already on screen (the Grid in view, the open
task window). Leaving the Ideas page asks its leave question first; on the Ideas
page an idea does what pressing it in the list does, questions and locks
included.

**Actions** (P3-6; P4-6; user, 2026-12-24). At the right end each says where
the item goes: "{이름}에 추가" with the name bold (런처-7), 홈에 추가 with the
home icon before it, or 상위 프로젝트 고르기 with `Tab` (런처-38).
- `Enter` on an action opens the window that the same row of the `+` menu
  opens: the idea window, or the create window. On the Calendar the task window
  opens with no parent chosen, whatever the Pool shows.
- `Tab` on an action puts it before the input as a chip, and what is typed then
  is the title. The input is emptied: the text until then only searched for the
  action (user, 2026-12-24). On any other row `Tab` does nothing.
- With a chip the list shows what `Enter` will make, and under it 자세히
  설정… (마감 · 중요도) with `⌘↵`, which opens the create window with the title
  and the chosen parent filled in; not for an idea, which has no more to set.
  An empty title makes nothing. A full target Grid or too long a title dims
  both rows. The parent for `⌘↵` is the Grid in view or the project selected in
  the parent list; with none the dialog asks. `Tab` and `⌘↵` pressed in the
  middle of a Hangul syllable act once it has ended (Task 293).
- A task made outside a Grid needs a parent (R21): after its title, `Enter`
  turns the title into a chip, and the empty input asks 어느 프로젝트에
  만들까요? (런처-41) over the parent list. A chip is a finished answer and the
  input what is asked now, so there is no third chip (user, 2026-12-24). An add row for a task does the same with the query as its title.

**Parent list** (P4-4). It lists what a create may take as a parent
([Quick Capture](#quick-capture--entry-surface-modal--not-a-route), Parent
selector). An empty input shows the 3 most recently edited of them, then
둘러보기 · 홈 with the projects on Home; `→` goes into a project that holds
projects (›), `←` comes back with the selection on it; typing finds projects at
every level, with their paths. `→` goes in with the caret at the end of the text, and
`←` works in an empty input: it returns to the list that was left, text
included. Inside a project the line `← 홈 › …` over the list says where it is
and can be pressed, as can the `›`. A project whose Grid is full is dimmed with 빈
칸이 없어요 (메뉴-14), in 최근 too; its `›` still goes in. The selection never
moves to another project by itself: when the selected one goes away or fills
up, nothing is selected until a key or the pointer chooses (Task 293). With no
project at all the list says 아직 프로젝트가 없어요 (런처-40). `Enter` creates the task there. The create and
edit windows mount the same list in their Parent field (Phase 65).

**Where a new item goes:**

| Opened on | A project | A task |
|---|---|---|
| Home | Home | asks for a parent |
| A level 0 or 1 Node's Grid | that Grid | that Grid |
| A level 2 Node's Grid | dimmed: 이미 가장 깊은 층이에요 (공통-34) | that Grid |
| Ideas, Archive, from Phase 73 a reading view, Trash, Calendar | Home | asks for a parent; on the Calendar whatever its Pool shows (user, 2026-11-15: creating is separate from the Pool) |
| An unavailable Grid | dimmed: 이 프로젝트는 열 수 없어요 (상태-40), since no write starts there (ST30) | the same |

An idea always goes to Ideas. A target Grid with no empty cell dims its row
with 빈 칸이 없어요 (P4-5), and a title over the kind's limit (project 100,
task and idea 200; the task dialog's title field takes 200 from Phase 61 too, as
P4-3 says, not 100) dims it with 제목을 {n}자 이하로 줄여 주세요 (메뉴-16); it is
never cut. The cell is the dialog creates' ([Quick
Capture](#quick-capture--entry-surface-modal--not-a-route), Placement).

**Creating.** The launcher closes at once and the item appears ([Write
feel](#write-feel) group 1); its toast follows ([Toasts](#toasts), Create
toasts). A create that fails is rolled back with its toast, which names the
title. Offline nothing is sent: the offline toast shows and the launcher stays
open with its text. A project made here gets the default icon and the next
colour ([Quick add](#quick-add-on-an-empty-cell-from-phase-61)).

**Not here yet:** 단축키 보기 (with `?`) and the guide command (P5-1) join 동작
in the phase that builds the windows they open (user, 2026-12-24). Built-in
pages are not results; searching the app's features stays deferred (R19).

### Create and edit windows (Modal — not a route, from Phase 65)

Real-use DECISION P4 (P4-2 to P4-5) and "Visual stage bundle 4"; mockup DECISION
"Create and edit dialog layout", "Command input, parent picker and create dialog,
bundle 5", "Node icons" and the default icon of 2026-11-24. Looks:
DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)
"Parts (Phases 64 and 65)". One window creates a project or a task and edits either; it
replaces the Create Node, Create Bit and Edit Node dialogs.

**Opening.** The `+` menu, the empty-cell menu, the launcher (`Enter` on an
action, `⌘Enter` with a chip) and 수정 in the menu of a project's or a task's card.
A create opens on the kind that was asked for. Where a new item goes follows the
launcher's table ([Launcher](#launcher-modal--not-a-route-from-phase-61), "Where a
new item goes") and [Quick Capture](#quick-capture--entry-surface-modal--not-a-route),
Placement; an empty cell's menu keeps its cell while the item goes into that Grid; with another
parent chosen the cell is dropped, and the focus goes back to it after the create.

**Frame.** Near the top of the window, 520px wide; its top does not move when the
kind changes or the window grows. The kind toggle, or 프로젝트 수정 / 할 일 수정 when
editing, and `×` stay in view at the top, the keys and the buttons at the bottom;
when the window is short only the fields between them scroll, with the cue 아래에 더
있어요. It has no description line: the parent field says where a task goes, and a line where a
project goes when that is not the Grid in view.

**Kind toggle** (프로젝트 | 할 일; create only). One Tab stop; `←` and `→` switch. The
title and the deadline stay; what belongs to one kind (icon and colour; parent and
priority) is remembered while the window is open. Opened on a level 2 Node's Grid the
project side is dimmed with 이미 가장 깊은 층이에요 (공통-34) beside it.

**Fields.**

| Field | Project | Task |
|---|---|---|
| 제목 | up to 100 | up to 200 |
| 아이콘 | the 2×2 default (`Cells`) at first | — : a new task gets `ListTodo`, as by quick add |
| 색 | the next of the eight ([Quick add](#quick-add-on-an-empty-cell-from-phase-61), Default look) | — |
| 상위 프로젝트 | — : the Grid it was opened on, or Home | the Grid it was opened on, or asked for |
| 중요도 | — | 높음 · 보통 · 낮음 · 없음, 없음 at first |
| 마감일 | yes, and it can stay empty, on Home too (user, 2026-12-25) | yes |

A new task has no description, and there is no status field and no step field. In
an edit the task's icon and description are not shown and not touched, nor in the task
window.

- **Title.** It has the focus at first, the caret at the end of a text that was
  filled in; on the Calendar the parent field has it. A long title wraps, and a
  line break never enters it. `Enter` creates or saves; an edit draws no `↵` key in the field. The count shows from 80 % of
  the limit; over it the line 제목은 {n}자까지 쓸 수 있어요 (만들기-34, `{n}` = 100 or 200; user, 2026-12-25), in a create
  and an edit alike, says why and
  nothing is cut.
- **Icon.** A button with the drawing and its name opens a small window with the
  default first and then the 37 icons. It is one Tab stop: the arrow keys move,
  `Enter` or a click chooses and closes it, `Esc` closes only it. The name of the
  icon the pointer or the focus is on stands under the grid. A stored icon that is
  not among them shows as Folder and is kept until another is chosen.
- **Colour.** Eight swatches, one Tab stop with arrow keys. A stored colour shows
  as the nearest of the eight and is kept until another is chosen.
- **Parent.** With a parent the field is one line, "{이름} · 변경". 변경 opens the
  parent list of the launcher in the field's place, the present parent with a tag, 현재,
  beside its name, in 최근 and in 둘러보기 alike;
  choosing closes it, and `Esc` closes it and changes nothing. After a choice the
  focus goes to the title, its caret at the end, and the key that chose does nothing more
  while it is held, so that a title, `Enter`, a project, `Enter` and `Enter` make the task. Without a parent the
  list is open from the start and stays, so there `Esc` is the window's. A chosen parent whose Grid is full (not the one that an
  edited task is already in) gives the field the danger edge of a title over its limit and one line
  under it, 빈 칸이 없어요. 다른 프로젝트를 골라 주세요.; the title's `↵ 만들기` is hidden then, and the
  button is dimmed (Creating and saving). In the list a full project is dimmed with 빈 칸이
  없어요 (메뉴-14) and cannot be chosen; its `›` still goes in. While a project is
  searched for or gone into under 변경, 만들기 makes nothing and the focus goes to the search, since the present parent
  is out of sight (user, 2026-12-25).
- **Where a project goes** (user, 2026-12-24). A new project has no parent to choose, so
  whenever the Grid it goes into is not the one behind the window, the window says it in
  one read-only line where a task has its parent: "{이름}", or 홈 for Home, without
  변경. So it always stands on the Calendar, Trash, the Ideas page and Archive (홈), and
  over any page that a step back brought; it comes and goes with the page and the kind,
  and is absent when the project goes into the Grid in view, and in an edit.
- **Priority.** One Tab stop with arrow keys; the chosen one in its colour (user, 2026-12-27; Phase 68).
- **Deadline.** The date and, once there is one, the time, in a create and an edit
  alike, one button each (user, 2026-12-27). There is no 종일 button (user, 2026-12-24): a date chosen alone is all day. Once
  there is a date, 시간 stands beside it and opens a small window for the time; closed with
  none given, the day stays all day. An hour alone is on the hour; without an hour there is no
  time, so a minute is not taken before one, nor a digit that would make 25 or 75 (user,
  2026-12-25). The date and the time each carry their own `×` (user,
  2026-12-25): the date's clears both, the time's keeps the date and makes it all day again.
  Another day keeps a time that was given
  (user, 2026-12-25), everywhere from Phase 68.
  - **The date button** (user, 2026-12-27) opens a small window that lists suggestions, each with its day at
    the right end, "내일 · 12월 28일 (월)": 오늘, 내일, the weekend and 일주일 뒤 (공통-31, seven days from
    today), then after a line 달력에서 고르기…, which shows the calendar in the list's place, on the month
    of the date that is set. The weekend is its Saturday: 이번 주말 from Monday to Friday; on a Saturday or a Sunday 다음 주말, the first
    Saturday after today. Two suggestions of one day are one row, the first: on a
    Friday 내일 without 이번 주말, on a Saturday 다음 주말 without 일주일 뒤. A row gives the day it shows, over
    midnight too. The row of the date that is
    set is marked. The list is one Tab stop and opens with the focus on the marked row, else on the first: `↑` and `↓`
    move, `Enter` or a press chooses and closes. The calendar that takes its place has the focus on the chosen day,
    else on today; `Esc`
    closes the small window from the list and from the calendar alike, and changes nothing.
  - **The time button** opens the two fields, which have the focus, and under them 오전 9:00, 오후 12:00, 오후 3:00,
    오후 6:00 and 오후 9:00, without words beside them (user, 2026-12-27). A press on one takes it and
    closes; any other time is typed. `Tab` goes from the fields to these times, one Tab stop with `↑` and `↓`.
  - The small windows open under their button or, with no room there, beside the window, never over the title or the
    parent; the calendar's weeks start on Sunday.

**A deadline later than the parent's** (SCHEMA Hook 2). When a date, a time or a
parent is chosen, or a time cleared, that makes the item later than its parent, a question says what both
are and their titles (user, 2026-12-28), with their dates, with their times (or 종일) when the day is the same, and asks 상위 프로젝트 '{이름}'의 마감일도 함께 조정할까요?
The project's row shows what comes of it: its date struck through, an arrow and the item's date, on the same day its time alone.
An item without a title yet is 새 할 일 or 새 프로젝트, and a long title is cut (user, 2026-12-26). 취소, which has the focus, takes
back what was just chosen; 함께 조정 keeps it. Nothing is written then:
만들기 or 저장 writes the item and the parent's deadline in one call. When the question
comes at 만들기 or 저장 itself, 함께 조정 goes on with that save, and 취소 only
returns to the window (user, 2026-12-25). A time asks once it is
finished, when its small window closes, not while it is typed. If the choice
changes so that it fits, the parent is left alone; if it goes further, the question
comes again. What the question has not covered yet (the kind was switched, or the
parent's deadline changed meanwhile and the server refused with
`deadline_exceeds_parent`) it asks on 만들기 or 저장. Only the parent itself is moved.
An item that was already later is asked about only when its date or its parent
changes here. The task window asks it from Phase 68, and a drop on
the Calendar from Phase 75 ([What a drop does](#what-a-drop-does)). The breadcrumb's date is not held to the parent's.

**Creating and saving.** `Enter` in the title, `⌘Enter` anywhere in the window, or
the button, each once for a held key; an `Enter` that ends a Hangul syllable does
neither. While the title is empty or too long, a task has no parent, or the Grid that a
create or a newly chosen parent would put the item in is full, the button is dimmed
and still takes the focus (an item that stays where it is can be edited in a full
Grid, and its own project can always be chosen again); with only the parent
missing, `Enter` in the title goes to the parent list. The window stays open with a
pending button that keeps the focus, its fields read-only, until the server answers
([Write feel](#write-feel)). Closed meanwhile it asks nothing, since what was typed
has been sent, and the answer is told by its toast, as today:

- **Done:** it closes, and the focus goes back as [Item menus and Grid
  keyboard](#item-menus-and-grid-keyboard-from-phase-60) says. A create has its toast
  ([Toasts](#toasts)).
- **Refused:** the refusal line, here right above the buttons and outside the fields that
  scroll, says why, and everything typed stays
  ([Feedback copy](#feedback-copy)).
- **No answer, and the refetch did not settle it:** the line says that it could not
  be confirmed whether it was saved (the words of 알림-16), never "try again", since
  the item may be there (Phase 61 mi-5). Once an edited item turns out to hold what was sent,
  nothing is left to lose, and 저장 closes the window as done.
- **Offline:** nothing is sent, the offline toast shows and the window stays.

**Editing.** A project's fields stand in the order of its create window: 제목 · 아이콘 · 색 ·
마감일. Only what was changed here is sent, so a value changed in another tab
meanwhile is not written back (Phase 60 mi-35); with nothing changed 저장 closes the
window and writes nothing, offline too. An icon or a colour chosen again as it shows is no change.
The parent field follows a task that another tab moves until another project is chosen here,
and choosing its own project again takes the choice back. Opened again while an earlier save is on its way, the window shows what was sent; if that save is refused before 저장 is pressed again, the other values it shows count as changed here, so 저장 sends them, and the parent field goes back to the task's own project. A date moved before those of what is inside the item is saved without a question until
Phase 68; from then on [the pulling window](#the-pulling-window-from-phase-68) asks, for a
project and for a task with steps, when the date is chosen, and 저장 writes the answer
with everything else in one call.
The item's date goes along, though it was not changed here, with what is pulled and with a parent's deadline that is
moved. A save that moves the parent's deadline reads the account again first, and never gives the parent a later date than
its question showed (user, 2026-12-26; Phase 67 mi-21): when the item is later by then, or in another project, nothing is
sent and the question comes again; when the account cannot be read, or the item is gone, nothing is sent.
A task whose parent was changed moves: it takes a cell in
the new Grid by Placement, in the same call as its other changes, and a toast says
where it went, with 열기.

**Closing.** `Esc`, `×`, 취소 and a press outside close it (the question is the idea
window's part), and `Esc` closes an open
picker, question or parent list opened by 변경 first. It asks when something that could have been
saved would be lost: in a create a title with text in it, one filled in by the
launcher too; in an edit any value that differs from what it was at opening, and what was
checked in the pulling window. The
question says what is thrown away ([Feedback copy](#feedback-copy)) and has 취소, which
has the focus and returns to the window, and 지우기, or 버리기 in an edit, where the item
itself stays (user, 2026-12-24).

- 열기 or 보기 pressed on a toast asks the same, then goes or stays (Phase 61 mi-8).
- **The page under it changes** (a step back in the history, a task window under it
  that goes away; user, 2026-12-24). With something to lose, as above, the window stays
  as it is, with the focus in it, over the page that shows then, as the idea window
  does; it stays while its save runs too. With nothing to lose it closes. Its item still
  goes where it was going: into the project of the parent field, or, for a project, into
  the Grid the window was opened on, whatever parent was chosen for a task meanwhile, and
  an edit into its item. A project's window then says where that is (Fields, Where a
  project goes). The create toast is then the one of another Grid; an edit has no toast, since the
  window's closing says it, as it does with the card in view; a task that moved has its moved toast there too. Closed later, it gives the focus to a task window open there or
  to the stop of the Grid in view, or on a page without either to the sidebar's `+`; one that a Favorite opened gives it to the task window, else to that Favorite or what stands in its place on the rail (Phase 70). Leaving the app altogether takes the window along and
  asks nothing.
- It closes, asking nothing, when the Grid it was opened on becomes unavailable while its
  item would still go there (ST30), or the item it edits does. A parent chosen in the
  window that goes away reads as none, and the list opens; when the Grid it was opened on
  goes away while the task goes elsewhere, the window stays and its project side is dimmed
  with 이 프로젝트는 열 수 없어요 (상태-40).
- An answer that comes after it closed is told by the create's or the edit's
  rolled-back toast, as today.

### The pulling window (from Phase 68)

Real-use DECISION "Visual stage bundle 5" (user, 2026-12-25). Look: the proposal
`#/options/b5-pull` and `#/options/b5-pull-steps` (DESIGN_TOKENS "Parts (Phases 67 and
68)"). Data: SCHEMA Hook 2, scenario 2. One window for every place where a deadline is set by hand: the date beside
the path, a project's and a task's edit window, and the task window. A drop on the
Calendar asks from Phase 75.

- **When.** A project or a task gets an earlier deadline, or its first one, and something
  inside is later than it. When nothing is, and when the deadline moves later or is
  cleared, no window comes. An earlier time on the same day counts as earlier, and the
  rows then name the times (or 종일).
- **What it lists,** each level one step further in: the tasks, each with its later steps
  right under it; then the sub-projects with what is later in them, down to the last level. Tasks and projects stand as on the Grid, by
  row and then column, and steps in their own order (user, 2026-12-27).
  For a task's own deadline it lists its later steps alone. Left out: what is finished, what is early enough, what has no date, and
  everything inside a sub-project, or a step of a task, that has no deadline itself.
- **Words.** "프로젝트 '{이름}'의 마감일이 {날짜}로 조정돼요.", for a task 할 일 '{이름}'의 …, and under it the first row's title and how many
  more are later, at every level together: "마감일보다 늦은 '{이름}' 외 {n}개가 있어요.", alone
  "마감일보다 늦은 '{이름}'이(가) 있어요." (the quotes and the kind in the heading: user, 2026-12-28). No kind is named of what is later, here or over the rows: a project has its
  icon, a step stands under its task, and a line parts the tasks from the sub-projects (user,
  2026-12-26). On the same day the heading names the time too, and its particle follows what
  is read: 16일로, 오후 1시로, 오후 3:30으로.
- **Rows.** Every row is checked at first and says "11월 22일 → 11월 16일", the old date struck through
  (user, 2026-12-26); unchecked, "11월
  20일 그대로". Unchecking a row unchecks what is inside it, which cannot be pressed then.
  When the list is long it scrolls inside the window with the cue, under a row 모두 that
  checks and unchecks everything. Each level is joined to the check of the row above by a line (user, 2026-12-27).
- **The new date of a row** is the new day with the row's own time, or all day when it was
  all day; when that is later than the deadline right above it, that deadline's own time
  (user, 2026-12-25). The steps that are pulled keep their order in the task window (user, 2026-12-27).
- **Answers.** "함께 조정" has the focus and pulls what is checked; it cannot be pressed
  when nothing is. "'{이름}'만 조정" changes the item alone. `×` and `Esc` give up the change
  of the date. `Space` changes a row, `Enter` on a row answers 함께 조정, and `Tab` stays in
  the window.
- **Saving.** One call for the item and everything pulled, shown at once and rolled back
  together ([Write feel](#write-feel) group 1); in the task window, when the project's deadline moves too, what is
  pulled shows once the account was read again. In an edit window the answer is kept until
  저장 and lapses when the date is changed again. When 저장 or `⌘Enter` comes before the
  question could (a time whose small window that press closes), the question comes then:
  함께 조정 and '{이름}'만 조정 go on with that save, `×` and `Esc` take the date back and save
  nothing. 저장 also asks about a date that left nothing later inside when it was chosen and does by then; `×` and
  `Esc` bring back the item's own date there. What becomes late after an answer is neither asked about nor moved. An
  answer with something checked is a change of its own, also when another tab
  has given the item the same date meanwhile. What another tab moved, finished or
  deleted meanwhile is left as it is. The list stays as it was when the window opened; the
  window closes when its own item is no longer available. A save that fails is told once; when a newer deadline was sent
  meanwhile only what was to move along is told (알림-24).
- **With the question about the parent's deadline.** A date that is later than the parent's
  and earlier than something inside asks about the parent first; its 취소 takes the date
  back and nothing else is asked. Its yes holds for that project alone: when the task is in another one by the time this
  window is answered, that one is asked about, and the answer about the steps is kept.

### Question windows (from Phase 74)

Real-use DECISION "Visual stage bundle 9" (user, 2027-01-01). Looks: DESIGN_TOKENS, "Parts (Phase 74, the questions)". Every window that asks before something happens has one frame: 440px wide, the same title, text and buttons, the two buttons
of one width side by side.

| Use | When | Which |
|---|---|---|
| **Text alone** | yes or no, and there is nothing to list | the question before a text or a change is lost; a move into another project or to Home; one task or idea deleted for good; a row deleted, an idea moved to Trash (Phase 78) |
| **A list** | several things go or change at once | 휴지통 비우기; a project deleted for good with what is inside; the deadline question; [the pulling window](#the-pulling-window-from-phase-68); the account's deletion and a backup's restore, both steps of the account window at its width (Phase 82) |
| **Two ways** | two roads, neither of them 취소 | a guest who has an account, and one who chose an account never used ([Signing in from a guest](#signing-in-from-a-guest-from-phase-82), Phase 82) |

- **A red button only for what cannot be brought back.** 취소 has the focus where the answer deletes or throws away.
- **The list of a project deleted for good** names what really goes: its first two items with their drawings and "외 {n}개", taken from what is in Trash inside it. What is archived on its own inside it stays (SCHEMA Hook 6) and is neither named nor counted. A project with nothing inside has text alone.
- **휴지통 비우기** counts projects, tasks and ideas apart, steps not at all; what is zero is left out. Its text is 이 작업은 되돌릴 수 없어요. While a search is active the sentence of 휴지통-55 follows it.
- **A task without steps:** 이 할 일을 영구 삭제해요 (휴지통-128); with steps, today's sentence.
- **The deadline question** shows the project with its date, an arrow and the new one, and under it the item with its date. It keeps its own words, 함께 조정 among them, and every rule it has; so does the pulling window, its checks and its `×` too.
- The notice of the deepest level takes the frame with its one button. The steps of the account and backup windows that ask (the account's deletion, a backup's restore) stand in the same part today and keep today's width and buttons until Phase 82. Questions that come after one another, the focus, a held key and a second press stay as each has them.

### System Node Routing (Inbox / Archive View)

Both system Nodes use `/grid/[nodeId]`. `GridRuntime` reads the Node's `systemRole` and dispatches:

| `systemRole` | Renders |
|--------------|---------|
| `null` | Standard grid view |
| `'inbox'` | Triage workspace (below) |
| `'archive_view'` | Archive View surface (below); from Phase 73 the [Archive screen](#archive-screen-from-phase-73) |
| `null`, and the Node is in the Archive (from Phase 73) | its reading view |

System Nodes always appear in the sidebar (queried by `systemRole !== null`) regardless of `hiddenFromGrid`. They cannot be archived or trashed. Their menu is Open only (from Phase 60, which removed "Remove from L0 Grid" and "Show on L0 Grid"), and from Phase 62 they are never on a Grid (Architecture Decision 15). A built-in entry in the sidebar is the same button as the other entries, whatever `hiddenFromGrid` says (from Phase 62; before it a hidden one was dimmed with a dashed edge); it keeps its bar at the left edge (on hover and on its own page) and its hover dot until Phase 70, which marks the current place alike everywhere ([Sidebar](#sidebar-from-phase-70)). The Calendar's entry, which stands between the two from Phase 70, has no Node (user, 2026-12-26).

`GridRuntime` remains the present route/dispatch owner. The proposed Inbox
architecture replaces only the body rendered for `'inbox'`; it does not add a
route, move Archive View into Inbox, alter the global search (the launcher's from Phase 61), or make
the Explorer search navigate to the general Grid route.

### Quick Capture `+` Entry Surface (Modal — not a route)

- **A menu, from Phase 70** (the menu part; real-use DECISION P4-1 and "Visual stage bundle 6"; mockup DECISION "Sidebar states"), in the device's language, beside the `+`, tops aligned, its left edge on the first line of the Grid, 14px from the rail (user, 2026-12-31; the board has 8px from the button), the same on every page, the Calendar included. A press on the `+` opens it, and another closes it.
  - Two groups, each under its line: 가볍게 메모하고 나중에 배치해요 (사이드바-8) with 아이디어 (사이드바-25); 원하는 위치에 바로 배치해요 (사이드바-9) with 프로젝트 (공통-40) and 할 일 (공통-39). The names stand without 추가 (user, 2026-12-26). There is no launcher line at the foot, and no row has a shortcut. Their icons are a light bulb, the 2×2 of a project and the circle of a task (user, 2026-12-31), the same wherever one is made: the launcher, an empty cell's menu, the create window, the idea window.
  - **The `+` is never disabled** (user, 2026-11-16). What cannot be made now stays in the menu, dimmed with its reason (without one at an unavailable address, whose screen says it), and takes the focus without running, as in every menu. What each page allows is the launcher's table ([Launcher](#launcher-modal--not-a-route-from-phase-61), "Where a new item goes"), judged by the same code:

    | Opened on | 프로젝트 | 할 일 |
    |---|---|---|
    | Home | dimmed when Home is full: 빈 칸이 없어요 (메뉴-14) | asks for a parent |
    | A level 0 or 1 Node's Grid | dimmed when that Grid is full | the same |
    | A level 2 Node's Grid | dimmed: 이미 가장 깊은 층이에요 (공통-34) | dimmed when that Grid is full |
    | Ideas, Archive, from Phase 73 a reading view, Trash, Calendar | goes to Home; dimmed when Home is full | asks for a parent |
    | An unavailable Grid | dimmed, without a reason: the screen beside it says it (user, 2026-12-31) | the same |
- **Focus and held keys:** closed without choosing a row, by a press elsewhere too, which does nothing else, the menu gives the focus back to the `+`, unless something else has it, such as a new page or `Go to Home`. Opened by a key it has the focus on its first row, and a held key opens it or runs a row once. A row runs once the menu has closed, and what opens gives the focus back to the `+`. It closes when the page or the task window in the address changes, before the launcher opens, and before 열기 or 보기 on a toast goes on; the panel for an idea removed elsewhere waits under it.
- **One host for the create window (from Phase 61; its fields, lines and closing: [Create and edit windows](#create-and-edit-windows-modal--not-a-route-from-phase-65)).** It opens over any page, with a kind and the Grid it was opened on, and from the launcher a title and a parent filled in.
- **Scratch:** Opens the idea window (below; until Phase 64 a centered one-line capture modal). Captured Scratch is a Bit parented to the Inbox Node (icon `"sparkles"`, `x=0,y=0` sentinel); routed to Inbox regardless of current location; no parent/cell selection in fast capture. Capture never navigates. If the Inbox workspace is mounted, the new Scratch becomes selected after the capture surface closes; see [Scratch Pool](#scratch-pool) New capture.
- **The idea window (from Phase 64)** replaces that modal. It stands in the launcher's place, 640px wide, with one input line and under it `↵` 아이디어에 저장 and 아이디어에서 나중에 배치 (만들기-7, 만들기-8); the page behind it is veiled and the focus stays in the window (ISSUE-16-02). What a captured Scratch is and where it goes do not change.
  - `Enter` saves. The window stays, its line pending, until the server answers; then it closes and the launcher's toast shows, "'{이름}'을(를) 아이디어에 적었어요" with 보기 ([Toasts](#toasts)). "Idea captured!", Open Inbox, Capture another and the delay before closing (ST10) go (user, 2026-12-24).
  - Refused or unsettled, the text stays and the refusal line right under the input says why ([Feedback copy](#feedback-copy)): the account limit, which ideas share with tasks, without its number but with how to make room (Phase 61 mi-6); that the save could not be confirmed, in the words of 알림-16, never "try again" (Phase 61 mi-5); otherwise that it was not saved. Offline nothing is sent, the offline toast shows and the window stays. Closed while its save runs it asks nothing, and the answer is told by its toast. A title over 200 is not cut, and a line says so (Phase 60 mi-26).
  - `Esc` and a press outside ask before the text in it is lost, and so does 열기 or 보기 on a toast, which then closes it and goes. The question is 이 아이디어를 버릴까요? with 취소, which has the focus, and 지우기 (user, 2026-12-24). The question and the refusal line are shared parts, first built here; the create and edit windows use them with their own words (Phase 65). A step back in the history does not close it, since it belongs to no page. The panel that the Ideas page shows when an idea is removed elsewhere waits while this window or a create dialog lies over it: it takes no focus and its time does not run, and once the window is closed it does both; when 보기 leads away from the Ideas page's open editor, this window's question comes first and the page's after it.
  - A question that a late answer opens on the page lies over the window: `Enter`, `Space` and `Esc` do not answer it for its first half second, and once it is answered the focus is back in the text.
  - Closed, it gives the focus back to what had it, and over a task window to that window, however it was opened (Phase 60 mi-14).
- **Create (Node/Bit):** Opens the [create window](#create-and-edit-windows-modal--not-a-route-from-phase-65). Context rules: a task is never made on Home itself, so from there it opens with no parent; inside a Node, the task's parent is that Node; Level 3 takes tasks only.
  - **Outside a Grid** (R23, Phase 55): L0, the Inbox and Archive pages (`/grid/<id>` of a system Node) and the Calendar routes are outside an ordinary Grid. There a new Node goes to L0 (Home), with L0's rules (its level, its Grid and 홈 in its lines), and a Bit needs a parent: the window opens with none and its list asks for one, on the Calendar whatever its Pool shows, and there with the focus in the parent field (user, 2026-11-15: creating is separate from the Pool). A system Node is never the parent of a dialog create (a Scratch is made only by Scratch capture and, from Phase 61, by the launcher).
  - **Parent selector** (R23): lists only live ordinary Nodes, levels 0–2: system Nodes and trashed or archived Nodes (and the Nodes below them) are left out.
  - **Placement** (P4-5, Phase 55): the Grid is read as two halves of 9 columns. A new Node takes the first empty cell of the left half (columns 0–8) in reading order (row by row from the top, left to right in a row); a new Bit, of the right half (columns 9–17). Only when its half is full does it take the first empty cell of the other half in the same order; when both are full the window says so. This holds for every dialog create (`+`, the Calendar) and every launcher create (from Phase 61); a create from the empty-cell menu, New Node here / New Bit here, and quick add keep their cell, and server placement (restore, unarchive, promotion, system Nodes, Inbox placement) is unchanged. The toast after a create comes in Phase 61 ([Toasts](#toasts), Create toasts), the NEW mark of a new card with the card family phase.

### Inbox / Triage Workspace (rendered for `systemRole: 'inbox'`)

From Phases 78 and 79 the [Ideas page](#ideas-page-from-phases-78-and-79) below says what changes here, and wins where the two differ.

A processing workspace that turns Scratch Breakdown rows into durable
Node/Bit hierarchy. The selected product contract is the topic
[decision](brainstorming/2026-06-25-inbox-triage-theme-surface-redesign/DECISION.md#end-to-end-user-flow);
the approved [SCHEMA repository contract](SCHEMA.md#repository-operation-contract)
owns entities, versions, transactions, and reconciliation. This section
connects those authorities to behavior and production owners without
redefining their fields or stores.

#### Current production versus proposed ownership

The following is an implementation-reality boundary, not a claim that target
files already exist:

| Area | Present production owner | Proposed target owner |
|------|--------------------------|-----------------------|
| Route/body composition | `GridRuntime` dispatches to `TriageWorkspace`; `TriageWorkspace` composes the four areas and a nested DnD context | Retain both coordinators. `TriageWorkspace` coordinates locks, transitions, and owner composition; it never stores candidates or sequences repository writes |
| Scratch/Pool UI session | `src/stores/triage-store.ts` holds selection, Pool expansion/manual exception, and UI-only candidates; Pool query/sort are component-local | `triage-store.ts` owns only app-session state; proposed `triage-preferences-store.ts` persists only Pool and Breakdown sort directions |
| Candidate truth | `triage-store.ts` stores candidate arrays and duplicated `label` values | SCHEMA `StagedCandidate` commands/queries in the DataStore boundary; proposed `use-staged-candidates.ts` owns the reactive candidate/source join and dispatches Stage and Unstage commands without sequencing repository writes in the component (the confirmed-orphan command is removed, S18) |
| Breakdown writes | `use-scratch-breakdowns.ts` computes order from a render snapshot and calls ordinary create/delete methods | The hook projects SCHEMA Add/Save/Delete command results and CAS; `BreakdownPanel` owns interaction/focus, not transaction sequencing |
| Placement | `useTriageDnd` in `use-dnd.ts` owns DnD, a combined Dialog state, and sequential create → consume → candidate removal | `useTriageDnd` owns pointer/drop intent only; proposed `use-triage-placement.ts` owns the direct/result-title/confirm/pending/reconcile/failure state machine and calls one atomic repository command |
| Explorer path/search | `HierarchyExplorer` owns component-local path and active-column title filtering | `HierarchyExplorer` coordinates path, mode, reveal, and scroll; proposed `grid-explorer-search.ts`, `use-grid-explorer-search.ts`, and `grid-explorer-search-results.tsx` own the Inbox-only full-hierarchy query, request lifecycle, and result body |
| Placement result/Undo | Explorer renders simplified Node/Bit rows and has no Newly Placed/Undo owner | Existing `NodeCard`/`BitCard` are the actual-record base; proposed `use-triage-newly-placed.ts` owns mounted-page provenance, dependency projection, and Undo availability |
| Completion/Archive | `use-can-archive-scratch.ts` reads UI candidates; `use-archive-scratch.ts` calls `archiveBit`; `BreakdownPanel` clears selection after a simple global confirmation | Existing `use-archive-scratch.ts` becomes the Archive operation coordinator for page-local blocker recheck, fail-closed recovery-descriptor storage, command dispatch, and reload reconciliation; the approved repository owns durable eligibility/mutation and existing Archive View owns restore |
| Copy | English strings are distributed across components | Proposed `src/lib/copy/inbox-triage.ts` is the one core-English Inbox/Triage resource owner; shared locale infrastructure comes from Phase 57 ([Copy and Localization](#copy-and-localization)) |

`Q-NAME-03` is resolved for this proposed SPEC by the exact Explorer and
placement owners above. `Q-NAME-04` is resolved by
`src/lib/copy/inbox-triage.ts`. These are phase-local, project-conventional
path choices; they preserve the selected obligations and do not assert that
the absent files already exist.

#### Workspace and section identity

Four visible, semantically named internal areas retain the selected ratios:

```text
[ Scratch Pool ] [ Main Work Area                          ]
                 [ Breakdown          ] [ Staging          ]
                 [ Grid Explorer (Home through Level 3)    ]
```

- Main Work Area: top 60% / bottom 40%.
- Top area: Breakdown 60% / Staging 40%.
- Staging: Nodes 35% / Bits 65%.
- `Scratch Pool`, `Breakdown`, `Staging`, and the semantic/default
  `Grid Explorer` identity are visible theme chrome. Retro Mac may use
  `Finder`; accessible naming and internal ownership stay `Grid Explorer`.
- Until Phase 79, Explorer columns use the full labels `Home`, `Level 1`, `Level 2`, and
  `Level 3`. Do not expose `L1`, `L2`, `L3`, `Home-L3`, or similar abbreviations
  or repeat a selected title below every column heading.
- The Pool list, Breakdown row list, Staging Node/Bit lists, and each Explorer
  column retain wheel, trackpad/touch, and keyboard scrolling while hiding
  visible scrollbar chrome. Hiding chrome never removes scrollability.
- The themes share state meaning, interaction, and accessibility but do
  not collapse into one generic panel/card realization. Exact visual values
  remain owned by `DESIGN_TOKENS.md` and approved recipes after their gates.

#### Scratch Pool and Context creation-date metadata

This common product contract applies to Scratch Pool and Selected Scratch Context in every current and future theme and phase. Both surfaces read the same Scratch Bit's `createdAt` through the one common formatter, `src/lib/utils/relative-time.ts::formatRelativeTime`; Context view and Scratch-title editor use that same date body. Do not substitute `mtime`, last modification or a Breakdown row's `createdAt`.

Keep the existing elapsed-duration calculation: `elapsedMs = Math.max(0, Date.now() - createdAt)`, `MINUTE_MS = 60000`, `HOUR_MS = 3600000`, and `DAY_MS = 86400000`. The display boundaries and relative copy remain:

| Elapsed duration | Date body |
|---|---|
| `0 <= elapsedMs < HOUR_MS` | `{Math.floor(elapsedMs / MINUTE_MS)}m ago` |
| `HOUR_MS <= elapsedMs < DAY_MS` | `{Math.floor(elapsedMs / HOUR_MS)}h ago` |
| `DAY_MS <= elapsedMs < 2 * DAY_MS` | `yesterday` |
| `2 * DAY_MS <= elapsedMs < 7 * DAY_MS` | `{Math.floor(elapsedMs / DAY_MS)} days ago` |
| `elapsedMs >= 7 * DAY_MS` | `d/mm/yy`, for example `4/05/26` |

Future timestamps retain the existing clamp to `0m ago`. At exactly seven elapsed days and later, derive the day, month and year from the timestamp's existing local `Date` interpretation (`getDate()`, `getMonth() + 1`, `getFullYear() % 100`): day has no leading zero; month and year each have two digits. Preserve elapsed-millisecond cutoffs across local day boundaries and DST; do not introduce UTC calendar fields, a locale-format substitution, a calendar-day age calculation or a timezone conversion.

Preserve render-driven refresh: evaluate the existing clock when the consumer renders. This contract adds no ticker, clock subscription, new producer or persistence mutation. Common semantic structure and centralized presentation roles remain in force. Theme-only Context date decoration belongs to the [Selected Scratch Context recipe](recipes/inbox-triage-selected-scratch-context-visual-recipe.md); it never replaces this common date body or changes its timestamp input. Applying this shared rule does not activate a later task/phase or reopen an accepted task.

#### Scratch Pool

- **Selection and re-entry:** On same-app-session Inbox route re-entry, restore
  the last selected Scratch only if it is still active. On first entry, reload
  or a new app session, restore the last selected Scratch saved on this device
  (`triage-preferences-store`, feedback F27, Phase 50) if it still resolves to
  an active Scratch of this account. Otherwise, or with an invalid prior
  selection, choose the first active Scratch in the current persisted Pool
  sort direction. With no active Scratch,
  selection is `null`. A search-hidden row is never chosen as a hidden
  fallback; automatic selection changes data context without stealing focus.
  Archive and Trash success use their own visible-order rule before this
  general fallback.
- **New capture:** When Scratch capture succeeds and the Inbox workspace is
  mounted when the answer closes the idea window, the captured Scratch becomes
  selected; closed by the user while its save ran, only its toast tells of it. The request exists only
  while that workspace stays mounted; unmount clears it, and it is skipped if
  the Scratch is no longer active. It is an ordinary Scratch switch: a
  non-empty Add draft opens the `VQ-03` sheet, where Continue keeps the
  current selection and leaves the new Scratch unselected in the Pool, and
  Discard and move selects it and focuses its Selected Scratch Context. If a
  pending operation locks Scratch switching, or an inline editor is still
  open, the selection is skipped. The Pool reveals the new row without
  moving focus; a collapsed Pool stays collapsed; an active Pool query is kept,
  and a new Scratch that does not match it shows the existing hidden-selection
  status. A capture from any other route does not navigate to the Inbox.
- **Expanded tools/list:** The tools region contains Inbox identity, all-active
  exact count, collapse control, title search, and created-at sort; search and
  sort share one tools row. The header/collapsed count always means all active
  Scratches, while a separate filtered count appears only during search.
  Scratch rows keep title plus [common creation-date metadata](#scratch-pool-and-context-creation-date-metadata). Pool sort defaults to
  newest-first and is independent of Breakdown sort.
- **Collapsed mode:** Identity/count, expand control, and Scratch switchers are
  vertical. Search/sort are absent, and a preserved query never silently
  filters switchers or the all-active count. Every switcher has an accessible
  Scratch name; selected state has a non-color cue. The prototype fold lock is
  removed and is not a preference.
- **Collapse lifecycle:** Selection, click, or simple Breakdown focus does not
  collapse the Pool. The first printable Breakdown key with a selected Scratch
  does. Manual re-open suppresses repeat auto-collapse for that Scratch until
  Scratch selection changes. Collapse preserves Pool query, result context,
  and list scroll; expand leaves focus on the activating control.
- **Session search:** Query/result/scroll recompute against current active data
  on same-app-session route re-entry. A restored selection that no longer
  matches remains selected and receives a concise hidden-selection status.
  Reload/new session clears query/scroll and starts expanded; none of this is
  durable or a device preference.
- Scratch titles are labels rather than identifiers, so duplicate titles are
  valid. Search remains strict after a title edit: if the selected Scratch no
  longer matches, its Pool row leaves the results while Selected Scratch
  Context remains active and exposes the same hidden-selection status.
- **External removal:** If the selected Scratch is externally archived or
  deleted (by another tab, device or surface, never by this page's own Trash
  or Archive), immediately lock its Edit/Add/Stage/Place/Archive actions and enter
  the lifecycle-specific transition defined by `VQ-01`. Its authorized controls
  are a five-second move countdown, move-now, and pause/resume, with no Cancel
  back to stale work. Destination is next-visible then previous-visible under
  current search/sort; if none is visible use no-selection search-empty, and if
  no active Scratch exists use Inbox empty. Destination and lifecycle are
  revalidated immediately before moving and recomputed if data changes. When
  the displayed destination changes, a running countdown restarts at five
  seconds; a user-paused countdown stays paused while its message updates. The
  status communicates both the archive/delete lifecycle and the current
  destination, or explicitly names the no-results/empty outcome when no target
  exists; exact wording and visual treatment remain with `VQ-01`.
- If non-empty Add or dirty Scratch/row Edit text exists, external removal
  starts paused and exposes each source-labeled full draft for copy. Copy
  status preserves focus, never resumes movement, and never persists or moves
  a draft. Continuing clears only the stale page-local drafts after copy
  opportunity. If an externally archived Scratch is authoritatively restored
  while waiting, cancel the transition and retain selection/client-memory
  drafts; hard deletion has no restoration shortcut. Countdown seconds are not
  announced every tick; lifecycle/timing is announced once and pause is a
  stable initial action.
- **Trash Scratch:** Each expanded Pool row has a Trash control at its far
  right, separate from the row's selection control; activating it never
  selects the row. Collapsed switchers have no Trash control. In Retro Mac the
  Selected Scratch Context title-strip `[X]` is a second entry for the
  selected Scratch; other themes keep that strip hidden. Both are disabled,
  with a visible reason, while any Inbox operation is pending, while a
  placement flow is open, and while that Scratch has a staged candidate whose
  source cannot be resolved (in the Postgres target this cannot occur: the foreign key keeps every source, S18).
  `[X]` is also unavailable while the completion overlay makes the Breakdown
  inert; the Pool entry stays available then. While the `VQ-03` sheet is up,
  the Pool and Breakdown are inert, so neither entry is available.
- Either entry opens one confirmation dialog for that Scratch. It names the
  Scratch, says the Scratch moves to Trash and can be restored from Trash,
  states the staged-candidate count when it is above zero, and states that
  the unsaved Add draft or open editor will be discarded when that Scratch
  has one. The Scratch version and candidate set stay live while the dialog
  is open, and confirm submits the version and set currently shown. Cancel has
  initial focus; Cancel or Escape closes it without a write and returns focus
  to the entry control, leaving any open editor as it was.
- Confirm runs SCHEMA `Trash Scratch` non-optimistically. The dialog stays
  open with locked actions and a pending status, the Pool row stays in place,
  Cancel and Escape do nothing while pending or reconciling (the dialog stays
  the visible owner of the lock; unknown offers only Check again),
  Scratch switching and internal route exit are locked, and browser exit uses
  the native unload guard. Explicit failure or not-applied keeps the dialog
  with Retry (same operation) and Cancel. An unknown outcome checks again
  before any new operation. Conflict updates the dialog to the latest counts
  with a changed-state status and needs a new confirmation as a new
  operation. If the Scratch becomes inactive elsewhere meanwhile, or a
  conflict result finds it inactive, the dialog closes and the
  external-removal rule applies.
- If an unresolved-source candidate appears while the dialog is open, Confirm
  is disabled with that reason. A `rejected` result shows the same reason
  with Cancel only; Cancel and Escape close it and the operation lock is
  released.
- This page's own-Trash markers are kept per Scratch as `{Scratch ID,
  expected version}`: set at dispatch, removed at a terminal result other
  than applied/already applied, and otherwise kept until the Inbox workspace
  unmounts. Being version-keyed, a kept marker never hides a later restore or
  an external Trash. (Clearing on first observation was dropped because
  several mounted Pool projections observe the deletion at different times.)
  Observing that Scratch trashed at expected version + 1 is own Trash: it
  never creates the external-removal transition or a Pool deleted status.
  Any other inactive observation is external removal.
- Success removes the row once, discards that Scratch's drafts and editors
  (so no unload guard or `VQ-03` remains for them), makes Undo unavailable for
  placements from that Scratch (markers stay), and announces the move
  politely. Trashing the selected Scratch hands off like
  Archive success: next visible, then previous visible, then filtered-empty
  or true Inbox empty, never through the `VQ-01` transition. Focus goes, for
  a Pool entry, to the destination's Pool row, else to search input/clear for
  filtered-empty or the Inbox empty primary action; for the Context `[X]`
  entry, it follows the Archive success focus rule. Trashing an unselected
  Scratch keeps the selection and focuses the next, then previous, visible
  Pool row, else the search input. Restore from `/trash` returns the Scratch through the existing
  restore lifecycle with its rows active and no staged candidates, from Phase 77 with its
  candidates as they were (SCHEMA Hook 4). Until Phase 78 the confirmation still says that
  they are removed.

#### Item status presentation

Feedback F01–F10 (Phase 50; until then each status keeps its current
presentation). One rule covers every item-attached Inbox status: Staging Node
cards and Bit rows, Breakdown rows, the Breakdown Add field, the inline
editors and Explorer Newly rows. Looks: DESIGN_TOKENS §Feedback Status
Surfaces (`DP-FB-01`). Sentences stay in `src/lib/copy/inbox-triage.ts`.

- **Success shows nothing on screen** (F01): no `Added.`,
  `Returned to Breakdown.` or `Saved.` text, no check, no wash. Screen readers
  hear a polite, visually hidden `Added.`, `Returned to Breakdown.` or
  `Saved.` once (F04). No new modal or other surface is added for item status.
- **States** (F02, F03):

| State | Icon | Emphasis | When it shows |
|---|---|---|---|
| Pending | Loader | None; the existing dimming of a locked source row or candidate stays | After `DISPLAY_DELAY_MS` (300ms); a faster result shows nothing |
| Unknown | `?` | Yes | At once |
| Reconciling | Keeps `?`, then the loader | As unknown until the loader shows | The loader after 300ms; the pressed control (`Check again`) turns unavailable at once |
| Not applied, rejected, conflict, integrity | `!` | Yes | At once |

- The icon shape carries the state, not colour alone (WCAG 1.4.1); red stays
  reserved for destructive actions. Under reduced motion the loader is static.
- **Tooltip** (F09). The state's sentence shows in a tooltip on hover or
  keyboard focus of the item (the Add field, a row's grip, a Staging card, the
  Explorer status slot). It holds no controls, one shows at a time, and it is
  the item's description (`aria-describedby`). On a Staging card or row the
  problem tooltip leads with the full title on its own line, since the label
  truncates; when the sentence already contains the title, the title line is
  left out. On an Explorer card the body keeps its Task 179A truncated-title
  tooltip and the Undo slot shows only its own: a control shows only its own
  tooltip. Where the item's host is not in the Tab order (a Stage projection,
  an integrity slot, a locked row), its status icon is the focusable status
  element. Existing actions (`Retry Add`, `Check again`,
  `Retry`) stay as compact controls; "drag again" guidance is tooltip text.
- **Placement** (F07). Breakdown row: a 22px status slot before the actions,
  always reserved so the title does not shift; it replaces the 160px success
  slot (MI-21). Add field: the icon inside the field at its right end, the
  emphasis on the field, `Retry Add` beside Add. Staging Node card: the
  top-right corner. Staging Bit row: the row end. Explorer Newly row: the Undo
  slot ([Actual-card Newly Placed and Undo](#actual-card-newly-placed-and-undo)).
  Staging's only recovery control is the `?` of an unknown Stage or Unstage
  (Phase 50 mi-11); Staging has no Retry.
- **Decision surfaces keep their sentences** (F08): the Placement plate, the
  Archive completion card, the Scratch Trash dialog and the inline-editor
  conflict view. A Stage failure whose item disappears keeps the Staging
  alert band. Inbox status never uses a toast; a write attempt while offline is
  an app state ([Connection states](#connection-states)).
- The existing one-time polite pending and problem announcements stay.
- Every state can be forced in the running app with the
  [development state switch](#development-state-switch) (F30).

#### Breakdown and Selected Scratch Context

- Selected Scratch Context is a standalone signature section above rows, not
  heading metadata or a compact row-like strip. It contains the selected title,
  [common creation-date metadata](#scratch-pool-and-context-creation-date-metadata), an always-available Scratch-title Edit entry, and the
  Breakdown sort control. The Breakdown heading does not duplicate title/meta.
  Completion reuses this semantic Context as `Scratch complete`; exact themed
  realization remains downstream visual authority.
- Breakdown rows omit numbering and visible date/time, keep grip-only drag, and
  keep Edit/Trash controls visible without hover. Sort uses internal
  `createdAt`, default DESC, then `order`, then stable ID. Its device preference
  is independent of Pool sort.
- **Add:** Enter and an explicit Add control are the only creation triggers;
  blur neither submits nor discards. One submission snapshots one non-empty
  draft and one operation/record identity, locks duplicate submission, and
  never clears input or inserts an optimistic row. Confirmed success clears
  once, keeps input focus, scrolls only the row list to top under DESC or bottom
  under ASC, shows no visible success and announces `Added.` politely
  ([Item status presentation](#item-status-presentation)). Failure
  retains draft/focus without success scroll/signal and offers manual Retry
  with the same snapshotted operation identity. A known-offline attempt keeps
  the draft and focus; from Task 233 it changes nothing else and shows only the
  offline write-attempt toast, with no Retry (F18); until then it behaves as
  built.
  An unknown outcome reconciles before Retry or success; no in-memory Add queue
  or durable draft recovery is introduced.
- Add draft and one Scratch/row Edit draft are independent page-session state
  and may coexist. Same-Scratch work remains usable. Leaving the Scratch/route
  first resolves a dirty inline Save (Leaving an open editor, below), then
  applies the `VQ-03` continue-writing
  versus discard-and-move decision; no navigation-intent queue accumulates.
  Browser reload/tab close with dirty text uses the native unload guard.
- **Inline editing:** Context Edit changes only Scratch title; row Edit changes
  only row content. Both stay in their source surfaces. Save commits, Cancel or
  Escape restores base, valid blur saves, empty stays in validation, and an
  unchanged value exits without a write. Theme/locale toggle activation and
  Trash entry activation (Pool row Trash, Retro Mac Context `[X]`) are the
  explicit blur-save exceptions: the editor stays open and dirty while the
  Trash dialog is open. During Save/reconcile, the editor/draft stays
  visible and conflicting Edit/Trash/DnD/Cancel actions lock. Failure or offline
  preserves draft and logical focus; reconnection lets the user Save again but does
  not auto-save or create an offline queue.
- **Editor states** (F05, Phase 50): `Unsaved changes.` shows no text (the
  enabled Save is the signal); `Saving…` and
  `Checking whether your changes were saved…` become the loader, with Save and
  Cancel unavailable at once; `Saving before continuing…` becomes the loader
  plus the existing `Stay here`, the sentence in the tooltip; `Not saved.`
  becomes `!` plus the tooltip; `Offline. Your draft is still here.` is
  replaced by the offline write-attempt toast ([Toasts](#toasts)), and the
  draft stays in the editor. The conflict view stays as built. A save whose
  outcome is unknown (an error or the request timeout) shows `?` at once with
  `We couldn't confirm whether your changes were saved.` in the tooltip and a
  compact `Check again` in place of Save and Cancel; it is never resent, the lock
  stays until a terminal answer, and `Check again` reconciles read-only (Task
  245A, Phase 50 mi-2). An editor invalidated while it holds such a save shows
  the recovery view at once and checks once, read-only, in the background; a
  terminal answer releases the lock and the view stays. If that check fails,
  the view offers `Check again` and Close stays unavailable until a terminal
  answer; the check is never retried on its own (Phase 50 mi-3), except by
  the return-to-normal check of [Connection states](#connection-states) once
  its surface is gone.
- Editors capture `{record ID, base value, version, lifecycle}` in client memory
  and use SCHEMA CAS. A stale write never becomes last-write-wins. Text conflict
  offers inline use-mine/use-latest semantics against the acknowledged latest
  version. If another remote change arrives while that resolver is open, update
  its latest/base authority in place; never stack a second resolver or reset the
  user's draft. Pristine non-IME input may accept a remote value; dirty or
  composing input protects its draft. Staged/consumed/deleted rows or archived/
  deleted Scratches invalidate Save and may expose the draft for review/copy
  but never resurrect source truth. `VQ-04` owns the absent replacement
  surfaces.
- Scratch switch, another Edit, Archive, route exit, and Delete of another row
  use save-before-action with at most one visible pending intent. Trash
  Scratch is the one exception: its confirmation discloses the drafts and
  discards them on success instead of saving. The intent may
  be cancelled independently from the local draft. Edit entry focuses its
  editor; Save/Cancel returns to source Edit when it survives; conflict and
  validation retain editor focus; invalidated row removal selects next row or
  the Add input.
- **Leaving an open editor** (Phase 64, Task 306; user, 2026-12-24): another
  Scratch, 열기 or 보기 on a toast, a launcher result and the sidebar leave an
  open title or row editor in the same way, wherever the focus is. Unchanged
  text closes the editor, and emptied text (spaces only too) is dropped; the
  press goes on at once. Typed text is saved first and the same press then goes
  on by itself; a newer press replaces the one that waits. `Stay here`, a press
  on the Scratch or page on screen, and a dialog or launcher opened meanwhile and
  still open cancel it, and a move to another Scratch takes no focus from a field
  typed in by then. When the text cannot be saved, the page and the text stay and
  nothing goes on later by itself: offline shows the offline toast, a save that
  was not applied is sent again by the next press, and a conflict, or a recovery
  view with typed text, takes the focus.
  While the panel tells of a Scratch removed elsewhere, no editor holds anyone,
  once a save on its way is answered.
- **Row lifecycle and Delete:** Active rows permit Edit/Delete/drag. Candidate
  existence derives staged state; staged rows remain visible, de-emphasized,
  action-disabled, and not struck through. Consumed rows leave the active list
  but remain durable. Confirmed Delete is non-optimistic: the row stays in
  place as deleting/reconciling with locked actions and non-color status until
  authoritative success. Success removes once and only then recalculates empty
  and archive state; explicit failure restores Active without a special Retry
  button; an unknown outcome offers check-again rather than resending. Pending
  Delete locks Scratch/route navigation without queued navigation and uses the
  native unload guard.
- Delete success focuses next-visible then previous-visible under current sort;
  if neither exists, focus goes to Add for an ordinary empty state or the
  archive overlay heading when the deletion created completion. Failure returns
  to Trash and unresolved check-again retains focus. `VQ-05` owns unsupported
  state realization details; from Phase 50 the row and Add field statuses
  follow [Item status presentation](#item-status-presentation).
- Never-used/all-deleted-without-consumption uses an idea-creation empty prompt.
  All-consumed completion is distinct and follows the archive flow below; an
  empty-array `every()` result is never completion evidence.

#### Durable Staging

- Staging and `Nodes`/`Bits` subsection identity stay visible. Node candidates
  remain card/grid objects; Bit candidates remain list/rows, distinct through
  shape and information rather than color alone. Empty Staging stays quiet:
  no large or repeated placeholder card. Each independently scrollable list
  sorts `createdAt` DESC then stable ID, has no manual reorder or count cap, and
  preserves the 35/65 split and panel height.
- **Nodes zone width** (F10, MI-21, Phase 50): the `Nodes` zone is never
  narrower than one Node card, even where that bends the 35/65 split, and lays
  its cards in an auto-fill grid: one column when two cards do not fit, two as
  today when they do. All themes share it.
- A subsection label is just `Nodes` or `Bits` for zero or one presentation candidate. It receives a numeric prefix only at two or more (`2 Nodes`, `3 Bits`). For each type, this presentation total includes source-resolved durable candidates and visible non-draggable Stage projections in pending, unknown, or reconciling, counting an authoritative candidate and its operation projection with the same candidate ID once. Unstage adds no projection count and retains its durable candidate until authoritative disappearance. Unresolved-source integrity slots are not presentation candidates and are excluded from this total. Repository membership, authoritative counts, Archive eligibility and operation locks remain durable truth. The heading total is not a success claim. Authoritative `applied` and `already_applied` outcomes retain their SCHEMA semantics and show no visible success (feedback F01); the heading total still derives only from the current reactive candidate/projection inputs. Terminal projection removal follows the post-terminal presentation hold (amended 2026-10-18, MI-15). On `applied` or `already_applied`, a Stage projection whose candidate ID is already in the current snapshot is removed in the same commit; otherwise it stays as a post-terminal presentation hold: it keeps its current phase, copy and non-draggable shape, holds no lock or navigation guard, makes no new announcement, and keeps counting once with its candidate ID. The displayed phase is presentation only: the item is marked held, no lock, guard, live sentence or other consumer treats it as unresolved, and it keeps the interactivity it had while pending (a held candidate is not draggable; a held source row's grip, Edit and Delete stay disabled). The hold is checked when the result arrives and on every later snapshot. It ends when the snapshot contains the candidate ID (as a source-resolved candidate or an unresolved-source integrity slot), when a live-query read that started after the result returns without it, or when the subscription errors. `rejected`, `conflict`, `not_applied`, and failure are never held. No timer or elapsed time decides removal, and membership is never inferred before the snapshot. Stage projections render at the top of their list, newest first, where the candidate lands under the `createdAt` DESC sort. A pending Stage projection, and one held from pending, shows the candidate's icon and title in its final card or row shape and no in-card status line; its pending sentence is announced only through the Staging live region (2026-10-18, mi-14). Unknown and reconciling keep the attached line until Phase 50, which replaces every in-card line with the item status icon and tooltip: the loader after the delay for pending, `?` for unknown and reconciling ([Item status presentation](#item-status-presentation)). The subsection-local remote-arrival `new items` indicator remains separate and is never added to this total.
- The whole staged candidate root is the primary pointer/touch drag activator;
  it has no select/detail/menu behavior and no internal grip. Every grab point
  uses the same pointer-centered, type-specific compact `TriageDragToken` and
  the selected Mouse/Touch activation thresholds.
- `StagedCandidate` is durable synchronized domain truth, never Zustand/UI
  state. It is scoped to one Scratch, survives route/reload/device, and stores
  no display-label snapshot. `useStagedCandidates` joins
  `sourceBreakdownId` to authoritative row content. Candidate existence derives
  staged presentation and enforces one candidate per source stable ID; same-
  title rows remain independent. Duplicate Stage is a no-op; type change
  requires authoritative Unstage then a new Stage. This user-visible no-op does
  not collapse SCHEMA result semantics: the same proved postcondition may be
  `already_applied`, while a different duplicate/revision is
  `rejected` or `conflict` and never creates or changes a candidate.
- A snapshot miss, offline state, or delayed refetch never proves an orphan
  and never renders a broken candidate as normal. In the Postgres target the
  foreign key from a candidate to its source makes an orphan impossible, so the
  confirmed-orphan command and its `VQ-06` orphan status are removed (S18;
  Phase 46 removed the client path). There is no general operation history.
- Candidate existence blocks staged-source Save/Delete in the repository as
  well as UI. Rejection never auto-unstages, propagates an edit, or cascades a
  candidate. Staging does not consume the source row.
- Stage revalidates source ID/version/lifecycle/uniqueness before one durable
  command. Pending uses the candidate's semantic final type/shape, locks the
  source and dependent actions, and is not draggable, unstageable, or
  placeable. Confirmed success changes to staged. A proved not-applied storage
  failure removes only the pending projection and restores the unchanged
  Active source. A rejected/conflict result instead applies returned authority:
  a modified row refreshes, an already-staged row shows its existing candidate,
  and a deleted row leaves the list; none is auto-staged from the drag snapshot.
  An unknown outcome is checked once, read-only, right after it, and never
  resent. If that check fails too, the Stage projection or candidate keeps
  `?` and the operation lock, and its `?` is a button that runs the same
  read-only check (`Check again`; the tooltip adds `Select to check again.`).
  It turns unavailable at once; a terminal answer applies as the command's
  own result would and releases the lock; a check that fails returns to `?`.
  When the Scratch is removed elsewhere while a Staging command is held, or
  the held command's candidate leaves the list while its Scratch stays
  selected, one read-only check runs in the background and is never retried
  on its own; a held command gets at most one such automatic check (Phase 50
  mi-11, mi-12, user 2026-10-30), plus the return-to-normal check of
  [Connection states](#connection-states) while its surface is gone. No repeated pulse or
  layout-changing motion is permitted.
- A transient drag-time Staging target and the whole Breakdown section drop-
  back invoke the same Unstage command; there is no permanent unstage button.
  The Staging target overlays without resizing/blurring lists, and temporary
  scroll padding disappears with the drag. Same-type Staging drop is a neutral
  mutation-free cancel; opposite type is invalid and requires Unstage first;
  release/Escape/browser cancel elsewhere is silent and mutation-free.
- **Staging subsection drop region (user-adopted, 2026-10-17):** the `Nodes`
  and `Bits` subsections each accept their drop anywhere in the subsection —
  its heading row, including the count and the `N new` control, plus its well
  — so the heading is part of the target. Stage, neutral, invalid and
  unavailable meanings are unchanged, and the lower Remove target keeps
  priority where it overlaps a subsection. Hover feedback covers the same
  whole subsection. Heading controls stay clickable and are not targets of
  their own; well scrolling and observed-top clearing stay on the well. All
  themes share this region through one tree.
- At staged-candidate drag start, semantically invalid Grid columns expose an
  invalid signal under the existing Home/Level-3/hierarchy type rules; actual
  invalid hover adds a direct reason without replacing the column label. The
  whole Breakdown section simultaneously exposes an Unstage target, strengthens
  it with a direct return-to-Breakdown reason only on hover, and never obscures,
  resizes, or relabels existing Breakdown content. These transient signals clear
  on target exit or drag end and never blink, pulse, or trigger an automatic
  drop.
- Unstage uses the same post-terminal presentation hold (2026-10-18, MI-15): after `applied` or `already_applied`, the retained candidate keeps its Unstage operation state until a snapshot no longer contains it, until a live-query read that started after the result still contains it, or until the subscription errors. While its Unstage is pending, the candidate card stays dimmed and shows no in-card status line (2026-10-18, mi-14); in unknown or reconciling the card is not dimmed and shows its attached line (from Phase 50 its status icon); a held Unstage keeps the dimming of the phase it was held from. On Stage, the Breakdown source row stays dimmed from drop until the Stage settles and its hold ends, and changes in the same commit as the Staging region. Dimming follows operation state, not the drag state. After a Scratch switch, no commit shows the previous Scratch's operation rows, counts, remote-arrival indicator or Staging alert.
- Unstage keeps candidate/source staged until success. Success removes the
  candidate, restores the source's original created-at sort position, scrolls
  only the Breakdown list if needed, restores source focus, shows no visible
  success and announces `Returned to Breakdown.` politely (feedback F01, F04).
  Failure retains candidate/source and is retried through a new drag, not a
  separate Retry button. Inbox status never uses a toast (F08).
- Stage/Unstage failure feedback is a Staging-local alert that preserves focus,
  identifies the failed item and reason, and has an accessible `X` that closes
  only the alert. It never auto-dismisses by timer. It clears on `X`, a new
  operation for that candidate, authoritative candidate disappearance, or a
  Scratch switch; a later failure replaces the earlier alert. Exact appearance,
  wording, and placement remain with `VQ-06`. From Phase 50 (feedback F08) the
  band keeps only notices whose item has gone: the Stage failures and the
  stale-invalidation notices (changed-elsewhere drop cancellation, placement
  closed); an
  Unstage failure, whose candidate remains, shows `!` with its tooltip on that
  candidate instead, cleared by a new operation for that candidate, its
  authoritative disappearance or a Scratch switch.
- Pending/reconciling Stage or Unstage locks Scratch selection and internal
  route exit without queuing or auto-running a request. Unrelated same-Scratch
  row review, Pool use, and Grid exploration remain usable. Browser exit uses
  native unload; terminal success/failure simply removes the lock.
- Local Stage scrolls only its subsection to top without moving focus. Remote
  arrivals preserve scroll; when the user is not already at top they increment
  a subsection-local new-item projection, cleared on activation or observing
  the top and excluding hydration/Scratch-switch loads. Remote arrival is
  politely announced without focus theft. During remote invalidation, an
  active drag retains its visual snapshot only through release, suppresses the
  local drop mutation, then applies authority. An open stale placement closes,
  discards only its invalid Result Title draft, and restores focus to related
  source or the Staging heading if the source vanished.

#### Grid Explorer and dedicated search

- **User-selected Task 169 review amendment, 2026-10-07:** the following
  Explorer consumer contract applies to every current and future Inbox/Triage
  theme. It records the selected behavior; implementation, verification and
  task acceptance remain separate lifecycle actions.
- Explorer has one section-header row: native section icon/identity on the
  left and its dedicated search control on the right. There is no separate
  persistent path/breadcrumb row or second search toolbar. Removing that row
  does not remove the internal path, selected ancestor chain, column labels,
  navigation, attached path status, search-result breadcrumbs or Placement
  destination identity.
- Every ordinary-column and search-result Node/Bit uses the actual record's
  stored `icon` through the existing icon mapping/fallback (from Phase 67 a Node's by
  the project icons of DESIGN_TOKENS, while a Bit shows none, [Grid
  cards](#grid-cards-from-phase-67)). A saved icon change
  on the same record in the ordinary Grid is reflected through the same
  database/reactive projection in Explorer; separate browser-profile databases
  remain separate. Theme styling may change glyph size/treatment, not substitute
  a mock or render-time random identity. No new icon model or schema is introduced.
- Actual cards in the Inbox Explorer do not expose the ordinary Grid's options
  menu or Direct Archive action. Source-aware Newly Placed/Undo and attached
  reasons remain independent actions; Scratch Archive retains its own contract.
- Explorer rows are not drag sources. They expose no grab/grabbing cursor.
  A selectable Node uses a pointer cursor; a Bit row without an activation
  command uses the default cursor. Independent actionable controls retain
  their own cursor/focus treatment. Node destinations remain drop targets for
  Breakdown/Staging sources. Hover changes color only, without scale,
  translation, decorative shadow or stacking lift; keyboard focus, selection,
  reveal and actual drop-target feedback remain distinct.
- There is no `Done?` with its two buttons over a past deadline, on the Grid neither
  (Phase 67). An overdue, incomplete Bit
  retains a readable title/deadline, a subdued state surface and a small static,
  accessibly named overdue mark; overdue alone never implies completion or
  title strike-through. A completed Bit uses muted title/strike-through plus a
  static check mark. Title/deadline and independent NEW/Undo/reason/focus are
  not blurred or clipped. These are projections of existing deadline/status,
  not new completion/dismiss commands or writes to `pastDeadlineDismissed`.
  Priority remains the actual stored metadata.
  An all-day deadline (stored at local 00:00) passes at the end of its day:
  during its due day it is not overdue (`normalizeDeadlineForComparison`;
  user, 2026-12-19, Task 280 mi-6).
- **Complete Bit urgency** (R11, Phase 55): a complete Bit has no urgency: its
  Grid card does not blink and shows its deadline as a plain date, and it does not count toward the Calendar
  urgency dot (SCHEMA Key Queries, Global urgency). From Phase 67 a project whose
  items are all complete has none either (user, 2026-12-25), and the levels are two
  (SCHEMA Key Queries, Deadline urgency).
- **Explorer urgency (user-adopted, 2026-10-17, MI-10):** the ordinary Grid
  card's near-deadline urgency blink does not run in the Inbox Explorer. Every
  Explorer Bit row is static; its deadline text carries the urgency. So is its
  project card, whose mark carries it (Phase 67). On a Grid an urgent card blinks
  twice when the Grid opens ([Grid cards](#grid-cards-from-phase-67)).
- **Explorer truncated titles (user-adopted, 2026-10-19):** in every theme, an
  Explorer Node or Bit title cut by its ellipsis, measured when the tooltip
  would open, shows the full stored title in a tooltip above it while the
  pointer is over the title, or while the card itself holds visible keyboard
  focus (`:focus-visible`): a Node card reached by Tab, or a Node or Bit card
  focused by placement, reveal, Undo or arrival after a keyboard action. Bit
  cards stay out of the Tab order and focus behaves as before; focus that
  follows a pointer action shows nothing. A title that fits shows none. The
  tooltip is presentation only: Esc dismisses it until focus leaves the card or
  the pointer leaves the title; it does not show while a drag is active; it is
  attached to the title alone, and it and the card's Undo tooltip are never
  shown at once; the card's accessible name and description stay as they are,
  so the title is read once. From Phase 67 the cards of a Grid show the
  same tooltip, by the focus of their stop ([Grid cards](#grid-cards-from-phase-67),
  A cut title), and the tooltip stays inside the window and takes no press: one
  on it reaches what lies under it.
- **User-selected Node/Bit distinction amendment, 2026-10-08:** within the
  ordinary Inbox/Triage Explorer body, retain the existing Node-before-Bit
  groups and within-type ordering without an inter-type divider or visible
  `Bits` heading. Bit-only columns, including Level 3, begin at the normal item
  inset without reserved subsection-header space. Preserve full column labels,
  actual item identities/keys/refs, navigation/reveal/scroll, drop targets and
  independent NEW/Undo/reason/focus. Metadata and retained production states
  expand the actual card naturally. This common structure does not prescribe
  retro-mac geometry for other themes or change replacement-search composition.
- Explorer path, selected Node chain, open columns, and each column scroll are
  shared by the mounted Inbox page across Scratch switches; no per-Scratch path
  map and no automatic Home reset is created. Same-app-session route re-entry
  restores path/columns/scroll after active/reachable validation and nearest-
  valid-ancestor fallback. Re-entry restores data context but focuses the page
  heading/main landmark, not a stale deep control. Full reload/new session
  starts Home with reset column scroll.
- Ordinary remote insertions preserve path, selection, and focus. A column
  anchors its first visible stable ID plus viewport offset rather than a raw
  `scrollTop` when insertion would shift content. If a path ancestor becomes
  deleted/archived/unreachable/moved, remove the invalid suffix, fall to the
  nearest valid ancestor without sibling or ghost substitution, focus that
  ancestor or column heading, report non-blocking status, and close stale
  placement without a write.
- Explorer search is an Inbox-only mode inside the Grid Explorer section. It
  replaces the four-column body and focuses its one input in the right-hand
  slot of the single section header. While search is open, that field and its
  in-input X stay fixed above the replacement body's fixed state line and
  scrolling result list; there is no second input in the body. Explicit entry,
  clear/close, interrupted-search and focus lifetimes remain the approved
  dedicated-search contract. It does not reuse or
  extend global `useSearch()`/`searchAll()` and does not change the global
  search (the launcher's from Phase 61). Empty query/pre-search and no-results are distinct; clear is
  an in-input X. Search is unavailable while a direct/result-title/placement
  flow is open.
- The pure proposed `grid-explorer-search.ts` owner traverses every active Node
  and Bit reachable from every visible Home root. It excludes Chunks,
  archived/trashed items, system Nodes, hidden roots, and unreachable orphans.
  Whitespace tokens use AND matching across title and full breadcrumb, with no
  fuzzy/semantic correction. Rank is title exact, title prefix, title
  substring, split title/breadcrumb, then breadcrumb-only; ties follow stable
  Grid hierarchy order.
- Results are one flat typed Node/Bit list with title, full breadcrumb,
  ancestor ID chain, existing icon/color identity, hierarchy order, and
  relevance. Same type/title/breadcrumb duplicates receive visible textual
  disambiguation rather than exposed coordinates. Loading, no-results, stale
  refresh, and failure are distinct semantic states, with all results reachable
  through scrolling or production virtualization; `VQ-07` blocks the absent
  replacement body from implementation until a matching user decision.
- `useGridExplorerSearch` owns asynchronous request identity/cancellation,
  loading/error/stale response, and reactive data updates. Updates retain query,
  result scroll, and focus without an extra remote alert; if a focused result
  disappears, focus returns to the input.
- Click or Enter selection, Arrow Up/Down, and Escape are supported. Selection
  first revalidates the item and ancestor path as active and reachable. A stale
  result keeps search/query active, refreshes results, reports a non-blocking
  status, and performs no reveal or navigation. A valid selection clears
  active/interrupted query, restores columns, reconstructs the ancestor chain
  without leaving Inbox, selects a Node or reveals a Bit inside its parent
  path, and applies an event-ended (never timer-ended) reveal. Other item
  selection, path change, DnD start, search restart, or route exit ends reveal.
  Search result rows are not DnD sources.
- Starting a Breakdown/candidate DnD closes search and immediately restores
  columns/drop affordances. Only that interruption retains the query as
  page-local interrupted search; Drop/Cancel never auto-returns. An explicit
  reopen restores it. Result selection, X, Escape, or Inbox route exit clears
  interrupted state. Scratch switching preserves current Explorer search,
  results/scroll, path, column scroll, and reveal without forcing search focus.
  Route exit clears active/interrupted search and reveal; same-session re-entry
  starts normal columns rather than restoring search mode.
- Locally newly placed items enter results immediately. Undo from a result
  retains query and removes only that result, with source-restoration status and
  deterministic next-result/input focus.

#### Pointer placement and commit reliability

- Placement starts only from Mouse/Touch pointer DnD. Breakdown uses its grip;
  staged candidates use the whole root. While dragging near a valid column's
  top/bottom edge, progressively auto-scroll only that column without jumps.
  Invalid/other columns, the Explorer shell, and page never auto-scroll. Stop
  on edge exit/end, never change path automatically, and continuously hit-test
  the pointer-under target. Pointer release determines the final target.
- **Column drop region (user-adopted, 2026-10-17):** an open Explorer column
  accepts its column-level drop anywhere in its pane — the full-label header,
  including its `N new` count and path-status strip, plus the scrolling rows —
  so a column filled with Node rows keeps an always-visible column target. A
  Node row under the pointer still targets that Node; anywhere else in the pane
  targets the column's own parent (`Home` or the selected Node). Eligible,
  hovered and unavailable feedback covers the same whole pane. Header controls
  stay clickable and are not targets of their own; the header adds no
  auto-scroll zone, so edge auto-scroll stays on the row viewport's own
  top/bottom edges. A column with no selected parent stays disabled. All
  themes share this region through one tree.
- Home accepts Node only; Level 3 accepts Bit only; intermediate hierarchy
  constraints remain. Invalid hover performs no write. A full destination still
  enters the selected target-column placement affordance with visible full-
  target reason, disabled Confirm, and Cancel. It never selects a parent,
  sibling, alternate cell, or different target automatically. Confirm rechecks
  source/candidate versions and lifecycle, expected ancestor chain, target
  reachability/type, title limit, and an exact free cell.
- A staged drop opens its distinct target-column placement step. If source text
  exceeds the chosen result type's SCHEMA limit, `VQ-09` first requires the
  separate staged Result Title step; the draft does not edit source content.
  Direct placement first selects an allowed Node/Bit type plus destination,
  then advances to a distinct placement step. Direct source length `1–100`
  permits Node/Bit, `101–200` Bit only, and `201–1000` neither; direct placement
  has no hidden Result Title editor, truncation, or schema expansion.
- Each stage has explicit focus entry/containment. Staged confirmation focuses
  heading or safe Cancel, Result Title focuses its input, and direct type
  selection focuses its heading. Advancing focuses the new step; unavailable
  type exposes a non-color disabled reason. Cancel/Escape returns to source
  grip/card or its section heading if the source vanished. The column-scoped
  affordance is not converted into a full-screen modal merely for focus
  containment.
- Direct type, optional Result Title, confirmation, pending/reconciling, and
  result are one foreground flow. It locks Scratch switch, Grid path/search,
  new DnD, internal route exit, Archive, and conflicting Undo without queuing
  or auto-running an intent. Cancel/Escape mutates nothing and discards only an
  uncommitted Result Title draft. Reload does not restore an unconfirmed flow;
  native unload is used only when the draft is dirty.
- Confirm creates one stable operation/result identity and invokes the SCHEMA
  atomic command. Staged placement creates the actual result, consumes and
  advances the source, and deletes the candidate in one transaction. Direct
  placement creates and consumes together. Validation failure writes nothing;
  no partial compensation, best-effort one-sided state, alternate target,
  last-write-wins, silent retry, or title-based success heuristic is allowed.
- Pending/reconciling keeps source/candidate and affordance visible and locked;
  it never optimistically adds a result or removes source truth. Explicit
  failure keeps source state and offers manual Retry/Cancel; unknown outcome
  retains the operation ID and reconciles complete pre/postconditions before
  Retry. `VQ-08` owns unsupported reliability-state realization. Success
  focuses the actual created card and exposes the Newly Placed/Undo semantics.

#### Actual-card Newly Placed and Undo

- A placement result is a real repository Node/Bit rendered on the existing
  `NodeCard`/`BitCard` foundation, never a checkbox, string indicator, duplicate
  card model, or redesigned common card. Newly Placed is a page-session marker
  layered on that actual card and remains semantically distinct from selection;
  both may coexist. Repeated blink/pulse/flicker is forbidden.
  Actual-card reuse follows the Explorer consumer boundary above; it does not
  import ordinary Grid Archive or past-deadline command controls into Inbox.
- Only placement operations started and confirmed by the currently mounted
  Inbox page receive marker/Undo provenance. Remote, other-tab, or reloaded
  records render normally at stored coordinates. Stored `x/y` and Grid order
  do not change; the page projection temporarily pins locally newly placed
  Nodes above ordinary Nodes and Bits above ordinary Bits, newest completed
  operation first. Success reveals the pinned card. Newly placed Nodes retain
  normal selection/navigation/child-target behavior.
- Multiple markers coexist across Scratch and column switches. Inbox route
  exit ends marker, pinning, and Undo but leaves the actual records. Provenance
  and Undo eligibility are separate: ineligibility never erases the marker.
  Proposed `use-triage-newly-placed.ts` owns the exact mounted-page operation,
  dependency, and projection state.
- Undo atomically removes the unchanged result and unconsumes/advances its
  source. Staged provenance also restores the same candidate identity/type/
  creation provenance under SCHEMA; direct provenance restores only the active
  row. It never cascades or best-effort restores one side.
- Undo is eligible only while the result's creation snapshot/lifecycle/direct
  mutation evidence is unchanged, its source Scratch is active, and it has no
  surviving descendants or unknown mutation. While Trash is pending the
  operation lock already blocks Undo; an applied Trash, an Archive success or
  any other inactive owning Scratch makes Undo unavailable without a click,
  with the reason `Its Scratch was moved to Trash.` or
  `Its Scratch was archived.` Same-session reversible children can be undone child-first;
  once dependencies disappear, parent eligibility may recover. Non-mutating
  selection/navigation/search reveal does not revoke eligibility. An
  unavailable control stays exposed with an accessible non-color reason.
- The Undo control handles its own activation and never bubbles into the
  actual card's selection/navigation action.
- Eligible Undo remains available through completion/Cancel until Archive
  mutation starts. An open placement or pending Archive disables it with the
  owning reason and never implicitly cancels/retargets. Undo success restores
  work, immediately removes completion/overlay/reopen state, and announces the
  source restoration without cross-section scroll/focus theft.
- Undo is non-optimistic. The actual card and source remain while pending; one
  atomic result converges through Retry/reconciliation. Dirty Edit first uses
  the single save-before-action intent and revalidates Undo after Save. Pending
  Undo locks Scratch switch, other placement, Archive, route exit, and browser
  exit under the selected guards. In ordinary columns, post-success focus is
  next card, previous card, then column heading; in search it is next result,
  then input. Focus moves to an Undo slot status only as the answer to that
  item's own Undo; a not-applied Undo whose block by another operation clears
  keeps focus where it is (stabilization ST21, Phase 50 mi-6). `VQ-10` owns
  unsupported overlap/ineligible/reliability realization details.
- **Undo slot status** (feedback F07, F09, Phase 50). On Explorer Newly rows the
  Undo slot is also the Undo operation's status slot: `↶` (available), the
  loader (pending, after the delay), `?` as a button that checks again
  (unknown), `!` as a button that retries (failure). A `!` without an action,
  such as a conflict, is an unavailable, focusable button with its tooltip, like
  the existing unavailable Undo. Both an unavailable `↶` and an action-less `!`
  use `aria-disabled="true"`, never the `disabled` attribute, so they stay in
  the Tab order and their reason tooltip shows on keyboard focus as well as on
  hover. The always-visible status rail and its text
  recovery actions are removed; their sentences move into the slot tooltip,
  which adds `Select to check again.` or `Select to try again.` The row keeps
  its width. Replacement-search results import this Undo status treatment, as
  they import Tasks 156–157 today, so a result's trailing Undo uses the same
  slot rule (F06).

#### Completion and Archive Scratch

**Until Phase 73.** From then the Ideas page has no Archive (user, 2026-11-14 and 2026-12-31): the completion overlay, its complete
and reopen states, the Archive command with its recovery after a reload, and their copy leave the page and the code. When all
rows of a Scratch are placed, the Breakdown keeps its ordinary look, a row can be added and the title edited, and nothing
is announced. An idea that is done with goes to Trash (Trash Scratch). A recovery descriptor that an older tab left in `sessionStorage` is removed
unread. Everything in this document about the completion overlay, Archive Scratch and `VQ-11` and `VQ-12` ends with this section.
A choice to keep an idea as done comes with Phase 79 ([All rows placed, done and reopened](#all-rows-placed-done-and-reopened)).

Durable eligibility is exactly the approved SCHEMA predicate and is never
implemented as a vacuous `every()`:

```text
selected Scratch exists and is active
AND consumed Breakdown row count >= 1
AND unconsumed Breakdown row count == 0
AND staged candidate count == 0
```

- All-staged and all-deleted-without-consumption are ineligible. One consumed
  row plus deliberate deletion of remaining active rows may be eligible.
  A non-empty Add draft and an open/dirty/saving/conflicted/reconciling Scratch
  title editor are page-local presentation/dispatch blockers; they do not
  change the stored formula, are never auto-submitted/discarded/saved, and use
  `VQ-11` status. Clearing/resolving the blocker reruns eligibility.
- The first false→true transition in the mounted page opens the authorized
  Breakdown-scoped completion overlay with Cancel and Archive entry points.
  It affects Breakdown only, preserves current focus, announces readiness, and
  is a non-modal region before mutation: other sections and eligible Undo stay
  reachable. Blurred Breakdown controls are locked. Escape cancels only when
  focus is inside the overlay. Scratch Context title Edit is blocked while the
  overlay is open.
- Cancel closes the overlay, changes Context to complete, exposes reopen, and
  immediately restores the existing Add entry; the complete Context permits
  title Edit again until Archive dispatch. It writes no durable dismissal.
  A successfully added/restored active row or staged candidate removes
  overlay/complete/reopen immediately and reports lost eligibility; merely
  typing an Add draft shows its blocker without changing persisted completion.
  Reopen returns focus to heading/safe Cancel; Cancel returns focus to reopen.
- Switching Scratch before Archive dispatch defers the decision without a
  write and closes only that presentation. Returning in the same page session
  shows complete/reopen if still eligible, never auto-opens. Route exit/reload
  stores no overlay open/Cancel state. Entry/reload onto an already eligible
  Scratch shows complete/reopen; only a new mounted-page false→true transition
  auto-opens.
- Archive rechecks page blockers immediately before dispatch and rechecks
  active lifecycle, exact version, consumed count, unconsumed count, and
  candidate count inside one SCHEMA transaction. It sets only the Scratch
  `archivedAt`/version lifecycle and retains rows for existing Archive View
  restore. It is non-optimistic: the Scratch remains selected/in Pool and the
  overlay remains pending/reconciling until authoritative success. Pending
  locks Cancel/Escape, Undo, Edit, placement, Scratch switch, internal route
  exit, and duplicate Archive.
- Explicit failure leaves the Scratch active and provides manual Retry/Cancel;
  unknown outcome reconciles before any new operation. The approved, validated
  `PendingOperationRecovery` identity descriptor is the only Inbox workflow
  state permitted in `sessionStorage` across forced reload. It is written
  successfully before dispatch or Archive fails closed, contains no draft/
  payload/queue, and clears after terminal reconciliation. Reload resolves to
  archived/removed, not-applied complete/reopen, or unresolved section recovery
  before the initial Inbox projection. `VQ-12` owns unsupported reliability
  realization.
- Section recovery replaces the Inbox projection only while the projection is
  not ready, or for an Archive restored after forced reload that has not yet
  been shown in the workspace. An Archive started on the mounted page, or a
  restored one already shown there, keeps the workspace mounted from dispatch
  through selection handoff and terminal state, so mounted page-session state
  such as Newly Placed/Undo and Explorer search survives. The one exception is
  a recovery-storage failure after dispatch, which keeps its section
  projection. The Archive card appears only in its own Scratch's Breakdown; a
  pre-dispatch recovery-storage failure, which has no operation identity,
  shows in the Breakdown of the Scratch where Archive was activated.
- A non-success terminal result (not applied, rejected, conflict) or a
  pre-dispatch storage failure ends on Cancel or when the selected Scratch
  changes away from its Scratch by any path (Pool, external-removal handoff,
  Pool reconciliation), which dismisses it like Cancel with no write.
- Terminal success is committed and announced once. A later Archive on the
  same mounted page is then accepted as a new operation.
- After confirmed success, preserve current Pool search/sort and select the
  archived row's next-visible then previous-visible Scratch. If a filtered list
  has a visible successor, focus its Selected Scratch Context. If a filtered
  list has no visible result, select no hidden Scratch and focus search
  input/clear.
  If no active Scratch exists without a search filter, show true Inbox empty
  and focus its primary action. Never navigate automatically to Archive View.
  Focus moves from the Archive slot to the destination in the render that
  shows the destination; at no point does it rest on the document body.

### Ideas page (from Phases 78 and 79)

Real-use DECISION "Visual stage bundle 9"; mockup DECISION "Inbox/Triage status display", "Inbox, bundle 7" and "Inbox changes to main"; Korean-first DECISION ("Real-width
check"). Data: SCHEMA [Hooks 4, 13 and 15](SCHEMA.md#15-scratch-archive-eligibility), [Atomic command matrix](SCHEMA.md#atomic-command-matrix). Looks: DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phases 78 and 79)".

This section says what changes in the [workspace above](#inbox--triage-workspace-rendered-for-systemrole-inbox). Phase 78 builds the list, the head, the rows and the candidates, and the outcome of
every command of the page; Phase 79 the map, its search, placing and the done ideas. Where it says otherwise than the sections above, it wins from the phase that builds it, and what
it does not name stays. The page speaks the device's language. An idea is a Scratch, a row a Breakdown row, a candidate a staged candidate, the map the Grid Explorer.

#### What became of a command

Phase 78, for the whole page at once, since its halves share one lock. It replaces [Item status presentation](#item-status-presentation) but for its first point (success shows nothing and is
spoken once), and every `Check again`, `?`, `!`, "not applied", "conflict" and "reconciling" of the sections above.

- **On its way:** after `DISPLAY_DELAY_MS` the loader, on the row, candidate, card, button or field that it is about. Nothing else shows a state. As before nothing is shown as done before the
  answer, and the lock keeps other commands of the page away meanwhile.
- **No answer:** the request is not sent again by itself. The account is read again after the request has ended, and the command is judged from its own rows by SCHEMA's matrix, by a pure function for
  each command. No reconcile function is called.

  | It turns out | What shows |
  |---|---|
  | done | as if it had been answered |
  | not done | a toast that names the row or the idea and what did not happen, with 재시도 (below). What was typed stays in its field |
  | changed meanwhile | "'{이름}'이(가) 다른 탭에서 바뀌었어요" (알림-52) with 보기, in the calm colour, without a line timer |
  | not known, since the read failed too | "'{이름}'이(가) 저장됐는지 확인하지 못했어요." (알림-16) with 재시도 |

- **Refused:** the answer's code says what shows. 재시도 stands only where another press can help.

  | Code | What shows |
  |---|---|
  | `cell_taken` | the toast of what was not done, with 재시도, which places into the nearest free cell of the same project |
  | `invalid_target`, `not_found`, and `conflict` | changed meanwhile, as above: the idea is done or in Trash, the row was placed or staged, the project is gone |
  | `account_limit` | by its table: rows 알림-53, tasks 만들기-92, projects 만들기-93; without a number and without 재시도 |
  | no free cell in the project | 빈 칸이 없어 '{줄}'을(를) 배치하지 못했어요 (알림-55), without 재시도 |
  | another | the toast of what was not done, with 재시도 |

- The lock ends with each of these, so nothing on the page waits for a check any more, also when what the command was about has left the page.
- **재시도 sends the same command once more, with the same ids and versions, by a press only.** It cannot take effect twice: what had been done answers `already_applied` and counts as done. When the rows have moved on, the answer is "changed meanwhile". Offline nothing is sent, and the offline toast shows. While
  another command of the page is on its way a press does nothing and the toast begins its 6 seconds anew.
- **A title or a row that is being edited** has no toast when it is not saved: 저장하지 못했어요. 다시 시도해 주세요. (만들기-97) stands under its field, and 저장 sends it again. Only "not known" is a toast.
- **보기** goes to the idea and the row, brings it into view and marks it. It never throws away what is being written: in the same idea the text of the field stays; for another idea the question 계속 쓸까요? comes first; a
  row or a title that is being edited is saved first ([Leaving an open editor](#breakdown-and-selected-scratch-context)). Without a place to go, since the row is placed or gone, it goes to the idea; when the idea is gone too, the toast has no 보기.
- Words of today that say a state go with it. What else closes by itself since another tab changed it (a drag, a card of placing, the map's path, a result of its search that is gone when it is chosen) says 알림-52 too, without 보기 when nothing is left to go to. The search of the map has no words while it reads; when it cannot, 검색하지 못했어요 (아이디어-158) with 재시도.
- The toasts, each one sentence:

  | Not done | Row of the copy table |
  |---|---|
  | a row added, deleted | 알림-43, 44 |
  | made a candidate, taken out of the candidates | 알림-45, 46 |
  | changed to a task, to a project | 알림-47, 48 |
  | placed, a placement undone | 아이디어-75, 알림-49 |
  | an idea kept as done, reopened | 알림-50, 51 |
  | an idea moved to Trash, its Undo | 알림-54, 휴지통-4 |

#### The list

- Ages and dates are those of `format-date.ts` in the page's language, here and in the head; the fixed English forms of [Scratch Pool and Context creation-date metadata](#scratch-pool-and-context-creation-date-metadata) end with Phase 78, its `createdAt` stays.
- The head has the title 아이디어 and the number of open ideas, "2 / 7" while searching. The status band goes, with Review new, Dismiss and the line about a hidden selection. The search field has an `×` while it holds text.
- An idea that came from elsewhere, not one written or brought back by 되돌리기 in this tab, has NEW in its row, and in the folded list a dot on its button, until it is selected or the page is left.
- The trash button stands on the selected row and on the one under the pointer or the focus.
- **Folded at first** when the window is narrower than 1440px. Opened there it pushes the rest aside; at 1024 it may lie over the page, which the user sees at the stage. It still folds by itself when a row is begun.
- The folded list holds open ideas alone.

**Done ideas** (Phase 79). At the end of the list a group 완료 with its number, folded at first, the idea finished last on top. Each has a ✓, its age and the trash button by the rule above.
- While searching, those that match stand under the group's head, open; the head counts open ideas only.
- A launcher result for a done idea opens the group and selects it. When no idea is open, the group stands under the empty page's words. Its state is kept as the other state of the list is, until a reload.
- The sidebar's badge counts open ideas.
- Where the rules of selection above say an active Scratch, an open idea is meant. A done one is selected only by a press, a launcher result, 보기 or its Undo, and a reload selects an open one.
- The task window, which can still open on an idea by its address, shows no circle there: an idea is finished on this page alone.

#### The head and the rows

- **The head:** 선택한 아이디어, the title, when it was added; 수정, 최신순 or 오래된순, the trash button. While the title is edited 취소 and 저장 stand in the place of the first two and the trash button is dim. Where the area is 440px wide or
  less the buttons stand under the title.
- A candidate's row is dashed and has the tag 프로젝트 or 할 일. The row added last has NEW until the next one or until the page is left.
- **Changed in another tab while it is edited here:** after 저장 one line stands under the field: 다른 탭에서 '{줄}'(으)로 수정됐어요 (아이디어-155) with 수정본으로 바꾸기 (아이디어-156), which takes that text. 저장 once more keeps the own text, held to the version that the
  line shows; when it has changed again by then, the line says the newer text. The title has the same. It replaces the view with both texts.
- **The row is gone, placed or a candidate by then:** the typed text stays in a view with 저장하지 못한 글 (아이디어-168), 이 줄은 더 이상 고칠 수 없어요 (아이디어-169), for a title 이 아이디어는 더 이상 고칠 수 없어요 (아이디어-170), 쓰던 글 모두 복사 (아이디어-86) and 닫기, as today.
- The cue 아래에 더 있어요 shows that there are more rows; the map's columns and the search results have it too.
- **Deleting a row** asks by the [question window](#question-windows-from-phase-74), text alone, red. A held `Enter` neither answers nor closes a question, nor the one about leaving.
- **Leaving with a text begun** asks 계속 쓸까요? with 삭제 후 이동 and 이어서 작성, as it does.

#### The candidates

- Two wells with "프로젝트 2개" and "할 일 2개" over them, 여기로 끌어 오세요 while one is empty. There are no notices in them.
- **A candidate dropped on the other well changes its type** ([Change staged type](SCHEMA.md#atomic-command-matrix)) and stands first there. On its own well nothing happens, without a word. Both wells light up while one is dragged.
- Taken out by a drop on the rows or on the strip 후보에서 빼기, which comes and goes with a short motion, still under reduced motion.
- A project's card shrinks only where its well is narrower than 84px.
- What came from elsewhere shows at once, with "1 NEW" and NEW.

#### Moving an idea to Trash, and back

- **The question** (Phase 78): 아이디어를 휴지통으로 옮길까요?, "'{이름}'은(는) 휴지통에 30일간 보관되며, 그전까지 복원할 수 있어요" (아이디어-6), 취소 with the focus and 휴지통으로 이동, which is **not** red. It says nothing of rows, candidates or a text
  that was begun. It closes with the press. The panel below asks nothing.
- The row shows the loader until the answer; then the idea goes, the next one is selected (the [rules](#scratch-pool) above), and the toast of [Move to Trash](#move-to-trash-and-undo-from-phase-60) shows with 되돌리기.
- **되돌리기** is `restore_bit()`: the idea is back with its rows and candidates (SCHEMA Hook 4), a done one among the done ones, whose group opens. It is selected again (user, 2027-01-01). One exception: while a text is begun or a title or a row is being edited in another idea, or something is being placed or on its way,
  what is on screen stays. Pressed on another page, it leads nowhere. A restore in Trash brings the same back.
- The trash button is unavailable, with its reason, while a command is on its way (저장이 끝난 뒤 다시 눌러 주세요, 아이디어-159) and while something is being placed (배치를 먼저 끝내거나 취소해 주세요).
- **Trashed in another tab:** the window 다른 탭에서 휴지통으로 옮겼어요 in the look of the board, for an idea that was archived or deleted for good too. It counts down five seconds with the line timer; with a text begun it waits, without a countdown, and offers the text
  to copy. Its words by where it leads and whether it stands still: 아이디어-23, 160 to 163. It holds the focus alone; a window over it keeps its own.

#### The map

Phase 79.
- **Heads:** 홈, and for the others the level with the project whose content the column shows: "1층 집안일"; without one, "1층". A long name is cut and shown whole in the tooltip.
- **From elsewhere:** an item that another tab or device adds to an open column is held behind "1 NEW", so that the list does not move. A press shows it at once, otherwise it comes after 5 seconds, which nothing draws
  and which stand still while something is dragged or the pointer is over that column. It stands after the projects, first among the tasks, with NEW. An item that only moved there or came back from Trash counts as such too. What this tab made itself is never held and comes at once: a placement, its Undo, a project or a task made by `+`, the launcher or the create window, a move, and what 되돌리기 brings back.
- **Search:** the results lie over the columns in two groups, 프로젝트 and 할 일, each in the order of today, in the rows of the launcher: the found letters marked, a project's path as text, a task's as its project's chip with the
  [balloon](#the-balloon-of-a-chip), a finished task dim. Equal titles in one place have "1 / 2". A choice shows it in its column.
- A column that refuses what is dragged turns red only under the pointer. The card under it says 여기에 배치.

#### Placing

Phase 79. The steps, their rules and the 100 characters stay ([Pointer placement](#pointer-placement-and-commit-reliability)).
- The card (배치 확인, 무엇으로 배치할까요?, 프로젝트 이름 정하기) stands at the top of its column. One that is taller than the column lies at the lower right of the map, and its column is painted as the place. The path takes up to two lines.
- When it was not placed, the card closes, the candidate or row stays, and the toast tells.
- **Undo** of a placement, when it cannot be: 배치한 뒤에 바뀌었어요 (아이디어-74) when it was changed or something put into it, and when its idea was archived by an older tab; what was placed inside it first, 안에 배치한 것을 먼저 되돌려 주세요 (아이디어-164); from a done idea 완료한 아이디어예요. 다시 연 뒤 되돌려 주세요
  (아이디어-157); from one in Trash 아이디어가 휴지통에 있어요. 복원한 뒤 되돌려 주세요 (아이디어-165); while a text is being edited 고치던 글을 먼저 저장하거나 취소해 주세요 (아이디어-166); on its way 아이디어-159; while placing 아이디어-72.
- A row of more than 200 characters, dropped on the map: 200자를 넘어 바로 배치할 수 없어요. 먼저 후보로 옮겨 주세요 (아이디어-167).

#### All rows placed, done and reopened

Phase 79.
- **The panel** 모든 줄을 배치했어요 stands in the place of the rows, without a veil and without 취소, when the idea has at least one placed row, no other one and no candidate: at the moment the last one is placed, and each time such an idea is opened. It goes while the field holds a text and comes
  back when that is empty. It is not there after 다시 열기, until a row is added, one is placed anew or the page is left.
- **완료로 남기기** is server-confirmed with the loader in its button, tells nothing, moves the idea into the group 완료 and selects the next open one. **휴지통으로 이동** asks nothing and is the move above.
- **A done idea:** ✓ 완료, its title, "2분 전 완료 · 2일 전 추가", 다시 열기 and the trash button; 모든 항목을 정리했어요 in the place of the rows; the field is locked with 줄을 더하려면 다시 여세요. Nothing of it is dragged or edited. The time of finishing is its `mtime`.
- **다시 열기** brings it back among the open ones, selected. Done or reopened in another tab, the page follows without a window; a text begun for an idea that was finished elsewhere stays and can be copied.
- All rows deleted and none placed: 줄을 모두 지웠어요, no panel.

#### Moving by key

Phase 79, its last task, which can be left out (user, 2027-01-01). It ends the pointer-only rule of Architecture Decision 12 for this page.
- `Space` on a row's grip or on a candidate lifts it, the arrows go to the nearest place on screen that takes it (the two wells, for a candidate the rows, the open columns of the map and their projects), `Space` drops, `Esc` gives up. The strip of keys and the spoken words are those of
  a card ([Item menus and Grid keyboard](#item-menus-and-grid-keyboard-from-phase-60)). A project that is not on screen is opened first, as by pointer.
- A drop on the map opens the card as a drop by pointer does, with the focus in it.
- A click never follows a drag that `Esc` cancelled, and no internal id is spoken (Phase 78).

### Archive screen (from Phase 73)

Real-use DECISION "Visual stage bundle 8"; mockup DECISION "Archive, R18" and "Archive by theme"; Korean-first DECISION (the reading view, 2026-12-08 and
2026-12-09). What is in it: SCHEMA [Key Queries](SCHEMA.md#key-queries), Archived projects. Looks: DESIGN_TOKENS [Visual Stage
Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57), "Parts (Phases 73 and 74)". It holds finished or paused projects as a record; nothing in it goes away by itself. It
speaks the device's language and stays at the Archive Node's address.

**The first page.** The title 아카이브 with the number of covers, and under it 성공과 실패의 경험을 모두 담아 미래의 자산으로 남겨 두세요, with covers and without. At the right the
search, 최신순 · 오래된순 · 이름순 (by the day of archiving; by name digits first, then Korean, then English), and 표지 · 목록.
- **A cover** is one archived project with everything in it: the band with where it was, its drawing in its colour, the day it was archived, its title, how many
  projects and tasks are in it (what is zero is left out), and a ✓ when everything in it is done (SCHEMA nodes, Completion).
- **The list** groups by the year of archiving, with large titles; a row starts with the project's icon (user, 2026-11-18; the board draws a square) and has the
  same facts.
- A project archived on its own has its cover even when the one above it is archived too, and that one neither shows nor counts it.
- **Empty:** the drawing and 보관된 프로젝트가 없어요, without a number, search, sort and layout.
- In a narrower window fewer covers stand in a row; at 1024 the tools stand under the title, and the list drops the number of items first (shown to the user at the stage).

**The chip.** The band shows the project above as its chip: icon and name on the pale ground of its colour. From Home it is "⌂ 홈". The list's row and the reading
view's cover have the same. On the pointer and on focus a balloon says the whole path, "홈 › 팀 워크숍".
- When that project is in Trash or in the Archive, the chip has no colour and the icon of Trash or of the Archive, and the balloon a second line: 상위 프로젝트가 휴지통에 있어 홈으로
  복원돼요 (아카이브-107), 상위 프로젝트도 아카이브에 있어 홈으로 복원돼요 (아카이브-108). When it is deleted for good, "⌂ 홈". When it is in both, Trash is named, here and in the toasts.
- It is the one place where a project shows the project above it as a chip; elsewhere a chip is for a task ([Bit Detail Popup](#bit-detail-popup-modal--not-a-route)). The
  part and its balloon are shared with the Calendar, the launcher and the Trash; the first phase that needs the balloon builds it.

**Search** finds the project's title and the titles of the projects, tasks and steps in it. A cover found by something inside names the first match in reading order, "할 일 › 단계", with the found
word marked. The line over the covers says "'{이름}' · {n}개 중 {n}개" (아카이브-16). Nothing found: 일치하는 결과가 없어요, what the search looks at (아카이브-19) and a button that clears it.

**Opening and the menu.** A click or `Enter` opens the reading view; from a search it scrolls to the match and marks it for a moment. The menu ([Item menus](#item-menus-and-grid-keyboard-from-phase-60)) opens by
right-click, `…`, the menu keys and a hold. The covers are one Tab stop with the arrow keys; `Delete` and `Backspace` move the project to Trash, with the toast and Undo of [Move to
Trash](#move-to-trash-and-undo-from-phase-60). A cover has no selected look; the one whose menu is open looks pressed. When a cover goes, the focus is on the next one, else the one before, else the title.

**The reading view** is the project's own address, `/grid/[nodeId]`, also from a bookmark or by a step back. The address of a project inside an archived one is replaced by that of the
cover that holds it, scrolled to that project. Everything in it is read and nothing changed: no menus, no task window, no drag; to work on it, restore it.
- **The bar:** ← (아카이브로 돌아가기), the level of each column (홈 · 1층 · 2층 · 3층) over it, 모두 접기 or 모두 펼치기 as one button, 그리드 · 트리, 복원. A line under it shows only while cards lie under it.
- **At the left** the cover with 보관일, 마감일, 구성 and 진행률 (tasks done of all tasks), and 차례, the list of its projects. They stay in place while the cards scroll; 위에 or 아래에 더 있어요 says
  that there is more.
- **그리드:** one column for each level, one card for each project, its projects and then its tasks with their dates, priorities and steps, each beside the row it belongs to, joined by a line. All cards are open at first; a
  press on a card's head closes it, and the cards inside it move up beside the head. What is closed is not remembered.
- **트리:** the same as a tree, with the levels on its projects. It is a part that draws from one Node id, so that a live project can use it later.
- **Width** follows the reading area, not the window: columns of 346px down to 280, then down to 226 with the card's head on two lines, then the area scrolls sideways, with 오른쪽에 or 왼쪽에 더 있어요 when no column is cut in half. In a
  narrow area 모두 접기 and 그리드 · 트리 are icons with their names in a balloon.
- `Esc` and ← lead to the Archive, where the search and the place in the list are as they were. The sidebar marks 아카이브; there is no path, and what `+` and the launcher make goes where it goes from the Archive. The tab's title is the project's.
- When another tab restores the project, the address shows its Grid; when another tab trashes it, the unavailable screen.

**Restore** asks nothing, from the menu or the reading view, and is server-confirmed with a loader. From the reading view it leads to the Archive. Then the toast of [Restore toasts](#restore-toasts-from-phase-73) shows.

**Before the account's items are read** nothing is said to be empty, here and in Trash.

**Remembered by the device:** 표지 or 목록, the sort, and 그리드 or 트리. A search is not.

### Archiving a project, and its Undo (from Phase 73)

One owner for the card's menu, a Favorite's menu, the suggestion below and later the path's menu.
- The project hides at once ([Write feel](#write-feel) group 2). When the server confirms, the toast reads "'{이름}'을(를) 아카이브로 옮겼어요" (알림-30), or "'{이름}' 외 {n}개를 아카이브로 옮겼어요" (알림-31) with
  `{n}` counted as for [Move to Trash](#move-to-trash-and-undo-from-phase-60), and has 되돌리기 and the 6-second line timer.
- **Undo** is `undo_archive_node()` (SCHEMA Hook 11, "The Undo of an archive"); everything else is as the Undo of a Move to Trash: the pending toast, offline, a lost answer, an account that was left, nothing resent. It closes the toast.
  When the project went to Home because the one above is in Trash, 아카이브-104 says so, without a button. A project above that was archived meanwhile comes back whole with it. Failures: no cell, 휴지통-11, for Home 아카이브-106, without 재시도; in Trash by then, 알림-34, and deleted for good, 휴지통-4, both without 재시도; another, 휴지통-4 with 재시도. On Home because the one above was deleted for good, 휴지통-6 with 홈, without a button.
  Both name the project that is on Home now: when 집안일 went there with 이사 inside it, the Undo of 이사 names 집안일 (user, 2027-01-01).
- **A refusal** puts the card back: "'{이름}'을(를) 아카이브로 옮기지 못했어요" (알림-33), each with its own title. When another tab has put the project in Trash the card goes, and the toast is 알림-34.
- When the project on screen, or one above it, is archived, the screen goes one level up ([Favorites](#favorites-from-phase-70)); Undo brings the card back and leaves the screen where it is.

**The suggestion** (user, 2026-11-14 and 2026-12-29). When the last open item in a project is finished on this device, by a task's check or its last step, on any screen, one toast says "'{이름}'을(를) 모두 끝냈어요" (알림-32) with 아카이브로 이동 (메뉴-68), 6 seconds
with the line timer.
- It comes when the server has confirmed. It looks at the data and not at the place of the press: a project whose counted items are all complete now and were not before this write (SCHEMA nodes, Completion), on Home too.
- When several levels are finished at once, only the outermost is named. A project is suggested once on a device, whatever became of the toast; when the outermost was suggested before, none shows.
- What finishes a project without a completion (its last open task moved, trashed or archived) suggests nothing, nor does another tab's or device's change.
- The button archives as above, and the toast becomes the one with Undo.

### Restore toasts (from Phase 73)

For both screens; one sentence each, with where it went in bold (user, 2026-12-29). The path is the one it has after the restore. That it took another cell is not told.

| Restored | Toast |
|---|---|
| into its project or Home | '{이름}'을(를) **홈 › {이름}**에 복원했어요 (휴지통-6, 아카이브-17) |
| with trashed projects above it | '{이름}'을(를) 상위 프로젝트와 함께 **홈 › {이름}**에 복원했어요 (휴지통-8); with **아카이브 › {이름}** when that project came back to the Archive |
| from the Archive to Home, the project above in Trash | 상위 프로젝트가 휴지통에 있어 '{이름}'을(를) **홈**에 복원했어요 (아카이브-104) |
| from the Archive to Home, the project above in the Archive | 상위 프로젝트도 아카이브에 있어 '{이름}'을(를) **홈**에 복원했어요 (아카이브-105) |
| from Trash back to the Archive | '{이름}'을(를) **아카이브**에 복원했어요 (휴지통-9) |
| from Trash into an archived project | '{이름}'을(를) **아카이브 › {이름}**에 복원했어요 (휴지통-127) |
| an idea | '{이름}'을(를) **아이디어**에 복원했어요 (휴지통-10) |

- **열기** opens the project's Grid, the task's window, the Ideas page with the idea, or in the Archive the reading view. **되돌리기** is `undo_restore()` with what the restore answered (SCHEMA Hook 5, "The Undo of a restore"): the item is back
  in Trash or in the Archive with its old dates. Pending, offline, a lost answer and an account that was left are as for every Undo; when it fails, 알림-35 with 재시도.
- **Failures:** no cell, 휴지통-11, on Home from the Archive 아카이브-106, without 재시도; in Trash by another tab, 알림-34, and the row goes; deleted for good by another tab, 휴지통-4 without 재시도; another failure, 휴지통-4 with 재시도.
- When the answer is lost and the item turns out to be back, or another tab had restored it already, the toast has 열기 alone, since what the restore changed is not known (told to the user, 2026-12-31).

### Archive View Surface (rendered for `systemRole: 'archive_view'`)

Until Phase 73; from then the [Archive screen](#archive-screen-from-phase-73).

A **portal, not a container** — archived items keep their original `parentId` (from Phase 69 a project whose parent is deleted for good has none, SCHEMA Hook 6); the surface queries all items where `archivedAt` is set (it does not read its own children).

- **Grouping:** by original parent Node (archived L0 Nodes form their own top-level group). **Sort:** `archivedAt` descending within each group. **Search:** filters by title.
- **Restore:** single-item (↩) clears `archivedAt`; BFS auto-placement if the original cell is occupied; restoring a Bit whose parent is archived restores the parent chain (±5s window, Hook 11). Bulk restore is not in v1. **From Phase 69** a Node whose cell is taken goes to the first free cell of the Grid's left half (then of the right half), and one that was archived on its own goes to Home, alone, when its parent is in Trash or in the Archive too; an item that another tab has put in Trash meanwhile is refused, today's failure toast shows and the row leaves the list (user, 2026-12-26).
- **Tone:** warm/dignified (distinct from Trash's destructive tone); completed items show ✓.
- **Visual:** existing griddo baseline UI/tokens in Batch 1 (no dedicated Archive View theme source; future global theme system may affect it via global tokens).

### Direct Archive (context menu)

Any non-system Node or Bit can be archived from its ordinary Grid context menu (no Review Mode required) — sets `archivedAt` with cascade (Hook 10). System Nodes are excluded. **From Phase 60 only a Node:** Archive leaves the Bit menu (mockup DECISION "Archive, R18"); Bits already archived on their own are deleted by Phase 72 (user, 2026-12-29; SCHEMA Hook 10), and `archive_bit` stays until its contract (PROMOTION_MAP §4). **Completion does not auto-archive**; completed-but-unarchived items remain in place on the grid until the user archives them. **From Phase 69** an item that another tab has already put in Trash is refused: the failure toast shows, and the card leaves with the row that the answer carries (user, 2026-12-26). **From Phase 73** it has a toast with Undo and the sentences of [Archiving a project](#archiving-a-project-and-its-undo-from-phase-73).

The user-selected Task 169 review amendment excludes this menu/action from
Inbox/Triage Explorer in every theme. That presentation boundary does not
change repository Archive/cascade/restore behavior or Scratch Archive.

---

## Account Entry And App States

SaaS conversion (DECISION S07–S43; feedback F02, F11, F13, F14, F16 copy
alignment and F17–F20 within SaaS S41). Exact copy is in
[Feedback copy](#feedback-copy). Surface looks are a Decision prerequisite
(`DP-SAAS-01`, `DESIGN_TOKENS.md` §SaaS App-State Surfaces); semantic tokens
only (S40).

### Account entry

1. **Narrow window.** While the viewport is narrower than 1024px the
   narrow-window notice covers the app (S42 (4); Phase 48). The app stays
   mounted and `inert` beneath it, so widening the window again brings back the
   same screen with its drafts and Inbox state. A visit without a session
   creates no guest while the window is narrow; entry continues once it is wide
   enough.
2. **Session.** A visit without a session signs in anonymously and becomes a
   per-visitor guest (S10, S23). In production Cloudflare Turnstile guards that
   sign-in; when it needs an interactive check, its widget appears inside the
   app-level frame, since there is no sign-in page (S42 (3)). The session lives
   in that browser, so the same browser returns to the same guest until the
   guest is cleaned up 7 days after its last visit (S42 (5)).
3. **Account preparation.** `ensure_account()` (SCHEMA §Account preparation)
   records the visit, creates or normalizes the system Nodes and, for a new
   guest, copies the demo seed.
4. **Snapshot.** `get_snapshot()` loads the whole account
   ([Architecture Decision 19](#architecture-decisions)). Until it is ready the
   app-level loading screen covers the window, shown only after
   `DISPLAY_DELAY_MS` (300ms), so a fast load shows nothing and an empty Grid
   never reads as lost data (S26, F02, F19).
5. **Ready.** The app renders as today. `/` stays the L0 Grid.

There is no sign-in page, no `/demo` route and no top banner (S23). Before
Phase 48 there is no Turnstile and no OAuth; locally, browser checks sign in as
a local test user with email and password (S20). From Phase 48 local Supabase
also runs OAuth and Turnstile ([Environments And Hosting](#environments-and-hosting)).

**Several tabs** (user, 2026-10-22). The session is shared by every tab of the
browser. When another tab signs in, signs out or switches to a new guest, this
tab drops its snapshot and repeats steps 3–5 for the new user behind the
loading frame. Only the tab whose user pressed `Sign out` creates the new
guest; the other tabs follow that session. Two tabs on a first visit may each
create a guest; both converge on the session stored last, and the extra guest
is never shown again and is cleaned up 7 days later.

### Signing in from a guest (from Phase 82)

Real-use DECISION "Visual stage bundle 10" (user, 2026-12-04 and 2027-01-01); it replaces "a guest is never converted" (S23) for the first sign-up. Measured on the local
auth server on 2027-01-01 (same entry). It starts from the guest's window. The session-expired screens have no guest to keep and sign in as before.

1. **The sign-in button links.** The app asks the auth server to link the provider's identity to the guest (`linkIdentity()`), with the provider's account chooser.
2. **An identity that no account has:** the guest itself is the account from then on, with the same user id. The token says so at once. Entry goes on as always; `ensure_account()` removes the
   untouched demo items (SCHEMA [Demo items at the first sign-up](SCHEMA.md#demo-items-at-the-first-sign-up-from-phase-80)), and when it removed any, one toast says it once (계정-60), in the tab whose call answered with the number.
   The link writes no name into the user's own data, so the window's title falls back to the name that the identity holds, before the email.
3. **An identity or an email that an account has already** (`identity_already_exists`, `email_exists`; the second when the same email signed up with the other provider): the visitor is back as the guest, with everything.
   - **First the guest's session is refreshed once.** The server gives the first code also when the identity is the guest's own already, after a link whose answer was lost. When the new token is no guest's, the link had succeeded and entry goes on as in point 2. The same refresh follows a link trip whose code could not be exchanged. When the refresh gets no answer, the trip counts as not completed (point 6) and nothing is asked; when the server refuses it, the session-expired screen shows, as today.
   - The app asks `count_guest_items()`. At 0 it signs in to that account at once.
   - Otherwise a window with two ways asks first ([Question windows](#question-windows-from-phase-74)): 게스트로 계속, which closes it, and 원래 계정으로 로그인, with the number of items that cannot be seen again. When the number could not be read, or the guest is from before Phase 80 and has none, it asks without one (계정-59).
   - `Esc` does as 게스트로 계속. The window stands over Home, not in the account window.
4. **Into the existing account** the visitor goes to the provider a second time, now without `prompt=select_account`. GitHub passes by itself; Google shows its chooser once more when the browser knows several accounts (seen by the user, 2027-01-01).
   Nothing in the answer of the first time names the account, so the app cannot name it to Google.
5. **Another account chosen the second time.** When there are items to lose, the guest's session stays in its place until the account is known: the second sign-in is
   completed beside it, in `sessionStorage`, and `get_snapshot()` is asked with it once, which writes nothing.
   - **An account with data, or one being deleted:** it takes the guest's place, and entry goes on.
   - **One that was never used** (`account_missing`): nothing was entered. A second window says so: 처음 쓰는 계정이에요, with 게스트로 계속 and 새 계정으로 시작, which names the items that cannot be seen again. A reload while it is open stays with the guest.
   - The second session is ended at the auth server, this browser's alone, when it is not used.
   - **No answer:** the guest stays, with the line of a sign-in that did not complete.
   - **This point is a task of its own and can be left out** (user, 2027-01-01). Without it the second sign-in takes the guest's place at once, whatever account it is: one never used opens empty, and the guest's items are gone. The visitor was told
     in point 3 that they cannot be seen again, and by nothing that the account is a new one.
   - The items cannot follow into that account: its identity belongs to an empty account from then on, and nothing moves between accounts (user, 2026-12-04).
6. **Cancelled, back without an answer, or refused for another reason** (an email that the provider has not confirmed among them): as today, the guest's window with its line, in every one of these trips. The marker in `sessionStorage` holds which trip is out, the provider and whether the visitor was asked, since the address says none of it.
7. **Several tabs.** When a guest becomes an account, the other tabs of the browser, which hold the same user, repeat entry; each compares with the kind it holds itself, and a refreshed token tells it too. Another account in place of the guest is the user change that exists.

What was being written when the page left for the provider follows the rules of a reload. Nothing of this is sent twice.

### Account icon and modal (sidebar, not a route)

> From Phase 82 the [account window](#account-window-from-phase-82) and [Signing in from a guest](#signing-in-from-a-guest-from-phase-82) replace the modals, the row `Backup` and "a guest is never converted"
> below, and a second trip to the provider no longer asks for its chooser; the icon, its place and the return from a provider stay.

- One account icon on the sidebar on every route (S23): from Phase 70 at its foot, below 휴지통 and
  테마 ([Sidebar](#sidebar-from-phase-70)); until then at the top, above `+`. The Home button (feedback F21, Phase 50) sits above it. Task 234
  places the icon below Home if Home has landed, otherwise at the very top, and
  Phase 50 then puts Home above it (F33). Lucide `user-round`, from
  Phase 70 in a ring, dashed for a guest and drawn through for a signed-in OAuth account.
- The connection badge (F17) sits on this icon ([Connection states](#connection-states)).
- Phase 47 builds the icon and its badge with no modal: until Phase 48 the icon
  is a focusable status element whose tooltip is the connection sentence, with
  no action. Phase 48 makes it the button that opens the account modal
  (S43 (1)).
- **Guest modal:** that the visitor is browsing as a guest; that guest data is
  deleted 7 days after the last visit (S42 (5)); `Sign in with GitHub` and
  `Sign in with Google`; that signing in opens a new, empty account and does
  not move the guest data into it (a guest is never converted, S23); and the
  privacy note. No sign-out: a guest has nothing to sign out of.
- **Account modal** (from Phase 70 in this order; user, 2026-12-31): the account name with its email and provider under it and a `×` at the
  top right in place of `Close`, the guest's modal too; the row `Backup` with its state in words; `Delete account` and `Sign out`.
  Sign-out drops the snapshot and leaves the visitor as a new guest (S23).
  `Delete account` asks for confirmation in the modal, since it cannot be
  undone (from Phase 54: since it can be cancelled only within 24 hours);
  on success the visitor becomes a new guest and a success toast
  reports the deletion (F11 (3)). Profile settings are out of v1.
- **Backup.** The account's variant of this modal has a row `Backup`, which says the backup's state and closes the modal and opens the backup dialog
  ([Account backup](#account-backup), with the way back); a guest has no such row (user, 2026-12-26). The account phase
  draws a window that holds the backup itself, and the row goes.
- OAuth runs client-side: the provider returns to `/` and supabase-js
  completes the sign-in in the browser; OAuth needs no server code (S21). Sign-up
  is open to anyone, and a new real account starts with its system Nodes only
  (S10).
- Each sign-in asks the provider for its account chooser
  (`prompt=select_account`), so the visitor can pick another account instead
  of being sent straight back as the account the browser is already signed in
  to, for example after deleting that account (user, 2026-10-31).
- GitHub and Google sign-ins with the same verified email open the same
  account, because Supabase links the two identities; a different email opens
  a different account. Deleting that account removes it for both providers
  (user, 2026-10-31).
- If the visitor cancels at the provider or the provider returns an error, the
  current guest session stays, the error parameters are removed from the URL,
  and the account modal opens again with an inline error (a problem inside a
  dialog, F11) (user, 2026-10-22). If the sign-in started from the
  session-expired screen, there is no session to keep: the screen returns
  instead ([Session expiry](#session-expiry)).
- The same holds when the visitor comes back without finishing, for example
  with the browser's Back button, since Google's account chooser has no cancel
  action. Before leaving for the provider the tab keeps a sign-in-started
  marker in `sessionStorage` (this tab only, so another tab never reacts to
  it). A return with neither a code nor an error while the marker is present,
  whether the page reloads or the browser restores it from its back-forward
  cache, reopens the modal with the same inline error; every return clears the
  marker (user, 2026-10-31).

### Account window (from Phase 82)

Mockup DECISION "Account, state screens and first visit, bundle 10"; real-use DECISION "Visual stage bundle 10". One window, near the top, whose title and `×` keep their place while its steps change its height. It takes over
from the account modal and the backup dialog, and every rule of [Account backup](#account-backup) and of the deletion stays: what is asked, when, and what an answer means. Only the look, the place and the words change.

- **One read of the backup's status** when an account's window opens, none for a guest; the list of backups reads again, as today.
- **An account, top to bottom:** the name with "email · provider", no picture; 백업 with its one line, 복원… and 지금 백업 and the note; 계정 삭제 and 로그아웃; the language. The line of 백업 also holds every result of 지금 백업 and the words after a restore.
- **A guest:** the title with one sentence, GitHub above Google over the whole width, 개인정보 처리방침, the language. A sign-in that did not complete has its line there.
  The way of a first sign-up is discussed again before the link (PROMOTION_MAP §3.15); this window is a task of its own, so that its outcome can change it.
- **개인정보 처리방침** opens a balloon by a press, by `Enter` and by the pointer, not by the focus alone; `Esc` closes the balloon first. It stands only where sign-in buttons are: here and on the two session-expired screens. A page of its own comes with R22.
- **The language:** a globe and the two languages, each in its own letters. It changes at once, the window stays open with the focus where it was, and the device keeps it.
- **Steps:** the list of backups, the restore's question, the deletion's question, each with its way back ("‹ 계정", "‹ 백업 목록"). `Esc` and the way back leave one step; `×` and a change of the page close the window. The focus goes as [Account backup](#account-backup), "One step back at a time", says.
- **The list of backups:** one list, newest first, without groups. A daily one shows its date and weekday, one saved before a restore its time too, with 복원 전 저장 at its right.
- **The restore's question** names the date in bold (계정-35) and lists the five items edited last in that backup and its three numbers (SCHEMA [What a backup holds](SCHEMA.md#account-backup)).
  The window opens at once and 복원 can be pressed while the list is still read; a list that cannot be read is left out without a word. A backup that changed meanwhile is told by the restore itself, as today.
- **The deletion's question** lists the numbers of projects, tasks, ideas and backups. What counts is what the snapshot holds, Trash and the Archive included, since all of it goes; the number of backups is left out when it is not known.
- **While it waits** a button keeps the focus (`aria-disabled`, not `disabled`; Phase 60 mi-34), and after a failure the focus is on the button that was pressed (Phase 70 mi-12).
- **A deletion outlives the window** (Phase 70 mi-8): one owner holds the request, so that a second press, also from another page's rail, does nothing while it runs. When it fails and the window is gone, a toast says so (계정-61), without 재시도.
- **열기 on a toast and the browser's Forward** close the window before they open anything (Phase 70 mi-11).
- **The deletion-grace dialog and the restoring screen** take the window's look, without `×`, over a darker app; their rules stay. The deadline line names the day and the time (상태-6).

### State screens (from Phase 81)

One frame for every app-level screen: the whole window without the sidebar, the faint pattern of 18×9 cells, an icon in its tile, the title, the reason, the buttons. When each appears, in which order and what it does stays as in the table below; only look and words change.

- **The focus** is on the first button. On the session-expired screen of an account that is GitHub, on a guest's 게스트로 계속; the account's has no reason line. The deleted account's button is 게스트로 둘러보기 (상태-48), on that screen alone. The unavailable Grid sits in the working area, and its rule counts the focus as moved only once the button has it (Phase 51 mi-4).
- **Two new screens.** A page that fails while it is drawn: 문제가 생겼어요 with 새로고침, also when the failure lies in the layout itself. An address that does not exist: 없는 페이지예요 with 홈으로 가기; it needs no session and creates no guest, and in a narrow window it stands itself, without the notice. Both are client code; the failure is written to the console and nowhere else.
- **Language:** the device's, on every one of them. A failure before the language is known shows Korean.
- **The narrow window** (below 1024px) shows a small picture of Grid, what Grid is in one sentence, 링크 공유 and the other language's name. 링크 공유 opens the system's share sheet with the address of Home; where there is none it copies the address and says 복사했어요. A share that was closed says nothing; a copy that is refused shows the address to select.
  The picture is a file of the app, one for each language, since no guest is made there. The language changes on the spot.
- **No screen goes away by a timer.**

### App-level screens

One app-level frame covers the whole window, sidebar included, because the
sidebar's system-Node items and badges need the snapshot too (F19). A screen
that shows an action moves focus to its first action (F19).

| Screen | When | Shows | Actions |
|---|---|---|---|
| Loading | The snapshot is not ready, after 300ms (F02) | Busy state exposed to screen readers | — |
| Load failure | `ensure_account()` or `get_snapshot()` failed (absorbs Phase 35 MI-23) | A reason line | `Retry` |
| Guest creation failure | Anonymous sign-in failed: Turnstile, rate limit, a paused or unreachable project (S26) | A reason line | `Retry`; also retries by itself on reconnect |
| Security check | Turnstile needs an interactive check (S42 (3)) | The Turnstile widget | The widget's own |
| Session expired | The auth server rejected the session refresh (F20, S16) | Real-account or guest variant (S43 (2)) | `Sign in with GitHub`, `Sign in with Google`, `Continue as guest`; before Phase 48 only `Continue as guest` |
| Account being deleted | A function returned `account_deleting` (SCHEMA account-deletion fallback) | That the account is being deleted, that deletion finishes within 24 hours, and that the same account can sign up again afterwards. From Phase 54 the [deletion-grace dialog](#deletion-grace-dialog-phase-54) replaces this screen | `Continue as guest`; from Phase 54 `Cancel deletion` first |
| Account deleted | A function returned `account_missing`: the account was deleted from another device or browser (user, 2026-10-22). Tabs of the same browser follow the new guest instead (Several tabs) | That the account was deleted and its data is gone | `Continue as guest` |
| Narrow window | Viewport narrower than 1024px (S42 (4)) | The larger-window notice, laid over the mounted, `inert` app | — |

- The session-expired screen creates no guest account before the visitor
  chooses (F20). `Continue as guest` on it, and on the account-being-deleted
  and account-deleted screens, signs out and starts a new guest.
- After the cleanup has deleted an account, another browser whose access token
  has already expired cannot refresh it, and the auth server refuses that
  refresh exactly as it refuses any other, so that browser shows the
  session-expired screen, not the account-deleted screen (user, 2026-10-30,
  Task 235).
- The narrow-window notice is the one screen laid over the app instead of
  replacing it; the others replace the app until they are resolved. From
  Phases 53 and 54 the restoring screen and the deletion-grace dialog are also
  laid over the app ([Account backup](#account-backup)).
- A loading or failure screen never replaces a surface for an ordinary
  in-session request; those use [Write feel](#write-feel) and
  [Connection states](#connection-states).

### Account backup

Phases 52 (backup) and 53 (restore). Data, retention and the function's rules
are in SCHEMA [Account backup](SCHEMA.md#account-backup); copy in
[Feedback copy](#feedback-copy); looks in DESIGN_TOKENS `DP-BACKUP-01`.

**The way to it** (from Phase 70; user, 2026-11-16 and 2026-12-26). The row `Backup` of the account's window closes that window and
opens this dialog in one step, and this dialog goes back to it the same way, with the focus on that row. Until Phase 70 a
`Backup` button stood on the sidebar, with a motion while a run was in progress. A guest has no way to it.

- **The mark** is the badge of the account's entry ([Sidebar](#sidebar-from-phase-70), The marks), a cloud: amber when the last successful check is
  more than 7 days old, red when the last run failed, each in the entry's name (사이드바-4, 사이드바-5) and its balloon. While offline that shows in its place. None when backed up, not yet
  backed up, while a run is in progress after a good one, or for a guest. It is computed at render time from the
  snapshot's `backup` value (SCHEMA §Snapshot), so it needs no request of its
  own and no polling: a scheduled run's result reaches an open tab at its next
  entry, focus or reconnect refetch (backup B7). The tab's own `Back Up Now`
  result and the dialog's status read also replace that value, the one with
  the later `server_now` winning, so the mark never contradicts the dialog
  (flow review W4). Ages are judged from the `server_now` that came with the
  value plus the time since it arrived, never from the device clock (flow
  review G1).
- **One step back at a time** (user, 2027-01-01). `Esc`, `Close` and `Cancel` leave one step: the restore's confirmation for the list, the list for
  this dialog, this dialog for the account's window, and the deletion's confirmation for the account's window too. The button that led to
  the step that was left has the focus. Both confirmations start on `Cancel`. A held `Esc` or a double click goes back once; while a deletion is on its way it does nothing. `Esc` on the account's window
  and its `×` close it, and the focus goes to the account's entry, unless something else has it. A dialog that came back after a restore goes back to the account's window too.
  A window that fades out keeps the step that it showed, and its buttons do nothing.
- **When the page changes** under the account's window or this dialog, it closes and starts at its first step the next time. While a
  deletion is on its way the account's window stays, and a restore brings this dialog back with its reason, once, on whatever page is then
  in view. (A deletion that fails after a change between the Grid, the Calendar and Trash still loses its line: each has a rail of its own.)

**Dialog.** In the account modal's frame.

- Not called "Sync": a backup is a one-way copy.
- It holds the status line, `Back Up Now`, `Restore…` (Phase 53), the
  privacy note and `Close`.
- Opening it calls the function's status endpoint once, for
  the status and, from Phase 53, the backup list; `Checking…` until it
  answers. A failed status read shows its error with `Check again`.
- Times show the real timestamp in the user's time zone and locale
  (`Intl.DateTimeFormat`), never an object name's UTC date.
- The status line, by colour from the semantic status tokens and always with
  text: green (a successful check within 7 days), running, yellow (no
  successful check in over 7 days), gray (no backup yet), red (the last run
  failed, with its reason).

**`Back Up Now`** is server-confirmed: pending while it runs (the running
lamp in the status line, the button busy), the result inline in the dialog, no
toast (F11). Its end is its own response; there is no status polling. Each
press carries a run id the client generates and never reuses (flow review
G1).

- Nothing changed: `No changes since the latest backup (<time>).`
- `rate_limited` (once per 5 minutes): `Try again in a few minutes.`
- `already_running` (a scheduled run or another tab's press is in progress):
  the running status line `Backing up…` with `Check again` (flow review W3).
  That press has no recorded run id, so its `Check again` reads the status
  without one and shows the status line: `Backing up…` while a run is in
  progress, otherwise green, yellow, gray or red (flow review R2-W1).
- **Unknown outcome** (no answer within `EDGE_REQUEST_TIMEOUT_MS`, a
  no-answer status, or a dropped connection): never resent. One status read
  for that run id, sent after the request ended, decides it with the server's
  verdict (SCHEMA §Account backup, Operation verdicts): `running` shows
  `Still finishing…` with `Check again`, never a failure; a result shows that
  result; `interrupted` shows the red line; `abandoned` (the account is under
  deletion) shows the did-not-start line; `not_started` shows the
  did-not-start line. `Check again` is another single read.
- Closing the dialog does not stop the run.

**Browser calls** (Task 259 advisory review, 2026-11-06). The hosted gateway
adds no CORS headers to Edge Functions (the local gateway does, which hid the
gap), so the function answers them itself: `OPTIONS` gets 204, and every
response, refusals and errors included, carries `Access-Control-Allow-Origin:
*` and the allowed headers of `@supabase/supabase-js/cors` (`authorization,
x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate,
baggage`). `*` is enough because the function authenticates by the
bearer token, never by a cookie. A response without these headers reaches the
client as a fetch error, so a definite refusal would read as no answer.

**Request timeouts** (backup B3). The function's calls for `Back Up Now` and
restore wait `EDGE_REQUEST_TIMEOUT_MS` (160 s: the function's 150 s wall clock
plus 10 s), because a shorter wait would call a slow success unknown. The
status read keeps `REQUEST_TIMEOUT_MS`. Task 255 measures the status a
function killed at its limit returns and adds it to the no-answer set. On a
paid plan the value changes with the wall clock (SCHEMA §Account backup).

**Restore** (Phase 53).

- `Restore…` opens the backup list in the dialog, each entry in the user's
  time zone, pre-restore entries as `Before restore, <time>`. From Phase 56
  (Phase 53 mi-3) a daily entry shows its date slot's date and weekday (the
  file name, a UTC date, formatted in UTC so every time zone sees the same
  date) with no time, so a file copied to a new key in a recovery shows
  the day it was made, not the copy time; the list is ordered by that date
  and by a pre-restore entry's time from its file name. Choosing one
  asks for confirmation in the dialog. Opening the list reads it again, so a
  backup made since the dialog opened is there. An entry with no `etag` cannot
  be chosen. The dialog steps aside while the restoring screen shows and
  returns with the reason when nothing changed; every such return reads the
  list again, since `backup_changed` means its `etag` is stale (Task 262).
- **Restoring screen.** On confirmation the tab generates a restore id and
  shows a blocking dialog over the blurred, `inert` app with three steps,
  `Saving the current state`, `Getting the backup`, `Applying the backup`,
  each marked when the function reports reaching it in the same response,
  streamed as `text/event-stream` (supabase-js returns other types only once
  complete); the client's own `EDGE_REQUEST_TIMEOUT_MS` deadline, counted from
  the request start, also covers reading the stream (flow review W6). No
  percentage: one
  transaction shows no progress from outside, and a timed bar would infer
  progress from elapsed time (Architecture Rule 6).
- **From Phase 62** the function writes no new pre-restore file when a kept
  backup already holds the current state (SCHEMA §Account backup, Restore step
  3). The step `Saving the current state` and the confirmation's sentence stay:
  the state is saved, in that backup, which is in the list under its own date.
- **Other tabs** of the browser get `restore-started` (with the restore id)
  through `BroadcastChannel` and show the same blocking dialog with the
  other-tab text. The restoring tab posts `restore-ended` with the outcome on
  every terminal outcome: on `applied` the other tabs drop the snapshot and
  repeat entry; otherwise they unblock with nothing changed (flow review W5). Every message carries the user id and a tab ignores another user's; an
  `applied` `restore-ended` re-enters any tab of that user, even one that never saw
  `restore-started` (a tab opened mid-restore read the old snapshot). A restoring
  screen blocks the keyboard: Esc and Cmd+K reach nothing under it.
- **End.** On `applied` the restoring tab drops its snapshot, repeats entry
  behind the loading frame (the user-change path: the Inbox app-session resets
  and the app returns to Home) and posts `restore-ended`. On `account_changed`,
  `rate_limited`, `unsupported_format` or a not-applied verdict, the dialog
  returns with the inline reason and
  nothing changed.
- **Way out** (backup B4, B5). With no end within `EDGE_REQUEST_TIMEOUT_MS`
  (the restoring tab) or no `restore-ended` within it after `restore-started`
  (another tab), the dialog reads the status once for that restore id,
  read-only, and shows the server's verdict (SCHEMA §Account backup,
  Operation verdicts): `finishing` shows `Still finishing…` with `Check
  again`; `applied` repeats entry; a rejection or `not_applied` returns to the
  dialog with nothing changed; `not_started` shows the not-applied line;
  `expired` (the row is gone after an hour, for example after the laptop
  slept) repeats entry to show the account as it is. It never resends.
- Other devices are not blocked; nothing pushes to them. A revision-checked
  Inbox/Triage command from a stale tab conflicts and shows the restored
  value; an ordinary write stays last-write-wins (S15) and can overwrite the
  fields it writes, as with any concurrent edit; the next focus refetch or
  reload shows the restored account (flow review W9).

#### Deletion-grace dialog (Phase 54)

From the deletion-grace `DECISION.md` Decisions 6, 8 and 10.

1. `Delete account` asks in the account modal, with the grace-period
   confirmation copy.
2. Confirming signs out to a new guest with the toast.
3. Signing in again to the same account shows the app frame blurred and
   `inert`, holding no data, with the deletion-grace dialog over it in the
   account modal's frame: the title, the line with the deadline (request time
   plus 24 hours, in the user's time zone), a countdown with `left to cancel`,
   and `Cancel deletion` (first, takes focus) and `Continue as guest`.

- The dialog takes `deletion_requested_at` and `server_now` from
  `ensure_account()`'s rejection. When `get_snapshot()` or a write returns
  `account_deleting` instead (another browser was already signed in), the
  client reads them with one `ensure_account()` call first (flow review G4).
- The countdown runs to the request plus 24 hours from that `server_now`, so
  a wrong device clock does not move it. At zero it gives
  way to the zero-state line, and `Cancel deletion` stays: a cancel works until
  the cleanup has run.
- The countdown is hidden from screen readers; they read the line with the
  deadline, so nothing is announced every second.
- `Cancel deletion` is server-confirmed. On success the tab repeats entry and
  the other tabs of the browser follow through `BroadcastChannel`, as after a
  restore. Another browser's dialog also offers `Cancel deletion`, which
  succeeds on an account already cancelled and so enters it. A cancel that
  meets a deleted account gets `account_missing` and shows the account-deleted
  screen. An unknown outcome is never resent. A request that ends without an
  answer is decided by one `ensure_account()` read; at the request timeout the
  request is still open, so the cancel stays unsettled (no failure line, no
  read) and `Continue as guest` is enabled again, and a late answer settles it.
- A sign-out the visitor did not choose, arriving while the dialog shows, shows
  the account-deleted screen: every sign-out in the app is `local` scope, so
  during the grace period a refused session means the cleanup deleted the auth
  user. If it was something else, the next sign-in shows the dialog again.
- `Continue as guest` starts a new guest; the guest from step 2 is not
  restored (it is cleaned up after 7 days).

## Feedback And Network States

### Write feel

Everyday interactions feel as they do today (S09). Writes fall into four groups
(S15):

| Group | Writes | Behavior |
|---|---|---|
| 1. Immediate | Position moves (Grid drag, Calendar reschedule, Chunk order), parent-change moves (a drop on a Node, a breadcrumb drop), field edits (title, description, icon, color, deadline, priority), completion toggles, creating Nodes, Bits and Chunks, and from Phase 70 adding, removing and moving a [Favorite](#favorites-from-phase-70) | Shown at once through the pending-write layer; on failure rolled back with a failure toast |
| 2. Immediate hide | Trash and archive | The target hides at once and comes back on failure; the cascade is not predicted on the client, since descendants are reached only through the target |
| 3. Server-confirmed | Permanent delete, Empty Trash, restore from Trash or Archive (the Undo of a Move to Trash included, from Phase 60, whose pending state is the toast's "되돌리는 중…", as it is for the Undo of a [cleared date](#clearing-a-date), itself a write of group 1, and from Phase 73 the Undo of an archive and of a restore), Bit-to-Node promotion, a step's delete | The control or row that started it shows a loader after `DISPLAY_DELAY_MS` and a busy state; the result appears when the function answers. The loader is the feedback F03 loader (DESIGN_TOKENS §Feedback Status Surfaces, Task 243), one loader app-wide (user, 2026-10-22) |
| 4. Inbox/Triage commands | The SCHEMA atomic commands | Their pending/reconciling UI and reconcile contract, as built (S28); from Phase 78 the loader alone, and a toast when it was not done ([What became of a command](#what-became-of-a-command)) |

- Ordinary writes stay last-write-wins: no expected version (S15).
- A parent-change move picks its cell on the client from the snapshot,
  nearest empty cell first as `findNearestEmptyCell` does today (a task moved in
  its edit window by Placement, as a new one: Phase 65); the server
  refuses a taken cell and the move rolls back (S43 (3)).
- **Unknown outcome.** A request with no answer within `REQUEST_TIMEOUT_MS`
  (15 seconds), or one that ends without an answer, is never resent, because a
  resent write that did commit would increment `version` twice. The client
  refetches the snapshot and keeps or rolls back the change to match the
  server; a rollback shows the failure toast. The verdict comes only from a
  refetch sent after the request itself ended: a read sent at the timeout,
  while the request is still open, can show a slow commit as rolled back, so
  the outcome stays unsettled (no toast, no retry) until then (Phase 47 MI-1); only a
  create, and from Phase 65 the edit window, says that its save could not be confirmed
  ([Toasts](#toasts); user, 2026-12-24). From Phase 72 every restore, permanent delete and Empty
  Trash has such a verdict (`WriteOutcomeUnknownError.kept`): a restore by the item's own state, a delete by its
  row being gone, Empty Trash by nothing being left of what was in Trash at the press.
  The Inbox commands keep their own
  reconcile contract (S16, S26) until Phase 78; from then on they have this verdict too, each by its own rows, and 재시도 is the
  user's press alone ([What became of a command](#what-became-of-a-command)). The backup function's calls keep theirs
  ([Account backup](#account-backup)): a longer timeout, and a status read
  instead of a snapshot refetch. An answer with HTTP status 408, 502, 503 or
  504 counts as no answer, since the request may have reached the database.
  A write that waits behind an earlier write to the same record (for a deadline that
  pulls others along, Phase 66, every record it names and a named step's task; for a change of a step, its task, and from Phase 71 with a place the task's other steps;
  for a save that moves its parent's deadline too, that parent; for a Favorite, from
  Phase 70, the account's other Favorite writes, and a trash, an archive or the Undo of a restore that takes a Favorite along waits with them; for an Inbox
  command the same Scratch; for Empty Trash, the Trash cleanup and account
  preparation the account) and is still unsent `2 × REQUEST_TIMEOUT_MS` after
  it queued is never sent and ends as a failed write, not an unknown outcome
  (user, 2026-10-26; Task 227).
  After an unknown outcome or a refusal of a Favorite write, or of a trash, an archive or the Undo of a restore that waits with them,
  the next of them also waits for the refetch that follows, for one `REQUEST_TIMEOUT_MS` at most, since its
  place is counted from those rows. From Phase 75 a step's date that takes its place waits in the same way after an
  earlier write of its task or of a step shown in it that ended without an answer, with a refusal that a read follows, or with an answer that named a row that has gone, and starts that read when none is on its way; but when no read comes, it is not sent and ends as a
  failed write, since a step named from old rows would stand in the wrong place for good, with nothing told. A move of a Favorite whose add failed is not sent and ends as a failed write (Phase 70).
- An Inbox command that would pass an account limit (Breakdown Add, a
  placement result) returns `rejected` with `account_limit`. The Inbox shows it
  as that command's existing rejected state, never as a toast (F11; from Phase 78 as a toast, by the table of [What became of a command](#what-became-of-a-command)), with the
  reason `This account has reached its limit of {limit} {items}.` owned by
  `src/lib/copy/inbox-triage.ts`.
- The Inbox/Triage status redesign, with its F02 delay, is Phase 50, which
  follows Phase 45 (feedback F33). Phase 47 checks under real server latency the
  Inbox presentation that is on `main` when it runs; Phase 50 checks its own
  presentation on local Supabase with the
  [development state switch](#development-state-switch).

### Connection states

Judged from real request results, not from `navigator.onLine` alone (S27):

| State | Entered when | Shows | Writes |
|---|---|---|---|
| Normal | Requests succeed | Nothing | Allowed |
| Unstable | The browser reports online but a recent request failed or timed out, or a background refetch failed (S26) | Nothing, from Phase 70 (user, 2026-12-31): a request that got no answer is asked again, and the third in a row is offline; while the server answers but the snapshot cannot be read, the page may be old without a sign | Allowed |
| Offline | The browser reports offline, or three requests in a row failed | Crossed Wi-Fi badge, red | Blocked |

- Hover or focus on the account icon shows the sentence of offline (F17), which is also the end
  of its name for assistive technology.
- Offline is announced once, politely. The return to normal
  clears the badge with no visible notice and announces 다시 연결됐어요 to
  screen readers only (F17). Unstable is not announced.
- While unstable or offline the client checks the server every 30 seconds with
  a lightweight request. On recovery it refetches the snapshot and clears the
  badge (S27).
- **Write attempt while offline** (F18), on every surface, the Inbox included:
  nothing changes on screen, what the user typed stays (an Add field, an editor
  draft), and a warning toast with the crossed Wi-Fi icon appears, grouped by
  kind.
- The snapshot is refetched when a tab becomes visible or focused and after
  reconnecting (S17). A failed background refetch keeps the current view and
  only turns the state to unstable (S26). Realtime is deferred.
- In-flight writes that end without an answer follow the unknown-outcome rule
  above.
- **Held Inbox command whose surface is gone** (stabilization ST23–ST25,
  ST33, ST34, ST37, ST38; Tasks 245A and 246 residual). An Inbox command whose outcome is
  unknown (a Breakdown editor save, Add or Delete, a Stage or Unstage) holds
  the operation lock; the lock owner keeps, with it, the read-only check for
  that command, so the check does not depend on the editor, row, candidate or
  panel that started it, and every check of that command, the holder's own
  included, runs through the owner or reports its start to it. When that
  surface goes, the command gets one read-only check (Add and Delete
  included), unless a check of it already started after the surface began to
  go (the editor's invalidation check, Staging's background check); a
  `Check again` made while the surface was mounted does not count. After that, a return to normal gives it one more
  check only when outage evidence (a failed probe or the browser's `offline`
  event) arrived since its last check started, or that check started while
  the connection was not normal (ST37); a failed request, the check's own
  included, is not evidence. This rule reads the real connection state; a
  [development state switch](#development-state-switch) forced state counts
  as no outage. A terminal answer releases the lock as the command's own check
  would. It is never a resend and never a timed retry, and it adds no
  control. Leaving the Inbox drops the lock and its check, as a reload does.
  Residuals: a check the server answers with an error while the state stays
  normal, and a check that starts at normal and fails in a drop that ends
  before any probe fails and without an `offline` event, keep the lock until
  the next outage or a reload.
- No offline editing in v1: while offline the app is view-only (S16).

### Session expiry

An expired session refreshes automatically. Only a refresh that the auth
server rejects (a missing, invalid or revoked refresh token, or a user that no
longer exists) shows the session-expired screen
([App-level screens](#app-level-screens)). A refresh that fails on the network
is a connection state ([Connection states](#connection-states)) and is retried
after recovery (user, 2026-10-22). The visitor never falls back to a guest
silently, because a silent new guest would show the demo seed in place of
their own Grid and read as data loss (F20, amends S16).

supabase-js clears its stored session when a refresh is rejected, so a reload
would otherwise start a new guest without asking. The client therefore keeps a
small session-expired marker in `localStorage` (whether the lost session was a
guest or a real account; no domain data). It is cleared only when the chosen
action completes: a finished OAuth sign-in or a started guest session. While it
is present, entry shows the session-expired screen instead of creating a
guest, so a cancelled OAuth sign-in returns to that screen (user,
2026-10-22).

### Toasts

- **Position** (F12). The `sonner` Toaster sits at the top-left of the work
  area, right of the sidebar, at the row where the breadcrumb appears. While
  the breadcrumb is shown, the stack sits below it; the stack is rendered
  outside the breadcrumb. Pages without a breadcrumb use the same top-left
  anchor. During a Node or Bit drag the stack turns translucent and lets the
  pointer through, so the top-left cells stay droppable.
- **Colour** (F15). Toasts keep the error red, success green and warning amber
  hues, blended into each theme through the semantic status tokens (DESIGN_TOKENS
  §Feedback Status Surfaces), and the icon also differs by kind (✓, `!`,
  crossed Wi-Fi), so colour is not the only signal. Per-theme blends belong to
  the theme stage.
- **When.** Task 244 (Phase 49) moves and recolours the Toaster in one place
  (S28). Until Task 248 (Phase 50) hides the breadcrumb, the stack sits below
  the fixed breadcrumb on Grid pages.

- **Use** (F11): only for (1) a write that failed and was rolled back; (2) a
  blocked action whose reason is not visible where it happened (a full target
  Grid, a move into a descendant, an account limit); (3) a result out of view
  (Trash restore, permanent delete, Empty Trash, account deletion); (4) a write
  attempt while offline. Never for Inbox item states, visible successes,
  problems inside a dialog (the dialog shows them and keeps the input),
  connection state or recovery, cancels or ordinary drags. A successful write
  adds no new notice; the existing success toasts stay (S09, S28). From Phase
  60, (5): the Undo notice of a Move to Trash
  ([Move to Trash and Undo](#move-to-trash-and-undo-from-phase-60)). From Phase
  61, (6): a create, below. From Phase 73, (7): the Undo notice of an archive, and the suggestion to
  archive ([Archiving a project](#archiving-a-project-and-its-undo-from-phase-73)). From Phase 75 use (5) is also the Undo of a cleared date on the
  [Calendar](#clearing-a-date). From Phase 78, (8): a command of the Ideas page that was not done, is not known or met a change of another
  tab ([What became of a command](#what-became-of-a-command)), which ends "never for Inbox item states", and use (5) for an idea moved to Trash. From Phase 75 use (2) is also a step dropped past its task's deadline and its project's too. From Phase 82 use (3) is also the demo items removed at a first sign-up, and a deletion of the account that failed after its window had gone. A restore keeps use (3) with the words and
  buttons of [Restore toasts](#restore-toasts-from-phase-73).
- **Two buttons and bold words** (from Phase 73): a toast can have a second button (열기 beside 되돌리기) and a part of its sentence in
  bold, the place an item went to. Its text wraps up to the toast's width, and both buttons stay whole.
- **Create toasts** (from Phase 61; real-use DECISION P4-5 and "Visual stage
  bundle 3"), after a create by quick add, the launcher or the create window,
  the Calendar's included:

  | The new item is | Toast | Button |
  |---|---|---|
  | in the Grid on screen | "'{이름}'을(를) 만들었어요" (알림-6) | none: no Undo; it shows although the item is in view (user, 2026-12-24). Move to Trash is in the item's menu |
  | in another Grid | "'{이름}'을(를) '{이름}'에 만들었어요" (알림-7), in Home "'{이름}'을(를) 홈에 만들었어요" (알림-28) | 열기 (공통-32), which opens the item as a launcher result does |
  | an idea made in the launcher, or from Phase 64 in the idea window | "'{이름}'을(를) 아이디어에 적었어요" (런처-8) | 보기 (런처-9), which opens the Ideas page with it selected |

  "On screen" is judged by where the title was typed: from Phase 67 a create made while
  leaving a page has the toast that names its place, even when the answer comes before the
  new page is drawn (Phase 65 mi-9).

  It appears when the server confirms the create, or, while a press is in progress, when that
  has ended, since its click can lead to another page. After an unknown outcome the
  refetch decides (`WriteOutcomeUnknownError.kept`): `true`, this toast;
  `false`, the rolled-back create toast; unsettled (the read after it
  failed too, or could not decide), a warning that the save could not be
  confirmed (알림-16), since the item may be there; what was typed does not come
  back, which could make it twice, and each such toast is its own, so every title
  can be read (user, 2026-12-24). The first kind
  informs only (4 seconds, a repeat shows the newest name). One with a button
  keeps its own item, so it never merges, and stays 6 seconds with no line
  timer, since nothing is lost when it goes. The Inbox placements, promotion and the demo
  seed raise none. A create attempt while offline raises one offline toast, never two;
  one that goes offline before it is sent once more (Quick add, "What it makes") also has the toast that names its title.
  Every toast a create raises, from a dialog too, is in the device language.
- **Moved toast** (from Phase 65): a task that its edit window moved to another
  project leaves the Grid in view, so a toast names it and the project, with 열기
  like the create toast of another Grid and in its look (use 3, a result out of view):
  "'{이름}'을(를) '{이름}'(으)로 옮겼어요" (알림-17; user, 2026-12-24, the second quotes 2026-12-28).
- **Bursts** (F13): one toast per kind. A repeat of the same kind while it is
  visible updates its text to the counted form and restarts its time;
  different kinds stack, at most three. There is no separate grouping window.
  A toast with Undo or Retry never merges (from Phase 60): each keeps its own
  item; a fourth pushes the oldest out of view, as the stack does. From Phase 67 the
  toasts of a create that failed do not merge either, the account limit's included: each
  names its own title, so that every one can be read (user, 2026-12-25; Phase 65 mi-5). Only the
  same title refused for the same reason renews its toast and does not stack a second one (user,
  2026-12-26).
- **Timing** (F14): success 4 seconds, failure and warning 6 seconds; paused on
  hover, on focus and while the tab is hidden; failures and warnings have a
  close button. Every toast is polite. From Phase 60 a toast with Undo or
  Retry stays 6 seconds and shows the line timer (mockup DECISION "Inbox
  changes to main", user 2026-11-16: one shared part, only where something
  can no longer be done when time runs out), which stops while the toast is
  paused and does not move under reduced motion; a toast that only informs
  has no line timer. Every toast has a close button, one with Undo or Retry
  included; only "되돌리는 중…" has none (user, 2026-12-22). The suggestion to archive has the line timer too, since it does
  not come back (from Phase 73). The stack lies
  above every open window and menu and can be pressed there, and a press on it
  closes none of them; under a blocking full-window screen (the narrow-window
  notice, the restoring screen, the deletion-grace dialog) it is inert. The stack is never
  folded: every toast in it shows its text and its buttons, without a pointer or the focus on it,
  and during a drag too (user, 2026-12-26; from Phase 67, Task 314).
- **Form** (F14): what did not happen, then what the screen shows now.
- **Owner:** one shared toast helper (`src/lib/feedback/toast.tsx`) owns kinds,
  grouping and timing; every call site uses it. From Phase 57 (Task 282) it
  raises each toast as the toast part (`toast-part.tsx`) through `sonner`'s
  `toast.custom()`, so `sonner` keeps only the stack; `showToast` speaks
  English, as today's screens do, and `showToastIn(language, …)` takes a
  redrawn screen's language, kept with the toast for its updates; until the
  feedback rows move into Korean resources, only the part's own string (the
  close's name) follows it, and the toast text stays English. Toast, app-state and blocking
  copy live in `src/lib/copy/feedback.ts`. Phase 60 moves the rows its toasts
  use (Move to Trash, Undo, Undoing, the restore failures and Retry used by
  Undo, the rolled-back trash) into Korean and English values there, raised
  with the device language. Phase 61 does the same for the create toasts, the
  rolled-back create, the account limit (상태-42) and the offline write attempt
  that quick add and the launcher raise. Phase 67 does the same for the three refusals of a
  move on a Grid: a full Grid, into itself, below the deepest level (user, 2026-12-26). Phase 70 adds the
  three of a Favorite, in the device's language.
- **Existing calls** (F16): of today's 20 `toast(` calls, 17 are kept with
  their copy aligned to this form (below). A create does not
  toast a full Grid: the window stays open, keeps what was typed and says so (Task 244).
  `Cell reserved by breadcrumb` (`use-dnd.ts`) went with the blocked zone (Task
  249).
- **Inline editor offline** (F05, Task 245): an editor save attempted while
  offline shows the offline write-attempt toast instead of the editor's own
  line. Whichever of Tasks 232–233 and Task 245 lands second puts that call on
  the helper and the editor's offline source on the connection monitor.

### Feedback copy

Core English, owned by `src/lib/copy/feedback.ts`. `{title}` is the item's
title; `{target}` the target Node's title; `{count}` the counted number;
`{limit}` and `{items}` the account limit and its item word (`Nodes`, `Bits`,
`steps`, `Breakdown rows`).

**Toasts**

| Kind | Single | Counted |
|---|---|---|
| Rolled-back move | `Couldn't move “{title}”. It's back where it was.` | `Couldn't save {count} changes. They were put back.` |
| Rolled-back edit | `Couldn't save the change to “{title}”. The saved version is back.` | same |
| Rolled-back deadline (kept call, `bit-detail-popup.tsx`) | `Couldn't change the deadline of “{title}”. The previous one is back.` | same |
| Rolled-back deadline extension (kept call) | `Couldn't change the deadlines. The previous ones are back.` | same |
| Rolled-back completion | `Couldn't update “{title}”. It's back as it was.` | same |
| Rolled-back create | `Couldn't create “{title}”. It was removed.` | same |
| Rolled-back trash (from Phase 60: Korean and English, under its own key) | 알림-9 | 알림-10 |
| Rolled-back archive | `Couldn't archive “{title}”. It's back in place.` | same |
| Rolled-back archive (from Phase 73 in the device language, in place of the row above) | 알림-33; 알림-34 when another tab has trashed it | — (never merged: each names its title) |
| Archive confirmed, its Undo, the suggestion (from Phase 73) | 알림-30, 31, 32; 아카이브-104, 106, 휴지통-4, 11 | — |
| Restore from either screen and its Undo (from Phase 73 in the Archive, from Phase 74 in Trash, in place of the kept rows below) | [Restore toasts](#restore-toasts-from-phase-73); 알림-35 | — |
| Permanent delete and Empty Trash (from Phase 74, in place of the kept rows below) | 휴지통-14, 123; 휴지통-57, 58 | — |
| Account limit | `Couldn't create “{title}”. This account has reached its limit of {limit} {items}.` | `Couldn't create {count} items. This account has reached its limit.` |
| Offline write attempt | `You're offline. Changes can't be saved right now.` | `You're offline. {count} changes weren't saved.` |
| Rolled-back create (from Phase 61, in the device language, under its own key; user, 2026-12-24), and from Phase 67 a title whose project went away while it was typed | 알림-13 | 알림-14 until Phase 67; then — (never merged: each names its title; the same title again renews its toast; user, 2026-12-25) |
| Create whose outcome did not settle (from Phase 61, as above; user, 2026-12-24) | 알림-16 | — (never merged: each keeps its title) |
| Account limit of a create (from Phase 61, as above) | 상태-42 for a task, 알림-15 for a project: no number, but how to make room, since Trash counts (user, 2026-12-24) | — (until Phase 67 a repeat shows the newest name; then as the row of the rolled-back create) |
| Offline create attempt (from Phase 61, as above) | 상태-41 | — |
| Target Grid full (from Phase 67 in the device language; user, 2026-12-26) | 알림-18, for Home 알림-29 | — (from Phase 67 a repeat shows the newest name) |
| Move into descendant (from Phase 67 in the device language; user, 2026-12-26) | 알림-19 | — |
| Move below the deepest level (from Phase 67, in the device language; until then the move is asked about and rolled back) | 알림-20; 알림-21 for a card with projects inside, whose target is not itself the deepest | — |
| A step dropped on a day of the Calendar past its task's deadline and its project's too (from Phase 75, in the device language; user, 2027-01-01) | 알림-42 | — (a repeat shows the newest name) |
| A date cleared on the Calendar, with 되돌리기 (from Phase 75, in the device language; user, 2027-01-01) | 알림-36, for a step 알림-37 | — (never merged: each names its item; a second clear of an item on the Calendar takes its older toast away) |
| Its 되돌리기 refused for the parent's date; failed for another reason, with 재시도 (as above) | 알림-38, for a step 알림-39; 알림-40, for a step 알림-41 | — |
| Restore succeeded (kept, `trash-group.tsx`, Node and Bit) | `Restored “{title}”.` | `Restored {count} items.` |
| Restore blocked, parent full (kept, Node and Bit) | `Couldn't restore “{title}”. Its Grid has no empty cell.` | — |
| Restore failed (kept, Node and Bit) | `Couldn't restore “{title}”. It's still in Trash.` | — |
| Permanent delete succeeded (kept, Node and Bit) | `Deleted “{title}” permanently.` | `Deleted {count} items permanently.` |
| Permanent delete failed (kept, Node and Bit) | `Couldn't delete “{title}”. It's still in Trash.` | — |
| Empty Trash succeeded (kept, `trash-list.tsx`) | `Trash emptied.` | — |
| Empty Trash failed (kept) | `Couldn't empty Trash. Nothing was deleted.` | — |
| Promotion failed (Bit to Node; user, 2026-10-30; from Phase 60 in the device language, 알림-12) | "'{이름}'을(를) 프로젝트로 올리지 못했어요." / `Couldn't turn '{name}' into a project.` | — |
| Step delete failed (user, 2026-10-30) | `Couldn't delete “{title}”. It's still there.` | — |
| Archive restore failed (Node and Bit; user, 2026-10-30) | `Couldn't restore “{title}”. It's still in Archive.` | — |
| Account deleted | `Your account and its data were deleted.` (fallback: `Your account will be deleted within 24 hours.`; from Phase 54: `Your account will be deleted after 24 hours. Sign in again to cancel.`) | — |

A counted form reuses the kind's single form when the count is one. The
rolled-back kinds share one kind for grouping, so a burst of different failed
writes shows one counted toast (S28); the rolled-back trash is apart from
Phase 60, since its words are the copy table's. The rows named by number are
`ko-copy.tsv`'s, as are the Undo toasts' ([Move to Trash and
Undo](#move-to-trash-and-undo-from-phase-60)); the restore rows above stay the
Trash screen's own until the Trash phase (Phase 74).

**Dialogs and shell** (promotion ②)

The lines of the idea window (from Phase 64) and of the create window (from Phase 65) are in the device language, by the copy table: the
rows "Refusal line" and the questions below (user, 2026-12-24). The account limit is told without its number but with how to make room (Phase 61
mi-6). A full parent has its own line (만들기-91, [Create and edit
windows](#create-and-edit-windows-modal--not-a-route-from-phase-65), Parent). When the Grid a
project goes into is full, 만들기-107 says so, without the name: 빈 칸이 없어요. 항목을 옮기거나 지워
주세요. (user, 2026-12-25). In an edit whose task cannot go
into the chosen project any more: 이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요. (만들기-113; user, 2026-12-25).

| Element | Copy |
|---|---|
| Quick add, `Esc` with text (from Phase 61) | 쓰던 글을 지울까요? (Grid-1), 지우면 되돌릴 수 없어요 (Grid-2); 취소 (공통-27, has the focus), 지우기 (Grid-25) |
| Refusal line, the account limit (idea window from Phase 64, create window from Phase 65; it does not repeat the title, which stands in its field) | a task: 할 일이 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. (만들기-92); a project: 프로젝트가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. (만들기-93); an idea: 할 일과 아이디어가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요. (만들기-94) |
| Refusal line, the other reasons (the same windows and, from Phase 65, the edit window) | not known whether it was saved: 알림-16; the chosen parent went away meanwhile: 이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요. (만들기-95), and for a project, which has no parent to choose, 이곳에는 프로젝트를 만들 수 없어요. (만들기-110; user, 2026-12-25); any other failure: a create 만들지 못했어요. 다시 시도해 주세요. (만들기-96), an edit or an idea 저장하지 못했어요. 다시 시도해 주세요. (만들기-97) |
| Question before text is lost, a create (idea window from Phase 64, create window from Phase 65) | 이 할 일을 버릴까요? (만들기-6), 이 프로젝트를 버릴까요? (만들기-98) or 이 아이디어를 버릴까요? (만들기-99); 적은 내용은 사라져요 (만들기-38); 취소 (공통-27, has the focus), 지우기 (만들기-40) |
| Question about the parent's deadline (create window from Phase 65, edits from Task 305) | 마감일 충돌 (할일창-10); what each is and its name (user, 2026-12-28): 할 일 '{이름}'의 마감일이 상위 프로젝트 '{이름}'보다 늦어요. (할일창-1), for a project 하위 프로젝트 '{이름}'의 … (할일창-73), for an item without a title {이름}의 … (할일창-74); both titles with their dates, with the time or 종일 (만들기-20) when both are on one day, an item without a title as 새 할 일 (할일창-2) or 새 프로젝트 (만들기-111); 상위 프로젝트 '{이름}'의 마감일도 함께 조정할까요? (할일창-11), for a step 할 일 '{이름}'의 … (할일창-75); 취소 (할일창-12, has the focus), 함께 조정 (할일창-13); from Phase 67 for a moved task too |
| The pulling window (from Phase 68) | 프로젝트 '{이름}'의 마감일이 {날짜}로 조정돼요. (할일창-43), for a task 할 일 '{이름}'의 … (할일창-76), with an empty title {이름}의 … (할일창-77); 마감일보다 늦은 '{이름}' 외 {n}개가 있어요. (할일창-44), one alone 마감일보다 늦은 '{이름}'이(가) 있어요. (할일창-45); the rows 할일창-47 and 할일창-48; 모두 (할일창-49) with {n}개 가운데 {n}개 (할일창-50); '{이름}'만 조정 (할일창-51), with an empty title {이름}만 조정 (할일창-78), 함께 조정 (할일창-52, has the focus); `×` 마감일 바꾸기 그만두기 (할일창-53) |
| Question before a move into another project or to Home (from Phase 67) | what each is and its name (user, 2026-12-28): 할 일 '{이름}'을(를) 프로젝트 '{이름}'(으)로 옮길까요? (Grid-44), for a project 프로젝트 '{이름}'을(를) … (Grid-45), to Home 프로젝트 '{이름}'을(를) 홈으로 옮길까요? (Grid-46), without a text; 취소 (공통-27, has the focus), 이동 (공통-8) |
| Spoken while a card is moved, and how to move it (from Phase 67) | Grid-33 to Grid-43 without Grid-40, since nothing is trashed by a drop |
| Over a taken cell while a card is dragged (from Phase 67) | 안으로 옮기기 (Grid-29); 할 일이 있는 칸이에요 (Grid-30) |
| The strip under a card moved by keyboard (from Phase 67) | 옮기기 (Grid-31) · 놓기 (Grid-32) · 취소 (공통-27) |
| Question before a change is lost, an edit (from Phase 65) | 바꾼 내용을 버릴까요? (만들기-100); 프로젝트는 바꾸기 전 그대로 남아요 (만들기-101) or 할 일은 바꾸기 전 그대로 남아요 (만들기-102); 취소 (공통-27, has the focus), 버리기 (만들기-103) |
| Deepest-level notice (from Phase 61) | 더 이상 하위 프로젝트를 만들 수 없어요 (Grid-26); 너무 잘게 나누면 오히려 시작하기 어려워요. 이곳에서는 **할 일**에만 집중해 보세요. (Grid-27); 확인 (Grid-4) |
| Create refused after its window was closed: the create window or the idea window (no line, since the window is gone or another is open; user, 2026-12-23) | the rolled-back create toast above; the unsettled toast above for an unsettled outcome; nothing for a kept one, nor offline, whose toast was shown |
| A Favorite that could not be added, removed or moved (from Phase 70) | '{이름}'을(를) 즐겨찾기에 추가하지 못했어요. (알림-25); '{이름}'을(를) 즐겨찾기에서 제거하지 못했어요. (알림-26); 즐겨찾기 순서를 바꾸지 못했어요. (알림-27) |
| Sidebar names (from Phase 70, in the device's language) | 홈 (사이드바-1), 추가 (사이드바-26), 런처 with ⌘K (사이드바-27, 사이드바-6), 아이디어 / Ideas, 캘린더 (사이드바-29), 아카이브 (사이드바-30), 휴지통 (사이드바-2), 테마 (사이드바-28), 계정 (사이드바-3); with a mark, for assistive technology: 아이디어 with its number (사이드바-35), 캘린더 with a passed (사이드바-36) or a near deadline (사이드바-37), 계정 with a failed (사이드바-4) or an old backup (사이드바-5) and then the sentence of offline; its balloon says the backup in 사이드바-39 and 사이드바-40 |
| Home button until Phase 70 (label and tooltip) | `Home` |
| Account icon until Phase 70 (accessible name, guest and account alike; no tooltip in the normal state, the connection sentence as tooltip and description while unstable or offline; user, 2026-10-30; from Phase 70 its name shows as every entry's does) | `Account` |
| Unavailable Grid (inside the Grid shell; stabilization ST18) | Title `Couldn't open this Grid.`; reason `It may have been deleted, moved to Trash or archived, or it may belong to another account.` (from Phase 73 without `or archived`); button `Go to Home` |
| Tab title | A Node's Grid: `{title} – {app name}`; an unavailable Grid: `{app name}` alone. Inbox, Archive, Calendar (weekly and monthly) and Trash: `Inbox – {app name}`, `Archive – {app name}`, `Calendar – {app name}`, `Trash – {app name}`; from Phase 73 the Archive's in the device's language (아카이브), from Phase 74 the Trash's (휴지통), from Phase 76 the Calendar's (캘린더); a reading view has its project's title. L0: `{app name}` alone. `{app name}` is `APP_NAME`: `Grid`. Each page sets its title, so client navigation never leaves a stale one (user, 2026-10-22) |

**Connection** (tooltip, and the polite announcement on entering the state)

| State | Sentence |
|---|---|
| Offline | `You're offline. You can look around, but changes can't be saved.` (from Phase 70: 사이드바-13) |
| Recovered (screen readers only) | `Back online.` (from Phase 70 in the device's language: 사이드바-38) |

**App-level screens** (until Phase 81; from then on 상태-1 to 3, 8, 12 to 30 and 48 and 좁은창-2 to 6, 20 and 21 of the copy table, in the device's language)

| Screen | Title | Reason or body | Actions |
|---|---|---|---|
| Loading | `Loading your grid…` | — | — |
| Load failure | `Couldn't load your grid.` | Unreachable: `The server can't be reached. Check your connection and try again.` Other: `Something went wrong while loading.` | `Retry` |
| Guest creation failure | `Couldn't start a guest session.` | Turnstile: `The security check didn't pass.` Rate limit: `Too many guest sessions were started from this network. Try again later.` Unreachable: as above | `Retry` |
| Security check | `Confirm you're human to continue.` | — | Widget |
| Session expired, real account | `Your sign-in expired.` | `Your saved data is safe. The last change may not have been saved.` | `Sign in with GitHub`, `Sign in with Google`, `Continue as guest` |
| Session expired, guest | `Your guest session ended.` | `Guest data may have been deleted. You can start a new guest session or sign in.` | same |
| Account being deleted | `This account is being deleted.` | `Deletion finishes within 24 hours. After that you can sign up again with the same account.` | `Continue as guest` (from Phase 54: the deletion-grace dialog below) |
| Account deleted | `This account was deleted.` | `Its data is gone. You can continue as a guest.` | `Continue as guest` |
| Narrow window | `Please use a larger window.` | `Grid needs a window at least 1024 pixels wide, such as a desktop browser.` | — |

**Account modal** (until Phase 82; from then on 계정-1 to 11, 14 to 18 and 39 to 67 of the copy table, in the device's language)

| Element | Copy |
|---|---|
| Guest heading | `You're browsing as a guest` |
| Guest retention | `Guest data is deleted 7 days after your last visit.` |
| Guest sign-in note | `Signing in opens a new, empty account. Guest data isn't moved to it.` |
| Sign-in did not complete (inline, in the modal) | `Sign-in didn't complete. You're still browsing as a guest.` |
| Sign-in buttons | `Sign in with GitHub`, `Sign in with Google` |
| Privacy note | `Grid keeps your tasks in a Supabase database in Seoul. Signing in with GitHub or Google gives Grid your name, email address and profile picture, used only to identify your account. A Cloudflare Turnstile check protects guest sign-in. You can delete your account and all its data at any time.` From Phase 52 the second sentence is followed by `Signed-in accounts are also backed up every day to Cloudflare, outside the main database.` and the last sentence reads `You can delete your account and all its data, backups included, at any time.` |
| Account actions | `Sign out`, `Delete account` |
| Delete confirmation | `Delete your account?` / `Your tasks and all other data are deleted permanently. This can't be undone.` / `Delete account`, `Cancel`. From Phase 54 the second line reads `You can cancel within 24 hours by signing in again. After that, your account, its data and its backups are deleted.` |
| Deletion did not complete (inline, in the confirmation) | `Couldn't delete your account. Try again.` (a failure or an unknown outcome; a request the server did record shows the account-being-deleted screen after the next read) |
| Close (both variants) | `Close`, from Phase 70 the name of the `×` |

**Backup** (until Phase 82; from then on 계정-19 to 38, 54, 55, 63 and 64 and 상태-10, 11 and 33 to 37. Phases 52–53; draft copy from the account-backup `DECISION.md`;
`<time>` is a timestamp in the user's time zone and locale)

| Element | Copy |
|---|---|
| The row in the account modal, and the dialog's title | `Backup` |
| Status, checking | `Checking…` |
| Status, green | `Backed up. Latest backup: <time>` |
| Status, running | `Backing up…` |
| Status, yellow | `No backup check in over 7 days. Latest backup: <time>` |
| Status, gray | `Not backed up yet. The first backup runs within a day.` |
| Status, red | `The last backup failed.` and the reason: `too_large` → `This account is too large to back up.`; any other → `It runs again tomorrow.` |
| Status read failed (inline) | `Couldn't check the backup status.` with `Check again` |
| Actions | `Back Up Now`, `Restore…` (Phase 53), `Close` |
| Nothing changed | `No changes since the latest backup (<time>).` |
| Rate limited (`Back Up Now`, restore) | `Try again in a few minutes.` |
| Outcome still open | `Still finishing…` with `Check again` |
| `Back Up Now` did not start (verdict `not_started`) | `The backup didn't start. Try again.` |
| Privacy note | `Backups are stored with Cloudflare, outside the main database. We keep your 7 latest backups and one a week for 4 weeks before them. Deleting your account deletes them.` |
| Backup list entry, pre-restore (Phase 53) | `Before restore, <time>` |
| Backup list entry, daily (Phase 56; Phase 53 mi-3) | `<weekday>, <date>`, the date slot's date formatted in UTC, with no time (for example `Sat, Nov 7, 2026`; the Korean form `11월 7일 (토)` comes with the copy resources); the restore confirmation's `<time>` is that date |
| Restore confirmation (Phase 53) | `This replaces everything in this account with the backup from <time>. The current state is saved first, so you can undo this.` |
| Restore refused, account changed (Phase 53) | `This account changed while restoring. Try again.` |
| Restore refused, old format (Phase 53) | `This backup comes from an older version of Grid and can't be restored.` |
| Restore not applied (Phase 53) | `The backup wasn't applied. Your data is unchanged.` |
| Restoring screen title, this tab (Phase 53) | `Restoring a backup` / `Don't close this tab. Grid opens again when it's done.` |
| Restoring screen, another tab (Phase 53) | `A backup is being restored in another tab` / `Grid opens again with the restored data when it's done.` |
| Restoring steps (Phase 53) | `Saving the current state`, `Getting the backup`, `Applying the backup` |
| Restore list title, daily entry (Phase 53) | `Restore a backup`; a daily entry is `<time>` in the status line's format, in the user's time zone |
| Restore list, empty / read failed (Phase 53) | `No backups yet.` / `Couldn't load the backups.` with `Check again` |
| Restore confirmation buttons (Phase 53) | `Restore`, `Cancel` |

**Deletion grace** (until Phase 82; from then on 상태-5 to 7, 9, 31, 32 and 44. Phase 54; draft copy from the deletion-grace `DECISION.md`)

| Element | Copy |
|---|---|
| Dialog title | `This account will be deleted` |
| Deadline line | `You can cancel until <request time + 24 h>.` |
| Countdown | `<hh:mm:ss>` with `left to cancel` (hidden from screen readers) |
| Countdown at zero | `The deletion can start at any time now.` |
| Actions | `Cancel deletion` (first, takes focus), `Continue as guest` |
| Cancel did not complete (inline) | `Couldn't cancel the deletion. Try again.` |

### Development state switch

Feedback F30 (Task 243; Tasks 231 and 233 extend it). A development-only
switch forces each status state in the running app: delayed pending,
reconciling, unknown, not applied, rejected, conflict, integrity and offline,
and from Phase 47 the network states and a write rejection. It works at two
levels: a presentation override for judging a look, and an injection at the
`DataStore` boundary (a development-only wrapper that `getDataStore()` applies
to whichever store it returns) that delays the next calls of a command kind or makes
them return unknown, not applied, rejected or conflict, so the real recovery
paths (`Check again`, `Retry`, `Retry Add`) run end to end without stopping the
local Supabase. It lets every state be judged without inserted markup,
since a local command ends in about 50ms and these states do not appear on
their own. It is compiled only into development builds and never ships
enabled. From Phase 52 it also forces the backup status (each dot and status
line, running, `Checking…`, a failed status read, `already_running`, `Still
finishing…`, `not_started`) and injects at `backup-client`'s boundary (a `Back Up Now`
request lost before it is sent, its answer dropped after it is sent, the next
status read failing), so the real verdict read and `Check again` run end to
end with one `Back Up Now` request in the network log (a verdict read is a
request too). From Phase 53 it also forces the restoring screen at each
step and its way-out, and from Phase 54 the deletion-grace dialog with its
countdown near and at zero. Change staged type (Phase 58), which has no
reconcile function, is injected below the store at the Supabase client, as the
ordinary writes are (Task 231), so a forced unknown outcome runs the store's own
refetch and classification. From Phase 60 a restore can be refused with `not_found`
as well as with a full Grid. From Phase 70 the forced backup status shows on the account's entry, and the switch also forces the rail's number of ideas and the
Calendar's level.

## Environments And Hosting

- **Two environments** (S21): local (`supabase start`; two stacks on one machine, one for each
  lane, CLAUDE.md Local Supabase) and production
  (Supabase, Seoul region, free plan). No preview environment; deploys from
  `main` only.
- **Hosting:** Vercel Hobby, with no Next.js server code; auth runs
  client-side. From Phase 52 the one backup Edge Function runs on Supabase
  ([Architecture Decision 1](#architecture-decisions)); R2 holds the backups.
- **Keys:** the project URL, the publishable key and the Turnstile site key are
  public env vars (`NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`).
  The secret key never enters client code or Git (the repository is public).
  Production OAuth and Turnstile secrets live in the Supabase dashboard. Local
  values live in a git-ignored `.env.local`; `.env.local.example` lists the
  names.
- **Backup secrets** (Phase 52; backup B12, B13): the R2 token (read-write,
  scoped to one bucket), the two Healthchecks.io ping URLs and the backup-only
  shared secret live in the function's secrets; the function URL and the
  shared secret also live in Vault, where the cron functions read them.
  Production values are set by the owner outside Git and never in chat; they
  are configuration, not schema. Locally, `supabase/config.toml` reads the
  function's secrets from `.env.local` (`[edge_runtime.secrets]`), and a
  local-only script writes the two Vault entries from `.env.local` after each
  reset (`pnpm test:db` runs it); it refuses any database host but
  `127.0.0.1` and `localhost`. The committed `config.toml` has no
  `[db.vault]`, because `supabase db push` writes that section into the
  target database's Vault, so a production push would replace the production
  entries with local values (Task 255 MI-2; user, 2026-11-05). A
  development R2 bucket with its own scoped token serves the one real-R2
  check (Task 255), and the gates use local object storage (below). `.env.local` never holds a production token or ping URL, since the
  local cron runs daily too. The read-only token of the monthly restore check
  and the drill's token stay in `chmod 600` files on the owner's Mac.
- **Local auth** (amends S20; user, 2026-10-22): anonymous sign-in and
  email/password test users, and from Phase 48 OAuth through development GitHub
  and Google OAuth apps whose client secrets live only in the git-ignored
  `.env.local`, never in Git, since the repository is public. Turnstile runs
  locally with Cloudflare's public test keys. The development OAuth apps and
  test keys are separate from the production ones.
- **Launch smoke:** Phase 48 is verified on local Supabase. The production smoke
  runs right after the Phase 48 merge, before the URL is announced; if it
  fails, the URL stays unannounced and the fix goes through a new phase.
- **Privacy page** (user, 2026-11-01): `public/privacy.html`, a static English
  document served outside the app, so reading it starts no guest, no Turnstile
  check and no narrow-window notice. It expands the Privacy note (what is
  collected, why, where it is kept, how to delete it), with GitHub Issues as the
  contact. Google asks for its URL and a home page URL to publish the consent
  screen.
- **Migrations:** `supabase/migrations/` in Git. Before launch, production holds
  no real data and migrations apply there freely after the user's approval
  (S36). From launch on, a phase that changes SQL closes in this order: manual
  dump (from Phase 56: a backup of every backup target confirmed successful,
  see Backup below), migrations applied to production (compatible with the code still
  deployed), then the merge that deploys the new code (S34). From Phase 52 the
  Edge Function deploys between the migrations and the merge; a function that
  a new schedule or UI calls for the first time may deploy before the
  migrations, and its secrets are set before the migrations that schedule it
  (CLAUDE.md §Production). The production schema changes only through
  migrations, never in the dashboard.
- **Local object storage** (backup B11): the gates use the S3 endpoint of
  local Supabase Storage (`[storage.s3_protocol]`), or a separate S3-compatible
  container if Task 255 finds a call it lacks; the endpoint is an environment
  variable, so the function code is the same as on R2. Tests write only under
  random user ids, delete their keys, and recreate the bucket after a reset.
  The local Healthchecks.io URLs point to a stub inside the tests.
- **Early production** (S36, D1): production Supabase and the Vercel project are
  set up in Phase 42, unannounced and with no real data. Production sign-in and
  the public launch come in Phase 48.
- **Free plan** (S22; user, 2026-11-01): no keep-alive job. From the launch on,
  the owner's real use of production keeps the project active; Supabase warns
  by email before it pauses a project with low activity, and the owner answers
  that warning. A paused project is resumed from the dashboard. While it is
  paused the app shows the load-failure or guest-creation-failure screen.
- **Backup** (S35; user, 2026-11-01): no scheduled backup job until Phase 52,
  which adds the daily account backup to R2 ([Account backup](#account-backup)).
  The Phase 48
  close takes no dump, since production holds no data to keep until the launch.
  From the launch on, a manual `supabase db dump` runs before each production
  migration (S22, S34). It stays outside Git, and is deleted within 7 days once
  the migration proves sound; the connection secret stays outside Git. The
  first one comes with one restore test into local Supabase. Until that first
  dump, production data has no backup; the user accepted this risk. Automatic
  account backups follow the launch
  (`docs/brainstorming/2026-11-01-account-backup/`). The manual dump stays
  until the three conditions of that topic's "Retiring the manual dump" first
  hold; the first SQL phase after Phase 54 then removes it through its
  `/craft-docs` (Phase 54 keeps the dump and rehearses the replacement).
  **Retired (2026-12-12, Phase 56's `/craft-docs`):** the three conditions
  held (Task 264); from Phase 56 on, each DB-lane close runs a backup of
  every backup target and confirms that each succeeded before its migrations,
  instead of the dump (CLAUDE.md §Workflow, Production and Backup).
- **Development switch** (S36): the Phase 42 end-to-end slice was a
  development-only page behind `NEXT_PUBLIC_GRIDDO_SUPABASE_SLICE`. Phase 46
  removed the page and the switch. Since Phase 45 the Supabase store is the
  only store the app uses.

---

## Inbox/Triage State Ownership

This lifetime table is normative for the proposed Inbox target. The SCHEMA
[durable/non-durable boundary](SCHEMA.md#durable--non-durable-ownership-boundary)
is authoritative when a state might be mistaken for domain storage.

| Lifetime | Owner and state | End/reset rule |
|----------|-----------------|----------------|
| Durable domain/integrity | Existing Node/Bit/Scratch Breakdown records and approved versions; `StagedCandidate`; archive/consumed lifecycle; the `accounts` row — in Postgres (SCHEMA §Postgres Target) | Repository lifecycle only. Candidate display joins its source; a snapshot miss is never orphan proof. No general operation log, journal, outbox, or offline queue |
| App session (account) | `src/lib/db/snapshot-store.ts`: the account snapshot base and its in-memory pending writes (Decision 19); the Supabase session; `src/lib/db/connection-monitor.ts`: the connection state; the session-expired marker in `localStorage` ([Session expiry](#session-expiry)); the sign-in-started marker in this tab's `sessionStorage` ([Account icon and modal](#account-icon-and-modal-sidebar-not-a-route)) | Snapshot and pending writes are dropped on reload and sign-out; the session persists in the browser through supabase-js; the session-expired marker lasts until the visitor chooses an action, the sign-in-started marker until the tab returns from the provider. Never persisted as domain data |
| App session (survives same-session Inbox route leave/re-entry, not reload) | `src/stores/triage-store.ts`: last active selected Scratch, Pool expanded/collapsed and per-Scratch manual-reopen exception, Pool query/result/scroll context, Explorer hierarchy path/open columns and column scroll; from Phase 61 the request to open one idea, which waits for the navigation to the Ideas page (보기, a launcher result) | Validate against current data on re-entry; full reload/new session applies the fallback below. A user change (sign-out, expiry, another account in this or another tab) resets all of it, so the new account enters through the saved-Scratch or first-Scratch fallback, not the external-removal hold (Phase 50 mi-1, Task 235). The idea request ends when the page takes it, when any other page is opened first, or when its idea is no longer live |
| Mounted Inbox page session | Add/Edit base snapshots and drafts; one pending intent; deleting/pending/reconciling presentation and operation IDs; Explorer active/interrupted search, result scroll and reveal; placement/type/Result Title state; remote-arrival counts; external-removal transition; Scratch Trash dialog, pending/result state and this page's own-Trash marker; the new-capture selection request and its one-shot Pool reveal, with whether it takes the focus; completion overlay/Cancel/reopen presentation; proposed `use-triage-newly-placed.ts` markers/pinning/Undo/dependencies. The items shared across component trees or Inbox instances (Explorer remote presentation, the external-removal transition, own-Trash markers, the new-capture request and reveal, and the workspace-mounted flag) are held non-persisted in `src/stores/triage-store.ts` | Scratch changes preserve only the states explicitly named in the behavior sections. Inbox route exit clears Explorer search/reveal and Newly Placed/Undo; reload clears all except the Archive recovery identity below |
| Forced-reload recovery identity | SCHEMA `PendingOperationRecovery` in current-tab `sessionStorage`, owned by the Archive operation coordinator | Until Phase 73, which removes the Archive from the Ideas page. Archive only; written before dispatch, validated on read, cleared after terminal reconcile; no payload, draft, UI cache, mutation queue, or other workflow kind |
| Device-local Inbox preference | Proposed `src/stores/triage-preferences-store.ts`, persisted and validated: Pool created-at sort and Breakdown created-at sort, and from Phase 50 the last selected Scratch id (feedback F27) | Survives route/reload/session; sorts default independently to DESC when missing/invalid; a saved Scratch id that no longer resolves to an active Scratch of this account (deleted, archived, another account) falls back as below; never enters content records or remote data |

From Phases 78 and 79 ([Ideas page](#ideas-page-from-phases-78-and-79)) the app session also holds whether the group 완료 is open, and the mounted page what is NEW, the arrivals that the map holds back and the ideas
that were just reopened; the reconciling states, the completion overlay and the recovery identity are gone. None of it is stored.

Within Inbox/Triage work state, **only Pool sort, Breakdown sort and, from
Phase 50, the last selected Scratch are device-local persisted preferences**. Existing application-wide theme
preference is not converted into Inbox workflow storage.

Full reload/new app session has one deterministic reset contract:

1. select the saved last Scratch if it is still an active Scratch of this
   account (from Phase 50), otherwise the first active Scratch under current
   Pool sort, or `null` if none;
2. start the Pool expanded with no manual-reopen exception;
3. start Grid Explorer at Home with reset column scroll;
4. clear Pool and Explorer current/interrupted queries and results;
5. restore no completion open/Cancel presentation and no unconfirmed placement;
6. restore no Newly Placed marker, pinning, dependency projection, or Undo; and
7. before the initial Inbox projection, reconcile only a valid pending Archive
   descriptor when one exists (until Phase 73).

Dark/light, color-theme, or future locale presentation changes are not reset
events. They preserve selected Scratch, Pool/search, drafts/base snapshots,
Explorer path/search/reveal, placement/archive state, operation IDs and pending
flows, and Newly Placed/Undo. They trigger no mutation or navigation and do not
translate user-authored content.

---

## Copy and Localization

Core English Inbox/Triage system copy has one owner:
`src/lib/copy/inbox-triage.ts`. Components consume typed entries for section
identity, actions, validation, lifecycle reasons, statuses, live-region text,
and accessible names instead of adding new distributed string literals. The
module exists in production (English only; it takes the Korean and English
shape below in the phase that redraws the Ideas screen). It resolves
`Q-NAME-04` and is included in File Organization and Key File Paths.

The core owner does not choose exact wording where a `VQ-*` prerequisite below
reserves it for the user. It may define keys and approved semantic roles while
the dependent value remains blocked. User-authored Scratch/row text and drafts
are never resource strings and are never translated.

Toast, app-state and blocking copy has one owner, `src/lib/copy/feedback.ts`
(feedback F14; contents in [Feedback copy](#feedback-copy)). Whichever lane
writes it first creates it under this name. Inbox item status copy stays in
`src/lib/copy/inbox-triage.ts`.

**Locale (from Phase 57; Korean-first DECISION 2026-12-03 and round ②-가;
real-use DECISION "Visual stage bundle 1", user 2026-12-14).** This replaces
the earlier deferral of shared locale state, EN/KR resources and the toggle.

- **Language.** Korean (`ko`) is the default UI language and English (`en`)
  the alternative, with no browser detection. The language is a device
  preference in `localStorage`, applied before hydration as the color theme
  is (no flash), and it sets `<html lang>`. Changing it follows the
  presentation-preservation contract of Architecture Decision 17. The
  visible switch is the last line of the account window, from Phase 82, and from Phase 81 a
  small text in the narrow window's notice, which a phone's visitor sees alone (user, 2027-01-01);
  until then the parts catalog has a development switch. The first-visit
  guide phase checks that a reader who cannot read Korean finds the switch.
- **Resources.** Copy lives in typed resources under `src/lib/copy/`, one
  interface per module with a Korean and an English value for every key.
  Korean values come from `2026-11-17-korean-first/copy/ko-copy.tsv`, column
  확정, and English values from its column 영문 확정, written by the English
  copy rule below. A screen's strings move into the resources in
  the phase that redraws it (Phase 57: the shared groups 공통 and 날짜 · 숫자, used
  only in the parts it restyles and in the parts catalog); until then a
  screen keeps its English literals. A shared part that reads the resources
  shows the device language only inside a redrawn screen and English
  elsewhere (the screen-language boundary `RedrawnScreen`,
  `src/components/layout/redrawn-screen.tsx`; user, 2026-12-19, Task 280):
  the parts catalog is the first redrawn screen, and each screen's phase
  wraps its screen. A redrawn overlay (from Phase 60: the item and empty-cell
  menus, the toasts it raises and the confirm windows it redraws; from Phase 61:
  the launcher, the quick-add field with its question, and the deepest-level
  notice; from Phase 64: the idea window with its question; from Phase 65: the create
  and edit windows with theirs) shows the
  device language even over a screen not yet redrawn, so an English screen can
  show a Korean overlay until its phase (real-use DECISION "Visual
  stage bundle 2"); an overlay renders only when opened, so no server-rendered
  Korean shows first (Phase 57 mi-5 does not arise). Accessible names and
  tooltips on cards and cells (a card's `…`, an empty cell's place) are not
  overlays: they follow the screen language, which on a Grid is the device's from
  Phase 67 (user, 2026-12-21, D4). From Phase 70 the sidebar, its menus, the drawer, the chooser and the theme
  window speak the device's language on every page, beside pages that are not redrawn yet. `<html lang>` follows the
  device language everywhere.
  User-authored text is never a resource string and is never translated.
- **English copy (Korean-first DECISION "English copy follows the Korean",
  user 2026-12-14).** English is written from the settled Korean's meaning,
  never by polishing the table's old English (영문 원문); plain words,
  sentence case, short and friendly, in natural English word order;
  placeholders paired (`{이름}` → `{name}`). Names on screen: Project, Task,
  Step, Idea, Ideas (the 아이디어 screen), Launcher, Guide, Home, Archive,
  Calendar, Trash, and Appearance for the theme dialog (테마 in Korean); never
  Node, Bit, Scratch, Chunk or Inbox. The phase that moves a row writes its
  영문 확정 value and asks the user only about the rows the rule cannot
  settle.
- **Particles.** After a name the user typed, the particle is chosen from the
  name's last Hangul syllable (을/를, 이/가, 은/는, 과/와 …); a name ending in a
  Latin letter, digit or symbol gets the paired form (을(를)); the word for
  the item's kind is dropped ("'캠핑'을 만들었어요"), except in the questions about a
  deadline and about a move, which say it before the name (user, 2026-12-28). One helper owns this.
- **Dates and times.** One formatter owns every displayed date and time, per
  language: Korean `11월 28일`, `2일 전 추가`, `오후 5:00`, `오전 10시`,
  weekday letters `일 월 화 수 목 금 토`, `30일 뒤`; `D-5` and `D-DAY`
  unchanged. A week starts on Sunday, in the date pickers and from Phase 75 on the Calendar (user, 2026-11-15). From Phase 68 a
  date a year or more away from today, either way, names its year (날짜-34; Phase 65 mi-4).
- **Composition guard.** In every text field, Enter during IME composition
  (`isComposing`, or `keyCode` 229) never submits, commits or moves focus;
  one shared guard owns the check, and every Enter handler and implicit form
  submit uses it.
- **Text fit.** Korean text breaks by word (`word-break: keep-all`); a slot
  grows rather than its text being shortened.

Korean accessibility text follows the same resources. The text-capacity topic
(wrapping, line counts) stays deferred except for the rules above.

---

## Inbox/Triage Visual Decision Prerequisites

The selected behavior and lifecycle above remain required. Source absence
does not delete them and does not let SPEC turn behavior prose into a design.
No entry below authorizes layout, appearance, exact copy, iconography,
animation, timing, placement, or per-theme treatment beyond the selected
decision and approved recipe evidence.

### Absent replacement surfaces

Each row is labeled **Decision prerequisite — no automatic fallback**. Its
entry point, controls/state transitions, authority, focus, accessibility, and
lifecycle may be implemented only after the named user decision has a matching
receipt. A nearby Dialog/AlertDialog, editor, global/active-column search body,
card, create form, or surrounding theme chrome is not a fallback.

| ID | Authorized behavior boundary | Required focus/accessibility boundary | Status |
|----|------------------------------|---------------------------------------|--------|
| `VQ-01` | External archive/delete of selected Scratch enters the five-second move/pause/resume/no-Cancel transition, revalidates visible destination, supports source-separated full-draft copy, and cancels only on authoritative archive restore | Announce lifecycle/timing once, not each tick; pause is a stable initial action; copy status preserves focus; stale work stays locked | **Decision prerequisite — no automatic fallback**: user owns replacement surface, wording, layout, appearance, icons, timing treatment, and theme realization |
| `VQ-03` | Scratch/route departure with a non-empty Add draft offers continue-writing or discard-and-move after any required inline Save; it neither auto-Adds nor queues intents | Continue returns logical focus to Add; discard performs the original action once; native unload remains browser-exit only | **Decision prerequisite — no automatic fallback**: user owns app-internal confirmation realization and copy |
| `VQ-04` | Scratch-title and row-content editors remain inline in their source surfaces across validation, saving, offline, retry, conflict/use-mine/use-latest, lifecycle invalidation, draft review/copy, Save, Cancel, Escape, and valid blur | Preserve editor/draft and logical focus through nonterminal states; never open generic/global conflict UI or steal IME focus; invalid source uses deterministic next-row/Add fallback | **Decision prerequisite — no automatic fallback**: user owns the complete inline replacement surfaces and content realization |
| `VQ-07` | Opening dedicated full-hierarchy Explorer search replaces only the Explorer body; it owns pre-search/results/loading/stale/error/duplicates/reveal/Undo feedback and DnD interruption, while global search stays separate | Input/results support arrows, Enter, Escape; removed focused result and `Try again` return focus to input; selection rebuilds path inside Inbox; result rows are not DnD sources | **Decision prerequisite — no automatic fallback**: user owns the complete replacement search body; active-column/global search and ordinary columns are prohibited substitutes |
| `VQ-09` | Over-limit staged placement uses Result Title before confirmation; direct length gates expose allowed/unavailable type reasons and Cancel with no direct editor or truncation | Result Title starts at its input; unavailable types expose accessible reason; Cancel returns to source | **Decision prerequisite — no automatic fallback**: user owns Result Title and direct-limit surfaces; create dialogs and generic placement UI are prohibited substitutes |

### Existing-surface state gaps

These gaps may use only the approved shared semantic-state envelope: state
attributes, existing semantic/theme tokens, visible text or icon/non-color
cues, and the selected focus/accessibility contract. Exact effect, duration,
wording, placement, layout, and per-theme values remain named user-owned
Decision prerequisites before the dependent UI task.

| ID | Trigger and semantic states | Allowed action/focus/accessibility contract | Remaining Decision prerequisite |
|----|-----------------------------|---------------------------------------------|---------------------------------|
| `VQ-02` | Authoritative Add or Unstage success produces one non-repeating success state; reduced motion replaces movement/sparkle with static distinction. From Phase 50 retired by feedback F01: success shows nothing on screen | Add keeps input focus; Unstage restores source focus; both announce politely without focus theft (kept, F04) | Retired with `DP-VQ02` (promotion ②) |
| `VQ-05` | Add pending/failure/reconcile and Delete in-place deleting/failure/check-again remain distinct; success is shown only after authority | Pending locks only conflicting actions; draft/row remains; Delete success/failure/check-again uses the deterministic focus rules in Breakdown | Exact state treatment, copy, action placement, timing, and per-theme realization |
| `VQ-06` | Pool hidden-selection; Staging pending/invalid/remote-arrival/orphan (removed in the Postgres target, S18)/stale/failure; and Explorer remote/path states retain their distinct triggers and allowed actions | Never steal focus for remote/status arrival; use polite live status or alert semantics as selected; vanished source/path uses named safe focus fallback | Exact treatments, wording, indicator/alert placement, duration/dismissal appearance, and per-theme realization for each family |
| `VQ-08` | Placement pending, explicit failure, unknown/reconciling, stale source/target, authoritative success, and Retry/Cancel states preserve the same operation/source/affordance | Contain focus in the active step; failure focuses Retry, stale/validation retains current-step focus, success focuses actual card | Exact status effect, copy, control placement, layout, timing, and per-theme realization |
| `VQ-10` | Selected+newly overlap, Undo available/ineligible/dependency-reenabled, undoing, failure, retry, and conflict remain separate from marker provenance | Accessible non-color reason is available without hover; pending keeps card; post-Undo Grid/search focus and restoration announcement follow the named rules; repeated motion is forbidden | Exact marker/overlap/control/reason/status treatment, copy, placement, timing, and per-theme realization |
| `VQ-11` | Non-empty Add draft or title-editor lifecycle blocks completion presentation; eligibility loss withdraws overlay/complete/reopen and reports why | Blocker keeps draft/editor and logical focus; no auto-submit/save; restored work remains reachable | Exact blocker/withdrawal copy, effect, placement, layout, and per-theme realization |
| `VQ-12` | Archive pending, explicit failure, unknown/reconciling, forced-reload recovery, check-again, Retry/Cancel, and authoritative success are distinct variants of the selected Breakdown-scoped flow | Pending/recovery keeps a stable focus target in the section; failure focuses Retry; success focuses the verified visible-order destination | Exact treatment, wording, control/status placement, layout, timing, and per-theme realization |

From Phase 50 the realizations of `VQ-05`, the Staging part of `VQ-06` and
`VQ-10` follow [Item status presentation](#item-status-presentation) (feedback
F06–F09), and the realization of `VQ-04`'s transient states follows its editor
states (F05); their looks are `DP-FB-01`. Their triggers, actions and focus
rules above are unchanged.

### Preserved deferrals and exclusions

- No prototype mock mutation, route duplication, review control, internal staged
  handle, Scratch-switch marker reset, or local completion latch is promoted.
- No repeated pulse/blink/flicker, keyboard placement, hidden placement command,
  BitCard redesign, Korean UI, Neumorphism water-lens polish, cross-surface
  text/IME design is included; the toast changes are those in [Toasts](#toasts).
- Common BitCard redesign and later Staging/placed-card reuse remain
  deferred; current cards are only the core actual-record foundation.
- All approved recipe evidence remains source-only. SPEC claims no rendered
  verification, screenshot, contrast, depth, clipping, motion, responsive, or
  per-theme outcome.

---

## Responsive Breakpoints

> griddo is **web-first, desktop-focused** for v1. Responsive design is deferred (see PRD Section 26). Tailwind default breakpoints are configured but not actively designed for. Minimum supported width: 1024px.

| Token | Width | Behavior |
|-------|-------|----------|
| `sm` | 640px | Not targeted for v1 |
| `md` | 768px | Not targeted for v1 |
| `lg` | 1024px | Minimum supported width. Full grid visible. Sidebar open by default. Below it the narrow-window notice covers the mounted app and no guest is created (S42 (4), Phase 48); hover-only affordances (tooltips, the breadcrumb reveal) are desktop features |
| `xl` | 1280px | Comfortable grid spacing. Default development target |
| `2xl` | 1536px | Extra grid spacing, larger day columns in Calendar |

---

## Key File Paths

Infrastructure files that don't follow the File Organization Conventions above.

| Path | Purpose |
|------|---------|
| `src/app/globals.css` | CSS custom properties, Tailwind v4 `@theme` bridge, dark mode variant — single source of truth for all design tokens |
| `src/app/layout.tsx` | Root layout — font variables (from Task 279 Hanken Grotesk and the Pretendard stylesheets), color-theme no-flash init script (from Task 241 built from the one shared theme id list; from Task 278 it applies a stored id only when it is on the visible list), ThemeProvider/DataStore provider shell |
| `src/app/(grid)/layout.tsx` | Route-group layout — renders GridRuntime for all grid pages |
| `src/app/providers.tsx` | Client-side providers wrapper — the dark/light provider (`AppThemeProvider`, from Task 278), ColorThemeProvider and, from Phase 45, the app frame around the app and its overlays. Zustand stores require no provider. |
| `src/components/layout/grid-runtime.tsx` | Client wrapper: route state, sidebar, breadcrumb, shared DnD boundary, add-flow orchestration |
| `src/components/layout/add-flow-context.tsx` | Minimal React context — pages call `useAddFlow().openAddAtCell(kind, x, y)` to open the create window for that kind for an empty cell |
| `src/components/layout/app-theme-provider.tsx` | From Task 278: the `next-themes` provider and `LIGHT_ONLY`, the one switch for light only until the link (forced light, stored choice kept; the sidebar hides the dark switch while it is on) |
| `src/components/layout/color-theme-provider.tsx` | Applies the applied color theme (the stored one when visible, otherwise the default; from Task 278) to `<html data-color-theme="...">` |
| `src/components/layout/theme-window.tsx` | The [theme window](#theme-window-from-phase-70) and its entry on the rail (Phase 70), the one picker of the visible themes; its pictures are `public/theme-previews/<theme>-<language>.webp` |
| `src/components/calendar/calendar-view-header.tsx` | Until Phase 76, which redraws the Calendar's parts: shared Calendar weekly/monthly header — title/subtitle, view switch, previous/today/next controls |
| `src/lib/db/datastore.ts` | `DataStore` interface — the abstraction boundary between app code and storage |
| `src/lib/db/supabase-client.ts` *(Phase 42)* | Browser Supabase client: project URL, publishable key, session persistence |
| `src/lib/db/database.types.ts` *(Phase 42, generated)* | `supabase gen types typescript` output; types the row converter (S33) |
| `src/lib/db/row-mapping.ts` *(Phase 42)* | snake_case database rows ↔ camelCase TypeScript types, at the snapshot loader and the function-result boundary only (S11) |
| `src/lib/db/snapshot-store.ts` *(Phase 42)* | Account snapshot: base, pending-write layer, envelope application, refetch, subscriptions (Decision 19); a write that waits for right rows (Phase 75) |
| `src/lib/db/supabase-calls.ts` *(Phase 42)* | One typed wrapper per database function the snapshot store calls (`get_snapshot`, `ensure_account`, `update_node`; later tasks add theirs) |
| `src/lib/db/boundary-cases.ts` *(Phase 42)* | One table of boundary values per field rule, run against the Zod schemas and the database CHECKs so both give the same verdict (S12, S33) |
| `src/lib/db/supabase-store.ts` *(Phase 45)* | `DataStore` implementation: reads over the snapshot, one RPC per write |
| `src/lib/db/supabase-command-calls.ts` *(Phase 45)* | Typed arguments of the Inbox/Triage command and reconcile functions, beside `supabase-calls.ts` for the ordinary writes |
| `src/lib/db/command-schemas.ts` *(Phase 45)* | Zod schemas of the Inbox/Triage commands and their results, shared by both stores at the client write boundary |
| `src/lib/db/write-errors.ts` *(Phase 45)* | The write errors callers catch: `DeadlineConflictError`, `WriteRejectedError` (a `rejected` envelope) and `WriteOutcomeUnknownError` (no answer) |
| `src/lib/db/read-helpers.ts` *(Phase 45)* | Read ordering shared by both stores (Grid position, Chunk order, Node title path) |
| `src/lib/db/placement-undo-verdict.ts` *(Phase 45)* | Pure Undo verdict of a placement from account rows; `DataStore.getPlacementUndoTruth()` uses it over the snapshot with no request, so Undo availability never calls a reconcile function, which runs only after an unknown outcome |
| `src/lib/db/connection-monitor.ts` *(Phase 47)* | Connection state from request results: normal, unstable, offline; recovery probe |
| `src/lib/db/connection.ts` *(Phase 47)* | The app's one connection monitor, the `/auth/v1/health` probe, the session controller's refetch binding and `useConnectionState()` for components |
| `src/lib/db/write-failure.ts` *(Phase 47)* | What the store reports once about a rolled-back ordinary write, and `dropReportedFailure` for callers that have nothing to add |
| `src/lib/auth/session.ts` *(Phase 45)* | Guest entry (anonymous sign-in with Turnstile), OAuth, sign-out, account deletion request, refresh-failure detection, `ensure_account()` call; from Phase 54 `cancel_account_deletion()` |
| `src/lib/backup/backup-client.ts` *(Phase 52)* | The only caller of the backup Edge Function (`functions.invoke` on the shared client, so the user's JWT is attached): status, `Back Up Now` and, from Phase 53, restore; applies `EDGE_REQUEST_TIMEOUT_MS` and the no-answer statuses ([Account backup](#account-backup)) |
| `src/hooks/use-backup.ts` *(Phase 52)* | The hook components use for the account's backup mark and the backup dialog: status from the snapshot's `backup` value, the dialog's status read, `Back Up Now`, and from Phase 53 the restore flow and its `BroadcastChannel` messages |
| `supabase/functions/backup/` *(Phase 52)* | The backup Edge Function (Deno): scheduled run, `Back Up Now`, status, summary, R2 deletion and, from Phase 53, restore. Excluded from the root `tsconfig` and ESLint; checked by `pnpm check:edge`; pinned by its `deno.json` and `deno.lock` |
| `supabase/functions/_shared/` *(Phase 52)* | Pure modules shared by the function and the app (retention and pruning, status judgement, object keys, response classification): no Deno or Node globals, relative imports with `.ts`, imported from `src/` as `@edge-shared/*`; type-checked by `tsc` and `deno check`, tested by vitest. Only the DB lane edits them |
| `src/lib/auth/turnstile.ts` *(Phase 48)* | Loads the Turnstile script and answers a token per attempt; its widget host is shown by the security-check screen |
| `src/lib/auth/user-change.ts` *(Phase 48)* | What starts over when the user changes: the `triage-store` app session, an open idea or create window and quick-add field, the Favorites kept for the next rail (`src/stores/last-favorites.ts`, Phase 70), and the return to Home |
| `src/lib/viewport.ts` *(Phase 48)* | The narrow-window rule from `MIN_WINDOW_WIDTH`, read when asked |
| `src/components/layout/app-frame.tsx` *(Phase 45)* | The app-level frame: loading, failure, session-expired, account-being-deleted, security-check and narrow-window screens |
| `src/components/layout/account-button.tsx` *(Phase 47)*, `account-modal.tsx` *(Phase 48)* | Sidebar account icon with the connection badge; the guest and account modal |
| `src/components/layout/backup-dialog.tsx` *(Phase 52)*; `restoring-screen.tsx` *(Phase 53)*; `deletion-grace-dialog.tsx` *(Phase 54)* | The backup dialog, opened from the account modal (Phase 70); the restoring screen; the deletion-grace dialog |
| `src/lib/feedback/toast.tsx` *(Phase 47; `.tsx` from Phase 57)* | Shared toast helper: kinds, counted bursts, timing (F13, F14); raises the toast part through `sonner`'s `toast.custom()`, in the caller's language (`showToast` English, `showToastIn`) (Task 282); toasts with an action, followed by one id through Undoing, replacement and close (`showActionToast`, `setToastUndoing`, `replaceToast`, `closeToast`; Task 285); one toast for each sentence (`showNamedToast`; Task 314) |
| `src/instrumentation-client.ts` *(Phase 67)* | Next's hook at the start of a page change: notes the page asked for, so that a create toast knows a Grid that is being left (`gridInView()`, `src/lib/open-item.ts`) (Task 314) |
| `src/lib/feedback/toast-stack.ts` *(Phase 60)* | Whether an event's target is in the toast stack, for a surface that closes on a press outside itself (Task 285) |
| `src/lib/feedback/toast-pause.ts` *(Phase 60)* | Whether the toasts' time stands still (pointer, focus, hidden tab), read by the helper's clock and the line timer (F14; Task 285) |
| `src/lib/feedback/write-failure-toast.ts`, `create-refusal.ts`, `offline-write.ts` *(Phase 47)* | The rolled-back write toast; a create or edit dialog's inline refusal line; the offline write-attempt toast and `blockedWhileOffline()` for write entries outside `send()` (F18) |
| `src/hooks/use-pending-action.ts`, `src/components/feedback/pending-loader.tsx` *(Phase 47)* | Group 3 controls: busy at once, a second press ignored, the F03 loader after `DISPLAY_DELAY_MS` |
| `src/lib/auth/use-session-variant.ts` *(Phase 47)* | `guest` or `account` for the account icon, from the session |
| `src/components/feedback/status-icon.tsx` *(Phase 49)* | Status icons and item emphasis: the delayed loader, `?`, `!` (F02, F03) |
| `src/components/feedback/status-tooltip.tsx` *(Phase 49)* | Hover/focus status tooltip, one at a time, described-by wiring (F09) |
| `src/components/feedback/status-announcement.tsx` *(Phase 49)* | Visually hidden polite status region and its hook for the success announcements: `Added.`, `Returned to Breakdown.`, `Saved.` (F04) |
| `src/hooks/use-display-delay.ts` *(Phase 49)* | Presentation-only `DISPLAY_DELAY_MS` delay; never decides success (F02) |
| `src/lib/feedback/item-status.ts` *(Phase 49)* | Item status and glyph vocabulary: which glyph a status shows, and that only `?` and `!` add emphasis (F02, F03) |
| `src/lib/forced-rail-marks.ts` *(Phase 70)* | The same kind of seam for the rail's marks: the number of ideas and the Calendar's level (Task 325) |
| `src/components/ui/count.tsx`, `signal.tsx` *(Phase 70)* | The marks at an entry's corner: the count badge and the Calendar's mark (Task 325) |
| `src/lib/feedback/forced-item-status.ts` *(Phase 49)* | Production-safe read seam of the [development state switch](#development-state-switch): `useForcedItemStatus(itemKey)` returns `null` unless the development panel registered, and the item key scheme the panel and the Inbox surfaces share (F30) |
| `src/lib/color-themes.ts` *(Phase 49)* | The one non-client list of color theme ids, the default and the storage key, read by the store and the no-flash script (F28, ISSUE-20-01); from Phase 57 also the visible list |
| `src/hooks/use-toast-anchor.ts` *(Phase 49)* | The toast stack's offset from the breadcrumb and its drag translucency (F12) |
| `src/lib/menus/item-menu.ts` *(Phase 60)* | The rows of every item menu by kind and state, with the dimmed rows and their reasons; pure (Task 287) |
| `src/components/grid/item-menu.tsx` *(Phase 60)* | A card with its menu: the shell, the `…`, the right-click and what each row does (Task 287) |
| `src/components/ui/menu-part.tsx`, `context-menu.tsx`, `dropdown-menu.tsx` | The menu part and the two ways to open it (Tasks 282 and 287) |
| `src/lib/copy/menu.ts`, `src/lib/copy/grid.ts` *(Phase 60)* | The 메뉴 rows of the item menus, and the name of an empty cell (Tasks 287 to 290) |
| `src/hooks/use-promote-bit.ts` *(Phase 60)* | The one owner of Promote to Node: the Bit is busy on every surface until the answer (Task 287) |
| `src/lib/bit-window-focus.ts` *(Phase 60)* | The one-shot wish that a Bit's window takes the focus: in its title, from the menu's Edit (Task 287), or on the window, from `Enter` on the card (Task 288) |
| `src/components/grid/cell-menu.tsx`, `src/stores/cell-menu-store.ts`, `src/lib/touch-hold.ts` *(Phase 60)* | The empty cell's menu, one by pointer and one by key for the whole Grid (one for each cell drew the Grid 40 % slower), and the create it starts; the cell whose menu is open; the long press that opens it (Task 289), a sidebar built-in entry's too |
| `src/hooks/use-opening.ts` *(Phase 60)* | Whether an answer still belongs to the dialog that asked, so a late one leaves the dialog shown by then alone (Task 289) |
| `src/lib/utils/month-fit.ts` *(Phase 75)* | How many of a day's items fit at the foot of a day of the month, and what "+N" counts (Task 360; until Phase 76 draws the month) |
| `src/lib/utils/calendar-items.ts`, `calendar-list.ts`, `calendar-drop.ts`; `src/hooks/use-calendar-drop.ts`, `src/components/calendar/drop-questions.tsx`, `src/lib/calendar-focus.ts` *(Phase 75)* | What a day, a week and a month hold and the order of the left list; what a drop comes to; its one owner, its questions, and the focus after them ([Calendar](#calendar-from-phases-75-and-76)) |
| `src/components/calendar/row-card.tsx`, `src/components/calendar/left-list/`; `src/hooks/use-calendar-keys.ts`, `use-day-focus.ts`; `src/lib/copy/calendar.ts` *(Phase 76)* | The card of a project, a task and a step; the left list; the keys of the head and the focus over the days; the words |
| `src/lib/utils/archive-contents.ts`, `src/lib/utils/item-place.ts`, `src/lib/utils/find-text.ts` *(Phase 73)* | Covers, contents, counts, order and search of the Archive; where an item stands ("홈 › …", "아카이브 › …", "아이디어") and what is with the project above it; a found word in a title. Pure, used by both screens |
| `src/hooks/use-move-to-archive.ts`, `src/hooks/use-restore.ts` *(Phase 73)* | The one owner of an archive with its Undo, and of a restore with its toast and Undo; plain functions behind the hooks, so Undo works from any page |
| `src/hooks/use-archive-suggestion.ts`, `src/lib/archive-suggested-mark.ts` *(Phase 73)* | The suggestion to archive, and the device's list of the projects it was shown for |
| `src/components/archive/` *(Phase 73)* | The first page, covers, list, the reading view and the tree; the older files go |
| `src/lib/utils/trash-contents.ts`, `src/hooks/use-trash.ts` *(Phase 74)* | The list, the trees, the counts and the search of Trash |
| `src/components/trash/trash-confirm.tsx`, `src/lib/copy/trash.ts` *(Phase 60)* | The confirmations of Delete permanently and Empty trash, and their copy (Task 290) |
| `src/hooks/use-menu-key.ts` *(Phase 60)* | The keys that open an item's menu, and whether the last press was a pointer's; shared by the Grid and the sidebar's built-in entries (Task 290) |
| `src/hooks/use-rail-focus.ts` *(Phase 70)* | The rail as one Tab stop: the stop, its arrow keys, and where the focus goes when an entry goes (Task 332) |
| `src/hooks/use-grid-roving-focus.ts`, `src/lib/utils/grid-roving.ts`, `src/stores/grid-focus-store.ts` *(Phase 60)* | The Grid as one Tab stop: its keys and where the focus goes; the pure step over the cells; the cell remembered per page (Task 288) |
| `src/lib/grid-stop.ts`, `src/lib/dialog-layer.ts` *(Phase 60)* | Giving the focus back to the Grid's stop, and a Node opened by `Enter`; whether a dialog layer or menu is open, read by the `Esc` order and the Grid's keys (Task 288) |
| `src/lib/dnd-sensors.ts` *(Phase 60)* | The Grid's mouse, touch and keyboard sensors: a lifted press released in place cancels the drag and opens the menu (Task 287); a drag by key ends when the user goes on otherwise (Task 288) |
| `src/hooks/use-move-to-trash.ts` *(Phase 60)* | The one owner of every Move to Trash and its Undo: hides the item, raises the toast after the confirmation and settles each outcome; plain functions behind the hook, so Undo works from any page (Task 286) |
| `src/hooks/use-create-item.ts`, `src/lib/feedback/create-toast.ts`, `src/lib/utils/default-project-look.ts` *(Phase 61)* | The one owner of every Node and Bit create: the cell, the one write and the create toast; a refusal goes back to its caller (`create-refusal.ts`). The three create toasts; the next colour of a project made without a dialog (Task 291) |
| `src/components/grid/create-dialogs.tsx`, `src/stores/quick-capture-store.ts` *(Phase 61)* | The one host of the create window, mounted in `providers.tsx`: what is typed, where it goes, its questions and its answer; and the request a page makes to it (Task 291), an edit's too from Task 305 |
| `src/components/item-window/`, `src/hooks/use-leave-window.ts`, `src/hooks/use-hold-focus.ts`, `src/lib/utils/deadline-question.ts` *(Phase 65)* | The create and edit window, its fields and rules; the ways out and the hold on the focus that it shares with the idea window; when a deadline later than the parent's is asked about |
| `src/hooks/use-step-dates.ts`, `src/lib/step-queue.ts`, `src/lib/utils/step-place.ts`, `src/hooks/use-deadline-question.ts` *(Phase 68)* | The dates of a task's steps: what is typed, asked, sent and focused; the dates on their way with their place, one queue for each task that outlives the window (from Phase 75; until then the new order after a date); the pure rule of a dated step's place, which from Phase 75 the store asks as a date goes out; the task window's two questions about a later deadline (Task 316) |
| `src/components/layout/favorites/` *(Phase 70)* | The Favorites on the rail: those that have a place, the dotted slots, the drawer with its button, how many places the window's height has (Task 327); the chooser of a dotted slot, and the project's menu on a Favorite and a row of the drawer (Task 333) |
| `src/components/layout/rail-menu.tsx`, `src/lib/rail-stop.ts` *(Phase 70)* | The menu of an entry of the rail or a row of its drawer, and the focus once it has closed; the focus given back to a stop of the rail, or to what stands in its place (Task 333) |
| `src/hooks/use-favorite-motion.ts` *(Phase 70)* | The motion of the Favorites on the rail and the drawer's rows as one comes, goes or moves, or the others make way (Task 333; the order from Task 328) |
| `src/hooks/use-favorite-drag.ts`, `src/lib/favorite-dnd.ts`, `src/lib/favorite-places.ts` *(Phase 70)* | A Favorite's own drag in a context of its own: its state and the one write of a drop; its targets and keys; where on the screen a place is, for a card too (Task 328) |
| `src/components/grid/card-over-rail.tsx`, `src/stores/card-landing-store.ts` *(Phase 70)* | A dragged card over the rail, drawn over it and then as its icon; the place that stays open until a dropped card's write shows (Task 328) |
| `src/hooks/use-send-project.ts`, `src/stores/leaving-page-store.ts` *(Phase 70)* | Archive and Move to Trash of a project from beside its page, which gives way to the level above; the page that is being left so, which does not say that it is unavailable (Task 333) |
| `src/hooks/use-arrival.ts` *(Phase 70)* | Whether the disc of the page in view comes with its motion, once for each arrival (Tasks 332 and 327) |
| `src/hooks/use-favorites.ts`, `src/lib/utils/favorites.ts` *(Phase 70)* | The Favorites, live, and the one add, move and remove; the pure rules of which show, in what order, and where one goes (Task 323) |
| `src/components/shared/deadline-windows.tsx`, `src/components/shared/date-picker-place.ts` *(Phase 68)* | The small windows of a date and of a time around any button, for the deadline row and for a step; where they open (Tasks 321, 316) |
| `src/hooks/use-edit-item.ts`, `src/hooks/use-edited-item.ts` *(Phase 65)* | The one owner of an edit window's save: one write, and the moved toast; the edited item, live (Task 305) |
| `src/hooks/use-open-item.ts` *(Phase 64)*, `src/hooks/use-open-idea.ts` *(Phase 61)* | Opening a project, a task or an idea from any page, through the Ideas page's leave question (Tasks 291, 300) |
| `src/lib/open-item.ts` *(Phase 61)* | Which Grid the address shows; reads no data |
| `src/hooks/use-grid-cards.ts`, `src/hooks/use-card-spans.ts`, `src/lib/utils/cell-span.ts`, `src/lib/utils/task-card.ts` *(Phase 67)* | What a Grid draws once its items and their counts are read; what each task's card needs, read from the drawn cards in one pass; how many cells that makes, for the quick-add field too; what a card says of its deadline (Task 312) |
| `src/stores/new-items-store.ts` *(Phase 67)* | What was made in this tab and not yet left behind, for NEW; in memory only (Task 312) |
| `src/lib/utils/ids-inside.ts` *(Phase 60)* | The live Nodes and Bits inside a Node at every depth, for the count in the Move to Trash toast and their NEW; pure (Tasks 286, 312) |
| `src/hooks/use-theme-setting.ts` *(Phase 64)* | The theme presentation settings that code reads, "Toast place" (`--toast-place`, Task 285) and "Project icon set" (`--project-icon-set`): read once for every part that asks, and again when the theme changes (Task 301; replaces Phase 60's `use-toast-place.ts`) |
| `src/components/icons/project-icons.tsx` *(Phase 64)* | The default theme's 38 project icons, drawn from a stored name and colour; a name without a drawing draws Folder (Task 301) |
| `src/components/ui/icon-picker.tsx` *(Phase 64)* | The content of the small window that chooses a project's icon; opens and saves nothing (Task 301; its button and window from Phase 65) |
| `src/lib/copy/icon-names.ts` *(Phase 64)* | The Korean and English names of the project icons (Task 301) |
| `src/lib/utils/project-color.ts` *(Phase 64)* | Which of the eight project colours a stored colour counts as; pure (Task 301) |
| `src/stores/toast-anchor-store.ts` *(Phase 49)* | The bottom of the shown breadcrumb and whether a Grid drag is active, written by `grid-runtime.tsx` and read by `use-toast-anchor.ts`; reset when the Grid layout unmounts (F12) |
| `src/components/feedback/app-toaster.tsx` *(Phase 49)* | The app's one `sonner` Toaster, the stack only: top-left anchor, at most three visible, the stack as wide as `--toast-max-width` (F12, F15; Task 282) |
| `src/components/feedback/toast-part.tsx` *(Phase 57)* | The toast part (`data-surface="toast"`, `data-tone="fail"` on failures, the ✓, `!`, trash or Lucide `wifi-off` icon, the close part, named in the toast's language; with an action the button and the line timer; the Undoing state) (F15, F18; Tasks 282 and 285; replaces Phase 49's `toast-icons.tsx`) |
| `src/components/feedback/line-timer.tsx` *(Phase 60)* | The line timer (`data-part="timer"`), one shared part; its caller owns the clock (Task 285) |
| `src/lib/dev/state-switch.ts`, `src/components/dev/state-switch-panel.tsx` *(Phase 49, development only)* | [Development state switch](#development-state-switch) (F30) |
| `src/lib/locale/` *(Phase 57)* | Language ids, default and storage key read by the store and the no-flash script; the particle helper; the date and time formatter; the composition guard ([Copy and Localization](#copy-and-localization)) |
| `src/stores/locale-store.ts`, `src/components/layout/language-provider.tsx`, `src/components/layout/redrawn-screen.tsx` *(Phase 57)* | The device language (`useLanguage`, Korean in the server render), `<html lang>` kept in step, and the screen-language boundary (`RedrawnScreen`, `useScreenLanguage`, `useScreenCopy`) ([Copy and Localization](#copy-and-localization)) |
| `src/app/dev/parts/` *(Phase 57, development only)* | The parts catalog ([Routes](#routes)): `/dev/parts` (tokens, copy), `/dev/parts/actions` and `/dev/parts/overlays` (Task 281), `/dev/parts/menus` and `/dev/parts/status` (Task 282); each page is `page.dev.tsx`, an extension only `next dev` reads (`next.config.ts` `pageExtensions`), so a production build has no such route; the group links are a component, not a `layout.tsx` |
| `src/app/parts.css` *(Phase 57)* | The shared parts' look, keyed by their fixed `data-*` slots and reading only role tokens, in `@layer components` (DESIGN_TOKENS [Visual Stage Contract](DESIGN_TOKENS.md#visual-stage-contract-from-phase-57)) |
| `src/app/fonts/pretendard-96.css`, `scripts/fonts/pretendard-96.mjs` *(Phase 57)* | The default theme's Korean face (Pretendard at 96 %), generated from the `pretendard` package (DESIGN_TOKENS [Font Loading](DESIGN_TOKENS.md#font-loading-1)) |
| `public/licenses/` *(Phase 57)* | SIL OFL texts of the shipped fonts (Pretendard, Hanken Grotesk) |
| `scripts/visual-compare/`, `scripts/dev-fixtures/board-data.js` *(Phase 57, development only)* | The board comparison tool and the board-data fixture (PLANNING_STANDARD §5.4); never part of the app bundle |
| `src/components/layout/home-button.tsx`, `src/hooks/use-breadcrumb-reveal.ts` *(Phase 50)* | Sidebar Home button and the breadcrumb reveal state: triggers, hiding, `Esc`, drag (F21–F25) |
| `src/components/layout/sidebar.tsx`, `sidebar-rail.tsx`, `sidebar-entry.tsx`, `sidebar-page-entry.tsx`; `src/lib/rail-edge.ts`, `src/components/icons/kind-icons.ts` *(Phase 70)* | The rail: its data and the way out that the Ideas page may ask about; its three zones as drawn; its one entry with the balloon; a built-in entry with its menu; where a menu that hangs from it starts; the one set of icons for an idea, a project and a task |
| `src/hooks/use-document-title.ts` *(Phase 50)* | Sets each page's tab title ([Feedback copy](#feedback-copy)) |
| `src/components/grid/newly-undo-slot.tsx` *(Phase 50)* | The Newly Undo button as the status slot, for Node and Bit cards and the replacement-search results (F07, F09) |
| `src/components/layout/screen-block.tsx` *(Phase 51)* | The app frame's title, reason and actions block (`data-app-role` `app-frame-title`, `app-frame-reason`, `app-frame-action`), shared by `app-frame.tsx` and `grid-unavailable.tsx`; no focus rule (ST18) |
| `src/components/layout/grid-unavailable.tsx` *(Phase 51)* | The unavailable screen of [`/grid/[nodeId]`](#route-gridnodeid-level-1-3-grid) and its focus rule: `Go to Home` once no dialog layer is open (ST13–ST19, ST36) |
| `src/hooks/use-escape-layers.ts` *(Phase 51)* | Registry of the Inbox layers that handle `Esc` themselves, the Triage drag apart; read by `useEscapeOrder` (ST20, ST35) |
| `src/lib/copy/feedback.ts` *(Phase 49)* | Toast, app-state and blocking copy (F14); Task 244 creates it with the create-dialog sentence |
| `supabase/config.toml`, `supabase/migrations/`, `supabase/tests/` *(Phase 42)* | Local Supabase configuration, migrations in Git, `pnpm test:db` suites |
| `supabase/seed.sql`, `scripts/dev-fixtures/` *(Phase 45, local only)* | `dev.seed_fixture()`, from Phase 72 `dev.seed_board_items()` (the board's covers and Trash rows for `board-data.js`), and the browser-check fixture that signs in as a local `@griddo.test` user and seeds through it; usage in each script header |
| `scripts/local-db/` *(2027-01-01, local only)* | The two local databases of one machine: `pnpm db:screen` points a worktree at the second and starts it, `pnpm db:reset` names the database before it deletes it (CLAUDE.md, Local Supabase) |
| `vitest.db.config.ts` *(Phase 42)* | Vitest configuration for `pnpm test:db` (local Supabase), kept apart from `pnpm test` |
| `scripts/verify/` *(Phase 42)* | Hosted Supabase checks run locally with `--local` and then on production: the write-role proof, `pg_cron`, the API surface and the D8 measurement; production values live outside Git (README) |
| `.env.local.example` *(Phase 42)* | Names of the public env vars; values live in git-ignored `.env.local` |
| `src/lib/db/schema.ts` | Zod validation schemas and TypeScript types (from SCHEMA.md) |
| `src/lib/copy/resource.ts`, `common.ts`, `date-number.ts` *(Phase 57)* | The resource shape (one interface per module, a Korean and an English value per key, slots filled by name) and the moved 공통 and 날짜 · 숫자 groups of the copy table ([Copy and Localization](#copy-and-localization)) |
| `src/lib/copy/inbox-triage.ts` *(English only until Phase 78, which moves it into `ideas.ts` in both languages)* | `InboxTriageCopy` core-English resource keys/values for visible copy, statuses, reasons, live regions, and accessible names; exact `VQ-*`-reserved wording stays blocked |
| `src/lib/constants.ts` | Grid dimensions (18×9), aging thresholds (6/13 days: 0–6 / 7–13 / 14+), urgency thresholds (two levels, 7 and 3 days), trash retention (30 days); `DISPLAY_DELAY_MS` (300, from Task 243), and from the SaaS phases `REQUEST_TIMEOUT_MS` (15000) and the 30-second connection probe interval; from Phase 52 `EDGE_REQUEST_TIMEOUT_MS` (160000) |
| `src/lib/utils/bfs.ts` | BFS auto-placement algorithm — finds nearest empty cell from a starting position |
| `src/lib/utils/aging.ts` | Aging state computation — Fresh/Stagnant/Neglected from each item's age (a Node's latest `mtime` over every live depth), with the deadline, completion and waiting pauses (SCHEMA Key Queries, Aging state) |
| `src/lib/utils/urgency.ts` | Deadline urgency level computation — near, soon and overdue in local calendar days |
| `src/lib/utils/completion.ts` | Node completion check — every direct live Node and Bit complete (SCHEMA nodes, Completion; Phase 55) |
| `src/lib/utils/color.ts` | Shared `hexToHsl` utility (extracted from shell components) |
| `src/lib/utils/create-target.ts` *(Phase 55)* | Where a dialog create, and from Phase 61 a launcher create, goes per route (L0 and the system Node pages are outside a Grid) and the parent selector's rule (live ordinary Nodes, levels 0–2, never below a left-out one; R23) |
| `src/lib/utils/create-placement.ts` *(Phase 55)* | Where a dialog create in auto placement lands: the first empty cell of the kind's half (Node columns 0–8, Bit columns 9–17) in reading order, then of the other half (P4-5) |
| `src/components/launcher/`, `src/lib/utils/launcher-results.ts`, `src/lib/copy/launcher.ts` *(Phase 61; the parent list from Task 293)* | The launcher window and its parent list; the pure grouping, order and first selection of its rows, the recently edited query and where a new item goes; the 런처 rows of the copy table ([Launcher](#launcher-modal--not-a-route-from-phase-61)) |
| `src/components/grid/quick-add-field.tsx`, `src/stores/quick-add-store.ts`, `src/lib/utils/default-project-look.ts` *(Phase 61)* | The title field in an empty cell, one for the Grid; the cell it is open in; the default icon and the next colour of a new project, pure ([Quick add](#quick-add-on-an-empty-cell-from-phase-61)) |
| `src/lib/quick-add-leave.ts`, `src/lib/press.ts` *(Phase 61)* | Every way out of the quick-add field but `Esc`: makes, closes or holds; a held press that the page does not hear, and the end of a press |
| `src/components/grid/deepest-notice.tsx`, `src/lib/deepest-notice-mark.ts` *(Phase 61)* | The deepest-level notice and the one owner of its device mark ([Deepest-level notice](#deepest-level-notice-from-phase-61)) |
| `src/lib/feedback/create-toast.ts` *(Phase 61)* | The one owner of the create toasts, for quick add, the launcher and the create window, and of the edit window's moved toast ([Toasts](#toasts)) |
| `src/stores/calendar-store.ts` | Calendar drill-down navigation, pool state; from Phase 76 the week or month looked at, where the left list is, and the two device preferences |
| `src/stores/color-theme-store.ts` | Color theme id, validation, and persistence (`griddo-color-theme`) |
| `src/stores/triage-store.ts` | Present: selection/Pool UI plus obsolete UI candidates. Proposed: app-session selection, Pool/query/scroll, and Explorer path/column state only, plus the shared mounted-page state named in the lifetime table; no durable candidates or Newly Placed records |
| `src/stores/triage-preferences-store.ts` *(proposed; absent today)* | Validated device-local persistence for Pool sort and Breakdown sort, and from Phase 50 the last selected Scratch (F27) |
| `src/lib/animations/grid.ts` | Grid animation variants — sinking, creation/deletion, depth transitions |
| `src/lib/animations/calendar.ts` | Calendar animation variants — vignette expand, magnet snap |
| `src/lib/grid-dnd.ts` | Grid DnD utilities — `gridCollisionDetection`: a place among the Favorites, on the rail or in the open drawer (Task 328), nothing on the rest of the rail, a segment of the path that shows or a project under the pointer, else the cell under the card's first cell |
| `src/lib/utils/drop-answer.ts`, `src/hooks/use-drop-answer.tsx`, `src/lib/drag-announcements.ts`, `src/components/grid/drag-signals.tsx`, `src/components/grid/move-question.tsx` *(Phase 67)* | What a drop does with a card, pure; its one answer for the Grid, the path and the drop; what a screen reader hears; the places, words and keys drawn during a drag; the questions about a move ([Grid cards](#grid-cards-from-phase-67), Moving a card) |
| `src/lib/utils/grid-explorer-search.ts` *(proposed; absent today)* | Pure Inbox Grid Explorer hierarchy traversal, exclusions, AND-token matching, relevance, duplicate disambiguation inputs, and stable result ordering; never global `searchAll()` |
| `src/lib/constants/color-palette.ts` | The project colours: ten until Phase 64, then the eight of the board's create window, in its order |
| `src/hooks/use-grid-data.ts` | Reactive hook — subscribes to Nodes + Bits for a given parentId (reads the account snapshot) |
| `src/hooks/use-bit-detail.ts` | Bit detail popup state — reads `?bit` param, fetches Bit + Chunks |
| `src/hooks/use-search.ts` | The launcher's reads, live: what the titles of the account hold for a text (`searchAll()`), and the recently edited items |
| `src/hooks/use-launcher-page.ts` *(Phase 61)* | The page under the launcher: where its new items go, whether that Grid is full, Home included, and whether the routed Node can be opened |
| `src/lib/launcher-open.ts` *(Phase 61)* | The one way into the launcher, for `Cmd+K` and the sidebar: nothing during a drag or over a blocking layer (`src/lib/dialog-layer.ts`), small layers closed first, and what had the focus remembered; the `+` menu, and from Phase 70 the drawer and the chooser of the Favorites and the theme window, closed before a toast opens something; an editor that saves late leaves the focus to them |
| `src/lib/open-window.ts` *(Phase 64)* | How a toast's 열기 or 보기 asks the open window that can hold text before it leads away: the idea window, and from Phase 65 the create and edit window |
| `src/hooks/use-calendar-data.ts` | Calendar data — all items with deadlines, the left list, drill-down state (SCHEMA Key Queries) |
| `src/hooks/use-dnd.ts` | Current shared DnD plus combined triage placement/sequential writes. Proposed triage role: Mouse/Touch sensors, drag snapshot, release-time drop intent, and feedback coordination only; the general Grid drag (`useDnd()`) stays separate, and the Calendar's is `use-calendar-drop.ts` from Phase 75 |
| `src/hooks/use-card-sensors.ts` *(Phase 75)* | How a card of a Grid and an item of the Calendar is lifted: the sensors of both drags |
| `src/hooks/use-staged-candidates.ts` | Reactive `StagedCandidate` query and authoritative Breakdown-source join plus Stage and Unstage command dispatch/reconciliation (the confirmed-orphan dispatch was removed in Phase 46); pending UI is a projection, and unresolved source miss is never a card/orphan proof |
| `src/hooks/use-grid-explorer-search.ts` *(proposed; absent today)* | Inbox-only full-hierarchy search subscription/request identity, cancellation, loading/error/stale result lifecycle |
| `src/components/triage/grid-explorer-search-results.tsx` *(proposed; absent today)* | Dedicated Explorer search-mode result body; presentation only, with no reuse of the global search |
| `src/hooks/use-triage-placement.ts` *(proposed; absent today)* | `Q-NAME-03` placement state machine: direct type, staged Result Title, target confirmation, pending/reconcile/failure, navigation locks, and atomic command dispatch |
| `src/hooks/use-triage-newly-placed.ts` *(proposed; absent today)* | Mounted-page actual-card marker/pinning, operation provenance, dependency-aware Undo availability, and deterministic restoration projection |
| `src/hooks/use-archive-scratch.ts` | Until Phase 73. Present: direct `archiveBit` call. Proposed: Archive operation coordinator for page-local blocker recheck, fail-closed `PendingOperationRecovery` descriptor storage, atomic command dispatch, reload reconciliation, and terminal focus/selection handoff |
| `src/components/triage/triage-workspace.tsx` | Current four-area/DnD composition. Proposed coordinator for owners and interruption locks only; never candidate or repository persistence |
| `src/components/triage/hierarchy-explorer.tsx` | Current component-local path/active-column search. Proposed coordinator for shared path/columns, dedicated search mode, reveal, scroll anchoring, target columns, and actual-card projection |
| `components.json` | shadcn/ui configuration — component output path, Tailwind CSS variables, icon library |
| `tsconfig.json` | TypeScript config — `@` path alias mapping to `src/` |

---

## Phase 9 PRD Departures

Intentional departures from the PRD introduced in Phase 9. Each is a deliberate design decision, not an omission.

| # | PRD Rule | Phase 9 Change | Reason |
|---|----------|----------------|--------|
| 1 | Sidebar is foldable; when folded, no icon strip (Section 16) | Permanent narrow icon rail (`w-12`; from Phase 70 by the window's width), always visible, no fold/unfold | Reduces cognitive overhead; all functions always one click away |
| 2 | Drag-to-reposition and drag-onto-Node are edit-mode-only (Sections 17, 20) | Grid DnD, breadcrumb ancestor drops included, enabled outside edit mode (corrected 2026-10-22: the Phase 9 code, `16ee48f`, removed the breadcrumb gate on purpose; the earlier "edit-mode-only" wording was never implemented) | Repositioning is a frequent action; gating behind edit mode adds friction |
| 3 | Deeper levels apply vignette effect (Section 5) | Vignette removed; background color changes per level instead (`--grid-bg-l0` through `--grid-bg-l3`) | Background color is a stronger, more immediate depth signal |
| 4 | Trash icon available on Level 0 only (Section 19) | Trash icon visible on all levels | Sidebar is identical across all levels for consistency |
