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
- Dark mode (user, 2026-11-16): split like the two stages. Fable designs each
  theme's dark colours and look (its cards, frame and one Grid screen, Default
  and Ink included), once that theme's light mode is settled; Opus then applies
  it to the remaining screens. This settles the earlier mismatch between the
  first work split (dark mode = Fable) and Fable order 6 (dark mode in stage 2).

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
  open it later on a computer (now "Share link", see bundle 10). A small preview picture of Grid is weighed on the
  board with bundle 10 (first visit, state screens). When the mobile companion
  exists, the notice points to it.

- Steps, not Chunks, on screen (user, 2026-11-16): every user-facing text
  calls a Chunk a "step" ("steps", "Steps" in headings); the data, code, SQL and
  documents keep the name Chunk (screen only — user, 2026-11-20, with
  "Everyday names on screen", which also renames Node, Bit and Scratch on
  screen and so changes the placeholder below). R19's search
  placeholder becomes "Search Scratch, Node, Bit, steps…" and the Cmd+K group
  "Chunks" becomes "Steps".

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

## Sidebar, Appearance and built-in cards, bundle 3 (user, 2026-11-16; board order 24, `#/sidebar/<theme>/<scene>/v1`)

- **Built-in cards:** Default candidate 2 (a hatched cell with a screw in each
  corner, outline icon) and Ink candidate 2 (a halftone face with a name
  plate). Not chosen: Default 1 (drawer front) and 3 (ink plate), Ink 1
  (double border). No archived count on the Archive card (it would read as a
  badge, R4). No badge, deadline dot or aging on any built-in card.
- **Zone B favorites (changes "Sidebar zone B" of
  `2026-11-10-real-use-feedback/DECISION.md`):** the system part keeps 0–3
  slots; the Favorites part shows up to **5** Favorites, whatever the system
  part holds (was: 5 entries in all, system Nodes first; 4 drawn on order 25,
  5 tested and taken on order 26, user 2026-11-16). More Favorites go to
  the drawer button ("+n"). Dotted placeholders stay as decided (Favorites
  part only, while it has free slots, at most 2).
- **Appearance:** a large dialog over the current screen (candidate ⓐ; the
  screen behind dims). Not chosen: a full screen right of the sidebar. No
  helper text beside System. The previews show a crop of each theme at near
  real size (sidebar and a few cards), not the whole screen shrunk. Theme
  name: the default theme is called **"Grid"** (not "Default"); the others keep
  the board names (Ink, Retro Mac, New Morphism, 3D Clay) for now.
- **Sidebar states (board proposals accepted):**
  - The `+` button is never disabled (the Scratch item always works); a
    blocked item is dimmed inside the menu with its reason.
  - Backup moves into Account: the Account button carries a dot at its bottom
    right (failed: red, stale: yellow) beside the connection badge at its top
    right; no running animation on the sidebar.
  - The current place is marked the same way for Home, system Nodes,
    Favorites and drawer rows (main's left bar goes). Inside a Favorite's
    sub-Grid, the Favorite shows a lighter mark (Default ink outline only, Ink
    dotted outline).
  - The Calendar dot has an overdue form (Default red "!" pill, Ink filled
    square); Ink uses its two card levels.
  - The Inbox badge keeps main's tones (8 warm, 15 red, "99+").
  - Ink Favorites show no Node icon (Ink's card decision); a square kind mark
    (the mark Ink's Inbox Staging and Explorer use for a Node) takes its place,
    in the system icons' column (user, 2026-11-16; board order 26 ⓐ). Not
    chosen: the name alone; the coordinate box of order 24 (Ink cards dropped
    the coordinate on 2026-11-13).
  - Dragging a Favorite out of the sidebar shows "Remove from Favorites" (the
    Node stays).
  - Window height (user, 2026-11-16; board order 26): below 760px the
    Default sidebar buttons go 44 → 38px, below 700px 36px; Ink's rows go
    38 → 34px below 700px (and already at width step 1, below). See "Small
    windows" below for width.
  - Ink Grid cards follow "Ink Node top row" (2026-11-13): no cell
    coordinate, the deadline date at the top left, the `…` at the top right.
    Order 24 drew it so; Grid screen Ink v6, `#/menus` Ink v3 and sidebar v2
    still show the coordinate and are corrected on the board (order 26).
  - Appearance previews (user, 2026-11-16): no border at rest or under the
    pointer (a light shadow sets them off the dialog); keyboard focus keeps its
    focus ring. The current theme keeps a ring plus its "In use" tag (Default
    a 2px ink ring with a lime halo, Ink a double ring), drawn outside the
    preview so the crop never shifts or shrinks; the name line has a fixed
    height so a tag does not move it (board sidebar v5).
  - Appearance previews are cropped at 80% of real size, the same scale for
    every theme (at 100% Ink's 212px sidebar fills about 60% of a preview and
    shows a card and a half); a smaller window narrows the crop, not the scale
    (user, 2026-11-16; board order 25).
  - A Node dropped on a full Favorites part goes to its last visible slot, and
    the Favorite that was there moves to the front of the drawer; while it is
    dragged, the drawer button already shows the one pushed out (user,
    2026-11-16; board order 25).
- **Small windows (user, 2026-11-16; board order 26, Grid screen Default v11 /
  Ink v7):** below 1920×968 the cards change by steps (candidate ⓑ), not in
  proportion: step 1 when a cell is under 84px wide or 90px high (about
  1280×720), step 2 under 56px or 72px (about 1024×640). Each step shrinks the
  icon and keeps the text readable; everything "Theme approach" always shows
  stays, only its form changes (e.g. Bit priority as its first letter, H · M ·
  L, at step 2; Ink progress without " ITEMS"). Ink titles wrap by word on two
  lines at both steps; only a word longer than a line is cut with "…". Not
  chosen: ⓐ everything scaling with the cell down to 8–9px. Bit spans stay
  counted on the 1920×968 cell width (stored at write time, "Card
  information"). The sidebar also scales with the window (its width and
  what is inside it), not only its height (user, 2026-11-16; board order 27,
  sidebar v4 and Grid screen Default v12 / Ink v8):
  - Width steps by window width: step 1 below 1440px, step 2 below 1152px.
    Default rail 68 / 56 / 48px (buttons 44 / 38 / 36, icons 20 / 18 / 16);
    Ink sidebar 212 / 168 / 144px (rows 38 / 34 / 30, names 16 / 14 / 12px,
    icons 18 / 16 / 16). Button and row height take the smaller of the width
    and height steps; the width step sets width, text and badges, the height
    step sets vertical spacing.
  - Floors: nothing pressable under 24×24px (WCAG 2.2 target size; the
    smallest drawn is Default 36×36); Ink names not under 12px (Pixelify
    breaks up at 11px). The longest sidebar (zone A, three system Nodes, five
    Favorites, the drawer button, zone C) fits at 1920×968, 1280×720 and
    1024×640.
  - The Grid's outer padding (Ink's column letters and row numbers) stays as
    "Frame" sets it. Ink at 1024×640 gets cells of about 46.5px (was 43px).
  - An Ink title that needs a third line ends its second line with "…".

## Trash, bundle 9 (user, 2026-11-16; board order 28, `#/trash/<theme>/<scene>/v2`)

The board's Trash v1 (Default and Ink) is accepted with the recommendations of
order 28, and v2 moves the toast. It realizes T-1 to T-3 of
`2026-11-10-real-use-feedback/DECISION.md`.

- **Layout:** left column fixed at 456 / 360 / 300px (window steps), the right
  column takes the rest (content up to 880px). The left column shows the title
  "Trash" with the count ("1 of 8" while searching), one line "Items are
  deleted for good after 30 days", search ("Search Trash"), Newest / Oldest,
  Empty trash, and one list of Staging-type cards that mixes Nodes, Bits and
  Scratches in order of deletion. Empty: main's "Trash is empty" box, with no
  search, sort or Empty trash.
- **Cards:** Default Node = icon in its colour, Bit = check circle, Scratch =
  the note mark with its row count ("4 rows"), a Node sent from Archive = an
  "ARCHIVE" tag; Ink hides the icon (square, circle, note). The card shows the
  item count and the days left; the deletion time and path are in the right
  column only. A card's deadline text is plain grey (no urgency colour, no
  pulse): items in Trash are not work.
- **Deleting soon:** 1–3 days left = danger-colour text; 0 days = "Expires
  today" on a danger-colour fill (Ink: the darker pink `#c2347a`, 5.2:1, not the
  Calendar Ink urgency pink, 2.96:1).
- **Selection:** the top item is selected on entry; after a restore or a
  permanent delete the next row is (the previous one at the end); after an
  inner restore, the first item that became top-level.
- **Right column:** "Was in" path, "Deleted", "Deleted for good", Restore /
  Delete permanently, then the tree at every depth with one "Expand all ↔
  Collapse all" button and a chevron per row. A row's Restore shows on pointer,
  focus or while pending. A Bit shows its steps and a Scratch its Breakdown
  rows, read only ("Staged rows come back as plain rows"). A Node from Archive
  shows "Archive" as its place.
- **Search:** titles at every depth; an inner match shows "↳ <title>" on the
  card and is marked in the opened tree. While a search is active, the Empty
  trash dialog adds "All 8 items are deleted, not only the 2 shown by your
  search."
- **Restore:** no dialog; the toast names the destination path in bold, with
  Open · Undo and the 6-second line timer. Other cell: "— its old cell was taken,
  so it went to the nearest free one". Inner restore: "— Taxes 2024 and Receipts
  came back too", and the remaining siblings become top-level items in the list.
  To Archive / to Inbox as their own toasts. Undo shows "Undoing…" and puts the
  item back in Trash.
- **An item trashed earlier on its own** stays in its parent's tree as a faded
  row "Deleted earlier · Nd left"; restoring the parent does not bring it back
  (as main does today); its own Restore brings it back with the parent.
- **An item whose parent is in Archive** is restored beside the parent, inside
  Archive (a Bit cannot go to Home). Main rejects this today (`parent_inactive`)
  → For the control tower.
- **Failures:** Grid full = no Retry (it would fail again); another restore
  failure = Retry with the line timer; Delete permanently and Empty trash
  failures have no Retry. Toasts drop full stops and join with "—" ("Couldn't
  restore 'X' — its Grid has no empty cell"). Dialog bodies say "this Node",
  "this Bit", and for a Scratch "This will permanently delete this Scratch and
  its Breakdown rows."
- **Pending:** Restore, Delete permanently and Empty trash are server-confirmed;
  the pressed button's icon becomes the loader (main's "Restoring…",
  "Deleting…", "Emptying Trash…" become the loader's name).
- **Toast position** (user, 2026-11-16, v2): the bundle 4 place, the top-left of
  the working area beside the sidebar. It may cover the Trash header for its 6
  seconds; v1's place at the top-left of the right column hid the selected
  item's title.
- **Keyboard:** search → sort → Empty trash → the list (one stop, ↑↓ moves the
  selection, the menu key or Shift+F10 opens the Trash item menu) → Restore →
  Delete permanently → Expand all → the tree (one stop, ↑↓ rows, → opens or
  goes to the first child, ← closes or goes to the parent; Tab reaches the
  focused row's Restore). Buttons carry the item's name ("Restore Old Leads").
- Loading and read-error states belong to bundle 10.

## Account, state screens and first visit, bundle 10 (user, 2026-11-17; board orders 29–30, `#/account`, `#/states`, `#/welcome`, `#/narrow`, Grid screen v13 / Ink v9)

Accepted as the board draws them, with the recommendations of orders 29 and 30,
except the items under "In discussion" below.

- **Account dialog:** one dialog near the top (560 / 520 / 480px wide, 120 / 56
  / 36px from the top, so its title and × stay put while its steps change
  height), in the Appearance dialog's style. Closed by one × at the top right
  (main's bottom Close goes); Esc and an outside click as in main. The signed-in
  header shows the name, the email and the provider ("· GitHub"), no picture.
  Backup sits inside it: one status line (lamp + text) whose place also carries
  the inline results and the after-restore notices; the lamp breathes while
  checking or running (no spinner); Back Up Now while pending dims and only the
  arrow in its cloud rises. Restore and the account-deletion confirmation are
  steps of the same dialog ("‹ Account", "‹ Backups"), with bundle 4's
  confirmation style. Its lamp colours and shapes equal the sidebar dot's.
- **State screens (P7):** one frame for all: the whole window without the
  sidebar, a faint 18×9 cell pattern behind, a 52px icon tile, title, reason,
  buttons, first button focused; Loading puts the loader in the icon tile.
  Deletion grace and restoring are blocking dialogs without × over a dimmer
  app; the countdown box has a fixed height. Copy stays as main's.
- **Unavailable Grid:** inside the working area; the `+` menu dims Add Node and
  Add Bit with the reason "This Grid can't be opened".
- **New screens:** an error-boundary screen ("Something went wrong." / "Reload
  the page to continue. Your saved data is safe." / Reload) and a not-found
  screen ("This page doesn't exist." / "Check the address, or go to your Home
  Grid." / Go to Home) in the same frame → For the control tower.
- Archive's empty text becomes "Archive is empty" (main: "Archive is Empty").
- Toasts that only inform (offline, account limit, rolled back, account
  deletion scheduled) have × only and no line timer.
- **Empty-Home hints** (main's three dashed placeholders) stay, for a new
  signed-in account; "empty" must not count the built-in Inbox and Archive.
- **Narrow-window notice:** with the small Grid picture (a fixed image file in
  the app, since no guest is created in a narrow window); Copy link turns to
  "✓ Copied". The threshold stays 1024px.
- **Wide windows:** candidate ⓑ, a wide step like the small-window steps: when a
  cell is 120px or wider (a Grid of about 2160×1080), card contents scale by
  1.25 (Node icon 62.5, name 15px; Bit text alike); the Bit span is unchanged;
  the sidebar keeps its size. At 1440×900 the cards take step 1 (cell width
  75px), as the step rule says.
- **Account dialog content (user, 2026-11-17):** account information (name,
  email, provider, Sign out, Delete account) and Backup only. Show welcome guide
  leaves it (→ Guide). The privacy text is behind an ⓘ button beside the
  sign-in buttons that opens a small popover on click (and on pointer), reachable
  by keyboard; a pointer-only tooltip is not used (five sentences, close to
  consent). The function and the text are no longer grouped by a divider.
- **Sign-in buttons:** Default puts each provider's icon at the left (the board
  draws a generic icon; the app uses the official marks); Ink is text only. The
  pending loader sits at the right end. Whether Google's sign-in button
  guidance requires its mark in Ink too is checked with R22.
- **Guide (user, 2026-11-17):** a "Guide" button with a `?` icon in sidebar zone
  C replaces "Show welcome guide" in the Account menu (Cmd+K keeps "guide").
  Guide has two layers: the first-visit guide (6–8 steps) and a list of short
  topic guides (2–4 steps each: Inbox, Archive, Calendar, Appearance, Backup,
  reading a card — aging and deadline pills — and keyboard shortcuts), started
  one at a time; the first-visit guide's last step points to Guide. At height
  step 2 (below 700px) Favorites go to the drawer from the 5th on (four
  shown), so the longest Default sidebar still fits 1024×640.
- **First-visit guide (user, 2026-11-17):** behind it only 2–4 demo Nodes (the
  ones its steps use) plus Inbox and Archive. Steps: the window cards, then ⌘K →
  the card menu with the menu open → dragging → built into Grid → where you are
  (breadcrumb) → reading Node and Bit cards (aging, deadline pill). When the
  guide closes (Done or Skip), the rest of the demo Nodes appear with the
  "create" motion and a toast; the data already exists, only the display is
  staged (no writes).
- **Narrow-window button (user, 2026-11-17):** "Share link" opens the phone's
  share sheet (Web Share), falling back to copying where sharing is not
  available; replaces "Copy link" in "Copy".
- **Korean text in every theme (user, 2026-11-17):** each theme's Latin font is
  followed by a Korean font: Default Pretendard; Ink Galmuri for pixel titles and
  IBM Plex Sans KR for body text; retro-mac Galmuri (licences checked before
  use). Korean wraps by word (`word-break: keep-all`); Korean needs about
  11–12px, so retro-mac's 9px lines grow when they hold Korean. The board adds
  Korean sample screens. Korean UI copy: topic `2026-11-17-korean-first`.

- **Bundle 10 v2 (user, 2026-11-17; board order 31):** accepted as drawn, with:
  the first-visit guide in 7 steps (the keyboard window card goes; the ⌘K step
  shows it); the ⓘ opens on Enter, click or pointer, not on keyboard focus
  alone; the Session expired screen's sign-in buttons get the same ⓘ; after
  the guide closes the toast is "Here's a sample Grid to try things on" (no
  "open this guide again" toast); the Favorites-4 rule at height step 2 holds
  for Ink too; the Guide shortcut table is checked against `main`'s real
  shortcuts at implementation.
- **Backup "stale" status (user, 2026-11-17):** only "No backup check in over 7
  days" — the latest backup's time is not added on the same line (Restore…
  lists the backups). Replaces the yellow row's copy in
  `2026-11-01-account-backup` → For the control tower.

- **First entry into Inbox, Calendar and Archive (user, 2026-11-17):** a small
  invitation card, not an auto-started walk ("New to Inbox? Take a 3-step tour ·
  Skip"); it starts that topic's guide (the same as in the Guide list); once
  skipped or taken it does not come back. Archive's is drawn after Default's
  Archive screen exists.
- **Retro-mac stage 1 settled (user, 2026-11-17; Fable, board
  `#/rebuild/retro-mac/<sheet>/<state>/v8`; moved here from `PROGRESS.md`
  checks 6 and 7):** v8 is final. Node = v5 ①, Bit = v5 ⓐ small window; the
  frame is Finder-like windows that open overlapping, each level offset 8px and
  20px, with an opening and closing zoom rectangle; hand-drawn bitmap fonts
  (GridSys, GridLabel); the desktop holds every sidebar entry as icons, and the
  menu bar has four pull-down menus (Grid · File · Go · Special) carrying zones
  A–C (Favorites grow as rows in Go; ⌘K at the right of File > Find; no "⌘K"
  beside Search); pointing at a card does not change it (only the menu entry
  appears); while dragging, the card stays in place and a dotted outline
  follows the pointer.
- **Retro-mac inner screens (user, 2026-11-17, after Fable's judgment on the
  Rule 8 check, board `orders/18-retro-mac-rule8-check.md`):** the same
  structure as the other themes, in v8's idiom — not a separate new UI. Fable
  draws a retro-mac idiom table with shared parts (window frame, alert box, list
  row, buttons, text field, checkbox, what replaces a toast, with fixed `data-*`
  hooks), fills the gaps (Archive in the Go menu and on the desktop, the
  built-in card, the Home window), then a pilot inner screen (Inbox) for the
  user's check, then other inner screens as time allows; Opus fills the rest
  from the table. An inner screen becomes an exception only with a reason found
  on that screen. Retro-mac's Archive is drawn inside this work.
- **Rule 8 amendment (user, 2026-11-17):** one narrow allowance — code may read a
  listed presentation setting of a theme (for example how the path shows:
  collapsed breadcrumb or always-visible parent windows), never the theme id;
  the list lives in `DESIGN_TOKENS.md` → For the control tower.

- **Archive v3, neumorphism and Default (user, 2026-11-18; board order 33):**
  neumorphism's grid is ③ layout 1 (small drawers). The Tree's Node and Bit
  shapes are fine. Changes: the archived-Node card drops the top-left number
  plate (the Bit count read as an unlabeled number) and shows, like the other
  themes, the date and the Node and Bit counts; the Bit completion rate goes
  from every theme's Archive card. Neumorphism's empty-Archive picture is drawn
  in its own look (not Default's), and its selected, pointer and pressed states
  follow `main`'s neumorphism Inbox buttons (they have a pressed state). Ink
  and claymorphism get the empty and no-results scenes too. Default's list rows:
  an icon version is drawn beside today's Node-colour square, to choose on the
  board.

- **Korean display details (user, 2026-11-18; board order 32):** Ink names
  holding Korean get a 12px line (at the 1280 and 1024 steps the Latin line is
  9.5px and clips Korean) and Korean may break between syllables ("건강 / 검진"),
  so a spaceless Korean word is not cut with "…"; Korean name tags (built-in
  card labels) are at least 12px once the UI is in Korean; Pretendard's Korean is
  set to 96% beside Default's Latin font (IBM Plex Sans KR stays 100%); pixel
  Korean uses Galmuri11 Bold only (the regular weights' Hangul derives from a
  Nintendo DS font; Bold is the author's own); retro-mac uses Galmuri11 Bold
  12px (its 9px lines grow to 12px for Korean), neumorphism and claymorphism
  Pretendard. Default's Latin font on the board is Hanken Grotesk (Onest is
  claymorphism's).

- **Archive v4 (user, 2026-11-18; board order 33 v4):** Default's list rows use
  the Node icon (not the Node-colour square). Neumorphism's pointer, pressed and
  selected states drawn after `main`'s neumorphism Inbox buttons (a raised knob
  in a sunken track; pressed = shallow inset; selected = deep inset + blue
  title) are the reference for neumorphism's stage 2.

- **Archive done check (user, 2026-11-18):** the small check on an archived
  Node card follows the Node completion rule above (not "every Bit inside").

- **Archive card selection and focus (user, 2026-11-18):** an archived card has no
  selected state of its own (a press opens it); "selected" is the card whose menu
  is open. Neumorphism's keyboard focus ring stays blue (its stage 1).

- **Archive reading view (user, 2026-11-18; reversed 2026-11-19):** the cover's
  "Done" row (bar and "23/26"), the chapter done counts and the Archive cards'
  done checks all stay — with the Node completion rule settled they read well
  (user). The cards' Bit completion rate number stays removed.

- **First-visit tour, guides and names (user, 2026-11-19; board orders 31, 35):**
  - English UI: Inbox becomes **Drafts** (user, 2026-11-19); Archive and Calendar
    keep their names. The data keeps `systemRole: 'inbox'`.
  - Korean names: Inbox → **초안**, Archive → **아카이브**, Calendar → **캘린더**;
    Node, Bit and steps are written **노드 · 비트 · 스텝** in Korean ("스텝", not
    "단계", because 단계 is an everyday word and would not read as Grid's term).
  - The first card ("what Grid is") is split from the Node/Bit/steps card, and
    says that a Grid is one space holding Nodes, Bits and steps.
  - The built-in Nodes are not presented as special: the tour calls them Nodes
    (this replaces "System Nodes in the first-run guide" of
    `2026-11-10-real-use-feedback`, whose "built into Grid" step goes). The tour
    shows they can move to the sidebar, so the user also learns that any Node
    can be added to the sidebar. Each gets one light line: 초안 — capture,
    sketch and grow ideas quickly; 아카이브 — keep records for the long term;
    캘린더 — place and manage your schedule.
  - The last step explains aging.
  - After the tour, each demo Node appears with its own "created" toast (e.g.
    "사이트 개편 노드가 추가되었습니다"), and the tour ends with a proper closing
    guide instead of the one-line sample toast.
  - Guide list names: 첫 방문 안내, 초안, 아카이브, 캘린더, 테마, 백업. The
    Inbox 3-step topic guide (order 31) goes.
  - Entering 초안, 캘린더 or 아카이브 the first time opens a proper Guide in the
    middle of the screen (not the corner invitation), using the whole screen
    like the Calendar topic guide; 캘린더's covers the monthly view too. This
    replaces "First entry into Inbox, Calendar and Archive" above.
  - The deadline pill says "Overdue" / "마감지남" instead of "LATE" (width
    check before it is final: the Bit span reserves the widest deadline text).
  - **Tour order (user, 2026-11-19):** 1 what Grid is (window) · 2 Node, Bit,
    steps (window) · 3 ⌘K · 4 the card menu, open · 5 dragging · 6 Nodes and the
    sidebar (초안 · 아카이브 · 캘린더 one line each, a Node dragged into the
    sidebar) · 7 where you are (breadcrumb) · 8 reading a card (progress,
    deadline pill, aging). After it: the remaining demo Nodes appear, each with
    an inform-only "<name> 노드가 추가되었습니다" toast (no Undo — demo data must
    not be deletable that way; at most three on screen), then a centred closing
    card ("ready", add a first Bit with ⌘K, open a Node, more in Guide).
  - Guide list: 첫 방문 안내 · 초안 · 아카이브 · 캘린더 · 테마 · 백업 + keyboard
    shortcuts; "reading a card" goes (step 8 of the tour covers it).
  - First-entry guides: 초안 (Scratch list → Breakdown → Staging → placing),
    캘린더 (weekly → monthly → dragging from the Pool → timed step cards),
    아카이브 (grid and list → reading view Pages/Tree → Restore → search); centred
    start, then whole-screen steps; Skip once and it does not return.
  - Korean wrapping: a Korean name split over two lines is balanced ("건강 /
    검진", not "건강검 / 진"); large pixel Korean titles use Galmuri11 Bold at an
    integer multiple (22px), not 12px.
- **Aging and deadlines (user, 2026-11-19):** a Bit whose deadline is still
  ahead does not age (it is waiting, not forgotten; the deadline pill takes over
  from D-7); a Bit with no deadline ages as today, steps or not. SCHEMA aging
  change → For the control tower.

- **Bundle 10 v3 notes (user, 2026-11-19; board order 36):** guides keep their
  `/tour` addresses apart from screen versions; a Node whose deadline is still
  ahead does not age either (same rule as Bits); the Calendar guide's monthly
  step uses the weekly/monthly screen; the Korean UI says **테마** everywhere
  (not 모양). Korean UI writes Grid as **그리드**; proper nouns (그리드, 노드,
  비트, 스텝, 초안, 아카이브, 캘린더) are bold in guide text. The first load
  needs an animation. Demo Nodes are placed first and the tour runs on the
  placed screen (not the reverse). The reveal is fast: all its toasts show at
  once (eight, as if eight Nodes were added — an exception to the three-toast
  limit for this one moment) and leave one by one within 3 seconds. Board bug:
  the theme guide's step 1 is hidden behind the Default theme picture.
- **First-visit guide content (user, 2026-11-19):** UI and motion are good but
  the words are weak — people the user showed it to found it hard and reread
  steps. To be discussed before drawing: what the guide teaches and what is left
  to explore, the number of steps, tone, when motion helps, "try it" steps with
  feedback, and the overall structure; also a version where steps 3–8 continue
  inside the window of steps 1–2. 초안, 아카이브 and 캘린더 get a fuller,
  careful treatment, without saying they are Nodes.
- **Everyday names on screen (user, 2026-11-20):** a person the user showed
  Grid to said its own terms (Grid, Node, Bit, step) are a reason not to use a
  service seen for the first time. Screen copy drops invented terms for everyday
  words; the data keeps Node, Bit and Chunk (like "Steps, not Chunks, on
  screen"). The Inbox's inner terms (Scratch, Breakdown, Staging, Pool) are
  part of the same pass. Names that can be settled in discussion are settled
  there; the rest are chosen on the board from candidates shown in real screens.
  This replaces the Korean names 노드 · 비트 · 스텝 ("First-visit tour, guides
  and names") and bold proper nouns in guide text ("Bundle 10 v3 notes") once
  the new names are chosen. The renamed screens go back to the same person.
  - **Settled in discussion (user, 2026-11-20):** Bit → **할 일** / Task;
    step → **단계** / Step (the guide's progress reads "2 / 5", not "2/5단계").
    Inside 초안: Scratch → **메모**, Breakdown → **나누기**, Staging → **후보**
    (English pairs Note, Break down, Candidates are proposals to check on the
    board). The Inbox Explorer and the Calendar Pool get no name of their own:
    no panel title, and copy refers to them by place.
  - **On the board (user, 2026-11-20):** Node → **폴더 / Folder** or
    **프로젝트 / Project**, compared in the same real screens (board order 37).
  - Grid stays the product name; screen copy says 칸 for the cells instead of
    using 그리드 as a common noun (proposal).
  - The first-visit guide's structure is discussed again after the names are
    chosen (user, 2026-11-20).
- **First-visit guide structure (user, 2026-11-20):** for a portfolio reader
  who comes to see what was built, the tour takes about a minute and skipping it
  costs nothing (the full demo shows at once). It replaces the eight-step order
  of "First-visit tour, guides and names" (with its ⌘K, card-menu, sidebar-drag,
  breadcrumb and card-reading steps and the two definition windows) and the
  aging step:
  0 the cells draw and the demo Nodes are placed (motion) · 1 welcome window:
  one sentence on what Grid does for you, with "1-minute tour" and "Just look
  around" · 2 open a Node — **try it** · 3 add a Bit with the `+` on an empty
  cell (⌘K as a one-line tip) — a moving picture in the window, trying it is
  optional · 4 drag to move — the same · 5 go back Home by the path at the top
  — **try it** (this teaches the breadcrumb) · 6 closing window: three picture
  cards for 초안, 캘린더 and 아카이브 (two lines each on what it is good for; a
  card opens that screen and its first-entry guide) and "more in Guide (?)";
  closing it reveals the remaining demo Nodes with the eight toasts.
  - Try-it steps always offer "Show me instead" and "Skip"; there is no
    failure state. The words state the result instead of praise ("You're inside.
    It has cells too."), at most a short "좋아요" — no "잘했어요".
  - Progress reads "2 / 6". Tone: 해요체, one sentence per step, starting with
    the verb; no new term defined on its own.
  - Aging: the demo has one already-faded card and one card near its deadline;
    a one-line hint shows the first time a faded card is on screen (for the
    demo, right after the tour).
  - The fuller treatment of 초안, 캘린더 and 아카이브 lives in their first-entry
    guides, not in the tour.
  - Board: three versions side by side — try-it (B), all inside the window with
    moving pictures (A), and this mixed one — Korean first.
  - **Copy (user, 2026-11-20)** — [폴더] / [Folder] follows the Node name chosen
    on the board:
    1 **그리드에 오신 걸 환영해요** / 할 일을 한 장의 칸 위에 펼쳐 두고, 한눈에
    보는 곳이에요. / [1분 둘러보기] [그냥 볼게요] — **Welcome to Grid** / Lay out
    everything you have to do on one page, and see it at a glance. / [1-minute
    tour] [Just look around].
    2 '사이트 개편'을 눌러 보세요. → 안으로 들어왔어요. 큰 일은 이렇게 [폴더] 안에
    나눠 담아요. — Click "Site redesign". → You're inside. Big work is split up
    inside a [Folder] like this.
    3 빈칸의 **+**를 누르면 할 일을 추가할 수 있어요. / 요령: 키보드로는 ⌘K —
    Click **+** on an empty cell to add a task. / Tip: ⌘K from the keyboard. If
    tried: 할 일을 하나 추가했어요 (no particle after a name the user typed).
    4 카드를 끌어 빈칸에 놓으면 자리가 바뀌어요. — Drag a card to an empty cell to
    move it.
    5 위쪽의 '홈'을 눌러 돌아가 보세요. → 어디에 있든 위쪽 경로로 돌아올 수
    있어요. — Click "Home" at the top to go back. → Wherever you are, the path at
    the top brings you back.
    6 **이제 둘러보세요** · **초안** — 떠오른 생각을 메모해 두고, 나눠서 할 일로
    키워요. · **캘린더** — 마감 있는 일을 날짜 위에 놓고 한 주, 한 달을 봐요. ·
    **아카이브** — 끝낸 일을 표지처럼 모아 두고 언제든 다시 펼쳐 봐요. / 더 알고
    싶을 땐 왼쪽의 도움말(?)을 눌러 보세요. / [시작하기] — **Have a look
    around** · **Drafts** — Jot down ideas and grow them into tasks. ·
    **Calendar** — Put dated work on days and see the week or month. ·
    **Archive** — Keep finished work like covers and open it again any time. /
    More in Guide (?) on the left. / [Start].
    Faded-card hint: 오래 손대지 않은 일은 이렇게 바래 보여요. — Work left
    untouched fades like this. Try-it buttons: [대신 보여 주세요] [건너뛰기] —
    [Show me] [Skip].
  - **Korean Guide button (user, 2026-11-20):** 도움말 (English stays Guide).
- **Names after board order 37 (user, 2026-11-20):** Node → **프로젝트 /
  Project** on screen. Scratch → **아이디어 / Idea** (not 메모: 메모 / Note is
  kept for the Grid Note of `2026-11-14-grid-note`), and the Inbox screen too
  becomes **아이디어** (English "Ideas" — proposal), replacing 초안 / Drafts; a
  screen named after what it holds, like a Notes app holding notes. Inside it the
  '후보' and '나누기' headers go as well (the first one, today 메모, stays and is
  renamed later); its first-entry guide refers to the columns by place. The
  Breakdown input reads "Add…" / "추가…". On first entering the deepest level a
  one-time tip says "가장 깊은 단계에 도달했어요. 여기서는 **프로젝트**는 만들
  수 없어요"; the dimmed "new 프로젝트" menu line keeps its one-line reason (the
  common rule). "프로젝트 2개" breaking onto two lines in the candidates column
  is fixed in the next pass (no unit, or a wider column).
- **First-visit guide v7 (user, 2026-11-20, after board order 38; replaces the
  structure and copy above where they differ):**
  - No "Show me" button: only Skip and the user's own action move a step.
  - Each try-it step first plays its demonstration **on the real screen, where
    the user then acts** (the moving pictures of version a, in version b's
    place), then waits for the user — not in a small window in a corner.
  - 1 welcome: **그리드에 오신 걸 환영해요** / 할 일을 분류하고 보기 쉽게 정리해
    보세요. (the user's line, 해요체), with an entrance motion.
  - 2 open a project: a pointer moves to the card again and again until the user
    clicks; the card opens with the entering motion; the breadcrumb that appears
    ("홈 › 사이트 개편") is pointed out with the next step, so nesting shows
    without being explained. Result: **잘했어요!** · 빈칸에 **프로젝트**와 **할
    일**을 놓을 수 있어요.
  - 3 add a task: try-it (version b) — "빈칸을 눌러 **할 일**을 추가해 보세요" →
    the user types a title and presses Enter → 잘했어요!
  - 4 menus (replaces dragging): "카드나 빈칸을 우클릭하면(카드는 오른쪽 위
    …도) 할 수 있는 일이 나와요" — the user opens one.
  - Dragging leaves the tour for a small tip bubble, like the faded-card tip.
  - 5 go home with the **sidebar Home button** (not the breadcrumb); no result
    sentence — it moves on at once.
  - 6 header "**아이디어**를 적어 두고 할 일로 키워 보세요" with [아이디어 써
    보기] · [나중에]; Calendar and Archive leave this window. 써 보기 opens the
    아이디어 screen's first-entry guide; 나중에 goes to 7.
- **Left-click quick add (user, 2026-11-20):** a left-click on an empty cell (or
  on its faint `+`) opens a title field in that cell; Enter creates the item
  there with no deadline or priority, the kind being the one that cell allows by
  default — a **프로젝트** on Home (default icon and colour), a **할 일** inside a
  project. Empty and Esc or a click outside leaves nothing; while a menu or
  dialog is open the first click only closes it; Enter during Korean IME
  composition does not save; Enter on a focused empty cell does the same. A
  right-click keeps the "여기에 새 프로젝트 · 여기에 새 할 일" menu (P2-1 of
  `2026-11-10-real-use-feedback`). It uses the existing create functions; app
  lane → For the control tower.
  - 7 after closing: no guide window again. What follows comes as small tip
    bubbles beside the thing (a hint, not more guide): the faded card; if 6 was
    "나중에", 아이디어 · 캘린더 · 아카이브 in the sidebar with "try it"; sidebar
    Favorites; 도움말(?) to see guides again; theme; account and backup; ⌘K.
    How many show and when is decided after seeing the board (proposal: one at
    a time, once each, three right after the tour, the rest when their moment
    comes). **Superseded:** grouped tips of "First-visit guide v8" and later.
  - Toast and status copy puts no particle right after a name the user typed
    (proposal from the same discussion, for the copy pass in `main`).
- **Built-in Nodes in the sidebar only (user, 2026-11-22):** 아이디어, 캘린더
  and 아카이브 leave the Grid: always in the sidebar, never placed on a Grid.
  This replaces the built-in cards of bundle 3 (the Grid card, dragging
  between the Grid and the sidebar, "Move to Grid" and "Add to sidebar"). In
  `main`, `hiddenFromGrid` becomes always true and `ensure_account()` stops
  placing them → For the control tower (DB lane and app lane).
- **Quick add details (user, 2026-11-22):** a task's title field grows as the
  user types, cell by cell up to 4 cells (the Bit footprint maximum,
  `2026-10-31-grid-bit-card-footprint`), stopping earlier at an occupied
  neighbour, past which the text scrolls inside it; a project's field stays one
  cell. The field shows a small "↵". The kind never depends on where in the Grid
  the click lands (Home → project, inside a project → task); items made without
  a chosen cell keep `main`'s auto placement (projects from the top left, tasks
  from the top right).
- **Deepest-level notice (user, 2026-11-22):** a centred dialog over a blurred
  screen, once: **더 이상 하위 프로젝트를 만들 수 없어요** / 너무 잘게 나누면
  오히려 시작하기 어려워요. 이곳에서는 **할 일**에만 집중해 보세요. (replaces the
  tip bubble of "Names after board order 37").
- **First-visit guide v8 (user, 2026-11-22, after board order 39; replaces v7
  where they differ):**
  - The breadcrumb shows only inside a project, as in `main` (v7 showed it
    throughout — a bug).
  - 1 **그리드에 오신 걸 환영해요** / 아이디어를 기록하고 할 일을 정리해 보세요.
  - 2 **프로젝트**를 열어 보세요. — any of the four demo projects can be
    opened (each has an inner Grid); the pointer demo uses one. Result:
    잘했어요! 빈칸에 하위 프로젝트와 할 일을 놓을 수 있어요.
  - 3 add: both gestures — 좌클릭으로 빠르게 할 일을 추가할 수 있어요 / 우클릭으로
    프로젝트도 추가할 수 있어요 / 바로 추가해 보세요 (the user's wording for now,
    discussed again after the board — **superseded** by v12–v13 copy below). Two versions on the board: show both, then
    Next, then try; or show both and try on the same screen. The title field has
    an **추가** button next to Skip; Skip becomes a quiet text button at the far
    left and 추가 the filled button at the right (users pressed Skip thinking it
    submitted). Any user input stops a running demonstration at once. 잘했어요!
    is a small bubble that moves on by itself after about a second.
  - 4 카드를 **우클릭**하거나 **…**를 눌러 메뉴를 열어 보세요. — the pointer demo
    goes to the `…` at the card's top right.
  - 5 '홈' 화면에서 더 알아볼까요? (pointer demo on the sidebar Home button).
  - The 아이디어 window (old 6) goes; 5 leads straight to the tips.
  - **Tips after the tour**, grouped by place, each group in order with one ×
    for the whole group:
    - Cards, beside the demo project (not far right): 카드를 드래그해서 옮길 수
      있어요 · 오래 손대지 않은 일은 점점 흐려져요 (both aging levels shown, one
      card each) · beside the task the user just added: 동그라미를 누르면 끝낸
      일이 돼요 · 할 일을 누르면 단계와 마감을 정할 수 있어요 (proposal wording,
      user-approved addition — **superseded** by the user's copy in "After
      board order 42" and "After board order 43").
    - Sidebar zones A–B, top to bottom: ⌘K — "Shortcut to everything" / 검색은
      시작일 뿐. 실행부터 정리까지 한 곳에서 끝내요 (the user's wording for now) ·
      아이디어 — 영감이 떠오르면 가볍게 적어두고 나중에 정리하세요 · 캘린더 —
      계획한 일들을 달력에 펼쳐두고 한눈에 관리하세요 · 아카이브 — 지나간 일과
      소중한 기록을 한곳에 모아 안전하게 보관하세요 (with "always in the sidebar")
      · Favorites — 자주 여는 프로젝트는 여기 즐겨찾기에 두세요.
    - Sidebar zone C: 테마 — 개성넘치는 테마들을 만나보세요 · 계정 — 계정 연동으로
      모든 데이터를 클라우드에 안전하게 백업하세요. The 도움말 tip goes.
  - **End:** a centred dialog over a blurred screen: **이제 모든 준비가
    끝났어요** / 그리드를 자유롭게 채워 보세요, one line with the `?` icon
    "도움말에서 이 안내와 기능별 안내를 다시 볼 수 있어요", and [시작하기] ·
    [아이디어부터 써 보기] (filled; opens the 아이디어 first-entry guide).
  - Dragging onto the breadcrumb: a one-time tip the first time the user drags
    a card inside a project — the breadcrumb lights as a drop target with
    "여기에 놓으면 위 단계로 옮겨져요".
  - Topic guides: the theme and backup guides go. The Guide list becomes 첫 방문
    안내 · 아이디어 · 캘린더 · 아카이브 · ⌘K + keyboard shortcuts. ⌘K gets a
    first-entry guide like 아이디어 · 캘린더 · 아카이브.
  - First-entry guides of 아이디어, 캘린더, 아카이브 and ⌘K are rebuilt in the v7
    pattern (the demonstration on the real screen, then the user tries it;
    columns named by place) with today's names (프로젝트 · 할 일 · 단계, no Pool,
    Korean words for Monthly · Restore · Pages · Tree where the UI has them).
- **After board order 40 (user, 2026-11-22):**
  - 아이디어 delete confirmation copy: 배치하지 않은 줄 12개가 사라져요 · 프로젝트
    후보 2개가 사라져요 · 할 일 후보 6개가 사라져요 (replaces 40-A's "4개를
    오른쪽에서 빼요"). The screen itself needs no "후보" label (the column and its
    group names stay as they are); the 아이디어 first-entry guide tells the user
    that what sits in that column are 후보. Settled again after the board —
    **settled** (user, 2026-11-22: "'후보' 문구 괜찮음"; the 후보 family of
    "Follow-ups decided the same day").
  - Quick add **draft (in-session only)** — *superseded 2026-11-24: no draft state ("Carried over…" in Open questions)*: a click outside with text left in
    the field keeps it in that cell as a faint dashed draft card; clicking it
    resumes typing. It lives in memory only (Zustand presentation state, gone on
    reload) — domain data never goes to browser storage (`CLAUDE.md` Rule 1).
    Esc with text, and dropping another item on a draft's cell, each ask first
    in a confirmation dialog before the draft is discarded. One draft per Grid;
    auto placement skips a draft's cell (proposal).
  - First-visit guide v9 (changes to v8):
    - 빈칸에 하위 **프로젝트**와 **할 일**을 놓을 수 있어요 (both nouns bold).
    - Step 3 on one screen with three separate bubbles shown at once — the
      click line, the right-click line (each demonstrated in its own cell,
      looping side by side) and **한 번 해보세요** — with no leading "·" mark.
      Right after 잘했어요!, the two task tips (동그라미 · 할 일 열기) show
      together beside the task just added, with one [다음] to step 4 (they no
      longer wait for the project to be reopened).
    - ⌘K tip: the Korean UI shows only 검색은 시작일 뿐. 실행부터 정리까지 한
      곳에서 끝내요; "Shortcut to everything" is the English line.
    - Sidebar tips in order: the search (⌘K) tip alone, ×; 아이디어 · 캘린더 ·
      아카이브 together, one × (no "셋은 늘 이 자리에 있어요"); Favorites, ×; 테마
      and 계정 together, each with its own ×; then the end dialog.
    - The end dialog mirrors the welcome dialog (same size, picture place and
      entrance motion; the picture becomes a filled Grid).
- **After board order 41 (user, 2026-11-22):**
  - Welcome buttons become [건너뛰기] · [둘러보기]; after 건너뛰기, a tip says the
    guide can be seen from 도움말 at the bottom left.
  - The two task tips (동그라미 · 할 일 열기) show without [다음] and move on by
    themselves (plain information); the 동그라미 tip no longer sits inside the
    task card.
  - Step 4 moves on by itself once the menu is opened, with 잘했어요!.
  - End dialog buttons: [시작하기] · [**아이디어** 써 보기]; its `?` mark is
    much smaller than the title and body. The welcome dialog's empty 50px is
    fixed once the end dialog is settled.
  - The 아이디어 guide line about 후보 is accepted.
  - Sidebar tips drop the feature names in every theme (Ink already shows them;
    Default shows them in the pointer name bubble of bundle 3).
- **Follow-ups decided the same day (user, 2026-11-22; items not mentioned
  follow the session's proposals):**
  - Deleting an idea need not keep or mention text being typed or edited in
    its rows: the "unsaved text" line leaves the delete dialog (confirmed by
    the user, 2026-11-24; SPEC line 684 changes → For the control tower).
  - 40-A's "오른쪽에서 빼기" family is reworded with 후보 ("후보에서 빼기", "여기에
    놓으면 후보에서 빠져요", Trash "후보로 보낸 줄도 평범한 줄로 돌아와요").
  - Draft look (*superseded 2026-11-24: no draft state*): three versions drawn side by side — ⓐ the dashed card with a
    pencil and the word 초안, ⓑ the folded title field itself, ⓒ a pale
    note-paper tint (proposal ⓑ). The first time a draft is left, a one-time
    tip beside it: **초안은 곧 사라져요. 서둘러 저장하세요** (the user's line; the
    board notes the alternative "초안은 창을 닫으면 사라져요. 잊기 전에
    저장하세요", since a draft goes on reload or close, not on a timer).
  - Task tips show about 3 seconds each and pause while the pointer is on them.
  - End dialog: the help line goes; only a small `?` remains, and pointing at
    it or focusing it shows the bubble "사이드바에서 가이드를 다시 열어보세요".
  - While a tip bubble is showing, the sidebar's pointer name bubbles do not
    appear; they return when the tip closes.
  - Feature guides (아이디어 · 캘린더 · 아카이브 · ⌘K) are rebuilt on four rules:
    one full round per feature (put in → handle → see the result); show what
    the feature exists for, leave menus, shortcuts and rare cases to explore;
    the start card says what you will do there (not what it is — the sidebar
    tip did that) and differs per feature; the first-visit guide's tone. Steps:
    - 아이디어: try — write an idea · split it into rows · send rows to 후보
      (프로젝트 / 할 일) · place a 후보 on the cell map; show — when every row has
      a place the idea moves to the finished ideas.
    - 캘린더: try — drag from the left list onto a day · move to another day ·
      drag back to the list to clear the date · switch to the month; show — a
      step with a time shows under its task on that day.
    - 아카이브: show first — how things arrive (a project's menu "아카이브로");
      try — open a cover and read · see the structure (tree) · restore; show —
      covers / list switch.
    - ⌘K: try — find · open with ↵ · Tab to "add a task" and pick its project;
      show — "?" lists shortcuts and commands.
- **After board order 42 (user, 2026-11-22; items not mentioned follow the
  session's proposals):**
  - First-visit guide v11: a transition motion from the welcome dialog into
    step 2. Step 3: the right-click bubble moves to the right (that cell's menu
    opens to the left so they do not overlap); the 한 번 해보세요 bubble appears
    a little after the two demonstrations start. Task tips read 여기를 누르면
    **할 일**이 완료돼요 · 카드를 열어 단계와 마감일을 설정해보세요. The 아카이브
    sidebar tip is the same height as the other two (a smaller × if that is the
    cause). Breadcrumb drag tip: 여기에 놓으면 상위 프로젝트로 이동해요. The end
    dialog's `?` bubble names the button: 사이드바의 도움말에서 안내를 다시 볼 수
    있어요; the minimum text height goes so the welcome and end dialogs match
    with no empty band; the end picture's demo names are Korean in the Korean
    UI.
  - ⌘K's name in the Guide list: **커맨드 런처** (the user's choice; the session
    noted it is developer wording against "Everyday names on screen" and that
    the sidebar button is already 검색 — alternative 빠른 실행; settled after the
    board — **superseded**: 런처 everywhere, "After board order 43").
  - Quick add draft (*superseded 2026-11-24: no draft state*): look **ⓐ** (dashed card, pencil and 초안). Once a draft is
    left, it shows a trash button; pressing it asks first like Esc. The first-
    draft tip sits to the left of the draft. The Trash line "후보로 보낸 줄도
    평범한 줄로 돌아와요" goes (too much). "오른쪽으로 옮기는 중…" becomes
    "후보로 옮기는 중…". The three other themes get the draft in their stage 2.
  - The 아카이브 guide's first step uses the latest Grid screen.
- **After board order 43 (user, 2026-11-23; items not mentioned follow the
  session's proposals):**
  - ⌘K is named **런처** / Launcher everywhere on screen (the sidebar button's
    name and name bubble, the Ink label, tips, the Guide list, its feature
    guide); the Guide list row uses the magnifier icon. Search tip: **런처로
    찾고, 추가하고, 바로 실행하세요**. (Replaces 커맨드 런처 and the earlier ⌘K
    tip lines.)
  - Draft trash confirmation (*superseded 2026-11-24*): [취소] keeps the draft as it was (Esc's
    confirmation keeps [계속 쓰기] → back to the field).
  - First-visit guide v12, step 3 split into three screens, each with its own
    demonstration, in this order (progress stays "3 / 5" with three small dots):
    right-click — 우클릭으로 프로젝트와 할 일을 추가할 수 있어요 · click —
    빈칸을 클릭하면 할 일을 바로 입력할 수 있어요 · try — 위 영역을 클릭해 첫
    항목을 만들어 보세요 (the bubble sits below the try area). Making a task: no
    잘했어요!, the two task tips, then on. Making a project: 잘했어요! only, then
    on. The circle tip reads **왼쪽 동그라미**를 누르면 **할 일**이 완료돼요, and a
    lime ring spreads around the circle two or three times then stays thin while
    the tip shows (ring only under reduced motion; the user's first idea, a
    continuous sparkle, was weighed against this).
  - Step 4 is a demonstration only: 카드를 우클릭하거나 오른쪽 위 **…**를 누르면
    메뉴를 열 수 있어요, then [다음] (no try).
  - Home tips: the faded-card tip sits right below the drag tip.
  - Favorites tip: 자주 여는 프로젝트는 즐겨찾기에 고정해 두세요.
  - The 테마 · 계정 tip group gains a tip on the `?` button: 도움말에서 기능별
    안내와 단축키를 한눈에 확인하세요. The end dialog loses its `?`; its layout is
    tidied without it.
- **After board order 44 (user, 2026-11-24; items not mentioned follow the
  session's proposals):**
  - Step 3's demo and try area shrinks from 4×2 to 3×2 cells and moves one
    column left, so the item made there sits near step 4's demonstration;
    step 4's area is sized with it and its bubble sits close to it.
  - The click line reads 빈칸을 클릭하면 **할 일**을 빠르게 추가할 수 있어요;
    **프로젝트** and **할 일** are bold in every step-3 line; step 4 bolds
    **우클릭** and **오른쪽 위 …**. Default's circle highlight is stronger.
  - **Rule for `main`:** making a task in step 3 never shows 잘했어요! (the two
    task tips follow); making a project shows 잘했어요! only. The board's
    occasional 잘했어요! after a task is a bug, not a variant.
  - From step 2's [다음] on, the breadcrumb is hidden (user, 2026-11-24): in
    the app it is hidden by default on a Node's Grid and shows only for 3
    seconds after entering, on hover or focus of Home or the breadcrumb, and
    during a drag (SPEC "Breadcrumb reveal and Home button"). The session's
    proposal to keep it dimmed was wrong and is withdrawn. The tour keeps it
    shown while step 2 points at it, and the drag tip shows it while dragging,
    as the app does.
  - The drag tip closes once the user moves a card. The faded example card moves
    just below 사이트 개편, with its tip right at its left.
  - 아카이브 tip: 지나간 일과 기록을 한곳에 모아 안전하게 보관하세요. The 테마 ·
    도움말 · 계정 tips close with one ×.
  - End dialog: a small "추천해요" label on [**아이디어** 써 보기]. [시작하기] goes
    Home and shows two bubbles together, each with its own × (user,
    2026-11-24): at the sidebar `+` — 가볍게
    아이디어부터 적어볼까요? — and at 도움말 — 안내는 도움말에서 언제든 다시 볼 수
    있어요.
  - The welcome dialog's exit motion (on 둘러보기) applies whenever a start
    dialog closes: skip, start, and the feature guides' start cards.
  - Inside the tour the launcher's name bubble reads "런처 ⌘K"; the feature
    guides open on the latest screens.
- **First-visit guide settled (user, 2026-11-24, board order 45 = v13 plus the
  fixes below; no further board check):**
  - Skipping at the welcome dialog also shows the 가볍게 아이디어부터 적어볼까요?
    bubble at the sidebar `+`, with the 도움말 bubble, each with its own ×
    (the same pair as after [시작하기]).
  - **No full stop inside any bubble** (tour steps, tips, feature guides);
    where a bubble holds two sentences they go on two lines.
  - The faded example cards stay where v13 put them — 여행 at F5 and 캠핑 at G5,
    two rows below 사이트 개편, with 습관 앱 at F4 (user, 2026-11-24: "F4/F5"
    meant v13's placement; the session first misread it as F4 and corrected the
    board in v14).
  - Theme tip: **테마를 바꿔보세요** (replaces 개성넘치는 테마들을 만나보세요).
  - Inside the tour, Korean demo names are Korean (as on the Grid screen v23),
    and the Grid screen's launcher name bubble reads "런처 ⌘K".
  - The board is a visual reference only: `main` does not reuse board code (as
    `CLAUDE.md` References already says).

## Open questions

- **Carried over at the session handoff (2026-11-24) — not settled yet:**
  - Feature guides (아이디어 · 캘린더 · 아카이브 · 런처, board order 42-C `g42`):
    the user reviews them first in the next session.
  - A visible "+ 새 아이디어" entry on the 아이디어 screen (today a new idea can
    only be made from the launcher or the sidebar `+`; the 아이디어 guide's first
    step has to use the launcher for that reason) — proposal, no answer yet.
  - The name of the 아이디어 screen's first column header (now "아이디어"); the
    user will rename it.
  - The first-draft tip: dropped (user, 2026-11-24: drafts need no guide). Its
    copy question goes with it.
  - **Settled (user, 2026-11-24):** screen copy never uses 그리드 as a common noun
    for a project's inner board (it says 칸 or 화면; 그리드 is the product name);
    toasts and notices put no particle right after a name the user typed (the
    particle goes on a fixed word: "'사이트 개편' 프로젝트를 만들었어요"); auto
    placement treats a cell holding a draft as taken (moot — no draft state,
    see below); English pairs (Ideas · Idea · Candidates · Launcher and every English
    line the workers wrote) are not settled copy — `main`'s translation step
    settles them (`2026-11-17-korean-first`).
  - **Settled (user, 2026-11-24):** a project's default icon is a new small 2×2
    cells glyph drawn in the Default icon style (neutral for any project, and it
    shows "it opens into cells"); default colours rotate through the palette so
    quick-added projects differ. The create dialog's default changes from
    "Folder".
  - Esc confirmation on the quick-add field: [취소] · [지우기] (user, 2026-11-24;
    replaces [계속 쓰기]).
  - **No draft state — settled (user, 2026-11-24, the session's proposal):** the
    user questioned the draft (a reload should not lose the text — localStorage
    is barred by `CLAUDE.md` Rule 1 for domain data; drafts would come from
    accidents; the user comes back soon; no guide is needed) and leaned to
    database drafts; the session's proposal was accepted instead: a click
    outside with text in the quick-add field **creates the item** (optimistic,
    with the usual Undo toast); Esc with text asks first ([취소] · [지우기]); a
    failed save keeps the text in the field (offline reaches no database
    either way). This **removes** the draft decisions — the in-session draft,
    look ⓐ, its trash button, the drop confirmation, the first-draft tip and the
    auto-placement rule (board orders 41–44 drew them; those scenes are now
    superseded).
  - Demo seed names that are English in the seed itself (Photography, Frontend,
    Lisbon, …) stay English in the Korean UI unless the seed changes (`main`).

- Completion rule — **decided (user, 2026-11-18):** a Node is complete when every
  Node and Bit directly in its own Grid is complete and there is at least one
  (today: all its direct Bits, sub-Nodes ignored). A direct sub-Node counts as
  complete by the same rule, so completion reaches every depth. It matches the
  progress count (direct Nodes and Bits). SCHEMA change → control tower. Until
  2026-11-18 this stood here only as a proposal, with no recorded decision.
  Completion is computed, never set by hand, and has nothing to do with
  deadlines. An empty Node is not counted: neither complete nor incomplete, and
  left out of its parent's completion and progress count (user, 2026-11-19).
  Level 0 Nodes never complete, as SCHEMA says (permanent domains; user,
  2026-11-19).
- Suggest archiving a Node when it becomes complete (no such feature today): with R18.
- Idea (user, 2026-11-13): a view option that shows only Stagnant and Neglected
  items. Open: a filter on one Grid (others dimmed, places kept) or a list across
  the account; aging is computed at render time, so either is client-only.

- Trash view options by kind (user idea, 2026-11-16; held by the user the same
  day): not now. Trash empties itself after 30 days and search reaches every
  depth, so look again after real use; if it comes back, only All · Node · Bit ·
  Scratch (Chunks are never in Trash on their own — SCHEMA: no Chunk soft
  delete — and "from Archive" is an origin, not a kind).

- Korean first (user, 2026-11-17): both Korean text display and Korean UI copy
  are wanted → topic `2026-11-17-korean-first`.
- Wide windows (answered 2026-11-17, "Account, state screens and first visit, bundle 10"; kept for history): the Grid is 18×9 at every size;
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
- Sidebar zone B (user, 2026-11-16): the Favorites part shows up to 4
  Favorites besides the 0–3 system slots (7 entries at most, then the drawer),
  replacing "at most 5 entries in all" in `2026-11-10-real-use-feedback/DECISION.md`
  "Sidebar zone B" and R6. Main's color-theme name "GridDO" becomes "Grid".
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
- Trash restore beside an archived parent (user, 2026-11-16, "Trash, bundle 9"):
  main's restore rejects an item whose parent is archived (`parent_inactive`);
  the decision restores it inside Archive beside the parent. DB lane (restore
  functions), expand rule.
- Steps on screen (user, 2026-11-16, "Copy"): `main` shows "chunks" in the search
  overlay placeholder (`search-overlay.tsx:120`, `:129`) and may show the label
  "Chunk" in write-failure text (`supabase-store.ts:507`, `:646`); these become
  "step". R19's placeholder in `2026-11-10-real-use-feedback` is replaced. Code
  and data names stay Chunk unless the open rename question decides otherwise.
- Error-boundary and not-found screens (user, 2026-11-17, bundle 10): `main` has
  neither (`src/app/` has no `error.tsx` or `not-found.tsx`); both use the state
  screen frame. App lane.
- Retro-mac stage 2 (user, 2026-11-17): retro-mac v8 changed structure (menu bar
  as navigation, overlapping windows, no pointer response), so "Opus fills the
  other screens from the stage 1 look" does not hold for it. Before stage 2: a
  read-only check that the menu bar and windows fit one component tree
  (Architecture Rule 8) with CSS and optional parts, and how the card `…` entry
  (shown on pointer or focus, a fixed behaviour) appears without pointer
  response; then a retro-mac idiom table with shared parts and the gaps (Archive
  in the Go menu, the built-in card, the Home screen).
  Who (user, 2026-11-17): the read-only check by an Opus worker of the mockup
  session; the idiom table, shared parts and gaps by the Fable session that made
  v8 (its fonts, art scripts and rejected paths are its context); if Fable's
  limit or context is a problem, that session first writes a one-page retro-mac
  language handoff and an Opus session continues from it.
- Guide button, Share link, Korean fonts and the reveal of demo Nodes after the
  first-visit guide (user, 2026-11-17, bundle 10): app lane; demo reveal is
  display only.
- Backup stale copy (user, 2026-11-17, bundle 10 v2): `main`'s yellow status
  "No backup check in over 7 days. Latest backup: <time>" becomes "No backup
  check in over 7 days" (`src/lib/copy/feedback.ts`, backup status block).
- Architecture Rule 8 amendment (user, 2026-11-17): add that code may read a
  listed theme presentation setting (first: the path presentation — collapsed
  breadcrumb or retro-mac's always-visible parent windows, which also take
  breadcrumb drops), never a theme id; the list is kept in `DESIGN_TOKENS.md`.
  `CLAUDE.md` Architecture Rule 8 changes.
- Inbox renamed "Drafts" in the English UI and "초안" in Korean (user,
  2026-11-19): every user-facing "Inbox" (sidebar, built-in card, menus, Cmd+K,
  toasts, guides, SPEC copy) changes; `systemRole: 'inbox'` and code names stay.
- Aging pause (user, 2026-11-19): a Bit with a future deadline does not age
  (`src/lib/utils/aging.ts` reads only `mtime` today); SCHEMA "Aging" changes.
- Everyday names on screen (user, 2026-11-20): Node → 프로젝트 / Project, Bit →
  할 일 / Task, Chunk → 단계 / Step, Scratch → 아이디어 / Idea, and the Inbox
  screen → 아이디어 / Ideas (replacing the "Drafts" / "초안" line above); every
  user-facing string changes (SPEC copy, toasts, menus, Cmd+K, guides); data,
  code and SQL names stay. Inbox panel titles (Explorer, 후보, 나누기) and the
  Calendar Pool title go.
- Left-click quick add on an empty cell (user, 2026-11-20): app lane, existing
  create functions; with it edit mode's empty-cell `+` goes (P2-1).
- Built-in Nodes sidebar-only (user, 2026-11-22): `hiddenFromGrid` always true
  and `ensure_account()` no longer places 아이디어 (Inbox) and 아카이브 on Home
  (DB lane); the built-in card, Grid ↔ sidebar dragging and the "Move to Grid" /
  "Add to sidebar" items go (app lane). SCHEMA `hiddenFromGrid` and SPEC change.
- Quick add title field grows up to 4 cells for a task (user, 2026-11-22), with
  a "↵" mark; deepest-level notice dialog; first-visit guide v8 and its tips
  (app lane).
- Idea delete dialog (user, 2026-11-22): the line about discarding the unsaved
  Add draft or open editor goes (SPEC "Either entry opens one confirmation
  dialog…" changes); its count lines read 배치하지 않은 줄 · 프로젝트 후보 · 할 일
  후보 N개가 사라져요.
- Quick add draft (user, 2026-11-22) — **superseded 2026-11-24**: no draft
  state; a click outside with text creates the item (Undo toast), Esc with text
  asks first (app lane).
- ⌘K / Search renamed 런처 / Launcher on screen (user, 2026-11-23): the sidebar
  button, its name bubble, Cmd+K copy that names the feature, guides (app lane).
- Project default icon (user, 2026-11-24): a new 2×2 cells glyph and rotating
  default colours (create dialog and quick add); no particle right after a
  user-typed name in toasts and notices (copy pass).
