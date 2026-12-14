<!-- Copied into Git on 2026-12-14 by the visual stage's first /craft-docs as the measurement record the token contract cites (DESIGN_TOKENS.md §Visual Stage Contract). Evidence, not authority: token names in it are proposals; values are computed styles of the final board grid-final-board@d32fc5f, light mode. Its raw/ dumps, screenshots and scripts/ stay outside Git (promotion-prep 04-token folder); re-measure from the pinned board commit when needed. -->

# 04 — Token inventory (draft input for one token table)

- Date: 2026-12-12
- Source: final board `grid-final-board@d32fc5f` (branch `main`), light mode only.
- Status: measurements are facts; every token **name** below is a proposal — [제안]. The planning session and the user decide names, grouping and which rows become tokens.
- Raw data: `raw/<theme>.json` (per-role picks with verbatim computed values and a hex copy, loaded fonts, rendered platform fonts), `raw/dump/<theme>/<scene>.json` (every visible element of every scene), `raw/shots/<theme>/<scene>.jpg` and `raw/shots/<theme>-sheet.jpg` (contact sheets), `raw/_probe2.json` (max-width / border-image probe). Scripts: `scripts/` (`dump.js`, `roles.js`, `probe2.js`, `peek*.js`, `dialogs.js`, `color.js`).

## Table of contents

1. [How it was measured](#how-it-was-measured)
2. [Scene list and routes](#scene-list-and-routes)
3. [Draft token table](#draft-token-table)
4. [Not tokens — structural differences between themes](#not-tokens--structural-differences-between-themes)
5. [Conflicts](#conflicts)
6. [Open naming questions](#open-naming-questions)

## How it was measured

- Standalone Node + Playwright (`chromium.launch({ channel: 'chrome', headless: true })`), viewport 1920×960, deviceScaleFactor 1. One browser per theme run, each run under `perl alarm` with an unref'd 160 s kill timer; no orphan headless Chrome after any run.
- Per scene: `about:blank` → scene URL → `document.fonts.ready` → pointer parked at (1900, 5) → wait 2.4 s (urgent blink) → `getComputedStyle` of every visible element and its `::before`/`::after` → CDP `CSS.getPlatformFontsForNode` for one Korean and one Latin text node per font stack and weight (the faces that actually render).
- Values are **computed**, never the board's authored CSS. Colours are converted to hex for the table (`oklab()` and `color(srgb …)` converted by `scripts/color.js`; `#rrggbb/0.5` means 50 % alpha). Box shadows are the computed strings, shortened only by dropping `px` on zero and spaces; neumorphism and claymorphism computed shadows start with a transparent placeholder layer `rgba(0,0,0,0) 0 0 0 0`, omitted here (it is in the raw JSON).
- **Scaled stage:** neumorphism's Grid scenes (`grid/home`, `grid/project`, `grid/project-aging-due`, `grid/home-node-focus`) are fixed 1920×968 stages shown at scale 0.9917. Computed lengths (radius, shadow, padding, font size) are unaffected; rectangle sizes from those scenes are corrected to stage pixels (÷ 0.9917) in the table and marked "stage". Every other scene of every theme is a fill stage at scale 1.
- The bottom-left grey strip (board chrome) and the board index were excluded.
- Renders done: **75 of 75** for the requested set (15 scenes × 5 themes; "archive grid + archive read" were both rendered, so the set has 16 rows = 80 renders), plus **8 extra scenes × 5 themes = 40** to cover roles the set does not show (keyboard focus ring, guide spot, Grid confirm dialog, other confirm dialog, Trash empty dialog, account dialog, Node colour picker, NEW mark). Total 120 renders, plus 20 probe loads for `max-width` / `border-image`.
- Cross-check: the old board's `ORDERS.md` "### 결과" parts of 53-R (retro-mac), 54-NK (neumorphism), 54-CK (claymorphism); see [Conflicts](#conflicts). Default and Ink have no kit section; the board is the only source.

## Scene list and routes

Default/Ink: `index.html#/<screen>/<default|ink>/<state>`. retro-mac / neumorphism / claymorphism: `retro.html#/<screen>/<state>`, `neu.html#/…`, `clay.html#/…` — the three theme boards use the same `<screen>/<state>` names as the final board, so every scene exists in every theme ("no scene" never occurred).

| # | Scene | Default | Ink | retro-mac / neu / clay |
|---|---|---|---|---|
| 1 | grid home | `#/grid/default/home` | `#/grid/ink/home` | `#/grid/home` |
| 2 | grid project | `#/grid/default/project` | `#/grid/ink/project` | `#/grid/project` |
| 3 | grid project-aging-due | `#/grid/default/project-aging-due` | `#/grid/ink/project-aging-due` | `#/grid/project-aging-due` |
| 4 | task open | `#/task/default/open` | `#/task/ink/open` | `#/task/open` |
| 5 | menu node-point | `#/menu/default/node-point` | `#/menu/ink/node-point` | `#/menu/node-point` |
| 6 | launcher find | `#/launcher/default/find` | `#/launcher/ink/find` | `#/launcher/find` |
| 7 | create bit-new | `#/create/default/bit-new` | `#/create/ink/bit-new` | `#/create/bit-new` |
| 8 | toast restored | `#/toast/default/restored` | `#/toast/ink/restored` | `#/toast/restored` |
| 9 | sidebar fav-2 | `#/sidebar/default/fav-2` | `#/sidebar/ink/fav-2` | `#/sidebar/fav-2` |
| 10 | theme modal | `#/theme/default/modal` | `#/theme/ink/modal` | `#/theme/modal` |
| 11 | ideas rest | `#/ideas/default/rest` | `#/ideas/ink/rest` | `#/ideas/rest` |
| 12 | calendar week | `#/calendar/default/week` | `#/calendar/ink/week` | `#/calendar/week` |
| 13a | archive grid | `#/archive/default/grid` | `#/archive/ink/grid` | `#/archive/grid` |
| 13b | archive read | `#/archive/default/read` | `#/archive/ink/read` | `#/archive/read` |
| 14 | trash rest | `#/trash/default/rest` | `#/trash/ink/rest` | `#/trash/rest` |
| 15 | states loading | `#/states/default/loading` | `#/states/ink/loading` | `#/states/loading` |
| x1 | (extra) keyboard focus on a card | `#/grid/default/home-node-focus` | `…/ink/…` | `#/grid/home-node-focus` |
| x2 | (extra) guide spot | `#/guide/default/welcome/open` | `…/ink/…` | `#/guide/welcome/open` |
| x3 | (extra) Grid confirm dialog | `#/grid/default/home-qa-ask-esc` | `…/ink/…` | `#/grid/home-qa-ask-esc` |
| x4 | (extra) other confirm dialog | `#/ideas/default/trash-confirm` | `…/ink/…` | `#/ideas/trash-confirm` |
| x5 | (extra) Trash empty dialog | `#/trash/default/empty-dlg` | `…/ink/…` | `#/trash/empty-dlg` |
| x6 | (extra) account dialog | `#/account/default/signed` | `…/ink/…` | `#/account/signed` |
| x7 | (extra) Node colour picker | `#/create/default/node-new` | `…/ink/…` | `#/create/node-new` |
| x8 | (extra) NEW mark | `#/grid/default/project-newly` | `…/ink/…` | `#/grid/project-newly` |

The sidebar `fav-2` scene adds two favourites; in retro-mac it renders the same desktop as `grid/home` plus two desktop icons (no new surface values).

## Draft token table

Notation: hex colours; `a/0.5` = alpha; `—` = the theme does not draw this role; `n/m` = no measurement (see note). Sizes in CSS px. Type cells read `size / line-height / weight [tracking] [transform]`. "Where measured" names the scene number above and the board class or role of the element (board classes are evidence only, never names for `main`).

### Surfaces

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--page-bg` | App background behind everything | `#f4f3ee` | `#f1f0e7` | 50 % dither of `#000`/`#fff` (2×2 PNG pattern) | `#e1e6eb` | `#f6eef1` | | 1 `.gf` / theme root |
| `--sidebar-bg` | Rail / sidebar surface | `#fbfaf7` | transparent (page shows through) | transparent (desktop pattern) | `#e1e6eb` (raised plate) | `#fcf8f9` (clay bar) | | 1 `nav.sb` |
| `--sidebar-border` | Rail edge | `1px solid #bfbdb3` (right) | `1px solid #0c7f5a` (right) | — | — (shadow) | — (shadow) | | 1 `nav.sb` |
| `--grid-bg` | Grid area surface | transparent on page | transparent on page | `#fff` (window body) | inset tray, page colour | `#fcf8f9` plate | | 1 `.grid` |
| `--grid-line-color` | Cell lines | `#bfbdb3` 1px + `#8a887f` 9px plus-marks at crossings | `#0c7f5a/0.24` 1px | `#000` 1px dots | none — one dimple per cell (`#b0b8c2` + `#fff` highlight) | none — one dot per cell `#e6d6dd` | | 1 `.cell` |
| `--node-card-bg` | Node (project) card face | none (icon + title, no surface) | `#dae5d9` | none (icon + label) | `#e1e6eb` | Node colour (see Node colours) | | 1 `.node` |
| `--card` | Bit (task) card face | `#ffffff` | `#f1f0e7` | `#ffffff` (+ 15px striped title bar) | `#e1e6eb` | `#fffafb` | | 2 `.bit` |
| `--pane-bg` | Panels: ideas panes, calendar list, trash columns | `#fbfaf7` | `#f1f0e7` (= page) | `#ffffff` windows | `#e1e6eb` raised plate | `#fcf8f9` | | 11 `.ib-pane`, 12 `.cpv`, 14 `.trs-lp` |
| `--well-bg` | Recessed wells inside panes (candidate columns, explorer columns, all-day box) | `#eceae3` | transparent + `1px #0c7f5a/0.24` | `#fff` + 1px border | inset (shadow only) | `#f2e7ec` | | 11 `.ib-well`, `.ex-col`; 12 `.c52-ad` |
| `--popover` | Menu surface | `#ffffff` | `#fbfaf5` | `#ffffff` | `#e1e6eb` | `#fcf8f9` | | 5 `[role=menu]` |
| `--dialog-bg` | Dialogs (task window, create, launcher, confirm, account, theme) | `#ffffff` | `#fbfaf5` | `#ffffff` | `#e1e6eb` | `#fcf8f9` | | 4, 6, 7, 10, x3–x6 |
| `--toast-bg` | Toast | `#1d1d1b` (inverse) | `#f0dadc` | `#ffffff` | `#e1e6eb` | `#fcf8f9` | | 8 `[role=status]` |
| `--toast-border` | Toast edge | `1px #1d1d1b` | `1px #e8559a` | `1px #000` | — | — | | 8 |
| `--tooltip-bg` | Tooltip / key-hint bubble | `#1d1d1b` (r6, 6px tail) | `#0c7f5a` (r0) | n/m (no tooltip in the set) | `#e1e6eb` raised (r12) | `#fcf8f9` raised (r14) | | 12 `.c52-kt` / `.ne-kt` / `.ce-kt` |
| `--overlay-bg` | Veil behind task window / create dialog | `#f4f3ee/0.72` + `blur(3px)` | `#f1f0e7/0.72`, blur 0 | none (back windows only lose their stripes) | `#e1e6eb/0.7` + `blur(2px)` | `#f6eef1/0.72` + `blur(2px)` | | 4 `.bd-backdrop`, 7 `.cr-back` |
| `--overlay-bg-sheet` | Veil behind the theme sheet | `#f4f3ee/0.55` + `blur(4px)` | `#f1f0e7/0.55` + `blur(4px)` | none | same as `--overlay-bg` | same as `--overlay-bg` | | 10 `.sbx-scrim` |
| `--guide-veil` | Guide overlay veil | none on `welcome/open` (spot ring only) | none | none | none | none (kit: 55 % veil with a hole on other steps — not in set) | | x2 |
| `--crumb-bg` | Floating breadcrumb bar | `#fdfdfb` | `#fbfaf5` | — (window stack) | `#e1e6eb` raised | `#fffafb` raised | | 6 `.scr-crumb-bar` |

### Text

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--foreground` | Primary text, Bit title | `#1d1d1b` | `#0c7f5a` | `#000000` | `#333333` | `#4a2030` | | 2 `.bit-title` |
| `--node-title-fg` | Node card title | `#45443f` | `#0c7f5a` | `#000` on `#fff` label | `#333333` | `#4a2030` | | 1 `.node-title` |
| `--muted-foreground` | Secondary / meta (dates, counts, paths, step times) | `#6f6e67` (dates, captions); `#7b7a72` (progress, done); `#5f5e57` (counts, ages) | `#3d7766` | `#000` | `#566070` | `#7a5362` | | 1 `.nd-date`, 2 `.bit-count`, 11 `.scratch-age` |
| `--body-fg` | Dialog body / description | `#45443f` | `#0c7f5a` | `#000` | `#566070` | `#7a5362` | | x3 `.dc-desc` |
| `--placeholder-fg` | Field placeholder | `#a5a399` (create title); `#7b7a72` (add step, idea search); `#8a887f` (trash search) | `#8fc3af` (create); `#4f9d84` / `#3d7766` (search) | stippled text (transparent ink + 50 % pattern) | `#566070` | `#7a5362` | | 7 `.cr-ph`, 4 `.bd-add-ph`, 14 `.trs-ph` |
| `--disabled-fg` | Disabled button text / dim menu row | `#fff` at `opacity .42` on `#1d1d1b` | `#fbfaf5` at `.42` on `#0c7f5a` | stippled text | `#6b7482` | `#957582` on `#f3eaee` | | 7 primary button |
| `--on-selection` | Text on the selected / current fill | `#1d1d1b` (on lime) | `#f1f0e7` / `#fbfaf5` (on green) | `#ffffff` (inverse) | `#3f4fd0` (no fill, blue text) | `#ffffff` (on pink) | | 6 selected row, 11 selected idea |
| `--link` | Inline text action ("변경") | `#1d1d1b` 600 underline | `#0c7f5a` 600 underline | `[변경]` button | raised small button `#333` | raised small button `#4a2030` | | 7 `.cr-link` |
| `--grid-label-fg` | Row/column numbers | — | `#4f9d84` (IBM Plex Mono 10.5/500) | — | — | — | | 1 `.rowno`/`.colno` |

### Accent, selection, focus, hover

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--selection-bg` | Selected / current fill (rail current, selected row, segmented "on", today pill) | `#c6f04d` + `inset 0 0 0 1.2px #1d1d1b` | `#0c7f5a` | `#000000` (inverse) | no fill — pressed inset `#bcc5d1 6px 6px 12px inset, #fff -6px -6px 12px inset` | `#d6336c` (current / on) | | 1 rail home, 6/11 selected rows, 7 toggle |
| `--selected-ring` | Selected-but-not-current marker (clay "pink ring") | — (same fill) | — | — | — | `#d6336c` ring (kit; colour picker shows `#fcf8f9 2px` + `#d6336c 5px`) | | x7 `.cc-sw[data-on]` |
| `--accent` | Accent hue used for marks/emphasis | `#c6f04d` | `#e8559a` | — | `#3f4fd0` | `#d6336c` | | 1, 6, x8 |
| `--hover-bg` | Hovered row / menu item | `#eceae3` (r5) | `#f1f5ef` | `#000` (inverse) | raised `#bcc5d1 2px 2px 4px, #fff -2px -2px 4px` (r12) | `#f8ecf0` + `inset 2px 2px 3px #fff/0.9, inset -2px -3px 4px #7a3050/0.14` (r14) | | 5 `[data-hot]` row |
| `--search-mark` | Matched text highlight | `#c6f04d` bg, r2 | underline `#e8559a`, 700 | underline | inset groove r5, blue 700 | inset groove r5, 700 | | 6 `mark` |
| `--ring` | Keyboard focus colour | `#1d1d1b` | `#0c7f5a` | `#000` (pixel ring image) | `#3f4fd0` | `#4a2030` | | x1, x3 |
| `--ring-width` / `--ring-offset` | Focus ring geometry (outer shadow stack) | button: 2px gap (`#fff`) + 1.5px ring; card: 1.5px ring + 1.5px gap (`#f4f3ee`) + 1.5px ring | 2px gap + 1.5px ring | 8px `border-image` slice (round pixel ring), inset 1px | 2px gap (`#e1e6eb`) + 2px ring | 2px gap (`#fcf8f9`) + 2.5px ring | | x1 `.scr-ring`, x3 default button |
| `--ring-offset-color` | Gap colour inside the ring | `#ffffff` (button) / `#f4f3ee` (card) | `#fbfaf5` (button) / `#f1f0e7` (card) | — | `#e1e6eb` | `#fcf8f9` | | x1, x3 |

### Status

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--destructive` | Danger text/border ("휴지통으로 이동", "휴지통 비우기", "영구 삭제") | `#b3330f` | `#c2347a` | none — `!` triangle icon | `#a71b1b` | `#b3261e` | | 5 danger item, 14 `.trs-empty` |
| `--destructive-fill` | Filled danger button (confirm "지우기") | `#b3330f` bg, `#fff` text | `#c2347a` bg, `#fff` text | plain button | — (raised, red text) | — (white clay, red text) | | x3 |
| `--destructive-soft` | "오늘 삭제 예정" pill | `#b3330f` bg, `#fff` | `#c2347a` bg, `#fff` | `#000` inverse tag | inset pill, `#a71b1b` 700 | `#f5e4e6` + inset `#b3261e/0.22`, `#b3261e` 800 | | 14 `.trs-days` |
| `--success` | Done check fill | `#c6f04d` + `1px #1d1d1b` | `#0c7f5a` | pixel check image | `#454d59` (dark well + white check) | `#e0457b` (pink ball); Node "all done" sticker `#1f8a55` | | 2 `.bit-check` done, `.node-check` |
| `--urgency-near` | D-7…D-4 chip (bg / fg) | `#ffb02e` / `#1d1d1b`, `1px #1d1d1b`, pill | `#eca0bf` / `#6a0f3d` | `#fff` / `#000`, `1px #000` | `#e1e6eb` low raise `#a3aebd 1px 1px 2px, #fff -1px -1px 2px` / `#333` 600 | `#ffd24a` / `#4f3600` + white 1.5px rim | | 1 D-7, 5 D-4 |
| `--urgency-soon` | D-3…D-DAY chip (bg / fg) | `#ff4b2e` / `#1d1d1b` | `#e8559a` / `#f1f0e7` | `#000` / `#fff` + blink | gradient `#fbfcfd→#cfd6de` high raise `#98a4b5 2.5px 2.5px 5px, #fff -2px -2px 4px` / `#333` 700 | `#ff8a73` / `#4d0f05` | | 1 D-3, 2 D-1/D-DAY |
| `--overdue` | 마감지남 chip (bg / fg) | `#ff4b2e` / `#1d1d1b` | `#e8559a` / `#f1f0e7` | `#000` / `#fff` + `1px #fff, 2px #000` double ring + blink | sunk chip `#98a4b5 1.5px 1.5px 3px inset` with raised button inside / `#333` 700 | `#b3261e` / `#ffffff` | | 2 `마감지남` |
| `--overdue-card` | Card tint for an overdue Node | `#ff4b2e/0.15` face | border `#e8559a` + title `#e8559a` | — | — (chip only) | — (chip only) | | 2 `.node[data-urgency=over]` |
| `--urgent-blink` | Urgent chip attention cycle | `scr-cycle-30 30s ease-in-out infinite` (on card) | `scr-cycle-30` on card | `rm6-blink 30s steps(1)` on chip | `rb-neu2-blink 30s linear` | `rb-clay-blink 30s linear` | | 1 |
| `--aging-stagnant` | Aging level 1 (Bit card) | bg `#f9f8f5`, border `1px #8d8c84` | border `#6caf95` + 8px fading bar `#67ac92`, title 400 | no drop shadow (flat) | sunk `#bcc5d1 1.5px 1.5px 3px inset, #fff -1.5px -1.5px 3px inset` | bg `#f1ebe9`, shadow `#7a3050/0.26 0 3px 5px -2px` | | 2 `.bit[data-ag=1]` / `[data-aging=1]` |
| `--aging-neglected` | Aging level 2 (Bit card) | transparent, `1px dashed #8d8c84` | border `#a8ccba` + 12px bar `#96c3af`, title 300 | `1px dotted #000` | bg `#d8dee5`, `#aeb8c5 4px 4px 9px inset, #fff -3px -3px 7px inset` (Node also `opacity .75`) | bg `#e4dddb`, `#7a3050/0.3 0 1px 1.5px`, inset ring `#7a3050/0.08` | | 2 `.bit[data-ag=2]` |
| `--aging-fresh` | Fresh | normal card | normal card | normal card | normal card | normal card | | — |
| `--new-mark` | NEW mark (bg / fg) | `#c6f04d` / `#1d1d1b`, `1px #1d1d1b`, pill, 4px dot | `#e8559a` / `#ffffff`, `1px #0c7f5a`, square | `#000` / `#fff` | raised `#e1e6eb` / `#3f4fd0`, glowing 5px dot | `#cfeafc` / `#0b5a8a`, white rim, rotated −4° | | x8 `.scr-new-mark` / `.rb-new` |
| `--badge` | Count badge (bg / fg) | `#1d1d1b` / `#c6f04d`, `0 0 0 2px #fbfaf7` | `#0c7f5a` / `#f1f0e7` | `#000` / `#fff`, `0 0 0 1px #fff` | raised `#e1e6eb` / `#3f4fd0` | `#c9245f` / `#fff` + glow | | 1 `.sb-badge` |
| `--calendar-dot` | Calendar due dot on the rail | `#ff7a2e`, `1px #1d1d1b` | hollow ring `2px #e8559a` | patterned dot + `1px #000` | radial `#f47b20`→`#b3520a`, glow | `#ff8a73` (level colour) | | 1 `.sb-dot` |
| `--priority-high` / `-mid` / `-low` | Bit priority label colour | all `#1d1d1b` in `1px #bfbdb3` box | all `#0c7f5a` in `1px` box | text only (pixel font) | `#a71b1b` / `#7f5305` / `#134fae` in inset pill | `#b3261e` / `#855c00` / `#17688a` + 6px dot | | 2 `.bit-prio` |

### Node colours (eight project colours)

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--node-color-1…8` | Stored palette (create dialog swatches) | `#e08a6c` `#6fae7c` `#b79ad0` `#e3c256` `#6aa9c7` `#e39ab4` `#e2a25c` `#9ab868` | same 8 swatches (not painted on cards) | 8 patterns instead (white, 12/25/50/75 % dither, h/v stripes, black) | same 8 dots in holes (not painted on cards) | `#fbd9d3` `#d3efdc` `#e6dbf7` `#fbeebf` `#d2ebf7` `#fbd7e6` `#fde0c6` `#e3efc4` | | x7 `[aria-label="색 n"]` |
| `--node-color-n-face` | Where the colour is painted on a card | icon face, mixed toward page ≈50 %: `#e1b9a6` `#b1c8ac` `#cdbfd1` `#e0d1a2` `#afc6cd` `#e2bfc4` `#e1c3a2` `#c1cca5` | — | — | — | card face = palette value; fill level (progress) = darker band, e.g. `#edb8b0`, `#add6bc` | | 1 icon `fill` / clay `.node` |
| `--node-color-n-strong` | Strong side (icon stroke, contrast) | icon stroke `#4b4a45` (all) | — | — | — | kit: `#b83a2b` `#1f7a44` `#6b3fb0` `#8a6200` `#17688a` `#b0306b` `#a8500c` `#4c7414` (not re-measured) | | kit 54-CK |

### Borders and radius

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--border-width` | Default line width | 1px | 1px (3px under archive header) | 1px | 0 (depth only) | 0 (depth only) | | all |
| `--border-strong` | Card / dialog / menu edge | `#1d1d1b` | `#0c7f5a` | `#000` | — | — | | 2, 4, 5 |
| `--border` | Fields, dividers, chips | `#bfbdb3` | `#0c7f5a` (dividers `1px dotted #0c7f5a`) | `#000` | inset groove 3px `#b4bac4 1px 1px 2px inset, #fff -1px -1px 1.5px inset` | `#f2e7ec` 3–4px groove, inset `#7a3050/0.15` | | 7, 11, 5 separator |
| `--border-dashed` | Empty slot / drop zone | `1px dashed #a5a399` (slots), `1px dashed #bfbdb3` (drop day, staged rows) | `1px dashed #8abda8` | 50 % dither fill | inset dimple | `2px dashed #7a3050/0.2` | | 1 `.sb-slot`, 12 `.cal-drop` |
| `--radius-card` | Bit card | 7 | 0 | 0 | 18 | 22 | | 2 |
| `--radius-node` | Node card | — (no surface) | 0 | 0 | 22 | 28 | | 1 |
| `--radius-button` | Buttons | 7 (toolbar 6) | 0 | 0 (frame image) | 17 (h34) / 14 (h28) | 18 (h36) / 14 (h28) | | 7, x3 |
| `--radius-pill` | Pills, chips, badges | 99 (chips), 4 (priority box) | 0 | 0 | 7–14 (chip height ÷ 2) | 7–15 | | 1, 4 |
| `--radius-dialog` | Dialogs | 10 (task, create, launcher, confirm); 12 (account, theme) | 0 | 0 | 24 (create, launcher, confirm, account); 26 (task window); 28 (theme) | 32 | | 4, 7, 10, x3, x6 |
| `--radius-menu` | Menu | 8 | 0 | 0 | 18 | 22 | | 5 |
| `--radius-input` | Text field | 7 (create, add, archive search); 6 (calendar search); 5 (ideas search) | 0 | 0 | 22 (h44) / 24 (h48) / 18 (h36) | 22 / 24 / 18 | | 7, 11, 12, 13a |
| `--radius-toast` | Toast | 8 | 0 | 0 | 20 | 22 | | 8 |
| `--radius-pane` | Panels | 0 (squares inside a 1px box) | 0 | 0 | 24 (archive header 22, tray 26) | 28 (rail 30, Grid plate 32) | | 11, 12, 14 |
| `--radius-row` | List row | 5–6 | 0 | 0 | 12–15 | 14–18 | | 5, 6, 11 |

### Shadows / depth

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--shadow-card` | Card at rest | none | none | `#000 1px 1px 0 0` (Bit) | `#bcc5d1 5px 5px 11px 0, #fff -5px -5px 11px 0` | `#7a3050/0.3 0 6px 11px -3px, #7a3050/0.12 0 1px 2px 0` + inner `::after #fff/0.9 3px 4px 6px inset, #7a3050/0.14 -3px -5px 8px inset` (Bit: `#fff 2px 3px 5px inset, #7a3050/0.1 -2px -4px 7px inset`) | | 1, 2 |
| `--shadow-card-raised` | Card hovered / menu open | `filter: drop-shadow(#000/0.16 0 6px 8px)` + `translateY(-2px)` | outline `2px #0c7f5a`, offset −2px | — | `#bcc5d1 7px 7px 14px 0, #fff -7px -7px 14px 0` + −2px | `#7a3050/0.32 0 11px 18px -4px, #7a3050/0.12 0 2px 3px 0` + −2px | | 5 card with menu open |
| `--shadow-pressed` | Pressed / current (inset) | `#1d1d1b 0 0 0 1.2px inset` (with lime) | — | inverse | `#bcc5d1 3px 3px 6px 0 inset, #fff -3px -3px 6px 0 inset` | `#7a3050/0.2 2px 3px 5px 0 inset, #fff/0.9 -2px -2px 4px 0 inset` | | 1 rail, x6 account button |
| `--shadow-field` | Text field (inset) | none | none | `#000 0 0 0 1px inset` | `#bcc5d1 6px 6px 12px 0 inset, #fff -6px -6px 12px 0 inset` | same as `--shadow-pressed` on `#f2e7ec` | | 7, 14 |
| `--shadow-pane` | Panels | none | none (archive read blocks: `#0c7f5a 4px 4px 0 0`) | `#000 1px 1px 0 0` | `#bcc5d1 8px 8px 16px 0, #fff -8px -8px 16px 0` | `#7a3050/0.2 0 12px 26px -8px, #7a3050/0.06 0 2px 4px 0, #fff 0 3px 4px 0 inset, #7a3050/0.06 0 -4px 8px 0 inset` | | 11, 12, 14 |
| `--shadow-dialog` | Task window, create, launcher | `#1d1d1b/0.18 0 24px 56px 0` | `#0c503c/0.2 0 24px 48px 0` | `#fff 0 0 0 2px inset, #000 0 0 0 4px inset` (double frame; task window: `#000 1px 1px 0 0`) | `#bcc5d1 14px 14px 28px 0, #fff -14px -14px 28px 0` | `#7a3050/0.34 0 24px 48px -12px, #7a3050/0.1 0 4px 10px 0, #fff 0 3px 4px 0 inset, #7a3050/0.06 0 -4px 8px 0 inset` | | 4, 6, 7 |
| `--shadow-dialog-confirm` | Confirm dialogs | `#1d1d1b/0.24 0 24px 56px 0` | `#0c503c/0.26 0 24px 48px 0` | as dialog | as dialog | as dialog | | x3, x4, x5 |
| `--shadow-sheet` | Account / theme sheets | `#1d1d1b/0.22 0 24px 60px 0` | `#0c503c/0.25 0 24px 50px 0` | as dialog | as dialog | as dialog | | 10, x6 |
| `--shadow-menu` | Menu | `#1d1d1b/0.16 0 16px 32px 0` | `#0c503c/0.22 0 16px 28px 0` | `#000 1px 1px 0 0` | `#bcc5d1 8px 8px 16px 0, #fff -8px -8px 16px 0` | `#7a3050/0.32 0 11px 18px -4px, #7a3050/0.12 0 2px 3px 0, #fff/0.9 3px 4px 6px 0 inset, #7a3050/0.14 -3px -5px 8px 0 inset` | | 5 |
| `--shadow-toast` | Toast | `#000/0.14 0 10px 26px 0` | `#000/0.14 0 10px 26px 0` | `#000 1px 1px 0 0` | `#bcc5d1 8px 8px 16px 0, #fff -8px -8px 16px 0` | as menu | | 8 |
| `--shadow-bubble` | Guide balloon / quit bar | `#1d1d1b/0.16 0 14px 34px 0` (quit bar `0 8px 22px`) | `#0c7f5a 4px 4px 0 0` | — (9-slice image) | `#bcc5d1 8px 8px 16px 0, #fff -8px -8px 16px 0` | as menu | | x2 |
| `--shadow-button` | Ordinary button | none | none | frame image | `#bcc5d1 3px 3px 7px 0, #fff -3px -3px 7px 0` | `#7a3050/0.32 0 4px 8px -3px, #7a3050/0.12 0 1px 2px 0, #fff/0.9 2px 2px 3px 0 inset, #7a3050/0.14 -2px -3px 4px 0 inset` | | 7 cancel |
| `--shadow-button-default` | Default (Enter) button | ink fill `#1d1d1b`, `#fff` 700 | green fill `#0c7f5a`, `#f1f0e7` | thick frame | `#bcc5d1 6px 6px 12px 0, #fff -6px -6px 12px 0` (one step higher) + 700 | plum `#5b2a3f` + `#4a1428/0.5 0 5px 10px -3px, #4a1428/0.2 0 1px 2px 0, #fff/0.3 2px 3px 4px 0 inset, #1e000c/0.3 -2px -3px 5px 0 inset`, `#fff` 700 | | 14 restore, x3 |
| `--shadow-selected` | Selected fill depth | — | — | — | inset 6/6/12 (see `--selection-bg`) | `#d6336c/0.55 0 5px 9px -3px, #fff/0.35 2px 3px 4px 0 inset, #780a32/0.3 -2px -3px 5px 0 inset` | | 6, 11, 14 |

### Type

Font faces (from `document.fonts` and CDP rendered-font checks):

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--font-sans` | UI text (Latin) | Hanken Grotesk 400/500/600/700/800 | IBM Plex Mono 300–600 (body, buttons, meta) | GridSys (bitmap, 12px) | Inter 400–700 | Onest 400–800 | | all |
| `--font-display` | Titles, names, sidebar labels | = `--font-sans` | Pixelify Sans 400–600 (uppercase) | = `--font-sans` (24px titles use letter-spacing 1px + `text-shadow 1px 0` as bold) | = `--font-sans` | = `--font-sans` | | 10, 11, 14 |
| `--font-ko` | Korean glyphs | Pretendard Variable via `GridKo Sans` (100 %) and `GridKo Sans 96` (96 % size, Grid cards) | IBM Plex Sans KR (Plex stack); Galmuri11 Bold / Galmuri11 Regular / Galmuri14 Regular per size face (`GKP g11b <px>` …) in the Pixelify stack | Galmuri9 Regular (`RkKo-g9`; 9px label face `RkKo9-g9` drawn at 12px via size-adjust) | Pretendard Variable (`NkKo`, 100 %) | Pretendard Variable (`CkKo`, 100 %) | | CDP platform fonts, all scenes |
| `--font-label` | Tiny Latin labels | = sans | = Plex | GridLabel (bitmap, 9/10) | = sans | = sans | | 1 progress, x8 |

Sizes (size / line-height / weight / tracking):

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--text-node-title` | Grid Node card title | 12/15.6/500 | 14/14.28/600 Pixelify upper | 12/14/400 | 12/15/600 −0.12 | 12/15/600 −0.12 | | 1 |
| `--text-bit-title` | Bit card title | 13.5/17.55/500 | 13.5/16.875/500 Plex | 12/16/400 | 13.5/18/500 −0.07 | 13.5/18/600 −0.135 | | 2 |
| `--text-meta` | Card meta: date, progress | 9.5/12.35/600 +0.19 upper (date); 10/10/500 (progress) | 10/11.5/600 Plex upper | 9/12 (Korean) · 9/10 GridLabel | 10/14/500 | 10/14/600 | | 1 `.nd-date` |
| `--text-chip` | Due / urgency chip | 9.5/9.5/700 +0.19 upper | 10/11.5/600 (card), 10.5/13.65/600 (Bit) | 9/12 | 10/14/700 (soon) · 600 (near) | 10/14/700 | | 1, 2 |
| `--text-priority` | Priority label | 9/11.7/700 +0.54 upper | 9/11.7/500 +0.54 upper | 9/12 | 10/14/600 +0.2 | 10/14/700 +0.2 | | 2 |
| `--text-dialog-title` | Task window title | 22/28.6/700 −0.22 | 20/26/600 Plex | 24/28/400 +1 (shadow-bold) | 20/28/700 | 20/26/700 | | 4 |
| `--text-sheet-title` | Theme sheet title | 26/33.8/800 −0.26 | 28/36.4/400 Pixelify +1.12 upper | 12/14/400 | 26/34/700 | 26/34/800 | | 10 |
| `--text-account-title` | Account dialog title | 22/27.5/800 −0.22 | 22/27.5/600 Pixelify +0.44 | 24/28/400 +1 | 17/24/700 | 18/24/700 | | x6 |
| `--text-confirm-title` | Confirm dialog title | 18/23.4/800 | 20/26/600 Pixelify +0.4 | 12/14/700 | 15/22/700 | 16/22/700 | | x3, x4, x5 |
| `--text-context-title` | Big title of the selected idea | 26/33.8/800 −0.26 | 30/30/600 Pixelify upper | n/m (window title 12/14) | 26/34/700 −0.26 | 28/36/700 −0.28 | | 11 |
| `--text-page-title` | Screen title (Trash, Archive) | Trash 26/28.6/800 −0.26; Archive 30/34.5/800 −0.3 | Trash 24/26.4/600; Archive 40/38/600 Pixelify upper | window title 12/14 | Trash 22/30/700 −0.44; Archive 26/32/700 −0.52 | Trash 24/32/700 −0.24; Archive 28/36/700 −0.28 | | 13a, 14 |
| `--text-body` | Dialog body | 13.5/20.25/400 | 13/19.5/400 | 12/14/400 | 13/19/400 | 13/19/400 | | x3 |
| `--text-button` | Button label | 13.5/17.55/700 | 13/16.9/600 | 12/14/400 | 13/16.9/600 (default 700) | 13/18/600 (default 700) | | 7, x3 |
| `--text-menu-item` | Menu item | 13.5/17.55/500 | 13/16.9/500 | 12/14/400 | 13/18/500 | 13/18/600 | | 5 |
| `--text-toast` | Toast message | 13/18.2/500 | 13/18.2/500 | 12/16/400 | 13/18/500 | 13.5/20/600 | | 8 |
| `--text-sidebar-label` | Sidebar item label | — (icon rail, no labels) | 16/20.8/400 Pixelify +0.32 upper | 12/14/400 (desktop icon label on `#fff`) | — | — | | 1, 9 |
| `--text-column-head` | Section / column head (launcher group, calendar weekday) | 11/14/700 +0.66 upper; weekday 11/14.3/800 +0.88 | 11/14/600 +0.44 upper; weekday 11/14.3/600 +0.88 | 12/14/400 | 11/14/600; weekday 12/16/600 | 11.5/14/700; weekday n/m | | 6 `.ck-cap`, 12 |
| `--text-caption` | Field label, tiny caption, kbd | 11/14/700 +0.66 upper (label); kbd 10.5–11/600 | 11/14/600 +0.44 upper | 9/10 GridLabel | 11.5/14/600 | 12/14/700 | | 7 `.cr-label` |
| `--text-badge` | Count badge | 10.5/10.5/700 | 10.5/10.5/700 Plex | 9/10 GridLabel | 10/10/600 | 10/10/700 | | 1 |

### Sizes and spacing

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--sidebar-width` | Rail / sidebar width | 68 (icon rail, 44 buttons) | 212 (labelled sidebar, 183×38 items) | 120 desktop icon column (104×55 icons) + 20 menu bar | 56 floating plate, 16 inset (stage); 40 buttons | 60 clay bar, 16 inset; 42 buttons | | 1 |
| `--grid-padding` | Space around the Grid | 14 16 16 14 inside main | grid at x 240 / y 24 (gutter holds row/col numbers) | inside window: title 18 + info bar 22 | tray padding 8 (stage) | plate padding 6, 16 from edges | | 1 `.grid` |
| (derived) cell size at 1920×960 | Cell | 101.2 × 103.2 | 92.5 × 102.3 | 96 × 88 | 100 × 102 (stage) | 100 × 100 | | 1 `.cell` |
| `--node-size` | Node card box | 100 × 102 (icon 50) | 93.5 × 103.3 (fills cell) | 92 × 88 (icon 32) | 88 × 88 (knob 26, icon 16) | 86 × 86 (icon 24) | | 1 |
| `--bit-height` | Bit card height (2 columns wide) | 62 (184 wide) | 55.6 / 37 (175 wide) | 52 (181 wide) | 58 (190 wide) | 58 (190 wide) | | 2 |
| `--dialog-width-confirm-grid` | Grid confirm dialog | 420 | 420 | 420 | 420 | 420 | | x3 |
| `--dialog-width-confirm` | Other confirm dialogs | 480 | 480 | **520** | 480 | 480 | | x4, x5 |
| `--dialog-width-task` | Task window | 640 | 640 | 640 | 640 | 640 | | 4 |
| `--dialog-width-create` | Create dialog | 520 | 520 | 520 | 520 | 520 | | 7 |
| `--launcher-width` | Launcher | 640 | 640 | 640 | 640 | 640 | | 6 |
| `--dialog-width-account` | Account dialog | 560 | 560 | 560 | 560 | 560 | | x6 |
| `--dialog-width-sheet` | Theme sheet | 1180 | 1180 | 740 | 1180 | 1180 | | 10 |
| `--dialog-padding` | Dialog padding | confirm 24 24 20 24; account 24 28 | same as Default | 18 20 16 72 (icon column) | 24 26 22 26 | 22 22 20 22 | | x3, x6 |
| `--toast-max-width` | Toast max width | 400 (computed `max-width`) | 400 | none — fixed 430 | none (356 measured) | 400 | | 8 probe |
| `--toast-padding` | Toast padding | 14 12 14 16 | 14 12 14 16 | 10px header bar + text, 5px timer | 10 12 10 20 | 12 12 12 18 | | 8 |
| `--menu-width` | Menu width | 260 | 292 | 180 (min-width) | 260 | 260 | | 5 |
| `--button-height` | Dialog / action button | 36 (trash detail 38, toolbar 34, small 30) | 36 | 20 | 34 (small 28) | 36 (small 28) | | 7, 14, x3 |
| `--input-height` | Text field | 46 (create title), 36 (search, add) | 46 / 36 | 22 / 20 | 44 (create), 48 (launcher), 36 | 44, 48, 36 | | 7, 6, 11 |
| `--launcher-input-height` | Launcher input row | 56 | 56 | 22 | 48 | 48 | | 6 |
| `--row-height` | List / menu row | 36–38 (menu 36, launcher 38, idea 37.5) | 38–40.5 | 16 (menu) / 22 (list) | 36–38 | 34–38 | | 5, 6, 11 |
| `--icon-size` | UI icon | 20 (rail), 15 (inline) | 18 | 32 pixel art (rail and Node icons) | 19 (rail, stage) | 20 (rail) | | 1 svg |
| `--check-size` | Bit done check | 20 | 16 | 12 | 20 | 21 | | 2 |

### Motion (from computed `transition` / `animation`)

| Token name [제안] | Role | Default | Ink | retro-mac | neumorphism | claymorphism | Dark (empty) | Where measured |
|---|---|---|---|---|---|---|---|---|
| `--motion-card` | Card hover / lift | `transform, filter .16s cubic-bezier(.34,1.3,.64,1) / ease-out` | `outline-color .12s ease-out` | none (steps) | `transform, box-shadow .15s ease-out` | `transform, box-shadow .16s ease-out` (bg .12s) | | 1, 2 |
| `--motion-control` | Button / rail press | n/m (no transition on rail buttons) | n/m | none | `box-shadow, color .15s ease-out` | `background-color, box-shadow, color .15s ease-out` | | 13a rail |
| `--motion-seg-knob` | Segmented switch knob | instant | instant | instant | `transform .15s ease-out` | `left .15s ease-out` | | 7, 13a |
| `--motion-tooltip` | Tooltip fade | `opacity .12s ease` | n/m | — | n/m | n/m | | 12, 13b |
| `--motion-caret` | Text caret blink | `1s steps(1) infinite` | same | `1.06s steps(1)` | `1s steps(1)` | `1.1s steps(1)` | | 6, 7 |
| `--motion-spinner` | Loading spinner | `.9s linear infinite` | `.9s linear` | pixel watch frames | `1s linear` | `.9s linear` | | 15 |
| `--motion-new-in` | NEW mark appear | n/m (no animation) | `.15s ease-out` | none | `.2s ease-out` | `.2s ease-out` | | x8 |
| `--motion-guide-pulse` | Guide spot breathing | `2.4s cubic-bezier(.45,0,.25,1) infinite` (pointer loop) | same | `rm6-blink 6s steps(1) once` | `2.4s ease-in-out infinite` | `2.4s ease-in-out infinite` | | x2 |
| `--motion-crumb` | Breadcrumb unfold | `.26s cubic-bezier(.2,.7,.2,1)` | same | — | n/m | n/m | | 6 |
| (open/close) | Menu, dialog, toast open/close | not readable: static scenes show settled state (`animation: none`) | same | same | same | same | | 4, 5, 7, 8 |

**Count:** 135 proposed token rows (`--node-color-1…8` and `--priority-high/-mid/-low` each counted as one row; the derived cell size and the open/close motion row are not counted).

## Not tokens — structural differences between themes

Candidates for the "theme presentation settings" list (Rule 8 amendment), not values:

1. **Navigation shell.** Default = 68px icon rail, no labels, tooltips. Ink = 212px labelled sidebar with `⌘K` hint and row/column numbers on the Grid. retro-mac = desktop: 20px menu bar (Grid · 파일 · 이동 · 특수), 120px column of desktop icons, everything else in windows. neumorphism = 56px floating plate inset 16px. claymorphism = 60px clay bar inset 16px, radius 30.
2. **Breadcrumb form.** Default/Ink/neu/clay: floating crumb bar over the Grid (launcher scene). retro-mac: the stack of parent windows is the breadcrumb (always visible; Rule 8 amendment already recorded in the kit).
3. **Windows vs panes.** retro-mac puts every screen in windows with striped title bars, info bars, scroll bars, grow box; ideas/calendar/trash are several windows on the desktop, not panes inside one frame.
4. **Toast position and form.** Default top-left beside the rail (80, 20), dark inverse; Ink top-left beside the sidebar (224, 17), pink tint; neumorphism (100, 26) and claymorphism (104, 28) top-left, page-coloured; retro-mac bottom-centre 430px notice with a 10px header bar and a stepped timer bar.
5. **Dialog veil.** Default/Ink/neu/clay dim the page; retro-mac never veils — background windows only lose their stripes (except the "removed elsewhere" ideas case per kit).
6. **Theme sheet.** retro-mac uses a 740px dialog with small pictures; others a 1180px sheet with live previews.
7. **Grid drawing.** Default lines + plus-marks; Ink 24 % lines + A–R / 1–9 labels; retro dotted cells inside a window; neu inset tray with one dimple per cell; clay white plate with one dot per cell.
8. **Node card anatomy and progress.** Default: icon + title + "4/18" text. Ink: tinted card with dotted rule and "n/m개" count. retro: pixel icon + label + mini bar. neu: raised plate + progress ring, no numbers. clay: coloured piece with a fill level, no numbers.
9. **Urgency language.** Colour chips (Default, Ink, clay); chip height ladder (neu: low raise → high raise → sunk "마감지남" with a button inside); inverse chip + blink + double ring (retro).
10. **Aging language.** Default dashed outline; Ink fading bar under the card + lighter title weight; retro flat → dotted; neu sinks into the surface and dims; clay dries (grey-brown clay).
11. **Danger signal.** Red-family colour in four themes; retro-mac uses a `!` triangle and position only.
12. **Default (Enter) button.** Default ink fill; Ink green fill; retro thick frame; neu one step higher + bold, no colour; clay plum fill.
13. **Selected vs current.** clay splits fill (current/on) from ring (selected); the other themes use one treatment.
14. **Node colours.** Painted only in Default (icon faces) and claymorphism (card faces, balls on rows — the kit asks every Node-pointing row to carry the colour index `data-c`). Ink/neu keep the swatches in the create dialog only; retro replaces colours with 8 fill patterns.
15. **Archive cover form.** Default card with band + icon block; Ink "date poster" (30px date); retro cover window with dithered picture; neu drawer (name plate + handle); clay coloured poster 200×222.
16. **Calendar today.** Default outlined column; Ink filled header; retro inverted header; neu deeper well; clay raised white column on a sunk week.
17. **Fixed `data-*` slots.** neu/clay kits name shared slots (`data-surface`, `data-part`, `data-tone`, `data-variant`, `data-hot/pressed/focus/disabled/busy`, `data-urgency`, plus clay's `data-c`); Default/Ink scenes use classes only. The common components in `main` would need to emit these slots for every theme.
18. **Size-dependent Korean faces.** Ink switches Galmuri faces by px size; retro draws 9px slots in a 12px Korean face via size-adjust. This is font-loading structure, not a single token.
19. **Text transform.** Ink headings/labels are uppercase (Pixelify); others never transform Korean but Default uppercases Latin meta/chips.

## Conflicts

Kit result (old board `ORDERS.md`) vs measurement:

| # | Where | Kit / expected | Measured | Note |
|---|---|---|---|---|
| 1 | retro-mac Korean font | 53-R 결과: Galmuri11 Bold 12px (`RkKo`), `--f-sys` 12/14, `--f-lab-ko` 9/12, `--f-big` 24/28 | Galmuri9 **Regular** (`RkKo-g9`, `RkKo9-g9`) on every scene; sizes 12/14, 9/12, 24/28 agree | Face changed after the kit (53-RF font comparison is the likely cause; not re-read). Bold is faked with `text-shadow 1px 0` + `letter-spacing 1px`. |
| 2 | retro-mac NEW mark | 53-R 결과 판단 ⑤: "새로" black tag | `NEW`, 9px, black tag | Text changed later; value (inverse tag) agrees. |
| 3 | neumorphism toast width | 54-NK: "toast r20 400폭" | radius 20 ✔; width 356 with `max-width: none` | Default/Ink/clay compute `max-width: 400px`; neu has no cap. |
| 4 | neumorphism dialog radius | 54-NK: "대화 상자 · 확인 창 r24 14/14/28" | r24 + 14/14/28 ✔ for create, launcher, confirm, account; task window r26; theme sheet r28 | Two extra radii. |
| 5 | neumorphism others | rail 56 + 16, card 5/5/11, pane 8/8/16, dialog 14/14/28, button 34 r17, field 36 inset 6/6/12, focus 2 + 2 blue, disabled `#6b7482`, blue `#3f4fd0`, danger `#a71b1b`, priority `#7f5305`/`#134fae`, check `#454d59`, veil 70 % + 2px blur, type 12/15 600 · 10 · 13.5/18 · 26/34 | all agree | Bit title has −0.07px tracking not in the kit. |
| 6 | claymorphism | Node colours ×8, pink `#d6336c`, badge `#c9245f`, check `#e0457b`, plum `#5b2a3f`, red `#b3261e`, yellow `#ffd24a`, coral `#ff8a73`, green `#1f8a55`, NEW `#cfeafc`, disabled `#957582` on `#f3eaee`, reason `#7a5362`, field `#f2e7ec`, radii 28/32/22/22, button 36 r18, focus 2 + 2.5, max toast 400, type 12/15 600 · 10/14 · 13.5/18 · 28/36 | all agree | Focused fields use `#f6edf1`, not `#f2e7ec` (two field colours). |
| 7 | Dialog-width expectation | Grid dialogs 420, others 480 | 420 everywhere ✔; others 480 in four themes, **520 in retro-mac** (`ideas/trash-confirm`, `trash/empty-dlg`) | retro widened its alert boxes (72px icon column). |
| 8 | Dialog-head split | Default: theme 26 vs account 22; neu 26/17/17 | Default: task 22, theme 26, account 22, confirm 18, context title 26. neu: task 20, theme 26, account 17, confirm **15**. clay: 20 / 26 / 18 / 16. Ink: 20 / 28 / 22 / 20. retro: 24 / 12 / 24 / 12. | Four title levels exist in every theme; neu confirm is 15, not 17. |

Two values for one role inside a theme:

| # | Theme | Role | Values | Where |
|---|---|---|---|---|
| 9 | Default | Placeholder text | `#a5a399` (create title), `#7b7a72` (add step, idea search), `#8a887f` (trash search) | 7, 4, 11, 14 |
| 10 | Default | Search field radius | 5 (ideas), 6 (calendar), 7 (archive, trash) | 11, 12, 13a, 14 |
| 11 | Default | Dialog radius | 10 (task, create, launcher, confirm) vs 12 (account, theme) | 4, 7, x3 vs 10, x6 |
| 12 | Default | Dialog shadow alpha / blur | .18 · 56 (windows), .24 · 56 (confirm), .22 · 60 (sheets) | 4, x3, 10 |
| 13 | Default | Focus ring shape | card: 1.5 ring + 1.5 gap + 1.5 ring (`#1d1d1b`/`#f4f3ee`); button: 2 gap `#fff` + 1.5 ring | x1 vs x3 |
| 14 | Default | Secondary text greys | `#6f6e67`, `#7b7a72`, `#5f5e57`, `#45443f` used for overlapping "meta / muted" roles | 1, 2, 11, x3 |
| 15 | Default / Ink | Veil blur | Default 3px (task, create) vs 4px + 55 % (theme); Ink 0px (task, create) vs 4px (theme) | 4, 7, 10 |
| 16 | Ink | Pink family | `#e8559a` (urgency, overdue, NEW, toast border, cal dot) vs `#c2347a` (danger) vs `#8f1d55` (toast text) vs `#9c2160` (parent-deadline pill border) | 1, 5, 8, 4 |
| 17 | Ink | Archive read leftovers | date chip `#fff` r4, `dt` text `#6f6e67`, meta `#45443f`, h1 Plex 22/800 — Default greys and radius inside an Ink screen | 13b `.a52-rc-date`, `dt`, `.a52-bm` |
| 18 | neumorphism | Dialog radius | 24 / 26 / 28 (see #4) | 4, 7, 10 |
| 19 | claymorphism | Field colour | `#f2e7ec` (rest) vs `#f6edf1` (focused) | 14, 7 |
| 20 | Default | Toolbar button height | 30 (ideas small), 34 (trash empty, sort), 36 (dialogs), 38 (trash detail) | 11, 14, 7 |

## Open naming questions

1. **Reuse shadcn names or not.** `--card`, `--popover`, `--foreground`, `--muted-foreground`, `--border`, `--ring`, `--destructive` exist in `DESIGN_TOKENS.md`. `--primary` there means "interactive blue"; on the board the Default lime is a *selection* colour, not a primary. Keep `--primary` for the Enter button (ink / green / frame / higher plate / plum) and add `--selection-*`?
2. **Node card vs Bit card.** Default draws no Node surface; Ink/neu/clay do. One `--card` plus `--node-card-*`, or two families?
3. **Selection split.** One `--selection-bg` (current = selected = on) or three (`--current-*`, `--selected-*`, `--on-*`) to cover clay's fill-vs-ring split?
4. **Composite vs atomic depth tokens.** neu needs paired dark/light shadows and clay needs outer + inner layers (some on `::after`). Name full `box-shadow` strings per role (`--shadow-card`, `--shadow-pressed` …) rather than colour components?
5. **Urgency naming.** Two levels + overdue: `--urgency-near` (D-7…D-4) / `--urgency-soon` (D-3…D-DAY) / `--overdue`, each with `-bg`/`-fg`/`-shadow`? The existing `--urgency-1/2/3` are three levels by day count — replace or map?
6. **Aging naming.** Existing `--aging-*-filter` are filters; the board uses surface/border/shadow changes (and Ink a bar). Replace with surface tokens per level?
7. **Dialog title levels.** Four sizes per theme (task window, sheet, account, confirm) plus page and context titles — name by role (`--text-dialog-title`, `--text-sheet-title`, `--text-confirm-title`, `--text-page-title`, `--text-context-title`) or by scale step (`--text-title-1…4`)?
8. **Type token shape.** One composite per role (size/line-height/weight/tracking/transform) or separate scales? Ink needs `text-transform: uppercase` and a different face (`--font-display`) on the same roles.
9. **Korean face per theme.** `--font-ko` as a family list, with Ink's size-dependent Galmuri faces and retro's size-adjusted 9px face handled in font loading rather than tokens?
10. **Radius tokens for zero-radius themes.** Keep per-role radius tokens even though Ink/retro are 0 everywhere and Default has 5/6/7 for the same input role (#10)?
11. **Veil.** `--overlay-bg` + `--overlay-blur`, and a separate sheet veil, or one veil (Default/Ink have two)?
12. **Toast colours.** Default's toast is inverse (dark on light page); a `--toast-*` family rather than reusing `--popover`?
13. **Danger name.** Keep `--destructive` (existing) or `--danger`? retro-mac has no danger colour at all (icon only).
14. **Node colours.** Store 8 palette tokens; are the painted faces (Default ≈50 % mix toward the page, clay pastel + strong side) derived in CSS (`color-mix`) or separate tokens per theme?
15. **Patterns.** retro-mac needs pattern images (desktop dither, disabled stipple, title-bar stripes, 8 Node patterns, focus ring border-image) — tokens (`--pattern-*`) or theme presentation settings?
16. **Focus ring shape.** `--ring`, `--ring-width`, `--ring-offset`, `--ring-offset-color`: Default uses two shapes (card vs button); one token set or two?
