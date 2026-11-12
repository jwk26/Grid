# Default Theme Concept and FE/Visual Mockup

## Metadata

- Created: 2026-11-12
- Readiness: draft (mockup in progress)
- Source: `/Users/jwk/Documents/docs/plans/2026-11-12-fe-visual-mockup-handoff.md`
- Board: `/Users/jwk/Documents/grid-theme-board` (outside the repo), card sheet `#/cards/<theme>/v<n>`
- Depends on: `2026-11-10-real-use-feedback`, `2026-10-31-grid-bit-card-footprint`

## Card information (user, 2026-11-12)

- Node deadline signal: the Node's own deadline and its direct children's
  (SCHEMA "Badge computation" as written), not every depth.
- Node progress replaces the item count: of the items directly in the Node's
  Grid (Nodes and Bits), how many are complete / how many there are.
  The completion rule must match it (see Open questions).
- Bit cards: Default and Ink v2 as drawn are accepted.
- Bit span: one span for all themes, set by the widest theme
  (as `2026-10-31-grid-bit-card-footprint` records).

## Theme notes (user, 2026-11-12)

- Default Node: no date by default; overdue shows "Late" and a red-tinted
  cell. Date display candidates A/B are on the board (v2).
- Ink Node: no deadline dot; the date always shows; three backgrounds
  (level 1 / level 2 / level 3 and overdue), and the urgency dot color elsewhere
  uses the same three colors; the bottom line reads "2/9 ITEMS" above a rule.
  Top-left slot candidates (order / cell coordinate / days since edit) are on the board.
- Default Node deadline: candidate A — a dot only; pointing at or focusing the
  dot shows the date.
- Ink: urgency backgrounds are pink tints (level 1 light, level 2 medium,
  level 3 and overdue full pink); the top-left slot shows the cell coordinate
  (e.g. B2).
- Ink Bit: content height, centered in its cells, lower than a Node; title on
  one line (board v4).

## Motion (user, 2026-11-12)

| | Default | Ink |
|---|---|---|
| Opening a Grid | cards already there do not move; only new cards animate | same |
| Pointer over a card | lifts 2px with a shadow; no scaling | border only; no scaling |
| Urgent cards | blink twice when the Grid opens, then twice every 30 s | same |
| Create / Move to Trash | grow in / shrink and sink | fade in / fade out |

- With "reduce motion" on in the OS, all of the above are off.
- retro-mac, neumorphism and claymorphism are decided after their card redesign.

## Frame (user, 2026-11-12)

- Each theme keeps its own frame (option 3 of 3 on the board's `#/frame`):
  Default a 68px icon rail with Grid padding 14/16/16/14; Ink its 212px named
  sidebar with padding 24/14/14/28 (column letters and row numbers); the
  retro-mac, neumorphism and claymorphism frames are drawn with their redesign
  (`main` today: 48px rail, padding 0).
- Not chosen: one 64px rail for all themes; one 212px named sidebar for all.
- Consequence: cell size differs by theme (Default about 101×104px, Ink about
  93×103px at 1920×968), so the shared Bit span must be set from the theme whose
  card is widest relative to its cell (today Ink).

## Grid screens and Bit detail (user, 2026-11-12)

- A card just created or placed on the Grid keeps the NEW mark; it has no Undo
  of its own. Undo is in the toast ("Created 'Send the NDA' · Undo").
  A Node with nothing inside shows no progress number.
- The Bit detail `…` menu is the same Bit menu as everywhere (P2).
- Bit detail holds the title and the Chunks only:
  - no description section; no icon;
  - the deadline sits right under the title, in one row: priority badge, the
    parent Node's deadline as a read-only pill shaped like the priority pill,
    date only, coloured by its urgency (calm when not urgent; when it has one), a divider,
    then the deadline controls (Today, Week, date, time); the parent's deadline
    is not marked in the date picker; the conflict dialog still names it;
  - a step is added from an input that is always the last row of the step list;
    after Enter the input keeps focus for the next step (no "+ New" at the top).
- Move to Trash is red, like Delete permanently: people send items to Trash
  meaning to delete them.
- Dragging a Bit over a breadcrumb item shows a drop signal as strong as the
  Grid's drop target.
- Keyboard focus is an ink double ring; Default's lime stays for done and
  selected only.

## Inbox/Triage status display (user, 2026-11-12)

- Candidate B of three on the board (`#/inbox-states`): a row shows only
  "sending" (after 300 ms without an answer). Without an answer the client
  re-reads the account data, so what is shown is what happened (applied: the row
  is there; not applied: it is not). When it still cannot confirm, one toast
  ("Couldn't confirm · Retry"). The text being typed stays in its input.
- Not chosen: A, today's per-row states (unknown, checking, not applied,
  conflict, Check again, Retry); C, show first and roll back.
- The version checks and idempotent commands in the database stay as they are.
- Toasts: could not confirm "Couldn't confirm · Retry"; not applied "Not added —
  try again · Retry" (verb per action); changed in another tab "Changed in
  another tab · Show" (Show goes to the item). Retry sends the same action again
  (safe: commands are idempotent). A failed Placement closes its dialog and the
  item stays in Staging. Toast colours come from each theme's palette; the
  failure colour is for real failures only ("Changed in another tab" is calm).

## Open questions

- Completion rule: today a Node is complete when all its direct Bits are complete
  (sub-Nodes ignored). With the new progress count, propose: complete when every
  direct Node and Bit is complete and there is at least one. SCHEMA change → control tower.
- Suggest archiving a Node when it becomes complete (no such feature today): with R18.
- Bit description and Bit icon leave the UI (above). The stored `description`
  and `icon` values of existing Bits need an answer: keep them hidden, move a
  description into a first Chunk, or drop them in a later DB-lane phase.
  The P4 Add/Edit dialog's Bit fields lose description and icon too.

- Node icon list (waiting for the user, board `#/icons`): proposal of 24
  (work 6, life 9, learning and hobbies 8, default Folder instead of Box);
  existing Nodes keep a dropped icon, which only leaves the picker.
- Theme approach (proposal, not decided): essential information (deadline,
  completion, progress, priority) shows in every theme in the theme's own form;
  optional information (Node icon, Node colour, item count) is the theme's choice.

## For the control tower

- No Ink theme phase in the 57–68 list; five themes now.
- Main does not render Node completion (`isNodeComplete` unused) nor the SCHEMA
  Node urgency badge; the Bit overdue "Done?" buttons do nothing (`bit-card.tsx`).
- Completion rule change above.
- Found by the board-to-main survey (`grid-theme-board/orders/01-main-gap.md`):
  the Grid Bit's Chunk progress bar never shows (`grid-view.tsx:157` passes 0/0);
  a completed Bit also gets the "Done?" overlay (`bit-card.tsx:230`).
- The 3rd handoff lists R17 restore confirmation and the R21 `+` header as open;
  both are closed in `2026-11-10-real-use-feedback/DECISION.md` (T-1, P4).
- Changes to earlier decisions made today: the Bit fields of P4 (no description,
  no icon); Move to Trash in danger red (the 2nd handoff §4.9 proposal of red for
  Delete permanently only is not taken; P2-5, no confirmation, is unchanged); creating on the
  current Grid now also shows a toast with Undo (P4 had the NEW mark only).
- Inbox/Triage status display B (above) changes `CLAUDE.md` Architecture Rule 6
  ("expose pending/reconciling UI") and SPEC F08 (no toast for Inbox states).
  Separately (B does not depend on it), the deep-verification report §4.4 (b)
  shows the 11 `reconcile_*` SQL functions can be replaced by snapshot reads
  under the current rules, removed in a later DB-lane phase (expand rule).
