# Flow-Trace Review: Phases 61–62 (Visual Stage Bundle 3)

**Reviewed:** 2026-12-24 (pass 1, `expert`, independent of the plan author)

**Inputs:**
- `docs/EXECUTION_PLAN.md` working tree (Tasks 291–297, Phase Index and Register rows)
- Canonical commit `915c1104`, plus the uncommitted SPEC line
- The DECISION, PROMOTION_MAP and copy files the request names
- The code cited below

**Decision prerequisites:** 2 open (G1, W6)

**Verdict: GAPS FOUND** (3 Gaps, 20 Weak items). By reading only: no test, app or browser was run, apart from one read-only call of `planPrune`.

## 1. Facts checked against the code

1. **Two create copies.** True: `grid-runtime.tsx` (`handleNodeSubmit`, `handleBitSubmit`) and `calendar/layout.tsx`. The Trash page mounts no create dialog.
2. **Page-bound dialogs.** `GridRuntime` closes its dialog when `nodeId` changes or the Grid becomes unavailable. The Calendar's dialogs go away because the layout unmounts.
3. **Create dialog defaults.** The icon is random at each opening in both dialogs, not `DEFAULT_ICON`. The Bit title has `maxLength={100}`, while the schema allows 200.
4. **Idea selection.** `requestScratchSelection` (`triage-store.ts:232`) does nothing unless the Ideas workspace is mounted, and unmounting clears it. `triage-workspace.tsx` (from :888) also drops the request while a lock, a pending departure, an external removal or an inline editor is active.
5. **Task window focus.** `bit-detail-popup.tsx:225` reads the focus wish only when `bitId` or `unavailable` changes.
6. **`enterGrid`.** `takeGridEntry` returns false when the Grid opened is the one the wish began on (`grid-stop.ts`).
7. **Layers.** `isLayerDrawn()` counts every `role="dialog"`, and Radix popovers have that role. The Calendar's `+` is such a popover with local state (`sidebar.tsx`), not the `+` surface.
8. **Drag flag.** `dragActive` is set only by `grid-runtime.tsx` and the Calendar layout, never by the Ideas page's drag.
9. **Offline toast.** The store raises it itself, in English, whatever `report` says (`supabase-store.ts:581`, `offline-write.ts:6`).
10. **Late answers after leaving the account.** Already handled by the store (`dropIfLeft`).
11. **Search.** `useSearch` returns the previous query's rows while a new query loads.
12. **`ensure_account()`.** Its latest body is in `20261046000000_favorites.sql`, as the plan says. Its return-to-active branch sets `mtime = v_now`.
13. **Cells.** No unique index covers cells, and `pick_free_cell` and the write functions skip hidden Nodes. Two system Nodes at 0,0 are therefore safe.
14. **Fingerprint.** It hashes whole rows, `user_id` included.
15. **Restore limit.** One restore per 10 minutes per account (`20261044000000_account_restore.sql:124`).
16. **Counts.** 39 scenes, 44 comparisons and 7 user judgments add up across the tasks and match §5.2.

## 2. Flow-trace table

| # | Flow / source | Entry / actor | States and data effects | Task / files | Observable acceptance | DP | Boundary cases | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Dialog create (SPEC Quick Capture) | `+`, cell menu | one create; refused, unknown, offline | 291 owner, host | dialog line as today | — | route change, unavailable Grid (W1) | ⚠️ |
| 2 | Create toasts (SPEC Toasts) | confirmed create | three kinds; `kept` true, false, unsettled | 291 `create-toast.ts` | three texts, 열기 | — | offline toast (W5) | ⚠️ |
| 3 | 열기 / 보기 | press on the toast | navigates; leave question | 291 | 열기 opens the window | — | 보기 from another page (G3) | ❌ |
| 4 | Default project look | quick add, launcher | read only | 291 | another colour next | — | colour outside the palette (W12) | ⚠️ |
| 5 | Open and close the launcher | `Cmd+K`, magnifier | focus back; nothing kept | 292 | `Esc` gives the focus back | — | popovers, Ideas drag (W3) | ⚠️ |
| 6 | Page changes under an open launcher | Back, toast 열기 | wrong target | none | none | — | G2 | ❌ |
| 7 | Empty input, 최근 | open | read only | 292 | five items, no step | — | equal `mtime` tested | ✅ |
| 8 | Typing, groups, 더 보기 | keys | read only | 292 | 정리 lists tasks | — | fast `Enter` (W11) | ⚠️ |
| 9 | Open a project, task or step | `Enter`, click | navigates; focus moves | 292 | opens in its Grid | — | target already open (W2) | ⚠️ |
| 10 | Open an idea | `Enter`, click | leave question, then selection | 292 | none written | — | G3 | ❌ |
| 11 | `Enter` on an action | keys | opens a window | 292 | none for the Calendar | — | drilled Pool (W4) | ⚠️ |
| 12 | Add rows: project, task | `Enter` | group 1 create | 292 | card and toast | — | held key (W10) | ⚠️ |
| 13 | Add row: idea | `Enter` | group 1 create in Ideas | 292 | toast with 보기 | — | create path unnamed (W13) | ⚠️ |
| 14 | Chips | `Tab` | create at once | 293 | in-Grid and Home cases | — | — | ✅ |
| 15 | `⌘Enter` to the dialog | chip | fills title and parent | 293 | title and project filled | — | held key, title over 100 (W10, W18) | ⚠️ |
| 16 | Parent list | task outside a Grid | read only; full Grid dimmed | 293 | `→`, `←`, `Enter` | — | project deleted elsewhere covered | ✅ |
| 17 | Open the quick-add field | click, tap, `Enter` | none | 294 | field with its name | — | old hint over the field (W14) | ⚠️ |
| 18 | Type and create | `Enter` | create in that cell | 294 | card in the cell | — | cell taken covered | ✅ |
| 19 | Leave with a valid title | press, `Tab`, `Cmd+K`, Back | creates once | 295 | 치과 case | — | composition, double trigger (W10) | ⚠️ |
| 20 | Leave when nothing can be made (too long, offline) | same | text kept or lost | 295, partly | press outside only | G1 | G1 | ❌ |
| 21 | `Esc` in the field | key | asks when there is text | 295 | 취소, 지우기 | — | breadcrumb order covered | ✅ |
| 22 | Rolled-back quick add | late answer | field returns or toast only | 295 | field with its text | W6 | another layer open (W6) | ⚠️ |
| 23 | Unavailable Grid | another tab | closes, creates nothing | 295, 292 | — | — | host (W1) | ⚠️ |
| 24 | Deepest-level notice | first level 2 Grid | device mark | 295 | once, not after reload | — | focus after closing (W19) | ⚠️ |
| 25 | System Nodes hidden at entry | session start | `ensure_account()` | 296 | Home without cards | — | return to active (W17) | ⚠️ |
| 26 | Freed cells | create, drop | ordinary write | 296 | cells take an item | — | — | ✅ |
| 27 | Sidebar entries | user | none | 296 | one look | — | — | ✅ |
| 28 | Open tab on old code | user | drag of a stale card | 296 | checked in the browser | — | — | ✅ |
| 29 | Restore with skip | user, OAuth | no new file on a match | 297 | list gains one, then none | — | W7, W8, W9 | ⚠️ |
| 30 | Restore without a match, or a failed read | user | saves as today | 297 | entry still made | — | — | ✅ |
| 31 | Write between comparison and restore | second device | `account_changed` | 297 | unit test | — | — | ✅ |
| 32 | Copy after a recovery | owner | metadata carried | 297 | rehearsal | — | never matches (W9) | ⚠️ |
| 33 | Production close | owner | migrations, function, merge | Phase 62 shared rules | short check | — | function unproven (W16) | ⚠️ |
| 34 | 단축키 보기, guide, NEW mark, Bit span, idea window focus, built-in card code | — | — | later phases | — | recorded | — | ⏸️ |

## 3. Gaps and Weak items

### Gaps

**G1. Typed text is lost, or the rules conflict, when the field cannot create. High. Product.**
- SPEC Quick add says a press on a card or button "also does its own action". It also says that with too long a title "a press outside only shows the line".
- With 101 letters typed, a press on Home in the sidebar fits both rules and gives opposite results.
- `Tab`, `Cmd+K` and Back with too long a title are unsaid.
- Offline, "the field stays open with its text" cannot hold once Back or a card press changes the page.
- Options:
  - (a) While nothing can be created, the field holds: a press outside does nothing else, and `Tab` and `Cmd+K` keep the focus in it. Back leaves and drops the text.
  - (b) Every way out leaves and drops the text.
- **Recommendation: (a)**, with the Back loss written down. Add each case to Task 295's tests.

**G2. No rule for a page change under an open launcher. High. Mechanical.**
- The launcher's targets come from "the page it was opened on". Back changes the page under it, and so does 열기 on a toast, since a toast press closes no layer.
- The next `Enter` then makes the item in a Grid that is no longer shown.
- SPEC already closes create dialogs on Back for this reason.
- Repair: the launcher closes when the path changes or its Grid becomes unavailable. Add this to SPEC, and to Task 292's files and checks.

**G3. "Opens the Ideas page with that idea selected" has no owner. High. Mechanical.**
- 보기 (Task 291) and an idea result (Task 292) both need it. The existing request does nothing from any other page (fact 4), so a builder who reuses it gets the Ideas page with the wrong idea selected and no error.
- Neither task lists `triage-store.ts` or `triage-workspace.tsx`, and their Register rows have no Phase 61 entry.
- Repair: Task 291 owns a request that survives the navigation. State what happens when a lock or an inline editor blocks it. Add the acceptance "보기 pressed on Home selects that idea".

### Weak items

**W1. The global dialog host loses today's closing rules. High. Mechanical.** Moved out of the pages, the dialogs no longer close on a route change or an unavailable Grid (fact 2). A dialog opened on Trash would stay over the next page. Task 291 checks neither. Repair: write both rules into 291 and test Back from Trash, the Calendar and a Grid.

**W2. Opening what is already open moves no focus. Medium. Mechanical.** Choosing a step of the task whose window is open under the launcher changes no `bitId`, so the wish is not read. It then waits for a later window of that task (fact 5). The current Grid chosen as a result has the same problem (fact 6). Repair: add both cases to Task 292.

**W3. "A modal dialog is open" is not defined for the code. Medium. Mechanical.** The check at hand also catches the task window and every popover (fact 7).
- The Calendar's `+` popover needs a rule for `Cmd+K`, focus return and a held `Enter`.
- The breadcrumb's date picker needs a rule for `Cmd+K`.
- `Cmd+K` during an Ideas drag opens today's palette, against SPEC (fact 8); `isTriageDragActive()` exists for this.
- Task 292's browser list should name all three, plus the restoring screen, the narrow-window notice and the deletion-grace dialog.

**W4. `Enter` on 할 일 추가 on the Calendar contradicts itself. Medium. Mechanical.** SPEC Actions opens "the window that the same row of the `+` surface opens", which prefills the Node the Pool is drilled into. The new SPEC table line says the parent is asked for whatever the Pool shows. Task 293 tests only the chip. Repair: the launcher passes no parent there; say so in SPEC and test it in 292.

**W5. The offline toast in the device language has no owner. Medium. Mechanical.** The store raises it in English on every write (fact 9). A second one from the create owner shows two toasts. Repair: name `offline-write.ts` and the store option in Task 291, and expect exactly one toast.

**W6. A rolled-back field can return under another layer. Medium. Product.** SPEC's conditions are the same Grid, an empty cell and no other field. An unknown outcome settles after 15 seconds or more, when the launcher, a dialog or a task window may be open. The field would then take the focus from it.
- Options: (a) toast only while any layer is open or a card is dragged; (b) the field returns without the focus.
- **Recommendation: (a).**

**W7. The skip can lose a state that a daily file held. Medium. Mechanical, shown to the user with the SCHEMA diff.**
- SCHEMA excludes today's file because the next run overwrites it. An older daily file can also go in the next run, by pruning.
- I ran `planPrune` on daily files of Dec 17 to 23 plus a new one on Dec 24: it removes Dec 17.
- So a user who restores Dec 17 and then another file loses the Dec 17 state that night, although the dialog said the current state was saved.
- Repair: count a daily file only if `planPrune` would keep it with today's key added. Test it.

**W8. Task 297's acceptance cannot run as written, and one claim is too strong. Medium. Mechanical.**
- "Restoring another file right after" is refused as `rate_limited` for 10 minutes (fact 15). Say that the check moves the limit back, as `restore-function.db.test.ts` does.
- After a restore, the app's trash cleanup deletes items over 30 days old. The restored account then no longer matches its file, and the next restore saves again.
- The same happens when `ensure_account()` hides a system Node in a file made before that account's next entry.
- Both err on the safe side, but SCHEMA's "never pushes the true before state out" is not always true. Record the limit.

**W9. Carrying the metadata to a new key has no effect. Low. Mechanical.** Rows are hashed with `user_id` (fact 14), and a recovery gives every row a new one. A copied file can never match, and the rehearsal "with metadata" passes all the same. Repair: also leave `user_id` out of the hash, or drop the copy-script work and SCHEMA's sentence.

**W10. Key repeats, composition and double triggers are not named. Medium. Mechanical.**
- `Enter` or `⌘Enter` held in the launcher can submit the dialog it just opened with a filled title.
- `Enter` followed by the field's own blur must create one item.
- A press outside or `Cmd+K` during Hangul composition must keep the last syllable; only composition's `Enter` is tested.
- Repair: add the first to 292 and 293, the other two to 295.

**W11. A fast `Enter` can act on the previous query's rows. Medium severity, low likelihood. Mechanical.** See fact 11; the first result is now preselected. Repair: `Enter` acts only on rows computed for the text in the input.

**W12. The default look has undefined inputs. Medium. Mechanical.**
- Demo Nodes use colours outside `COLOR_PALETTE`, so "the colour after" is undefined on every guest's first project. Proposal: treat such a colour as none and use the first one.
- "The create dialog's default icon" for a task is random today (fact 3). Name one icon, for the launcher's tasks too.

**W13. The launcher's idea create has no named path. Medium. Mechanical.** Task 291's owner covers two kinds, Node and Bit. `createScratchBit` in `use-inbox.ts` also registers the id, without which the Ideas page reports the new idea as a remote arrival. Repair: name it in Task 292.

**W14. The old hint covers the new field on an empty Home. Medium once both phases are live. Mechanical.** `OnboardingHints` draws over the Grid's centre while Home has no Node. Phase 62 makes that every new account's first screen, and Phase 61 puts a field under it. Repair: the phase that merges second checks a field typed in a centre cell. Hiding the hints while a field is open is the smallest fix.

**W15. The shared local database changes Phase 61's screens before the merge. Low. Mechanical.** Phase 62's first `pnpm test:db` hides the cards, not its merge. Phase 61's old sidebar then draws both entries dimmed. Repair: list both as kept differences "from Phase 62's first reset".

**W16. The deployed backup function is not proven at the close. Medium. Mechanical.** Its first real run would be the 17:00 UTC cron. Repair: after the deploy, one `Back Up Now` from the production origin and a `HEAD` that shows the fingerprint.

**W17. SCHEMA is unclear for a trashed system Node. Low. Mechanical.** Step 2 says "no `mtime` change", while the return-to-active branch sets it today. State one rule, with one version increment.

**W18. Copy and field details. Low. Mechanical.**
- Task 292 omits 런처-34 (동작, a group heading), though a task moves only the rows it names.
- SPEC writes the Home hint as "홈 with its icon"; the Korean-first DECISION settled "홈에 추가" with the icon.
- The `+` surface's footer still says "Command palette".
- A task title over 100 letters passed to the dialog cannot be extended there (fact 3).

**W19. Smaller unsaid points. Low. Mechanical.**
- Where the focus goes when the deepest-level notice closes. Proposal: the Grid's stop.
- What a press outside does between Tasks 294 and 295.
- The state switch can force only `cell_taken` on creates, so the account-limit toast needs a unit test.

**W20. Checks that §5.2 requires are missing.** See section 4. Low. Mechanical.

## 4. §5.2 check

**Phase 61**

| Required check | Task |
|---|---|
| 44 comparisons and the user's judgments | 291 to 295 |
| `inside`, `opened`, `pack` as flow steps | 292 |
| `main` at 1024×768 for overflow | shared rule; 292, 293 |
| Forced-colours mode | shared rule; 292 to 295 |
| `Cmd+K` from a card, empty cell, task window, menu, dialog | 292 |
| `↑` `↓` `Enter` `Esc`, focus given back | 292 |
| `Tab`, `Backspace`, `⌘Enter` | 293 |
| Hangul composition in both fields, in the browser | **missing**: unit tests only (292, 293, 294) |
| Touch tap on an empty cell | 294 |
| Reduced motion | shared rule; 292, 294 |
| Korean and English | 291 to 295 |
| Refusal, unknown and offline: dialogs | 291 |
| The same: launcher rows | 292 |
| The same: chip creates | **missing** in 293 |
| The same: quick add, in the browser | **partly missing** in 295: unknown and offline are unit tests only |
| Today's screens before and after | 291, 292, 294 |

**Phase 62**

| Required check | Task |
|---|---|
| The user's look | 296 |
| New, existing, trashed or archived, full L0, restored, second call, cross-account | 296 |
| `pnpm check:edge` | shared rule; 297 |
| Restored fingerprint equals its file's | 297 |
| Run's unit tests: five cases | 297 |
| Two restores in a row | 297, blocked by the 10-minute limit (W8) |
| Home, sidebar, Ideas and Archive pages | 296 |

## 5. Still weak, and what I could not check

**Task order and the unshipped combinations**
- The order 291 to 295 holds. The one rough point on the branch is the ways out between 294 and 295 (W19).
- Phase 62 live without Phase 61 is safe.
- Phase 61 live without Phase 62 only leaves the two cards on Home.
- An old tab or a rollback draws the `Cells` icon with its fallback.

**Not checked**
- Whether Supabase Storage and R2 return the metadata. Task 297's probe decides this.
- The new fingerprint's time at the account limits.
- The board scenes on screen. I checked only names and counts in `src/final/table.ts`.
- The drawing cost of the quick-add field, and real touch hardware.

## Summary

- Flows traced: 34
- Owned: 10
- Weak: 19
- Gaps: 4 rows, from 3 causes (G1, G2, G3)
- Deferred: 1
- Decision prerequisites: 2 open (G1 blocks Task 295's ways out; W6 blocks its failure path)
- Flow ownership: GAPS FOUND
- Implementation readiness: Phase 61 BLOCKED_OTHER until G2 and G3 are repaired, and BLOCKED_PENDING_USER_DECISIONS for Task 295. Phase 62 has no Gap and can start once W7 to W9, W16 and W17 are amended.

---

## Pass 2 (2026-12-24)

**Reviewed:** 2026-12-24, repairs only, by reading. I also ran `planPrune` once.

**Verdict: no Gap left.** Seven of the repairs need a small wording fix (N1 to N7). N1 to N3 should be fixed before the build starts.

### 1. Each item

| Item | Result |
|---|---|
| G1 | Closed, pending the user's approval. See N4 for toasts and an empty field |
| G2 | Closed. See N5 for the task window |
| G3 | Closed. See N2, a side effect on idea capture |
| W1, W2, W3, W4 | Closed |
| W5 | **Still open:** SPEC and Task 291 name different languages (N3) |
| W6 | Closed, pending the user's approval |
| W7 | **Not fully closed:** the rule misses a restore made after the day's run (N1) |
| W8 | Closed |
| W9 | Closed. No plan or SCHEMA text still asks for the copy-script work |
| W10, W11, W12, W13, W14, W15 | Closed |
| W16 | Closed, but the step's place in the order is unclear (N6) |
| W17, W18, W19, W20 | Closed |

### 2. New problems

**N1. "With today's date added" is wrong once today's file exists. Medium. Mechanical.**
- SCHEMA Restore step 3 and Task 297 count a daily file if `planPrune` keeps it with today's date added. After the 17:00 UTC run, or a `Back Up Now`, that date is already in the list, so adding it changes nothing. The next prune comes with tomorrow's date.
- I ran it with files of Dec 18 to 24 on Dec 24. Today's date removes nothing; tomorrow's removes Dec 18. The skip would trust Dec 18, and tomorrow's run would delete it.
- 17:00 UTC is 02:00 in Seoul, so every restore between 02:00 and 09:00 there meets this case.
- Repair: the file must survive with both today's and tomorrow's dates added. Add a unit test with today's file present.

**N2. The longer-lived idea request can break ordinary idea capture. Medium. Mechanical.**
- The idea window calls the same `requestScratchSelection` after every capture, on any page. SPEC Scratch Pool, "New capture", says that request exists only while the Ideas page is mounted.
- If Task 291 simply makes it outlive navigation, an idea captured on Home is selected at the next visit to Ideas, in place of the restored selection.
- Repair: Task 291 says that capture keeps its rule and that 보기 and the launcher use a separate request. That request ends if the user goes to another page first. Test a capture on Home followed by a visit to Ideas.

**N3. The offline toast's language differs between passages. Low. Mechanical.**
- SPEC Toasts says "the language of the surface that wrote", and today's create dialogs are English.
- Task 291 says the device language for whatever the create owner raises, and its acceptance expects Korean from a dialog.
- Repair: use the device language for everything the create owner raises, and change the SPEC sentence.

**N4. The holding field needs two exceptions. Low. Mechanical.**
- "A press on a card or a button does not act either" also blocks the offline toast's own close and an Undo whose time is running. SPEC Toasts says the stack can be pressed above every layer. Repair: a press in the toast stack acts, and the field stays as it is.
- "Offline" does not say "with text". Read literally, an empty field also refuses to close. Repair: "with text in it".

**N5. "The page changes" is undefined over a task window. Low. Mechanical.**
- With the launcher, or a create dialog opened from it, above a task window, Back removes only `?bit=`. The Grid's path stays the same.
- One builder closes the launcher; another leaves it open with the window under it gone.
- Repair: say that a change of the path or of `?bit=` counts. Add Back over a task window to Task 292's checks.

**N6. Step 5 of the production close has no clear place. Low. Mechanical.**
- The text puts "then the merge, right after it" before step 5, yet step 5 is what proves the deployed function.
- Repair: put the dispatch and the `HEAD` before the merge, or say that it follows and what happens if it fails (deploy the previous function again).
- The dispatch proves the upload and the metadata, not the changed restore path. No planned step covers that path on production. A failed metadata read falls back to a save, so I would accept this and record it.

**N7. A small leftover. Low. Mechanical.** SPEC Quick Capture still says "a Scratch is made only by Scratch capture". From Phase 61 the launcher makes one too.

The task order still holds after the repairs, and Task 294's interim rule for a press outside is clear.

### 3. §5.2 rows that were missing

| Required check | Task |
|---|---|
| Hangul composition in the browser, launcher | 292, 293 |
| Hangul composition in the browser, quick add | 294, 295 |
| Refusal, unknown and offline: chip creates | 293 |
| Refusal, unknown and offline in the browser: quick add | 295 |
| Two restores in a row | 297, with the 10-minute limit moved back |

None is missing now. The new §5.2 case, a daily file that the next prune removes, is in Task 297, but it needs N1's date.

### 4. Summary

- Flows traced: 34
- Fully owned: 27
- Weak: 6 (rows 2, 3, 6, 20, 29 and 33: N3, N2, N5, N4, N1 and N6)
- Gaps: 0
- Deferred: 1
- Decision prerequisites: 2 open, both answered in the plan and awaiting the user (G1 and W6, Task 295)
- Flow ownership: PASS
- Implementation readiness:
  - **Phase 61:** Tasks 291 to 294 READY once N2 and N3 are written in. Task 295 is BLOCKED_PENDING_USER_DECISIONS until the user approves G1 and W6.
  - **Phase 62:** Task 296 READY. Task 297 READY once N1 is written in.

N1 to N7 are wording fixes with a named repair, so I see no need for a third pass if they are applied as written.

**Not checked:** the same limits as in pass 1. No app, test or database was run, and the storage metadata stays open until Task 297's probe.

---

## Applied after pass 2 (plan author, 2026-12-24)

All seven items of pass 2 are written in as proposed; no third pass (the
reviewer's own advice, since each is a wording fix with a named repair).

- N1: SCHEMA Restore step 3, Task 297 and PLANNING_STANDARD §5.2: the file must
  survive a prune with today's and tomorrow's dates added; a test before and
  after today's file exists.
- N2: Task 291: 보기 and the launcher use a request of their own;
  `requestScratchSelection` keeps its rule; two tests.
- N3: SPEC Toasts: every toast a create raises is in the device language, from a
  dialog too.
- N4: SPEC Quick add: the field holds only when it has text; the toasts can still
  be pressed.
- N5: SPEC Launcher and Quick Capture: a change of the path or of `?bit=` counts.
- N6: the close dispatches and reads the metadata before the merge; a failure
  deploys the previous function again; the restore path not run on production is
  recorded.
- N7: SPEC Quick Capture names the launcher.

The two decision prerequisites, G1 (a), extended to offline, and W6 (a), were
shown to the user with the plan and approved (user, 2026-12-24; real-use DECISION
"Visual stage bundle 3", "Flow review answers"). Task 295 is not blocked.
