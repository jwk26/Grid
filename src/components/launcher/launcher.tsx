"use client";

import { Search } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { dropSecondClick, LauncherChips, launcherText, LauncherRowPart, TITLE_LIMITS, type LauncherText } from "@/components/launcher/launcher-row";
import { ParentList, parentRowId } from "@/components/launcher/parent-list";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { useCreateItem } from "@/hooks/use-create-item";
import { useLauncherPage } from "@/hooks/use-launcher-page";
import { useOpenIdea } from "@/hooks/use-open-idea";
import { useOpenItem } from "@/hooks/use-open-item";
import { useParentList, type ParentListState } from "@/hooks/use-parent-list";
import { useRecentItems, useSearch } from "@/hooks/use-search";
import { launcherVariants } from "@/lib/animations/layout";
import { getConnectionMonitor } from "@/lib/db/connection";
import { fill } from "@/lib/copy/resource";
import { isBlockingLayerOpen } from "@/lib/dialog-layer";
import { reportCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { showIdeaToast } from "@/lib/feedback/create-toast";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { isFocusFree, returnFocus, TASK_WINDOW } from "@/lib/grid-stop";
import { giveFocusBack, openLauncher, passLauncherOpener, yieldToQuestion } from "@/lib/launcher-open";
import { isImeComposing } from "@/lib/locale/composition";
import { swallowSecondPress } from "@/lib/press";
import { chipSections, type ChipStep } from "@/lib/utils/launcher-chips";
import {
  firstSelection,
  GROUP_LIMIT,
  isDim,
  launcherSections,
  moveSelection,
  toQuery,
  type CreateKind,
  type LauncherItem,
  type LauncherKind,
  type LauncherRow,
  type LauncherSection,
  type LauncherTarget,
} from "@/lib/utils/launcher-results";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";

type LauncherProps = {
  /** Makes an idea and gives its id; it registers it, so the Ideas page knows it for its own. */
  onCreateIdea: (title: string) => Promise<string>;
};

/** `K` with a Hangul keyboard too, whose key is another letter. */
const isLauncherKey = ({ metaKey, ctrlKey, key, code }: KeyboardEvent): boolean =>
  (metaKey || ctrlKey) && (key.toLowerCase() === "k" || (code === "KeyK" && !/^[a-z]$/i.test(key)));

/** The launcher (SPEC §Launcher): one window that finds, opens and creates, over any page. */
export function Launcher({ onCreateIdea }: LauncherProps) {
  const isOpen = useQuickCaptureStore((state) => state.activeOverlay === "launcher");
  const opening = useQuickCaptureStore((state) => state.launcher.opening);

  useEffect(() => {
    // `window`, capture: before a field or a card that would take the key.
    const onKey = (event: KeyboardEvent) => {
      if (!isLauncherKey(event)) return;
      event.preventDefault();
      if (!event.repeat) openLauncher();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, []);

  return (
    <AnimatePresence>
      {isOpen ? <LauncherWindow key={opening} opening={opening} onCreateIdea={onCreateIdea} /> : null}
    </AnimatePresence>
  );
}

const NO_ITEMS: readonly LauncherItem[] = [];
const NO_KINDS: ReadonlySet<LauncherKind> = new Set();
type Selection = { text: string; key: string | null; byKey: boolean };

/** Some browsers send a press that ended a composition a second time, plain: it does not reach what opened. */
const SECOND_PRESS_MS = 300;
/** How long a syllable may take to end by itself after such a press. */
const AWAITED_MS = 100;
function dropSecondPress(key: string) {
  const until = new AbortController();
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== key) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true, signal: until.signal },
  );
  window.addEventListener("keyup", (event) => event.key === key && until.abort(), { capture: true, signal: until.signal });
  setTimeout(() => until.abort(), SECOND_PRESS_MS);
}

/** What gets the focus back; it can change while the launcher is open (`passLauncherOpener`). */
const openerNow = (): Element | null => useQuickCaptureStore.getState().launcher.opener;

function LauncherWindow({ opening, onCreateIdea }: LauncherProps & { opening: number }) {
  const isPresent = useIsPresent();
  const openItem = useOpenItem();
  const pathname = usePathname();
  const openBitId = useSearchParams().get("bit");
  const text = launcherText(useLanguage());
  const page = useLauncherPage();
  const recent = useRecentItems();
  const createItem = useCreateItem();
  const openIdea = useOpenIdea();

  const [typed, setTyped] = useState("");
  const [selection, setSelection] = useState<Selection>({ text: "", key: null, byKey: false });
  const [expanded, setExpanded] = useState<{ text: string; kinds: ReadonlySet<LauncherKind> }>({ text: "", kinds: NO_KINDS });
  const query = toQuery(typed);
  // A syllable still open would come back into the text put in its place, so it ends first.
  const isComposing = useRef(false);
  function endComposition() {
    if (!isComposing.current) return;
    inputRef.current?.blur();
    inputRef.current?.focus();
  }
  function replaceText(value: string) {
    endComposition();
    setTyped(value);
  }

  // Behind a chip the text is a title, and then the search of the parent list.
  const [step, setStep] = useState<ChipStep | null>(null);
  const isAskingParent = step !== null && step.title !== null;
  const parents = useParentList({ isOpen: isAskingParent, text: typed, onTextChange: replaceText });
  const results = useSearch(step === null ? typed : "");

  // No rows until everything is read for this text: `Enter` acts on nothing found for an earlier one.
  const isRead = page !== null && results !== null && (query !== "" || recent !== null);
  const targetOf = (kind: CreateKind): LauncherTarget | null => (kind === "idea" ? null : (page?.targets[kind] ?? null));
  const sections = isAskingParent || !isRead
    ? []
    : step !== null
      ? chipSections({ kind: step.kind, text: typed, target: targetOf(step.kind), titleLimit: TITLE_LIMITS[step.kind] })
      : launcherSections({
        text: typed,
        actionNames: text.actionNames,
        titleLimits: TITLE_LIMITS,
        targets: page.targets,
        results,
        recent: recent ?? NO_ITEMS,
        expanded: expanded.text === query ? expanded.kinds : NO_KINDS,
      });
  const rows = sections.flatMap((section) => section.rows);
  const chosen = selection.text === query ? rows.find((row) => row.key === selection.key && !isDim(row)) : undefined;
  const selectedKey = chosen?.key ?? firstSelection(sections);
  const selected = rows.find((row) => row.key === selectedKey);

  const windowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const isBusy = useRef(false);
  const id = useId();
  const rowId = (key: string) => `${id}-${key}`;

  /** Goes away; an overlay that took its place stays. */
  function hide(): boolean {
    const { activeOverlay, launcher, closeAll } = useQuickCaptureStore.getState();
    if (activeOverlay !== "launcher" || launcher.opening !== opening) return false;
    closeAll();
    return true;
  }
  /** For what opens now, which takes the focus: it does only when nothing else has it. */
  function leave() {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && windowRef.current?.contains(focused)) focused.blur();
    hide();
  }
  /** Closed with nothing opened: the focus goes back to what had it. */
  function close() {
    const opener = openerNow();
    if (hide()) giveFocusBack(opener);
    // Nothing had it: the field that fades out lets it go.
    leave();
  }

  // The page under it changed, or its Grid cannot be opened any more, or a removal is told over it.
  const [openedOn] = useState({ pathname, openBitId });
  const isPageGone = pathname !== openedOn.pathname || openBitId !== openedOn.openBitId;
  const [wasAvailable, setWasAvailable] = useState<boolean | null>(null);
  if (wasAvailable === null && page !== null && !isPageGone) setWasAvailable(page.isAvailable);
  // Told, and its panel drawn, once its lifecycle is known.
  const isRemovalTold = useTriageStore(({ externalScratchRemoval }) => externalScratchRemoval !== null && externalScratchRemoval.lifecycle !== null);
  const isOver = isPresent && (isPageGone || isRemovalTold || (wasAvailable === true && page?.isAvailable === false));
  useEffect(() => {
    if (!isOver) return;
    // The panel's focus may have closed it already (the focus rule below); whichever is first, it is a question.
    const { activeOverlay } = useQuickCaptureStore.getState();
    if (isRemovalTold && activeOverlay === "launcher") {
      const opener = openerNow();
      leave();
      return yieldToQuestion(opener);
    }
    leave();
    // What the page itself does with the focus comes first.
    setTimeout(() => {
      const isWindowComing = new URLSearchParams(window.location.search).has("bit") && document.querySelector(TASK_WINDOW) === null;
      if (isFocusFree() && !isWindowComing) returnFocus(openerNow());
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it is over
  }, [isOver]);

  /** One chip back: the title returns to the input, and the action to the list. */
  function stepBack() {
    if (step === null) return;
    if (step.title !== null) {
      replaceText(step.title);
      return setStep({ ...step, title: null });
    }
    setStep(null);
    setSelection({ text: "", key: `action:${step.kind}`, byKey: true });
  }

  // Heard wherever the focus is, and taken, so a task window under it stays.
  // With a chip and nothing typed it takes the last chip away.
  const onEscape = useRef(close);
  useEffect(() => {
    onEscape.current = () => (step !== null && typed === "" ? stepBack() : close());
  });
  useEffect(() => {
    if (!isPresent) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || isImeComposing(event)) return;
      event.preventDefault();
      if (event.repeat) return;
      dropKeyRepeats(event, (key) => key === "Escape");
      onEscape.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isPresent]);

  // What the page under it focuses as an answer comes (a row that was added) gets the focus when the
  // launcher closes: until then the typing stays here.
  useEffect(() => {
    if (!isPresent) return;
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement) || windowRef.current?.contains(target)) return;
      // Not what the launcher itself opens, a toast, or a screen above it, which leaves the text as it is.
      const above = '[data-inert-exempt], [data-app-role="restoring-screen"]';
      if (isBusy.current || isInToastStack(target) || target.closest(above)) return;
      // A question of the page (a late answer, a toast's 열기) would lie under the launcher, answered unseen.
      if (isBlockingLayerOpen()) {
        const opener = openerNow();
        if (hide()) yieldToQuestion(opener);
        return;
      }
      if (passLauncherOpener(target)) inputRef.current?.focus();
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `hide` reads the store as it is then
  }, [isPresent]);

  // A new text starts at the top; a selection moved by key is brought into view.
  useLayoutEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
  }, [query, step, parents.listId]);
  const ownKeyToShow = selection.byKey && selection.text === query ? selectedKey : null;
  const keyToShow = !isAskingParent ? ownKeyToShow : parents.isMovedByKey ? (parents.selected?.key ?? null) : null;
  useLayoutEffect(() => {
    if (keyToShow === null) return;
    const row = document.getElementById(`${id}${isAskingParent ? "-list" : ""}-${keyToShow}`);
    row?.scrollIntoView?.({ block: "nearest" });
  }, [id, isAskingParent, keyToShow, parents.listId]);

  async function open(item: LauncherItem) {
    if (isBusy.current) return;
    isBusy.current = true;
    try {
      const went =
        item.kind === "idea"
          ? await openIdea(item.id)
          : await openItem(
              item.kind === "chunk"
                ? { kind: "bit", id: item.bitId ?? "", parentId: item.parentId, stepId: item.id }
                : { kind: item.kind, id: item.id, parentId: item.parentId },
            );
      // The page stayed (a running command, an edit on its way): so does the launcher.
      if (went !== "blocked") leave();
    } finally {
      isBusy.current = false;
    }
  }

  function makeIn(project: { id: string } | undefined) {
    if (step === null || step.title === null || project === undefined || !isPresent) return;
    make(step.kind, step.title, project.id);
  }

  async function createIdea(title: string) {
    try {
      const ideaId = await onCreateIdea(title);
      showIdeaToast(title, () => openIdea(ideaId));
    } catch (error) {
      reportCreateRefusal(error, title);
    }
  }

  /** A task made outside a Grid asks for its parent first. */
  function add({ kind, title, target }: { kind: CreateKind; title: string; target: LauncherTarget | null }) {
    if (title === "") return;
    if (target?.place.at === "ask") {
      setStep({ kind, title });
      return replaceText("");
    }
    make(kind, title, target?.parentId ?? null);
  }

  function make(kind: CreateKind, title: string, parentId: string | null) {
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(text.language);
    close();
    if (kind === "idea") return void createIdea(title);
    const request = kind === "node" ? ({ kind, title, parentId } as const) : ({ kind, title, parentId: parentId ?? "" } as const);
    void createItem(request).then((result) => {
      if (result.outcome === "refused") reportCreateRefusal(result.error, title);
      // The Grid filled up or went away since the row was drawn.
      else if (result.outcome !== "created") showCreateFailed(title);
    });
  }

  /** `into`: the project chosen for it, else where the page puts it. */
  function openDialog(kind: "node" | "bit", title?: string, into?: string) {
    if (page === null) return;
    const { parentId: id, level } = page.targets.node;
    const grid = { id, level };
    const parentId = into ?? page.targets.bit.parentId ?? "ask";
    const opener = openerNow();
    leave();
    useQuickCaptureStore
      .getState()
      .openCreateDialog(kind === "node" ? { kind, grid, title } : { kind, grid, parentId, title }, opener);
  }

  function openIdeaWindow() {
    const opener = openerNow();
    leave();
    useQuickCaptureStore.getState().openIdeaWindow(opener);
  }

  /** The title and the parent so far, in the create dialog (`⌘Enter`); an idea has no more to set. */
  function openMore() {
    if (step === null || step.kind === "idea") return;
    if (step.title !== null) return openDialog("bit", step.title, parents.selected?.project.id);
    const options = rows.find(({ type }) => type === "options");
    if (options && !isDim(options)) openDialog(step.kind, typed.trim() || undefined);
  }

  /** `Tab`: the action becomes a chip. The text searched for the action, so it goes. */
  function chooseAction() {
    if (step !== null || selected?.type !== "action") return;
    setStep({ kind: selected.kind, title: null });
    replaceText("");
  }

  function showMore(kind: LauncherKind) {
    const shown = sections.find(({ key }) => key === kind)?.rows ?? [];
    const kinds = expanded.text === query ? expanded.kinds : NO_KINDS;
    setExpanded({ text: query, kinds: new Set([...kinds, kind]) });
    // The first of the new ones stands where the button was. Its key is known once it is drawn.
    setMoreFrom({ kind, after: shown[GROUP_LIMIT - 1]?.key ?? null });
  }
  const [moreFrom, setMoreFrom] = useState<{ kind: LauncherKind; after: string | null } | null>(null);
  if (moreFrom !== null) {
    const keys = (sections.find(({ key }) => key === moreFrom.kind)?.rows ?? []).map(({ key }) => key);
    const next = keys[keys.indexOf(moreFrom.after ?? "") + 1];
    if (next !== undefined && !next.startsWith("more:")) {
      setMoreFrom(null);
      setSelection({ text: query, key: next, byKey: true });
    }
  }

  function run(row: LauncherRow) {
    if (isDim(row) || !isPresent) return;
    switch (row.type) {
      case "item":
        return void open(row.item);
      case "more":
        return showMore(row.kind);
      case "add":
      case "preview":
        return add(row);
      case "options":
        return openMore();
      case "action":
        if (row.kind !== "idea") return openDialog(row.kind);
        return openIdeaWindow();
    }
  }

  // `Tab` and `⌘Enter` pressed in the middle of a syllable act once it has ended, on the whole text.
  const awaited = useRef<"Tab" | "Enter" | null>(null);
  const onAwaited = useRef<(key: "Tab" | "Enter") => void>(() => {});
  useEffect(() => {
    onAwaited.current = (key) => (key === "Tab" ? chooseAction() : openMore());
  });
  function handleCompositionEnd() {
    isComposing.current = false;
    if (awaited.current === null) return;
    // After the last input event has been drawn.
    setTimeout(() => {
      const key = awaited.current;
      awaited.current = null;
      if (key === null || !isPresent) return;
      dropSecondPress(key);
      onAwaited.current(key);
    });
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    const isMore = event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey;
    if (event.key === "Tab" || (isMore && step !== null)) {
      event.preventDefault();
      if (event.repeat || !isPresent) return;
      dropKeyRepeats(event, (key) => key === event.key);
      if (event.key === "Tab" && event.shiftKey) return;
      if (event.nativeEvent.isComposing) {
        awaited.current = isMore ? "Enter" : "Tab";
        // Not every keyboard ends the syllable for such a key.
        setTimeout(() => awaited.current !== null && endComposition(), AWAITED_MS);
      } else {
        awaited.current = null;
        if (isMore) openMore();
        else chooseAction();
      }
      return;
    }
    // Typed on instead.
    awaited.current = null;
    if (isImeComposing(event)) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Backspace" && step !== null && event.currentTarget.value === "") {
      // The press that emptied the input goes no further while it is held, nor does this one.
      event.preventDefault();
      if (event.repeat || !isPresent) return;
      dropKeyRepeats(event, (key) => key === "Backspace");
      return stepBack();
    }
    if (isAskingParent && parents.onKeyDown(event)) return;
    if (!isAskingParent && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setSelection({ text: query, key: moveSelection(sections, selectedKey, event.key === "ArrowDown" ? 1 : -1), byKey: true });
    } else if (event.key === "Enter") {
      // Not even the press itself reaches the field of a window that opens now.
      event.preventDefault();
      if (event.repeat) return;
      dropKeyRepeats(event, (key) => key === "Enter");
      if (isAskingParent) makeIn(parents.selected?.project);
      else if (selected) run(selected);
    }
  }

  const rowProps = (row: LauncherRow) => ({
    id: rowId(row.key),
    onClick: () => run(row),
    onPointerMove: (event: { movementX: number; movementY: number }) => {
      // A row drawn under a pointer that rests gets moves of nothing.
      if ((event.movementX === 0 && event.movementY === 0) || isDim(row) || row.key === selectedKey) return;
      setSelection({ text: query, key: row.key, byKey: false });
    },
  });

  const placeholder = step === null ? text.copy.placeholder : isAskingParent ? text.copy.whichProject : text.copy.title;
  const parentRow = parents.selected;
  const activeRowId = isAskingParent ? parentRow && parentRowId(`${id}-list`, parentRow) : selected && rowId(selected.key);
  const hints =
    step === null
      ? rowHints(selected, text)
      : isAskingParent
        ? parentHints({ ...parents, canGoBack: parents.canGoBack && typed === "" }, text)
        : chipHints(step.kind, selected, text);

  return (
    <RedrawnScreen>
      <div
        className="fixed inset-0 z-[110] flex items-start justify-center px-4 pt-[var(--launcher-top)] data-[state=closed]:pointer-events-none"
        data-state={isPresent ? "open" : "closed"}
        onClick={(event) => {
          // A double click in the field selects a word.
          if (event.target !== inputRef.current) swallowSecondPress(event);
        }}
      >
        {/* No veil: it only takes the press outside, which does nothing else. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          data-slot="launcher-backdrop"
          onClick={(event) => {
            // Not the second press of a double click on the button that opened it.
            if (event.detail < 2) close();
          }}
          onMouseDown={keepFocus}
        />
        <motion.div
          ref={windowRef}
          animate="visible"
          aria-label={text.copy.launcher}
          aria-modal="true"
          data-kind="launcher"
          data-surface="window"
          exit="exit"
          initial="hidden"
          onMouseDown={keepFocus}
          role="dialog"
          variants={launcherVariants}
        >
          <div data-slot="launcher-input">
            <Search aria-hidden="true" />
            {step === null ? null : <LauncherChips id={`${id}-chips`} step={step} text={text} />}
            <input
              ref={inputRef}
              autoFocus
              aria-activedescendant={activeRowId}
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-describedby={step === null ? undefined : `${id}-chips`}
              aria-expanded="true"
              aria-label={placeholder}
              autoComplete="off"
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionEnd={handleCompositionEnd}
              onCompositionStart={() => {
                isComposing.current = true;
              }}
              placeholder={placeholder}
              role="combobox"
              spellCheck={false}
              type="text"
              value={typed}
            />
            <kbd aria-hidden="true" data-part="key">
              {text.common.escKey}
            </kbd>
          </div>
          <ScrollWithCue viewportRef={viewportRef}>
            {isAskingParent ? (
              <ParentList id={`${id}-list`} list={parents} onChoose={makeIn} query={typed} text={text} />
            ) : (
              <LauncherList id={`${id}-list`} query={query} rowProps={rowProps} sections={sections} selectedKey={selectedKey} text={text} />
            )}
          </ScrollWithCue>
          <LauncherFooter hints={hints} />
        </motion.div>
      </div>
    </RedrawnScreen>
  );
}

/** A press on the launcher leaves the focus in its field. */
function keepFocus(event: ReactMouseEvent) {
  if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
}

type RowProps = { id: string; onClick?: () => void; onPointerMove?: (event: { movementX: number; movementY: number }) => void };

export function LauncherList({
  id,
  query,
  rowProps,
  sections,
  selectedKey,
  text,
}: {
  id: string;
  query: string;
  rowProps: (row: LauncherRow) => RowProps;
  sections: readonly LauncherSection[];
  selectedKey: string | null;
  text: LauncherText;
}) {
  const isNothingFound = sections.length === 1 && sections[0].key === "add";
  return (
    <>
      <p data-shown={isNothingFound ? "" : undefined} data-slot="launcher-empty" role="status" className={isNothingFound ? undefined : "sr-only"}>
        {isNothingFound ? text.copy.nothingFound : null}
      </p>
      <div id={id} aria-label={text.copy.results} data-slot="launcher-list" onClickCapture={dropSecondClick} role="listbox">
        {sections.map(({ key, rows }) => {
          const heading = key === "add" || key === "chip" ? null : text.headings[key];
          const headingId = `${id}-${key}`;
          return (
            <div key={key} aria-labelledby={heading === null ? undefined : headingId} data-section={key} role="group">
              {heading === null ? null : (
                <div id={headingId} data-slot="launcher-heading" role="presentation">
                  {heading}
                </div>
              )}
              {rows.map((row) => (
                <LauncherRowPart key={row.key} {...rowProps(row)} isSelected={row.key === selectedKey} query={query} row={row} text={text} />
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}

type Hint = readonly [key: string, does: string];

/** What the keys do for the selected row. */
export function rowHints(selected: LauncherRow | undefined, { common, copy }: LauncherText): Hint[] {
  const enter = selected && { item: common.open, add: copy.add, action: copy.run, more: copy.run, preview: null, options: null }[selected.type];
  return [
    ["↑↓", common.move],
    ...(enter ? [["↵", enter] as const] : []),
    ...(selected?.type === "action" ? [["Tab", copy.chooseAction] as const] : []),
  ];
}

/** Behind an action's chip; with both rows dimmed nothing is made or opened. */
export function chipHints(kind: CreateKind, selected: LauncherRow | undefined, { language, common, copy, actionNames }: LauncherText): Hint[] {
  const clear: Hint = ["⌫", fill(copy.removeAction, { 이름: actionNames[kind] })];
  if (selected?.type !== "preview" && selected?.type !== "options") return [clear];
  const more: Hint[] = kind === "idea" ? [] : [["⌘↵", copy.moreOptions]];
  if (selected.type === "options") return [["↵", common.open], ...more, clear];
  if (selected.title === "") return [...more, clear];
  const place = selected.target?.place;
  if (place === undefined) return [["↵", copy.add], clear];
  const name = place.at === "grid" ? place.title : common.home;
  const kindName = kind === "node" ? common.project : common.task;
  const enter =
    place.at === "ask"
      ? copy.chooseParent
      : fill(copy.createKindIn, { 이름: name, name, 종류: kindName, kind: language === "ko" ? kindName : kindName.toLowerCase() });
  return [["↵", enter], ...more, clear];
}

/** Over the parent list. */
export function parentHints({ selected, canGoBack }: Pick<ParentListState, "selected" | "canGoBack">, { common, copy }: LauncherText): Hint[] {
  const project = selected?.project;
  return [
    ...(project ? [["↵", fill(copy.createIn, { 이름: project.title, name: project.title })] as const] : []),
    ...(project?.holdsProjects ? [["→", common.open] as const] : []),
    ...(canGoBack ? [["←", copy.back] as const] : []),
    ["⌘↵", copy.moreOptions],
    ["⌫", copy.backToTitle],
  ];
}

export function LauncherFooter({ hints }: { hints: readonly Hint[] }) {
  return (
    <footer aria-hidden="true" data-slot="launcher-footer">
      {hints.map(([key, does]) => (
        <span key={key}>
          <kbd data-part="key">{key}</kbd>
          <span data-slot="hint">{does}</span>
        </span>
      ))}
    </footer>
  );
}
