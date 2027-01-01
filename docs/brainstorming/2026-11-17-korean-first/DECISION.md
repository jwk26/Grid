# Korean First

## Metadata

- Created: 2026-11-17
- Readiness: draft
- Category: product direction
- Source project: griddo (Grid)
- Source topic: `2026-11-10-default-theme-concept` (FE/Visual mockup session)
- Tags: korean, locale, typography, copy, portfolio
- Copy table (user, 2026-12-12): [`copy/ko-copy.tsv`](copy/ko-copy.tsv) and the
  demo names [`copy/ko-demo.tsv`](copy/ko-demo.tsv) in this folder are the
  canonical copy table from now on, copied from the final board on
  2026-12-12. The final board keeps a frozen copy (private repository
  `jwk26/grid-final-board`, `main` at `d32fc5f`, `copy/`), together with the
  user's line review `copy/review-2na-user-2026-12-04.md`. Where this entry
  says `grid-final-board/copy/ko-copy.tsv`, read this folder's copy. The
  "대표 장면" column's `localhost:5200` addresses are final-board routes at
  that commit.

## Background

Most portfolio readers will be older Korean interviewers (user, 2026-11-17).
Grid was built in English: the UI copy is English, while the guest demo seed is
mostly Korean (`2026-10-21-saas-conversion/DP-SAAS-02.md`: 227 of 337 inner
items). Korean UI, localized dates and status copy, Korean typography and
text-fit QA are deferred as `D-LOCALE` (`DESIGN_TOKENS.md`, SPEC).

## Decision (user, 2026-11-17)

- Both parts are wanted: Korean text displayed well, and Korean UI copy.
- Korean fonts per theme and word wrapping are decided in
  `2026-11-10-default-theme-concept/DECISION.md` ("Account, state screens and
  first visit, bundle 10").

- **Order (user, 2026-11-17):** three parts, each where it fits.
  1. Korean display (font pairs, word wrapping, overflow at Korean lengths) on
     the mockup board now, in its shared CSS, before dark mode and the three
     themes' stage 2, so every later screen is drawn right in Korean.
  2. Korean sample data on the board's key screens (the real demo seed is
     mostly Korean, so it is the portfolio reader's first screen).
  3. UI copy translation is not done screen by screen on the board: the default
     language is decided in this topic, the translation is a copy-resource and
     locale step in `main` (`D-LOCALE`); the board checks only the densest
     screens (Account, toasts, menus, Guide) in Korean for fit.

- **Korean copy on the final board now (user, 2026-12-03, "제안대로 진행하자"
  to the mockup session's proposal):** the final board (the mockup board's
  settled screens, `2026-11-10-default-theme-concept`) is Korean only, but
  its text is half settled — English left over, the old board's trial
  translation, and demo names that do not fit together — and every theme's
  stage 2 copies that text. So, before the themes go on: (1) the default UI
  language is decided first; (2) one copy table of every screen string on the
  final board (English · current Korean · proposed Korean, decided lines
  marked as decided) is drafted by a worker and reviewed by the user in
  groups — one table, not screen by screen, so part 3 above still holds: the
  table is the seed of `main`'s copy resource; (3) one Korean demo world,
  following the real guest seed, on the key screens (part 2 above). The table
  is applied to the final board once and the themes take their text only from
  it. The locale switch, dates, accessibility text and Korean IME stay with
  `main`'s `D-LOCALE`.

- **Default UI language: Korean, with an English switch (user, 2026-12-03,
  option A):** everyone starts in Korean; English is a setting. Not browser
  detection (a Korean reader with an English browser would first see the
  less-polished English), not Korean only (the English copy is kept). Where
  the switch lives is designed in `main`'s `D-LOCALE` step. Answers the first
  open question below.

- **Copy rules, review round ②-가 (user, 2026-12-04, "나머지는 모두 제안,
  권장대로 진행" to the mockup session's twelve-question sheet on board order
  53-K's copy table, `grid-final-board/copy/ko-copy.tsv`):**
  1. Past-deadline mark: **마감지남** everywhere (replaces 늦음 · Late · LATE).
  2. Priority: **높음 · 보통 · 낮음 · 없음** everywhere (replaces high/mid/low,
     HIGH, 중간).
  3. Requests in error and account copy end in **"…해 주세요"**, not
     "…하세요"; settled tips that recommend ("…정리하세요") stay.
  4. Restore toast: **"'세금 신고'를 복원했어요."** (user's own text — no
     word for the kind, 할 일 or 프로젝트). Settled on the session's
     follow-up the same day ("4-가 A · 4-나 A · 4-다 A"):
     - **A particle follows a typed name** — this replaces the 2026-11-24
       rule "no particle right after a name the user typed" in every toast
       and notice, and the word for the kind goes from all of them
       ("'캠핑'을 만들었어요", not "'캠핑' 프로젝트를 만들었어요"). The code
       picks 을/를 (이/가, 은/는, 과/와 …) from the name's last Hangul
       syllable; a name ending in Latin letters, digits or symbols gets the
       paired form "을(를)".
     - **The path stays, inside the sentence:** "'세금 신고'를 홈 › 가계부에
       복원했어요" (에 does not depend on the final consonant).
     - **Full stops in toasts follow bubble rule A:** a one-sentence toast
       has none; a toast of two or more sentences ends every sentence with
       one.
  5. The service name stays **Grid** (Latin) inside Korean sentences; Grid
     as a common noun is replaced by the 2026-11-24 rule ("이 Grid는 가득
     찼어요" → "빈 칸이 없어요").
  6. The + menu's group headers (user's own text): **"가볍게 메모하고 나중에
     배치해요"** / **"원하는 위치에 바로 배치해요"**. Following from it
     (user, 2026-12-04, "6-가 좋아요"): "place" is **배치** everywhere
     ("아이디어에서 나중에 놓기" → 배치); the settled drop hints
     ("여기에 놓으면 …") keep 놓다, since they describe the drop itself.
  7. The 아이디어 screen's lower column heads: **홈 · 1층 · 2층 · 3층**
     (as the 아카이브 tree); its search reads "아래 지도 전체에서 찾기".
  8. Short buttons that grow in Korean (Skip → 건너뛰기 …): the text is not
     shortened, the slot grows; checked by screenshot after applying, only
     real overflows come back.
  9. Dates and times as proposed (11월 28일 · 2일 · 2일 전 추가 · 오후 5:00 ·
     오전 10시 · 일 월 … · 30일 뒤 · 12월 16일 · 6/16개; D-5 and D-DAY
     unchanged; "11.28" only where an Ink card overflows), final with
     `main`'s `D-LOCALE`.
  10. The 캘린더 and 런처 everyday scenes use the guest demo seed; only the
      five guides keep the moving-house world.
  11. 휴지통 demo: first row 삭제한 소개 초안 (the seed's one trashed item),
      the rest invented in the seed's world, never the name of a live item.
  12. The rest of the demo table (`copy/ko-demo.tsv`) as proposed: one home
      of the seed's 15 cards on every screen, project screen 홈 › 사이트 개편,
      task window 홈페이지 문구 쓰기, the seed's 7 ideas, narrow-window
      picture in the seed's names, 2025 건강검진, the four guide numbers.

- **Copy, review round ②-나 (user, 2026-12-04, "나머지는 네 의견에 동의해"
  to the session's six questions on the lines no rule settled,
  `grid-final-board/#/copy/na`):**
  - Q1: the 휴지통 menu's source line reads **있던 곳 {이름}** ("출처" goes),
    the same word as the 휴지통 and 아카이브 screens.
  - Q2: a done task's menu reads **완료 취소** (pair of 완료로 표시).
  - Q3: the theme picker's **"Use" goes** (user's own call beyond the
    question: it only appears under the pointer on a theme not in use, and
    the lifted preview already says it can be chosen); the current theme
    keeps **사용 중**. Keyboard focus keeps its ring.
  - Q4: the picker's small "THEME" subtitle under the title 테마 goes.
  - Q5: the 아이디어 screen's tag above the open idea reads **고른 아이디어**.
  - Q6: the new mark stays **NEW** (not 새로); the lower map's "1 new" pill
    reads **새 항목 1개**.
  - The session's correction, not asked: All day is **종일** everywhere (the
    settled calendar-guide copy), not the worker's 하루 종일.
  - Lines whose proposal equals today's text (155) are not reviewed as a
    list; the user sees them on the screens in round ③.
  - **The user's own line-by-line review (2026-12-04)** of the 185 lines,
    kept verbatim in `grid-final-board/copy/review-2na-user-2026-12-04.md`:
    the user's text is the copy for those lines (it overrides Q1 for 메뉴-3 ·
    5 · 8 and Q6 for the lower map's pill: NEW in Korean too), and related
    lines on screens the review did not open change with them (user: "관련성이
    있는 문구라면 같이 수정"). Points the session raised back the same day
    and their answers are added below when given; the layout requests in it
    (account modal buttons stacked, the session-expired screen's buttons,
    the restore list, the 아카이브 location field, the 상태 timer) are
    design changes, scheduled separately.
  - **The session's points back, answered (user, 2026-12-04, "나머지 항목들은
    네 의견에 동의해" with four own answers):**
    - 계정-38 is a failed **restore**: "복원이 실패했어요." (user); the
      second sentence "데이터는 그대로예요." stays.
    - 계정-48: the threshold is the settled 7 days — "7일 넘게 백업이 확인되지
      않았어요".
    - Restore list: the latest 7 daily backups and the weekly backups are
      grouped apart; a weekly backup is named by its week ("11월 3일 주"),
      not month-year (four weeks can share a month). No separate section for
      pre-restore snapshots (user): only the **most recent** restore point
      carries the "복원 전" mark; older ones sit in time order unmarked.
    - The session-expired screen of a signed-in account keeps sign-in first
      (the data is in that account); buttons stack vertically; guest first
      only on the guest-session-expired screen. The (i) privacy note leaves
      the button row and becomes a small link under the buttons. 상태-4 keeps
      "저장된 데이터는 안전해요." and takes the user's second sentence.
    - 계정-28 (failed backup) keeps the retry information: "내일 다시
      시도해 볼게요." (user).
    - The task window's parent-deadline bubble: "상위 프로젝트의 마감일이에요.
      더 늦게 잡으면 상위 마감일도 함께 늦출지 물어봐요." (today's "can't be
      due later" is false — the conflict dialog offers to extend the parent).
    - One word per meaning: **위치** for where an item was (휴지통, 아카이브
      and the 휴지통 menu line "프로젝트 · 항목 3개 · 위치 홈"); date labels
      in -일 form (보관일 · 마감일 · 삭제일 · 영구 삭제일); counts as "항목
      3개".
    - **게스트**, not 손님, everywhere (게스트로 계속 · 게스트로 둘러보기 …).
    - **선택한**, not 고른, everywhere (Q5 becomes "선택한 아이디어").
    - No auto-redirect timer on the cannot-open screen (user: "타이머 빼자").
    - Step and shortcut lists end alike in -기 ("현재 상태 백업하기 · 백업
      불러오기 · 백업 적용하기"; the shortcut list "…추가하기 · 이동하기 ·
      열기 · 휴지통으로 옮기기 · … 닫기"); Tab reads "다음 버튼이나 입력란으로
      이동하기" (칸 is a Grid cell). The ⌘↵ line uses the launcher's own
      label: "런처에서 만들 때 자세히 설정하기".
    - **Tone rule:** sentences (guides, empty states, errors, toasts) are
      해요체 — requests "…해 주세요", instructions "…하세요 / …오세요";
      buttons, menus, tags and headers are short labels ("삭제 후 이동 ·
      이어서 작성 · 재시도").
    - Spelling the session normalises: 층이에요 · {n}자예요 · 할 일 · 작업 중.
    - Order (user): the copy and the small layout changes (account modal
      sign-in buttons full width, GitHub above Google; the session-expired
      buttons; the theme picker's Use and THEME) are applied by one worker;
      the restore list, the 아카이브 location emphasis and the state screens'
      overall look get option sheets (round ②-다) before round ③.

- **Round ②-다, first part (user, 2026-12-04, on the user's own two
  planning notes for the guest modal and the restore list, with the session's
  review; "모두 제안대로 진행"):**
  - **Restore list:** one chronological list, newest first — no daily /
    weekly sections (the retention policy is not the user's concern); every
    row the exact time, this year without the year and with the weekday
    ("11월 16일 (월) 오전 3:12"); no repeated clock icon; **every**
    pre-restore row (up to 5 kept) carries a faint "복원 전 저장" at the
    right (replaces "only the most recent" above); the chevron on hover and
    focus; subtitle "복원하면 지금 상태가 먼저 저장돼요". Applied on the
    board by the session.
    **Amended 2026-12-12** (Phases 55–56 `/craft-docs`, on the
    documents-stage session's plan review; `2026-11-10-real-use-feedback`
    "Phases 55 and 56 promoted"): a **daily** backup row shows its date and
    weekday with no time ("11월 16일 (월)"), since a file copied in a recovery
    keeps no time of its own (Phase 53 mi-3); pre-restore rows keep their
    exact time.
  - **Guest modal** (user's plan: status → value of signing in → sign-in
    buttons): title "게스트로 둘러보는 중이에요"; the retention line; a
    benefit card with the cloud icon, "로그인하면 매일 자동으로 백업되고
    필요할 때 복원할 수 있어요" (no "언제든" — restore works only within the
    kept backups); GitHub above Google, full width; the privacy link stays
    as small grey text. Whether guest items move on sign-in: see below.
  - **Privacy link:** named **"개인정보 처리방침"**, small grey text under
    the sign-in buttons, only on the three screens with sign-in buttons
    (guest modal, account and guest session-expired screens) — the notice
    belongs where personal data is collected. Popover or the privacy page:
    `main`.
  - Failed backup (계정-28): **"내일 자동으로 다시 시도해요."** — the
    calm 해요체 of the user's plan replaces "시도해 볼게요".
  - **Session-expired screen (account):** no body sentence at all — title and
    buttons only (user: the sentence tells nothing certain, and "sign in to
    continue" is obvious). Replaces S43 (2)'s F20 copy for `main`. **Accepted as drawn (user, 2026-12-04,
    "이 화면으로 확정")** with the button column widened to 280px
    (`grid-final-board/#/states/default/exp-account`).
  - **Full stops in multi-line text:** a block of text that reads as one
    piece follows bubble rule A as a whole — two or more sentences, every
    one ends with a full stop.
  - The breadcrumb-drag scene alone keeps the deeper path 홈 › 사이트 개편 ›
    콘텐츠, so the drop on 사이트 개편 stays valid.
  - **Guest items move into the account on sign-in (user, 2026-12-04, "게스트가
    만든 항목은 로그인 시 옮겨지게 바꾸자"):** reverses S23 of
    `2026-10-21-saas-conversion` ("a guest is never converted; a new real
    account starts empty"). A requirement change for `main`; its scope (first
    sign-up only, or also into an existing account) was asked back the same
    day — see the next entry.
  - **Scope settled (user, 2026-12-04, "1 A'"):** on the **first** sign-up the
    guest account itself becomes the signed-in account (Supabase links the
    GitHub or Google identity to the anonymous user, so the user id, the data
    and RLS stay); demo-seed rows the visitor never touched and that hold
    nothing the visitor made are removed, and what the visitor made or
    changed stays (a demo project holding a visitor's task stays; a demo
    task the visitor renamed or completed stays). Signing in to an
    **existing** account moves nothing and says so after sign-in ("이미 있는
    계정이라 게스트 항목은 옮기지 않았어요"; replaced 2027-01-01, user: it is asked before, real-use DECISION "Visual stage bundle 10"). Merging into an existing account
    was weighed and left out: proving ownership of the guest after its
    session ends and cross-account moves cost a phase for a rare case. For
    the control tower (`main` SPEC, SCHEMA, plan; DB lane).
    **Guest modal settled (user, 2026-12-04, the user's own layout):** title
    "게스트로 둘러보는 중이에요" with **one sentence, the user's own: "마지막
    방문 7일 뒤 삭제되는 게스트 항목을 로그인해 그대로 이어 쓰고 매일 백업해
    보세요"** (no full stop — one sentence; it replaces the two sentences below)
    — first drawn as **the two sentences joined in one line
    right under it in the title's light grey subtitle style (13px, the look of
    the first drawing's retention line), with no box and no cloud icon**;
    title to subtitle 8px, subtitle to the buttons 20px (Ink's wider font
    wraps it to two lines) (the user tried the box, plain body
    text, one paragraph and 13px body text the same day and settled on this), "게스트 항목은 마지막 방문 7일 뒤 삭제돼요." / "로그인하면 그대로
    이어서 쓰고 매일 백업돼요." (full stops per rule A — two sentences in one
    block); GitHub above Google, full width; the small "개인정보 처리방침"
    link at the bottom. The "not moved" warning goes. Replaces the subtitle
    and the separate benefit box above.
  - **Restore: skip a pre-restore save that equals an existing backup (user,
    2026-12-04, "2 넘기자"):** before a restore, the current state is saved
    only when its fingerprint matches no kept backup file, so trying several
    backups in a row never pushes the true "before" state out of the 5
    pre-restore slots. Raised by a review of another agent's notes on the
    backup design (the session's reading: daily slots are already separate
    from pre-restore saves, and single-item mistakes are covered by Undo and
    the 30-day 휴지통; a read-only backup preview waits until after launch).
    For the control tower (`2026-11-01-account-backup`, DB lane).
    **Exceptions (session, 2026-12-24, at the bundle 3 `/craft-docs`):** a
    match with today's daily file (its UTC date) does not count, and the state
    is saved, since the next run of that day overwrites that file and the
    skipped state would be lost (shown to the user with the canonical diff). Nor
    does an older daily file that the next prune would remove (found by the flow
    review the same day).
    **What it needs (session, same day):** the account fingerprint leaves each
    row's `version` out from then on. A restore raises every `version`, so a
    restored account would never match the backup it came from, which is the
    very case this entry is about.

- **Round ②-다, second part (user, 2026-12-05, "Q1 안 3 · Q2 좋아요 · Q3
  좋아요" on board order 53-KB's results):**
  - **아카이브 location — option 3, "맨 위 띠에 위치"**
    (`grid-final-board/#/options/archive-location`): the archive cover's top
    dark band carries the full path with a small "위치" label (today the band
    always reads "⌂ 홈" whatever the path) — replaced 2026-12-06 (user): no
    "위치" label, and Default's band is no longer black; see "Round ③, first
    answers"; the info box drops its 위치 row
    and keeps 보관일 · 마감일 · 구성 · 진행률 (replaces the five-row order of
    아카이브-12 for the location row only).
  - **No full stop in titles:** dialog and state-screen titles never end in a
    full stop (seven state-screen titles had one, e.g. "로그인이
    만료됐어요."); the full-stop rule covers body text only.
  - **Card progress numbers:** Default keeps bare numbers ("4/18"); only Ink
    carries the unit ("4/18개", from "4/18 ITEMS"). The 53-KA spread of "개"
    to Default is undone.
  - Order 53-KB also applied the full-stop rule to body blocks (25 lines,
    all one-sentence blocks losing a stop) and moved the breadcrumb-drag
    scene's path one level deeper.

- **Round ③, first answers (user, 2026-12-06, on the session's eight-question
  sheet for order 53-F's new scenes and order 53-KD's option page
  `grid-final-board/#/options/archive-band`; the sheet asked for exceptions
  only, so a question the user did not name takes the session's
  recommendation):**
  - **아카이브 location band, Default:** no longer black (user: the colour
    does not suit the theme); colour candidates go on an option sheet before
    the choice. Ink keeps its green band (the user named Default only).
  - **No "위치" label** on the band (user: the ⌂ and › already say it is a
    place). The session spreads it to the same path display on the small
    archive cards and the archive list view (open with the small-card
    question below); the 휴지통's 위치 column and menu line keep the word,
    where a bare "홈" would be unclear.
  - **Long path on the cover band: C, the middle becomes '…'** (not needed any more: the band
    shows the project above as a chip, user, 2026-12-29, `2026-11-10-real-use-feedback`
    "Visual stage bundle 8") ("⌂ 홈 › … ›
    Tech books › Databases"), one line (the session recommended A, two
    lines). Trimmed only as far as needed, keeping at least 홈 and the last
    name, then the last name's own end '…'; the full path in a tooltip while
    the pointer is on the band or the cover has keyboard focus.
  - **Monthly "+1개 더" becomes "+1"** ("+{n}"; 날짜-30). The day list it
    opens is accepted as drawn (F-11) and gets a 종일 header like the week
    view.
  - As recommended: the create window's size scenes at a fixed 1024×640 and
    1280×600 with a dark surround, the generic `/w1024` tail left as it is
    (F-1–F-3); no extra launcher scene for a full grid (F-6); the long
    아카이브 read, where only the right columns scroll under the more-pills
    while the cover and 차례 stay (F-8); the calendar → left list drop look
    with no text (F-13); five more scenes — the calendar left list opened
    into a project, a crowded day in the week view, the launcher while typing
    with every row kind and "더 보기", a launcher command search ("단축키"),
    the launcher opened on the 아이디어 screen — and no other old states
    (F-14).
  - The session's board fixes, not asked: the 아카이브 search count reads
    "'계약' · 10개 중 2개" (아카이브-16 was mistranslated as a position,
    "2번째"); the month day list's missing 종일 header; the create window
    picker's paths, where two old demo names became the same 사이트 개편; the
    launcher's duplicate 사이트 개편 under 최근.
  - Open: the small archive cards' location (a line under the name, a thin
    band at the top, or none), explained again the same day. With B every
    archive cover, small and large, carries the location in a top band; the
    session's case for A (ten black bands are heavy) weakens once Default's
    band is lighter, so the choice is made on one sheet with the band colour
    candidates, each also drawn as B on the small cards (user, 2026-12-06,
    "ok").
  - **Settled on the sheet (user, 2026-12-06, "1, B", order 53-L's
    `#/options/archive-band-color`):** Default's band is **① a white band with
    a thin ink line under it**, the path in the Grid breadcrumb's style (grey
    names, ›, the last name bold) — the session reads "1" as candidate ①;
    the small archive cards take **B, a thin location band at the top** in the
    same style (Ink: its green band), so every archive cover carries the
    location in a top band (the session recommended A). In search the "안"
    label goes (user); how the hit is shown next is asked back the same day.
  - The five new scenes of order 53-L are accepted as drawn (not named).
  - Launcher hints: on the 아이디어 screen, 할 일 추가 reads **"상위 프로젝트
    고르기"** with the Tab key; 프로젝트 추가's "홈에" becomes **"⌂ 홈에
    추가"** with the home icon (user); whether every "{위치}에" hint follows is
    asked back.
  - **Answers to the two points back (user, 2026-12-06, "1. 가 / 2. 가"):**
    in search a small card keeps its location band and shows the hit under
    the name in the band's style — no "안" label, › between levels, the last
    name bold, the matched letters still on lime ("업체 › **계약**"); the hit
    never joins the location band (the band is where the project was, the
    hit is inside it). Every launcher placement hint reads **"{이름}에 추가"
    with the name bold** ("**사이트 개편**에 추가"; 홈 also takes the ⌂ icon).
  - Order 53-M applied the above; accepted as drawn (user, 2026-12-06, "53-M
    모두 좋으니").
  - **FE/Visual order kept (user, 2026-12-06):** the session proposed starting
    `main` after Default · Ink (④) with the three other themes and dark mode
    drawn beside the implementation; the user keeps the original plan — the
    whole mockup (④ → calendar design two → retro-mac → neumorphism →
    claymorphism → dark mode → documents) is finished first, and the `main`
    phases then only implement ("main 구현에서는 구현에만 집중").

- **Round ④ (user, 2026-12-06, "ok" to the session's two-question sheet on
  board order 53's open judgments):**
  - **Wide windows back on the final board:** 홈 and the project screen at
    2560×1440 (the wide step, candidate ⓑ of "Wide windows": card contents
    ×1.25 from a 120px cell), 1440×900 and the 1152 width (the small-window
    steps), Default and Ink, as fixed-size scenes like the create window's
    1024 scenes.
  - **One sidebar on every screen** (the session's fix, not asked): one rail
    in the settled order 홈 · 추가 · 런처 | 아이디어 · 캘린더 · 아카이브 |
    즐겨찾기 | 휴지통 · 테마 · 도움말 · 계정 — the menu, 휴지통 and 아이디어
    screens lacked 아카이브, five screens lacked 도움말, and the account icon
    varied.
  - **Favorites on everyday screens: none** — two dotted slots, as the guest
    seed has no Favorites (the everyday-scene-equals-guest-seed rule of
    ②-가 10 · 12); the filled states stay on the sidebar board scenes. This
    also settles board order 53's "v9 rail vs v17 rail": the v17 rail is the
    v9 rail with no Favorites.
  - Order 53-N drew it: one rail component on every screen, the wide scenes
    as fixed sizes.

- **Calendar design two (user, 2026-12-06, "1. A / 2. C" on board order
  53-O's sheets `grid-final-board/#/options/calendar-allday` and
  `#/options/calendar-done`):**
  - **종일 group: A** — the 종일 items sit in a light grey box headed by a dark
    "종일" label, in the week view's day columns (also on a day with only
    종일 items) and as a small labelled box in the month view's cells. Order
    unchanged (timed items first, 종일 below), so the settled calendar-guide
    copy stays; the guide's step ② emphasis (dotted lime) is drawn on this
    box. Not chosen: B (lime box every day — lime means current, on and drop
    target), C (종일 on top, would change the guide copy).
  - **Done tasks in the left list: C** (the session recommended A, a folded
    "완료 n개" group) — the left list hides done tasks; a small "완료 보기 n"
    toggle at the right of the "할 일" header shows them at the bottom of the
    list, ticked and struck through, as today. The header count counts open
    tasks only. Calendar day cells still show done tasks. Replaces "Done tasks
    in the left list: A, kept as in `main`" of the default-theme DECISION
    (calendar guide, 2026-11-30) for the list design. Whether the toggle
    state is remembered is the session's proposal (yes, per device, like
    other view preferences) — for the control tower.
  - **종일 box only beside timed items (user, 2026-12-06, on order 53-P's
    result):** a day holding only items without a time shows them as plain
    cards with no 종일 box or label; the box and label appear once the day
    also holds a timed task or project (week columns and the day list).
    Replaces order 53-P's "also on a day with only 종일 items" (worker's
    [제안]). The month view's 종일 marking is reopened the same day (the
    user finds it odd; the session researched Apple Calendar).
  - **Month view: A** (user, 2026-12-06) — no 종일 box or label in month
    cells (back to before order 53-P); timed items carry their time ("오전
    10시 …") and 종일 items none, as Apple Calendar tells them apart by form,
    not by a label. Whether 종일 goes above or below the timed items (Apple
    and Google put all-day first) is asked back the same day.
  - **종일 goes on top (user, 2026-12-06, "위로 옮기자"):** in the week
    columns, the day list and the month cells, 종일 items come first and the
    timed items follow in time order (Apple's and Google's order; option C of
    order 53-O, now with A's box when a day also holds timed items). Replaces
    the 2026-11-30 order; the calendar guide's step ② copy changes to the
    same order (draft: "시간이 없는 일정은 상단 종일 영역에, 시간이 정해진
    일정은 그 아래 순서대로 보여요" — wording to confirm) and its tail moves.
    The user started from "move my Mac calendar's week and month views as
    they are"; the session is to review Apple and Google Calendar for further
    improvements (same day).
  - **Apple / Google review (user, 2026-12-06, "ok" to the session's
    recommendation):** Grid's calendar is a deadline calendar (points, not
    spans) — closest to Google Calendar's tasks (date only → all-day row on
    top, with a time → its time slot). Taken: (1) **seven equal day columns**
    in the week view, today marked by its date circle and frame, not width
    (answers "Narrow weekly columns … open" of the default-theme DECISION);
    (2) a **current-time line** in today's column between past and coming
    timed items ("지금 오후 2:15" form); (3) **calendar keys** outside text
    fields — T 오늘 · ←/→ 이전 · 다음 · W/M 주간 · 월간 — added to the
    shortcut screen. (1) and (2) are drawn on an option sheet first. Not
    taken: the hour grid of the week view (deadlines have no duration),
    hiding weekends, resizing the all-day area, multi-day bars. The guide's
    step ② copy is confirmed as "시간이 없는 일정은 상단 종일 영역에, 시간이
    정해진 일정은 그 아래에 순서대로 보여요".
  - **On order 53-S's sheet `#/options/calendar-week` (user, 2026-12-06,
    "1. B / 2. 1 (지금 → 현재) / 3. A / 4. 권장대로"):**
    - Week columns: **B, today stays three times as wide** — replaces (1)
      "seven equal day columns" above after seeing both drawn.
    - Current-time line: **option 1**, a thin ink line with small ink text,
      worded **"현재 오후 2:15"** (not 지금). No line on a day without timed
      items, at the bottom when all have passed, at the top when none has
      (worker's [제안]); none in the month view.
    - Month cells fill 종일 first, then timed items (A — Apple's order and
      the week's); timed items may fall into "+n".
    - Done items inside calendar day cells show **no date text** (the cell
      is the date); the left list keeps it — correction (order 53-T): the
      left list never showed a date on done items, so nothing changes there.
      Order 53-T applied this and the current-time line (not drawn in the
      calendar guide, whose today column would get a line the guide does not
      explain — worker's [제안]).

- **Closing Default · Ink (user, 2026-12-06, "네 의견에 동의해" to the
  session's closing review):** the 아이디어 screen's first column header
  stays **"아이디어"** (the name the user meant to change since 2026-11-26 —
  closed, same as the screen and sidebar); the 할 일 window's **step-time
  field is not drawn** in the mockup — `main` builds it from the task
  deadline field's parts (date and time pills), the 2026-11-26 requirement
  stays for the control tower. Before closing, board order 53-U adds the
  missing copy-table rows, fixes the board checklist and sweeps every scene
  once (user: "go ahead"). The final board (`grid-final-board`) is the
  finished Default · Ink mockup and the base every other theme is drawn on.
  - Order 53-U done (2026-12-06): 20 copy rows added (1090 → 1110, existing
    rows unchanged), the board checklist updated, 482 scenes × two themes ×
    1920×960 and 1512×860 swept with no errors or overflow. The session's
    reading of the worker's two points (not asked): 계정-31 ("복원 전 · …")
    is marked dropped, its text now split into 계정-55 and 날짜-42; the
    old calendar header behind `create/*/from-calendar` showing "월 16"
    stays as drawn — `main` builds that picker from the date rule
    ("16일 (월)", 날짜-36).
  - The first-visit story card ③ picture keeps three rows in its 이사 준비
    column (the demo has seven), and Mandal-art is filed as a future feature
    (`2026-11-26-mandal-art-feature`) (user, 2026-12-06).
    - Calendar keys as drawn (T · ←/→ · W/M on the shortcut screen, key
      tooltips on the calendar header buttons).

- **Retro-mac review ⑤-가 (user, 2026-12-07, on the session's four-question
  sheet for board order 53-RA; a question the user did not name takes the
  session's recommendation):**
  - **Favorites on the retro desktop: a "즐겨찾기" folder icon** (retro-mac
    only, an exception; the session recommended keeping the two empty white
    squares). User: an empty square gives no signal of what goes there; a
    folder invites dropping items on it, and in doing so the user learns
    that items can also sit below it. In retro the folder replaces the other
    themes' "+" drawer as the way into the full Favorites list. Session's
    reading (stated back to the user): the folder icon is always on the
    desktop; dropping a project on it adds a favorite; favorites also show as
    desktop icons below the folder, up to the number the other themes show;
    any more stay inside the folder, which opens as a list window. Sent to
    board order 53-RE (sidebar), which draws it.
  - 2560 wide step: asked again — the real-size picture was a local file the
    user could not open; re-sent on the served page
    `grid-final-board/public/review/index.html`.
  - 1152 step and priority marks: as recommended (current drawing; priority
    as text only, "높음 · 보통 · 낮음").
  - Answered, no decision: the 할 일 window title is retro's Korean pixel font
    (Galmuri9 at 24px), not Ink's — its thin strokes read unlike retro's bold
    Latin titles; a bold option (1px or 2px double strike) is on the same
    page. The "방금 놓음 [되돌리기]" line no longer exists: the undo is the small
    icon button at the right end of the placed row
    (`retro.html#/ideas/place-newly`), as on the final board.
- **Retro-mac review ⑤-가, follow-up (user, 2026-12-07, "권장대로" on
  `grid-final-board/public/review/index.html`):** the 2560 wide step stays as
  drawn (project pictures exactly ×2, 32 → 64 dots; names and dates at 12px);
  **big Korean titles in retro are bold by a 1px double strike** (option B —
  the same rule as small bold text; the 2px option closed the counters of
  dense letters such as 페), on every big Korean title (할 일 window, 아카이브
  cover, guide start window and the like). Sent to board order 53-RE.
- **Retro-mac review ⑤-나 (user, 2026-12-07, on the seven-question sheet for
  board orders 53-RB · 53-RC; questions 4 and 6 carried only a question or
  praise and are read as recommended — stated back to the user):** all as
  drawn — bold by a 1px double strike; the archive location band white with
  a 1px line, on every cover; the long-path tooltip in the kit balloon;
  search hits underlined; the launcher's three chip looks; the card menu as a
  floating pull-down. **Icons: A** — the 23 icons retro lacks (the final
  board has 37, retro 14) are drawn in their own order beside the guide
  batch. Answered: the 아카이브 subtitle "남겨 둘 만한 일을 모아 두는 곳이에요 ·
  여기서 읽고, 다시 하려면 복원하세요" is on Default and Ink too (under the
  title); retro puts it in the window's info line. The key beside "휴지통으로
  이동" is ⌫ (delete), not Esc, as on the final board — retro's pixel glyph
  read as a crossed box, so order 53-RE redraws it with a clear left point.

- **Retro-mac review ⑤-다 (user, 2026-12-07, "모두 권장대로" to the
  session's six-question sheet for board orders 53-RE · 53-RG):** all as
  drawn — (1) the 즐겨찾기 folder as built from ⑤-가 (star folder; up to five
  favorite icons below it, "+n" on the folder past that; the folder opens a
  "즐겨찾기" window; it inverts as a drop target); (2) calendar: 종일 in a light
  dot-pattern box with a black "종일" label, "완료 보기 n" as a check box,
  the current time as a black tag "현재 오후 2:15" with a thin line, today's
  header inverted; (3) desktop status marks: a black count box (a second ring
  from 10), calendar dot in four steps (white square → dots → black → black
  + !), "!" tag for an unstable connection; (4) backup states by shape, not
  colour (white · dotted-in · black · dashed circle), the same dot on the
  desktop account icon; (5) no × on dialogs — [닫기] (default) and [← 계정]
  in the bottom button row; (6) screens shown instead of the app: one box
  centred on a bare dot-pattern desktop, and the narrow windows as a small
  dialog with a picture cell and [링크 공유].

- **Retro-mac review ⑤-라 (user, 2026-12-07, "권장대로 진행" to the
  session's four-question sheet for board orders 53-RH · 53-RI):** the guides
  as drawn — (1) the pointed-at area in a thick double dotted frame instead
  of the lime ring, the "Esc 가이드 그만보기" bar at the bottom centre; (2) the
  start, story and end windows' pictures as retro parts on a dot-pattern
  plate (right-angle lines, dotted arrows, the three story dots as on the
  final board); (3) the shortcut screen as a "단축키" window stacked on the
  "도움말" window, whose title takes the "‹ 도움말" back button's role.
  (4) **Project pictures keep their meaning across themes:** an icon slot
  shows the same object in every theme — the Folder slot (Default: a folder
  with papers) is retro's new folder, not its briefcase; the Plane slot,
  which Default draws as a **suitcase**, gets a new retro suitcase (A; order
  53-RI's airplane is not used), so a project such as 집 정리 or Travel shows a
  suitcase in both. The retro board's cards resolve their icons through the
  same slots. Applied by board order 53-RJ, with the Korean line-break fix
  (retro breaks Korean only between words, as Default does — a staging card
  broke "옮기 / 기") and the last shared-part merge.
  - **Correction (session, 2026-12-07, before closing ⑤):** point (4)(나)
    rested on a wrong premise. The session read Default's Plane drawing off
    the final board's picker (a suitcase), but Default's accepted 37 drawings
    (default-theme DECISION "Node icons" — "Default's 37 drawings", 11-14,
    old board `#/default-icons/v2`) **redrew Plane as an airplane** (with Code,
    Wallet, BookOpen and Music); the final board still shows the older 14
    drawings plus Lucide for the rest. So order 53-RI's airplane matched
    Default, and order 53-RJ's suitcase does not. Re-asked the user (handoff
    18 §9); point (가) (Folder slot = folder) stands.
  - **Re-answered (user, 2026-12-07, "나머지 모두 권장대로"):** retro's
    Plane slot goes back to order 53-RI's **airplane** (as Default's accepted
    Plane); demo projects that took the old suitcase for its meaning — 집 정리
    — move to the **Briefcase** slot (Travel keeps the airplane); the final
    board's Default icons are **ported to the 37 accepted drawings** (today the
    older 14 plus Lucide). All three are done by the next mockup session.
- **No Fable from now on (user, 2026-12-07):** Fable can no longer be used;
  the creative work Fable did (theme kits, card redesign, pictures) goes to
  Opus at xhigh effort — the neumorphism kit included.
- **Retro guides are stills (user, 2026-12-07, "ok" to the session's
  reading):** retro-mac's 57 guide scenes are one still per step, not a
  clickable flow as on the Default · Ink board; this does not hold back `main`,
  which builds the guide once (behaviour from Default · Ink and this record)
  and changes only its look per theme. Before the documents stage: (1) one
  rule for retro's guide demo motion, using retro's settled idioms (the
  zoom rectangle on open and close, the dotted outline while dragging, the
  two-flash signal, the stepped timer); (2) a per-step table of what each
  guide step points at in Default and in retro (rail ↔ desktop icons,
  breadcrumb ↔ the parent window's title bar, Favorites slots ↔ the folder),
  taken from the 57 stills and widened for neumorphism and claymorphism — it
  feeds the Rule 8 amendment's list of theme presentation settings.

- **Neumorphism review ⑥-가 (user, 2026-12-07, on the session's
  five-question sheet for board order 54-NK, the neumorphism kit at
  `grid-final-board/neu.html#/`; questions the user did not name take the
  recommendation — stated back to the user):**
  - (1) Danger stays red text (`#a71b1b`) on the left; the Enter button is
    always the safe one. (4) The rail's calendar dot keeps stage 1's orange
    light. (5) Disabled text at 3.76:1 (WCAG exempts disabled controls; the
    reason line under it stays at 5.06:1).
  - (2) Where a guide points and (3) the 아이디어 screen's panes: **decided on
    rendered options** — (2) the kit's sunken ring alone, or the ring plus
    Default's light veil with a hole; (3) four floating panes (kit), one
    sunken tray holding raised panes, or `main`'s look (floating panes whose
    lists and columns sit in sunken wells). Drawn by board order 54-NK2.
  - **Project candidates' names stay on one line with "…"** (the kit wrapped
    맛집 목록 만들기 to two lines) — stage 1's "Node title on one line with an
    ellipsis" holds on candidate cards too.
  - Answered, no decision: neumorphism stage 1 drew cards, frame, sidebar and
    one Grid screen (plus Archive drawers, order 33); no 아이디어 screen was
    drawn for it. The kit's 아이디어 screen takes the final board's structure
    (decided since `main`) and stage 1's card rules (no Node colour, selection
    pressed + blue), which is why it differs from `main`'s neumorphism Inbox;
    a side-by-side of the Explorer part is on
    `grid-final-board/public/review/neu-ideas.html`.
  - **Second sheet (user, 2026-12-07, on the rendered options at
    `neu.html#/options`):** (2) Where a guide points: **the sunken ring plus
    a light veil**, for the card step and the rail step alike — the veil is
    the background colour `#e1e6eb` at 55 %, no blur, with a hole the size of
    the ring plus 8 px (Default darkens the rest of the screen; neumorphism
    fogs it). (3) The 아이디어 screen's panes: **four floating panes with the
    rows raised directly on them** — the kit as drawn (the session had
    recommended `main`'s sunken wells).
  - **(6) Default guide tail (user, 2026-12-07, option B on
    `public/review/s19-launcher-tail.html`):** found by the session — in the
    launcher guide's first step (`#/guide/default/launcher/1`) the bubble was
    raised to clear the first card, was too short for its tail to reach the
    search button, and the tail pointed at the + button above it. Fixed: the
    tail points at the search button's centre and the bubble moves down to
    the usual side-bubble place, covering the dimmed first card's title while
    the step shows. Rule for `main` and every theme: **a side tail always
    lands on its target; when keeping the bubble clear of other things would
    leave the tail off the target, the bubble moves.** On the board the rule
    sits in `Bubble51`; of the 114 Default · Ink guide scenes only that step
    changed (Ink's tail already landed on its 런처 row).

- **Neumorphism review ⑥-나 (user, 2026-12-08, "모두 제안대로" on the
  session's five-question sheet for board orders 54-NA (Grid · task window)
  and 54-NB (아이디어), `grid-final-board/neu.html#/`):**
  - (1) **Toast position = Default's place**, the top-left of the working
    area beside the rail (the kit had put it at the bottom centre;
    `public/review/s19-neu-toast.html`). Only retro-mac keeps its own toast
    place (the old Mac alert idiom), so neumorphism adds no toast setting to
    the Rule 8 list.
  - (2) Quick add on an empty cell: the cell sinks with a blue ring and
    caret bar and a raised ↵ key, widening 1 → 2 → 4 cells as Default does.
    (3) Dragging a task onto the path (홈 › 사이트 개편): the path is a
    floating pill at the top left; the target crumb sinks with a blue ring;
    returning home rings the original cell. (4) Deadline-conflict dialog:
    neumorphism has one emphasis (raised higher), so it marks the Enter
    button — 취소, where Default puts its focus ring — while Default's black
    primary 상위 마감일 늦추기 is a normal button. (5) 아이디어 drag and
    drop: an upright raised chip, drop places with a light blue ring and a
    deeper well under the pointer, columns that refuse a drop sink
    slightly, the placement card inside the map. All as drawn.
  - Fixed by the session on the final board (Default · Ink), no decision:
    the 아이디어 search scenes read "새 노트북 선택" (the Korean copy table
    hit the fragment "고르기" left by the search highlight — `src/ko/ka.ts`
    now skips highlight fragments; of 34 highlighted scenes only those two
    changed) and the 아이디어 search demo query "블" matched nothing, so the
    scene looked like the no-results scene — now "아이디어" (2 / 7, the
    selected idea among them).

- **Neumorphism review ⑥-다 (user, 2026-12-08, "그 외 모두 제안, 권장대로"
  on the session's five-question sheet for board orders 54-NC (launcher ·
  create · menu · toast) and 54-ND (Archive · Trash); option renders on
  `grid-final-board/public/review/s19-neu-6da.html`):**
  - (1) Trash "N일 남음" (3 days or fewer) and "오늘 삭제 예정": **sunk depth
    plus red text** — the danger red `#a71b1b` of 휴지통 비우기 and 영구 삭제,
    so "about to be deleted for good" reads in one colour; Default uses its
    danger colour there too. (2) **No veil behind the launcher**, as in
    Default (the screen behind stays visible, so the user sees where they
    are searching); the create window keeps its veil. (3) Archive drawer:
    the location path in a shallow groove along the top, the archived date
    moved to the nameplate's second line. (4) Launcher chips in three
    forms (action = raised pill, typed title = shallow groove, the field
    being chosen = deep well with blue text) and the drop hint with only
    the name in bold. (5) Fixed-size create scenes: the screen floats on a
    one-step-darker blue-grey instead of Default's black surround. (3)–(5)
    as drawn.
  - Fixed by the session on the final board (Default · Ink), no decision:
    Trash v2's two rules (toast at the top-left beside the sidebar — user,
    2026-11-16 — and Ink "Expires today" on `#c2347a`, 5.2:1) were keyed to
    `[data-tv='2']` only, so v3–v8 (the final board is v8) had fallen back to
    v1's toast place over the detail column, hiding the selected item's
    title, and to a pink below 4.5:1. Now every version after v1; of 106
    Trash scenes only those toasts and the Ink badge changed.
  - Raised by the user in the same reply, then settled on the session's
    analysis (user, 2026-12-08):
    - **Archive reading view, Grid view — one depth label per column (B-1):**
      the 1층 · 2층 · 3층 label leaves each card and sits once at the top of
      its column, kept in view while the page scrolls (as the 아이디어 map's
      column heads). The cover's "홈" stays: it is the place the project
      lived (the location band), not a depth. The Tree view keeps its labels
      (its columns mix projects and tasks).
    - **Fold and unfold (B-2):** the view still opens with everything
      unfolded (the reading view shows everything at once, 2026-11-14); each
      card's head folds its task list, and the header row gets 모두 접기 ·
      모두 펼치기. Folding is not saved (reopening shows everything) and is
      not editing, so the view stays read-only. A folded card's child cards
      in the next column stay; their connector leaves from the folded card's
      head.
    - **Moving cards inside a column (B-3): dropped** — Archive is
      read-only (a saved position would be new data on an archived project,
      an unsaved one is lost on reopening), the column order carries meaning
      (a child card sits beside its parent's row, joined by a line), and
      dragging fights scrolling and text selection.
    - B-1 and B-2 are drawn on the Default board first; after the user's
      look they extend to Ink, retro-mac (redrawn) and neumorphism, and go to
      `main`.
    - **Default draft (board order 53-AR), user's look 2026-12-08:** a
      child card whose parent is folded **moves up beside the folded
      parent's head** (option (나) on `public/review/s19-ar-fold.html`) —
      the row it sat beside is gone, and the connector already leaves from
      the head; the other choice (staying where the row was) left long lines
      and a stray card after 모두 접기.
    - **Column head row (user, 2026-12-08, "1,2 모두 제안대로" on
      `public/review/s19-arh.html`):** the heads were loose grey text
      floating over the cards while scrolling. Now **a head band** across the
      reading area — the page background with a hairline below, staying at
      the top while the cards slide underneath it, like a table's head row;
      the head text a little darker than the first draft. Rejected: a small
      pill per column (cards still pass around it) and heads that scroll
      away. **The cover column gets a head too: the level the archived
      project lived on** — "홈" for a project directly under 홈, "1층" for one
      inside a 1층 project, and so on — so the row reads 홈 · 1층 · 2층 · 3층
      like the 아이디어 map; the cover's own location band (⌂ 홈 › …) stays.
    - **Third pass (user, 2026-12-08, on the second draft and a mock-up of
      their own):** the column heads become **pills only** (the user's mock
      showed the grey text and a pill side by side — keep just the pill);
      **no divider line** under the head row; and the header's **"읽기 전용"
      text goes** (the header keeps ← 아카이브 · 모두 접기 · 모두 펼치기 ·
      그리드 | 트리 · 복원). To be seen on a third draft before it extends to
      the other themes.
    - **Fourth pass (user, 2026-12-08, on the third draft
      `public/review/s19-ar3.html`):** the pills stay **neutral** (no colour
      per depth); the head row **joins the top bar** — in order: the back
      button alone (an icon, no "아카이브" text), the 홈 · 1층 · 2층 · 3층
      pills, **one toggle for fold-all / unfold-all** (not two buttons),
      그리드 | 트리, then 복원. Open points for the drawing session [제안]:
      the pills keep their columns' x positions inside the bar (or read as a
      level legend if they cannot — check 1280 and 1024 widths), and the
      toggle's label when some cards are folded and some open (e.g. "모두
      접기" while any card is open, "모두 펼치기" only when all are folded).
      Drawn on the Default board first, then extended.
    - **Fourth draft settled (user, 2026-12-09, "모두 권장대로" on
      `public/review/s20-ar4.html`; board order 53-AR4):** (1) at 1920 as
      drawn — one top bar: ← (icon only; pointer tip and screen-reader name
      "아카이브로 돌아가기"), the 홈 · 1층 · 2층 · 3층 pills each over its own
      column's left edge, one toggle ("모두 접기" while any card is open, "모두
      펼치기" only when all are folded; never dimmed), 그리드 | 트리, 복원; the
      head band is gone and the cards move up; the columns shift right so the
      홈 pill clears the back button; one hairline under the bar, cards scroll
      under it. In narrower windows the reading area scrolls sideways and the
      pill row moves with the columns (a column half scrolled out keeps its
      pill beside ←; a pill that does not fit whole is hidden). (2) **Narrow
      windows: the toggle and 그리드 | 트리 become icon-only** (label kept as
      the pointer tip and screen-reader name; 복원 keeps its text), so every
      column in view keeps its pill — found on the drawing: the right-hand
      buttons (about 345px) hid the pills of the columns under them; the
      rejected options were leaving it and a level legend beside ← (it no
      longer ties a column to its depth). (3) **Columns shrink from 346 to
      280 px (gaps 52 → 44) before the area scrolls sideways**: a 1512 window
      (the user's) and 1440 show all four columns without sideways scrolling;
      1280 and 1024 still scroll. Found while drawing: with fixed 346px
      columns the grid (about 1540px) only fits windows near 1920 — the board
      draws every screen in a 1920 frame scaled down, which had hidden it.
      (4) Also accepted with the same answer, since the sheet showed them
      (recorded by the documents-stage session, 2026-12-12, from mockup
      handoffs 21 §9-6 and 22 §9-8; no objection at session 19's review):
      ★2 the side overflow cue ("오른쪽에 더 있어요" / "왼쪽에 더 있어요")
      shows only when no column is half cut; ★4 the pill row fades at both
      ends; ★5 cards are clipped at the bar's hairline.
    - **Extended to Ink, retro-mac and neumorphism (board orders 53-AR5 ·
      53-AR6; user, 2026-12-09, on `public/review/s21-ar56.html`):**
      (1) **"더 있어요" labels keep the earlier placement** — floating over
      the reading area's edge, as before 53-AR5. 53-AR5 had moved the bottom
      and side labels into a 16px strip below the reading area (so they no
      longer covered card text such as "11월 10일" in a 1280 window); the
      user rejected it: the strip makes the screen look cramped. A label
      covering a line of card text at the edge is accepted. Kept from 53-AR5:
      the one-task reading view scrolls inside itself at 1024 with the same
      label, and column widths are whole pixels.
      (2) **Narrow reading area — fit the columns (user, 2026-12-09,
      "권장대로" on `public/review/s21b-ar56.html`, after the user's own
      direction "Ink에서는 열을 줄여서 가능한 다 넣는 게 낫다"):** Ink's 212px
      named rail left its 1512 and 1440 windows 88 and 160px short, so Ink
      scrolled sideways where Default fit. The rule now, for every theme and
      by the reading area's width (not the window's): columns shrink 346 →
      280 with the one-line card head as before; then **280 → 226 with the
      card head on two lines** (title; date · ✓ · count under it, like a task
      row) so titles stay readable; only below 226 does the area scroll
      sideways. Result: Ink 1512 and 1440 and Default 1280 show all four
      columns; 1024 scrolls in every theme. Rejected: shrinking with the
      one-line head (at 226px Ink kept two or three characters of every
      title, "매물 보…" — the reason was how often, not the ellipsis itself;
      full names stay in the parent row and the 차례) and folding Ink's rail
      on this screen only. retro-mac's card already puts the name in its
      title bar and the date line below, so it needs no two-line form.
      (3) **The bar's bottom line (user, same sheet):** Default and Ink —
      **no line while the reading area is at the top; the line appears once
      cards scroll under the bar** (as macOS and iOS toolbars do): at rest the
      bar looks lighter, scrolled the cut cards keep an edge. One behaviour
      in `main`, the line's look is a theme value. retro-mac keeps its info
      bar's double line (part of every retro window) and neumorphism its
      raised bar plate (it groups by plates, not lines).
      Found while extending, settled by the session to keep (2) of the
      fourth draft ("every column in view keeps its pill"), no user
      decision: scrolled fully right at 1024, the last column's cards sat
      under the bar's right-hand buttons and its pill was hidden (Default,
      neumorphism). **A column under the right-hand buttons keeps its pill
      just left of them** — the mirror of a half scrolled-out column keeping
      its pill beside ←; a pill that would overlap its neighbour is hidden.
      Also settled by the session on the first sheet (`s21-ar56.html`,
      "세션이 정한 것", answered with "권장대로"): retro-mac's first 2층 window
      starts at its parent row's height while Default's column starts at the
      top — `main` keeps Default's placement for every theme (themes change
      the look, not the layout) and the retro picture is not redrawn; column
      widths are whole pixels; Ink's gap between the bar line and the cards
      is 34px like Default's (53-AR5, so the corner "더 있어요" label clears
      the card heads); retro-mac and neumorphism draw `read-side` at a fixed
      1024 × 768 (theme boards have no width address).

- **Neumorphism review ⑥-라 (user, 2026-12-08, "6-라는 모두 합격" on the
  session's sheet for board orders 54-NE (calendar · sidebar · theme) and
  54-NF (account · states · narrow); `public/review/s19-neu-6ra.html`):**
  - (1) Backup status: the **warning state ("7일 넘게 백업이 확인되지
    않았어요") is an orange dot — the rail calendar dot's orange**, inside
    neumorphism's three colours (danger red · selection blue · calendar
    orange); failure stays the red ! with the red second line; backed up and
    grey stay shape only (the handle in the hole). The rail account button's
    warning dot is the same orange. Drawn without colour, the warning looked
    almost like "backed up".
  - (2) Calendar (today three cells wide and one step deeper; "현재 오후
    2:15" as a raised pill with a groove to the cell's end; 종일 as a deeper
    box inside the day; "완료 보기 n" a small raised pill; no blue date), (3)
    the rail with favourites (current = pressed + blue icon; overflow "+n"
    circle opening a floating list) and (4) the screens shown instead of the
    app (one floating plate on the background, no rail or tray): as drawn.
  - (5) Found by the session on the final board: the 운동 favourite was the
    demo's "Music" renamed to the seed project 운동 (copy row 사이드바-22) but
    kept the music icon, while the 운동 project on Home is the dumbbell; the
    same rename turned the icon picker's Music label into "운동". **Fix:**
    the 운동 favourite uses the dumbbell everywhere (Default · Ink · retro-mac
    · neumorphism — the same object in the same slot), and the Music icon's
    label is no longer renamed.
  - Fixed by the session, no decision: neumorphism's offline and rollback
    toasts wrapped to two lines at 380px where Default has one line — they
    now take the text's width.
  - (6) Extending the Archive reading view to the other themes waits for the
    third draft (above).
    - **Neumorphism project card date (A):** the plain date moves in from
      the rounded corner (the card is 88 × 88 with a 22px radius; the date's
      top-left sat on the border, at Default's 6 · 7px inset). Option (가) as
      the base — left inset as drawn, but the date must not crowd the icon
      below; the deadline pills (D-n, overdue) stay where they are.
      **Settled on draft 2 (user, 2026-12-08, "시안2 권장대로"):** the plain
      date sits 6px further in and 1px higher (12 · 6 instead of 6 · 7 on
      the 88px card: about 5.5px clear of the curve and 6.5px above the icon
      ring); the wide and small card steps take the same move in proportion
      (2560 +8, 1440 +5, 1152 +4, all 1px up). Board: the "리뷰 ⑥-다 A" rule
      at the end of `src/themes/neumorphism/nk54.css`;
      `public/review/s19-card-date2.html`.

- **Neumorphism review ⑥-마 (user, 2026-12-09, "모두 좋음" on the
  session's six-question sheet for board order 54-NG (the five guides,
  `grid-final-board/neu.html#/guide/...`) and 53-MU's leftover):**
  - (1) Picture panels in the guide dialogs keep the final board's
    pictures (layout and words) redrawn in the kit idiom — a sunken tray;
    an idea = pressed pill with blue text, a project = small raised card, a
    task = raised pill, a connector = engraved groove — not shrunken real
    cards (too busy at that size). (2) Every highlight the final board draws
    as a lime outline or lime dashed fill (an area, a whole panel, a menu, a
    drop panel) is **the same sunken ring plus a hole in the light veil**;
    with the veil at 55 % a hole alone does not show where the guide points.
    (3) Calendar guide step 3 rings the whole day column, as Default; the
    all-day box gets no highlight of its own. (4) Shortcuts: raised key caps
    (as the 가이드 그만보기 bar's Esc key), engraved hairlines between rows.
    (5) After quitting: the small floating tip beside the help button keeps
    its × close, as Default.
  - (6) **The home "운동" card and the launcher / parent-picker "운동" rows
    take the dumbbell too** (they still showed the music note after 53-MU):
    the same project gets the same icon everywhere — extends ⑥-라 (5);
    Default · Ink · retro-mac · neumorphism.
  - Fixed by the session on the neumorphism board, no decision: guide
    `archive/1` opened the menu under the … button and hid the card being
    archived — now the menu opens below the card as the final guide does,
    with the pointer on 아카이브; guide `welcome/promote` now shows its …
    button pressed.

- **Real-width check, 아이디어 and 캘린더 (user, 2026-12-10, "진행" on the
  session's sheet `grid-final-board/public/review/s21c-wc.html`; board order
  53-WC found the problems, order 53-WD draws the fixes):** the board draws
  every screen in a 1920 frame scaled to the window, so real 1512 · 1440 ·
  1280 · 1024 windows had not been seen on these two screens. Found: in the
  calendar week the left list is a fixed 299px and today is about 2.7 times
  a day, so the other days shrink from 163px (1920) to 118 · 110 · 92 · 64 —
  task titles keep one or two characters from 1512 (the user's window) and
  none at 1280, and the day heads' "항목 n개" overlap; in 아이디어 the fixed
  288px list leaves the other panes to shrink together, so map titles and
  candidate cards are cut at 1280 and 1024 and Ink's header title runs under
  its buttons at 1024; the drop card's "105 / 100" and 취소 · 계속 fall below
  its column.
  - (1) **Calendar:** draw three ways at 1512, 1280 and 1024 and choose on
    the drawing — (가) today's width multiplier lowered (2.7 → about 1.5–2)
    in narrow windows, (나) the left list starts collapsed in narrow windows
    and opens as a drawer over the days (it is where drags start, so it
    must not push the days), (다) both. In every way a narrow day head shows
    the count only. (나) changes the user's everyday 1512 window, which is
    why it is compared, not decided.
  - (2) **아이디어, drawn as one fix at 1280 and 1024:** the list starts as
    the collapsed strip in narrow windows; candidate project cards shrink to
    their well (now a fixed 92px square); the header's 수정 · 최신순 · 휴지통
    move under the title when narrow; the placement path line may take two
    lines.
  - (3) **Drop card longer than its column:** it floats at the bottom right
    of the map panel — the old board's narrow drawing, lost in v12.
  - Settled by the session, no question: the three overflowing areas without
    a "더 있어요" label get it (calendar list, create window body, map search
    results); the board applies the narrow rail steps to these two screens
    first (so widths match `main`); the two English demo strings ("Added 2d
    ago", "Collect every old family photo…") go to the final cleanup list.
  - **Chosen on the drawings (user, 2026-12-10, "1. 마로 진행 2. 그린대로" on
    `public/review/s21d-narrow.html`; order 53-WD drew them):**
    - (1) **Calendar = (마), a staged rule.** The user asked why the left
      list (pool) kept one width at every size — it was never decided; it
      came from `main`'s fixed 18rem, drawn 320 on the board. As the window
      narrows: first the pool shrinks 320 → 240px (below 240 task names and
      deadline badges get cut — the pool is where the user picks what to
      schedule) and today's column 2.7 → 2 times a day; only when the other
      days would still be **narrower than 125px** does the list start
      collapsed, opening as a drawer over the days (it slides away while a
      card is dragged so all seven days take the drop). The threshold 125
      (the session's recommendation inside the chosen item, not 140) keeps
      the list open on 1512 and 1440 laptops and on Ink 1512 with margin.
      Other days at Default 1512: 118 → 140. A narrow day head shows the
      count only. Rejected: (가) today narrower alone (+12px at 1512, today's
      titles cut at 1024), (나) list collapsed alone (dominated by (다)), (다)
      collapse plus today narrower (170px at 1512 but the list hidden on the
      user's window — the calendar's core is dragging from the list, and a
      portfolio reader on a laptop should see it).
    - (2) **아이디어 fixes and the floating drop card: as drawn** — the list
      starts as the collapsed strip below a 1440 window; candidate cards
      shrink only when their well is narrower than 84px; the header's
      buttons move under the title only when the pane is 440px or less; the
      placement path takes up to two lines; a drop card longer than its
      column floats at the map panel's bottom right with the target column
      painted as a drop place (any width, 1512 included).
    - Open: at 1024, day cards with a deadline badge keep no title
      characters in every way (the badge takes the cell) — seen again when
      the calendar is extended to Ink, month and the create window.
      **Settled 2026-12-11 (user): (나), the badge on a second line — see
      "Claymorphism review ⑦-가".**

- **Final-board cleanup (user, 2026-12-10, "ok" on the session's sorting of
  `grid-theme-board/cleanup-list.md` — 42 leftovers gathered by board order
  53-CL; fixes in 53-CL2, retro redraw in 53-RK):** fixed as the session
  sorted: English screen-reader labels become Korean (the visible words when
  there are any, short Korean otherwise; added to the copy table as screen
  reader lines); English demo strings move into the Korean demo world;
  backgrounds behind dialogs match today's screens. Two rules for `main`:
  **a task window opened from the launcher has the task window's usual veil**
  ("no veil behind the launcher", ⑥-다 (2), is about the launcher itself),
  and **a toast takes its text's width, at most 400px** (the screens had
  fixed 380 and 356). Not fixed: the old demo world behind the launcher, menu
  and create scenes (board pictures only), the Trash search drawn as text,
  the board's ← → losing the width, the welcome `reveal` toast count (one
  moment of an animation), the scroll cue staying `aria-hidden`. **retro-mac's
  아이디어 guide step 5 is redrawn** to the final step (the "모든 줄이 자리를
  찾았어요" card with its bubble) — it was the earlier step without bubble or
  ring.

- **Claymorphism review ⑦-가 (user, 2026-12-11, on the session's homework
  sheet `grid-final-board/public/review/h22-review.html` — kit 54-CK, drawing
  batches 54-CA · 54-CB · 54-CC; "그 외는 권장대로, 그린대로"):**
  - **No tilt while dragging, in claymorphism too.** The user recalled the
    rule and it stands: default-theme DECISION "No tilt while dragging,
    anywhere (Grid, Calendar, Inbox, all themes)". Claymorphism stage 1's −4°
    drag (11-15) predates it and goes; the session had wrongly recommended
    keeping it (sheet ★8 · ★11). The dragged card or chip keeps its lift and
    shadow, upright. The user also asked to confirm every theme is free of it
    — the final board still had −1° · −2° drag rules in its CSS (Grid drag,
    아이디어 drag chips, calendar list drag); a check order removes any tilt
    that shows.
  - **(가-2) A selected list row = filled pink** (the sheet's "other way",
    `main`'s claymorphism 아이디어 row): the list row on its own fill, white
    text, like the rail's current place; cards keep the pink ring. The kit
    had drawn a white bar with a pink ring.
  - Everything else as drawn and recommended: the primary (Enter) button in
    plum `#5b2a3f`; no sky · mint panes on the 아이디어 screen (project
    candidates in white clay); the guide spot as a white clay ring with a light
    veil; a project row's Node colour as a ball before the name; the 54-CA ·
    54-CB · 54-CC proposals (★6–20) apart from the tilt.
  - **Calendar badge at 1024 (the open question in "Real-width check"):
    (나)** — a calendar card too narrow for its check, about three title
    characters and its deadline badge puts the badge on a second line under
    the title; wide cards stay one line (the same principle as Archive's
    two-line heads in narrow columns). Session detail: a project card in the
    1024 all-day box shrinks its icon 34 → 24 when narrow. To apply on Default
    and Ink (week, month, the create window's calendar, 1280) and in every
    theme.
  - Small copy: icon names 집 (Home) and 음악 (Music), added by 53-CL3 to the
    copy table, stand.
  - **Second answer (user, 2026-12-12, "마-사도 좋네"):** the sheet's rounds
    마 · 바 · 사 (★16–32: launcher, create window, menus, toasts, Archive,
    Trash, calendar, sidebar, theme, account, states and narrow windows, as
    drawn by 54-CC · 54-CD · 54-CE · 54-CF; guides 54-CG) stand as drawn.
    Claymorphism light mode is closed (54-CZ · 54-CY).

- **English copy follows the Korean (user, 2026-12-14, in the post-55/56
  review session; each the recommendation except the theme dialog's name):**
  the copy table's English column (영문 원문) is the English from before the
  Korean pass. On 2026-12-14, 227 settled UI rows had no English, about 52
  rows the user rewrote in Korean kept an English line of another meaning
  (for example 할일창-5, where the Korean now asks whether to move the parent
  deadline, and 메뉴-10 "Mark as active" against 완료 취소), and 158 rows had
  no settled Korean yet. So:
  - **Names on screen in English:** Project, Task, Step, Idea, **Ideas** (the
    아이디어 screen; the 2026-11-20 proposal settled), Launcher, Guide, Home,
    Archive, Calendar, Trash; the theme dialog is **Appearance** in English
    (the user's choice; 테마 in Korean). Node, Bit, Scratch, Chunk and Inbox
    never appear on screen (`2026-11-10-default-theme-concept` "Everyday names
    on screen", "Names after board order 37").
  - **Rule:** English is written from the settled Korean's meaning, never by
    polishing the old English; only the names above; plain words, sentence
    case, short and friendly like the Korean, in natural English word order;
    placeholders paired (`{이름}` → `{name}`, `{n}` → `{n}`).
  - **Where and when:** a new column 영문 확정 in `copy/ko-copy.tsv`. Each
    phase writes it for the rows it moves into the copy resources (Phase 57:
    공통 and 날짜 · 숫자), and the user sees only the rows the rule cannot
    settle (the session reads every row and asks only judgment lines). Rows of
    screens a later phase redraws are not written early.

- **알림-2 corrected (user, 2026-12-21, bundle 2 `/craft-docs`):** its 확정
  "휴지통으로 옮겼어요" came from the board's drawing, which shows no name,
  against `2026-11-10-default-theme-concept` "Menus and toasts, bundle 4"
  (2026-11-13: a single item sent to Trash is named). The 확정 becomes
  "'{이름}'을(를) 휴지통으로 옮겼어요", the same form as 아이디어-22; the row's
  memo records the change (`2026-11-10-real-use-feedback` "Visual stage
  bundle 2").

## Open questions

- ~~Default UI language~~ — settled 2026-12-03 (above): Korean, English switch.
- Cost and phase: copy resources, the locale provider, dates, accessibility text,
  and every decided English copy line on the board.
- Korean IME: Enter during composition must not save
  (`2026-07-14-cross-surface-text-capacity-and-overflow`).
- Korean names (user, 2026-11-19): Inbox → 초안, Archive → 아카이브, Calendar →
  캘린더; Node · Bit · steps → 노드 · 비트 · 스텝 ("스텝", not "단계": 단계 is an
  everyday word). The English UI renames Inbox to Drafts; Archive and Calendar
  stay (user, 2026-11-19).
  Replaced 2026-11-20 (user) by everyday names on screen: Bit → 할 일, step → 단계,
  Node → 폴더 or 프로젝트 (compared on the board); see
  `2026-11-10-default-theme-concept/DECISION.md` "Everyday names on screen".
