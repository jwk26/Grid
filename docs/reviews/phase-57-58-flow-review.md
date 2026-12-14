# Flow-Trace Review — Phases 57–58 (Visual Stage Bundle 1)

**Reviewed:** 2026-12-14 (pass 1, `expert`, independent of the plan author)
**Inputs:** the working-tree plan `docs/EXECUTION_PLAN.md` ("Visual Stage Bundle 1 — Phases 57–58" through Task 284, lines 1036–1572; the header note at 54–58; the Readiness Summary, Dependency Graph and Phase Index rows); the canonical changes of commit `65027ded` (`CLAUDE.md` Rules 8, 9, References, Key Paths; `docs/DESIGN_TOKENS.md` Visual Stage Contract, D-LOCALE, D-CARD; `docs/SPEC.md` Visual Stage Amendment, Tech Stack, Decisions 10, 11, 17, Routes, Copy and Localization, Key File Paths; `docs/SCHEMA.md` bundle 1 amendment, stagedCandidates, the atomic command matrix, command functions, rejection codes, §Locks, Hooks 13–14; `docs/PLANNING_STANDARD.md` §5.1, §5.2, §5.4, §6); the real-use `DECISION.md` "Phases" (with the uncommitted one-line change) and `PROMOTION_MAP.md` §1–§4, §7; the default-theme-concept `DECISION.md` "Staging type change"; the Korean-first `DECISION.md` (default language, round ②-가 4, 8, 9, 12) with `copy/ko-copy.tsv` and `copy/ko-demo.tsv`; the token inventory; the code on `docs/visual-stage-bundle-1`; the board repository `jwk26/grid-final-board` at `d32fc5f` (`src/final/table.ts`, read only to confirm routes).
**Decision prerequisites:** `DP-VIS-01` (Default's scattered values; owner the user; collected in Task 279 stage 1; open).

## Contents

- [Facts checked against the code](#facts-checked-against-the-code)
- [Flow-Trace Table](#flow-trace-table)
- [Gaps Found](#gaps-found)
- [Weak Items](#weak-items)
- [The #10 test](#the-10-test)
- [Task format check](#task-format-check)
- [Summary](#summary)

## Facts checked against the code

- Text fields: `grep -rnE "<input|<textarea|<Input\b|<Textarea\b" src --include='*.tsx'` without tests and the two `ui/` wrappers gives 28 elements in 19 files; leaving out `src/components/dev/state-switch-panel.tsx` (development only) gives the plan's 27 in 18 files (Task 280, `EXECUTION_PLAN.md:1352`). The per-file counts match. Three of the five in `create-bit-dialog.tsx` are `type="date"`, `type="time"` and `type="checkbox"` (`:308`, `:315`, `:322`), which the task's "not applicable with its reason" clause covers. Real `<form onSubmit>` elements are only the three dialogs (`create-bit-dialog.tsx:176`, `create-node-dialog.tsx:112`, `edit-node-dialog.tsx:160`) and the Scratch modal (`scratch-modal.tsx:397`); `calendar/layout.tsx:297` and `grid-runtime.tsx:611` pass `onSubmit` props, not forms.
- Theme code: `src/lib/color-themes.ts` holds four ids and one validation used for both "known" and "applied"; the store's `getItem` validates the stored string (`color-theme-store.ts:35`), so Task 278's "keep the stored value, apply the visible theme" needs a second rule, as the task says. `providers.tsx` uses `ThemeProvider attribute="class" defaultTheme="system" enableSystem`; `forcedTheme="light"` is the next-themes 0.4.6 way to force light without rewriting the stored value. `globals.css:4` makes `dark:` class-based (`@custom-variant dark (&:where(.dark, .dark *))`), and no `prefers-color-scheme` rule exists, so light-only is reachable through the provider alone. The only `useTheme` consumer is `theme-toggle.tsx`. The Default values live in `:root` (`globals.css:99`); there is no `[data-color-theme="griddo"]` block.
- `next` and `eslint-config-next` are 16.5.1 (`package.json:29`, `:53`). `next.config.ts` has no `output: "export"`. There is no Playwright, Pretendard or Hanken Grotesk dependency in `package.json`.
- The development state switch is `process.env.NODE_ENV === "development"`-gated with a dynamic import (`providers.tsx:16–25`), the pattern SPEC Routes names for `/dev/parts`. Every page mounts under `AppFrame`, which mounts children only when the account is `ready` (`app-frame.tsx:36–40`), so `/dev/parts` and the comparison tool's `main` side need a signed-in or guest session on local Supabase.
- `unstage_candidate` takes `p_source_id` and locks through `internal.lock_bit_and_node` and then the source row `for update` (`supabase/migrations/20261034000000_stage_commands.sql:185–260`); it answers a missing source with `conflict` (or `invalid_target` when the candidate id sits on another source) and returns `already_applied` itself when it finds its postcondition. SCHEMA's `change_staged_type` signature uses `p_source_breakdown_id`.
- `runCommand` throws `WriteOutcomeUnknownError` on an unknown outcome (`supabase-store.ts:866–877`); the snapshot store already refetches after an unknown outcome and exposes the settled refetch as `refetched`, which is `"unsettled"` when the timed-out request was still open when the refetch answered (`snapshot-store.ts:76–86`, `:448–487`).
- The guest demo seed is `supabase/migrations/20261038000000_demo_seed.sql`, with Korean names and `mtime_ago`, `created_ago` and `deadline_in` per item (`:18`). `ko-demo.tsv` is a 20-row correction list ("지금 / seed / 고칠 안"), not a data set.
- Every board route the plan names exists in `d32fc5f:src/final/table.ts` (21 routes checked, including `ideas/retype-node-done`).
- `ko-copy.tsv` 공통 has 43 rows and 날짜 43; in 공통 the 확정 column is empty for 16, 17, 18, 35–38, and the English column is empty for most "새 제안" rows (19–36); 공통-18 is a demo-name aria string. Most 날짜 rows have no English value.
- Grey candidates of `DP-VIS-01` (token inventory "Conflicts" 14) against WCAG 4.5:1: `#7b7a72` is 4.31 on `#ffffff` and 3.88 on `#f4f3ee`; `#6f6e67` 5.12 / 4.61; `#5f5e57` and `#45443f` pass.

## Flow-Trace Table

| # | Flow / exact source citation | Entry / actor / authority | States and data effects | Task / file / action | Observable acceptance | Decision Prerequisite / Record | Boundary Cases | Ownership Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Start with a stored visible theme (`griddo`) — DESIGN_TOKENS "Theme set"; CLAUDE.md Rule 8 | App load, no-flash script then store | `data-color-theme="griddo"`; storage unchanged | 278, `color-themes.ts`, store, provider | Unit tests for a visible id | DECISION "Visual stage bundle 1" (theme ids) | — | ✅ Owned |
| 2 | Start with a stored hidden id (`retro-mac`, `neumorphism`, `claymorphism`, `ink`) | Same | Applied `griddo`; stored value kept for the device | 278 | "a device with `griddo-color-theme` set to `retro-mac` shows Grid and still holds `retro-mac`" (`EXECUTION_PLAN.md:1272`) | Same; user 2026-12-14 | `ink` known but not visible; no CSS for it | ✅ Owned |
| 3 | Start with an unknown or removed id (`tiny-desk`, garbage) or no storage | Same | Applied `griddo`; storage unchanged | 278 | Unit tests for an unknown id, storage unchanged | — | `localStorage` throwing keeps the existing `try`/`catch` | ✅ Owned |
| 4 | Stored dark and OS dark show light — SPEC Decision 10; DESIGN_TOKENS "Light only" | App load | No `.dark` on `<html>`; stored next-themes value untouched | 278, `providers.tsx` | Test that `.dark` is never applied; isolated-browser stored-dark and emulated-OS-dark at 1920×960 | §5.2 "Dark mode until the link" | `resolvedTheme` in next-themes keeps reporting the stored value under `forcedTheme`; its only reader, `theme-toggle.tsx`, is removed from the sidebar | ✅ Owned |
| 5 | Today's theme picker lists only "Grid" — DESIGN_TOKENS "Today's picker" | Sidebar palette button | Picking Grid writes `griddo` | 278, `color-theme-toggle.tsx` | "the theme picker offers only 'Grid'" | — | With a hidden id stored, the store holds `retro-mac`, so `isSelected` (`color-theme-toggle.tsx:56`) marks no row and the open-focus effect (`:23–29`) focuses nothing; not stated which row is marked | ⚠️ Weak (W1) |
| 6 | Dark switch hidden — SPEC Decision 10, Routes "Interactions" | Sidebar | `ThemeToggle` not rendered | 278, `sidebar.tsx:467` | "the sidebar has no dark switch" | — | — | ✅ Owned |
| 7 | `DP-VIS-01` — DESIGN_TOKENS token rule 3 | User, on a served sheet | Picks per role → DESIGN_TOKENS record and ledger | 279 stage 1 | "the user's `DP-VIS-01` picks are in DESIGN_TOKENS" | Owner user; recorded in DESIGN_TOKENS and ledger | The resume edge (stage 2 waits for the committed record) is only implied by stage order; a grey candidate below 4.5:1 can be picked and then collide with the mixed-screen "blocks use" fix | ⚠️ Weak (W2) |
| 8 | Switch to the new Default values and fonts — DESIGN_TOKENS token rules 1–5, Fonts | Merge of Phase 57 | `:root` values change for every screen; Hanken Grotesk and Pretendard load | 279 stage 2, `globals.css`, `layout.tsx` | New colours and fonts rendered; CDP platform-font check on one Korean and one Latin node | DP-VIS-01 | Pretendard is not on Google Fonts: the delivery (package or committed files), the subset method and the OFL file are not named, and `package.json` is not in the file list | ⚠️ Weak (W3) |
| 9 | Mixed, not broken — DESIGN_TOKENS token rule 6 | Agent after the switch | Blocking findings fixed with the smallest change; awkward ones to the ledger for the redraw phase | 279 stage 3; repeated in 281, 282 | 16 screens × 2 widths = 32 checks, counts by "blocks use" and "awkward" | DECISION "Visual stage bundle 1" (review addition) | 1024 is not a narrow window (`MIN_WINDOW_WIDTH` 1024, `viewport.ts:8`) | ✅ Owned |
| 10 | Rendered faces, not declared | Agent | — | 279 | CDP platform fonts on one Korean and one Latin node | — | — | ✅ Owned |
| 11 | Parts catalog route, development only — SPEC Routes "Parts catalog" | Developer at `/dev/parts` | Renders under `AppFrame` after the account is ready | 279 (token page), 281, 282 | "`/dev/parts` answers not found in a production build" | — | SPEC also requires "its code is not in the bundle" (`SPEC.md:275`); no task checks the bundle | ⚠️ Weak (W4) |
| 12 | First load in Korean, `<html lang>` before hydration — SPEC Copy and Localization "Language" | New device | `lang="ko"`; stored `en` set by the no-flash part | 280, `src/lib/locale/`, `layout.tsx` | "a new device opens with `<html lang="ko">`" | Korean-first DECISION 2026-12-03; DECISION "Language" | An invalid stored language value is not named (by analogy: default `ko`, storage kept) | ✅ Owned |
| 13 | Development language switch; drafts survive a switch — SPEC Decision 17 | Developer, state switch panel (and the catalog, 281) | Presentation only | 280, `state-switch-panel.tsx`; 281 | "shows English and back without losing an open draft or selection" | DECISION "Language" | — | ✅ Owned |
| 14 | Copy resources and where the 공통 and 날짜 strings appear — SPEC "Resources" | Every screen that shows those strings | Today's screens would turn partly Korean | 280, `src/lib/copy/` | "the shared strings in Korean" on a new device | SPEC `:2211–2214`; map §1 `PROMOTION_MAP.md:75` | "used where today's components show those strings" (`EXECUTION_PLAN.md:1347`) translates screens a later phase redraws, which map §1 (user, 2026-12-14) and SPEC "until then a screen keeps its English literals" say not to do; rows with an empty 확정 or no English pair have no rule; `lang="ko"` over English text | ⚠️ Weak (W5) |
| 15 | Particle after a typed name — KF ②-가 4 | Helper | 을/를, 이/가, 은/는, 과/와; paired form after Latin, digit, symbol | 280 | `'캠핑'을`, `'세금 신고'를`, `'Grid'을(를)`, `'2025'을(를)` | KF ②-가 4 | — | ✅ Owned |
| 16 | Date and time formatter — KF ②-가 9; SPEC "Dates and times" | Helper | Korean and English forms | 280 | `11월 28일`, `2일 전 추가`, `오후 5:00` "and the English forms in English" | KF ②-가 9 | The English forms are not defined (most 날짜 rows have no English value) and where the formatter is wired in Phase 57 follows W5 | ⚠️ Weak (W6) |
| 17 | Composition guard on every text field and implicit submit — SPEC "Composition guard" | Keyboard, IME | Enter during composition does nothing; after it acts once | 280 | One test per listed field plus the implicit submits | DECISION addition 1 | Inventory matches the code (27 in 18 files); `keyCode` 229 covers Safari's order | ✅ Owned |
| 18 | Comparison tool — §5.4 "Comparison tool", "Measuring the board" | Working session | Screen and part modes; traps applied; unpaired listed; git-ignored output | 277, `scripts/visual-compare/` | 6 screen runs + 1 part run, repeatable | DECISION "Visual task size" 1 | No Playwright library in `package.json`; the dependency (a `cross-lane` file) and how the tool signs in on the `main` side are not named | ⚠️ Weak (W7) |
| 19 | Board-data fixture — §5.4 "Same data before comparing" | Agent | Fresh local user, Korean demo world through write functions; refuses non-local URLs | 277, `scripts/dev-fixtures/board-data.js` | Home names in the board's cells; refusal test | KF ②-가 12 | `ko-demo.tsv` is a correction list; the world is the guest seed (`20261038000000_demo_seed.sql`), whose `mtime_ago`/`created_ago` the write functions cannot reproduce, so aging and "n일 전" differ | ⚠️ Weak (W8) |
| 20 | Action and overlay parts with slots — DESIGN_TOKENS fixed slots | Catalog | Tokens, slots, owned strings from resources | 281 | Each part in each state; slots present | DECISION "Part inventory" | Verification lacks the Korean and English check with the development switch that §5.2 requires "where a task moves copy" | ❌ Gap (G1) |
| 21 | Menu, toast, status, loader, date picker — DESIGN_TOKENS fixed slots | Catalog | Tokens, slots; toast keeps place and behaviour | 282 | As 281; behaviour kept on today's screens | — | — | ✅ Owned |
| 22 | Tier-1 parts DESIGN_TOKENS assigns to Phase 57 without a task: check and radio, count, toast `timer` | — | — | none | — | `DESIGN_TOKENS.md:258–261`; map `:160` | No shared check, radio or count component exists in `src/components/ui/`; Task 282 gives the toast only `close` | ❌ Gap (G2) |
| 23 | Hidden-theme CSS removed per rebuilt part — (B) | 281, 282 | Behaviour and role checks stay | 281, 282 | — | DECISION (B) | — | ✅ Owned |
| 24 | Next.js conditional path — DECISION "After Phases 55 and 56" (amended (C)) | Session at Phase 57's start | Phase 59 before 57, or Task 276 first in 57 | 276 | `pnpm list next`; same static routes; four pages | (C) | No release when 57 starts → "recorded as not needed" (`EXECUTION_PLAN.md:1180`) is not in the DECISION; a release that appears and applies mid-phase is not covered; Phase 59's `pnpm test:db` beside an open Phase 58 has no #11-style rule | ⚠️ Weak (W9) |
| 25 | Phase 57 deploy and production check | Merging session | Merge is the deploy | Shared rules | Home, a Grid, Calendar, Bit popup; Pretendard; no console error | — | — | ✅ Owned |
| 26 | Daily-use findings during the phase | User | Into the ledger; user decides | Shared rules | — | — | — | ✅ Owned |
| 27 | Change staged type applied, both directions — SCHEMA matrix row; DTC "Staging type change"; (E) | `change_staged_type()` | Candidate type, `createdAt`/`updatedAt` = transaction time, version +1; source version +1 | 283 | Same id, sorts first, source one version up | (D), (E) | — | ✅ Owned |
| 28 | Refusals and conflicts — SCHEMA rejection codes and matrix row | Same | No write | 283 | "every refusal and conflict case answers as SCHEMA says" | — | SCHEMA contradicts itself: `not_found` for "no … source or candidate" (`SCHEMA.md:1264–1266`) vs "their absence … = conflict" (`:1106`); the command's own answer on finding its postcondition and the order of the same-type and version checks are unstated | ❌ Gap (G3) |
| 29 | Cross-account | Account B | No read, no change | 283 | B cannot read or change A's candidate | CLAUDE.md Rule 10 | — | ✅ Owned |
| 30 | Concurrency with Unstage and staged placement | Two sessions | One wins, no deadlock | 283 | Suite cases | SCHEMA §Locks | All Inbox commands take the Scratch lock first | ✅ Owned |
| 31 | Client method, Zod, call, envelope to the base — SPEC Decisions 2, 19 | DataStore | One request | 284 | Valid reaches the function; invalid refused by Zod | (D) | — | ✅ Owned |
| 32 | Unknown outcome: refetch, classify, never resend — Rule 6; (D) | Store | Applied / not applied / conflict from snapshot rows | 284 | One refetch, no second call | (D) | The plan does not say to classify on the snapshot store's settled `refetched` result, nor what an `"unsettled"` or failed refetch gives (must stay unknown); a separate "one refetch" would be a second one | ⚠️ Weak (W10) |
| 33 | No caller | — | — | 284 | Check that no component or hook imports it | DECISION (Phase 58) | — | ✅ Owned |
| 34 | N8 read-only record | Session | Ledger and one map line | 283 | "the N8 reading is in the ledger and the map" | DECISION (N8 record only) | — | ✅ Owned |
| 35 | Phase 58 production close — CLAUDE.md Production, Backup | Session, after approval | Backup checks, `db push --skip-vault`, Advisor, merge | Phase 58 shared rules | Each step's time and result in the ledger | — | One accepted Advisor warning kind named | ✅ Owned |
| 36 | Shared files and merge order across lanes | Second-merging phase | Takes `main`, `pnpm install`, full gate | Lanes text `EXECUTION_PLAN.md:1068–1074` | — | — | The Shared-File Writer Register gets no rows for 276–284 (`color-theme`, `global-theme`, `state-switch`, `cross-lane`); the lanes text says Phase 57 edits `src/lib/dev/state-switch.ts`, but Task 280 lists only the panel | ❌ Gap (G4) |
| 37 | Local Supabase at the two starts — #11 | Phase 57 start | DB gates left out and recorded | Trial #11 | — | DECISION / #11 | — | ✅ Owned |
| 38 | Local Supabase resets under Phase 57's prepared windows | Phase 58 (runs on without stops) | `pnpm test:db` resets the database and removes the fixture user | Shared rule "seeds again after a DB-lane reset" | — | — | A reset while a user visual stage waits in the prepared window leaves the user judging an emptied or signed-out app; six such stages are planned | ⚠️ Weak (W11) |
| 39 | Plan registers | — | — | `## Next Numbers`, `## Selected Deferrals` | — | — | Next Numbers still names Phase 57 / Task 276 as next and Phase 55 as "next planned"; the plan's own `D-LOCALE`, `D-CARD`, `D-TEXT` rows (`EXECUTION_PLAN.md:508–511`) still say deferred to a future amendment; what happens to number 59 if unused is unstated | ❌ Gap (G5) |
| 40 | #8 continued, safeguards (a)–(d), judgment condition | Phase 57 sessions | — | Trial line `EXECUTION_PLAN.md:1085–1101` | Judged at the first visual phase with ≥ 5 judgments; Phase 57 plans six | DECISION "After Phases 55 and 56" | The Phase 55 per-task `Trial #8:` fields and "worked if" criteria are not restated (only `workers <n>`); "puts an advisory session back beside the next task" (`:1100`) has no DECISION line | ⚠️ Weak (W12) |
| 41 | #8 in Phase 58 | Phase 58 sessions | — | Trial line, Phase Index row 58 | — | Map §3.1 lists Phase 58's trials as #12 and #3 only (`PROMOTION_MAP.md:178–181`); DECISION names the first visual phase for #8 | Extends a workflow trial without a decision line | ⚠️ Weak (W13) |
| 42 | #12 two tracks — stops, digest, go-ahead in advance | Phase 58 | Runs on; digest acceptance; production approval kept | Trial line `:1105–1115` | `[x]` on the digest sheet | DECISION "Fewer user stops" | — | ✅ Owned |
| 43 | #3 confirmation | Both phases | Every open finding judged at Finish | Trial line | — | DECISION "Workflow findings" | — | ✅ Owned |
| 44 | #10 test | This plan | Every §5.2 check in a Verification line | Trial line `:1118` | — | — | Fails once: G1 | ❌ Gap (G1) |
| 45 | Canonical consistency for this bundle | — | — | Canonical docs | — | — | SPEC Decision 11 still says an unknown outcome "reconciles" (`SPEC.md:231`) while Change staged type has no reconcile; SPEC sidebar icon list (`:332`) still lists the dark/light toggle; DESIGN_TOKENS `D-TEXT` (`:1739`) does not note that `keep-all` and slot-grow are in force from Phase 57 | ⚠️ Weak (W14) |
| 46 | Visible language switch in the account dialog | — | — | Account phase (11) | — | DECISION "Language" | Development switch until then | ⏸️ Deferred |
| 47 | Dark mode, five themes | — | — | After the link | — | §5.2 "Dark mode until the link" | — | ⏸️ Deferred |
| 48 | A caller for Change staged type (drop on the other well) | — | — | 아이디어 phase (10) | — | DECISION (Phase 58), map §3.1a | — | ⏸️ Deferred |
| 49 | N8 Keep as done / Reopen | — | — | 아이디어 phase (10) | — | DECISION (N8 record only) | — | ⏸️ Deferred |

Ownership Status: ✅ Owned | ⚠️ Weak | ❌ Gap | ⏸️ Deferred

## Gaps Found

| # | Flow | Gap Type | Description | Recommended Resolution |
|---|------|----------|-------------|----------------------|
| G1 | 20, 44 | Verification (mechanical) | §5.2's Phase 57 row requires "checks Korean and English with the development switch where a task moves copy". Task 281 moves "the strings they own from the resources" (`EXECUTION_PLAN.md:1399`), but its Verification (`:1422–1426`) has no language check. This is the one miss of the #10 test. | Add to Task 281 Verification: "the agent's isolated-browser check of every catalog part page in Korean and English with the development switch". If Task 282 moves any string (toast close name, loader text), add the same line there. Record in the ledger that the #10 test found one miss at review. |
| G2 | 22 | Canonical vs plan (mechanical) | `DESIGN_TOKENS.md:258–261` says Phase 57 gives slots to "check and radio … toast (timer, close) … count"; map §3.1 (`PROMOTION_MAP.md:160`) lists "check" and "count badge" as existing parts. No task owns them, and the code has no shared check, radio or count component (raw inputs in `chunk-item.tsx` and `create-bit-dialog.tsx`, `role="radio"` buttons in the dialogs, an inline Inbox count in `sidebar.tsx`). The DECISION says the catalog shows "the tier-1 parts the code has today". | Amend the DESIGN_TOKENS sentence and the map list to the parts Tasks 281–282 restyle, and state that check, radio and count join with their first user (create dialog, card, sidebar phases), with the toast `timer` slot in the menus phase. Or add them to Task 282 as new shared parts, which grows the scope. The first keeps to the DECISION. |
| G3 | 28 | SCHEMA ambiguity (mechanical) | The rejection-code list maps "no … source or candidate (Change staged type)" to `not_found` (`SCHEMA.md:1264–1266`); the matrix row maps the absence of candidate or source to `conflict` (`:1106`); Task 283 lists both kinds. A missing candidate after Unstage cannot be told from one that never existed. It is also unstated whether the command returns `already_applied` when it finds its own postcondition (Stage and Unstage do) and whether "same type" (`invalid_input`) is checked before or after the version check. | Revise SCHEMA first, then Task 283. Follow the Unstage precedent: no Scratch → `not_found`; a candidate id on another source, a source on another Scratch, or an inactive or non-Inbox Scratch → `invalid_target`; candidate or source absent or at another version → `conflict`; `invalid_input` only when the versions match and the type equals the current one or is not `node`/`bit`. The command finding its postcondition answers `conflict`, since nothing resends it (or `already_applied` for symmetry; pick one and write it). |
| G4 | 36 | Plan register (mechanical) | The Shared-File Writer Register has no entries for 276–284, although the lanes text cites it (`EXECUTION_PLAN.md:1072–1073`). Task 280's file list omits `src/lib/dev/state-switch.ts`, which the lanes text says Phase 57 edits. | Add Phase 57/58 writers: `color-theme` (278), `global-theme` (279, 281, 282), `state-switch` (280, 284), `cross-lane` (276; 277 and 279 if they add packages), `feedback-copy` if 280 touches it. Add `state-switch.ts` to Task 280's files if the language state lives there, or correct the lanes text. |
| G5 | 39 | Plan register (mechanical) | `## Next Numbers` still says "Phase 57 / Task 276" and "Phase 55 … next planned". `## Selected Deferrals` keeps `D-LOCALE` ("Future canonical amendment"), `D-CARD` and `D-TEXT` as before, contradicting active Task 280 and DESIGN_TOKENS' updated D-LOCALE and D-CARD rows. | Next unallocated: Phase 60 / Task 285, with 59 held for the Next.js case and released, or marked unused, if Task 276 runs in Phase 57. Update `D-LOCALE` (resumed by Task 280), `D-CARD` (card family phase) and `D-TEXT` (keep-all and slot-grow from Phase 57; the rest stays deferred), as DESIGN_TOKENS did. |

## Weak Items

| # | Flow | Class | Description | Recommended Resolution |
|---|---|---|---|---|
| W1 | 5 | mechanical (low) | With a hidden id stored, the picker marks no row and its open effect focuses nothing. | Task 278: the picker marks the applied theme (Grid); choosing it writes `griddo`. Add the case to the toggle test. |
| W2 | 7 | mechanical | The `DP-VIS-01` resume edge is only implied by stage order (Code-Readiness rule 2 wants it named). The grey candidate `#7b7a72` is 4.31:1 on white and 3.88:1 on `#f4f3ee`, so a pick can collide with rule 6's "body text below the contrast minimum" and be "fixed" without the user. | Task 279: "stage 2 starts only after the `DP-VIS-01` record is committed"; the sheet shows each candidate's contrast on its real surfaces; name the minimum (4.5:1) and the roles it covers; a picked value that fails goes back to the user (PLANNING_STANDARD §2), never silently changed. |
| W3 | 8 | mechanical | The plan does not say how Pretendard arrives (it is not on Google Fonts): package or committed files, `package.json`/`pnpm-lock.yaml` (`cross-lane`), the OFL notice, and the subset method. A fixed 2,350-syllable subset would show fallback glyphs for rarer syllables in user-typed names. | Name the delivery in Task 279 (for example `next/font/local` with a unicode-range dynamic subset so every Hangul syllable renders, or the `pretendard` package), add the files to the list, and add one rare-syllable string to the rendered-font check. |
| W4 | 11 | mechanical | SPEC requires that `/dev/parts` code is not in the production bundle; Verification checks only "not found". | Add to Task 279 (and 281/282): a production build check that a catalog-only marker string is absent from `.next/static`, as the state switch's `STATE_SWITCH_MARKER` allows. |
| W5 | 14 | **product** | "used where today's components show those strings" puts 공통 and 날짜 strings into today's screens. Map §1 (user, 2026-12-14) says "screens that a later phase redraws are not translated first", and SPEC says a screen keeps its English literals until redrawn, while SPEC also names "the shared groups 공통 and 날짜" for Phase 57. Rows with an empty 확정 (공통-16–18, 35–38) or no English pair have no rule, and `lang="ko"` sits over mostly English text. | Ask the user: (a) Phase 57 builds the 공통/날짜 resources and uses them only in the parts 281–282 restyle and in the catalog, so today's screens stay English (recommended; it matches map §1 and keeps the rebuild weeks readable); or (b) swap the shared strings in today's screens now. Either way: a row moves only with a 확정 value and an English value (today's English literal where one exists); other rows wait for their screen's phase. |
| W6 | 16 | mechanical | The English date forms are not defined, and where the formatter is wired in Phase 57 is open. | Name the English forms as today's English outputs (date-fns patterns in use) and wire the formatter by W5's answer; until then the acceptance is in unit tests and the catalog. |
| W7 | 18 | mechanical | No Playwright library is in `package.json`; the tool needs one (a `cross-lane` change) or a pinned `pnpm dlx`. How the tool's own browser gets the fixture session for the `main` side is not said. | Add `playwright` as a dev dependency to Task 277's files (or name the `dlx` pin) and state that the tool injects `board-data.js` or reuses its stored session. |
| W8 | 19 | mechanical | `ko-demo.tsv` lists corrections; the world itself is the guest seed, whose `mtime_ago`, `created_ago` and `deadline_in` the write functions cannot reproduce (`mtime` and `createdAt` are server time). | Name the source: the guest seed in `20261038000000_demo_seed.sql` with the `ko-demo.tsv` corrections. Deadlines become relative dates at seed time; aging and "n일 전" are listed as data differences (§5.4) until a DB-lane fixture can backdate them. Name what a second run does (clear and reseed the same label). |
| W9 | 24 | **product** (plus mechanical) | "If no release is out when Phase 57 starts, the task is recorded as not needed" and the case of a release that appears and applies mid-phase are not in the DECISION, which says it "ships at once". Phase 59's full gate runs `pnpm test:db`, which can collide with an open Phase 58. | Ask the user: wait for the release before starting Phase 57, or start and, if an applying advisory appears mid-phase, ship Phase 59 at once beside Phase 57. Mechanical: apply the #11 rule to Phase 59's DB gates. |
| W10 | 32 | mechanical | "One snapshot refetch, then the classifier" does not say to use the snapshot store's settled `refetched` result; a refetch that answers before the timed-out request ends can read the base state and classify "not applied" while the write commits after it. A failed or `"unsettled"` refetch has no verdict. | Task 284: classify only on `outcome.refetched` when it resolves `"applied"`; `"unsettled"` or a failed refetch returns `unknown`, no resend; no extra refetch. Unit-test the unsettled and failed cases. |
| W11 | 38 | mechanical | Phase 58 runs `pnpm test:db` (a reset) on every task without stopping, while Phase 57 leaves prepared windows on local Supabase for six user stages. | Add to both phases' shared rules: Phase 57 notes an open user checkpoint in its ledger; Phase 58 does not run `pnpm test:db` while one is open, or Phase 57 seeds again and re-prepares before the user judges. |
| W12 | 40 | product (workflow, low) | The Phase 55 per-task `Trial #8:` fields (relays, expert stops, visual rounds, defects after acceptance, usage) and the "worked if" criteria are not restated; the "advisory session back" rule has no DECISION line. | State that the Phase 55 line and criteria continue with `workers <n>` added; confirm the "advisory back" rule with the user or drop it. |
| W13 | 41 | product (workflow) | The plan runs #8 in Phase 58; map §3.1 and the DECISION name #12 and #3 for Phase 58 and #8 for the first visual phase. #12 practically needs a single session, so the extension is reasonable, but it is a workflow choice. | Confirm with the user, then align map §3.1 with the plan. |
| W14 | 45 | mechanical (low) | Stale sentences in this bundle's scope: SPEC Decision 11 "an unknown transport outcome … reconciles"; SPEC sidebar icon list; DESIGN_TOKENS `D-TEXT`. | Decision 11: add "(Change staged type: the snapshot refetch classifies; no reconcile function)". Sidebar list: "(hidden from Phase 57 until the link)". `D-TEXT`: note the Phase 57 exceptions. |

## The #10 test

Every check in PLANNING_STANDARD §5.2's Phase 57 and Phase 58 rows against the task Verification lines:

| §5.2 check | Where |
|---|---|
| Default light only; hidden themes not checked | Phase 57 shared rule "Look" |
| User judges the `DP-VIS-01` sheet and the token render check at 1920×960 | 279 |
| User judges each catalog part group against the board at 1920×960 | 281, 282 (two stages each) |
| Comparison tool on every catalog part page at 1920×960 and 1024×768 | 281 (18), 282 (16) |
| Today's main screens for overflow and contrast at both widths, count in the task | 279 (32); repeated in 281 (10), 282 (10) |
| Korean and English with the development switch where a task moves copy | 280 only; **missing in 281** (G1) |
| Hidden themes and dark mode unreachable, by tests | 278 |
| Visual judgments and first-judgment pass rate counted | Phase 57 shared rule "Checks" |
| Phase 58: DB suites for results, versions, cross-account, concurrency | 283 |
| Phase 58: client unit tests | 284 |
| Phase 58: digest-sheet acceptance | Trial #12 line |

## Task format check

All nine tasks carry files and actions, dependencies, authority, observable acceptance, verification and a commit message. The visual tasks 279, 281 and 282 carry a Visual reference line with a multiplied total (8; 8 + 10; 8 + 8); every route exists at `d32fc5f`. §5.4's example also has a `Copy:` line; Tasks 281–282 move strings but name no `ko-copy.tsv` rows, which W5's answer settles. Tasks 276, 277, 278 and 280 change no designed look and need no Visual reference.

Also read and found sound: the Phase 58 production close against CLAUDE.md Production and Backup (order, window, counts, Advisor kind); the lock order against `unstage_candidate`; the SQL grants pattern; the Phase 57 judgment count (six, enough for the #8 judgment); the composition-guard inventory; the board routes; the anchors in the Phase Index rows; Task order and its stated reasons (the blanket chain 279 → 280 makes locale work wait on `DP-VIS-01`, which Code-Readiness rule 3 discourages, but the DP is collected inside the phase, so it costs only waiting time).

## Summary

- Flows traced: 49
- Fully owned: 25
- Weak: 14 (W1–W14)
- Gaps: 6 rows, 5 distinct gaps (G1 counts for rows 20 and 44)
- Deferred: 4 (rows 46–49, each with a DECISION or §5.2 reason)
- Decision prerequisites: 1 open (`DP-VIS-01`) / 0 closed / 0 scoped out
- Open prerequisite IDs and exact blocked task or task slices: `DP-VIS-01` blocks Task 279 stage 2 (and, by the task chain, 280–282); it is collected in Task 279 stage 1. User questions outside a DP: W5 blocks Task 280's copy wiring; W9 the Phase 57 start decision on Task 276; W12–W13 the trial lines at `/run-phase`.
- Flow ownership: GAPS FOUND (G1–G5, all mechanical; G3 needs a SCHEMA revision first)
- Implementation readiness: BLOCKED_PENDING_USER_DECISIONS — after the mechanical repairs, Phase 58 is ready once G3 is fixed; Phase 57 can start once W5 and W9 are answered (W12–W13 can be answered at its `/run-phase`).

## Round 2 (2026-12-14)

**Re-traced:** every Gap and Weak row of round 1 and every amended passage, against the working tree on `docs/visual-stage-bundle-1` (`git diff 65027ded`: `docs/EXECUTION_PLAN.md`, `docs/SCHEMA.md`, `docs/SPEC.md`, `docs/DESIGN_TOKENS.md`, the real-use `DECISION.md` and `PROMOTION_MAP.md`) and the code. W5 and W9 (product parts) are read as open user decisions, as the coordinator asked; only their wording is checked.

### Round 1 items

| Item | Repair (where) | Re-trace | Status |
|---|---|---|---|
| G1 | Tasks 281 and 282 Verification add "every catalog part page in Korean and English with the development switch" (`EXECUTION_PLAN.md:1462–1464`, `:1501–1502`) | §5.2 Phase 57 row now fully covered; the #10 test passes | Resolved |
| G2 | DESIGN_TOKENS Fixed slots paragraph (`DESIGN_TOKENS.md:258–264`); map §3.1 "Parts catalog" (`PROMOTION_MAP.md:158–164`) | Check, radio and count join with their first user; toast `timer` with the menus phase; matches Tasks 281–282 and the code. The paragraph now also names `popover`, which the slot vocabulary has no surface value for (R4) | Resolved (R4 opened) |
| G3 | SCHEMA matrix row (`SCHEMA.md:1106`), command functions paragraph (`:1248–1257`), rejection codes (`:1271–1274`), §Locks (`:1468–1471`); Task 283 (`EXECUTION_PLAN.md:1542–1585`) | The `not_found`/`conflict` contradiction is gone; the arguments and check order match `unstage_candidate` (`20261034000000_stage_commands.sql:185–260`); `already_applied` and the same-type rule are fixed. One required check has no place in the order (R1) | Resolved (R1 opened) |
| G4 | Shared-File Writer Register rows `global-theme`, `color-theme`, `state-switch`, `cross-lane`, `saas-*`, `theme-realization-test`, `theme-transition-test`, new `ui-parts`, `locale`; lanes text names the panel and the wrapper (`EXECUTION_PLAN.md:1068–1072`) | Every file Tasks 276–284 list has a register row. Cosmetic: the `cross-lane` cell reads "…when it merges `main`.; Phase 57: …" | Resolved |
| G5 | Next Numbers (Phase 60 / Task 285; 59 unused unless needed); Selected Deferrals `D-CARD`, `D-LOCALE`, `D-TEXT` | Consistent with DESIGN_TOKENS and the tasks | Resolved |
| W1 | Task 278 picker: marks and focuses the applied theme; choosing Grid writes `griddo` | Matches `color-theme-toggle.tsx:23–29`, `:56` | Resolved |
| W2 | Task 279 stage 1: contrast per surface, 4.5:1 for body and secondary text, a failing pick back to the user, stage 2 after the committed record | Edge and rule present. The placeholder role has no named minimum, and every measured placeholder candidate is below 4.5:1 (`#a5a399` 2.53, `#8a887f` 3.55, `#7b7a72` 4.31 on white) (R2) | Resolved (R2 opened) |
| W3 | Task 279: Hanken through `next/font/google`, Pretendard from the `pretendard` package's dynamic-subset files, `cross-lane`, OFL text, rare-syllable check (`똠똡`) | Feasible (the dynamic-subset CSS can be imported in `layout.tsx`); verification covers it | Resolved |
| W4 | `.next/static` marker check in 279, 281, 282 | Matches SPEC Routes | Resolved |
| W5 | Task 280: "Where they are used is the user's answer to flow review W5 (recommended …)"; "a row moves only with a 확정 value and an English value" | Open user decision, correctly gated. Wording: Task 280's acceptance still says "a new device opens with … the shared strings in Korean" (`EXECUTION_PLAN.md:1409–1410`), which under the recommended answer has no screen to show until Task 281 (R3) | Open decision (R3 opened) |
| W6 | Task 280: English forms = today's outputs; wired only where the W5 answer moves strings | Sound | Resolved |
| W7 | Task 277: `playwright` dev dependency (`cross-lane`); the tool installs `board-data.js` and reuses its session | Sound | Resolved |
| W8 | Task 277: source = guest seed migration (read only) + `ko-demo.tsv` corrections; ages and "n일 전" listed as data differences; rerun from an empty account | Matches `20261038000000_demo_seed.sql:18` and §5.4 | Resolved |
| W9 | Task 276: "A release that is late, or that comes out during Phase 57, follows the user's answer to flow review W9"; lanes text: Phase 59 follows #11 for `pnpm test:db` | Mechanical part resolved; the rest is an open user decision, correctly gated | Open decision |
| W10 | Task 284: classify only on the settled refetch; unsettled or failed = unknown; no extra refetch; no resend; tests | Sound. Wording: "the same settled signal the other commands' unknown path waits for" — the Inbox commands' `runCommand` throws at once (`supabase-store.ts:874–875`); the waiting one is the ordinary writes' `keptAfterRefetch` on `outcome.refetched` (`:601–603`). The acceptance names the behaviour exactly, so this does not block | Resolved (wording note) |
| W11 | Lanes text: Phase 57 records an open user checkpoint; Phase 58 runs no `pnpm test:db` while one is open; Phase 57 re-seeds before handing a window | The rule is right. How the Phase 58 session, in its own worktree on another branch, sees Phase 57's uncommitted ledger is not named (R5) | Resolved (R5 opened) |
| W12 | Trial #8 line restates Phase 55's fields and measures; the advisory-back rule is added to the real-use DECISION "After Phases 55 and 56", sourced to claude-workflow #8 | Sound. The added DECISION line is a craft-docs addition under a user-dated entry; it stands with the user's approval of that diff | Resolved |
| W13 | Plan trial line and map §3.1: Phase 58 runs #12 "in the #8 way" (#12 "builds on #8") | Plan and map agree; approval as above | Resolved |
| W14 | SPEC Decision 11, SPEC sidebar icon list, DESIGN_TOKENS `D-TEXT` | All three amended | Resolved |

### Remaining items

| # | Flow (round 1 row) | Class | Description | Recommended Resolution |
|---|---|---|---|---|
| R1 | 28 | mechanical (medium) | The matrix row requires the source's Scratch to be "active and Inbox-parented" (`SCHEMA.md:1106`) and the rejection codes make an inactive or non-Inbox Scratch `invalid_target`, but the check-order paragraph (`:1248–1257`) says "checks in Unstage's order" and lists no such check, and Unstage itself does not require an active Scratch (`stage_commands.sql:180–183`). Task 283's refusal tests do not include it. The case is reachable: Trash Scratch deletes its candidates (`archive_trash_scratch_commands.sql:303`), but the ordinary `soft_delete_bit` (`20261029000000_trash_writes.sql`) does not, so a Scratch trashed that way keeps a staged candidate; an implementation that copies Unstage's order would then change that candidate's type under a trashed Scratch. | Add one step to the SCHEMA order: after the Scratch is found and locked, a Scratch that is trashed, archived or not in the Inbox is `invalid_target` (before the candidate checks). Add that refusal to Task 283's test list. |
| R2 | 7 | mechanical (low) | The `DP-VIS-01` sheet shows "the minimum its role needs (4.5:1 for body and secondary text)" but names none for placeholder text; all measured placeholder candidates are below 4.5:1, so "a picked value that fails its minimum goes back to the user" cannot be applied to that role, or sends every pick back if the session reads placeholder as secondary text. | Name the placeholder minimum on the sheet (for example 3:1, or "shown, the user decides"), so the failing-pick rule has a threshold for every role. |
| R3 | 14 | mechanical (low) | Task 280's acceptance "a new device opens with `<html lang="ko">` and the shared strings in Korean" assumes the shared strings appear somewhere at Task 280; under the recommended W5 answer they first appear in the parts and the catalog of Tasks 281–282. | Make the clause follow the W5 answer, for example "… and, where the W5 answer uses them, the shared strings in Korean (under the recommended answer: checked in Task 281)". |
| R4 | 20 | mechanical (low) | DESIGN_TOKENS now lists `popover` among the parts Phase 57 slots, and Task 281 restyles `popover.tsx`, but the `data-surface` vocabulary (`pane dialog alert window menu toast balloon`) has no popover value and Task 281 names none. | Either name the popover's slot from the kit tables (for example `data-surface="pane"` if the kits treat it so) in Task 281 and DESIGN_TOKENS, or say that the popover takes tokens only and gets its slot with its first redrawn user. |
| R5 | 38 | mechanical (low) | Phase 58 must not reset local Supabase while Phase 57 has an open user checkpoint, but the checkpoint is recorded in Phase 57's ledger on another branch and worktree, uncommitted; the plan does not say how the Phase 58 session reads it. | Name the signal: the Phase 57 worktree's ledger path, or a marker file outside Git (for example in the shared local Supabase folder or `/tmp`) that Phase 57 writes when it hands a window to the user and removes after the reply; Phase 58 checks it before every `pnpm test:db`. |

### Rows re-marked

Rows 5, 8, 11, 16, 18, 19, 22, 24, 32, 36, 39, 40, 41, 44, 45 → ✅ Owned. Row 24 keeps W9 as an open user decision and row 14 keeps W5 (open decisions do not make a row weak). Rows 7 (R2), 14 (R3), 20 (R4), 28 (R1), 38 (R5) → ⚠️ Weak. Rows 46–49 stay ⏸️ Deferred. Every other row stays ✅ Owned.

## Summary (round 2)

- Flows traced: 49
- Fully owned: 40
- Weak: 5 (R1 medium; R2–R5 low; all mechanical)
- Gaps: 0
- Deferred: 4 (rows 46–49)
- Decision prerequisites: 1 open (`DP-VIS-01`, collected in Task 279 stage 1) / 0 closed / 0 scoped out
- Open user decisions outside a DP: W5 (where the 공통/날짜 strings are used; blocks Task 280's copy wiring), W9 (a late or mid-phase Next.js release; matters only if the release is not out and read when Phase 57 starts)
- Open prerequisite IDs and exact blocked task or task slices: `DP-VIS-01` blocks Task 279 stage 2 (and, by the task chain, Tasks 280–282); W5 blocks Task 280's copy wiring; W9 blocks the choice between Phase 59 and Task 276 only in its late or mid-phase case.
- Flow ownership: PASS
- Implementation readiness: BLOCKED_PENDING_USER_DECISIONS — Phase 58 is ready once R1 is written into SCHEMA and Task 283; Phase 57 can start (Tasks 276–279) once W9 is answered or moot, and Task 280 waits for W5. R2–R5 are small wording repairs best made before `/run-phase`.

## Round 3 (2026-12-14)

**Re-traced:** R1–R5 and the two round-2 notes against the working tree.

| Item | Where | Result |
|---|---|---|
| R1 | `SCHEMA.md:1254–1257` (the source's Scratch inactive or outside the Inbox is `invalid_target`, checked after the lock, with the reason it differs from Unstage); Task 283 refusal list (`EXECUTION_PLAN.md:1568–1570`) | Resolved |
| R2 | Task 279 stage 1 (`EXECUTION_PLAN.md:1319–1322`): 4.5:1 for placeholder text too, the nearest passing value beside the failing candidates, an exception recorded if the user keeps one | Resolved |
| R3 | Task 280 acceptance (`EXECUTION_PLAN.md:1415–1418`): the resources hold the rows; shown from Task 281 under W5's recommended answer, on today's screens under the other | Resolved |
| R4 | `DESIGN_TOKENS.md:260–261`; Task 281 (`EXECUTION_PLAN.md:1445–1446`): the popover takes tokens only; its surface name comes with its first composite user | Resolved |
| R5 | Lanes text (`EXECUTION_PLAN.md:1078–1085`): `/tmp/griddo-local-supabase.hold`, written by Phase 57 when it hands a window over, deleted after the judgment, checked by Phase 58 before every `pnpm test:db`, a file older than 12 hours reported instead of waited on | Resolved |
| Note: `cross-lane` typo | Register row (`EXECUTION_PLAN.md:1732`) | Fixed |
| Note: Task 284 wording | `EXECUTION_PLAN.md:1609–1611`: the settled refetch is the one ordinary writes wait for; today's Inbox commands throw | Fixed |

Nit, not a finding: SCHEMA says "inactive" (trashed or archived), while Task 283's test names only the trashed case. An archived-Scratch case in the same suite would cover the rest of the rule.

Rows 7, 14, 20, 28 and 38 → ✅ Owned.

## Summary (round 3)

- Flows traced: 49
- Fully owned: 45
- Weak: 0
- Gaps: 0
- Deferred: 4 (rows 46–49)
- Decision prerequisites: 1 open (`DP-VIS-01`, collected in Task 279 stage 1) / 0 closed / 0 scoped out
- Open user decisions outside a DP: W5 (where the 공통/날짜 strings are used), W9 (a late or mid-phase Next.js release)
- Open prerequisite IDs and exact blocked task or task slices: `DP-VIS-01` blocks Task 279 stage 2 (and, by the task chain, Tasks 280–282); W5 blocks Task 280's copy wiring; W9 blocks the choice between Phase 59 and Task 276 only if the release is not out and read when Phase 57 starts.
- Flow ownership: PASS
- Implementation readiness: BLOCKED_PENDING_USER_DECISIONS — Phase 58 is READY; Phase 57 can start once W9 is answered or moot, and Task 280 waits for W5.

## After round 3: the user's answers (plan author, 2026-12-14)

Recorded by the plan author, not a review round. The user answered the open
questions on the advisory session's review 4 (real-use DECISION "Visual
stage bundle 1", "Flow review answers"):

- **W5:** Phase 57 uses the 공통 and 날짜 copy only in the parts Tasks 281–282
  restyle and in the parts catalog; today's screens keep their English until
  redrawn. Task 280 and SPEC Copy and Localization "Resources" say so.
- **W9:** the Next.js handling is replaced. `/run-phase 57` reads the
  advisory and records it; only an advisory that applies (App Router or RSC
  request handling, a dynamic render path) with high or critical severity
  creates Phase 59 (Task 276 alone, waits for none, starts even while Phase
  57 is open and merges first); anything else waits for the checks before
  the link. Task 276 left Phase 57 (now Tasks 277–282) and is defined under
  Phase 59; the Phase Index, lanes table, task order, graph, register,
  Next Numbers, PLANNING_STANDARD §5.2 (a Phase 59 row) and the map follow.
  SPEC's Hosting row now says that the dynamic route runs Next.js's App
  Router on Vercel, which is why such advisories can apply.
- **W12, W13:** the added DECISION and map lines are approved as diffs.
- **Added:** trial #12's advance go-ahead becomes a ledger-header Decision
  line at `/run-phase 58`.

No flow changed owner; the counts of round 3 stand.
