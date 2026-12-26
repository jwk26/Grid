# Flow-Trace Review — Phase 69, what Trash and the Archive keep

**Reviewed:** 2026-12-26, two passes by the `expert` subagent, independent from the plan's author.
Read only: nothing was run, since another session was using the local database, the app server and
a browser.
**Inputs:** the real-use DECISION "Trash and Archive, a DB phase of its own" and T-3; the mockup
DECISION "Archive, R18" and "Trash, bundle 9"; PROMOTION_MAP §3.8 to §3.9a, §4 and §7; SCHEMA Hooks 1,
4 to 8, 10 to 12, Favorites, Locks, Internal functions, Result envelope and Account backup; SPEC;
PLANNING_STANDARD §5.2 and §6; `EXECUTION_PLAN.md` Phase 69; the migrations, the client store, hooks
and screens, and the suites that hold today's rules.

이사 is the inner project, 집안일 the outer one. "Own" means archived on its own (SCHEMA Hook 10).

## Flow-Trace Table

Status after both passes and their repairs.

| # | Flow / source | Entry, actor | States and data effects | Task | Observable acceptance | Decision | Boundary cases | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Trash 집안일, 이사 stays (Hook 4) | menu, `Delete`, drag | 이사 not written, not in `changes` | 319 | still in the Archive, not in Trash | user | each level | ✅ |
| 2 | The same with the outer one archived, nested, or below a trashed one (Hook 4) | same | the walk stops at own, goes on through trashed | 319 | each stays whole | user | 5,000 and 5,001 ms | ✅ |
| 3 | 이사 trashed by itself (Hook 4) | function, no screen yet | trashed and archived | 319 | listed in Trash | — | what is own inside it stays | ✅ |
| 4 | Favorites cleared | Trash, Archive | null, `version + 1` once | 319 | not back after Undo | user | the gap closed later | ✅ |
| 5 | Archive of an item in Trash (Hook 10) | old tab | `invalid_target`, its row | 319 | toast, the card leaves | user | archived already | ✅ |
| 6 | Undo of Move to Trash (Hook 5) | toast | all back; a full Grid refused | 320 | as before | Phase 60 | 이사 inside | ✅ |
| 7 | Delete for good, Empty Trash, cleanup (Hook 6) | user, hourly call | 이사 without a parent, level 0, cell (0, 0) | 319 | 이사 still in the Archive | user | its own trashed items, `mtime` | ✅ |
| 8 | 이사 trashed after 집안일, then the cleanup (Hook 6) | hourly call | 이사 taken out, kept in Trash for its own 30 days | 319 | restored to the Archive until then | user (F2) | by hand and Empty Trash delete it | ✅ |
| 9 | Restore from Trash, siblings stay (Hook 5) | Trash | the Nodes above come back alone | 320 | siblings still in Trash | T-3 | each depth | ✅ |
| 10 | Restore into an archived project (Hook 5) | Trash | goes to the Archive | 320 | inside 이사 there | user | above live, trashed, archived | ✅ |
| 11 | Both in Trash, 이사 restored (Hook 5) | Trash | to the Archive, alone | 320 | 집안일 stays in Trash | user | archived together | ✅ |
| 12 | No cell for what goes to the Archive (Hook 5) | restore | cell kept | 320 | applied on a full Grid | session | — | ✅ |
| 13 | Archive to its own Grid (Hook 11) | Archive | own cell, else left half, then right | 320 | the cell | user | reserved, full | ✅ |
| 14 | 이사 to Home (Hook 11) | Archive | no parent, levels rewritten | 320 | alone on Home | user | above in Trash, Archive, both, gone | ✅ |
| 15 | Archived together, or a task, brings its project out (Hook 11) | Archive | the walk up | 320 | as before | user | a task in 이사 | ✅ |
| 16 | The outer project unarchived with a trashed one inside that holds an own one (Hook 11) | Archive | the own one stays archived | 320 | nothing live under a trashed one | — | three steps within 5 s | ✅ |
| 17 | A task archived on its own under a trashed project (Hook 11) | row written by hand | `parent_inactive` | 320 | refused | — | the project archived too | ✅ |
| 18 | Unarchive of an item in Trash (Hook 11) | old tab | refused, the list read again | 320 | toast, the row leaves | user | — | ✅ |
| 19 | The one repair (Hook 4) | migration | back to the Archive, `version + 1` | 319 | the count, then 0 | user | two accounts, run twice | ✅ |
| 20 | Account restore, new and old file | user | equal to the file | 319 | round trip | accepted limit | an old file brings the old state | ✅ |
| 21 | Concurrent pairs (§5.2) | two tabs | the second sees the first | 319, 320 | no deadlock | — | each pair named in the ledger | ✅ |
| 22 | Lock retries (Locks) | functions | first locks let go | 319, 320 | — | Phase 63 mi-1 | `lock_restore()` | ✅ |
| 23 | Deployed code, open tabs, a rollback | old client | same signatures | both | calls as before | CLAUDE.md | through REST | ✅ |
| 24 | Production close | agent, user | backup, count, push, merge | shared rules | ledger | user | a push that stops, a count not 0 | ✅ |
| 25 | Unknown outcome of a restore | Trash, Archive | refetch, the wrong toast (older) | — | — | map §7 rows 8 and 9 | — | ⏸️ |
| 26 | Tasks archived on their own | — | go along, as today | — | — | N13 (user) | — | ⏸️ |
| 27 | The demo's 집 구하기 | guest | the cell rule | 320 | restored | — | its cell taken | ✅ |

## Gaps Found, all repaired

| # | Flow | Gap type | Description | Resolution |
|---|---|---|---|---|
| F1 | 16 | Missing rule and test | An archive, a trash and an archive within 5 seconds could leave a project live under one in Trash, seen nowhere and deleted later | Hook 11, a case and an invariant in Task 320 |
| F3 | 21 | Missing verification | Races that §5.2 requires and the calls of the deployed code were not named | named in both tasks |

## Other findings, first pass

- **F2, product question, closed:** 이사 sent to Trash after 집안일 would be deleted by 집안일's date. It
  keeps its own 30 days (user, 2026-12-26). Hook 6, "The cleanup goes by each item's own date".
- **F4 to F6 and N1 to N7:** `mtime` of a project that stays; the refused row that stayed in the
  Archive's list (`use-archive.ts`, Task 320); two cell tests that pass under both rules; the lock
  retries of `lock_restore()`; the close when a push stops; four sentences of SCHEMA, SPEC and §5.2; an
  older toast after an unknown outcome (map §7). All repaired or recorded.

## Second pass

The repairs hold, and the reviewer walked every operation against the invariant of the made-up trees.
Eight findings of wording and tests (R1 to R8), applied as written, with no third pass, as the
reviewer advised: Task 320's sentence for F1 was too wide, an `internal` function with a new argument
must lose its old form, what lies below a project that stays archived, and the rest small.

## Not checked

Real locks and deadlocks, the repair on real rows, the speed on a full account, today's screens and
production's count: each stands in a task's verification or in the close.

## Summary

- Flows traced: 27
- Fully owned: 25
- Weak: 0
- Gaps: 0
- Deferred: 2
- Decision prerequisites: 0 open / all closed 2026-12-26, F2 the last / 0 scoped out
- Open prerequisite IDs and exact blocked task or task slices: none
- Flow ownership: PASS
- Implementation readiness: READY (the phase starts once Phase 67 has closed)
