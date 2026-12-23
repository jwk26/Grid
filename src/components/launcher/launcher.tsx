"use client";

import { Search } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { launcherText, LauncherRowPart, TITLE_LIMITS, type LauncherText } from "@/components/launcher/launcher-row";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { useCreateItem } from "@/hooks/use-create-item";
import { useLauncherPage } from "@/hooks/use-launcher-page";
import { useOpenIdea } from "@/hooks/use-open-idea";
import { useRecentItems, useSearch } from "@/hooks/use-search";
import { launcherVariants } from "@/lib/animations/layout";
import { getConnectionMonitor } from "@/lib/db/connection";
import { isBlockingLayerOpen } from "@/lib/dialog-layer";
import { reportCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { showIdeaToast } from "@/lib/feedback/create-toast";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { isFocusFree, returnFocus, TASK_WINDOW } from "@/lib/grid-stop";
import { giveFocusBack, openLauncher, passLauncherOpener, yieldToQuestion } from "@/lib/launcher-open";
import { isImeComposing } from "@/lib/locale/composition";
import { openItem } from "@/lib/open-item";
import {
  firstSelection,
  GROUP_LIMIT,
  isDim,
  launcherSections,
  moveSelection,
  toQuery,
  type LauncherItem,
  type LauncherKind,
  type LauncherRow,
  type LauncherSection,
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

/** What gets the focus back; it can change while the launcher is open (`passLauncherOpener`). */
const openerNow = (): Element | null => useQuickCaptureStore.getState().launcher.opener;

function LauncherWindow({ opening, onCreateIdea }: LauncherProps & { opening: number }) {
  const isPresent = useIsPresent();
  const router = useRouter();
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
  const results = useSearch(typed);

  // No rows until everything is read for this text: `Enter` acts on nothing found for an earlier one.
  const isRead = page !== null && results !== null && (query !== "" || recent !== null);
  const sections = isRead
    ? launcherSections({
        text: typed,
        actionNames: text.actionNames,
        titleLimits: TITLE_LIMITS,
        targets: page.targets,
        results,
        recent: recent ?? NO_ITEMS,
        expanded: expanded.text === query ? expanded.kinds : NO_KINDS,
      })
    : [];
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

  // Heard wherever the focus is, and taken, so a task window under it stays.
  const onEscape = useRef(close);
  useEffect(() => {
    onEscape.current = close;
  });
  useEffect(() => {
    if (!isPresent) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || isImeComposing(event)) return;
      event.preventDefault();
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
  }, [query]);
  const keyToShow = selection.byKey && selection.text === query ? selectedKey : null;
  useLayoutEffect(() => {
    if (keyToShow === null) return;
    const row = document.getElementById(`${id}-${keyToShow}`);
    row?.scrollIntoView?.({ block: "nearest" });
  }, [id, keyToShow]);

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
              (href) => router.push(href),
            );
      // The page stayed (a running command, an edit on its way): so does the launcher.
      if (went !== "blocked") leave();
    } finally {
      isBusy.current = false;
    }
  }

  async function createIdea(title: string) {
    try {
      const ideaId = await onCreateIdea(title);
      showIdeaToast(title, () => openIdea(ideaId));
    } catch (error) {
      reportCreateRefusal(error, title);
    }
  }

  function add(row: LauncherRow & { type: "add" }) {
    const { kind, title, target } = row;
    if (kind === "bit" && target?.place.at === "ask") return openDialog("bit", title);
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(text.language);
    close();
    if (kind === "idea" || target === null) return void createIdea(title);
    const { parentId } = target;
    const request = kind === "node" ? ({ kind, title, parentId } as const) : ({ kind, title, parentId: parentId ?? "" } as const);
    void createItem(request).then((result) => {
      if (result.outcome === "refused") reportCreateRefusal(result.error, title);
      // The Grid filled up or went away since the row was drawn.
      else if (result.outcome !== "created") showCreateFailed(title);
    });
  }

  function openDialog(kind: "node" | "bit", title?: string) {
    if (page === null) return;
    const { parentId, level } = page.targets[kind];
    const opener = openerNow();
    leave();
    useQuickCaptureStore
      .getState()
      .openCreateDialog(kind === "node" ? { kind, parentId, level, title, opener } : { kind, parentId: parentId ?? "ask", title, opener });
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
        return add(row);
      case "action":
        if (row.kind !== "idea") return openDialog(row.kind);
        leave();
        return useQuickCaptureStore.getState().setActiveOverlay("scratch");
    }
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (isImeComposing(event)) return;
    if (event.key === "Tab") return event.preventDefault();
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setSelection({ text: query, key: moveSelection(sections, selectedKey, event.key === "ArrowDown" ? 1 : -1), byKey: true });
    } else if (event.key === "Enter") {
      // Not even the press itself reaches the field of a window that opens now.
      event.preventDefault();
      if (event.repeat) return;
      dropKeyRepeats(event, (key) => key === "Enter");
      if (selected) run(selected);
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

  return (
    <RedrawnScreen>
      <div
        className="fixed inset-0 z-[110] flex items-start justify-center px-4 pt-[var(--launcher-top)] data-[state=closed]:pointer-events-none"
        data-state={isPresent ? "open" : "closed"}
      >
        {/* No veil: it only takes the press outside, which does nothing else. */}
        <div aria-hidden="true" className="absolute inset-0" data-slot="launcher-backdrop" onClick={close} onMouseDown={keepFocus} />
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
            <input
              ref={inputRef}
              autoFocus
              aria-activedescendant={selected ? rowId(selected.key) : undefined}
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-expanded="true"
              aria-label={text.copy.placeholder}
              autoComplete="off"
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={text.copy.placeholder}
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
            <LauncherList id={`${id}-list`} query={query} rowProps={rowProps} sections={sections} selectedKey={selectedKey} text={text} />
          </ScrollWithCue>
          <LauncherFooter selected={selected} text={text} />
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
      <div id={id} aria-label={text.copy.results} data-slot="launcher-list" role="listbox">
        {sections.map(({ key, rows }) => {
          const heading = key === "add" ? null : text.headings[key];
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

/** What the keys do for the selected row. */
export function LauncherFooter({ selected, text }: { selected: LauncherRow | undefined; text: LauncherText }) {
  const { common, copy } = text;
  const enter = selected && { item: common.open, add: copy.add, action: copy.run, more: copy.run }[selected.type];
  return (
    <footer aria-hidden="true" data-slot="launcher-footer">
      <span>
        <kbd data-part="key">↑↓</kbd>
        {common.move}
      </span>
      {enter ? (
        <span>
          <kbd data-part="key">↵</kbd>
          {enter}
        </span>
      ) : null}
      {selected?.type === "action" ? (
        <span>
          <kbd data-part="key">Tab</kbd>
          {copy.chooseAction}
        </span>
      ) : null}
    </footer>
  );
}
