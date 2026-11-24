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

## Open questions

- Default UI language (Korean by default with an English switch, or another
  form), and who chooses it (browser language, a switch, both).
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
