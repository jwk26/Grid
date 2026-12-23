"use client";

import { useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent, type RefObject } from "react";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { takeGridEntry } from "@/lib/grid-stop";
import { isArrowKey, stepCell, type Cell } from "@/lib/utils/grid-roving";
import { gridPage, lastCell, rememberCell } from "@/stores/grid-focus-store";

// The Grid as one Tab stop with arrow keys (SPEC §Item menus and Grid keyboard, "Grid keyboard").
// The focus belongs to a cell, not to an item: it is on the cell's card, or on the cell itself while it
// is empty, and whatever arrives in or leaves that cell, it stays there.

const cellOf = (element: Element): Cell | null => {
  const place = element.closest<HTMLElement>("[data-grid-cell]")?.dataset.gridCell;
  if (place === undefined) return null;
  const [x, y] = place.split(",").map(Number);
  return { x, y };
};

/** The item whose card this element belongs to, or `""`. A card that is fading out still has its own. */
const itemOf = (element: Element): string =>
  element.closest<HTMLElement>("[data-item-shell]")?.dataset.itemId ??
  element.closest<HTMLElement>("[data-grid-stop]")?.dataset.gridStop ??
  "";

function isFocusShown(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

type GridKeys<Item extends { id: string; x: number; y: number }> = {
  parentId: string | null;
  itemAt: (cell: Cell) => Item | undefined;
  /** The same as a click on the card. */
  onOpen: (item: Item) => void;
  onTrash: (item: Item) => void;
  /** A card that takes no key but `Enter`, such as one that waits for its promotion. */
  isBusy: (item: Item) => boolean;
  /** The item being dragged: its keys are the drag's. */
  draggedId: string | null;
  /** The buttons that edit mode draws in the cells keep their focus (until Task 289 retires it). */
  isEditMode: boolean;
};

export function useGridRovingFocus<Item extends { id: string; x: number; y: number }>(
  gridRef: RefObject<HTMLElement | null>,
  { parentId, itemAt, onOpen, onTrash, isBusy, draggedId, isEditMode }: GridKeys<Item>,
) {
  const page = gridPage(parentId);
  // The card that was dropped last, and the cell it came from: the focus follows it, back too when the
  // move is refused, until the next key or press.
  const dropped = useRef<{ id: string; from: Cell } | null>(null);
  const dragging = useRef<string | null>(null);
  // Whether the focus showed before the key that is being pressed: the browser shows the focus that a
  // pointer left behind with the next key, before the key is heard here.
  const focusShown = useRef(false);

  function stopOf(cell: Cell): HTMLElement | null {
    const box = gridRef.current?.querySelector<HTMLElement>(`[data-grid-cell="${cell.x},${cell.y}"]`) ?? null;
    const item = itemAt(cell);
    return item === undefined ? box : (box?.querySelector<HTMLElement>(`[data-grid-stop="${item.id}"]`) ?? null);
  }

  // Remembered first, so the stop can take the focus with `tabIndex` 0 as soon as it is drawn.
  function focusCell(cell: Cell) {
    rememberCell(page, cell);
    stopOf(cell)?.focus({ preventScroll: true });
  }

  function placeOf(id: string): Cell | null {
    const stop = gridRef.current?.querySelectorAll<HTMLElement>(`[data-grid-stop="${id}"]`) ?? [];
    for (const element of stop) {
      const cell = cellOf(element);
      if (cell && itemAt(cell)?.id === id) return cell;
    }
    return null;
  }

  // After every drawing: the focus that is in a cell goes to that cell's stop of now.
  useLayoutEffect(() => {
    if (takeGridEntry(parentId)) return focusCell(lastCell(page));

    const focused = document.activeElement;
    const cell = focused && gridRef.current?.contains(focused) ? cellOf(focused) : null;

    if (draggedId !== null) dragging.current = draggedId;
    else if (dragging.current !== null) {
      if (cell && focused && itemOf(focused) === dragging.current) dropped.current = { id: dragging.current, from: cell };
      dragging.current = null;
    }
    if (draggedId !== null || !cell || !focused) return;

    const follow = dropped.current;
    if (follow) {
      const place = placeOf(follow.id) ?? follow.from;
      if (place.x !== cell.x || place.y !== cell.y) return focusCell(place);
    }
    if (itemOf(focused) !== (itemAt(cell)?.id ?? "")) focusCell(cell);
  });

  function onFocus(event: FocusEvent<HTMLElement>) {
    const target = event.target;
    // A menu or tooltip of a card is drawn elsewhere, but its events bubble through React to here.
    if (!gridRef.current?.contains(target)) return;
    const cell = cellOf(target);
    if (!cell) return;
    rememberCell(page, cell);
    focusShown.current = isFocusShown(target);
    if (isEditMode && target.closest("button")) return;
    const stop = stopOf(cell);
    if (!stop || stop === target) return;
    // The `…` keeps the focus that its menu gives back, while its card is there.
    if (target.matches('[data-part="more"]') && itemOf(target) === itemAt(cell)?.id) return;
    stop.focus({ preventScroll: true });
  }

  // In the capture phase: the `…` would open its menu on an arrow, and a card has keys of its own.
  function onKeyDownCapture(event: KeyboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (!gridRef.current?.contains(target)) return;
    if (draggedId !== null) {
      // The press that drops must not open or lift the card again when it is held.
      dropKeyRepeats(event);
      return;
    }
    const cell = cellOf(target);
    const onStop = cell !== null && stopOf(cell) === target;
    if (!cell || (!onStop && !target.matches('[data-part="more"]'))) return;
    dropped.current = null;
    const wasShown = focusShown.current;
    focusShown.current = true;

    const { key } = event;
    const take = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    const isGridKey = isArrowKey(key) || key === "Enter" || key === " " || key === "Delete" || key === "Backspace";
    if (!isGridKey) return;
    if (isDialogLayerOpen()) return take();
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      // Not the Grid's, nor the start of a drag; the browser still gets it.
      event.stopPropagation();
      return;
    }
    if (isArrowKey(key)) {
      take();
      focusCell(stepCell(cell, key));
      return;
    }
    if (!onStop) return;

    const item = itemAt(cell);
    if (key === " ") {
      // The drag's own key: it lifts the card, once for one press.
      if (item === undefined || isBusy(item) || event.repeat) return take();
      dropKeyRepeats(event);
      return;
    }
    take();
    if (item === undefined || event.repeat) return;
    if (key === "Enter") {
      dropKeyRepeats(event);
      onOpen(item);
    } else if (!isBusy(item) && wasShown) {
      // After a press by pointer the card has the focus without a sign of it: the first key shows it
      // (user, 2026-12-23).
      onTrash(item);
    }
  }

  function onPointerDownCapture() {
    dropped.current = null;
  }

  return { onFocus, onKeyDownCapture, onPointerDownCapture };
}
