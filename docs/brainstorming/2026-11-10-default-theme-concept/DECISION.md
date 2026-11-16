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
- Ink aging (user, 2026-11-15; board `#/aging/ink/i/v3`, Fable's candidate 9
  "grass + ink fades"): the text colour stays (contrast kept) and the rest of the
  card's ink fades in two steps. Stagnant: three tufts of grass at 60% ink; a
  Node's face 10% → 5% ink, its border 58% ink, title weight 600 → 500; a Bit's
  border, check, priority box and Chunk bar at 58% ink, title 500 → 400.
  Neglected: grass along the whole edge at 40% ink; a Node with no face (bare
  paper), border 32% ink, title 400; a Bit's parts at 32% ink, title 300. A faded
  Node sits under its neighbours, so a fresh neighbour's border always shows. An
  overdue card keeps its pink border. This amends the 2026-11-13 line above
  ("another channel"): Ink's aging lightens the Node's light ink face; the
  urgency pink is on the date slot and the overdue border only, so the two do not
  meet.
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
- **A card decision applies wherever the card or its parts appear** (user,
  2026-11-16): what a theme decides for its Grid cards (Node colour hidden,
  no Bit icon, a kind mark instead of an icon, …) holds in the Explorer,
  Staging, Calendar, Cmd+K, the parent picker, Archive, Trash and the sidebar.
  Example: neumorphism hides Node colour, so its Inbox Explorer Node icons have
  no colour either. Each theme's stage 2 is checked against its card decisions.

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
- Stage 1 review (user, 2026-11-15; board `#/rebuild/neumorphism` v2):
  - The frame and sidebar are approved as drawn.
  - This theme works with light and shadow and differs from the others: the
    Node icon and the progress ring lose the Node colour (the theme hides Node
    colour, as the theme approach allows). Fable's v2 question 2 (ring in Node
    colour) is answered no.
  - The deadline pill loses its colour too, drawn in the theme's light and
    shadow; its place (Fable's v2 question 1, under the title) is discussed again
    on that version. The two urgency levels and LATE must stay distinguishable
    (theme approach: always shown, free form).
  - Neglected keeps its look, but it shares the pressed-in look with selection
    (Fable's v2 question 5): this must be fixed; Fable proposes how.
  - Selection loses the always-visible blue ring (it does not fit the theme).
    When a card is selected with the keyboard, the blue ring shows
    (accessibility).
  - Bit height fixed at 58px, Node title on one line with an ellipsis, and the
    motion proposal as the starting point: approved (also for claymorphism).

- Stage 1 final (user, 2026-11-16; board `#/rebuild/neumorphism/<chapter>/<state>/v5`,
  recorded by Fable in `PROGRESS.md`): the deadline is shown by height (raised
  low → raised high → a button sunk in a groove; LATE without black), placed at
  the top left; selection is pressed in with blue text, icon and ring; no Node
  colour (icon, ring, favourites); no completion green (grey ring and check); Bit
  priority letters keep their colour; the keyboard focus ring is blue.

## Claymorphism (user, 2026-11-15; Fable, board `#/rebuild/claymorphism` v1)

- Stage 1 is approved as drawn: frame and sidebar; progress as the piece
  filling up from the bottom in a darker shade (no number, no ring); the Node
  colour on the whole piece; the Onest font (main uses Inter); selection as a
  pink ring, the piece kept in its Node colour; Bit height fixed at 58px; Node
  title on one line; the motion proposal as the starting point.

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

## Archive by theme (user, 2026-11-15; board `#/archive/default/<a–e>/…/v2`, Fable)

Fable's five concepts (v2): ① covers, ② type index, ③ drawers, ④ drawing,
⑤ bookshelf. Each concept has three layouts: 1 its first grid, 2 its second grid,
3 the list.

- **List (every theme):** the list layout is concept ②'s layout 1 (large name
  rows, grouped) instead of the shared table.
- **One grid per theme:** each theme keeps one of its two grid layouts, so the
  layout options are one grid and the list.
- **Default:** concept ①, layout 1 (vertical covers).
- **To compare in each theme's own look before choosing:**
  - Ink: ① layout 1 (covers), ① layout 2 (horizontal plates), ② layout 2
    (posters).
  - Neumorphism: ③ layout 1 (small drawers), ③ layout 2 (wide drawers).
  - Retro-mac: ① layout 1, ① layout 2, ③ layout 2 (after retro-mac's stage 1).
  - Claymorphism: ⑤ layout 1 (spines), ⑤ layout 2 (covers facing out),
    ② layout 2 (posters).
- **Reading view:** only concept ①'s (a cover at the left, one column per
  inner Node) and concept ④'s (the tree drawing) remain; the reading views of ②,
  ③ and ⑤ are dropped. The user wants to see both in every theme's look and
  proposes offering them as two versions of the reading view (to be seen on the
  board before deciding).
- **Concept ④'s list** (year × month table) leaves Archive and becomes a
  candidate for the quarterly Calendar, after polishing.
- Confirmed with Fable (user, 2026-11-16; `PROGRESS.md`): the reading view
  offers both versions, "Pages" (concept ①) and "Tree" (concept ④), switched in
  a header row (left "← Archive"; right "Read-only · Pages | Tree · Restore").
  Ink's grid is "large titles A" (board `a1b`); claymorphism's grid is concept
  ②'s posters (`b2`) with the header row and the body on separate panels.
  Neumorphism, retro-mac and Default are drawn next in the same view.
- Themes differ here through CSS on one component tree (Architecture Rule 8).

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
- Board scenes approved (user, 2026-11-15; `#/calendar-pool/default/3/<menu-bit |
  menu-node | node-open | removed>/v2`).

## Calendar Pool v3 and Calendar Ink (user, 2026-11-15; board order 19)

Board: `#/calendar-pool/default/3/<scene>/v3`, `#/calendar/ink/<scene>/v1`,
`#/calendar-pool/ink/3/<scene>/v1`. The worker's choices, all approved:

- A step (Chunk) with a time has its own Calendar card: the Bit title on the
  first line, "↳ step" on the second. **The check moves to the step line**
  (the board draws it on the Bit line; it completes only the step). Its menu
  opens under the whole card, so the step line stays visible.
- Dragging to a day tints the whole day column; the item lands at the end of
  the group without a time. The deadline text changes after the drop, not
  while dragging.
- A closed Pool leaves the screen entirely; the button to open it again sits at
  the left end of the Calendar header.
- Pool keyboard: Tab moves search → path pills → Node group → Bit group; ↑↓
  inside a group; on a Node row → expands, ← collapses, Enter goes in.
- Ink: what Default marks with lime (selected view, current-place pill,
  expanded Node, today) is inverted ink; pink stays for deadlines, drop targets
  and toasts. The Ink weekly view is one ruled table, not seven boxes. Ink
  Calendar cards reuse Ink's Inbox Explorer cards (no icon); a completed Bit's
  title uses the secondary text colour with a strike, not a fade.
- Dragging a Calendar card onto the Pool to clear its date stays (main has it;
  same result as Remove from Calendar); drawn later.

## Command input, parent picker and create dialog, bundle 5 (user, 2026-11-15; board order 20)

Board: `#/cmdk/<default|ink>/<scene>/v1`, `#/create/<theme>/a/<state>/v2`. The
worker's choices, all approved:

- **Cmd+K:** same place as the create dialog (near the top, centred), 640 wide.
  Each result row shows its path at the right end of the row, shortened to
  "… › last two levels" from four levels. The keyboard-selected row: Default a
  light face with an ink ring, Ink inverted ink.
- The fallback "Add '<query>' as Scratch / Node / Bit" is three rows, so ↑↓
  reach each; with no results a faint "No matches" line stands above them.
- Action rows show where the item will go at the right ("in Clients"; outside a
  Grid "on Home" for a Node, "pick a parent" for a Bit).
- A dimmed row gives its reason at the right end of the row (menus put it under
  the title); ↑↓ skip dimmed rows.
- Chips (P3-6): with a Grid, `[Add Bit]` + title + Enter creates at once.
  Outside a Grid the title becomes a chip and a `[Parent:]` chip follows, where
  a Node is searched and picked (the parent picker's list). After a chip the list
  shows what Enter will do and "More options… ⌘↵".
- "short", "?" and "guide" find Keyboard shortcuts and Show welcome guide, in
  the Actions group; "?" is shown as a key chip on its row.
- Ink rows show a kind mark instead of the Node icon (Node square, Bit circle,
  step ↳, Scratch note).
- **Parent picker:** the list opens inside the dialog under the Parent field
  (not a floating panel); the dialog body scrolls when it grows. Recent Nodes
  (3) show only on the empty first level; → goes into a Node that has Nodes
  (›), ← comes back with focus on that Node; the current parent is marked
  "✓ Current". Esc after Change closes the list and returns to the one-line
  parent.
- **Create dialog:** opened from a Calendar day, the deadline is that day (all
  day) and focus is in the Parent field. Esc after typing asks "Discard this
  Bit? / What you typed will be lost." with Keep editing (focused) · Discard.
  The quick Scratch window uses the Cmd+K window's place, width and input line,
  placeholder "Jot it down".
- The deadline date picker opens beside the dialog when there is no room below
  (no longer upward over the title); at 1024×640 it is drawn smaller (28px
  cells).
- **Weeks start on Sunday everywhere** (user, 2026-11-15): date pickers and the
  Calendar's weekly and monthly views (the board's Calendar starts on Monday,
  as main does today; it changes).

## Inbox, bundle 7, first pass (user, 2026-11-15; board order 21)

Board: `#/inbox/<default|ink>/<scene>/v1`. The worker's choices, approved; the
board is incomplete (see the last line).

- **Scratch completion:** when every Breakdown row has a place, a panel inside
  the Breakdown (no scrim, no Cancel) offers Move to Trash | Keep as done
  (wording draft); typing a new row removes it. Keep as done moves the Scratch
  into a collapsed "Done" group at the end of the Scratch Pool (most recently
  done first), with no toast; Move to Trash shows a toast with Undo. Either way
  the next Scratch is selected.
- A done Scratch: a "✓ Done" mark and a Reopen button at the right of its header;
  its Add field is locked ("Reopen to add rows"). Reopen returns it to the active
  list, selected.
- **Search includes the Done group:** matches inside Done show under its
  heading while searching (the board hides the group; it changes).
- The Inbox badge counts active Scratches only.
- Dragged rows show as a small Bit shape tilted like the Grid's drag; Ink
  inverts what Default marks with lime and marks drop targets with a pink
  dashed well. Empty-state wording ("Drag rows here", "No Scratch selected") is
  a draft.
- Calendar fixes from the list: a step card's check sits on the step line
  (↳ → check → step); a Pool Bit card keeps its own check. Dragging a Calendar
  card onto the Pool clears its date ("Drop to remove from Calendar", draft),
  with the Remove from Calendar toast. Weeks start on Sunday on the board.
- Scratch Pool width: too wide on the board in both themes; follow main's width
  (user).
- Open: the board leaves out parts of today's Inbox (unstage zone, direct
  placement from a Breakdown row and its confirmation, row edit and delete, the
  Pool's delete, sort and collapse controls and more); a full inventory of
  main's Inbox is drawn next.

## Inbox changes to main (user, 2026-11-16)

- **Scratch Pool:** the status band goes ("0 of 7 scratches · Selected Scratch
  is hidden by this search · Clear search"). The search field has its own ×
  whenever it holds text; the match count sits in the Pool header's count
  ("2 of 7"). A Scratch that arrives from elsewhere appears in the list with a
  NEW mark instead of the band's "Review new" line. A selected Scratch hidden
  by the search simply stays open on the right (its title is in the Breakdown
  header).
- **Staging:** no text notices inside Staging. Failures follow the status
  display B (toasts). The drag reasons go: "Already in Nodes/Bits" (dropping on
  its own well does nothing) and "Return to Breakdown before changing type",
  because **a staged item changes type by dropping it on the other well** (a
  staged Node dropped on Bits becomes a staged Bit, and back). This needs one
  new atomic command (see For the control tower).
- **Explorer search** is redrawn (main's is unstyled): result rows use the same
  row as Cmd+K and the parent picker (title left, path at the right end; Ink a
  kind mark); results cover the Explorer columns while searching, and choosing
  one reveals it in its column.
- The board keeps its "NODE / BIT" tag at the right end of a staged Breakdown
  row (main only dims the row).

- Board check of Inbox v2 (user, 2026-11-16; `#/inbox/<theme>/<scene>/v2`):
  - The Breakdown header's buttons are centred vertically in the header.
  - Every theme has the Scratch trash button in the Breakdown header, after
    Edit and sort (main has it only as retro-mac's close box; neumorphism lacks
    it today). In title edit, Cancel · Save replace Edit and sort in place (as
    main's neumorphism and retro-mac do).
  - The sort button reads "Newest" / "Oldest" (no "first").
  - Dragging in the Inbox shows main's drag token under the pointer, wherever
    the item was grabbed: a Breakdown row a pill with a grip icon and a short
    label; a staged Bit a pill with a list icon and a short label; a staged Node
    a folder icon in a small circle. The board's small Bit shape goes.
  - **No tilt while dragging, anywhere** (Grid, Calendar, Inbox, all themes).
  - Ink: a tooltip must differ from the Scratch row behind it (on the board
    they share one colour).
  - Wording: a Node blocked by a long title in the direct "Place as" card says
    "Title is over 100 characters" (it cannot be shortened there); the
    removed-elsewhere transition says "Moved to Trash in another tab". The
    worker's other choices (`ORDERS.md` order 22) are approved.
  - **"N new" in the Explorer** (user, 2026-11-16): items that arrive from
    elsewhere are held behind "1 new" so the list does not move under a drag.
    Pressing "1 new" shows them in place at once (no navigation); otherwise they
    show by themselves after 5 seconds. **No timer is drawn** (user, 2026-11-16,
    replaces the line timer under "1 new"): "1 new" is a notice, not a choice
    with a deadline. The 5 seconds pause internally, with nothing shown, while
    something is dragged or the pointer is over that column. Items that appear
    get the same NEW tag as placed items.
  - **Line timer** (user, 2026-11-16): one shared part, drawn by each theme,
    shown only where something can no longer be done when time runs out:
    toasts with Undo or Retry and the removed-elsewhere transition (not the
    Explorer "N new"). Not on toasts that only inform. With reduced motion it
    does not animate. Toasts with Undo or Retry close after 6 seconds (user,
    2026-11-16; to be adjusted after real use).
  - The collapsed Scratch Pool rail drops its "+1"; a Scratch that arrived from
    elsewhere gets a NEW dot on its switch button (as the expanded list's NEW
    mark).
  - The most recently added Breakdown row gets a NEW tag (one row only; it
    moves to the next added row), after the add is confirmed; it clears when
    the Inbox page is left (page-session state, not stored).
  - Inbox v3 board choices (user, 2026-11-16; `#/inbox/<theme>/<scene>/v3`,
    order 23): in title edit the trash button stays, dimmed; the drag tokens have
    an ink outline (visible over lime or pink targets); the grabbed item stays in
    place at 40%; line timer: Default a rounded 3px line, Ink a 4px line in
    cells that shrinks cell by cell, in the text colour of where it sits; an
    item revealed by "N new" goes after the Nodes, first among the Bits; the
    removed-elsewhere bar uses the same line timer; the new-row NEW tag sits
    where the NODE / BIT tag goes (row's right end).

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

## Calendar weekly view (user, 2026-11-14; confirmed on the board 2026-11-15)

- The weekly view keeps its seven day columns; no hour rows. A Bit with a
  deadline time sits at the top of its day, in time order, with the time shown
  small ("3 PM"); all-day items follow. Creating from a day cell sets that day,
  all day; the time is set in the create dialog. Grid places tasks; it is not a
  schedule.
- Board check (user, 2026-11-15; `#/calendar/default/week-timed/v1`): approved,
  except that the items without a time must read as a group apart from the timed
  ones. On v1 they follow straight after the last timed item and read as "done
  after these times".
- Separating the two groups (user, 2026-11-15; board `#/calendar/default/week-timed/v3`,
  candidate B): the timed items stay at the top in time order; a labelled line
  "All day" (small caps, with a hairline) starts the group without a time. Not
  chosen: A (the group without a time on top, divided by a plain line).

## Open questions

- Completion rule: today a Node is complete when all its direct Bits are complete
  (sub-Nodes ignored). With the new progress count, propose: complete when every
  direct Node and Bit is complete and there is at least one. SCHEMA change → control tower.
- Suggest archiving a Node when it becomes complete (no such feature today): with R18.
- Idea (user, 2026-11-13): a view option that shows only Stagnant and Neglected
  items. Open: a filter on one Grid (others dimmed, places kept) or a list across
  the account; aging is computed at render time, so either is client-only.

- Wide windows (user question, 2026-11-16): the Grid is 18×9 at every size;
  cells follow the window, a Node card stops at 96px (main), Bits stretch with
  their cells, so at 2560px wide Nodes keep their size and the gaps grow. Whether
  cards grow at 2560 is open; draw a 2560×1440 screen with bundle 10.
- Narrow weekly columns: every day but today is narrow (main's layout, today
  three times as wide), so card titles keep only 4–6 characters, fewer in Ink's
  monospace. Whether to change the column widths is open.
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
- Staging type change (user, 2026-11-16): dropping a staged Node on the Bits
  well (or a Bit on the Nodes well) changes its type in one step. Today this
  takes Unstage then Stage (two commands); it needs one new atomic,
  revision-checked command (Rule 9), DB lane, with its operation id.
- Weeks start on Sunday (user, 2026-11-15): main's Calendar starts its weeks
  on Monday today; the weekly and monthly views and every date picker change to
  Sunday.
- Ink contrast (user, 2026-11-15; board comparison `?ink=a|b|c`): Ink keeps its
  colours (ink `#0c7f5a`, pink `#e8559a`) although they fall below WCAG AA 4.5:1
  (ink on paper 4.37, on the light ink face 3.86, paper on pink 2.96). Darker
  ink (`#0a6b4c`) and darker pink (`#b52d71`) were compared and not taken. Ink is
  then a theme with known contrast exceptions: keep it out of the default and
  note it in the accessibility statement, if any.
- Claymorphism uses the Onest font (user, 2026-11-15); main's claymorphism uses
  Inter, so the app loads one more font (DESIGN_TOKENS §Font Loading).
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
