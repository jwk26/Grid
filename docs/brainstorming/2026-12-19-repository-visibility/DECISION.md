# Repository Visibility Before the Link

## Metadata

- Created: 2026-12-19
- Readiness: draft
- Category: workflow idea
- Source project: griddo (Grid)
- Source topic: n/a (a question in a session on 2026-12-19)
- Source prototype: n/a
- Tags: repository, visibility, portfolio, before-link, security, git-history

## Resume when

Parked by the user (2026-12-31) until just before the portfolio link. When the
user asks, near the link, whether any brainstorming topic should go ahead now,
raise this one and continue the discussion from "Open questions" below. Nothing
is decided yet; the recommendation below is a proposal only.

## Background

The user does not want the plans, `CLAUDE.md`, references and other working
documents to be public once the link is published, and asked whether big SaaS
companies publish all their code (2026-12-19).

State checked then and again on 2026-12-31:

- `jwk26/grid` has been **public** since 2026-03-23 (1,959 commits on
  2026-12-31; 0 forks, 0 stars). `docs/` (about 27 MB), `references/` and
  `CLAUDE.md` are in it and in its whole history.
- The mockup boards are already in a private repository
  (`jwk26/grid-final-board`).
- Added-file names in the history show only `.env.local.example` among env or
  secret files; the contents were not scanned.

## Discussion so far (2026-12-19; not decided)

- **Industry practice.** Most SaaS products (Google Workspace, Notion, Slack,
  Figma, Linear) keep code and documents closed. Open-core or open-source SaaS
  (GitLab, Supabase, Sentry, PostHog, Cal.com) publish product code but keep
  internal roadmaps, runbooks and incident notes private. GitLab's public
  handbook is the exception. Keeping internal documents private is normal.
- **Hiding code is not security.** Grid's security rests on RLS, function grants
  and key handling (Kerckhoffs's principle). Grid is client-first, so most of
  `src/` ships to the browser anyway. The real reasons are exposure of internal
  material and how the portfolio reads.
- **The past stays public.** Deleting files leaves them in Git history; turning
  the repository private does not recall clones or caches. Plan on the
  assumption that what was public may have been seen (exposure is probably
  small: no forks, no stars).
- **Portfolio angle.** A portfolio reader gains from seeing code; a fully private
  repository is a portfolio with nothing to read. Some documents (SPEC, SCHEMA,
  the review process) may be worth showing; others (handoffs, ledgers, memos)
  are not.
- **Third-party material** in `references/` may be a copyright matter, not only
  a preference: check it first.

## Proposal (session, 2026-12-19; not decided)

1. Turn `jwk26/grid` private and keep working in it unchanged. Vercel and
   Supabase work with a private repository.
2. At the link, publish a separate public repository with a fresh history:
   `src/`, `supabase/`, tests and chosen documents (README, an architecture
   summary).
3. Do not rewrite the current history (`git filter-repo` plus force push): too
   risky with many commits and worktrees, and it does not undo past exposure.

Cost: one more step to refresh the public repository at the link and at major
releases.

## Open questions

- Private working repository plus a public showcase, or keep `jwk26/grid` public
  and only clean it up.
- Which documents go into the public repository, if any.
- How the public repository is refreshed (by hand at releases, or a script).
- `CLAUDE.md` says "the repository is public" (Local Supabase, OAuth secrets):
  if the repository turns private, that wording and the rules resting on it
  change, a requirement-changing decision.
- Whether the public repository's README links the live app, and the app links
  the repository.
