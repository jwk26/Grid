# Guide targets per theme

Status: working table (board order 54-NY, 2026-12-10). Source for the Rule 8
amendment's "theme presentation settings" list. Screen texts stay Korean as
drawn; everything else is English.

## Purpose

`main` builds each guide once. Behaviour comes from the Default and Ink board
and from `DECISION.md`, and a theme changes only how a guide looks. This table
is the evidence for **what each theme points at on every guide step** (Rule 8
theme presentation settings): the rail of Default and Ink is the desktop icons
of retro-mac, the breadcrumb is the parent window's title bar, a Favorites
slot is the folder. When a theme points at something different, the app needs a
per-theme setting for that target; when all three agree, it does not.

Sources (the board is `grid-final-board`):

- Default and Ink: the guide code (`src/welcome/WelcomeV17.tsx`,
  `src/guide51/Guide51.tsx`, `src/guide52/{cal52g,ar52g,ck52g}.tsx`) and the 57
  guide rows of `src/final/table.ts` (same state names and order in every
  column).
- retro-mac: `src/themes/retro-mac/rh/table.ts` (`what`).
- neumorphism: `src/themes/neumorphism/ng/table.ts` (`what`).
- claymorphism is not drawn yet; its column is added when it is.

Row count: 57 = the 57 `guide` rows of the final board (31 first-visit, 1
shortcuts, 7 ideas, 7 calendar, 6 archive, 5 launcher). Default and Ink
agree on every target (Ink changes the look only), so one column covers both.

## How a pointed-at target looks (rules copied from the decisions)

- **Default (and Ink):** the target gets the lime ring (Ink: a double ring) and
  the rest of the screen is darkened by a dim veil with a hole around the
  target. Steps that only show a dialog or a "good job" bubble have no hole.
- **retro-mac** (korean-first DECISION, "Retro-mac review ⑤-라" (1), 2026-12-07):
  the pointed-at area is drawn in a **thick double dotted frame** instead of the
  lime ring; the bottom-centre bar reads "Esc 가이드 그만보기".
- **neumorphism** (korean-first DECISION, "Neumorphism review ⑥-가" second sheet
  (2), 2026-12-07, and "⑥-마" (2), 2026-12-09): **the sunken ring plus a hole in
  a light veil**. The veil is the background colour `#e1e6eb` at 55 %, no blur,
  with a hole the size of the ring plus 8 px. Every highlight Default draws as a
  lime outline or lime dashed fill (an area, a whole panel, a menu, a drop
  panel) becomes the same sunken ring plus a hole in the veil. Default darkens
  the rest of the screen; neumorphism fogs it.
- **retro-mac demo motion** (handoff 18 §9 2f ①, source:
  `/Users/jwk/Documents/docs/plans/2026-12-07-fe-visual-mockup-handoff-18.md`,
  built on the 11-17 retro decisions): opening and closing a window = a
  growing or shrinking outline rectangle; while dragging = a dotted outline that
  follows the pointer; a signal = two flashes; a timer = stepped ticks. retro's
  guide scenes are one still per step (korean-first DECISION, "Retro guides are
  stills", 2026-12-07), so this rule is for the demo motion `main` will draw.

## Table

Legend: "dialog" = a centred window with no pointed-at target. "veil" = the
Default dim veil (neumorphism: the light veil; retro: none unless stated).
Rail = Default's left button column; "desktop" = retro's desktop icons.

| guide | step | Default · Ink point at | retro-mac points at | neumorphism points at | memo when they differ |
| --- | --- | --- | --- | --- | --- |
| welcome | load | nothing; home with four demo cards, 2.3 s later the welcome window | same | same | none |
| welcome | welcome | dialog "그리드에 오신 걸 환영해요" over a veil | dialog on the striped home window | dialog over the 70 % veil | none (dialog only) |
| welcome | story1 | dialog picture: an idea "이사 준비" splitting into thoughts | dialog picture on a dot-pattern plate | dialog picture in a sunken tray | picture idiom only |
| welcome | story2 | dialog picture: 이사 준비 → 짐 정리, 견적 받기 → two steps | same, dotted arrows | same, engraved lines | picture idiom only |
| welcome | story3 | dialog picture: three stair windows (홈 · 이사 준비 · 짐 정리) | same, inverted selected row | same, deep sunken row | picture idiom only |
| welcome | open | the 이사 준비 card (lime ring + veil), pointer, bubble left of the card "프로젝트를 열어 보세요", Esc bar | the 이사 준비 card, double dotted frame, no veil, bubble left, Esc bar | the card, sunken ring + light veil hole (ring + 8 px), bubble left, Esc bar | ring vs frame vs ring + veil; retro has no veil here |
| welcome | open-done | breadcrumb + the seven items inside 이사 준비 as one hole; bubble below | seven items (columns 1-12, rows 2-4) in a double dotted frame; stacked windows; bubble below | the path pill and the items (columns 1-12, rows 1-4) as one ring; bubble below | the breadcrumb is inside Default's hole and neumorphism's ring; retro frames the items only (the parent window title bar is a separate surface) |
| welcome | add-right | the empty 3×2 area under 견적 받기; right-mouse demo | same area, double dotted frame; empty-cell menu shown | same area, ring; raised mouse with its right button pressed twice | none |
| welcome | add-click | same 3×2 area | same | same | none |
| welcome | add | same 3×2 area, [추가] disabled until a name is typed | same, [추가] shown as dotted text | same, [추가] flat and dim | none |
| welcome | add-done | no hole, the whole screen dimmed; "잘했어요!" under the new card | the new card with "잘했어요!"; no veil | the new card with "잘했어요!"; no veil, no ring | veil on Default only |
| welcome | task-open | the 이사 업체 견적 받기 card (ring + veil), pointer | the same card, frame, pointer | the same card, ring, pointer | none |
| welcome | steps | the first step circle only (hole in the veil), two spreading rings (signal), no pointer; bubble left of the task window | the first step checkbox, small frame; bubble left of the window | the first step checkbox hole = signal (two deeper sinks); bubble left | signal = rings (Default) / frame (retro) / two deeper sinks (neumorphism) |
| welcome | steps-done | no hole, dimmed; "잘했어요!" right of the first step title | "잘했어요!" right of the step | same | none |
| welcome | menu | the 견적 받기 card; bubble above the card (tail down), [다음] | the card, frame; bubble above | the card, ring; bubble above | none |
| welcome | promote | the card plus the open menu's "프로젝트로 올리기" row; bubble right of the menu | card + menu, small frame on the row; bubble right | card + menu as one ring, the row slightly raised with a small ring; bubble right | none |
| welcome | home | the rail 홈 button (ring + pointer); bubble right | desktop "홈" icon, frame, label inverted, pointer; bubble right | rail home button, ring; bubble right | rail button vs desktop icon |
| welcome | skipped | home + two Tips: beside the rail "추가" and beside the rail 도움말 | home + two desktop Tips: beside the "추가" icon and the "도움말" icon | home + two rail Tips (추가, 도움말) | rail vs desktop icons |
| welcome | quit | one Tip beside 도움말 | one Tip beside the "도움말" desktop icon | one Tip beside the rail 도움말 | rail vs desktop icon |
| welcome | reveal | home + nine toasts stacked in Default's toast place (nine = the later demo projects after the first four) | home + six toasts stacked at the bottom centre | home + nine toasts in Default's place | **retro shows six, Default and neumorphism nine**; toast place is retro-only (neumorphism ⑥-나 (1): no toast setting; retro keeps the old Mac alert idiom) |
| welcome | tips-a | Tip left of the 이사 준비 card ("카드를 드래그해서 옮길 수 있어요") and left of 여행 ("오래 손대지 않은 일은 점점 흐려져요") | same two cards | same two cards | none |
| welcome | tips-search | Tip beside the rail 런처 button | beside the desktop "런처" icon | beside the rail 런처 button | rail vs desktop icon |
| welcome | tips-sys | three Tips beside rail 아이디어 · 캘린더 · 아카이브 | beside the three desktop icons | beside the three rail buttons | rail vs desktop icons |
| welcome | tips-favs | Tip beside the first empty Favorites slot | beside the "즐겨찾기" folder | beside the first empty Favorites slot | Favorites slot vs folder |
| welcome | tips-c | three Tips beside rail 테마 · 도움말 · 계정 | beside the three desktop icons at the bottom | beside the three rail buttons | rail vs desktop icons |
| welcome | tip-names | tips-sys + a name balloon on the calendar button (pointer); the balloon hides on buttons that carry a Tip | tips-sys + pointer on the calendar icon with an inverted label (retro shows names always, so no balloon) | tips-sys + pointer on the calendar button; no name balloon while a Tip is up | retro has no name balloon (53-RE ⑤) |
| welcome | end | dialog "이제 모든 준비가 끝났어요" with a picture of the small grid, [아이디어 써 보기] marked "추천해요" | dialog, black tag "추천해요" | dialog, raised pill "추천해요" | picture idiom only |
| welcome | started | home + the same two Tips as `skipped` | same | same | rail vs desktop icons |
| welcome | done | home, no Tip | same | same | none |
| welcome | crumb-drag | the breadcrumb "홈" crumb as the drop target (Tip "여기에 놓으면 상위 프로젝트로 이동해요") while 인터넷 이전 신청 is dragged | the parent window's "홈" title bar as the drop target (dotted outline + pointer), Tip right of it | the breadcrumb pill's "홈" crumb as the drop target (sunken + blue ring), original cell = empty sunken mark | breadcrumb vs parent window title bar |
| welcome | guide-list | help list dialog over a veil: first-visit guide (5 steps), four feature guides, ten shortcuts | help list window over the striped home | help list over the veil | none (dialog only) |
| help | shortcuts | shortcuts dialog (key caps, rows) | "단축키" window stacked over "도움말" (title bar = "‹ 도움말" back) | shortcuts inside the help window with a "‹ 도움말" pill | back control differs (button vs title bar vs pill) |
| ideas | 0 | start dialog over the 아이디어 screen (이사 준비 selected) | start window over the striped screen | start dialog | none (dialog only) |
| ideas | 1 | the + (추가) button; bubble right "+를 눌러 아이디어를 추가할 수 있어요" | the desktop "추가" icon, frame; bubble right | the rail + button, ring; bubble right | rail button vs desktop icon |
| ideas | 2 | the context header and the rows area as one hole; bubble right | the "이사 준비" document window, frame; bubble right of the window | the whole split panel, ring; bubble right | none in meaning; Default's hole is the header plus rows, the others the whole pane |
| ideas | 3 | the first row ("식탁은 들고 갈까?") plus the candidate area; "배치 후보" zone label; bubble below | first row + candidate window, frame; "배치 후보" tag | first row + candidate panel, ring; "배치 후보" pill | none |
| ideas | 4 | the explorer (project columns, map) at the bottom; bubble above | the bottom project-column window, frame; bubble above | the bottom map panel, ring; bubble above | none |
| ideas | 5 | the chosen idea (사이트 개편) and the finished group ("완료 2"), two holes; bubble right "아이디어를 보관하려면 완료로, 필요 없다면 휴지통으로 보내 보세요" | the finished alert ("모든 줄이 자리를 찾았어요") in the "사이트 개편" document window and the "완료 2" row, frames; pointer on 완료로 남기기; bubble right of the alert with the same sentence (board order 53-RK) | the finished panel and the "완료 2" row, rings; bubble right with the same sentence | none |
| ideas | 5/fin | end dialog, [마치기] | end window, [마치기] | end dialog, [마치기] | none |
| calendar | 0 | start dialog over the calendar | start window | start dialog | none (dialog only) |
| calendar | 1 | the week area (day columns); bubble left of it over the list "마감이 있는 프로젝트와 할 일을 한눈에 볼 수 있어요" | the "2026년 11월" window, frame; bubble over the left list | the right-hand calendar (seven day trays), ring; bubble over the left list | none |
| calendar | 2 | the left list (all projects and tasks) plus the week as drop target; bubble right; no [다음] (the user drags) | the "목록" window, frame; bubble right; no [다음] | the floating list panel, ring; bubble right; no [다음] | none |
| calendar | 3 | day 26 column (the dropped task in the all-day box); bubble left; drag demo of 대형 폐기물 신고 | day 26 cell, frame, pointer on the card | day 26 tray ring, pointer on the card | none (⑥-마 (3): neumorphism rings the whole day column, no separate all-day highlight, as Default) |
| calendar | 4 | day 27 column + the empty spot's + (pointer); bubble above | day 27 cell + dotted box with + | day 27 tray + the + hole | none |
| calendar | 5 | the 주간 \| 월간 switch; demo presses 월간; bubble right | the 주간 \| 월간 palette cell, frame, pointer | the header view switch, ring, pointer | none |
| calendar | 5/fin | end dialog (small month) | end window | end dialog | none |
| archive | 0 | start dialog over the archive | start window | start dialog | none (dialog only) |
| archive | 1 | the finished card 집 구하기 (card area) plus the rail archive button, one hole each; its … menu opens below the card (demo), pointer on 아카이브 | card + menu, frame, desktop "아카이브" icon | card + menu as one ring plus the rail archive ring | rail button vs desktop icon |
| archive | 2 | the search box and the sort (최신순 \| 오래된순 \| 이름순) as one hole; bubble below | the search box + sort, frame | the head panel's search box + sort, ring | none |
| archive | 3 | the first cover "집 구하기" (click to open); bubble right; no [다음] | the first cover, frame; bubble right | the first drawer, ring + raised; bubble right | none |
| archive | 4 | **no hole and no veil**; bubble below the first floor block ("하위 프로젝트 구조와 할 일을 계층별로 한눈에 볼 수 있어요") | the first floor window; no ring is described | the first floor panel; no veil and no ring | all three agree on no highlight; Default's later views of this step (the 그리드 \| 트리 switch, 복원, the "복원됨" toast) have no row of their own |
| archive | 4/fin | end dialog | end window | end dialog | none |
| launcher | 0 | start dialog over 이사 준비 | start window | start dialog | none (dialog only) |
| launcher | 1 | the rail 런처 (search) button + signal; bubble right, tail lands on the button (⑥-가 (6) tail rule) | the desktop "런처" icon, frame; bubble right | the rail 런처 button, ring + signal (two presses every 2.4 s); bubble right | rail button vs desktop icon |
| launcher | 2 | the launcher window ("정리" results) | the launcher dialog, frame | the launcher panel, ring; no veil behind the launcher (⑥-다) | none |
| launcher | 3 | the "add" group and the "찾는 항목이 없어요" line as one hole | the launcher ("이삿짐 박스 구하기"), frame | the add group, ring | none |
| launcher | 3/fin | end dialog | end window | end dialog | none |

## Steps where the themes point at a different kind of thing

These are the rows that need a theme presentation setting, not only a different
look:

1. **Rail buttons vs desktop icons (retro-mac):** welcome `home`, `skipped`,
   `quit`, `tips-search`, `tips-sys`, `tips-c`, `started`; ideas 1; archive 1;
   launcher 1. neumorphism keeps the rail.
2. **Favorites slot vs folder (retro-mac):** welcome `tips-favs`.
3. **Breadcrumb vs parent window title bar (retro-mac):** welcome `crumb-drag`
   (and `open-done`, where retro frames the items only).
4. **Back control of the shortcuts screen:** button (Default), the title bar
   "‹ 도움말" (retro-mac), a "‹ 도움말" pill (neumorphism).
5. **Name balloon on a Tip step:** retro-mac has none (desktop icon names are
   always visible); welcome `tip-names`.
6. **Toast place and count:** welcome `reveal` (retro-mac bottom centre; the
   count is six in retro and nine elsewhere, a board difference to settle, not a
   theme rule).
7. **Veil:** Default dims, neumorphism fogs, retro-mac has none (welcome `open`,
   `add-done` say "no veil"). The veil is a theme setting; the hole always sits at
   the same target.
8. **Resolved (board order 53-RK, 2026-12-10):** retro-mac ideas `5` was an earlier step with no bubble and no frame; it is redrawn to the final step (the "모든 줄이 자리를 찾았어요" box and the "완료 2" row, both in the double dashed frame, with the bubble and [다음]).
