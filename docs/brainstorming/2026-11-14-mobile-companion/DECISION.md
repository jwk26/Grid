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
