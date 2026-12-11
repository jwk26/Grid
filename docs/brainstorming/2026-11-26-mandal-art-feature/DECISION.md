# Mandal-art Style Planning View

## Metadata

- Created: 2026-11-26
- Readiness: draft
- Category: feature reference
- Source project: griddo (Grid)
- Source topic: `2026-11-10-default-theme-concept` (FE/Visual mockup session, first-visit guide welcome picture)
- Source prototype: `grid-guide-sketch/welcome-c.html` (welcome picture sketches 3–5, local sketch folder, not in Git)
- Tags: feature-idea, planning, hierarchy, goal-setting, out-of-scope

## Background

While the first-visit guide's welcome picture was being drawn (2026-11-26),
the user gave Mandal-art — a planning sheet with one big goal in the centre of
a 3×3 grid, eight sub-goals around it, each sub-goal opening into its own 3×3
of actions — as a reference. The session first copied its look; the user
corrected it: borrow **only its logic** (a big theme branching out, each
branch opening into its own board, ending in small doable items), and the
picture must never look like Mandal-art (`2026-11-10-default-theme-concept/
DECISION.md`, "Mandal-art's logic only"). The welcome picture was settled as
Grid's own two-ring drawing (sketch 5, option ⑤).

In the same discussion a **feature** idea came up: give Grid a Mandal-art-like
way to plan. It was noted as out of scope for the FE/Visual mockup (handoff
11, "만다라트 → 기능 아이디어: 적어만 둠, 범위 밖") and carried as "out of
scope" through handoffs 12–17.

## Decision (user, 2026-12-06)

- Recorded here as a future feature idea, not scheduled (user: "만다라트는
  brainstorming 문서로 적어둬"). The FE/Visual mockup and the launch do not
  include it.

## Notes for a future topic

- Grid already shares the logic: a project (Node) holds sub-projects and
  tasks (Bits) on its own 18×9 board, three levels deep, and the welcome
  picture and story card ③ teach this branching.
- A Mandal-art feature would add a planning surface where one goal and its
  branches are seen at once (e.g. a centre goal with up to eight branches,
  each expandable), probably as a view over the existing Node/Bit tree rather
  than a new data model. Open questions: whether it is a view, a template that
  creates Nodes, or an 아이디어-screen tool; how it relates to the Explorer
  columns; how it avoids looking like Mandal-art itself (the 2026-11-26 rule
  applies to any drawing of it).
