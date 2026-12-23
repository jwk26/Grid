"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { useCreateItem } from "@/hooks/use-create-item";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { BIT_TITLE_MAX_LENGTH, GRID_COLS, GRID_ROWS, NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import { GRID_COPY } from "@/lib/copy/grid";
import { getConnectionMonitor } from "@/lib/db/connection";
import { isDialogLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { reportCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { gridCell, type PageCell } from "@/lib/grid-stop";
import { guardSubmitEnter, isImeComposing } from "@/lib/locale/composition";
import { quickAddCells } from "@/lib/utils/quick-add-width";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";
import { useLocaleStore } from "@/stores/locale-store";
import { closeQuickAdd, openQuickAdd, useQuickAddStore } from "@/stores/quick-add-store";

// Quick add (SPEC §Quick add on an empty cell): the title field in an empty cell. The Grid has one, beside
// its 162 cells and placed over one of them, so its keys and presses are not the Grid's.

const QUICK_ADD = '[data-part="quickadd"]';
/** Screens above the app, which leave the field and its text as they are. */
const ABOVE = '[data-inert-exempt], [data-app-role="restoring-screen"]';

const isMac = () => /mac/i.test(navigator.platform);

/** The empty cell that was pressed, or `null` for something in it that is not the cell. */
function emptyCellOf(target: EventTarget | null): string | null {
  if (!(target instanceof Element) || target.closest("[data-item-shell], [data-menu-anchor]")) return null;
  const cell = target.closest<HTMLElement>("[data-grid-cell]");
  // Only an empty cell is itself the stop.
  return cell?.dataset.gridStop === "" ? (cell.dataset.gridCell ?? null) : null;
}

/** Gives the focus to the cell, which passes it to the card that it holds or gets. */
function focusCell(cell: PageCell): void {
  rememberCell(cell.page, { x: cell.x, y: cell.y });
  const element = gridCell(cell);
  if (element instanceof HTMLElement) element.focus({ preventScroll: true });
}

/**
 * The Grid's `onClick` that opens the field. The press decides: it began on that same empty cell, by the main
 * button, with no menu, dialog or field open. It is read before any of them hears it and goes.
 */
export function useQuickAddPress(page: string) {
  // `undefined`: no press since the last click, as when assistive technology clicks.
  const pressed = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      const { target, button, isPrimary, ctrlKey } = event;
      const { open } = useQuickAddStore.getState();
      const isOurs = open === null && isPrimary && button === 0 && !(ctrlKey && isMac()) && !isDialogLayerOpen();
      pressed.current = isOurs ? emptyCellOf(target) : null;
      const isInside = target instanceof Element && target.closest(`${QUICK_ADD}, ${ABOVE}`) !== null;
      if (open !== null && !isInside && !isInToastStack(target)) closeQuickAdd();
    };
    window.addEventListener("pointerdown", onPress, { capture: true });
    return () => window.removeEventListener("pointerdown", onPress, { capture: true });
  }, []);

  return ({ target, detail, currentTarget }: MouseEvent<HTMLElement>) => {
    const press = detail === 0 ? undefined : pressed.current;
    pressed.current = undefined;
    // What is drawn elsewhere bubbles through React to here.
    if (!currentTarget.contains(target as Element)) return;
    const place = emptyCellOf(target);
    // Assistive technology clicks without a press, which would have closed the open field.
    if (useQuickAddStore.getState().open !== null) return closeQuickAdd();
    // The layer that a long press opened is there by now.
    if (place === null || (press !== undefined && press !== place) || isDialogLayerOpen() || isDragActive()) return;
    const [x, y] = place.split(",").map(Number);
    openQuickAddAt({ page, x, y });
  };
}

/** The cell whose item is on its way: a second `Enter` there would open a field over the card that comes. */
let arriving: PageCell | null = null;

/** Opens the field over an empty cell, which is the Grid's stop from then on. */
export function openQuickAddAt(cell: PageCell): void {
  if (arriving !== null && arriving.page === cell.page && arriving.x === cell.x && arriving.y === cell.y) return;
  rememberCell(cell.page, { x: cell.x, y: cell.y });
  openQuickAdd(cell);
}

type QuickAddProps = {
  parentId: string | null;
  isTaken: (x: number, y: number) => boolean;
};

/** The Grid's one field, drawn while it is open. It belongs to its page: it goes with the path or `?bit=`. */
export function QuickAdd({ parentId, isTaken }: QuickAddProps) {
  const page = gridPage(parentId);
  const open = useQuickAddStore((state) => state.open);
  const pathname = usePathname();
  const bit = useSearchParams().get("bit");
  const isHere = open !== null && open.page === page && open.bit === bit;
  useEffect(() => {
    if (open !== null && !isHere) closeQuickAdd();
  }, [open, isHere]);
  useEffect(
    () => () => {
      arriving = null;
      closeQuickAdd();
    },
    [pathname],
  );
  // The card is there: the cell is the Grid's again, whatever the answer waits for.
  useEffect(() => {
    if (arriving !== null && arriving.page === page && isTaken(arriving.x, arriving.y)) arriving = null;
  });
  const createItem = useCreateItem();

  function create(title: string, cell: PageCell) {
    // At once: the cell has the focus when the card arrives in it, and passes it on.
    closeQuickAdd();
    focusCell(cell);
    arriving = cell;
    const onPlaced = ({ x, y }: { x: number; y: number }) => {
      // Something may have taken the cell: the focus goes with the item, unless it has left that cell.
      if (gridCell(cell)?.contains(document.activeElement)) focusCell({ page: cell.page, x, y });
    };
    const at = { title, cell: { x: cell.x, y: cell.y } };
    const request = parentId === null ? ({ ...at, kind: "node", parentId } as const) : ({ ...at, kind: "bit", parentId } as const);
    void createItem(request, onPlaced).then((result) => {
      if (arriving === cell) arriving = null;
      if (result.outcome === "refused") reportCreateRefusal(result.error, title);
      // The Grid filled up or went away meanwhile.
      else if (result.outcome !== "created") showCreateFailed(title);
    });
  }

  if (!isHere) return null;
  return (
    <RedrawnScreen>
      <QuickAddField
        key={open.opening}
        cell={open}
        isTaken={(x) => isTaken(x, open.y)}
        kind={parentId === null ? "node" : "bit"}
        onCreate={(title) => create(title, open)}
      />
    </RedrawnScreen>
  );
}

type QuickAddFieldProps = {
  cell: PageCell;
  kind: "node" | "bit";
  /** Whether that column of the field's row holds an item. */
  isTaken: (x: number) => boolean;
  onCreate: (title: string) => void;
};

function QuickAddField({ cell, kind, isTaken, onCreate }: QuickAddFieldProps) {
  const copy = useScreenCopy(GRID_COPY);
  const name = kind === "node" ? copy.projectName : copy.taskName;
  const [text, setText] = useState("");
  const fieldRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [sizes, setSizes] = useState({ textWidth: 0, cellWidth: Infinity, gap: 0 });
  const [isScrolled, setScrolled] = useState(false);
  const cells = kind === "node" ? 1 : quickAddCells({ ...sizes, x: cell.x, isTaken });

  // So the press does nothing to the breadcrumb (`useEscapeOrder`).
  useEscapeLayer(true);
  useLayoutEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  // The width of the text, which a font that arrives late changes too, and of a cell, which the window does.
  useLayoutEffect(() => {
    const [grid, measure] = [fieldRef.current?.parentElement, measureRef.current];
    if (!grid || !measure) return;
    const read = () => {
      const box = document.querySelector(`[data-grid-page="${cell.page}"]`);
      const gap = box ? parseFloat(getComputedStyle(box).columnGap) || 0 : 0;
      setSizes({
        textWidth: measure.getBoundingClientRect().width,
        cellWidth: (grid.clientWidth - (GRID_COLS - 1) * gap) / GRID_COLS || Infinity,
        gap,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(grid);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [cell.page]);
  // Before the first paint with the new text, not a frame later.
  useLayoutEffect(() => {
    const textWidth = measureRef.current?.getBoundingClientRect().width ?? 0;
    setSizes((now) => (now.textWidth === textWidth ? now : { ...now, textWidth }));
  }, [text]);
  useLayoutEffect(() => setScrolled((inputRef.current?.scrollLeft ?? 0) > 0), [text, cells]);

  // The focus on something else ends it; lost to nothing (another tab, a narrow window) it does not.
  useEffect(() => {
    const onFocusIn = ({ target }: FocusEvent) => {
      if (!(target instanceof Element) || fieldRef.current?.contains(target)) return;
      if (!isInToastStack(target) && target.closest(ABOVE) === null) closeQuickAdd();
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);

  // Heard on a toast, or with the focus on nothing, too: the field is open there as well.
  const { page, x, y } = cell;
  useEffect(() => {
    const onEscape = (event: globalThis.KeyboardEvent) => {
      // The one that ends a syllable is the keyboard's.
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || isImeComposing(event)) return;
      const { target } = event;
      const isOurs = target === document.body || isInToastStack(target) || fieldRef.current?.contains(target as Element);
      if (!isOurs || isDialogLayerOpen()) return;
      event.preventDefault();
      dropKeyRepeats(event, (key) => key === "Escape");
      closeQuickAdd();
      focusCell({ page, x, y });
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [page, x, y]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const title = text.trim();
    // Too long: it stays, as nothing is cut.
    if (title === "" || title.length > (kind === "node" ? NODE_TITLE_MAX_LENGTH : BIT_TITLE_MAX_LENGTH)) return;
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(useLocaleStore.getState().language);
    onCreate(title);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Tab" && !isImeComposing(event)) {
      // The browser goes on from the cell, to a toast too.
      closeQuickAdd();
      return focusCell(cell);
    }
    guardSubmitEnter(event);
    // Held, it would open the card that gets the focus.
    if (!isImeComposing(event)) dropKeyRepeats(event, (key) => key === "Enter");
  }

  // Beside the line of text (the rest of the cell, the `↵`) a press would take the focus to nothing.
  function onMouseDown(event: MouseEvent<HTMLElement>) {
    if (event.target === inputRef.current) return;
    event.preventDefault();
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <form
      ref={fieldRef}
      data-cells={cells}
      data-kind={kind}
      data-part="quickadd"
      onKeyDown={onKeyDown}
      onMouseDown={onMouseDown}
      onSubmit={submit}
      style={{ "--quickadd-x": cell.x, "--quickadd-y": cell.y, "--quickadd-cells": cells, "--grid-cols": GRID_COLS, "--grid-rows": GRID_ROWS } as React.CSSProperties}
    >
      <input
        ref={inputRef}
        aria-label={name}
        autoComplete="off"
        data-scrolled={isScrolled ? "" : undefined}
        enterKeyHint="done"
        onChange={(event) => setText(event.target.value)}
        onScroll={(event) => setScrolled(event.currentTarget.scrollLeft > 0)}
        placeholder={name}
        spellCheck={false}
        type="text"
        value={text}
      />
      <kbd aria-hidden="true">↵</kbd>
      <span aria-hidden="true" data-slot="quickadd-measure">
        <span ref={measureRef}>{text}</span>
      </span>
    </form>
  );
}
