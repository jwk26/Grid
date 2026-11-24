# Mobile Companion

## Metadata

- Created: 2026-11-14
- Readiness: draft
- Category: feature reference
- Source project: griddo (Grid)
- Source topic: `2026-11-10-default-theme-concept` (FE/Visual mockup session)
- Source prototype: n/a
- Tags: mobile, companion, quick-capture, after-link

## Background

Grid was set web-only (narrowest window 1024px, `MIN_WINDOW_WIDTH`), partly
because no mobile idea was ready at the start. With the web close to the
portfolio link, the user wanted to consider a mobile version (2026-11-14).

## Decision (user, 2026-11-14)

- **Not before the portfolio link.** A mobile version would add new screens in
  five themes, touch interaction and its own checks, and push the link back.
- **After the link, a companion with a different role, not a small Grid.** The
  18×9 grid is Grid's identity and does not fit a phone (~390px). The phone does
  what the `+` menu calls "Jot down": capture a Scratch into Inbox quickly, see
  today's and this week's deadlines, mark items complete. Placing and arranging
  ("Place it now") stays on the desktop.
- Until then, phone visitors see the narrow-window notice (open in the mockup
  topic).

## Open questions

- Native app, installable web app (PWA) or a mobile layout of the same site.
- Which lists the phone shows (today, this week, Inbox) and whether Calendar
  comes along.
- Sign-in on the phone (same OAuth providers).

## Idea (user, 2026-11-17; not decided)

- A fuller mobile version: add, edit, search and Calendar all work on the phone.
- No placing on the phone (the screen is too narrow): Nodes are packed to fit
  the phone, ideally with the same cards as the web Grid.
- Bits are the hard part on a small screen. Using the horizontal card of the
  Archive and Calendar screens for Nodes and Bits could make Bits easy to lay
  out.
- This widens the 2026-11-14 decision (a companion for capture and today's
  check); discussed in the mockup session.

## After the web launch (user, 2026-11-17)

- The idea above waits until after the web launch.
- Session's view, recorded at the user's request: lay Nodes and Bits out as the
  horizontal-card list (Archive, Calendar, Inbox Explorer) — one Node's inside
  shows a Nodes group above a Bits group, the Grid's left and right halves
  turned into top and bottom; do not reuse the square Grid card packed in
  order, since a card's place means something on the Grid and would change on
  the phone. Order: the companion first (quick capture, today, search,
  complete), then widen to editing and Calendar by use; full parity is a second
  app in five themes.
