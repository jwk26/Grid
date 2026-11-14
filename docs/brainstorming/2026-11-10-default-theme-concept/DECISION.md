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

## Node icons (user, 2026-11-12)

- The Node icon picker offers 37 icons (Lucide names; board `#/icons` v1),
  down from 63 in `main`:
  - work and making: Briefcase, Users, Code, PenTool, Rocket, Target;
  - life: Home, Heart, Dumbbell, Wallet, ShoppingCart, Coffee, Car, Plane, Gift;
  - learning and hobbies: BookOpen, Lightbulb, Music, Headphones, Camera, Video,
    Clapperboard, Image, Gamepad2, Globe;
  - symbols: Folder, Star, Key;
  - new (not in `main`): Sprout, PenLine, PawPrint, Utensils, Languages, Bike,
    Baby, Shirt, Trees.
- Folder stays the default for a new Node (`main` `DEFAULT_ICON` is already
  "Folder"; Box is only the fallback for an unknown name).
- Default draws its own version of each of the 37 (14 drawn on the board today,
  `src/icons/custom.tsx`). Similar pairs (Camera / Image / Video / Clapperboard,
  Music / Headphones, Sprout / Trees) must stay distinct at card size.
- A Node whose stored icon is not among the 37 shows the theme's Folder
  drawing in every theme (replacing `main`'s Box fallback). The stored value is
  not changed (no DB work); picking an icon again replaces it. Keeping old
  choices is not a goal: the only real account is the user's.

- Default's 37 drawings (user, 2026-11-14; board `#/default-icons/v1`, Fable):
  accepted, including the five redrawn to match their names (Code, Wallet,
  Plane, BookOpen, Music) and Baby as a face. Heart loses its heartbeat line.
  At 24px and 20px the drawings are scaled down as they are (the simplified
  small versions are not used). The icon's face takes the Node's colour.

- Icons in the other themes (user, 2026-11-14): only Default draws its own set.
  Ink, retro-mac, neumorphism and claymorphism use the same 37 Lucide icons,
  styled per theme (stroke weight, fill). Ink still hides the icon on its cards.

## Card menu entry, R9 (user, 2026-11-12)

- Candidate ⓑ2 of the board's `#/r9` v1: a `…` at the card's top-right, 24×24px
  hit area, hidden at rest, shown while the pointer is over the card or the card
  has keyboard focus. It sits on a layer that does not move with the card
  (Default's 2px lift). Moving the pointer from the card to the `…` keeps the
  card in its pointer state, so the entry does not flicker.
- Plus ⓒ, a one-time hint, as one step of the planned first-run guide
  (`2026-10-31-first-run-grid-tour`): "card menu: the `…` that appears when
  pointing at a card, or right-click". No separate hint on the Grid, so one
  "seen" store serves both. Someone who skips the guide still finds the `…` by
  pointing at a card. The guide reopens from "Show welcome guide" in the
  Account menu and in Cmd+K (recorded in the first-run topic).
- Not chosen: ⓐ an action row inside the card (covers most of a one-cell Ink
  Bit); ⓑ1 an always-visible faint `…` (clutters every card, a one-cell Bit
  title shrinks to one letter).

- Ink Node top row (user, 2026-11-13; board `#/r9` v2): the cell coordinate is
  removed; the deadline date takes its place at the top-left; the `…` sits at
  the top-right. This replaces "top-left slot shows the cell coordinate" in
  Theme notes.
- Ink deadline text (user, 2026-11-13): within 7 days a countdown, D-7 … D-1,
  then D-DAY on the day; further away the date ("NOV 20"); past the deadline
  "LATE". The pink urgency levels are unchanged (from 3 days: level 1 at 3,
  level 2 at 2, level 3 at 1 day and today). Replaces relative words such as
  "TOMORROW".
- Bit cards use the same deadline text in Default and Ink (user, 2026-11-13):
  D-7 … D-1, D-DAY, a date further away, LATE. Bit detail's deadline controls and
  the Calendar keep real dates.
- No deadline time on a Bit card, on its day either ("D-DAY" only); the time
  shows in Bit detail (user, 2026-11-13). The proposal "D-DAY · 3 PM" is not taken.
- Urgency levels, Node and Bit (user, 2026-11-13), counted in local calendar
  days like the text:
  - 8 days or more: no urgency, plain date text ("NOV 20"), no colour or pill;
  - D-7 to D-4: the lower level — Default the yellow-orange pill (former
    level 1), Ink the medium pink background (former level 2);
  - D-3 to D-DAY: the upper level — the former level-3 colours in both themes;
  - past the deadline: LATE, as before.
  This is a two-level scheme; it replaces "level 1 at 3 days, level 2 at 2,
  level 3 at 1 day" above and Ink's light pink level.
- Node deadline pill (user, 2026-11-13): it shows the Node's own deadline only
  (text and colour). People read a date on a Node as that Node's due date, not as
  "the most urgent item inside". Aging, by contrast, describes the Node as a
  whole. The direct children's urgency does not show on the Node card in any
  form (user, 2026-11-13); the Calendar dot still reports the most urgent item of
  the account. This replaces "Node deadline signal: own + direct children" in
  Card information.
- Ink deadline text aligns its left edge with the title's first letter (board
  `#/r9` v4).
- Default Node deadline (user, 2026-11-13; board `#/r9` v4, candidate 2): the
  dot is replaced by deadline text, always shown at the top-left, same wording
  as Ink (D-7 … D-1, D-DAY, a date further away, LATE); urgency levels keep
  Default's dot colours as a pill, LATE its red-tinted cell, a non-urgent date is
  plain grey text. The `…` is at the top-right. To make room the icon is 50px
  (was 54) and the gap between icon, title and progress is 1px (was 5).
  Replaces candidate A (a dot; pointing at it shows the date) in Theme notes.

## Grid screens and Bit detail, Ink (user, 2026-11-12)

- The Ink version of the Node Grid, Home Grid and Bit detail (board
  `#/screens/ink/<screen>/<state>/v1`) is accepted as drawn, with the choices the
  worker listed in `grid-theme-board/ORDERS.md` §4 (danger colour `#c2347a`,
  dialog paper `#fbfaf5`, secondary text `#3d7766`, chosen pills inverted to ink,
  square step dots).

## Aging and urgency channels (user, 2026-11-13)

- Ink shows urgency with the card background (pink), and aging fades the
  background: a faded card and an urgent card would look alike. Ink's aging uses
  another channel (border, text weight or similar), drawn with bundle 2.
- Default aging (user, 2026-11-14; board `#/aging` v1, Fable, candidate 1): the
  drawing loses its colour — Stagnant a grey drawing, Neglected a dotted outline
  drawing.
- Ink aging: none of v1's three is taken. 1 (solid → dashed → dotted border)
  loses legibility where Ink Nodes touch and borders merge; 2 (folded corner)
  reads as a bookmark, not as neglect; 3 (days count) is confused with the date
  at the top. New candidates follow.
- Aging principle (user, 2026-11-14): the longer a card is neglected, the less it
  draws the eye (it fades or loses colour). A sign that gets stronger with age
  reads as an alert ("an important reminder? a deadline?") and is wrong.
- Ink aging, the mockup session's ideas (board `#/aging-ideas/ink`, order 14):
  2 (faded ink) and 3 (double print) are too weak to see; 1 (halftone and
  hatching) is a good idea but grows louder with age, against the principle
  above.
- Ink aging, Fable's v2 (user, 2026-11-14): its three candidates made the same
  mistake (louder and more decorative with age). Of them the user likes 1 "grass
  grows" best; 2 and 3 are dropped (too faint). Fable takes the next step from
  the problem.
- A completed card shows no aging: finished work is not neglected (user,
  2026-11-14). SCHEMA "Aging state" computes aging for every grid-visible item;
  this excludes completed ones.

## Theme approach (user, 2026-11-12)

Card shape may differ freely between themes (square, folder tab, round plate,
any layout inside the card), within three layers:

| Layer | What | A theme may |
|---|---|---|
| Fixed | the cells a card takes (Node one cell, the shared Bit span); one component tree; what a press does (card opens, check completes, the menu entry's place and behaviour) | not change it |
| Always shown, free form | deadline signal, completion, Node progress, Bit priority, states (selected, keyboard focus, dragging, NEW, aging) | choose the form, never drop it |
| Theme's choice | Node icon, Node colour | hide it on the card (as Ink hides the icon) |

- A theme that hides the Node icon or colour keeps their fields in the
  create/edit dialog: the data is shared, and another theme shows it.
- The item count is no longer optional information; the progress number
  replaced it.

## Rebuilding retro-mac, neumorphism and claymorphism (user, 2026-11-12)

- Fable rebuilds the three themes; changes to the existing UI (R9 and the
  Default and Ink screens) stay with Opus.
- Stage 1, now, in parallel with Default and Ink: each theme's cards (every
  Node and Bit state, aging included), its frame and sidebar, and one Grid
  screen. One theme at a time, neumorphism first, built on `main`'s
  neumorphism Inbox; the user reviews each theme once.
- Stage 2, after the Default and Ink decisions are complete: the other screens,
  filled by Opus from the stage 1 look.
- Limits given to Fable: one component tree for every theme (Architecture
  Rule 8; themes differ through CSS and optional parts only); a Bit card must fit
  the shared span set by Ink, and a theme that needs more stops and reports it.
- The Fable work order follows the theme approach decision.

## Menus and toasts, bundle 4 (user, 2026-11-13)

- The board's `#/menus` v1 (Default and Ink) is accepted as drawn: menus by item
  kind and state (Node, Bit, completed Bit, Promote dimmed with its reason,
  system Node in the Grid and in the sidebar, empty cells at L0, level 1 and
  level 2, the `+` menu on a full Grid, a Trash item), the three ways to open
  (right-click at the pointer, the `…` entry, the keyboard), toasts and the two
  confirmation dialogs (focus on Cancel).
- Toast wording: a single item sent to Trash names it ("Moved 'Send the NDA' to
  Trash · Undo"), like the many-item toast; "Restored '<title>'" has no full
  stop, like the other toasts.

- A menu keeps one width whatever the Bit's span (Default 260px, Ink 292px), set
  by its content; from the `…` it hangs right-aligned under the entry, from the
  keyboard left-aligned under the card (user, 2026-11-13; board
  `#/menus/<theme>/span/v1`).

## Create and edit dialog layout (user, 2026-11-14)

- Candidate A of the board's `#/create` v1: one column (a familiar layout), in
  Default and Ink, with the worker's choices accepted: the dialog pinned near the
  top so the header and title do not move when Node/Bit switches; title and
  deadline keep their place across the switch, the parent line under the title;
  the deadline row in Bit detail's wording (Today · Week · date · time) plus All
  day, which removes the time pill; priority High · Mid · Low · None all shown;
  the character count from 80% of the limit; Create dimmed while the title is
  empty.
- Not chosen: B two columns, C title full width over three columns.
- Known issue to fix when bundle 5 is drawn: in A the date picker opens upward at
  1280×720 and 1024×640 and covers the title and parent fields.
- Ink keeps the Node colour field although Ink cards do not show colour (Theme
  approach).

## Dragging back to the origin cell (user, 2026-11-13)

- `main` shows no or a very weak signal when a dragged card comes back over its
  own cell. While the card is over its origin: the origin cell takes the drop
  target's signal (Default lime 45% with a dashed ink line, Ink a pink dashed
  line with 12% pink), and the dragged card itself drops its tilt and drag
  shadow and looks set in place, because the card covers most of the cell. Over
  any other cell the origin stays faint. No text. Board `#/screens` Default v6,
  Ink v2 (the card change follows in the next version).

## Neumorphism (user, 2026-11-13; Fable, board `#/rebuild/neumorphism`)

- Neumorphism keeps the Node card sparse: no urgency lights; the deadline signal
  is the date text or pill alone (the Node's own deadline, D-text, two levels,
  LATE); progress is the ring only, without the number.
- Stagnant must differ clearly from a fresh card (v1 is too close), and from
  Neglected.

## Archive, R18 (user, 2026-11-14)

- **Purpose:** Archive keeps finished topics that are worth keeping as a record,
  instead of deleting them. Example: "Jobs > Hynix / Samsung / Micron" — one
  offer accepted, but the work on all three may help someone later. People who
  run their work in Grid will often archive a closed topic rather than trash it,
  so Archive gets real use; its UI deserves as much care as the work screens.
- **Nodes only:** archiving a Bit on its own is removed; a Node (any level, with
  everything inside it) can be archived. A Bit worth keeping with many Chunks has
  usually been promoted to a Node already. The Bit menu loses "Archive".
- **Any Node, completed or not:** no completion requirement.
- **Inbox:** a Scratch is no longer archived when its breakdown is complete. The
  completion choice keeps "Delete" and a way to leave the Scratch in Inbox (see
  Open questions for the form); nothing from Inbox goes into Archive.
- **No auto-cleanup:** archived items stay until the user removes them
  (`2026-05-26-archive-auto-cleanup` is settled: never).
- **View options:** sort by newest, oldest, and name (Korean and English);
  search; layout as a grid or a list, with several grid arrangements
  (horizontal / vertical).
- **Exploring inside Archive:** opening an archived Node shows everything under it
  at once in a new view made for reading, not the Grid again.
- **UI by Fable,** from the user's references (`/Users/jwk/Documents/archive copy`).
- **Read-only inside:** an archived Node and everything under it can be read in
  Archive, not edited; to work on it again, restore it.
- **Restore:** only the archived Node as a whole, to its original parent and
  cell; if the cell is taken, the first free cell of the Grid's left half (the
  Node half); if the parent is in Trash, Home. To keep only part of it, restore
  the whole and archive or trash the rest.
- **Menus:** an archived Node in the Archive list: Open (the reading view) ·
  Restore ─ Move to Trash. Nothing inside the reading view has a menu. A Node
  sent to Trash from Archive goes back to Archive when restored from Trash.
- **Suggesting Archive:** at the moment a Node becomes complete, one toast
  "'Samsung' is all done · Archive"; dismissed, it does not come back. No mark on
  the card. "Complete" follows the Node completion rule sent to the control
  tower.
- **Restore toast** (user, 2026-11-14): the destination path stands out in the
  toast. When the parent is in Trash and the Node goes to Home, the toast says so
  with the words "Parent Node" (not the parent's name), e.g. "Restored 'Samsung'
  to Home — its Parent Node is in Trash". Restore follows the parent's id, so a
  parent renamed or moved since archiving is simply where it is now; the toast
  shows its current name and path.
- **Reading view:** keeps one Restore button; completed Nodes keep their colour
  with a small lime check (not all lime); completed Bits have no strike-through;
  a toast may cover the Archive title while it shows (Fable's questions,
  user, 2026-11-14).
- **Search** (user, 2026-11-14): titles of every Node and Bit inside the archived
  Nodes, and Chunks too (the data is already in memory; no server request). A
  Chunk match shows its Bit with the matching step line.
- **Five concepts:** Fable draws four more Archive concepts with different
  structures from the references, keeping the first.
- **Inbox Scratch completion (user, 2026-11-14):** when a Scratch's breakdown is
  all placed, the choice is "Move to Trash" or "Keep as done". Keep as done marks
  the Scratch complete (its Bit status, no new data) and moves it to a collapsed
  "Done" group at the end of the Scratch list. A done Scratch can be reopened
  (marked active again), and a trashed Scratch can be restored from Trash.
- **Restoring a Scratch from Trash follows SPEC as written** (user, 2026-11-14):
  its Breakdown rows come back active and no staged candidates come back. A
  staged candidate is only a mark on its source row, so the rows of former
  staged items return as ordinary, unstaged Breakdown rows.
- **Inbox no longer connects to Archive:** every Archive element of the Inbox
  flow goes (see For the control tower).

## Calendar Pool (user, 2026-11-14)

- A Chunk in the Pool uses the same card as a Bit (no card of its own); the Bit
  side's search also finds Chunks (the Bit card shows the matching step line).
- The two Pool sides are named "Node" and "Bit" (were "Node pool" and "Items pool").
- The Pool is redesigned, not restyled: three structurally different concepts on
  the board (`#/calendar-pool`, order 16), search included.
- Direction from the three concepts (user, 2026-11-15): concept 1's place (a left
  panel) with concept 3's content — the tree of Nodes above the Bit list, both
  collapsible; **one search field that finds Nodes and Bits together** (concept
  1's separate search per side is rejected); results grouped by place; a Chunk
  match shown as a line under its Bit (concept 3). Going deeper into Nodes needs
  a better UI than concept 3's indent, which narrows the cards over four
  levels: use pills under the search field for the selected Node's ancestors,
  and make the step from level to level the focus of the panel's width.
- Depth in the Pool (user, 2026-11-15; board `#/calendar-pool` v2, candidate 3
  "open in place"): the opened Node's contents open right under it; the levels
  above fold into the pills under the search field (the last pill, the current
  place, highlighted). Neighbouring Nodes stay visible by name; cards narrow a
  little (277px of 291px). Not chosen: 1 replacing the list per level, 2 the
  parent strip.

## Calendar card menu and creating from Calendar (user, 2026-11-15)

- Calendar cards open the same menu entry (ⓑ2 `…`), with a shorter menu: the
  Calendar is about when, so structural and sidebar actions stay in the Grid.
  - Bit: Open · Edit · Mark as complete · Remove from Calendar ─ Move to Trash
  - Node: Open · Edit · Remove from Calendar ─ Move to Trash
  - Chunk with a time: Open (its Bit's detail at that step) · Mark as complete ·
    Remove from Calendar (clears the step's time)
  - Not on Calendar: Promote to Node, Add to Favorites, Archive. Remaining items
    keep the Grid menu's names and order. This amends P2-2 ("the same menu
    everywhere") with one exception, the Calendar.
- Open: a Bit's detail opens over the Calendar. **A Node opens in the Pool** (the
  Pool goes into that Node and shows what is inside), not the Node's Grid: opening
  a Node from the Calendar means wanting to see inside it.
- Remove from Calendar clears the deadline (the same thing in Grid: only items
  with a deadline are on the Calendar). Toast: "Removed 'Send the NDA' from
  Calendar — deadline cleared · Undo"; no confirmation.
- **Creating is separate from the Pool:** the Pool only finds and drags. On the
  Calendar the create dialog (sidebar `+`, a day cell, Cmd+K) opens with an empty
  parent field, focused, showing the recent Nodes and search; a day cell fills
  the deadline. On a Grid the current Grid stays the default parent. The
  "Creating in … ×" pill goes.

## Copy (user, 2026-11-14)

- Sidebar `+` menu group lines: Scratch "Jot down, place it later"; Node · Bit
  "Place it now" (the user's wording; sentence case as in the rule below).
- Reasons under dimmed items: short, sentence case, no full stop, saying what
  blocks it or how to fix it; the same sentence everywhere for the same case.
  "Shorten the title to 100 characters"; "Already at the deepest level" (Promote
  and the create dialog's Node toggle); "This Grid is full" (also the parent
  picker, replacing "Grid is full"); "Already open".
- Mobile (user, 2026-11-14): no mobile version before the portfolio link. After
  it, a mobile companion with a different role (capture and today's check), in
  `2026-11-14-mobile-companion`.
- Narrow-window notice (user, 2026-11-14): title "Grid works best on a bigger
  screen"; text "Grid is a task board you arrange on a grid of cells. Open it on a
  computer, or widen this window."; a "Copy link" button so a phone visitor can
  open it later on a computer. A small preview picture of Grid is weighed on the
  board with bundle 10 (first visit, state screens). When the mobile companion
  exists, the notice points to it.

## Calendar weekly view (user, 2026-11-14; to be confirmed on the board)

- The weekly view keeps its seven day columns; no hour rows. A Bit with a
  deadline time sits at the top of its day, in time order, with the time shown
  small ("3 PM"); all-day items follow. Creating from a day cell sets that day,
  all day; the time is set in the create dialog. Grid places tasks; it is not a
  schedule.

## Open questions

- Completion rule: today a Node is complete when all its direct Bits are complete
  (sub-Nodes ignored). With the new progress count, propose: complete when every
  direct Node and Bit is complete and there is at least one. SCHEMA change → control tower.
- Suggest archiving a Node when it becomes complete (no such feature today): with R18.
- Idea (user, 2026-11-13): a view option that shows only Stagnant and Neglected
  items. Open: a filter on one Grid (others dimmed, places kept) or a list across
  the account; aging is computed at render time, so either is client-only.

- Ink card contrast (board cards v6): ink text on the light ink tint 3.86:1,
  paper text on pink 2.96:1, NEW white on pink 3.4:1, below 4.5:1 — whether to
  darken Ink's ink (e.g. `#0a6b4c`).
- Bit description and Bit icon leave the UI (above). The stored `description`
  and `icon` values of existing Bits need an answer: keep them hidden, move a
  description into a first Chunk, or drop them in a later DB-lane phase.
  The P4 Add/Edit dialog's Bit fields lose description and icon too.





## For the control tower

- Archive (user, 2026-11-14), changes to the current design: Bit-only archive is
  removed (existing archived Bits in accounts need a home: shown under their
  parent's group, or restored, decided with the DB-lane phase); the Inbox Scratch
  Archive command and its eligibility rules (SPEC Architecture Decision 11,
  SCHEMA "Archive eligibility", CLAUDE.md Rule 9's "Archive" command) are retired
  for Scratch (contract in a later DB-lane phase); archived Nodes become readable
  (SPEC today shows an unavailable screen for an archived Node's route); no
  auto-cleanup ever.
- Inbox without Archive (user, 2026-11-14): retire the Scratch Archive command
  and "Archive eligibility" (SCHEMA), the Archive completion card and its states
  (DESIGN_TOKENS DP-VQ12, `src/lib/copy/inbox-triage.ts` archive states), the
  Archive recovery identifier in `sessionStorage` (CLAUDE.md Rule 1, SPEC
  "Mounted Inbox page session"), Rule 9's "Archive" among the atomic commands,
  and SPEC Architecture Decision 11's "Scratch Archive"; add Keep as done /
  reopen and the Done group. Trash restore of a Scratch stays as SPEC has it.
- Aging rule: completed items show no aging (SCHEMA "Aging state").
- Storage (user, 2026-11-14): Archive is never cleaned automatically, so data and
  the daily R2 backups only grow. Bring this up whenever the Supabase tier or
  storage limits are discussed.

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
- Urgency levels change (user, 2026-11-13): two levels, D-7 to D-4 and D-3 to
  D-DAY, counted in local calendar days like the card text (today
  `getUrgencyLevel` rounds up the milliseconds left, `src/lib/utils/urgency.ts`,
  with three levels at 3/2/1 days, `src/lib/constants.ts`). The same rule feeds
  the Calendar urgency dot and anything else that reads the level.
- Node signal (user, 2026-11-13): a Node card shows only its own deadline; the
  children's urgency is not shown on it. SCHEMA "Badge computation" (a Node badge
  from its direct children) then has no user on the Grid card; "Global urgency"
  (the Calendar dot) stays.
- Bit span and the countdown text (user, 2026-11-13): the deadline text now
  changes by day (D-3 → D-DAY) without a write, while the Bit span is stored at
  write time (`2026-10-31-grid-bit-card-footprint`). The span rule must reserve
  the widest deadline text a Bit can show (e.g. "D-DAY", "LATE", a date), not
  today's, so a span never changes on its own; some short Bits with a deadline
  take 2 cells. On the board a one-cell Default Bit's date line ("● D-1") is
  wider than Ink's, so the widest theme for the span may be Default on that line.
- Inbox/Triage status display B (above) changes `CLAUDE.md` Architecture Rule 6
  ("expose pending/reconciling UI") and SPEC F08 (no toast for Inbox states).
  Separately (B does not depend on it), the deep-verification report §4.4 (b)
  shows the 11 `reconcile_*` SQL functions can be replaced by snapshot reads
  under the current rules, removed in a later DB-lane phase (expand rule).
