# Comparison maps

One JSON file per surface (`grid.json` …), read by `run.mjs --map <name>`. A map pairs board
elements with `main` elements where the fixed `data-*` slots (DESIGN_TOKENS Visual Stage Contract)
do not pair them yet; slot pairs are found without a map entry. A later task replaces an entry
with slots once both sides carry them.

```jsonc
{
  "board": { "stage": ".scr-fit", "hide": [".fb-strip"] },          // scaled stage; board chrome to hide
  "main": { "ready": "main[data-testid=display-level]",              // wait for this before steps
            "hide": ["nextjs-portal", "[data-state-switch]"] },      // dev-only chrome to hide
  "scenes": {
    "<name>": {
      "board": "#/grid/default/home",            // board route, without a width suffix
      "boardWidths": [1920],                     // optional: widths the board draws (default 1920, 1280, 1024);
                                                 //   another width keeps the board at 1920 ("board at 1920")
      "main": "/grid/{사이트 개편}",               // main path; {title path} takes the fixture's id
      "widths": ["1920x960", "1024x768"],        // optional, this is the default
      "boardSteps": [], "mainSteps": [],         // optional: { "click" | "rightClick" | "hover" | "focus" | "press" | "waitFor" | "wait": … }, one action a step
                                                 //   or { "fill": <field>, "value": <text> };
                                                 //   or { "day": 1 }: main's open date picker, that many days
                                                 //   from today, whatever its month (never a day by its number);
                                                 //   a "hover" keeps the pointer there for the capture;
                                                 //   or { "drag": <selector>, "by": [x, y] }: lifted by mouse, moved so many
                                                 //   pixels and held there for the capture (the last step of a scene)
      "ready": "…",                              // optional: waited for instead of the map's `main.ready`
      "mainReady": "…",                          // optional: an element that proves main drew its data
      "variant": "rest",                         // optional: the board's items of the Archive and the Trash (below)
      "ownGuest": true,                          // optional: a guest that no other scene sees, for steps that write
      "origin": { "board": "…", "main": "…" },   // optional: top-left of this element is (0, 0) for
                                                 //   top-level entries (a window; a part itself);
                                                 //   "self": each top-level element from itself
                                                 //   (a part against a catalog specimen, parts.json)
      "entries": ["sidebar", "node-card", …]     // map entries compared in this scene
    }
  },
  "parts": { "<name>": { …same fields as a scene, usually one entry… } },
  "entries": [
    {
      "name": "node-card",
      "kind": "item",              // item: a data row or card (one-sided = data difference, its text is data);
                                   // chrome: the UI frame (one-sided = unpaired, its text is copy)
      "parent": "…",               // optional: look inside each element of that entry; key = parent's key
      "compareText": true,         // optional: compare the element's text
      "text": "data",              // optional: a chrome entry whose text is data (a date, a count):
                                   //   a difference goes to data, not copy
      "board": { "selector": "…", "key": "text:.node-title", "cell": { "grid": "…", "cols": 18, "rows": 9 } },
      "main":  { "selector": "…", "key": "attr:aria-label", "cell": { "closestAttr": "data-position" },
                 "keyMap": { "Home": "home" }, "limit": 1 }
    }
  ]
}
```

A child entry's offsets are measured from its parent's element, so a card in another cell does not
move its children; top-level entries are measured from `origin` (default: the board's stage or the
page). An entry that matches nothing on a side is printed as a warning and named in the report.

A date follows the day of the run, so its text is data (`"text": "data"`). The days of a picker are of
kind `item`, in four entries (today, chosen, outside, the rest): their places in the month are not
compared, their colours and sizes are. What stays listed without being a fault: the width of a date
and the place of what stands beside it, today dimmed on a month's last day or, when the 1st is a
Sunday, not drawn, and the height of a month of six weeks.

The question in `create-due-conflict` differs from the board by decision (user, 2026-12-26, Phase 67
Task 313): both items by their titles, in the first sentence, the rows and the last one, where the
board has 이 할 일 and (상위); the project's old date in a lighter grey and struck through, with an
arrow to the new date, where the board underlines it; and the button 함께 조정. The scene's entries
pair the window behind the question, not the question, so this shows in its pictures alone.

The scenes `task-*` of the task window differ from the board by decision (Phase 68 Tasks 315 and 321): the date
and the time alone in the row, without 오늘 and 이번 주, a `×` on the date and one on the time for the row's last one, one more step with a time, the parent's
deadline 14 days away without a colour and in a line of its own above the title, with the project's icon and name, so
what follows stands 28px lower, without the divider. In `task-deadline` and `task-time` the suggested days and
times are `main`'s alone, and `task-conflict` has the question's kept differences of `create-due-conflict` (Task 316).
A step's date is a quiet pill, where the board has plain text (proposal `options/b5-step-a`), so the rows with one are taller.
`task-adding`, `task-reorder` and `task-long` add steps to one task, so
they stand last and in this order.

The row of dates in the `create-*` scenes differs in the same way (Phase 68 Task 321): the board's 오늘 and 이번 주 have
no pair, so the date and the time stand further left. The date opens a list first, so a scene that needs the calendar
presses its last row (`[role=menuitem]`) before `{ "day": … }`. A chosen priority has its colour where the board has none.

The rail pairs by `data-sidebar-key` on `main` and `data-key` on the board, and its steps press by key, so no
name breaks it (Phase 70 Task 324). Labels in English elsewhere: `main` has few fixed slots yet, so some selectors
use its English `aria-label`s and button text. A task that moves
those strings into the Korean resources (Task 280 and later) updates this map in the same commit;
an entry selector that matches nothing is warned ("no element for …"), and a step that cannot click
stops the run with the step's text, so either shows where.

The rail's scenes differ from the board by decision (user, 2026-12-31, Task 325): the count badge has one grey at every number, and
아이디어 has a light bulb, so the icon of that entry and the colours in `sidebar-badge-*` differ. 계정 has a ring around the person and one badge with a drawing in
place of the check, the "!" and the dot, and an unstable connection shows nothing, so `sidebar-acct-*` differ.

The `+` menu stands on the first line of the Grid, not 8px from its button, with the icons of the three kinds (user, 2026-12-31, Task 326), so
`sidebar-add-*`, `menu-full-*`, `menu-cell-*` and `create-*` differ in place or icons. `"full": "<title path>"` (or `"home"`) shows that Grid with an item in every
empty cell in this page alone: it is added to the answer of `get_snapshot` and written nowhere, since a guest's limit is too low to fill one.

`"favorites": ["<title path>", …]` gives the guest these Favorites by `set_favorite()` before the scene; a scene that names none has none (Phase 70
Task 327). The board's Favorites are other projects, so their drawings and names differ. By decision: the drawer stands on the first line of the Grid, not 8px
from the rail, the open drawer's button and the row of the page in view are lime without an ink edge (user, 2026-12-29 and 2026-12-31), and 아이디어, 캘린더 and 아카이브 all stand in `fav-*`, where the board has 아이디어 alone in some.
In `sidebar-sys-menu` the menu stands beside the entry, which keeps a grey circle (user, 2027-01-01; Phase 70 Task 333); the board has it at the pointer and the entry at rest.

The scenes `sidebar-drag-*` (Phase 70 Task 328) hold a card or a Favorite by the `drag` step; the two `-done` ones only name the Favorites that are there afterwards, since
a drop is tested elsewhere. They differ from the board so: what is held stays at the pointer, and a card over the rail goes on as its icon, where the board has both beside the pointer; nothing moves as the
Favorites light up, so they stand 5px higher than the board's, whose lit part has a padding, and the tool reads the part without the edge that is drawn around it; `sidebar-drag-node-full` opens
the place where the pointer is, and the board its older rule, the last one. In `sidebar-drag-fav-reorder` the others make way, where the board has a line (user, 2027-01-01).
The place that opens is 44px, where the board's slot that takes is 42; outside the rail the words are 놓으면 제거 with a minus, not 즐겨찾기에서 제거. The drawer's button is a drawing of two boxes with three dots, where the board has "+2" in a circle (user, 2027-01-01).

The scenes `theme-*` (Phase 70 Task 329) have one theme and no choice of light and dark, so the window is lower than the board's and what stands under its head 47px higher. The board has
the pointer on Ink and the focus on 3D Clay, which `main` has not yet: those looks are checked on the catalog's window of five (`/dev/parts/overlays`). The window has the app's corners, edge and shadow. The pictures are taken again by `node scripts/visual-compare/run.mjs previews`.

One guest serves the scenes of a run that name no `variant`, and one more those of each variant. A scene whose steps
write has one width and stands after every scene of its guest that needs what it changes (`trash-confirm-delete`
moves a Node to Trash), or names `"ownGuest": true` and gets one that no other scene sees, at each width.

**The Archive and the Trash** (Phase 72 Task 339): `"variant"` puts the board's covers and Trash rows, which the demo
seed lacks, into the scene's guest (`dev.seed_board_items()` in `supabase/seed.sql`; its items are data read from the board).

| `variant` | What it holds | Board scenes |
|---|---|---|
| `rest` | the ten covers (집 구하기 on the board's day, 2026-11-20) and the nine rows of Trash | `archive/*` and `trash/*` but for the lines below |
| `long` | `rest` and 14 more rows | `trash/long` |
| `sep-child` | `rest` and 인테리어 업체에 메일, deleted two days before 예전 협력사 목록, which holds it | `trash/sep-child` |
| `parent-arch` | `rest` and 포트폴리오 링크 보내기, whose project 2025 인턴 지원 is archived: an eleventh cover, and a second project of that name | `trash/parent-arch` |
| `days` | `rest` and rows with 3 and 1 days left, and a project of 2 days that waits for a task deleted today | none: for checks of the days left |

- No variant fits `archive/home` and `after` (the plain demo), `archive/empty` and `trash/empty` (nothing there: a scene with its
  own guest, emptied), nor `read-path-long` and `read-path-tip` (a task archived by itself, which is gone since Phase 72).
- Such a guest is opened where the seeding is in the hour after noon, the board's hour on these screens, not at midnight
  as the others are. In a window driven by hand the zone is set first (header of `board-data.js`).
- 예전 협력사 목록 is 24 hours old where the board has 18, since today's Trash rounds the days up; 봄 뉴스레터 goes 10 hours after
  the seeding, so the run must be over by then. The tasks of the eight covers that the board does not open are
  "할 일 1" and so on. Three rows of `long` (스케치북 연작, 치과 예약 옮기기, 베란다 허브) are a day younger than the board says, whose
  ages and days left do not add up; the days left are the board's.
- The days inside 집 구하기 and 2024 이사 are deadlines with a time, as in the demo seed: a screen that shows the time differs there.
- Its titles of inactive items are in the fixture's `inactive`, not in `ids`, so `{title path}` does not find them. The two
  projects 2025 인턴 지원 of `parent-arch` share a path and are in `ambiguous`.
- The guest is over its limits of projects and tasks: a scene that creates something uses a plain one.
- Each guest is a sign-up, of which local Supabase allows 30 an hour.

Keys: `fixed` (one element), `order` (index), `text`, `text:<selector>`, `attr:<name>`. Chrome is keyed
by role or order, data items by their text (Task 277 review finding 12): UI copy changes with the
Korean resources (Task 280), item titles do not.

To write a map, print a scene's DOM with
`node scripts/visual-compare/run.mjs outline --map <name> --scene <scene> --side board|main [--root <selector>]`.
