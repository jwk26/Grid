# Grid Note

## Metadata

- Created: 2026-11-14
- Readiness: draft
- Category: feature reference
- Source project: griddo (Grid)
- Source topic: `2026-11-10-default-theme-concept` (raised during the FE/Visual mockup session)
- Source prototype: n/a
- Tags: note, memo, markdown, grid-item, new-item-kind

## Idea (user, 2026-11-14)

A third kind of Grid item next to Node and Bit: a **Note**, a plain memo.

- Placed in a Node's Grid; **not allowed on Home (L0)**.
- Content is text only, with **Markdown**; no images.
- Takes **one cell** whatever its length.
- The character limit is still to be discussed.
- The user expects it to be easy to add.

## Build shape (user, 2026-11-14)

- Inside the code a Note may be built as a kind of Bit (a `kind` column and a
  text body on `bits`), reusing placement, lifecycle, backup and search. To the
  user it is its own item, "Note": nothing in the UI or copy ties it to Bits.

## Mockup session's first review (proposal, not decided)

- **Value:** a Node gains a place for context that is not a task (tips, links,
  decisions, a summary), which also suits Archive as a record.
- **It is a new item kind, not a small addition.** Everything that knows "Node
  or Bit" must learn a third kind: the database (table or column, RLS, write
  functions, cross-account tests), Grid occupancy and placement
  (`cell_taken`, `pick_free_cell`, drag and drop), Trash, Archive and restore
  cascades, search (Cmd+K), the backup Edge Function and restore, account
  deletion, the snapshot store, menus, the create dialog's toggle, five themes'
  card looks, the first-run guide.
- **Cheaper shape to weigh:** a Note as a kind of Bit (a `kind` column plus a
  text body on `bits`), so placement, lifecycle, backup and search come for free;
  it would drop the checkbox, deadline and priority.
- **Markdown** needs a renderer and sanitizing (no raw HTML, safe links) — the
  main security point.
- **Open questions:** limit (e.g. 2,000–5,000 characters); does a Note count in a
  Node's progress (proposal: no); aging (proposal: none, like completed items);
  where it opens (a reading/editing panel like Bit detail); whether Inbox
  Breakdown can produce a Note; when it is built — before or after the portfolio
  link (the link waits for every feature planned before it).

## Scheduling (user, 2026-12-12)

- After the portfolio link (documents-stage session's round-2 sheet, item 5:
  a new item kind that reaches every layer from the database to five themes'
  cards, with no drawing yet).
