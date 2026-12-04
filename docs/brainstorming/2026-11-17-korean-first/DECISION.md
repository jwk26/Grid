# Korean First

## Metadata

- Created: 2026-11-17
- Readiness: draft
- Category: product direction
- Source project: griddo (Grid)
- Source topic: `2026-11-10-default-theme-concept` (FE/Visual mockup session)
- Tags: korean, locale, typography, copy, portfolio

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
    계정이라 게스트 항목은 옮기지 않았어요"). Merging into an existing account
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

- **Round ②-다, second part (user, 2026-12-05, "Q1 안 3 · Q2 좋아요 · Q3
  좋아요" on board order 53-KB's results):**
  - **아카이브 location — option 3, "맨 위 띠에 위치"**
    (`grid-final-board/#/options/archive-location`): the archive cover's top
    dark band carries the full path with a small "위치" label (today the band
    always reads "⌂ 홈" whatever the path); the info box drops its 위치 row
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
