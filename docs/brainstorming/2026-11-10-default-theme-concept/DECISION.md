# Default Theme Concept and FE/Visual Mockup

## Metadata

- Created: 2026-11-12
- Readiness: draft (mockup closed 2026-12-12; promoted phase by phase through `/craft-docs`)
- Source: `/Users/jwk/Documents/docs/plans/2026-11-12-fe-visual-mockup-handoff.md`
- Board: `/Users/jwk/Documents/grid-theme-board` (outside the repo), card sheet `#/cards/<theme>/v<n>`
- Boards in Git (user, 2026-12-12): both boards are in the private repository
  `jwk26/grid-final-board` — the final board on `main` at
  `d32fc5f19ff1b80313596faf9337f30caa3cab13` (routes `#/<screen>/<theme>/<state>`,
  `retro.html#/…`, `neu.html#/…`, `clay.html#/…`), the old versioned board with
  `ORDERS.md` and `PROGRESS.md` on branch `theme-board` at
  `ced637dd35d5439a2cf743ed9ecd8caae40f7ec9`. Cite them by repository,
  commit and route or file, never by folder path or port.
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
- **Amended (user, 2026-12-12, round-2 sheet item 6): urgent cards blink twice
  when the Grid opens, and no more** — the repeat every 30 s is dropped. It
  broke `PLANNING_STANDARD.md` §6 (no repeated blink or pulse as ambient
  status) and risked the accessibility rule that automatic blinking longer
  than five seconds needs a way to stop it. The deadline stays visible through
  the card's colour and badge.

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
  of its own. ~~Undo is in the toast ("Created 'Send the NDA' · Undo").~~
  The "Created" toast has no Undo (user, 2026-12-24,
  `2026-11-10-real-use-feedback` "Visual stage bundle 3").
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
- **Changed (user, 2026-12-27, Phase 68 Task 315):** the parent's deadline leaves that row. A line above the
  title has the project's icon, its name and its deadline ("1월 10일 마감"); the row keeps what is the
  task's own, without the divider. From Task 322 the icon and the name are one chip, and the deadline reads
  "프로젝트 마감 1월 10일" (real-use DECISION, "After the look at the task window").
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
  "Folder"; Box is only the fallback for an unknown name). (Replaced 2026-11-24,
  user: a new 2×2 cells glyph is the default, "Project default icon" below; it
  joins the 37, and Folder keeps its place among them.)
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
  - Replaced for retro-mac (user, 2026-12-07, `2026-11-17-korean-first`
    "Retro-mac review ⑤-나", question 7 = A): retro-mac draws its own 37
    pixel icons (14 from its kit + 25 drawn by board orders 53-RI · 53-RJ,
    `grid-final-board/retro.html#/kit/icons`), one per icon slot. Ink,
    neumorphism and claymorphism still use the 37 Lucide icons styled per
    theme. Found the same day: the final board (`grid-final-board`) still
    draws Default's icons from the older 14 drawings plus Lucide, not the 37
    accepted here — to be ported (handoff 18 §9).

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
- **Dark mode after the launch (user, 2026-12-12, "좋아 이렇게 진행하자" on
  the session's proposal):** after all five themes' light mode was finished
  on the final board (claymorphism closed 12-11), the user weighed the
  remaining mockup work against `main`, untouched since 2026-11-11, and moved
  **dark mode × 5 to after the link is published**. Until then:
  - The launch ships the new look in **light mode only**: the dark switch in
    Appearance is hidden and a system dark preference still shows light
    (`main`'s current per-theme dark values would not match the new look).
  - The documents stage keeps dark mode cheap to add later: the token table
    names semantic tokens with light values for every theme and leaves the
    dark column empty, so dark mode becomes a value pass, not a redesign.
  - The mockup ends here; the next step is the documents stage
    (`/craft-docs` in a new session, handoff 23), kept to what the launch
    needs.
  - **Every phase until the link (user, 2026-12-13, Phase 55 Task 269):**
    the deferral binds every phase planned or run before the link is
    published, Phases 55 and 56 and every later phase alike: no phase
    designs, finishes or checks a dark look, and every visual check, the
    user's and the agent's, runs in light only. Dark mode × 5 is planned as
    its own work after the link. Recorded as the standing rule in
    PLANNING_STANDARD §5.2 "Dark mode until the link".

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
  day, which removes the time pill (no All day button any more: a date without a
  time is all day, user, 2026-12-24, `2026-11-10-real-use-feedback` "Visual stage
  bundle 4"); priority High · Mid · Low · None all shown;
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
  the whole and archive or trash the rest. (Phase 69 builds this; a Node archived on its
  own stays in the Archive when its parent goes to Trash or is deleted for good, and goes to
  Home, alone, when its parent is in the Archive too, user, 2026-12-26: `2026-11-10-real-use-feedback` "Trash and Archive, a DB phase of its own".)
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
  **Replaced (user, 2027-01-01): they come back staged** (real-use DECISION
  "Visual stage bundle 9").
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
  **Amended 2026-12-08 (user):** the Grid view's depth labels became column
  heads, cards fold (모두 접기 toggle), a folded parent's child card moves up
  beside its head, "Read-only" left the header, and the head pills join the
  top bar — see korean-first DECISION "Neumorphism review ⑥-다", items B-1 to
  "Fourth pass" (drawn on the Default board first, then every theme).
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
  the group without a time (since 2027-01-01 in that group's fixed order: user,
  `2026-11-10-real-use-feedback` "Visual stage bundle 7"). The deadline text changes after the drop, not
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
  a Node is searched and picked (the parent picker's list). (The `[Parent:]`
  chip is replaced: the empty input asks, user, 2026-12-24, Task 293.) After a chip the list
  shows what Enter will do and "More options… ⌘↵".
- "short", "?" and "guide" find Keyboard shortcuts and Show welcome guide, in
  the Actions group; "?" is shown as a key chip on its row.
- Ink rows show a kind mark instead of the Node icon (Node square, Bit circle,
  step ↳, Scratch note).
- **Parent picker:** the list opens inside the dialog under the Parent field
  (not a floating panel); the dialog body scrolls when it grows. Recent Nodes
  (3) show only on the empty first level; → goes into a Node that has Nodes
  (›), ← comes back with focus on that Node; the current parent is marked
  "✓ Current" (now a tag, 현재, beside its name: user, 2026-12-24,
  `2026-11-10-real-use-feedback` "Visual stage bundle 4"). Esc after Change
  closes the list and returns to the one-line parent.
- **Create dialog:** opened from a Calendar day, the deadline is that day (all
  day) and focus is in the Parent field. Esc after typing asks "Discard this
  Bit? / What you typed will be lost." with Keep editing (focused) · Discard.
  (Which other ways out ask, an edit window, and 취소 in place of Keep editing:
  user, 2026-12-24, `2026-11-10-real-use-feedback` "Visual stage bundle 4".)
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
  slots (always three since 2026-11-22, "Built-in Nodes in the sidebar only"); the Favorites part shows up to **5** Favorites, whatever the system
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
    height so a tag does not move it (board sidebar v5). The pointer's "Use"
    tag is dropped (user, 2026-12-04, copy review ②-나 — the lifted preview
    already says it can be chosen); "In use" (사용 중) stays.
  - Appearance previews are cropped at 80% of real size, the same scale for
    every theme (at 100% Ink's 212px sidebar fills about 60% of a preview and
    shows a card and a half); a smaller window narrows the crop, not the scale
    (user, 2026-11-16; board order 25).
  - A Node dropped on a full Favorites part goes to its last visible slot, and
    the Favorite that was there moves to the front of the drawer; while it is
    dragged, the drawer button already shows the one pushed out (user,
    2026-11-16; board order 25). **Replaced (user, 2026-12-26): it stays where it
    is dropped, and the lowest of the five goes to the front of the drawer**
    (`2026-11-10-real-use-feedback` "Visual stage bundle 6"); the drawer button
    still shows it ahead.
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
  Open · Undo and the 6-second line timer. ~~Other cell: "— its old cell was taken,
  so it went to the nearest free one".~~ (Not told any more, and each toast is one sentence: user,
  2026-12-29, `2026-11-10-real-use-feedback` "Visual stage bundle 8".) Inner restore: "— Taxes 2024 and Receipts
  came back too", and the remaining siblings become top-level items in the list.
  To Archive / to Inbox as their own toasts. Undo shows "Undoing…" and puts the
  item back in Trash.
- **An item trashed earlier on its own** stays in its parent's tree as a faded
  row "Deleted earlier · Nd left"; restoring the parent does not bring it back
  (as main does today); its own Restore brings it back with the parent.
- **An item whose parent is in Archive** is restored beside the parent, inside
  Archive (a Bit cannot go to Home). ~~Main rejects this today (`parent_inactive`)
  → For the control tower.~~ (Corrected 2026-12-26: main does it already. The item goes
  into its parent, in the Archive, a Node as well as a Bit; user, 2026-12-26.)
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
  **Settled (user, 2026-12-14; `2026-11-17-korean-first` "English copy
  follows the Korean"):** the English name of the 아이디어 screen is Ideas,
  and the theme dialog stays Appearance in English (테마 in Korean).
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
    group names stay as they are; *the three lines go, user, 2027-01-01,
    since nothing is lost any more*); the 아이디어 first-entry guide tells the user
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
  - A visible "+ 새 아이디어" entry on the 아이디어 screen — **settled: none**
    (user, 2026-11-24: the sidebar `+` sits right to the left of the idea list,
    which is enough). The 아이디어 guide's first step uses the sidebar `+`; adding
    an idea from the launcher is taught in the 런처 guide.
  - **Feature guides rebuilt on the settled first-visit guide (user,
    2026-11-24):** the g42 guides were made before the first-visit guide was
    settled; all four are rebuilt taking its tone, motion, layout and UI as the
    reference. 아이디어 start (the user's copy): title **큰 아이디어를 작은 할
    일들로 나눠 봐요**, body 생각 하나를 여러 할 일로 나누고, 후보를 거쳐
    프로젝트에 넣는 전체적인 흐름을 익혀 보세요; no 1–5 step list; it should
    feel like the welcome dialog; buttons [건너뛰기] · [시작하기].
    Accepted the same day ("ok" to the session's proposal; board order 47,
    `g47`): the start dialog uses the welcome dialog's frame (picture area,
    title, one line, buttons at the right, the same entrance and exit
    motion); step bubbles follow v14 ("n / N", dots for screens within a step,
    a quiet 건너뛰기 at the left, a button at the right only when needed);
    watch-only steps play their demonstration and wait for [다음]; no end
    dialog — the last result stays on screen as the overlay lifts; each guide
    carries **one thing the user made** through the whole round (a new idea
    and its one row; the card the user put on a date; …). Steps: 아이디어 — write
    an idea with the sidebar `+` · add one row · send it to the 할 일 candidates
    · place it on a project · finish the idea; 캘린더 — give a date · move it ·
    clear it · a step with a time (watch) · the month; 아카이브 — how projects
    arrive (watch) · open a cover · see the tree · covers or a list (watch) ·
    restore (moved last); 런처 — find and open · write an idea · add a task ·
    `?` for shortcuts (watch). Other start titles and the step lines are the
    session's proposals, corrected by the user on the board.
  - **아이디어 guide v2 after the g47 review (user, 2026-11-24; board order
    48, `g48`; replaces the 아이디어 steps above):** a real-use review found the
    empty-start round confusing (nothing to go on, the new idea hidden under
    the blur) and too hard. The guide now teaches the screen's **areas and their
    order** with seeded examples, widening the focus area by area: start (body
    changed by the user: 생각을 후보로 나누고, 프로젝트에 넣는 전체적인 흐름을
    익혀 보세요) · the sidebar `+` notice only (auto) · idea list + rows with
    seeded ideas the user may switch freely · the Add field (the user's line,
    no demonstration, a per-idea placeholder; the new row gets the settled NEW
    tag and focus, then 잘했어요 and auto) · rows → the right area lit with a
    "배치 후보" label ([다음]; one name for the area, its items are 후보) · the
    candidate area (auto) · a drag demonstration, then the user stages a row ·
    candidates + Explorer ([다음], then two auto lines) · the user places a
    candidate: column drop or onto a project; Home refuses 할 일 and Level 3
    refuses 프로젝트, shown on the whole column in red with the reason beside it
    while hovering (Level 3's reason matches the deepest-level notice); the
    confirmation dialog gets no bubble · a bubble on the placed card explains
    NEW and ↶ ([다음]) · completion shown as a watch step on a seeded idea whose
    rows are all placed (Move to Trash · Keep as done, as decided 2026-11-15) ·
    an end dialog mirroring the start. For all four guides: a replay button
    (lucide rotate-ccw) in every bubble; an end dialog (the session's copy);
    the area outside the focus is dimmed lightly, not blurred; the board's own
    panels start hidden; in the Korean guides the controls a bubble names show
    Korean labels (drafts, settled on the final board). Auto-advancing bubbles
    are one-line bridges, stay 2.5–4 s by length and pause under the pointer.
  - **Under discussion (user, 2026-11-26) — not settled; the g48 review
    reopens the guides' structure and copy.** A second real-use review of
    `g48` (the user's report up to step 3/5, with a friend's comments): the
    friend could not tell 프로젝트 from 할 일 ("why split further? how is this
    different from a todo app?"); the user agrees and wants to settle, before
    any more fixes, **what the first-visit guide shows and what the 아이디어
    guide shows**, including where 프로젝트 and 할 일 are defined (the user
    leans to the first-visit guide; the 아이디어 guide cannot drop it
    entirely). The report's points, held until that is settled: replay only on
    bubbles with a demonstration; 건너뛰기 only on the start dialog; start body
    with **후보** and **프로젝트** bold; step 1 waits for a click on the sidebar
    `+` (ring and a spreading pulse, plus [다음]), then focuses 아이디어 추가 in
    the `+` menu; step 2 focuses the idea list first (only ideas that have rows;
    "아이디어를 하나 골라보세요"; moves on when one is picked, or [다음]), then
    widens from the selected idea's header down to its rows ("줄은 고른
    아이디어를 잘게 나눈 세부 항목들이에요", the bubble near the rows), then the
    Add field with focus and a blinking caret (the friend did not know it was
    typeable and the add button looked disabled), and 잘했어요 lingers longer;
    step 3 focuses the user's new row and the candidate area ("줄을 오른쪽으로
    옮기면 정리할 후보가 돼요 / 아이디어를 바로 실행할 항목과 큰 묶음으로
    골라내는 자리예요", bubble under the row), then the 프로젝트 well and the
    할 일 well in turn, with copy on why to split and how to choose (the
    report's drafts: "프로젝트는 안에 챙길 단계가 여러 개인 큰 묶음이에요 /
    무거운 일을 작은 조각으로 나누며 시작할 수 있어요" and "바로 할 수 있으면
    할 일이에요").
    - **Answers so far (user, 2026-11-26):** (1) Grid's core is turning a
      vague idea into the smallest doable units so the easy steps can be
      finished first — the original PRD's intent ("where to start", "lists
      too scary to check"); laying everything out on one page is the UX, not
      the core. (2) No forced rule for 프로젝트 vs 할 일 — the same item can be
      either for different people; the expected flow is to keep it a 할 일 and
      switch it to a 프로젝트 easily when there is still much to split (the
      existing "프로젝트로 올리기"; SCHEMA Hook 9: each 단계 becomes a 할 일 in
      the new 프로젝트). (3) After [둘러보기], the first-visit guide explains
      the service itself, even if the guide gets longer. (5) The first-visit
      guide's 프로젝트 / 할 일 and the 아이디어 guide's splitting into rows must
      connect: the 아이디어 guide ends by placing candidates in the Explorer as
      프로젝트 / 할 일.
    - **Direction (user, 2026-11-26, the session's framing):** the guides
      teach one **ladder**, not a classification rule: a vague thought →
      rows (아이디어) → a 할 일 → 단계 inside it when it is big → **프로젝트로
      올리기** when the 단계 grow many (they become its 할 일) → 할 일 and 단계
      again inside. "Why split" is Grid's reason to exist; "할 일 or
      프로젝트?" needs no answer up front — keep it a 할 일 and let it grow.
      The first-visit guide takes form **(C)**: after [둘러보기], a few story
      cards in the welcome dialog's frame tell *why* (pictures, short), then
      the hands-on steps on the Grid teach the upper rungs (할 일 · 단계 ·
      프로젝트); the 아이디어 guide teaches the lower rungs (thought → rows →
      candidates → placed as 프로젝트 / 할 일). Copy and step list not settled.
    - **After the sketch (user, 2026-11-26; `grid-guide-sketch/welcome-c.html`):**
      the welcome dialog keeps its line 아이디어를 기록하고 할 일을 정리해
      보세요. Promotion is **not the main road**: 프로젝트 and 할 일 are both made
      directly (아이디어 rows staged and placed, sidebar `+`, launcher, left /
      right click on an empty cell); "단계가 많아지면 프로젝트로 올린다" is true
      and will happen often, but the guides must not tell the story as if
      projects mostly come from promoted tasks.
    - **Answers A–F (user, 2026-11-26):** A — three story cards (why it
      is needed must be told): ① the raw idea reads **이사 준비** (not "이사
      준비…?") and its picture looks like a raw idea; ② keeps the 아이디어 →
      할 일 → 단계 flow (the word **아이디어**, not 생각), shows the idea
      branching into **할 일 and 프로젝트**, and shows a 할 일 with its 단계
      being raised to a 프로젝트; its copy changes (the user likes "손댈 수 있는
      일은 할 일로"; how to say what a 프로젝트 is stays open); 건너뛰기 stays on
      the story cards. B — **(라)**: one line that gives a basis plus a small
      line that it can change later ("헷갈리면 할 일로 두고 나중에 올려도
      돼요"), the same in both guides. C — show a 할 일 that already has 단계,
      and the user **checks** one (the 단계 is not typed). D — the menu
      demonstration names "프로젝트로 올리기" in one line; no result shown. E —
      work and everyday examples both appear (wording to confirm). F — what
      to drop from the tips is decided on the drawn mockup. Also: **Esc**
      during a guide opens a dialog "가이드를 그만보시겠어요?"; quitting goes
      Home and shows a bubble at the sidebar `?` that the guide can be seen
      again from 도움말. The 아이디어 guide's step 1 shows the `+` menu only (no
      real idea is made). 캘린더 · 아카이브 · 런처 guides wait until the
      first-visit and 아이디어 guides are done.
    - **Sketch 2 review (user, 2026-11-26):** the basis — **할 일**: 더 생각할
      필요 없이 지금 바로 손댈 수 있는 일; **프로젝트**: 바로 하기엔 막막해서,
      작은 일들로 더 쪼개 두어야 하는 묶음. Story cards: ① 생각이 클수록 첫발을
      떼기 어려워요 / 크고 막연한 일일수록 머릿속에서 꺼내 눈앞에 두는 것이
      첫걸음이에요; ② picture only 아이디어 → 프로젝트 / 할 일 → 단계 (the
      promotion arrow goes — a friend read it as 할 일 ⊃ 단계 ⊃ 프로젝트; raising a
      할 일 whose 단계 grow complex is explained in the hands-on demonstration),
      아이디어를 바로 손댈 수 있는 크기로 나눠요 / 더 생각할 필요 없이 바로 손댈
      수 있으면 할 일, 막막해서 더 쪼개야 하는 묶음은 프로젝트로 나눠요; ③ (new)
      a 프로젝트 holds sub-projects and 할 일 — 프로젝트 안에 하위 프로젝트와 할
      일을 나눠 담아요 / 프로젝트 안에는 또 다른 프로젝트와 할 일을 함께 배치할 수
      있어요. 큰 주제를 작은 가지들로 뻗어나가며 생각을 차곡차곡 정리해 보세요;
      the progress card goes (not worth a guide card). An Esc key icon (no text)
      shows on the guide bubbles. The welcome dialog's picture borrows
      **Mandal-art's logic only** — a big theme branching out, each branch
      opening into its own board, ending in small doable items — drawn in
      Grid's own visual language (cell boards, project and task cards, the
      breadcrumb, a card opening into its board). **It must never look like
      Mandal-art** (no 3×3 around a centre, no filled-cell legend, no name in
      the copy): a reader thinking "this is a Mandal-art" is the worst case
      (user, 2026-11-26, correcting the session's 3×3 drawing in sketch 3).
    - **Welcome picture settled (user, 2026-11-26; sketch 5, option ⑤ "두
      겹"):** the parent 프로젝트 in the middle, its sub-projects on an inner
      ring and its 할 일 on an outer ring — without the dashed ring lines and
      without a legend; drawn with the settled Default parts (project = the
      Default icon picture, name, progress count, deadline chip; 할 일 = the
      real task card with its circle, name, deadline pill or step bar), as the
      v14 picture does. Demo names and icons are set with the demo data on
      the board.
    - **Story cards, sketch 6 review (user, 2026-11-26):** ① its picture
      uses the single idea chip of ② (not the idea-list window); ② drops the
      프로젝트 / 할 일 tags (the cards tell them apart) and its line becomes
      바로 시작할 수 있는 작은 크기는 할 일, 작은 일들로 더 쪼개야 한다면
      프로젝트로 나눠요; ③ is drawn from the 아이디어 screen's Explorer columns
      (the hierarchy, restyled to the guide's look, not copied), and its title
      becomes 프로젝트 안에는 또 다른 프로젝트와 할 일을 배치할 수 있어요 (three
      sentences were too long).
    - **Sketch 7 review (user, 2026-11-26):** ① draws the thought branching
      out from the chip, two levels deep (e.g. 이사 준비 → 버릴 가구는… → 식탁은
      들고 갈까? · 침대는 바꿀까?; → 인터넷 옮겨야 하나? → 약정 기간이 남았나? ·
      휴대폰도 같이 옮길까?); ③'s title becomes 프로젝트 안에서 하위 프로젝트와
      할 일을 배치할 수 있어요; 건너뛰기 is lighter than the primary button (as in
      the 아이디어 guide drafts).
    - **To try when back on the 아이디어 guide (user, 2026-11-26, memo):** in
      its Explorer, replace the column headers HOME · LEVEL 1–3 with the name
      of the project selected in the column to the left (as story card ③ does),
      and test it there.
    - **Pictures, copy and structure nearly settled (user, 2026-11-26);**
      the pictures were too busy for the dialog, so sketch 9 simplifies them
      (fewer items, more room): the welcome picture keeps the two rings with
      two sub-projects and four 할 일, no chips or bars; ① keeps three
      branches with three second-level thoughts; ② shows one 프로젝트, one 할
      일 and two 단계, without the 아이디어 · 단계 labels; ③ shows three
      Explorer columns.
    - **Settled (user, 2026-11-26):** the welcome dialog and story cards
      ①–③ as drawn in sketch 9 (`grid-guide-sketch/welcome-c.html`; pictures,
      layout and copy). Next: the hands-on steps, starting with opening a
      project.
    - **Hands-on steps, sketch 10 review (user, 2026-11-26):**
      - Every guide bubble: no "n / N" step count; the progress dots move to
        the bubble's bottom left; the Esc mark and the replay button change
        place (where: under discussion, options in sketch 11).
      - Step 1: only **이사 준비** can be opened (ⓑ); its line is **프로젝트**를
        열어 보세요.
      - After it opens (②-가): the demo project's sub-project and 할 일 are
        seeded next to each other so one ring covers them; line 이제 하위
        **프로젝트**와 **할 일**을 배치할 수 있어요; [다음]. The user asked whether
        v14's pointing at the breadcrumb here goes (open).
      - Step 2, in order: the right-click demonstration with v14's line
        우클릭으로 **프로젝트**와 **할 일**을 추가할 수 있어요 · [다음] · the basis
        line 바로 손댈 수 있는 일은 **할 일**로, 막막해서 더 쪼개야 하는 묶음은
        **프로젝트**로 추가해요 · v14's click line 빈칸을 클릭하면 **할 일**을 빠르게
        추가할 수 있어요 · [다음] · the try screen (위 영역을 클릭해 첫 항목을
        만들어 보세요). The line 헷갈리면 할 일로 두고 나중에 올려도 돼요 is dropped
        from this guide (B's second line; whether the 아이디어 guide keeps it is
        open). Whether the basis line has a screen and [다음] of its own or
        shares the click line's screen: to confirm.
      - The session corrected the demo Home count of 이사 준비 to its direct
        items (0/3), as the progress count rule says.
    - **Sketch 11 review (user, 2026-11-26):**
      - After opening, the ring takes in the breadcrumb (홈 › 이사 준비) with
        the sub-project and 할 일 below it — one ring, as in sketch 11 (a).
      - Quitting: a fixed "esc 가이드 그만보기" button at the bottom centre of
        the screen during the hands-on steps (sketch 11 (가)); it is clickable
        and opens the "가이드를 그만보시겠어요?" dialog, as Esc does. The replay
        button's place is still to confirm (the sketch shows it at the bubble's
        top right).
      - Story card ③'s primary button reads **다음** (not 시작하기).
      - The open-a-project bubble (프로젝트를 열어 보세요) has no progress dots;
        the dots appear only from the following screens on.
      - The after-open line drops 이제: 하위 **프로젝트**와 **할 일**을 배치할 수
        있어요.
      - The replay button stays at the bubble's top right; the basis line in
        step 2 is a screen of its own with [다음] (user, 2026-11-26, "ok" to
        the session's proposals). Progress dots: **four**, one per step after
        opening — the after-open bubble · add (all its screens) · step check ·
        menu; the open-a-project bubble shows none (user, 2026-11-26).
      - After the try screen, whether the user made a 할 일 or a 프로젝트, only
        잘했어요! shows, then the guide moves on; v14's two task tips (왼쪽
        동그라미 · 카드를 열어 단계와 마감일을…) go (user, 2026-11-26).
      - Step 3 starts with the user opening the 할 일 themselves: the 이사 업체
        견적 받기 card is lit with "**할 일**을 눌러 열어 보세요" (draft), and
        clicking it opens its window (user, 2026-11-26, option B).
      - Inside the opened 할 일 window the guide points only at checking a
        단계 (option A, user, 2026-11-26; the session proposed also letting the
        user set a deadline). The window is drawn as the real one — priority,
        the parent's deadline, Today · Week · date · time, the progress ring,
        each step's reorder and delete, the add-step field — so the other
        settings are in view without a bubble (sketch 13).
    - **Sketch 13 review (user, 2026-11-26):**
      - Step 3's bubble in the window: 할 일 안에서 **단계**로 흐름을 만들어
        보세요 / 쉬운 단계부터 동그라미를 눌러 끝내 보세요.
      - Step 4, two screens: the menu opens on the card with **우클릭**하거나
        **오른쪽 위**를 누르면 메뉴를 열 수 있어요 and [다음]; then the
        "프로젝트로 올리기" row is lit with **할 일**이 복잡해지면 **프로젝트**로
        올릴 수 있어요 (no result shown), then [다음] to step 5 (corrected
        below).
      - End dialog as v14, with the small 추천해요 label sitting on the top
        edge of [**아이디어** 써 보기].
      - Asked how a 단계's date and time are set. In `main` (checked
        2026-11-26): only by dragging the step onto the Calendar's weekly
        schedule (`use-dnd.ts`, `updateChunk({ time })`); the 할 일 window shows
        a step's time read-only (`chunk-item.tsx`); Remove from Calendar
        clears it. The mockup decisions add no picker in the window (Calendar
        decisions 2026-11-15 only).
      - **New requirement (user, 2026-11-26):** a 단계's date and time must
        also be settable inside the 할 일 window, not only by dragging onto the
        Calendar. Noted for the control tower; how it looks (where the control
        sits on the step row, clearing, the Bit-deadline conflict) is drawn
        later on the board. (Planned for Phase 68, user, 2026-12-25,
        `2026-11-10-real-use-feedback` "Visual stage bundle 5".)
      - **Settled (user, 2026-11-26):** the hands-on steps as drawn in sketch
        14 (`grid-guide-sketch/welcome-c.html`, scenes `open` · `add` · `steps`
        · `menu` · `end`) and the Esc dialog with the session's drafts:
        가이드를 그만보시겠어요? / 도움말에서 언제든 다시 볼 수 있어요 · [계속 보기]
        [그만보기] → Home with the bubble at the sidebar `?`: 안내는 도움말에서
        언제든 다시 볼 수 있어요.
    - **Story card ③ picture redrawn (user, 2026-11-26; sketch 18, replaces
      sketch 9's ③ picture):** the three columns form a staircase — each
      column starts lower than the one to its left — and a thin line runs from
      the chosen row (lime) to the next column's header. Each column's header
      looks like the project: its Default icon, name and progress count (Home:
      the sidebar Home button); a project column's background is a light tint
      of that project's icon colour (option Ⓒ2). Items: Home 5 (all projects;
      a fifth demo project 화분 가꾸기 joins the Home of the hands-on steps),
      이사 준비 3, 짐 정리 2, so deeper columns are shorter — with two items
      Home looked smaller than 이사 준비, which read as the parent. Sizing the
      columns down (the user's first idea) was drawn and not taken.
      Then (user, 2026-11-26, sketch 19): a column's tint follows the row
      chosen in the column to its left, not the project's icon colour — Home's
      chosen 이사 준비 row is lime, so the 이사 준비 column is lime-tinted; the
      chosen 짐 정리 row in it is blue, so the 짐 정리 column is blue-tinted.
      The real app marks every chosen row lime; the picture splits the
      colours only so the eye can follow the chain.
    - Step 2's right-click line becomes **우클릭** 메뉴에서 추가할 수 있어요
      (user, 2026-11-26; replaces v14's 우클릭으로 프로젝트와 할 일을…, which
      repeated the after-open line). The after-open line stays. **Superseded
      the same day:** the right-click bubble goes altogether (user,
      2026-11-26, sketch 20) — step 2 is three screens: the basis line (바로
      손댈 수 있는 일은 **할 일**로, …) while the right-click demonstration plays
      (pointer → the 여기에 새 프로젝트 · 여기에 새 할 일 menu), with replay and
      [다음] · the click demonstration · the try screen. The user's reasoning:
      the demonstration alone shows how; users will take it as a mouse click.
      A small mouse with its right button lit shows beside the pointer
      during that demonstration, no text (user, 2026-11-26, the session's
      proposal, sketch 20 ①′).
    - Story card ③ colours (user, 2026-11-26, after sketch 19): the pale
      column tints differ too much from the chosen rows, so a column does not
      read as the one chosen on its left. Under discussion: sketch 21 Ⓟ
      (column tint close to the row's colour) · Ⓠ (the column header drawn as
      the same solid row: same colour, border and icon; light body) · Ⓡ (Ⓠ
      plus a band in that colour from the chosen row to the header).
      **Settled (user, 2026-11-26, sketch 22; supersedes the tints and the
      fifth project above):** no colours — no column tints, no blue; the
      chosen rows are lime as in the app. The staircase, the connecting line
      and the project-like column headers (icon, name, progress count) stay.
      Items: Home 4 (이사 준비 · 사이트 개편 · 팀 워크숍 · 독서 목록), 이사 준비 3,
      짐 정리 2; 화분 가꾸기 leaves the hands-on Home as well.
    - **Sketch 22 review (user, 2026-11-26):**
      - After a 단계 is checked, 잘했어요! shows right beside that step's row,
        its tail on the left (not below it).
      - Correction: v14's step 5 ('홈' 화면에서 더 알아볼까요?, a pointer demo on
        the sidebar Home button; the user's click goes Home) and the Home tip
        groups still come between the menu step and the end dialog; sketches
        15–22 had dropped them by the session's mistake (nothing decided
        that). Which tips to drop stays answer F (on the real mockup). With
        step 5 back, the progress dots are **five**, one per step after
        opening (after-open · add · 할 일 · menu · Home).
    - **First-visit guide settled in the sketch (user, 2026-11-26):** sketch
      23 (`grid-guide-sketch/welcome-c.html`, "처음부터 끝까지", 18 screens)
      is the settled first-visit guide: welcome dialog, story cards ①–③,
      steps 1–5, the Home tips (which to drop: answer F, on the real
      mockup), the end dialog and the Esc dialog. Next it is rebuilt as a
      working mockup on a board. **Order (user, 2026-11-26, the session's
      option A):** first redesign the 아이디어 guide in the sketch, then build
      both guides on the board with one worker order, since they share the
      bubble, the dots, the replay button, the quit button and the end dialog.
    - The sketch's whole-guide view ("처음부터 끝까지", 17 screens, ← → keys)
      was made for one walkthrough (sketch 15).
    - **아이디어 guide redesign — started (2026-11-26), not settled.** Carried
      in: the shared look settled for the first-visit guide (no step count,
      dots bottom left one per step, replay top right on bubbles with a
      demonstration, the fixed quit button, 건너뛰기 on the start dialog only,
      the Esc dialog); step 1 shows the `+` menu only; the ladder's lower rungs
      (thought → rows → candidates → placed as 프로젝트 / 할 일); the g48 report
      points held above; the Explorer-header memo; copy to reread against the
      basis (start title 큰 아이디어를 작은 할 일들로 나눠 봐요, 크기에 따라…, the
      empty-well lines, HOME에서 LEVEL 3로 갈수록…, the two red-column reasons);
      whether 헷갈리면 할 일로 두고 나중에 올려도 돼요 appears here. **Open
      question to the user:** the demo data — (A, the session's
      recommendation) switch to 이사 준비: the idea 이사 준비 whose rows are
      story ①'s thoughts, placed into Home › 이사 준비 › 짐 정리 as in story ③;
      or (B) keep g48's 집 꾸미기 아이디어 and 집 › 가구 › 책상.
      **Answer (user, 2026-11-26): A** — the demo idea is 이사 준비, its rows
      come from story card ①'s thoughts, and its candidates are placed into
      Home › 이사 준비 › 짐 정리. To settle in the step list (the session's
      notes): rows that the hands-on demo already holds as items (전입신고,
      견적 받기) must not be placed again, so the placing practice uses rows
      not yet in 이사 준비 (e.g. 인터넷 이전 신청, 버릴 가구 정리); a second
      seeded idea from work (e.g. 사이트 개편) in the idea list keeps answer
      E (work and everyday examples).
    - **아이디어 guide step list (user, 2026-11-26, "ok" to the session's
      proposal; checked screen by screen against g48):** demo data — the idea
      이사 준비 holds story ①'s thoughts as rows; a second idea from work,
      사이트 개편, has every row placed. (The session had proposed showing
      전입신고 언제까지? and 견적은 몇 곳에? as already-placed rows; corrected
      the same day — in `main` a placed row leaves the active list (SCHEMA
      `consumedAt`), so those rows are simply absent and the hands-on demo's
      전입신고 · 견적 받기 stand for them.) Start dialog (new picture: 이사 준비 → rows → a 할
      일 inside a project; **후보** and **프로젝트** bold; title to redraft, since
      작은 할 일들로 names only 할 일) · 1 the `+` ringed with a spreading pulse
      → a click (or [다음]) opens the `+` menu with 아이디어 추가 ringed → auto ·
      2 the idea list ringed, 아이디어를 하나 골라 보세요, only 이사 준비 can be
      picked · the ring widens from the idea's title to its rows (줄은 고른
      아이디어를 잘게 나눈 세부 항목들이에요) · the Add field focused with a
      blinking caret, the user writes a row, NEW and a longer 잘했어요 · 3 the
      new row and the candidate area in one ring, bubble under the row · both
      wells ringed with the first-visit guide's basis line word for word plus
      the small line 헷갈리면 할 일로 두고 나중에 올려도 돼요, [다음] · the drag
      demonstration, then the user stages a row · 4 g48's three Explorer
      screens (intro, header band, how to drop) merged into one with [다음] ·
      the demonstration, then the user places a candidate (red columns and
      reasons as g48; path Home › 이사 준비 › 짐 정리) · NEW and ↶ · 5 the
      pointer picks 사이트 개편 and the completion panel is ringed · the end
      dialog with [마치기] and a 이사 준비 picture. Shared look from the
      first-visit guide; five progress dots, one per step. To draw and choose
      in the sketch: Explorer headers HOME · LEVEL 1–3 or the chosen projects'
      names (then the red-column reasons change too); the start title; the
      Add field placeholder (e.g. 예: 냉장고 비우기).
    - **아이디어 guide sketch 1 (2026-11-26, the session; awaiting the user's
      review):** `grid-guide-sketch/ideas-c.html` (= `ideas-c.v1.html`),
      scenes `all` (18 screens, ← → keys) · `start` · `i1`–`i5` · `iend`,
      layout taken from the board's g48 Inbox screen. Demo: ideas 이사 준비 ·
      사이트 개편 · 운동 루틴 만들기 (the last is open when the guide starts);
      이사 준비 rows 식탁은 들고 갈까? · 침대는 바꿀까? · 약정 기간이 남았나? ·
      휴대폰도 같이 옮길까?, staged 인터넷 · 휴대폰 옮기기 (프로젝트) and 대형
      폐기물 신고 (할 일); the user's own row drawn as 가스 해지 신청. Drawn for
      choosing: three start titles (ⓐ 막연한 아이디어를 할 일과 프로젝트로 나눠
      봐요, ⓑ 떠오른 생각을 할 일과 프로젝트로 정리해 봐요, ⓒ g48's); the
      Explorer headers as HOME · LEVEL or as the chosen projects' names; the
      basis line ending 나눠요 instead of the first-visit guide's 추가해요.
    - **아이디어 guide sketch 1 review (user, 2026-11-26):**
      - Start title: g48's 큰 아이디어를 작은 할 일들로 나눠 봐요 (option ⓒ).
      - Step 1, the `+` wait: no progress dots (as the first-visit guide's
        open-a-project bubble). The dots start on the `+` menu screen, five in
        all (the session's drawing, sketch 2).
      - The `+` menu bubble: 떠오른 생각을 빠르게 기록할 수 있어요. **The `+`
        menu items drop 추가** — 아이디어 · 프로젝트 · 할 일 — in the menu
        itself, not only in the guide (→ For the control tower).
      - Open-an-idea bubble: **아이디어**를 열어 보세요. The idea list gets more
        ideas (three looked empty).
      - Rows bubble: 아이디어를 구체화하는 생각들을 조각으로 나누세요.
      - Add-a-row bubble: 떠오르는 대로 가볍게 적어 보세요.
      - Candidate-area bubble: 줄을 오른쪽으로 옮기면 **배치 후보**가 돼요 /
        바로 시작할 수 있을 만큼 작으면 **할 일**, 더 쪼개야 한다면
        **프로젝트**로 나눠요 (the user's text; the session split it at the full
        stop under the no-full-stop rule and corrected 작은면 → 작으면, 있을만큼 →
        있을 만큼).
      - The basis-line screen goes. With it, 헷갈리면 할 일로 두고 나중에 올려도
        돼요 appears in neither guide.
      - The drag demonstration is shown moving (animated in the sketch), not
        as a still.
      - **Explorer headers: option B** — each column's header is the title of
        the project chosen in the column to its left, **title only** (no
        progress count); in Korean the levels are named **홈 · 1층 · 2층 · 3층**
        (not HOME · LEVEL 1–3). How the level name and the title share a
        header: asked in sketch 2. Changing `main`'s settled Home / Level 1–3
        policy is not this mockup's work (→ For the control tower).
      - Explorer screen: the ring takes in the Explorer only and the bubble
        sits on the Explorer; the bubble first says what the Explorer is:
        이곳에서는 서비스 전체의 프로젝트와 할 일을 한눈에 살펴볼 수 있어요.
      - Placing screen: the ring widens to the Explorer and the candidates;
        이제 **프로젝트**나 **할 일** 후보를 원하는 층이나 프로젝트 위로 끌어다
        놓아 보세요.
      - After placing: 방금 배치한 항목은 되돌리기로 취소할 수 있어요 / 단, 하위
        층의 항목이 바뀌면 되돌릴 수 없어요 (the user's text, split at the full
        stop; its second line is checked against SPEC in sketch 2).
      - Completion: 기록으로 간직하려면 완료로, 역할이 끝났다면 휴지통으로 보내
        보세요. The idea list's DONE group reads **완료** in Korean, and the ring
        takes in the completion panel and that group together.
      - **First-visit guide, a change to the settled sketch:** step 3's bubble
        in the 할 일 window becomes **단계**로 흐름을 만들어 보세요 / 동그라미를
        눌러 단계를 완료해 보세요 (sketch 24, `welcome-c.v24.html`).
    - **아이디어 guide sketch 2 (2026-11-26, the session; awaiting review):**
      `ideas-c.html` (= `ideas-c.v2.html`), 17 screens in `all`. Drawn as the
      review above; the two drag demonstrations (row → 할 일 well; 할 일
      candidate → 1층, with 홈 turning red meanwhile) loop as animations. Open
      to the user: (1) the Explorer header form — (나) level name and title
      ("1층 이사 준비"; the session's recommendation, since the bubbles name
      층 and the reasons say 3층에는…) or (가) title only; (2) the after-placing
      second line — the user's 단, 하위 층의 항목이 바뀌면 되돌릴 수 없어요 or the
      session's 단, 이 항목을 고치거나 그 안에 다른 항목을 넣으면 되돌릴 수
      없어요, since SPEC (Undo eligibility) blocks Undo when the placed item
      itself changes or gains descendants (or its Scratch leaves), not when
      other lower items change. Drafts in the sketch: 홈 reason's second line
      큰 방향부터 잡은 뒤 아래 층에서 구체화해 보세요 (g48 said 아래 단계로).
    - **아이디어 guide sketch 2 review (user, 2026-11-26):**
      - Explorer header form **(나)**: 홈 · 1층 이사 준비 · 2층 짐 정리 · 3층
        (level name and the chosen project's title; no progress count). An
        empty 3층 shows no hint text.
      - After placing, the second line is the session's: 단, 이 항목을
        고치거나 그 안에 다른 항목을 넣으면 되돌릴 수 없어요 (⑤′).
      - Explorer screen: the bubble sits just above the Explorer, its tail
        pointing down into it. The placing screen keeps the same bubble place
        with its tail turned to the candidate area.
      - The placing demonstration shows no red column (the bubble no longer
        names red columns); the red column and its reason stay as the
        reaction when the user drags onto a column that refuses (g48).
      - End dialog: 가이드를 모두 마쳤어요, 이제 시작해 볼까요? (title) /
        거창한 계획이 아니어도 괜찮아요, 떠오르는 생각 한 줄부터 가볍게 시작해
        보세요 (body); [마치기].
      - Sketch 3: `ideas-c.html` (= `ideas-c.v3.html`); the demonstration now
        drags to 2층 so it does not cross the bubble.
    - **아이디어 guide settled in the sketch (user, 2026-11-27):** sketch 4
      (`grid-guide-sketch/ideas-c.html` = `ideas-c.v4.html`, "처음부터 끝까지",
      17 screens) is the settled 아이디어 guide, with the last two bubbles:
      rows — 아이디어와 관련해 떠오르는 생각들을 한 줄씩 나열해 두는 곳이에요;
      add a row — 완벽한 문장이 아니어도 괜찮아요 / 가볍게 적어 보세요 (split at
      the user's full stop). The drafts still in it (the Add field placeholder
      예: 냉장고 비우기, the drag bubble 줄을 끌어 **프로젝트** 칸이나 **할 일**
      칸에 놓아 보세요, the 홈 reason's 아래 층에서) stand as drawn and may be
      polished on the board. Next, as ordered on 2026-11-26: both guides on
      the board in one worker order (first-visit v15 from sketch 24, 아이디어
      g49 from this sketch).
    - **Board order 49 written (2026-11-27, the session):** both guides from
      the sketches (first-visit v15 from `welcome-c.v24.html`, 아이디어 g49 from
      `ideas-c.v4.html`), shared parts built once; calendar · archive ·
      launcher guides stay g48. The session's calls in it, told to the user:
      quitting the 아이디어 guide leaves the user on the 아이디어 screen (as
      g48's step 건너뛰기 did) with the `?` bubble; refusing columns turn red
      only while hovered, no longer tinted from the start of a drag (the
      bubble no longer mentions red columns).
    - **Story card ③ headers (user, 2026-11-27):** the column headers in
      story card ③'s picture drop the progress count (icon and name only), to
      match the Explorer headers. Sketch 25 (`welcome-c.v25.html`); order 49
      points at it. The board order's worker runs as Opus at high effort
      (user).
    - **캘린더 guide redesign — started (2026-11-27), in a standalone sketch
      like the 아이디어 guide (user).** The session's review of g48's calendar
      guide (start · 1 drop a card on a day · 2 move it · 3 drag it back to the
      list · 4 a timed step (watch) · 5 the month view · end): it never says
      what the Calendar is (only items with a deadline sit on days); three
      try steps are the same drag; the timed-on-top / All day grouping
      (2026-11-15) is not shown; where a 단계's time is set has no design yet
      (the 2026-11-26 requirement), so the guide can only show where it
      appears; creating from a day cell (2026-11-15) is missing; the demo
      data is another world with English names; the board's month view still
      draws the old Pool (NODE POOL / ITEMS POOL) — to fix on the final board.
      **Demo data (user, 2026-11-27): A** — the same 이사 준비 world as the
      other two guides (이사 준비 · 짐 정리 · 이사 업체 견적 받기 with its
      deadline and its timed 단계 방문 날짜 잡기 · 전입신고 · 대형 폐기물 신고 ·
      가스 해지 신청), with some work items (사이트 개편 · 팀 워크숍).
    - **캘린더 guide step list (user, 2026-11-27, "ok" to the session's
      proposal; checked screen by screen against g48):** demo week Nov 22–28,
      today Thu 26. Start dialog (g48 copy for now, picture redrawn) · 1 the
      Calendar (watch, two screens): the week ringed, 마감이 있는 **프로젝트**와
      **할 일**이 그날 위에 놓여요; one day ringed, 시간을 정한 것은 위에
      시간순으로, 나머지는 **종일** 아래에 모여요 / 시간을 정한 **단계**는 **할
      일** 이름 아래 보여요 (g48's timed-step screen folded in) · 2 give a
      deadline (try): an animated demo, then the user drags any card from the
      list onto a day · 3 move and remove: moving to another day shown as an
      animated demo only ([다음]); the user drags the card back to the list,
      the date clears, a toast with undo · 4 create from an empty day (watch,
      new; may be dropped — drawn with and without) · 5 the month view (try) ·
      end dialog (g48 copy, picture redrawn). Shared look from the two settled
      guides; five dots. Not included: Pool search and drilling into
      projects, the card menu's Remove from Calendar, setting a 단계's time
      (no design yet). To reread on the sketch: the start title names only
      할 일 although projects sit on the Calendar too.
    - **캘린더 guide sketch 1 (2026-11-27, the session; awaiting review):**
      `grid-guide-sketch/calendar-c.html` (= `calendar-c.v1.html`), 12 screens
      in `all`, layout from the board's Calendar · Pool v9 (today's column
      three times wide, as in `main`). The session's calls in it: a card
      dropped on a day stays in the left list with a deadline badge and moves
      up among the dated items (SPEC: the Items Pool holds every Bit and
      Chunk, dated ones first) — g48 removed it from the list; the timed 단계
      방문 날짜 잡기 is drawn today at 10 AM so it sits in the wide column (the
      first-visit sketch had Nov 27 — demo numbers are aligned on the board);
      the "All day" line reads 종일 in Korean since the bubble names it; the
      removal toast is a Korean draft of the decided English one. To choose:
      keep or drop step 4 (create from an empty day); the start title.
    - **Board review of order 49 (user, 2026-11-27; first-visit v15 scene
      numbers are the board's n/31):**
      - **Progress dots, corrected:** the dots were meant to mark the screens
        of one multi-screen item, not the whole guide's progress (sketches
        and order 49 drew five dots per guide — superseded). A bubble that is
        not part of a set shows no dots. First-visit sets: 8 · 9 (right-click
        and click demonstrations); 15 · 16 (menu, promote). No dots: 6 · 7 ·
        10 · 12 · 13 · 17. 아이디어 sets: {아이디어를 열어 보세요 · 아이디어와
        관련해… · 완벽한 문장이…}, {줄을 오른쪽으로 옮기면… · 줄을 끌어…},
        {이곳에서는 서비스 전체의… · 후보를 원하는 층이나… · 방금 배치한
        항목은…}; no dots: + 누름 대기, 떠오른 생각을 빠르게…, 기록으로
        간직하려면….
      - **Bubble layout by content:** a bubble without dots or button is text
        only (no empty footer — 6, 12, 17 left room for a missing [다음]); a
        bubble with [다음] but no dots puts the button right of the text and
        stays slim (e.g. 아이디어 +를 눌러…). To survey in both guides.
      - **Replay:** looping demonstrations need no replay button (13, 15,
        아이디어 placing); the session applies the user's reason to every
        looping demonstration (8, 9, 아이디어 dragging too) and keeps replay
        only where a demonstration plays once (아이디어 completion).
      - First-visit: the inside of 이사 준비 is too empty for the user's first
        real layout — fill it more richly (the session proposes items). 13
        (step check): the bubble sits right beside the circle, on its left.
        15 (menu): the bubble closer to the demonstration; clicking a menu row
        must do nothing in the mockup (it closed the menu). 16: the menu stays
        open with 프로젝트로 올리기 ringed (it had vanished). 17's copy: 홈
        화면으로 이동해요. 21 (Home tips): the drag tip points at 이사 준비 (it
        covered it); if the user really drags, the faded-card tip closes too
        and the tips move on to the sidebar. 24: after the 아이디어 · 캘린더 ·
        아카이브 tips close, hovering those icons shows their name labels; while
        the Favorites tip shows, really adding a Favorite should work (in
        `main` the tips sit on the real app — noted for the control tower).
      - 아이디어: 떠오른 생각을 빠르게 기록할 수 있어요 gets [다음] (was auto).
        The Add field must take focus and [추가] must turn on when text is
        typed (both failed). 줄을 끌어… bubble above the rows area. The
        Explorer bubble and the placing bubble move right, close to the
        candidate area; the placing copy drops 이제: **프로젝트**나 **할 일**
        후보를 원하는 층이나 프로젝트 위로 끌어다 놓아 보세요. Completion: the
        bubble appears only after the switch to 사이트 개편 (it showed first
        in a wrong place, then moved). Asked: the 열기 screen rings 이사 준비
        while 운동 루틴 carries the selected colour. **Answer (user,
        2026-11-27, the session's option A):** the guide starts with 이사 준비
        already selected (as `main` selects the first idea on first entry);
        the 아이디어를 열어 보세요 screen goes, and the first set is the rows
        screen and the add-a-row screen.
      - The session's proposals taken with the user's go-ahead (2026-11-27):
        replay only where a demonstration plays once; 이사 준비 holds seven
        items — projects 짐 정리 · 새 집 꾸미기, tasks 이사 업체 견적 받기
        (D-2, steps 0/3) · 전입신고 · 청소 업체 예약 (D-5) · 관리비 정산 · 우편물
        주소 변경 (done) — Home card 1/7, the 아이디어 Explorer's 1층 the same;
        story card ③'s picture keeps three items in its 이사 준비 column.
      - **Apply the same to the other guide sketches (user, 2026-11-27):** the
        calendar sketch is updated with these rules, and the archive and
        launcher guide sketches are drafted with them; the board fixes, the
        calendar update and the two new sketches each run as an Opus worker
        at high effort.
    - **캘린더 guide sketch 2 (2026-11-27, Opus worker; awaiting review):**
      `calendar-c.html` (= `calendar-c.v2.html`; report
      `grid-guide-sketch/_report-calendar-v2.md`). Dots only in two sets
      (step 1's two screens, step 3's two screens); bubble layouts (가)–(라);
      no replay (all three demonstrations loop); the create-from-an-empty-day
      demonstration now moves; the left list holds 11 tasks including 청소
      업체 예약 (D-5), 관리비 정산 and the done 우편물 주소 변경 at the bottom
      (`main`'s `use-calendar-data.ts` keeps done items and drops only trashed
      and archived ones); the month view shows 청소 업체 예약 on Dec 1; the
      end picture drops the lime mark on the 27th (the user removes that card
      in step 3); "처음부터 끝까지" has a version with step 4 (12 screens) and
      one without (11). Open to the user: keep or drop step 4 (worker and
      session recommend keep); the start title (recommend keep); done tasks
      staying at the bottom of the left list (recommend keep, as `main`).
    - **Workers stopped (2026-11-27 early morning):** the board order 50, the
      archive sketch and the launcher sketch workers hit the account's
      5-hour limit part-way (partial `WelcomeV16.tsx`, `src/guide50/`,
      `launcher-c.html`; no archive file). The user wants workers run from
      the next session; their prompts are in
      `grid-guide-sketch/_worker-prompts.md`. Relaunched from the next
      session at 06:11 KST, the three at once, Opus at high effort (user).
    - **Launcher guide sketch 1 (2026-11-27, Opus worker; awaiting review):**
      `grid-guide-sketch/launcher-c.html` (= `launcher-c.v1.html`; report
      `grid-guide-sketch/_report-launcher-v1.md`), 10 screens. Drawn against
      the launcher settled on 2026-11-15 (one input; a query with no match
      ends in three create rows — 아이디어 · 프로젝트 · 할 일), not `main`'s
      separate search overlay and Cmd+K. Steps: start dialog · 1 open the
      launcher (sidebar button ringed, ⌘K) · 2 find and open (견적 typed →
      path at the row's right, ↑↓ ↵ → the 할 일 window opens) · 3 create when
      nothing matches (g48's steps 2 and 3 merged; the Tab chip path left
      out) · 4 run a command (? typed) · end dialog. Dots only in steps 2
      and 3 (two screens each); the typing demonstrations play once, so
      they carry replay. Open to the user: (1) the user opens the launcher
      in step 1 (worker: yes) or it starts open as in g48; (2) drop the Tab
      chip path (worker: drop); (3) after step 2's window, the guide reopens
      the launcher for step 3 (worker) or the user does; (4) start title 런처
      하나로 찾고, 추가하고, 실행해 봐요 (worker, the Home tip's three verbs) or
      g48's. Noted by the session on its own shots: step 1's bubble covers
      the 짐 정리 project and the 이사 업체 견적 받기 card; the launcher's own
      labels are in English (ACTIONS · RECENT · Move · Run · Add to 아이디어)
      inside the Korean sketch.
    - **Board order 50 done (2026-11-27, Opus worker; awaiting the user's
      board review):** first-visit v16 (`#/welcome/default/load/v16/ko`) and
      아이디어 g50 (`#/inbox/default/rest/v12/g50-ideas/tour0/ko`); report
      `grid-guide-sketch/_report-order50.md`, results under order 50 in the
      board's `ORDERS.md`. The worker's calls to tell the user: the three
      right-hand tasks in 이사 준비 moved to columns J–L so the menu bubble
      (scene 15) no longer covers 관리비 정산 at 1920 (the scene-7 ring now
      spans A–L); at 1280 and 1024 that bubble still covers two unrelated
      cards under the dim layer, left as is to stay beside the
      demonstration; making an item in step 2 turns the Home card to 1/8;
      the 아이디어 Explorer's 1층 holds seven items, so its last two need a
      scroll inside the column.
    - **Archive guide sketch 1 (2026-11-27, Opus worker; awaiting review):**
      `grid-guide-sketch/archive-c.html` (= `archive-c.v1.html`; report
      `grid-guide-sketch/_report-archive-v1.md`), 12 screens in `all`. Ten
      made-up covers in the 이사 준비 world mixed with work (집 구하기 from 홈 ›
      이사 준비 with the sub-project 동네 알아보기; 2024 이사 for the search
      demo; 2분기 회고 left unfinished, since unfinished projects can be
      archived too). Steps: start dialog (body says 복원하는, not 꺼내는) · 1
      the way in, one moving screen on the Grid (집 구하기's … → menu → 아카이브,
      the card flies into the sidebar Archive button), [다음] to the Archive ·
      2 open a cover · 3 a two-screen set: the cover and the cells ringed, 안의
      **프로젝트**와 **할 일**, **단계**까지 한 번에 펼쳐져요 / 아카이브에서는
      읽기만 할 수 있어요, then the 나무 button · 4 search instead of g48's
      page/list switch (업체 typed; only 2024 이사 and 가을 워크숍 stay, matched
      inside) · 5 restore, the toast names 홈 › 이사 준비 · end dialog. Dots
      only in step 3; no replay (both demonstrations loop). Open to the user:
      (1) step 4 as search (worker) or g48's page/list or none; (2) the
      read-only screen in step 3 (worker: include); (3) the way in shown on
      the Grid (worker) or told on the Archive; (4) after the guide, the demo
      covers all vanish (worker) or the restored 집 구하기 stays or every
      cover stays. The worker's notes: the board shows "Nodes · Bits" where
      the Korean screen needs 프로젝트 · 할 일 · 단계; SPEC's Archive section
      still describes the old Bit-only archive. **Found by the worker and
      confirmed by the session:** the 할 일 menu in the settled first-visit
      sketch 25 (step 4) and board v16 (`MENU_ROWS.bit`) still has 아카이브,
      against "The Bit menu loses 'Archive'" (## Archive, R18, 2026-11-14) — a
      conformance fix for the next board order, not a new decision. Noted by
      the session on its own shots: step 4's ring at the start of the loop
      cuts through the second row of covers.
    - **캘린더 guide sketch 2 review (user, 2026-11-30):**
      - Start dialog: 기한이 없는 일은 제자리에 머물기 쉬워요 / 할 일에 마감을
        더해 기준을 세우고 흐름을 잡아 보세요 (answers the start-title
        question).
      - Calendar view ①: 마감이 정해진 **프로젝트**와 **할 일**이 날짜별로
        펼쳐져요. ②: 시간이 있는 일정은 시간순으로 상단에, 시간이 없는 일정은
        하단 **종일** 영역에 보여요 — the old second line about timed 단계 is
        gone with it. The 종일 group must read as apart from the timed items
        with a small gap, not a hard split (the sketch widens the gap above
        the 종일 line from 12px to 24px; the line and label stay, as decided
        on 2026-11-15).
      - Giving a deadline becomes two screens: first the left list alone is
        ringed and explained, then, on its own, the ring widens to the list
        and the whole calendar while the demonstration loops; the user places
        a card → 잘했어요! → next. The user's first-screen copy: 이곳에는 아직
        마감이 정해지지 않은 프로젝트와 할 일들이 모여 있어요 / 원하는 항목을 골라
        달력 위에 배치해 보세요 (the session spaced 배치해보세요 like the
        other guides). **Checked by the session:** `main`'s left list (Items
        Pool) holds every task and step, dated ones first (SPEC "Items Pool",
        `use-calendar-data.ts`), so the first line does not match it. Asked:
        A keep the list and say 이곳에는 모든 **프로젝트**와 **할 일**이 모여
        있어요 (session's recommendation: otherwise a task dated in another week
        cannot be pulled from the list), or B keep the user's line and change
        the list to undated tasks only (a `main` change → control tower).
      - Move and remove merge into one screen ringed on today (Thu 26, the
        widest column): 항목을 다른 날짜로 옮겨 마감을 바꾸거나, 왼쪽 목록으로
        되돌려 마감을 없앨 수 있어요 / 일정을 자유롭게 조율해 보세요. The
        session's calls: one looping demonstration of both (a card from today
        to Friday, then from today back to the list), [다음] beside the text,
        no 잘했어요! and no toast in the demonstration.
      - Create from a day: the user asked whether it is a real feature. It is
        not in `main` (`day-column.tsx` has item clicks only); it was decided
        here (## Calendar weekly view, 2026-11-14; create dialog opened from a
        Calendar day, 2026-11-15; board `#/create/default/a/from-calendar/v4/ko`).
        So the step stays (answers keep-or-drop) with the user's copy:
        원하는 날짜의 빈 곳을 누르면 해당 마감일로 **할 일**을 바로 추가할 수
        있어요. The sketch's dialog (a shortened three-field drawing) is
        redrawn after the board's create dialog v4.
      - Week and month: no need to make the user press 한 달; [다음] instead.
        Copy: 주간과 월간으로 전환하며 눈앞의 일정과 전체 흐름을 함께 살펴보세요.
        To choose in sketch 3: a looping demonstration of the switch (session)
        or the button ringed only.
      - End dialog: 마감일이 생기니 무엇부터 할지 보여요 / 일정의 흐름을 살펴보며
        오늘 할 일부터 챙겨 보세요.
      - Still open from sketch 2: done tasks staying at the bottom of the left
        list (recommend keep, as `main`).
      - Sketch 3 (`calendar-c.html` = `calendar-c.v3.html`, 10 screens in
        `all`): drawn by the session, finished and checked by an Opus worker
        at high effort (user).
    - **캘린더 guide sketch 3 review (user, 2026-11-30):**
      - Start title: **마감이 없는 일은 제자리에 머물기 쉬워요** (기한 → 마감).
      - Calendar view ①: **마감이 정해진 프로젝트와 할 일을 날짜별로 볼 수
        있어요**.
      - Left-list line: **A** — 이곳에는 모든 **프로젝트**와 **할 일**이 모여
        있어요 / 원하는 항목을 골라 달력 위에 배치해 보세요. The
        left list stays as in `main` (every task, dated ones first).
      - The giving-a-deadline demonstration drops the card on **today (Thu
        26)**, the widest column, not Friday; the later screens follow (the
        card the user places sits on the 26th).
      - The view switch reads **주간 · 월간** in Korean, not 한 주 · 한 달
        (`main` labels it Weekly · Monthly) → For the control tower. The
        guide list's line for 캘린더 (above, "…한 주, 한 달을 봐요") is to align.
      - Week and month screen: **①** (user, 2026-11-30, "ok" to the
        session's recommendation) — a looping demonstration: the pointer
        presses [월간], the month view shows, then [주간] brings the week back;
        [다음] beside the text. The buttons-only option goes.
      - Done tasks in the left list: **A, kept as in `main`** (replaced
        2026-12-06 for the list design (user): hidden behind a "완료 보기"
        toggle — see `2026-11-17-korean-first` "Calendar design two") (user,
        2026-11-30, "ok" to the session's recommendation) — at the bottom,
        ticked and struck through. The session's note for the final board:
        since completion never archives, done tasks pile up there over time;
        folding them (e.g. a collapsed 완료 n group) is a list-design question
        to look at on the final board, not in the guide.
      - End dialog body: 할 일 in 오늘 할 일부터 stays **not bold** (user,
        2026-11-30, "ok" to the session's recommendation) — there it reads as
        the everyday phrase "today's to-dos", not the feature name.
      - Still open: the four in-sentence line breaks (calendar view ①, move
        and remove, create, week and month).
      - **Sketch 4 (2026-11-30, Opus worker; awaiting review):**
        `calendar-c.html` (= `calendar-c.v4.html`; report
        `grid-guide-sketch/_report-calendar-v4.md`), 10 screens in `all`. All
        of the above drawn; the card placed in step 2 sits on the 26th in
        every later screen (Friday keeps only 전입신고; the month view's 26th
        shows three and "+2 more"); the card moved to Friday in step 3's
        demonstration turns D-DAY → D-1 on landing; the switch ring narrows
        to the shorter 주간 · 월간.
    - **캘린더 guide sketch 4 review (user, 2026-11-30):**
      - Start dialog: title and body swap — title **할 일에 마감을 더해 기준을
        세우고 흐름을 잡아 보세요**, body **마감이 없는 일은 제자리에 머물기
        쉬워요** (the user wrote 잡아보세요; spaced like the other guides).
      - Calendar view ①: **마감이 있는 프로젝트와 할 일을 한눈에 볼 수 있어요**.
      - Calendar view ②: **시간이 정해진 일정은 순서대로 상단에, 시간이 없는
        일정은 하단 종일 영역에 보여요**.
      - Move and remove: the last sentence 일정을 자유롭게 조율해 보세요 goes —
        항목을 다른 날짜로 옮겨 마감을 바꾸거나, 왼쪽 목록으로 되돌려 마감을 없앨
        수 있어요.
      - End dialog: title **이번 주 할 일부터 하나씩 챙겨 보세요** (할 일 not
        bold, user), body **마감을 기준으로 눈앞의 할 일부터 차분히 이어 가
        보세요** (할 일 not bold either, as the everyday phrase — the
        session's reading of the 11-30 rule).
      - The four in-sentence line breaks: not mentioned in this review.
      - Sketch 5 (`calendar-c.v5.html`, report `_report-calendar-v5.md`) by
        the same Opus worker, copy only; both dialog titles fit one line;
        calendar view ② and move-and-remove break after the comma.
    - **캘린더 guide sketch 5 review (user, 2026-11-30):**
      - Start title: **할 일에 마감을 더해 기준을 세우세요** (the user wrote
        할일; spaced as the app's name). Body unchanged.
      - Calendar view ②: the 종일 area needs the focus — "in real feedback
        many people could not find the 종일 area" (user). Sketch 6 draws ②
        the Thu column ringed with the 종일 group singled out inside it and
        the bubble beside that group (session's proposal), and ③ the ring on
        the 종일 group alone; to choose. The session's note for the final
        board: if people miss the 종일 group on the real screen, the guide
        points at it only once — the day column itself may need a clearer
        종일 group (label, band) than the 11-15 hairline and the 11-30 gap.
      - Sketch 6 (`calendar-c.v6.html`) by the same Opus worker.
      - **Calendar view ②: option ②** (user, 2026-11-30, the session's
        recommendation) — the ring stays on today's whole column; inside it
        the 종일 group alone gets a light lime fill and a dotted outline
        (unlike the solid outer ring), and the bubble sits beside that group
        with its tail on it. The ring-on-the-group-only option goes.
    - **캘린더 guide settled in the sketch (user, 2026-11-30):** sketch 6
      (`grid-guide-sketch/calendar-c.html` = `calendar-c.v6.html`, "처음부터
      끝까지", 10 screens) is the settled 캘린더 guide, the four in-sentence
      line breaks as drawn. Next, as planned on 2026-11-27: the archive and
      launcher sketches are reviewed and settled, then the three guides go
      to the board in one worker order (51), with the 할 일 menu's 아카이브
      row removed per ## Archive, R18. Order agreed (user, 2026-11-30, "ok"):
      archive review → launcher review → board v16 · g50 review → order 51.
    - **Archive guide sketch 1 review (user, 2026-12-01; start dialog to the
      reading view):**
      - Start dialog: title **아카이브에 담긴 기록을 활용해 보세요**, body
        **프로젝트에 성공과 실패의 경험을 모두 담아 미래의 자산으로 남겨 두세요**
        (the user wrote 남겨두세요; spaced like the other guides).
      - The way in: **A, the Grid demonstration** (answers the worker's
        question 3). Copy: 메뉴를 열어 원하는 **프로젝트**를 **아카이브**로 보낼
        수 있어요 / 하위 **프로젝트**와 **할 일**도 함께 옮겨져요.
      - The Archive's first screen shows the **top-right toolbar**, not "open
        a cover" (everyone can see a cover opens): ① search and sort ringed,
        검색과 정렬로 필요한 **프로젝트**를 빠르게 좁혀 보세요 + [다음]; ② the
        view switch ringed, 보기 방식을 바꿔 한눈에 훑어보거나 차분히 살펴보세요 —
        the user switches the view, then 잘했어요!; then ③ the 집 구하기 cover
        ringed to move on: **'집 구하기'** 표지를 눌러 안을 들여다보세요. The
        session's notes: ①② form a set (two dots); if the user switched to
        the list in ②, ③ has no cover — drawn two ways in sketch 2 to ask;
        the toolbar's English sort labels get Korean drafts.
      - The reading view: the demo project unfolds **four levels deep** (the
        user's "4단계" means depth, not 단계 steps) and richer — so 집 구하기
        becomes a project from 홈: 홈 · 1층 집 구하기 · 2층 · 3층 (tasks only
        on 3층). It carries the **홈 · 1층–3층 level names** as the 아이디어
        Explorer headers do; the hierarchy hardly shows today (user). What
        the reading view shows: the levels unfolded, the top-right view
        switch renamed **페이지 → 그리드, 나무 → 트리**, and **복원**. No
        잘했어요! in this step. Bubble copy for these is drafted in sketch 2.
      - Not yet reviewed: the search step (sketch 2 leaves it out of the run
        since the toolbar bubble introduces search, kept below to ask), the
        restore step, the end dialog, the demo covers after the guide.
      - Sketch 2 (`archive-c.v2.html`) by a new Opus worker at high effort
        (the sketch-1 worker could not be resumed).
    - **Archive guide sketch 2 (2026-12-01, Opus worker; awaiting review):**
      `archive-c.html` (= `archive-c.v2.html`; report
      `grid-guide-sketch/_report-archive-v2.md`), 11 screens in `all`. 집
      구하기 (from 홈, all done) holds three 2층 projects (동네 알아보기 · 매물
      보기 · 계약하기) and three tasks; 매물 보기 holds the 3층 project 현장
      둘러보기 (tasks only) — 4 projects · 13 tasks · 10 steps. The reading
      view's grid lays the levels left to right (홈 cover · 1층 · 2층 · 3층)
      with headers "1층 집 구하기" etc. and lines from each sub-project row to
      its column; the contents list on the left is grouped by level; the tree
      starts at 홈 and names each project's level. Screen labels drafted in
      Korean (최신순 · 오래된순 · 이름순, 표지 · 목록, 있던 곳 · 담긴 것 ·
      차례). Reading-view bubbles (drafts): 하위 **프로젝트**와 **할 일**이
      1층부터 3층까지 한눈에 펼쳐져요 / 아카이브에서는 읽기만 할 수 있어요; the
      grid ↔ tree switch as a looping demonstration + [다음]; restore → toast
      → end dialog. Open to the user: (1) the cover step after the user
      switched to the list — 가 ring the list row / 나 the guide switches
      back to covers (worker) / 나′ the user does; (2) the read-only line
      (worker: keep); (3) tree as a demonstration (worker) or a try; (4) the
      search step out of the run (worker) or in; (5) demo covers after the
      guide — A all vanish (worker) / B the restored 집 구하기 stays / C all
      stay. The worker's notes: the view button 그리드 shares the product's
      name 그리드; 이사 준비 and 집 구하기 share the house icon.
    - **Archive guide sketch 2 review (user, 2026-12-01):**
      - First screen ②: **보기 방식을 바꿔 보세요** (the user wrote
        바꿔보세요), guidance only — no try, no 잘했어요!; [다음]. So the view
        stays on covers and the 집 구하기 cover step needs no variant
        (question 1 falls away).
      - Reading view ①: ringing only the 홈–3층 columns looks cramped (user).
        Copy: 하위 **프로젝트** 구조와 **할 일**을 계층별로 한눈에 볼 수 있어요. The
        read-only line goes ("no need to mention it", user — answers
        question 2). Sketch 3 draws it without ring or dim (session's
        proposal) beside a looser ring that takes in the header row.
      - Reading view ②: **보기 편한 방식으로 화면을 바꿔 보세요**, no
        demonstration (answers question 3: neither a demonstration nor a
        try) — the 그리드 · 트리 buttons ringed, [다음].
      - Restore: **프로젝트를 이어 가고 싶을 때 언제든 꺼내 보세요** (프로젝트
        bold by the feature-name rule).
      - **View button 그리드 kept (user, 2026-12-01, option A):** found by the
        session against the 2026-11-24 rule (그리드 is the product name, never
        a common noun for a project's inner screen). A narrow exception: 그리드
        may name the grid layout on a view switch (그리드 | 트리) — here and,
        if tree view reaches ordinary projects, there too; running copy still
        says 칸 or 화면.
      - Still open: the search step (out of the run), the demo covers after
        the guide.
      - Sketch 3 (`archive-c.v3.html`, report `_report-archive-v3.md`) by the
        same Opus worker: 10 screens in `all`, no 잘했어요! left in this guide;
        reading view ① drawn without ring or dim (bubble under the 1층
        column, tail up to it) beside the wide-ring option — to choose; the
        first bubble in any guide without a ring, so the choice sets a rule.
    - **Archive guide settled (user, 2026-12-01):**
      - Start dialog body drops 프로젝트에: **성공과 실패의 경험을 모두 담아
        미래의 자산으로 남겨 두세요**.
      - End dialog: title **끝난 일도 다음 여정의 밑거름이 됩니다**, body
        **아카이브에 남겨 둔 기록은 언제든 다시 꺼내 새로운 시작의 길잡이로 삼을
        수 있어요**. (Noted by the session: the title is in the formal 합쇼체
        while every other bubble and dialog line is 해요체; kept as the user
        wrote it.)
      - The search demonstration is left out (answers the last step
        question).
      - The user settled the guide with sketch 3's proposals as drawn: the
        reading view ① has **no ring or dim** (a bubble alone may stand when
        it speaks of the whole screen), and after the guide the demo covers
        **all vanish**, leaving an empty Archive. Told to the user as taken
        from the drawing.
      - Settled sketch: `archive-c.v4.html` (= `archive-c.html`), cleaned up
        by the same Opus worker.
    - **Launcher guide: what it shows (user, 2026-12-01, "ok" to the
      session's proposal, after the session listed the launcher's decided
      features — P3 2026-11-10, bundle 5 2026-11-15, the name 2026-11-23 —
      and noted `main` still has a separate search overlay and a two-command
      Cmd+K):** by the user's own rules (skip what anyone sees; tries and
      demonstrations only where needed) — three steps: **1 open** (⌘K or the
      sidebar button; the user may press it, [다음] too), **2 find** (one
      input finds 프로젝트 · 할 일 · 단계 · 아이디어 at once, the path at the
      row's right; a looping typing demonstration + [다음]), **3 create when
      nothing matches** (the typed text becomes 아이디어 · 프로젝트 · 할 일; a
      looping demonstration + [다음]). Commands ("?" for shortcuts) get one
      line in the end dialog, not a step. Left out: the opened result, the
      recent items, the Tab chip, dimmed-row reasons, the ⌘K-then-↵ quick
      idea. This answers the sketch-1 questions on opening (keep), the Tab
      chip (drop) and reopening for step 3 (no longer needed — 2 and 3 run
      in the same open launcher); the start title stays open. Sketch 2 by a
      new Opus worker at high effort.
    - **Launcher guide sketch 2 (2026-12-01, Opus worker; awaiting review):**
      `launcher-c.html` (= `launcher-c.v2.html`; report
      `grid-guide-sketch/_report-launcher-v2.md`), 5 screens in `all`; all
      three bubbles (나) [다음], no dots, replay, tries or 잘했어요!. Find: "견적"
      typed → 할 일 · 단계 · 아이디어 groups with paths, the three create rows
      at the end (P3-3), the selection steps down. Create: "이삿짐 박스 구하기"
      → 찾는 항목이 없어요 + the three rows. Launcher labels drafted in Korean
      (동작 · 최근 · 이동 · 열기 · 추가 · '…' 아이디어로 추가 · 이사 준비에). Drafts:
      start body 어느 화면에서든 **⌘K**로 열어 찾고, / 찾는 것이 없으면 그
      자리에서 바로 만들어 보세요; find 프로젝트 · 할 일 · 단계 · 아이디어를 한
      번에 찾아요 / 줄 오른쪽에는 그 항목이 있는 곳이 보여요; create 찾는 항목이
      없으면 친 글 그대로 / 아이디어 · 프로젝트 · 할 일로 만들 수 있어요; end 이제
      ⌘K 하나면 충분해요 / 어디서든 런처를 열어 찾고, 없으면 바로 만들어 보세요 /
      ?를 치면 단축키도 볼 수 있어요. To keep the open-step bubble beside the
      sidebar button without covering cards, the 이사 준비 items sit one row
      lower than in the other guides. Open: the start title (A 런처 하나로
      찾고, 추가하고, 실행해 봐요 / B …찾고, 적고, 넣어 봐요); the moved row.
    - **Launcher guide review (user, 2026-12-01) — written against sketch 1's
      ten screens, not sketch 2; followed as written, so it replaces the
      sketch-2 direction above (demonstrations + [다음]) with sketch 1's
      tries minus the demonstrations:**
      - Start dialog: title **런처로 찾고 바로 만들어 보세요**, body **흩어진 할
        일을 한곳에서 찾고 떠오른 아이디어도 바로 만들 수 있어요** (settles the
        title question).
      - Open: **⌘K를 눌러 런처를 바로 열 수 있어요 / 지금 ⌘K를 눌러 보세요**.
      - Find ① (no demonstration, the user types): **여러 항목을 한 번에 찾고
        어디 있는지 한눈에 볼 수 있어요 / 바로 입력해 결과를 확인해 보세요**.
      - Find ② (the user picks and opens): **각 항목이 속한 프로젝트나 할 일을
        확인하고 바로 열어 볼 수 있어요 / ↑↓로 고르고 ↵로 열어 보세요** (keys drawn
        as key chips).
      - After opening: both cases drawn — a project opens its Grid, a task
        opens its window (so the example query must match both).
      - Create ① (no demonstration, the user types): **찾는 항목이 없으면
        입력한 내용으로 바로 만들 수 있어요 / 새로 만들 항목을 입력해 보세요**.
      - Create ②: **지금 필요한 형태에 맞춰 프로젝트나 할 일로 바로 추가할 수
        있어요 / 잘 모르겠다면 아이디어로 먼저 담아 두세요**.
      - Commands: **dropped for now** ("only ? and shortcuts", user), the
        end dialog's ? line too.
      - End dialog: **런처 안내를 모두 마쳤어요 / 언제든 ⌘K를 눌러 찾고 만들고
        실행해 보세요**.
      - The session's calls in sketch 3, to confirm: the guide reopens the
        launcher after the opened result (sketch-1 option A); create ② drawn
        as a try (pick and ↵, then "made" + 잘했어요!) though its copy has no
        "try it" line. Sketch 3 by the same Opus worker.
    - **Launcher guide sketch 3 (2026-12-01, Opus worker; awaiting review):**
      `launcher-c.html` (= `launcher-c.v3.html`; report
      `_report-launcher-v3.md`), 9 screens in `all`. The example query is
      **정리** (a project and tasks both match): 프로젝트 짐 정리 (이사 준비),
      할 일 옷 정리 · 책 정리 (이사 준비 › 짐 정리), 단계 서류 정리하기 (이사
      준비 › 전입신고, made up). After opening: ⓐ 짐 정리's Grid, ⓑ 옷 정리's
      task window over 짐 정리 (in the run), 잘했어요! beside it; either way
      the create step continues in 짐 정리 ("짐 정리에" on the create rows).
      Variants drawn for the two open questions (who reopens the launcher;
      create ② as a try or [다음]).
    - **Launcher guide settled (user, 2026-12-01), with three edits:**
      - Start body: **흩어진 할 일을 찾고 떠오른 아이디어도 바로 기록해요** —
        할 일 not bold (user), 아이디어 bold as a feature name.
      - Open: the bubble pointed at the magnifier while its copy said ⌘K
        (user) → **돋보기 아이콘을 눌러 런처를 바로 열 수 있어요**, one line
        (the session also drops "지금 ⌘K를 눌러 보세요"; ⌘K is taught by the
        end dialog's 언제든 ⌘K를 눌러…). The user clicks the magnifier or
        [다음].
      - Find ①: **여러 항목을 한곳에서 찾고 어디 있는지 한눈에 볼 수 있어요**
        (the user wrote 한 곳; one word, as in the start dialog earlier).
      - Settled with sketch 3's proposals as drawn (told to the user): the
        guide reopens the launcher after the opened result; create ② is a
        try (pick and ↵, then 잘했어요!); the 이사 준비 items one row lower.
      - Settled sketch: `launcher-c.v4.html` (= `launcher-c.html`).
    - **All five guides settled in sketches (2026-12-01):** first-visit
      (`welcome-c.v25.html`), 아이디어 (`ideas-c.v4.html`), 캘린더
      (`calendar-c.v6.html`), 아카이브 (`archive-c.v4.html`), 런처
      (`launcher-c.v4.html`). Next, as agreed on 2026-11-30: the user's board
      review of v16 · g50, then order 51 (캘린더 · 아카이브 · 런처 from the
      sketches + fixes from that review + the 할 일 menu's 아카이브 row removed).
    - **Board review of order 50 (user, 2026-12-01; v16 · g50, written from
      the screens alone before reading the session's notes — the user will
      come back to those notes after discussing these points):**
      - Shared, **to test across all guides:** no progress dots (the user
        finds them unnecessary); no replay ↺ (looping is enough); [다음]
        shows at once, never waiting for a demonstration to play — so a
        bubble is either text alone or text + [다음].
      - **The bubble UI is redesigned:** three options drawn from the user's
        references (`/Users/jwk/Documents/popupui/`, five onboarding-dialog
        screenshots), in Grid's own Default look (logic, not look); bubble
        size follows the line count. Sheet
        `grid-guide-sketch/bubble-options.html` by an Opus worker at high
        effort.
      - First-visit 2 (welcome dialog): the cards inside the picture fill it
        too tightly — more room. 10 (first item): [추가] stays disabled until
        something is typed. 13 (step check): no demonstration; ring the
        circle alone with a signal animation. 15 (menu): the bubble sits
        right of where the right-click menu will open, and the menu takes
        long to appear, so the bubble looks misplaced.
      - "아카이브 1 시작창 — '아이디어'도 bold 빼기": no 아이디어 in the
        archive start dialog; read by the session as the **launcher** start
        body (흩어진 할 일을 찾고 떠오른 **아이디어**도…, where 할 일 had just
        lost its bold) — **confirmed (user, 2026-12-01): the launcher start
        body loses the bold on 아이디어 too** — 흩어진 할 일을 찾고 떠오른
        아이디어도 바로 기록해요, no bold.
      - The session's views, given to the user: agrees with all three shared
        rules; for the one once-only demonstration (아이디어 completion: the
        pointer picks 사이트 개편), play once and stay rather than loop, since
        looping would flip the whole screen; 15's bubble to hang on the card
        rather than on the menu still to open.
      - **When to apply the dots/replay test (user, 2026-12-01, "ok" to
        option A):** the bubble-options sheet (bubbles without dots or ↺ on
        real guide screens) is the first test; once a bubble design is
        chosen, it and the shared rules go into the five sketches in one
        pass (not twice).
    - **Bubble options sheet (2026-12-01, Opus worker; awaiting the user's
      choice):** `grid-guide-sketch/bubble-options.html` (= `.v1`; report
      `_report-bubble-options.md`); all drawn with no dots, no ↺ and [다음]
      from the start. **A soft card** — no border, shadow, radius 16, text
      14px, lime pill [다음] centred vertically. **B ink panel** — 1.5px ink
      border, radius 16, padding 17/22, max width 400, ink pill [다음] beside
      the last line, 잘했어요! as a lime pill. **C headline + stacked card** —
      first sentence bold, the rest smaller and lighter, feature names with
      a lime highlighter, a paper card behind, [다음] beside the first line.
      Shared size rule: width hugs the text up to the max, lines broken by
      the writer at a comma or meaning break, height grows with lines; side
      tails fixed at the first line's middle. Worker's view: B (matches
      Default's ink line and ink primary button; clear on dim or white);
      A second (its lime button sits next to the lime focus ring); not C
      (most guide copy is one sentence, and its highlighter looks like the
      launcher's match marks). Questions after the choice: border 1.5 or
      1px; [다음] beside the last line / centred / beside the first line;
      잘했어요! lime pill or white pill + lime tick. Copy note: with a max
      width, the first-visit 8 bubble (462px) and the 아이디어 candidate
      bubble's second sentence (410px) must break after the comma.
      - **Chosen: B, the ink panel (user, 2026-12-01).** Its three details
        are asked one by one.
        - Border **1.5px ink** (user, "ok" to the recommendation) — the weight
          Default already uses for emphasis (input focus), one step above
          the 1px of ordinary cards.
        - [다음] **beside the last line**, bottom-aligned (user, "ok") — the
          eye ends a read at the bottom right.
        - 잘했어요! as a **lime pill** (user, "ok") — white bubbles instruct,
          the lime pill praises; different at a glance.
      - Next (as agreed): bubble B and the shared rules (no dots, no ↺,
        [다음] from the start) go into all five sketches in one pass, with
        the copy line breaks the max width needs and first-visit 13 (no
        demonstration; the first step circle ringed with a signal
        animation). Board-only fixes (first-visit 2 picture room, 10 [추가]
        disabled until typed, 15 bubble timing/place) wait for order 51.
        One Opus worker at high effort for consistency.
    - **Session notes C and D answered (user, 2026-12-01):**
      - First-visit 8 · 9 (right-click and click demonstrations) stay as two
        screens (the session's view: two different gestures, neither
        visible on its own; [다음] now shows at once).
      - Home tips (first-visit n/31 21–25): **all five groups stay**. The
        user keeps 23 (아이디어 · 캘린더 · 아카이브): "the three are Grid's
        most important features, left out of the guide only for time; their
        entry guides exist, but a light pointer before that is fine" — the
        session had proposed dropping 23. As proposed: the launcher tip
        becomes **런처로 찾고 바로 만들어 보세요** (matching the launcher
        guide, which no longer shows commands); **테마를 바꿔 보세요**
        (spaced). With 23 kept, its 적어두고 · 펼쳐두고 are spaced the same
        way (적어 두고 · 펼쳐 두고) by the session's spacing rule. For order 51.
      - **아이디어 completion demonstration: A, play once and stay** (user,
        2026-12-01) — the pointer picks 사이트 개편, the whole screen changes
        once and stays; no ↺, no loop (a loop would flip the whole screen
        every few seconds). The only once-only demonstration in the guides.
      - **Story cards ①②③ keep their dots** (user, 2026-12-01: "첫 방문에서는
        놔둘게요") — they mark pages inside the welcome dialog, not a bubble;
        the no-dots rule is for bubbles.
    - **Bubble B in the five sketches (2026-12-01, Opus worker):** first-visit
      `welcome-c.v26.html`, 아이디어 `ideas-c.v5.html`, 캘린더
      `calendar-c.v7.html`, 아카이브 `archive-c.v5.html`, 런처
      `launcher-c.v5.html` (report `grid-guide-sketch/_report-bubble-apply.md`):
      one identical bubble set in all five (103 bubbles), no dots, no ↺, two
      layouts; bubbles placed where the old tails pointed; breaks after the
      comma in first-visit's basis line, the 아이디어 candidate bubble and the
      archive reading ①; a few bubbles moved to stay on screen (캘린더 1 ①
      and 5, 아이디어 "끈 뒤" 잘했어요! which sat off screen in sketch 4, the
      archive's right-edge bubbles grow leftward); first-visit 13 now rings
      the first step circle with two spreading lime rings, no pointer. The
      session's calls on the worker's three notes (told to the user): the
      캘린더 week/month bubble may touch the dimmed FRI 27 header — kept; the
      first-visit open bubble's tail must point at 이사 준비 on the board
      (order 51); the help-bubble × after quitting stays (a dismissible tip,
      not a guide bubble). The sketches' 할 일 menu still shows 아카이브 —
      removed on the board in order 51 (sketch kept as the record).
    - **Copy review and a full-stop test (user, 2026-12-01; on the bubble-B
      sketches):**
      - **Full-stop test:** the user first meant to split some two-sentence
        bubbles into two bubbles, then chose to try **joining the two
        sentences with a full stop inside one bubble** ("A. B", wrapping
        naturally, no line break between) before deciding — on: launcher
        find ① · find ② · create ① · create ②, calendar giving-a-deadline,
        아이디어 candidate area · after placing. This overrides the "no full
        stop, two sentences on two lines" rule for those bubbles only, as a
        test; the session leaves out a final full stop (the user named only
        the one between).
      - Launcher find ①'s first sentence shortens: **여러 항목을 한곳에서 찾을
        수 있어요**. The opened task window (옷 정리) gets colour — priority,
        deadline, progress. End dialog: **필요한 순간 어디서나 런처를 열어
        보세요 / 머릿속을 스치는 작은 영감부터 당장 할 일까지 가볍게 이어 가
        보세요** (the user wrote 이어가; spaced as in the calendar's end).
      - Archive end body on one line: **아카이브에 남겨 둔 기록은 언제든 새로운
        시작의 길잡이로 삼을 수 있어요** (다시 꺼내 goes).
      - 아이디어 start body drops its comma: **생각을 후보로 나누고 프로젝트에
        넣는 전체적인 흐름을 익혀 보세요**. End dialog: **떠오르는 생각 한
        줄부터 가볍게 시작해 보세요 / 아이디어에 담아 둔 작은 메모들이 차근차근
        현실이 될 거예요** (아이디어 bold as the feature name — session).
      - New sketches by the bubble-B worker: launcher v6, archive v6,
        calendar v8, 아이디어 v6. The question on splitting order 51 (one
        order or 51 + 52) is still unanswered.
      - Done (report `grid-guide-sketch/_report-copy-v1201.md`): of the seven
        full-stop bubbles, launcher find ① fits one line; find ② and create ②
        wrap right after the full stop (to avoid a key chip or a lone word
        at a line end), so they read as the old two lines plus a stop — and
        there the missing final stop looks odd (worker); the other four wrap
        mid-sentence. The opened 옷 정리 window: priority 높음, parent
        deadline Nov 30 (amber), deadline Nov 29 (lime, ×), one of three
        steps done (33%); its card in 짐 정리 matches (D-3, 1/3).
    - **Full-stop rule settled: A (user, 2026-12-01, "권장대로"):** in
      bubbles, a bubble of two or more sentences ends **every** sentence with
      a full stop, the last included, and runs them as one paragraph ("앞
      문장. 뒷문장.") wrapping naturally within the max width; a one-sentence
      bubble has none. Applied to every multi-sentence bubble in all five
      guides (replaces "no full stop; two sentences on two lines" for
      bubbles). Start/end dialogs, story cards and home tips are untouched by
      this pass.
    - **More copy (user, 2026-12-01):**
      - 아이디어: start body without bold (생각을 후보로 나누고 프로젝트에 넣는
        전체적인 흐름을 익혀 보세요); Explorer bubble **이곳에서는 프로젝트와 할
        일 전체를 한눈에 살펴볼 수 있어요**; the placing bubble drops 이제 (as
        on the board); after placing **…되돌리기로 취소할 수 있어요. 단, 항목을
        고치거나 안에 다른 항목을 넣으면 되돌릴 수 없어요.**; completion
        **아이디어를 보관하려면 완료로, 필요 없다면 휴지통으로 보내 보세요** (the
        user wrote 필요없다면; spaced); end body without bold.
      - Archive: end body without bold; the way-in bubble's two sentences
        joined by rule A.
      - Sketches: first-visit v27, 아이디어 v7, 캘린더 v9, 아카이브 v7, 런처 v7
        (same worker; it hit the 5-hour limit once and resumed after 23:00).
        Done (report `grid-guide-sketch/_report-fullstop-a.md`): ten
        multi-sentence bubbles in all — the seven test bubbles gained a final
        stop, and first-visit step check, 아이디어 add-a-row and the archive
        way-in were joined; every other bubble is one sentence. The archive
        way-in bubble widened (430 → 514px), so its demonstration pointer now
        enters from (700, 400).
    - **Bold in dialogs (user, 2026-12-01):** the start and end dialogs of
      the five guides carry no bold now (the user removed it from the
      launcher start, the archive end and the 아이디어 start and end); bubbles
      keep feature names bold. The one exception stays by the user's choice
      (option B): first-visit **story card ②** keeps **할 일** and **프로젝트**
      bold, the place that first tells the two apart.
    - **Board work split in two (user, 2026-12-01, "ok" to option A):** order
      **51** = the shared bubble B and rules (`shared51`) + first-visit v17 +
      아이디어 g51 (with the order-50 review fixes, the four home-tip copy
      fixes and the 할 일 menu's 아카이브 row removed); order **52** = the
      캘린더 · 아카이브 · 런처 guides from the settled sketches (calendar v9,
      archive v7, launcher v7), reusing `shared51`. Order 51 written in the
      board's `ORDERS.md` and run by an Opus worker at high effort; report
      `grid-guide-sketch/_report-order51.md`.
    - **Order 51 done (2026-12-02, Opus worker; awaiting the user's board
      review):** first-visit v17 (`#/welcome/default/load/v17/ko`), 아이디어
      g51 (`#/inbox/default/rest/v12/g51-ideas/tour0/ko`); shared parts in
      `src/guide51/shared51` (Bubble51, Next51, Good51, Signal51, Nw51) for
      order 52; Default and Ink scans clean (174 screens each). The worker's
      calls: 6's bubble sits left of 이사 준비 so its tail cannot point at
      사이트 개편; 15's bubble sits **above** the card (the menu opens below),
      kept on top even at 1280 and 1024 by trimming the top margin to 4px;
      2's picture scaled to 0.86 instead of growing the frame (which would
      have resized all story cards); 17 keeps 홈 화면으로 이동해요 (11-27)
      though sketch 27 still has older copy; the end dialog's [아이디어 써
      보기] lost its bold by the no-bold-in-dialogs rule; a stopped
      completion demo jumps to its end state; Ink keeps B's layout in Ink's
      language (square corners, hard 4/4 shadow, inverted ink button and
      잘했어요!, square signal rings), its 13 bubble narrowed to 330px. Noted
      by the worker: 가볍게 아이디어부터 적어볼까요? (after start / skip, v14
      copy) is unspaced — by the spacing rule, 적어 볼까요 (session).
    - **Order 51 accepted (user, 2026-12-02): "고칠 것 없음, 52번으로."** The
      user asked that the board's dark letterbox bands go: the session
      painted each board stage with its screen's background
      (`src/main.tsx` `syncStageBands`, recorded in the board's
      `PROGRESS.md`; screen sizes untouched). Order 52 (캘린더 · 아카이브 ·
      런처) moves to the next session (handoff 13, §5 lists its contents),
      with the 적어 볼까요 fix as one line in v17.
    - **Board frame fixed properly, not painted (user, 2026-12-02):** the
      band painting is ad hoc — "실제 시안을 제대로 확인하기 위해 모든 화면에서
      제대로 수정하도록 해", in the next session. The goal: every board
      screen shows as it really would in the user's window, with no
      letterbox. The session's survey for it (handoff 13 §5-0): each board's
      stage `.cs` scales a fixed 1920×968 screen (W: 1280×720, 1024×640) with
      `Fitted`, one shared copy and about 19 per-board copies; the height
      968 is written in about 120 places in some 25 files. The ad hoc
      `syncStageBands` is removed once the real fix lands. Its order against
      order 52 is to settle with the user (session: the frame first).
    - **Handoff 13 open questions (user, 2026-12-02):**
      - Archive end title: **끝난 일도 다음 여정의 밑거름이 돼요** (user, "ok"
        to option A) — the one 합쇼체 line in the guides now matches the
        others' 해요체. For order 52 (the sketch `archive-c.v7` keeps the old
        line as its record).
      - Launcher guide: losing every spoken mention of ⌘K was a mistake
        (user). **The open bubble names both ways (user, option A with the
        user's own copy): 돋보기 아이콘이나 ⌘K를 눌러 런처를 바로 열 수
        있어요** — one sentence, no full stop, 런처 bold as a feature name,
        ⌘K drawn as a key chip (the user wrote "cmd k"). For order 52.
      - **Archive: the demo covers stay after the guide (user, 2026-12-02)**
        — replaces "all vanish, leaving an empty Archive" (archive guide
        settled, 12-01, taken from the drawing). For order 52. Noted by the
        session for the control tower: in `main` the covers would be real
        rows in the account (or display-only examples) — how they are made
        and removed is a SPEC question.
        - **One cover, as real data (user, 2026-12-02):** "a cover or so as
          real data takes little room; the user keeps it for reference and
          deletes it when they like." The session's proposal (the user may
          still change it): **집 구하기** stays — the cover the guide opens,
          the richest example (four levels); the guide's 복원 stays a
          demonstration, so it is still in the Archive afterwards; the other
          nine demo covers vanish. For the control tower: seeded once per
          account (watching the guide again from 도움말 adds no second
          copy), an ordinary archived project the user can delete.
          (How and when, user, 2026-12-25: a guest gets it with the demo
          seed from Phase 66, with the content that the board draws; an account
          without the seed gets it from the Archive guide's phase.)
      - The three launcher choices taken from the drawing (the guide reopens
        the launcher after the opened result; create ② as a try; the 이사
        준비 items one row lower in the sketch) are **decided on the board**
        after order 52 (user: "실제로 보고 결정할게").
      - **Frame first, then order 52** (user, "ok" to the session's view).
      - **Frame approach A (user, 2026-12-02):** each screen keeps its design
        width (1920; W: 1280, 1024) and takes its height from the window's
        ratio, then scales to fit — no bands at any window ratio; cells
        grow or shrink in height as in the real app. Not B (screen = the
        real window size), which would change the layout with the viewer's
        window while every decision is made at 1920. One shared fitting
        part replaces the per-board `Fitted` copies, the fixed 968 becomes
        the frame's height everywhere, and `syncStageBands` goes. Screens
        whose point is a fixed-size comparison are listed by the worker and
        asked about. Board order **52-0** (run before order 52), with the
        Ink 아이디어 candidate column fix as an extra item.
      - **Order 52-0 done (2026-12-02 ~05:00, Opus worker; awaiting the
        user's review):** one shared `src/frame/Stage.tsx` replaces every
        `Fitted` copy; `syncStageBands` removed; 270 screens × four window
        shapes, bands 0. Ink 아이디어 candidates: columns 35:65 → 40:60 and
        card side padding 8 → 5px, two 88px cards per row (Ink v12 and the
        guides on it). Kept at a fixed size (band remains) and to ask the
        user: the sidebar window-size scenes, the Inbox and Archive narrow
        scenes, the phone sizes, the rebuild card sheet and the retro kit.
        Order 52 started at 04:0x in parallel, after 52-0's stage (1).
      - **Order 52 done (2026-12-02 ~09:40, Opus worker; awaiting the
        user's board review):** g52 calendar · archive · launcher, Default
        and Ink, on new screen versions (Calendar Pool Default v10 / Ink v8,
        month v6 / v4, Archive v5, Cmd+K v7); v17's help list opens g52;
        the ★ copy (돼요, ⌘K bubble, one 집 구하기 cover) in. The worker's
        two questions: the help-list 캘린더 description — v17 shows names
        only (the old line lives in v6), so nothing to change now (session);
        the new calendar versions keep v9's older sidebar while archive and
        launcher use v17's — to ask the user.
      - **Board review of 52-0 and 52 (user, 2026-12-02 to 12-03), in five
        rounds (frame → 캘린더 → 아카이브 → 런처 → the three in Ink):** frame — "완벽"
        (accepted). 캘린더 Default — "좋네" (accepted as drawn, including
        view ①'s bubble over the left list, which the session had flagged).
        **The new calendar versions take v17's sidebar** (user, "ok" to
        option A) — the same rail as the archive and launcher guides
        (Default and Ink), not v9's older one; a small board fix (order
        52-A). 아카이브 Default — "다 좋다" (accepted, including reading
        view ① with no ring or dim and the one 집 구하기 cover after the
        guide — the two choices taken from the drawing are now confirmed on
        the board).
        런처 Default: **no tries — guidance only** (user: "런처에서는 직접
        해보게 하지말고 가이드만 주자"; the session's concrete reading
        accepted, "ok"). Seven screens, every one moved on by [다음]: start →
        open (unchanged) → find ① the launcher with **정리** already typed,
        **여러 항목을 한곳에서 찾을 수 있어요** → find ② the four found rows
        ringed, **각 항목이 속한 프로젝트나 할 일을 확인하고 바로 열어 볼 수
        있어요. ↑↓로 고르고 ↵로 열어요.** (first sentence unchanged; the
        session's proposal table had reworded it by mistake — corrected and
        told to the user) → create ① **이삿짐 박스 구하기**
        already typed, **찾는 항목이 없으면 입력한 내용으로 바로 만들 수
        있어요** → create ② the three rows ringed (copy unchanged) → end. No
        typing motion (the typed query and its results say enough). The
        opened-result and made screens and their 잘했어요! go, so the "guide
        reopens the launcher" and "create ② as a try" questions fall away;
        the open bubble's place above the cards is accepted. Board order
        52-B. (The 12-01 reviews' tries in this guide are replaced.)
        Orders 52-A and 52-B done (Opus workers): the calendar takes v17's
        rail; the launcher runs seven [다음] screens (↑↓↵ inside the
        launcher do nothing — worker); also the launcher v7 rail's seven
        English names made Korean in the Korean board and the archive v5 Ink
        rail icons 22 → 18px. Left for the final board: the shared
        `Sidebar()` in `Screens.tsx` still has English names. The end
        dialog's picture still shows the made-idea ✓ and "짐 정리에" rows —
        the session aligns it (no ✓, 이사 준비에) as a small fix.
        런처 review (user, 2026-12-02): **create ① ("찾는 항목이 없으면 입력한
        내용으로 바로 만들 수 있어요") goes** — find ② leads straight to the
        create screen (이삿짐 박스 구하기 typed, the three rows ringed, its
        copy unchanged); six screens. Otherwise "좋아" (accepted). Removed
        by the session on the board (`ck52g.tsx`).
        Ink of the three guides (user, 2026-12-03): good, with one fix in
        both themes — the 캘린더 start (and end) picture puts the 주간 · 월간
        switch **centred above the dates, as on the real screen**, not at
        the right end. Fixed by the session (`guide52.css` `.g52p-seg`).
        Order 52 and its review fixes are accepted.
        **52-0's fixed-size screens stay fixed, band and all** (user, "ok"
        to option A): the sidebar window-size scenes, the Inbox and Archive
        narrow scenes, the phone sizes, the rebuild card sheet and the retro
        kit — their size is their point (or they are part sheets); the band
        marks a fixed-size frame. They are old records; the final board
        carries only settled screens.
      - Help-list copy for 캘린더 aligns with the weekly/monthly decision
        (user): **캘린더 — 마감 있는 일을 날짜 위에 놓고 주간 · 월간으로 봐요**
        (replaces "…한 주, 한 달을 봐요" wherever the help list's descriptions
        are drawn again: the final board, the documents).
      - Order 51 bubbles: good (user), with one defect found in Ink: on the
        아이디어 screen the 프로젝트 candidate column holds one card per row,
        where Default holds two. The session's measure (1920×960, g51 tour3):
        Default column 186px, two tracks of 86px; Ink column 165px with
        119px cards, so one track. To fix on the board — **fixed in order
        52-0 (item C)**. Order 51's Ink bubble (square corners, hard 4/4
        shadow, inverted ink [다음] and 잘했어요!, square signal rings) was
        seen by the user in the round-five Ink review of the g52 guides,
        which use the same bubble — "그 외에는 모두 좋아" (accepted).
      - **The board is now the reference for all five guides** (session,
        2026-12-03): the sketches (`welcome-c.v27`, `ideas-c.v7`,
        `calendar-c.v9`, `archive-c.v7`, `launcher-c.v7`) stay as records
        and are older than the board in places (archive end title, the
        launcher's tries and ⌘K bubble, the one remaining cover, the
        centred 주간 · 월간 switch in the calendar pictures).
    - **Retro-mac order 34 checked for its look and feel only (user,
      2026-12-03, "현재 시안은 완벽해"):** the screens have changed a lot
      since 2026-11-17 (Korean copy, the names 프로젝트 · 할 일 · 아이디어 ·
      런처, the 아이디어 screen, Archive v5, launcher v7, create dialog v4,
      마감지남, the 52-0 frame), so order 34's screen contents are not
      updated now; retro-mac stage 2 on the final board redraws them from
      the new decisions. What the user checked and accepted is the idiom —
      the old-Mac parts, windows and boxes and the overall feel (`#/retro/
      <kit|home|inbox|more>/…/v1`).
      - **Fable's judgments go to stage 2 (user, 2026-12-03, "그렇게
        합시다" to the session's proposal):** the 13 judgments in the order
        34 result were made on the old screens (Inbox before the 아이디어
        screen, Cmd+K before the launcher), so they are settled on the new
        screens: the retro-mac stage 2 order lists them first, as things to
        settle with the user one at a time. Dropped from the list as already
        overtaken: 8 (Cmd+K kind tags → launcher v7) and 13 (Korean → the
        11-18 font decision: Galmuri11 Bold, 9px lines grow to 12px). The
        Home icon cards overlapping by 1–4px (52-0 worker's note) go with
        them.
    - **Next: the final board, Fable after it (user, 2026-12-03, "go
      ahead" to the session's proposal):** the order of 2026-11-24 holds —
      the final board (Default · Ink) now, by an Opus-high worker (board
      order 53); Fable then starts with retro-mac stage 2 on it. The
      session's calls for order 53 (told to the user): a separate project
      `/Users/jwk/Documents/grid-final-board` on port 5200, copied from the
      old board's final versions, never importing it; Korean only (English
      stays with `main`'s translation step); addresses without version
      numbers; one sidebar, first-visit v17's rail, on every screen; the
      batch clean-up of old names and built-in cards ("일괄 정리") and the
      demo-number alignment done while copying. Changed from the session's
      own proposal the same day: the two design questions held for the
      final board — the 종일 group's visibility on the screen itself and
      done tasks piling up in the calendar's left list — are not part of
      the copy; they come after it, in a separate order with the user,
      because a copy is checked by matching the old screens.
    - **Overnight plan (user, 2026-12-03 ~02:50, "go ahead"; the user
      sleeps and reviews the results together later):**
      - **Missing states are redrawn in the new look (user, option A):**
        the states that exist only in the old versions of 캘린더 (search,
        menus, focus, drag, "+N more" …), 아카이브 (list, search, empty,
        menu …) and 런처 (empty input, no results, Tab and Parent chips,
        parent picker …) are drawn again on the final board in the new
        versions' look — filling work by an Opus-high worker (board order
        53-F, after 53). Small placement calls are made as [제안] and
        listed for the review. The 종일 and done-task design questions are
        not waited for; the calendar scenes are touched again once they
        are decided.
      - **Order of the remaining visual work (user):** after the final
        board, the three themes' stage 2 comes next; **dark mode waits
        until after stage 2**; **the quarterly calendar moves to after the
        launch** (time).
      - **Stage 2 by Opus at effort xhigh (user):** Fable is unavailable.
        Stage 2 means drawing the final board's screens in each theme's
        look — the final screens' structure, the theme's stage-1 look and
        idiom (retro-mac: v8 and the order 34 kit) — which is creative work.
        Retro-mac first (board order 53-R: kit, then screens); neumorphism
        and claymorphism follow in later quota.
      - **Retro-mac judgments drawn as Fable proposed, marked [제안]
        (user):** replaces "settled with the user one at a time" above for
        tonight; the user confirms or reverses them in the review. 12 (the
        built-in card's grey hole) is also overtaken, by "Built-in Nodes
        in the sidebar only".
      - **How it runs (user, after the user's own estimate that four
        workers would hit the limit within 15 minutes):** two workers at a
        time, not four; each writes "done so far · next" after every piece
        so that a fresh worker continues from the file after a usage-limit
        stop (stopped workers are not resumed — a resume rereads the whole
        transcript); auto-resume after the 05:50 reset, with session crons
        as a backup. Order 53's checks were lightened the same night (user,
        "go ahead"): dead old-version branches inside screen files stay
        (the versions are unreachable and the version keys are blocked),
        one full pixel comparison after the clean-up instead of repeated
        ones, the 1512×860 check on each screen's first scene only.
    - **After the night (user, 2026-12-03 ~20:10, "제안대로 진행하자"):**
      the weekly limit ran out around 06:30, so the morning window was
      barely used and no morning report was written. Done: the final board
      (order 53); order 53-F drew every missing state and stopped before
      its last check; order 53-R finished the retro-mac kit and drew the
      Grid (38), task window (11) and 아이디어 (68) scenes. Found on the
      session's check: the final board's 아이디어 screen still carries
      English and the old board's trial-translation demo names that do not
      make sense together ("집 싸기 › 주말 여행 아이디어 › 밑반찬"), and the
      retro-mac worker translated the leftover English on its own — the
      themes copy the final board's text, so the text must be settled once
      for all themes.
      - **Quota is planned as limited from now on (user):** the weekly
        reset is the week's budget; the user may buy more, but it is never
        unlimited. Review first, then spend.
      - **Review rounds, one at a time:** ① the retro-mac kit (the rest of
        retro-mac is drawn on it) → ② Korean copy (the default UI language
        first, then one copy table and one Korean demo world — topic
        `2026-11-17-korean-first`) → ③ order 53-F's new scenes → ④ the
        final board's other open judgments → ⑤ the 117 retro-mac scenes.
        Meanwhile only order 53-F's last check runs; order 53-R waits for
        ① and ②; neumorphism and claymorphism go one theme at a time, each
        through a kit review before its screens.
      - **Retro-mac Korean font reopened (user, 2026-12-03, round ①):**
        Galmuri11 Bold (the 11-18 choice for pixel Korean) is the same font
        as Ink's Korean titles and does not match retro-mac's own Latin
        bitmap fonts (GridSys · GridLabel) — "too different in grain"; not
        to be kept for retro-mac. Candidates are drawn side by side on real
        retro-mac screens for the user to pick (board order 53-RF: Galmuri11
        Bold, Galmuri11 regular, Galmuri9, Neo둥근모, and up to two more,
        each with its licence and the origin of its Hangul). Ink keeps its
        font. Also from the round (user): the parts sheets alone are hard to
        judge — round ① continues on real screens. **Review order now:**
        ①-가 Korean font → ①-나 retro-mac real screens with that font → ②
        Korean copy → ③ order 53-F's new scenes (after the copy table is
        applied, since they still carry English) → ④ the final board's
        other judgments → ⑤ all retro-mac scenes. The final board itself
        needs no separate look before ② (a pixel-checked copy of accepted
        screens).
      - **Retro-mac Korean font: Galmuri9 (user, 2026-12-03, round ①-가,
        "a" to the session's option A):** of the six candidates on the
        board (`retro.html#/font/compare`), the user found ③ Galmuri9 the
        best fit. The session's reading of why: Hangul fills its square
        while Latin lowercase fills half of it, so at one size Hangul looks
        larger and darker; Galmuri9 draws it a step smaller (10px beside
        the 12px Latin, 9px slots also 10px) with fewer, chunkier pixels,
        so size, density and resolution match the v8 Latin bitmap fonts.
        This lifts, for retro-mac only, the 11-18 exclusion of Galmuri's
        regular weights: per the package's own notes, 2,355 of Galmuri9's
        Hangul syllables follow a Nintendo DS font's shapes; it is
        distributed under OFL 1.1, and the user accepts it for the
        portfolio — to be noted in the licence notes for `main`. Ink keeps
        its font. Applied on the board (`kofont.ts` `KO_FONT_DEFAULT =
        'g9'`).
      - **Retro-mac real screens accepted (user, 2026-12-03, round ①-나,
        "perfect"):** the project screen (`retro.html#/grid/project` —
        stacked windows as the path, project icons, task cards as small
        windows) and the 아이디어 screen (`#/ideas/rest` — four windows) in
        Galmuri9 carry order 34's feel. Fable's judgment 1 (no big 아이디어
        window — four windows on the desktop) was asked in the same round;
        "perfect" is read as keeping it, to be confirmed at the start of
        round ①-다.
      - **Retro-mac judgments settled (user, 2026-12-03, round ①-다, "모두
        지금대로" to a ten-question sheet):** all as drawn — (1) no big
        window on the 아이디어 · 휴지통 · 캘린더 screens, their panes are
        windows on the desktop; (2) the placement confirmation is an alert
        box floating over the columns (not a card inside the column); (3)
        project rows in list windows keep the 32px icons (38px rows); (4)
        only the focused pane's window has the striped title bar (`main`
        exposes which pane has focus); (5) dialogs and alerts do not dim
        what is behind — only the back windows' stripes go off; (6) the
        toast is a small notice window at the bottom centre (toast position
        joins the Rule 8 list of theme presentation settings in `main`);
        (7) its timer bar shrinks in steps; (8) the dangerous button sits
        left with a ! triangle and no default ring, the default ring (Enter)
        stays on the safe button; (9) key symbols ↑↓ ↵ ⌘ Tab drawn as
        glyphs; (10) "…" only on menu-bar commands that open more; the menu
        bar reads 파일 · 이동 · 특수 with the Grid mark menu holding 테마… ·
        도움말… · 계정…. Fable's 8, 12 and 13 were already overtaken.
  - The name of the 아이디어 screen's first column header (now "아이디어"); the
    user will rename it.
  - The first-draft tip: dropped (user, 2026-11-24: drafts need no guide). Its
    copy question goes with it.
  - **Settled (user, 2026-11-24):** screen copy never uses 그리드 as a common noun
    for a project's inner board (it says 칸 or 화면; 그리드 is the product name;
    exception, user 2026-12-01: the view-switch label 그리드 | 트리);
    toasts and notices put no particle right after a name the user typed (the
    particle goes on a fixed word: "'사이트 개편' 프로젝트를 만들었어요" —
    replaced 2026-12-04 (user): the particle follows the name, chosen from its
    last syllable, and the kind word goes, "'사이트 개편'을 만들었어요"; see
    `2026-11-17-korean-first` "Copy rules, review round ②-가"); auto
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
    ~~with the usual Undo toast~~ its toast without Undo: user, 2026-12-24,
    `2026-11-10-real-use-feedback` "Visual stage bundle 3"); Esc with text
    asks first ([취소] · [지우기]); a
    failed save keeps the text in the field (offline reaches no database
    either way). This **removes** the draft decisions — the in-session draft,
    look ⓐ, its trash button, the drop confirmation, the first-draft tip and the
    auto-placement rule (board orders 41–44 drew them; those scenes are now
    superseded).
  - **Final board before the documents (user, 2026-11-24, the session's
    proposal):** the board grew heavy mainly from keeping every version of every
    screen. When Default and Ink are finished, a new, light **final board** is
    made with only the final version of each screen — copied from the final
    versions and stripped of old versions and version switches, not redrawn —
    and checked scene by scene against the old board's final versions. The
    pending clean-up of old names and built-in cards ("일괄 정리") is done while
    moving into it. The quarterly calendar, dark mode and the three themes'
    stage 2 are then made on the final board. It carries one index page (screen
    × theme × light/dark × state, one address each, no version numbers), checked
    against the 2nd handoff's §7 checklist for missing states. The old board
    stays as the record. Order: feature guides `g47` → retro-mac Fable 34 →
    final board (Default · Ink) → quarterly calendar · dark mode · three themes
    on it → documents → `/craft-docs`. The final board is the visual reference
    for all five themes in light and dark; behaviour stays with SPEC and
    SCHEMA, and English copy with `main`'s translation step.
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
  (Answered, user, 2026-12-25: both stay stored and leave the screen,
  `2026-11-10-real-use-feedback` "Visual stage bundle 5".)





## For the control tower

- Explorer column headers (user, 2026-11-26, 아이디어 guide sketch 1 review):
  `main` labels the Inbox Explorer columns Home · Level 1 · Level 2 · Level 3
  (`COLUMN_LABELS` in `src/components/triage/hierarchy-explorer.tsx:105`), and
  SPEC §Inbox layout (lines 568–570) requires those full labels and forbids
  repeating a selected title under the headings. The user chose that a
  column's header shows the **title of the project chosen in the column to its
  left (title only, no progress count)**, and that the levels are named **홈 ·
  1층 · 2층 · 3층** in Korean; the exact header form (level name and title
  together or title alone) is being settled in the 아이디어 guide sketch.
  Everything that follows from it, for the canonical phase:
  - SPEC lines 559 and 568–570 (Explorer labels rule), and a decision on
    whether the Grid routes' "Level 1-3" wording (lines 222, 297, 300–301,
    331–332, 512) stays internal or becomes 층 in Korean copy.
  - `hierarchy-explorer.tsx`: the header for an empty column (nothing chosen
    to its left), header changes while the selection moves, `aria-labelledby`
    on each column, and the "Show new in Level n" button names (tests
    `hierarchy-explorer.test.tsx` lines 719, 2695, 2728, 3617, 3629).
  - Copy that names a level: the placement refusal reasons (Home refuses 할
    일, Level 3 refuses 프로젝트), the deepest-level notice (DECISION
    "Already at the deepest level"), the Explorer search breadcrumb "Home"
    (`src/lib/utils/grid-explorer-search.ts:53`), the guides.
  - `DESIGN_TOKENS.md`, `docs/recipes/inbox-triage-grid-explorer-visual-recipe.md`
    and `PLANNING_STANDARD.md`, which name Level 1–3; Retro Mac's Finder
    chrome; the Korean translation phase (홈 · 1–3층).
- `+` menu labels (user, 2026-11-26): the sidebar `+` menu items read 아이디어 ·
  프로젝트 · 할 일 (no 추가; English Idea · Project · Task to confirm in the
  translation phase), replacing the board's 아이디어 추가 · 프로젝트 추가 · 할 일
  추가. (Confirmed 2026-12-26 against the copy table; the launcher's rows keep 추가.)
- Idea list (Scratch Pool) "Done" group reads 완료 in Korean (user,
  2026-11-26).
- **To discuss before `/craft-docs` (user, 2026-12-01):** the user wants the
  Archive reading view's **tree view** (트리) in ordinary projects too —
  available from 1층 down, not on 홈. Not a settled requirement yet: once
  the mockup is complete, raise it again before the canonical documents are
  written for `main` (where it lives, how it switches with the Grid, what
  it shows for 3층 and steps).
  **Settled (user, 2026-12-12, "네 진행합시다" to the documents-stage
  session's proposal): after the link is published.** The Archive reading
  view's tree is read-only with no menus, while a tree in a live project
  would have to follow shared rules 1 and 2 (the same menu everywhere,
  keyboard parity: completion, open, menu, arrow-key movement), and the board
  has no drawing of it. Meanwhile the Archive tree is built as a part that
  draws from one Node id, so a later tree view in ordinary projects can
  reuse it.
- Calendar view switch reads 주간 · 월간 in Korean (user, 2026-11-30); `main`'s
  `calendar-view-header.tsx` labels it Weekly · Monthly. Guide and help copy
  that says 한 주 · 한 달 follows.
- Guide tips sit on the real app and never block the controls they point
  at: e.g. while the Favorites tip shows, adding a Favorite works (user,
  2026-11-27).
- Step time in the 할 일 window (user, 2026-11-26): a 단계 (Chunk) gets a
  date/time control in Bit detail. Today `main` sets `chunk.time` only by a
  Calendar drop (`use-dnd.ts`) and shows it read-only in `chunk-item.tsx`; the
  write path (`update_chunk()` with `time`, the Bit-deadline extension and
  conflict rules in SCHEMA) already exists, so this is likely app-lane UI.
  (Phase 68; the rule for a later step: `2026-11-10-real-use-feedback` "Visual
  stage bundle 5", user, 2026-12-25.)
- Archive (user, 2026-11-14), changes to the current design: Bit-only archive is
  removed (~~existing archived Bits in accounts need a home: shown under their
  parent's group, or restored, decided with the DB-lane phase~~; they are deleted, user,
  2026-12-29, `2026-11-10-real-use-feedback` "Visual stage bundle 8"); the Inbox Scratch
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
- Sidebar zone B (user, 2026-11-16): the Favorites part shows up to **5**
  Favorites besides the 0–3 system slots (always three since 2026-11-22; 8 entries at most, then the drawer),
  replacing "at most 5 entries in all" in `2026-11-10-real-use-feedback/DECISION.md`
  "Sidebar zone B" and R6. Main's color-theme name "GridDO" becomes "Grid".
  (Corrected by the documents-stage session, 2026-12-12: this line said "up
  to 4", written when order 25 drew four; "Sidebar, Appearance and built-in
  cards, bundle 3" → "Zone B favorites" records that 5 was tested and taken on
  order 26 the same day, as `2026-11-17-korean-first` and the final board's
  `fav-5` scene also show.)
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
  current Grid now also shows a toast (P4 had the NEW mark only), without Undo
  since 2026-12-24 (user, `2026-11-10-real-use-feedback` "Visual stage bundle
  3").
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
  ~~main's restore rejects an item whose parent is archived (`parent_inactive`);
  the decision restores it inside Archive beside the parent. DB lane (restore
  functions), expand rule.~~ (Corrected 2026-12-26: `archive_node()` stamps what is
  already in Trash inside its Node, so main restores it into the parent in the Archive.
  Nothing to build; Phase 69 adds the test for a Node.)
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
  state; a click outside with text creates the item (its toast has no Undo:
  user, 2026-12-24), Esc with text asks first (app lane).
- ⌘K / Search renamed 런처 / Launcher on screen (user, 2026-11-23): the sidebar
  button, its name bubble, Cmd+K copy that names the feature, guides (app lane).
- Project default icon (user, 2026-11-24): a new 2×2 cells glyph and rotating
  default colours (create dialog and quick add); no particle right after a
  user-typed name in toasts and notices (copy pass).
- Final board (user, 2026-11-24): `/craft-docs` cites the final board's index
  page (one address per screen × theme × light/dark × state) as the visual
  reference, not addresses inside the old versioned board; `main` still does
  not reuse board code.
- Dark mode after the launch (user, 2026-12-12; "Rebuilding…" above): launch
  in light mode only with the dark switch hidden; the token table leaves the
  dark column empty. This also sets the final board's index aside as a
  light-only reference for now (its dark cells stay "not ready").
- Documents stage start (user, 2026-12-12, "네 진행합시다"): the boards are in
  Git (Metadata above), the copy table moves into
  `2026-11-17-korean-first/copy/`, the tree view in ordinary projects waits
  for after the link (above), and Phases 55 and 56 are promoted before the
  mockup, with the mockup promotion prepared alongside
  (`2026-11-10-real-use-feedback/DECISION.md` "Phases", "After the mockup").

### Gathered from the mockup handoffs and the old board's orders (documents-stage session, 2026-12-12)

The mockup sessions also wrote items for `main` in their handoffs (2–23,
`/Users/jwk/Documents/docs/plans/`, outside Git) and in the old board's
`ORDERS.md` result sections (`jwk26/grid-final-board`, branch `theme-board`,
`ced637d`). Those not yet in this entry are gathered here so that
`/craft-docs` reads one place. Each keeps its source's standing: "user"
where the user decided or accepted it, "session" where a mockup session
settled it without objection.

- **Narrow-window rules follow the width of their own area, not the window**
  (session, handoffs 21–23; from the user-settled rules in
  `2026-11-17-korean-first` "Real-width check" and the Archive reading view):
  the same rule trips at different window widths per theme because the rails
  differ (Ink's 212px named sidebar: Ink's Calendar folds its list at 1440,
  Ink's Archive reading view scrolls sideways at 1280). `main` implements them
  with container queries on the area. The Archive reading view's switch to
  icon-only buttons happens at the width where the last column's pill starts
  to sit under the right-hand buttons (about 1700 on the board), and the pill
  row moves with the sideways scroll like a frozen header row.
- **Wide layouts are checked again at real widths in `main`** (session,
  handoffs 21 and 23): the board draws every screen in a 1920 frame scaled
  down, which hid overflows until width scenes were added; the Archive, 아이디어
  and Calendar layouts are checked at 1512, 1440, 1280 and 1024 (minimum
  supported) in `main`.
- **retro-mac and neumorphism carry the same narrow-window rules** (session,
  board order 53-WG, 2026-12-11): the Calendar's stage (마) and the 아이디어
  narrow rules; the window widths where they trip are in the 53-WG and 54-CE
  result sections.
- **Bubble and tip placement** may use CSS anchor positioning; decided in
  `main` (session, handoffs 18–22, item "2b").
- **Fixed `data-*` slots of the shared parts** (session, kit results): the
  tables are in `ORDERS.md` (order 34 for retro-mac, 54-NK for neumorphism,
  54-CK for claymorphism, "### 결과"). Every shared part carries these slots
  from its first build, so the skins stay CSS-only (Architecture Rule 8).
  - neumorphism adds no theme presentation setting (its toast uses
    Default's place); its kit asks two more common slots of every
    theme, hidden where unused: an overflow pill in the 아이디어 lower map's
    columns, and a slot that sets a text line height in px inside plates
    (guards half-pixel blur) — to confirm when the parts are built (54-NK
    result).
  - claymorphism adds no theme presentation setting, but every row, ball and
    card that points at a project always carries the Node colour index
    (`data-c`, or `--c` · `--ci`): the 아이디어 map, the launcher, the parent
    picker, Trash, Archive and Favorites (54-CK result).
  - retro-mac: its menu keyboard focus is a bold rounded outline (mockup
    handoff 18 §6, retro-only rules; the rest of that list is in
    `2026-11-17-korean-first` "Retro-mac review ⑤-가 … ⑤-라").
- **Theme values for the token table** (session): the kit result sections
  hold each theme's measured values (claymorphism: background `#f6eef1`,
  white clay plate `#fcf8f9`, text `#4a2030`, pink `#d6336c` for current and
  on / selected ring, plum `#5b2a3f` for the primary button, danger `#b3261e`,
  eight Node colours light and dark, Onest + Pretendard; neumorphism 54-NK;
  retro-mac order 34 / 53-R); confirm dialogs are 420px on Grid screens and
  480px elsewhere; toast inner padding per theme (claymorphism 12 · 12 · 12 ·
  18). Default and Ink have no kit section: their values come from the final
  board, measured on rendered scenes (`2026-11-10-real-use-feedback`
  "After the mockup").
- **Launcher on the 아이디어 screen:** adding a task there shows "상위 프로젝트
  고르기 [Tab]" (session, mockup handoff 17 §6, drawn on the final board's
  launcher scenes).
- **Theme-only copy is missing from the copy table** (session, handoffs
  18–23, item "2e"): retro-mac's window info line, menu lines, the "즐겨찾기"
  folder, [닫기], [← 계정] and the desktop labels; neumorphism and
  claymorphism add none. They are added as rows to
  `2026-11-17-korean-first/copy/ko-copy.tsv` before the copy-resource phase,
  with their English pairs.
- **retro-mac's theme picker previews** are the kit's dot-pattern plates, not
  previews of each theme (mockup handoff 18, item "2"); to look at again in
  the retro-mac skin phase.
- **Board-only, not carried to `main`:** the final board's own leftovers
  listed in handoffs 20–22 (English screen-reader text in some board scenes,
  empty `<b>` / `<strong>`, demo id `music`, the board's ← → width tail, the
  welcome reveal toast count, the 아이디어 guide ellipsis at 1024, "Added 2d
  ago" in guide scenes, the "Maple Group" demo name, `sidebar-steps.css`
  selectors). `main` builds from this entry, the copy table and the final
  board's look, so none of these reach it.

### Round 2 before the first visual phase (user, 2026-12-12)

- **Board-made drawings may move to `main` as assets** (round-2 item 1):
  Default's 37 icon drawings, retro-mac's pixel icons and the guide pictures
  are Grid's own design output; after review they are imported as `main`
  assets. The board's code, CSS and scene components stay excluded, as above
  ("`main` does not reuse board code"). `CLAUDE.md` References changes in the
  canonical phase.
- Old themes hidden during the rebuild, the four order additions (Korean
  groundwork, 아이디어 screen, task window, Ink skin), feature guides before the
  link and Grid Note after it: `2026-11-10-real-use-feedback/DECISION.md`
  "Phases", "Before the first visual phase".
- Urgent cards blink only when the Grid opens: "Motion" above.
