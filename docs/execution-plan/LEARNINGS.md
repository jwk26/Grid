# GridDO — Execution Learnings

> Situational lessons that recur across phases. A lesson that must always hold
> is a rule: it lives in `CLAUDE.md`, `PLANNING_STANDARD.md` §6 or a canonical
> document. A workflow or skill defect becomes an issue in the workflow repository.
> On 2026-11-04 the lessons that had become rules moved to those documents with
> their provenance, obsolete Dexie and Codex entries were removed, and
> `docs/tips/Tips.md` was merged here; see this file's Git history.

## How to write an entry

- Add an entry only for something that really happened and can happen again. A phase with nothing new adds nothing.
- Ask first whether a rule must enforce it. If so, it goes to the rule document instead.
- One entry: **the rule of thumb in one sentence.** What happened → what to check next time. *(Phase N, Task M)*
- Keep fact and hypothesis apart: mark an unconfirmed cause `(unconfirmed)`, and correct or remove the entry once it is settled.
- Merge an entry that overlaps an existing one. Link the original ledger or evidence instead of copying its history.
- Section titles name code areas, so that a task can pick the sections for the files it changes.

## Contents

1. [React Patterns](#react-patterns)
2. [Radix UI](#radix-ui)
3. [dnd-kit](#dnd-kit)
4. [CSS / Tailwind](#css--tailwind)
5. [Visual Verification](#visual-verification)
6. [Accessibility](#accessibility)
7. [Testing (Vitest)](#testing-vitest)
8. [Supabase / Postgres](#supabase--postgres)
9. [Edge Functions and Monitoring](#edge-functions-and-monitoring)
10. [Planning](#planning)
11. [Workflow / Process](#workflow--process)

---

## React Patterns

**Derived state over effect for index/selection resets.** When a selected index needs to reset on query or open changes, compute it inline from combined `{ query, index }` state rather than syncing via `useEffect`. Avoids `react-hooks/set-state-in-effect` and removes a render cycle. *(Phase 7)*

**Async-load confirmed-view pattern.** When a component shows a "confirmed" state that depends on async-loaded data, gate the view *mode* on the stable ID and gate the rendered *content* on the loaded record. Coupling both conditions to the same expression causes a visible flash to the unconfirmed state on mount. *(Phase 12)*

**Keep a page-local marker until every mounted projection has seen it.** Several mounted live-read consumers of the same data emit at different times. A marker released at the first observation leaves a later consumer to misclassify the same event (own Trash read as an external deletion). Key the marker by version and keep it until the page unmounts. *(Phase 41, Task 209 MI-1)*

**Report an overlay's result on unmount as well as on close.** When another overlay can replace one (a global shortcut opening the command palette), a result reported only from `onClose` is lost. Report it once from whichever comes first, close or unmount, through its own callback. *(Phase 41, Task 212 MI-4)*

**Do not draw an empty state from a not-yet-read array.** A component remounted by `key` restarts every hook it owns from its initial value, so data the parent already holds flashes empty for a frame (`Unknown Scratch`, an empty-rows state). Pass loaded data down as props and draw the empty state only after the read reports ready. *(Phase 35, Task 179A MI-22)*

**Key a measuring effect to what mounts the measured node, not to the route id.** After client navigation a data hook can return the previous record for one render, so a conditionally mounted element (the breadcrumb) mounts a render after the id changed; an effect keyed on the id has already run and measured nothing, and the toast stack stayed over the breadcrumb. Add the mount condition (`showsBreadcrumb`) to the effect's dependencies. *(Phase 49, Task 244)*

**A routed read must say which route it read.** A hook that keeps its previous value across a route change lets a caller judge the new id by the old record (an unavailable screen, a breadcrumb). Return a read state tied to the id (`pending` until that subscription's first emission, cleared in its cleanup, so a → b → a is pending again). *(Phase 51, Task 252)*

**A shared `Esc` decision needs a registry and an earlier phase, not `defaultPrevented`, unless its owner hears the key last.** An owner on `document` capture lost to child listeners registered first (children's effects run before the parent's), so it read a layer as open or closed depending on order. Layers register while open (`useEscapeLayer`, a layout effect) and the owner listens on `window` capture; a new `Esc`-handling surface registers and gets a test that fails when its registration is removed. *(Phase 51, Task 253)* The task window is the other way round: it listens on `window` without capture, after every `document` listener, and leaves a press with `defaultPrevented`. Then every layer over it must take its `Esc` with `preventDefault` wherever the focus is; Search heard it only inside its panel, so no key closed anything. *(Phase 60, Task 290)*

**A client module that reads `window` must not run during the server render.** `AppFrame` called `useRestore()`, whose session controller read `window`, and `/` answered HTTP 500; jsdom tests have a `window` and passed. Load the route in a real browser before the first checkpoint, and test a server-guarded hook with `window` stubbed away. *(Phase 53, Task 262 MI-1)*

**A key block that lets keys inside a layer through also lets global shortcuts through.** With focus inside the restoring screen, Cmd+K reached the command palette's `window` capture listener; block modifier keys and Esc there too. *(Phase 53, Task 262 MI-2)*

**What is drawn outside the account's frame outlives the account.** The Toaster is one, so a toast naming an item stayed after a sign-out, and a late answer raised another → check whatever raises a titled toast against leaving the account, both while it shows and while its answer is open. *(Phase 60, Task 286)*

**A field that saves when it is left has three more ends:** its window closing, a refusal, and a newer text typed while the answer is open. A half-typed title was lost on `Esc`, and an older text came back over a newer one → keep what was typed, with whether it was sent, until the answer comes, and test two saves that overlap. *(Phase 60, Task 290)*

**A layer drawn above the page must yield when the page opens a question of its own.** A late answer on the Ideas page asked under the open launcher, and the next key answered it unseen → test each new overlay with a late answer that asks, and with a key typed just as the question appears. *(Phase 61, Task 292)*

**A late answer that opens something meets whatever is on its way.** The quick-add field that came back after a refusal met a press in progress, a page change and a layer still fading out, and sent its text a second time by itself → test the answer arriving in the middle of each. *(Phase 61, Task 295)*

**A press on a toast takes no focus, so nothing it opens may count on a field's blur to save.** 열기 dropped a half-typed edit on the Ideas page → whatever a toast opens goes through the departure controller, which leaves the open editor first (`requestDeparture`, `leaveOpenEditor`). *(Phase 61, Task 291)*

**A row or layer that goes at a click has the second press of a double click on its way.** It made a task in a project nobody chose, and opened the card behind the closed launcher → double-click every row of a new list, with a card and an empty cell behind it, and check that a double click in its field still selects a word. *(Phase 61, Task 293)*

**A way out that waits for an answer needs its own list of what ends it.** A press that left an open editor went on once the save was answered, though the user had pressed the page on screen or opened the launcher meanwhile → list what gives it up (a press on what is on screen, a layer opened since, the page left, the target gone, a removal told) and test each with a late answer. *(Phase 64, Task 306)*

**An optimistic write changes the live item while its window still saves.** The edited task showed in its new project at once, so rules that read "its project", "is it full" or "is it gone" judged the wrong one → let such a rule stand as it was sent until the answer comes, and test it with a slow answer. *(Phase 65, Task 305)*

**A form opened from what a card shows can take an unsaved value for the stored one.** A window opened again while its item's save was on its way kept the new title as its opening, so after the refusal 저장 had "nothing changed" → reopen the same item during a slow save, then refuse that save. *(Phase 65, close review)*

**A question that closes only with the server's answer offers a 취소 that takes nothing back.** The move went on after 취소 → close it as the write is sent, and test it with the answer held. *(Phase 67, Task 313)*

**What comes up under the pointer takes the pointer from what it covers.** The card's `…` over a title made the title's tooltip blink or stay → decide by the pointer's place and the box, not by enter and leave. *(Phase 67, Task 312)*

**`&&=` makes the React Compiler skip a component without a word.** → write the assignment out. *(Phase 67, Task 314)*

**A rule about who holds the focus, changed for one layer, breaks another.** The task window's rule shut out the launcher; a fix that gave the focus back after a refused date took it from the title being typed in the same row → after each change open every layer over the window by key, and let the late answer come while the user types in the nearest field, not only a far one. *(Phase 68, Tasks 315 and 316)*

**By touch the release comes before the focus change and the click.** A tap was lost, or a replaced time sent, as what it was made on folded first → test a tap in that order, not as a mouse press with another name. *(Phase 68, Task 315)*

**A rule that counts "any open layer" counts the asker's own small window.** → test it with that one open. *(Phase 68, Task 317)*

**Two parts of one window that each judge by their own state meet in a slow save.** The step list and the head of the task window laid their questions on each other, and a step's save made an agreed date look replaced → hold one part's save or read, act in the other, then answer or refuse. *(Phase 68, close review)*

**A walk up the parents meets a loop while two moves are on their way.** Two projects each inside the other froze the tab in some walks and threw in others, one of them on a page that showed neither → stop at a repeated id, and test every new walk with such a pair. *(Phase 70, Task 323 mi-1)*

**A part that passes the focus on by what it remembers takes it from whoever got it meanwhile.** The rail took it from `Go to Home` → ask `document.activeElement` at that moment. *(Phase 70, Task 332)*

**A layer that closes first and opens its window a moment later leaves a gap.** What waited for "nothing is open" came in between, over the window → when a surface becomes a menu, look for such waiters. *(Phase 70, Task 326)*

**A popover is a layer that code asking for "a menu or a window" does not know.** A late save and a toast's 열기 took the focus out of the open drawer → open a new layer, then let a save and a toast on the page answer late. *(Phase 70, Task 327)*

**A list with something left out still has to name it in the paths of the rest.** In the chooser a project inside a Favorite stood at the wrong place → look at a path, not only at which rows there are. *(Phase 70, Task 333)*

**Keeping equal rows equal takes away a redraw that something else lived on.** Once a list stopped being made again at each fetch, yesterday stayed marked as today → look for what was drawn new only because of it, and cross midnight with the page mounted. *(Phase 75, Task 361)*

**A choice that waits outside its owner can be neither shown, replaced nor cleared.** A dropped step whose account was still being read was unknown to the queue, so `×` and the task window wrote past it → register a choice at its first moment, make what it waits for a check of it, and press `×`, drop again and open the window in every gap. *(Phase 75, Task 364)*

**An Undo that registers itself as the newest choice before it has looked silences the one that is really the newest.** A refused newer date was told to nobody → look first, register only what will be sent, and take "what it was" from the server's rows, not from what shows. *(Phase 75, Task 365)*

---

## Radix UI

**PopoverTrigger `asChild` requires `forwardRef`.** Custom components used as `PopoverTrigger asChild` children must be converted to `forwardRef` and spread `...rest` props onto the underlying `<button>`. Plain function components silently break the trigger — Radix Slot cannot inject `ref` or `data-state`/`aria-expanded`. Tests using manual `onOpenChange` mocks mask this bug class. *(Phase 11)*

**React portal event bubbling.** `PopoverContent` (and any Radix portal) bubbles clicks through the React component tree, not the DOM tree. If an ancestor has `onClick`, clicks inside the portal reach it. Fix: `onClick={(e) => e.stopPropagation()}` on `PopoverContent`. *(Phase 14)*

**Whole-cell click + controlled Popover.** When an outer `div` is clickable to open a popup, add `onClick={(e) => e.stopPropagation()}` to the inner `PopoverTrigger` button to prevent the cell handler from double-firing. *(Phase 14)*

**A focus-opened Radix Tooltip needs controlled state.** Radix Tooltip closes on any ancestor scroll, and keyboard focus itself scrolls the trigger into view, so a tooltip opened on focus closes at once. Hold it open in controlled state until Esc or blur, and hide it with `hideWhenDetached` when the trigger scrolls out of view. *(Phase 35, Task 179A)*

**Radix gives the focus back only to a trigger it knows.** A dialog opened from a menu row left the focus on the page, and a field with `autoFocus` takes it before Radix can remember the opener → hand the opener to the dialog, and check where the focus is after closing, in the browser. *(Phase 60, Task 287)*

**A Radix menu can run a row by itself.** It runs the row that a press begun elsewhere is released on, and a held key's repeat runs the first row; near the window's bottom edge the right-click that opened a menu moved a card to Trash → check a new menu with one quick right-click at that edge and with a held `Enter`, and read which requests were sent. *(Phase 60, Task 287)*

**In the app React hears a key before a library's own document listeners, and in jsdom it does not.** The app's root is the document, so a menu opened by the first key counted as opened by pointer and its first row had no focus → check the focus after the first key, not the second, in the browser. *(Phase 60, Task 289)*

**A small window that reports as it closes does so after the press that closed it.** The time was reported after 만들기 or `×` had already acted, so two questions stood on each other → try every way out of a window with its small window open. *(Phase 65, Task 304)*

**A question that opens while the last one still fades out gets no focus from Radix.** The next key went to what lies behind → give it the focus on each opening, and open it twice within 0.2 seconds. *(Phase 65, Task 304)* Given in an effect, it was lost to a Radix dialog under it, which a small window still fading out hid → give it in `onOpenAutoFocus`, and try it with a slow press and with no small window open. *(Phase 68, Task 318)*

**A Radix popover draws its trigger anew when it gets an anchor of its own.** The drawer's button lost the focus as it came → leave the trigger out and give the button its `aria-*` by hand. *(Phase 70, Task 327)*

---

## dnd-kit

**Hover feedback is not release authority.** A neutral or invalid target may still need a visible reason even when its release classifier returns no command. Keep feedback eligibility distinct from mutation eligibility, validate the current source/Scratch and actual target identity, and test the mounted seam as well as the consumer. *(Phase 31, P31-I01/Q05; see Issues_Phase_31.md and technical-correction evidence.)* Drag-active, actual hover and drop eligibility are three separate facts: a staged Node can be neutral in Nodes and unavailable in Bits while the pointer is over neither, so a background tied only to the semantic state changes both subsections at drag start. Tie hover decoration to the hovered target and keep the neutral/unavailable/invalid meaning and reason. *(Phase 34, Task 168)*

**Component-level hooks only — no loops.** `useDraggable` / `useDroppable` cannot be called inside a loop. Create per-item sub-components (`DraggableNodeTile`, `DraggableDot`) to call each hook once. *(Phase 14)*

**Namespace IDs when an item appears on two surfaces.** If the same item registers `useDraggable` in both a pool and a placed-item surface, their IDs collide. Namespace the registration key (e.g., `` `placed:${item.id}` ``) while keeping `data: { id: item.id }` unchanged so `handleDragEnd` reads the real ID from event data. *(Phase 13)*

**Classify drag source before writing in the drop handler.** Items can originate from different surfaces (e.g., a pool vs. an already-placed surface) and require different write logic even when sharing the same drop target. Classify the source explicitly in the drop handler before dispatching any write. *(Phases 13, 14)*

**Derive a drag-active flag from the `DndContext` events, cancel included.** Escape ends a dnd-kit drag through `onDragCancel`, not `onDragEnd`, so state cleared only in `handleDragEnd` (`useDnd`'s `activeItem`) stays set after a cancelled drag: the grid stayed dimmed and the toast stack stayed pointer-transparent. Clear drag state in `onDragStart`/`onDragEnd`/`onDragCancel` alike, and test the Escape path. *(Phase 49, Task 244; mi-3)*

**A `disabled` droppable is not a refusal, it is a hole.** Home was `disabled` for Bits, so `pointerWithin` skipped it and the card under the revealed bar took the drop. A target that must refuse stays droppable and refuses in `endDrag`; the same holds for any overlay that sits above live targets. *(Phase 50, mi-9)*

**A keyboard drag shares its keys with the card and ends only on its own.** The `Space` that dropped a Bit also opened its window, and a lifted card stayed lifted while the user went on by mouse → after a drop by key read the URL and what has the focus, end the drag on a press, on the focus leaving and on a history step, and run a timing-bound browser check several times. *(Phase 60, Task 288)*

**`@dnd-kit/core` keeps one registration for each id, and a card that fades out still has its own.** A refused move drew the card in both cells for a moment, and the leaving copy took the other's registration with it: the card could not be dragged again → give what is leaving its own id (`useIsPresent`), and drag the same card twice after a refused drop. *(Phase 65, mi-13)*

**What is held and stops short of the pointer is let go where nothing takes it.** A card that stopped beside the rail was dropped outside by every hand, and no script noticed, since a script moves the pointer itself → let the user drag the first rough build. *(Phase 70, Task 328)*

**The library scrolls by itself during a drag, so a short drag can land on a place that moved under the pointer.** An item held near the edge of a narrow or low window took another day's date → decide `autoScroll` for each page, and let an item go where it was pressed at every edge, at the narrowest and the lowest window, counting the writes. *(Phase 75, Task 360 and mi-1)*

---

## CSS / Tailwind

**Container queries for viewport-independent grid sizing.** Fixed `rem` grid cell sizing breaks across FHD / QHD / UHD. Use container queries with `min(100cqw, 100cqh)` and a pixel cap instead of resolution-dependent branching. *(Phase 9)*

**Hide overflow scrollbars cross-browser.** `[scrollbar-width:none] [&::-webkit-scrollbar]:hidden` on the `overflow-x-auto` container suppresses native scrollbars in both Firefox and WebKit. *(Phase 4)*

**`pointer-events-none` for disabled buttons in a hoverable context.** `opacity-40` dims visually but `:hover` still fires. Add `pointer-events-none` to the disabled element to suppress hover; pointer events pass through to the parent, so a `cursor-not-allowed` wrapper still shows the correct cursor. *(Phase 11)*

**Hover and focus rules change colors and outline only.** A reset selector list that included `button:hover` outranked the default-border rule, so on hover the border fell from 2px to 1px and the whole sheet shrank. Keep `:hover`/`:active` out of shared reset lists and assert in a CSS test that hover/focus rules set no border, padding, font or size property. *(Phase 41, Task 211 mi-2)*

**Put a per-theme row gap on the row's container, not inside it.** A gap kept as `margin-block-end` inside a positioned container made a `top: 50%` control centre on row + gap. *(Phase 41, Task 210 mi-1)*

**Do not animate a container's width under heavy shadows.** In a blur-shadow theme every resized child repaints its shadow each frame (Neumorphism Pool: 13.1ms per frame, a third of frames over 20ms). Change the size in one step and move content with `transform`. A `transform` animation with `both`/`forwards` fill keeps the element a containing block for `position: fixed` descendants after it ends (a drag overlay drew offset); use `backwards` when the last keyframe equals the resting style. A CSS animation restarts only when its name changes, so give each state its own keyframe name when React reuses the element. *(Phase 35, Task 179)*

**Keep `clip-path` motion off an element with `backdrop-filter`.** A clip-path unfold on the blurred breadcrumb surface clipped in Chrome but did not in the user's browser; with `clip-path` and the move on a wrapper element and only the opacity on the blurred surface, it unfolded in both. Check motion in the user's browser, not only in the automation browser. *(Phase 49, Task 242)*

**Style `sonner` toasts through its own attributes.** `sonner` passes no `data-*` props through to its toaster or toasts, so a design role (`toast-stack`, `toast`) is selected by `[data-sonner-toaster]` and `[data-sonner-toast][data-type]`, with a class on the stack. Do not patch the library or add an observer to set attributes. *(Phase 49, Task 244)*

**Fix a theme's override where the theme makes it.** Task 246 capped the Nodes card with a global selector because one theme's `max-inline-size: none` stretched it; the selector out-specified every theme and silently shrank `retro-mac`'s full-width realization. Removing that one theme rule was the fix. *(Phase 50, Task 246 mi-13)*

**Check a CSS value that uses container units in the built stylesheet.** `12.5cqmin` was folded away in the served dev stylesheet, with the cause unconfirmed, while `pnpm build` passed either way; only the emitted `--grid-inset` shows the value that ships. *(Phase 48, Task 238A)*

**Clear the dev build before judging a CSS change that does not show.** With Turbopack a restart alone kept serving stale `globals.css` rules; remove `.next/dev` (or `.next`) and reload before concluding that the change is wrong; it happened again with a correct contrast fix in a check run. *(Phase 35, Task 179; Phase 57, Task 279)*

**A new global rule in `globals.css` goes before the theme sections.** The theme-scope tests read the file from the first theme block on, so a global rule goes above that block. *(Phase 52, Task 258)*

**Tailwind v4 compiles class names it finds in any file Git does not ignore, docs included.** A utility class written in a ledger line (an arbitrary value with an ellipsis) became invalid CSS and broke the dev build → after writing class names into a document, load a page; prefer describing them in words. *(Phase 57, Task 281)*

**A rule moved into `@layer components` loses to every unlayered rule and to later rules of equal specificity.** The loader's colour, a part button's icon size and the dim day's grey took over other parts after the move → list the selectors that can reach the same element and test their order; a part a library renders outside our markup (sonner's toast, react-day-picker's nav) needs its own wrapper or slot. *(Phase 57, Task 282)*

**A CSS animation paused while its tab is hidden does not pause.** No frame is drawn there, so the line timer came back ahead by the hidden time → put the animation where the clock is on each pause and resume, and check with a hidden tab, not only with the pointer. *(Phase 60, Task 285)*

**Radix's hold on the focus selects a field's whole text when it takes the focus back.** A row that arrived late on the page behind took the focus, and the next key would have replaced what was typed → try a new modal with the page behind taking the focus, with text and a caret in the field, and open what lies under it by a click on its card, not only by `Enter`, since the focus is elsewhere then. *(Phase 64, Task 302)*

**`cn()` keeps `animate-none` beside `animate-out`.** The closing chooser jumped to the corner of the window, and jsdom reads no stylesheet → look at a layer's last frames in the browser. *(Phase 70, Task 333)*

**A block cut out of a stylesheet can take a neighbour's rules along, and a mark placed from another box moves every mark that shares the place.** The pictures looked only at the changed part → read the removed lines of the diff, and look at the neighbours once more. *(Phase 70, Task 325)*

---

## Visual Verification

Theme-specific values in these entries are examples. Never carry a number, color or decoration to another theme from here.

**Look at the drag states in the first comparison of a region.** Idle screens can match while a drag brings new backgrounds, overlays, icons and colors; Phase 34 found the Remove opacity, the Node/Bit backgrounds, the Breakdown Return emphasis and the pattern between panels only after Staging was built. In the first comparison run drag start → same-type well → other-type well → Remove/Return → cancel once. This does not move the full verification matrix forward. *(Phase 34, Task 168)*

**Check backgrounds per panel, well, overlay and gap.** An opaque intermediate container can hide the desktop pattern between panels, and a translucent Remove shows the candidate behind it. Making only a background translucent needs a translucent color, not `opacity`, which also fades text and borders; a transparent well inside an opaque subsection still renders opaque. Judge the composed result, not one element's color. *(Phase 34, Task 168)*

**Compare inner sizes, not only the outer shape.** The differences left were the icon frame, glyph, padding and label line, not the Node/Bit shape: a 20px SVG need not draw a 20px glyph, and border and padding change the inner size. In the first comparison crop the icon, text baseline, line-height and border, and confirm that the declared font actually loaded. Keep data, copy and state differences between prototype and production apart from appearance differences. *(Phase 34, Task 168)*

**Know what a browser observer compares.** P34-14 compared the requested fractional pointer coordinate, the native coordinate the sensor consumed and a preview still moving; tie a pointer check to the real input event and the preview that reflects it, and keep the first frame. P34-15's observer expected `0s` while the global reduced-motion CSS sets `0.01ms`; with `transition-property: none` no property transitions whatever the duration ([CSS Transitions §2.1](https://drafts.csswg.org/css-transitions/#transition-property-property)). Check the transitioned property and its real effect, start observing before the input (a short transition can end between animation-frame samples), and never widen a tolerance or delete a failure because the observer was wrong. *(Phase 34, Task 168)*

**Check a first load with a stored theme, not only a toggle.** Switching light to dark can pass while a first load with a stored dark setting fails hydration: the `ThemeToggle` server and client icon trees differed (P34-13). After a shared theme change, load and reload once with stored light, dark and system settings. *(Phase 34, Task 168)*

**Trash a test Node by SQL with the current time.** TrashAutoCleanup purges Nodes in Trash older than `TRASH_RETENTION_DAYS` on the next load, so a past `deleted_at` permanently deleted test Nodes and their Bits mid-check and looked like another process replacing the seed. *(Phase 51, Task 252)*

**Open a Grid card by its title, by `Enter` on it or by `?bit=`.** From Phase 67 a press on a task's circle completes it, and `Done?` and the overlapping cards are gone. From Phase 60 `Enter` opens the focused card and only `Space` lifts it; `Escape` ends that drag. *(Phase 55, Task 271; Phase 60, Task 288)*

**After moving Playwright's clock, wait for the Grid's entrance animation before a screenshot.** Under the installed clock the motion entrance held the card wrappers at opacity 0, so a screenshot right after load showed an empty Grid while computed styles were already right. Read state from computed styles, wait for the wrappers' opacity, and confirm "missing" content once in a context without the clock. *(Phase 55, Task 272)*

**Find a Calendar Pool root Node by position, not by name.** Its icons have a tooltip but no accessible name, so a check cannot find one by title; click by position and read the drilled header ("Inside <title>") until the Pool redesign names them. *(Phase 55, Task 267)*

**Keep browser helper scripts out of the lint scope, and keys out of helpers.** `pnpm lint` linted git-ignored `.playwright-mcp/` helper scripts (+3 warnings), and the Playwright tool echoes a helper's contents; it reads helpers only inside the workspace and has no `fs`, so a local key written in a helper shows in the echo. Write helpers as `.txt` or delete them before the gate, and never put a key in one. *(Phase 55, Tasks 269 and 270)*


**Pin `main`'s browser time zone to the board's seed day before comparing dates.** A board scene draws the demo seed as if its moment were local midnight, so sub-day deadlines and "n일 전" differed for no real reason → set the comparison browser's time zone to that before comparing anything with a sub-day deadline. *(Phase 57, Task 277)*

**A contrast scan that reads only `rgb()` misses every Tailwind v4 opacity colour.** `text-*/N` computes to `oklab(… / a)`, so the scan reported a clean screen → convert computed colours through a canvas pixel and assert the converter on one `oklab()` sample before trusting a zero count. *(Phase 57, Task 279)*

**A catalog specimen drawn outside a library's container does not prove the real one.** The toast specimen looked right while sonner's own stack changed its font and width → check each library-rendered part once in its real container. *(Phase 57, Task 282)*

**A toast read right after the press can be read one frame early, before `sonner` redraws.** → wait for the next text, or read the request count, before calling it a defect. *(Phase 60, Task 286)*

**Press every part of a field's box, and check a small part with text in it.** A press beside the text of the quick-add field took the focus to nothing, and at 1024×768 its `↵` left a typed title 4px, which the empty field did not show → double-click what opens it, and look at it filled at the smallest window. *(Phase 61, Task 294)*

**A comparison entry that pairs only the outer box passes a wrong colour or drawing inside it.** → give the inner element its own entry in the map before the first run. *(Phase 64, Task 301)*

**A layout that changes with the focus or with the content loses the press that caused it.** The title's `↵` hint changed how a longer title wraps, so the button moved between down and up, and a calendar moved at a month of six weeks → press with a real mouse, a pause between down and up, right after typing, and page a calendar from one place. *(Phase 65, Task 303)*

**Text can run over its neighbour in every window between the board's sizes.** Four comparisons passed while a title lay over the progress, and a check that a title "is cut" passed on a box 0px wide → measure a card's text in a row of window heights around each step, and look at the picture of the smallest window. *(Phase 67, Tasks 311 and 312)*

**A mask that fades the end of a text field hides the caret there too.** → walk the caret through a long text, and take the pictures with the caret drawn, which Playwright hides by default. *(Phase 67, Task 314)*

**A check of a row's edges passes while the text in it is broken.** → read the height of each part, and look at the picture too. *(Phase 70, Task 324)*

**A comparison with the board passes a look that the user has decided against.** The ink edge came back that way → give each kept difference a test of its own. *(Phase 70, Task 327)*

**A picture of a part alone misleads a choice.** The drawer's button that was chosen alone was less good on the rail → show an option on the whole screen at real size from the first sheet. *(Phase 70, Task 328)*

**A crop of a real page can miss what it is to show.** The demo's cards began outside the theme window's picture → look at the region before planning the picture. *(Phase 70, Task 329)*

---

## Accessibility

**Visually-hidden `h1` on every page shell.** Every major page shell needs `<h1 className="sr-only">{title}</h1>` even when the visual design omits a visible heading. *(Phase 4)*

**`aria-controls` must not reference unmounted elements.** When pool content is unmounted on collapse, make `aria-controls` conditional: `aria-controls={isCollapsed ? undefined : "element-id"}`. A permanent reference to a non-existent DOM id is an a11y violation. *(Phase 11)*


**Forced-colours mode repaints even a transparent outline.** A resting `outline: … transparent` made every part look focused there → no outline at rest, draw the whole outline on focus, and check with Playwright `emulateMedia({ forcedColors: "active" })`. *(Phase 57, Task 281)*

**`sonner` remembers what was focused before its stack and gives the focus back only on a blur.** A toast that simply went pulled the focus out of a field later → whatever removes a toast or its focused button blurs first; check in the browser with two toasts and a text field, since jsdom passes without it. *(Phase 60, Task 285)*

**A focused element that loses its `tabIndex` drops the focus before a layout effect can pass it on.** → keep the old place focusable (−1) until the new one has the focus, and check in the browser; jsdom keeps the focus. *(Phase 60, Task 288)*

---

## Testing (Vitest)

**`vi.hoisted()` for mocks used inside `vi.mock()` factories.** Variables referenced inside a `vi.mock()` factory must be declared with `vi.hoisted()`, not `const`. `vi.mock` is hoisted to the top of the file; a plain `const` is initialized after the factory runs → `ReferenceError`. *(Phase 5.5)*

**`eslint-disable exhaustive-deps` placement.** The `react-hooks/exhaustive-deps` disable comment must go on the line immediately before the closing `}, [deps])` of the `useEffect` — not inside the effect body. *(Phase 5.5)*

**Run the real coordinator when a test proves handoff identity or focus.** With the Archive coordinator mocked, workspace-identity and marker tests passed while every successful Archive remounted the workspace. At least one test must drive the real hook through pending → selection change → terminal and fail on the old code. *(Phase 34, Task 171A)*

**jsdom never matches `:focus-visible`.** A keyboard-focus test needs a stubbed `matches`, and its negative tests pass with no implementation at all. Check the browser heuristic (Tab, mouse, drop, click) in the mounted app before claiming focus-visible behavior. *(Phase 35, Task 179A)*

**Mutation-check each guard a test claims to cover.** Tests written after the code passed while three of six drag guards had no test that failed without them; remove each guard alone and watch a test fail. The same for the test of a fix: jsdom sent a `blur` that the browser does not, and the test passed on the old code (Phase 70, Task 332). When a scripted mutation reports a survivor, apply it by hand once (the script missed a multi-line replace). *(Phase 51, Tasks 253 and 254)* A test that an answer waits for a read passed with the await removed, because the fake read answered at once; give such a read a deferred answer before mutation-checking the await. *(Phase 58, Task 284)* A test that a drop writes nothing passed on drop data that no target has, and tests with a fake `@dnd-kit/core` that still named the old rule would have passed with it back: a "nothing happens" test is broken once too, and a fake names only what the code uses. *(Phase 67, Tasks 313 and 309)* A guard that the author and a review had both read as working never ran, since a library stopped the event: do it before the Finish review. A script that takes guards away restores the file from a copy, since a second replace broke the code beside it. *(Phase 68, Tasks 321 and 316)* A test that asks a second session while the first still holds its locks waits for itself, so every defect looked caught: run a changed test on the right code before counting defects with it. Run the unchanged code first and stop when it fails: one test that failed already made every guard look covered. *(Phase 72, Task 340; Phase 75, Task 362)*

**A refusal test on a natural state can pass for another reason than the guard it names.** On a done idea five of ten commands were refused by its placed row, not by the new gate, and the test stayed green without the gate → make, as the owner if need be, the state in which only that guard can refuse, and name each command that gets through when it is taken out. *(Phase 77, Task 381)*

**Count calls after enough ticks, and check a toggle before reading its class.** A count taken after one `Promise.resolve()` passes when the call has not happened yet; flush about ten ticks. A class-name check for a toggle (`bg-accent`) matched the hover variant in every state. *(Phase 51, Task 254)*

**Check a dev injection against the real server before judging the UI.** An `unknown-after-send` injection that returned at once let the verdict read overtake the request's first database call, so a run that then succeeded showed `The backup didn't start.`; the injection now settles first. A fake boundary must keep the real order of request and follow-up read. *(Phase 52, Task 258 mi-1)*

**Database tests read the database clock and commit through the owner when another connection must see the rows.** The Docker VM's clock can differ from the host's, so a test that compares a database time with one it passes in reads `now()` from the database. `withActor` rolls back, so rows that an HTTP call to the function must read are written through the owner connection and deleted afterwards. *(Phase 52, Task 257)*

**A focused database test runs against the database as it was last reset.** After a migration was edited, new tests failed against the old function until a reset (`pnpm db:reset`); run `pnpm test:db` (it resets) or reset before a focused vitest run. When a read starts writing (a verdict read that closes an unknown id), every earlier test that reads an id before beginning it needs a fresh id. *(Phase 53, Task 260)*

**Read the function a test setup calls before writing the setup.** The plan and SCHEMA named "the ordinary Bit trash" as the way to leave a trashed Scratch with candidates, but `soft_delete_bit` refuses an Inbox-parented Bit, so the planned route could not run and the canonical reason was wrong (MI-1). Read the setup function's refusals first, and raise a contradicted premise to the user instead of bending the test. *(Phase 58, Task 283)*

**Switching `process.env.TZ` inside a test works only in a process-isolated pool.** The backup dialog's west/east zone test passes under vitest's default `forks` pool and fails under `--pool=threads`, where the worker threads share one process time zone (unconfirmed). Keep the default pool for such a test, or pass `timeZone` to the formatter under test. *(Phase 56, Task 275 expert finding 2)*


**Under Node 26 jsdom, next-themes and zustand storage see `localStorage` as undefined and swallow it.** A "stored dark stays light" test passed with no force at all → stub storage and `matchMedia` (with `addListener`), and add a control that fails without the code under test. *(Phase 57, Task 278)*

**A CDP `rawKeyDown` Enter carries no character, so Chrome neither fires keypress nor submits the form.** A "plain Enter" sent that way read as the composition guard blocking a real submit → send `keyDown` with `text: "\r"`; jsdom never submits a form from a scripted Enter, so emulate it in the test helper. *(Phase 57, Task 280)*

**A test run can say every test passed and still fail.** An error thrown outside a test leaves the count green and the exit code 1 → judge a run by its exit code, not by its last lines, a filtered one too. The other way round, a filter that matches no file ends with 0 (in zsh a list of files in one variable is one argument) → read the number of tests too. *(Phase 60, Task 289; Phase 70, Task 325; Phase 75, Task 363)*

**A test that passes alone in milliseconds can pass its time limit when shards, typecheck and lint run together.** Five did in Phase 60: a slow expression over the whole of `globals.css`, a `waitFor` of 1 second, a line read before the answer came, a Grid of 162 cells drawn several times, and the first drawing of a file → find what is slow or early before raising a limit, and give a file that draws the whole Grid 20 seconds. *(Phase 60, mi-5, mi-7, mi-13, mi-19, mi-31)* The whole suite started as three parts at once failed the same way → run it once, whole. *(Phase 68, Task 334)* A drawer test that failed in a full run was put down to load since it passed alone once; it took 4.6 of its 5 seconds on `main` too → run it with a longer limit, and on `main`, before naming the cause. *(Phase 72, Task 339 mi-6)*

**A seed that writes the new state itself hides whether the rule under test works.** Once the fixture hid the built-in Nodes, a green check no longer showed that `ensure_account()` hides them → make the old state with the old function, apply only the new migration (`supabase migration up`, no reset), then check. *(Phase 62, Task 296)*

**Run a "skip" rule over chains of steps before writing "never".** The document called the skipped pre-restore save safe three times, and each review found a chain of restores where the saved state was lost → drive the real rule through several steps in a row with a fake store, the prune and the change of day included. *(Phase 62, Task 297)*

**A fake server that always gives the same answer passes though the argument was never sent.** Let the fake decide by the argument it really gets, and keep its commit and its answer as two steps, so that a refetch can come between them. *(Phase 63, Task 299)*

**Several calls in one test transaction are not several requests.** The second write of a row in the same transaction checks its foreign key again and locks the parent, so a lock test saw a lock that no single call takes → give each call its own transaction when a test looks at locks. *(Phase 63, Task 298)*

**A later stage can empty an earlier test.** A test of one idea's leftover edit state passed with that defect back, once leaving also closed the editor → put a task's earlier defects back again at its end. *(Phase 64, Task 306)*

**A hand-made test scene holds the values its author thought of.** Every row of one carried a deadline, so a rule that broke on a row without one passed 131 tests → write the rule a second time, apart from the SQL, and compare the two on made-up trees that also hold the empty values. *(Phase 66, Task 307)* Made-up trees that agreed with the rule had never reached one of its cases → count how often they meet each state that the task is about, start some of them with it, and make them the same in every run, so that a failure is not chance. *(Phase 69, Tasks 319 and 320)*

**A test that measures seconds fails beside other heavy work.** → compare with a plain write of the same rows in the same run and limit the ratio, and do not run the database suite beside `pnpm test` or a build. *(Phase 66, Task 307)*

**A rewritten test file drops the guards that only the old one held.** → list what the old tests hold before replacing them, and take each guard away once. *(Phase 68, Task 317)*

**A guard that one test leaves armed acts in the next.** A pressed menu key went on refusing the browser's menu, and a guard for double clicks ate the first press of the test after it → send the `keyup`, and press at another place. *(Phase 70, Tasks 324 and 326)*

**A new part's styles fail the stylesheet's own test only in the whole suite.** → run `src/app/parts-css.test.ts` with the first look. *(Phase 70, Task 329)*

---

## Supabase / Postgres

**A full disk can leave Docker image layers with empty files.** When the system disk filled during `supabase start`, extracted layers kept 0-byte files, and later pulls reused them: `pgsodium_getkey.sh` was empty, so the database container exited with `FATAL: invalid secret key`, identically with a fresh `supabase init`. Remove the images, prune, pull again and check a known file's size (`pgsodium_getkey.sh` = 208 bytes). Keep about 10 GB free for local Supabase. *(Phase 42, Task 213, MI-3)*

**postgrest-js reports a request that got no response as status 0, not as a thrown error.** An `rpc()` whose connection drops resolves with `status: 0` and an error object, so code that only catches exceptions treats a write of unknown outcome as an ordinary failure. Map status 0 to the unknown outcome (refetch, never resend). *(Phase 42, Task 217)*

**Retained evidence needs an indexed lookup.** Append-only audit or integrity evidence must be read through its identity index on production paths; a full-table read quietly turns permanent retention into growing latency and memory cost. *(Phase 25, on Dexie; the same holds for Postgres)*

**A scalar subquery with no outer reference runs once.** A limit-sized fixture built with an uncorrelated `(select … random() …)` repeated one string in every row, which compresses unlike real data. Generate per-row data with a volatile function call per row and record the compressed-to-raw ratio as the proof. *(Phase 52, Tasks 255 and 259)*

**`continue` inside a plpgsql `begin … exception` block does not roll the block back.** Row locks taken in the block stay held; to release them, raise a private SQLSTATE and catch it. *(Phase 52, Task 256)*

**A row lock clause needs `UPDATE` on the table.** `for key share` cannot be taken by a role that only reads, so check the privilege a lock needs before designing a test seam on it. *(Phase 52, Task 257)*

**A direct `pg` call skips PostgREST's hoisted function settings.** A script that replays an Edge Function's SQL path through `pg` runs without the function's `statement_timeout`, so it must set it itself. *(Phase 53, Task 263)*

**Read which tables a slow step writes before naming its cause.** Dead tuples were named for a slower `restore_stage()`, which writes only the one staging row's payload and none of the five tables; a disk-bound 10 MB write is the likelier cause (unconfirmed). *(Phase 53, Task 264 MI-6)*

**`timestamp without time zone` read through `pg` in Node comes out in the Mac's local time.** `cron.job_run_details` times read 9 hours early (KST); compare cron windows in UTC. *(Phase 53, Task 264)*

**A deferrable unique constraint breaks every bare `ON CONFLICT` on its table.** A bare `on conflict do nothing` takes all unique constraints as arbiters and fails with "ON CONFLICT does not support deferrable unique constraints"; `ensure_account()`'s System Node insert did, after `nodes.favorite_order` got its deferrable constraint. Search the catalog (`pg_proc.prosrc`) for `on conflict` before adding one, and name the conflict target. *(Phase 56, Task 274 MI-1)*

**A `for update` that waited on a row deleted and inserted again with the same id locks nothing and says nothing.** `restore_account()` replaces rows that way, so a call that waited on it goes on without its lock → take the ids that the lock statement returns, not the ids asked for, and count them. *(Phase 63, Task 298)*

**The planner guesses the size of a list read from `jsonb` and joins a full account row by row.** One pull at account size took 7.2 s → read the entries into arrays first and join `unnest()` of those: about 1.2 s. *(Phase 66, Task 307)*

**A plpgsql `begin … exception` block that has ended well keeps those who wait for its rows waiting until the whole transaction ends,** also when the block around it is rolled back later. A call that waited for a row of a restore's first try met it in a deadlock → take the locks and check them in one block. *(Phase 69, Task 320)*

**A new client function has to be named in three places of the database suites:** `helpers/function-cases.ts`, `coverage.db.test.ts` and `delete-my-account.db.test.ts` → run those suites first. *(Phase 69, Task 320)*

**Time a SQL helper on the limit-sized account when a common call begins to use it.** A list helper written for a rare call was reused for every move, and a move took 131 ms in place of 2 while every test stayed green: a set-returning list inside `= any (…)` can be worked out once per row → put it in an inner select, which is read once, and time old and new in turn in one run. *(Phase 71, Task 331 mi-3; again in Phase 72, Task 335)* Calls timed again and again in one transaction leave dead rows, so what runs later looks slower → roll each run back, vacuum, and change the order. *(Phase 72, Task 336)*

**A call that finds nothing left to do answers without what another tab changed, so its own tab keeps the old rows.** A second tab that emptied a Trash already empty went on listing it, and a project restored twice left its tasks listed in Trash → for each write ask what its answer says when another tab was first. *(Phase 72, Task 338 mi-5)*

---

## Edge Functions and Monitoring

**An unknown Healthchecks.io ping uuid answers HTTP 200** (`OK (not found)`), so it cannot stand for "an invalid ping URL" in a drill or a test; a host that does not resolve gives the fetch error instead. *(Phase 52, Task 259)*

**Drill a Healthchecks.io down alert right after a fresh ping.** Shortening the period while the last ping was hours old flipped the check down and sent no email; the same change two minutes after a success ping sent the down email at once. *(Phase 52, Task 259 step 7)*

**A Node-side test of a Deno module proves its logic, not its runtime.** The vitest of modules using `TextDecoder("latin1")` and `node:zlib` options ran under Node, not Deno; only the real restore through the served function showed the runtime behaviour, so run the served-function check for any Edge change. A key with one-second resolution collides when a test ages a rate-limit clock. *(Phase 53, Task 261)*

**Read a function's rejection rules before designing a repeated measurement.** The product allows one restore per account every 10 minutes, so three runs under one test account need a seam that clears the rate-limit clock between them (recorded in the ledger). *(Phase 53, Task 264 MI-4)*

---

## Planning

**Recipe geometry constraint.** `left-[X]` inside a `pl-N` container must satisfy `X = padding-left + (element-width / 2)`. Validate before delegating implementation — spatial relationships are not inferred from prose descriptions. *(Phase 8)*

**Add component ownership notes to recipes.** A one-line ownership note per component boundary in the recipe prevents duplicate-render bugs that are invisible to screenshot review. *(Phase 8)*

**Canonical file boundaries must include the real composition owner.** When an accepted behavior requires a parent component to project child counts or close parent-owned transient state, include that parent and its focused test in the canonical task contract. A child-only file list cannot truthfully own cross-boundary callback or heading behavior. *(Phase 26, Tasks 133–134)* To find the owner early, follow where the state appears on screen: Staging's Remove is drawn by the Workspace, Return by Breakdown, and the gap between panels by the shell. A component found this way is not automatically a write owner. *(Phase 34, Task 168)*

**A regression task returns behavior defects through a bounded repair task.** When the final regression task finds a shared component or hook defect that predates the phase, an Opus session plans a separate repair task with its own scope review, and the regression task waits for its acceptance. The regression task never fixes it in place. *(Phase 34, Tasks 171A and 172)*

**Check a framework premise in the production build before writing it into documents.** A decision that `history.replaceState` syncs with `useSearchParams` went into SPEC and DECISION, then failed on a cold-loaded static route in `next build`; the amendment was reverted. Run the premise in the build that ships before committing it. *(Phase 51, Task 252 mi-2)*

**Settle a contract's pass case before measuring it, and measure both sizes in one close.** The restore contract was written for the old caps, a size the product no longer allows; it missed there and passed with a wide margin at the current limits, and the pass case had to be moved during the close. *(Phase 53, Task 264 MI-6)*

**Check a new server-confirmed command against SPEC §Write feel itself, not a feature section's summary of it.** SPEC §Deletion-grace dialog shortened the unknown-outcome rule to "one `ensure_account()` read decides it"; the work plan and its advisory review followed the shortening, and the read went out at the 15 s timeout while the cancel could still commit (Phase 47 MI-1 again). The `expert` review caught it. *(Phase 54, Task 266 mi-3)*

**When a function does less than before, look at every caller for what it concludes from the answer.** A restore came to bring a project back alone, and the Undo of that project's own move still took `applied` for "everything is back" and closed without a word. *(Phase 69, Task 320)*

**When a state begins to keep what it dropped before, look at every judge of a lost answer.** Candidates used to go with an idea into Trash, so a reconcile function and a verdict in the client looked at them alone; once they stayed, both said "not done, can be sent again" of what the server would refuse → go through all reconciles and verdicts, in the database and in the client, for one that does not ask for that state. *(Phase 77, Task 382)*

**When a change lets a stored date go backwards, or deletes rows by a mark, look for every reader of the date and every writer that carries the mark along.** An Undo gave a project its old day in Trash back, and the cleanup, which leaned on "a project is never older in Trash than what is in it", would have deleted a newer task with it. "Only these functions archive a task" was read off the functions that set the time, and a move that keeps it was missed. *(Phase 72, Tasks 335 MI-1 and 337 MI-2)*

**A note for a later phase is checked like code.** Notes on what the first caller of a new option must keep had five wrong or missing statements in three reviews, where the code had none → run each statement against the real store or hook before writing it, and mark what was only read. *(Phase 71, Task 330 mi-1)*

**A check on the code before the fix fails only where the scene makes it fail.** → work out first, from the sizes, at which width and with which items the old code has to go wrong; else a clean run proves nothing. *(Phase 75, Task 360)*

---

## Workflow / Process

**Stub the correct algorithm shape.** Even when deferring a utility (e.g., BFS), implement the same algorithm shape in the stub. A linear scan from `(0,0)` is not equivalent to BFS from the original position. *(Phase 1)*

**Verify a claim with the real execution modality it depends on.** A structural fake can prove arithmetic or shape, but it cannot prove IndexedDB/Dexie serialization and rollback. Match the test harness to the claimed invariant; keep a control that demonstrates the failure would be visible without the protection. *(Phase 23, Task 104)*

**Use runner-native focused commands.** With Vitest, `pnpm test -- <files>` may still run the whole suite depending on the package script. Use `pnpm exec vitest run <files>` when evidence must prove a genuinely focused run, and record the actual file/test counts. *(Phase 23 pilot)*

**Serialize gates that share generated output.** Logically independent checks are not operationally independent when they read or write the same generated tree. In this project, `next build` and `tsc` can contend through `.next/types`; run them serially unless isolated outputs are configured. *(Phase 23 pilot)*

**Prove dev-only code is out of the production build with a non-vacuous search.** Gate the import behind `process.env.NODE_ENV === "development"` with a dynamic import, put a unique marker string in the dev-only module, then search the production output (`.next/static`, `.next/server`) for it and confirm the dev output does contain it. Source maps may still quote the gating source; executable chunks must not. *(Phase 49, Task 243)*

**When an MCP server will not connect, look first for a disable in the shared local settings.** Tasks 227–229 ran without the Playwright MCP server because `disabledMcpjsonServers` in `griddo2-claude/.claude/settings.local.json`, left by a refusal on 2026-10-21, applies to every GridDO worktree and outranks the enable in the tracked `.claude/settings.json`. Phase 34 MI-7 was the same fault for `chrome-devtools`. After a change, confirm in a fresh session that `/mcp` shows the server connected before a plan relies on it. *(Phase 45 close; cause corrected at the Phase 46 start)*

**Before deleting a reference implementation, freeze its parity test as expected values.** `supabase-store.test.ts` compared the snapshot store's reads against the Dexie store; it was the only test of those reads, so deleting Dexie would have deleted the coverage with it. Task 230 first wrote the Dexie store's current output (ids and order over the same fixture) into explicit expected values, then removed Dexie. When a mapping table pairs old tests with new ones, a parity block is not a counterpart of itself. *(Phase 46, Task 230)*

**For content judged by feel, settle the intent before the numbers.** The demo seed went through four rounds of counts per Grid, and each passed its tests and failed the look. The round that passed named the feel first ("peeking at a real user's account") and tested properties, not fixed counts. *(Phase 48, Task 237)*

**Check what an operator sees before a recovery runbook relies on it.** The restore list shows copied files by their copy time, so on the drill the user could tell the backups apart only with the agent's explanation. *(Phase 53, Task 264 mi-3)*

**After a framework or tool upgrade, read `git status` for new untracked files and stage by path.** Next.js 16.5 wrote an `AGENTS.md` at the repository root during `next dev` and `next build`, and `git add -A` committed it unseen; `next.config.ts` now turns that off (`agentRules: false`, user). *(Phase 55, Task 268)*

**Read a security advisory's own preconditions before writing "does not apply".** At the Phase 57 start two `/_next/image` advisories were set aside by category ("image optimization"), until the user asked whether the open endpoint alone makes the app vulnerable and whether a Vercel deployment is affected. For each high or critical one, quote from its page: is it reachable when the feature is not used, what source or configuration does it need, and does it name self-hosted or Vercel. Where the page is silent, write "not stated". *(Phase 57 start)*

**An old section left under its rewritten one passes every gate.** → read a rewritten document section to its end. *(Phase 67, Task 311)*
