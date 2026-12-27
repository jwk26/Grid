import { useEffect, useState, type RefObject } from "react";

/** The small windows of the deadline row: the suggested days, the calendar that takes their place, and the time's. */
export type SmallWindow = "list" | "calendar" | "time";

type Size = { width: number; height: number; /** The most it can grow to: a month of six weeks. */ most: number };

/**
 * Their drawn sizes, border and padding included: the calendar's by its day cells (`--day-size`), the others' by
 * their rows (`--menu-row-height`), at the greatest number of rows and the wider language. Compact: `[data-compact]`.
 */
const SIZES: Readonly<Record<SmallWindow, { full: Size; compact: Size }>> = {
  calendar: { full: { width: 290, height: 274, most: 312 }, compact: { width: 234, height: 222, most: 252 } },
  list: { full: { width: 220, height: 205, most: 205 }, compact: { width: 220, height: 165, most: 165 } },
  time: { full: { width: 158, height: 250, most: 250 }, compact: { width: 158, height: 210, most: 210 } },
};
const GAP = 8;
/** At this height they take the compact cells and rows (DESIGN_TOKENS "Parts (Phases 64 and 65)", The deadline row). */
const LOW_WINDOW = 640;

export type SmallWindowPlace = {
  isBeside: boolean;
  isAbove: boolean;
  isCompact: boolean;
  /** Beside the window; it stays while the months change. */
  top: number;
  /** With less room than that anywhere, it scrolls inside. */
  maxHeight: number | null;
};

type Span = Pick<DOMRect, "top" | "bottom">;

/**
 * Where a small window opens (SPEC Create and edit windows, Deadline): under its button or, with no room there,
 * beside the window, never over the title or the parent. With no room on either, a compact one under its button. A
 * step's (`ceiling`: where its list begins, under the head) then opens above its button, or on the side with more room.
 */
export function smallWindowPlace(
  what: SmallWindow,
  button: Span,
  owner: Pick<DOMRect, "right">,
  view: { width: number; height: number },
  ceiling: number | null = null,
): SmallWindowPlace {
  const { full, compact } = SIZES[what];
  const roomBelow = view.height - button.bottom - 2 * GAP;
  const at = { isBeside: false, isAbove: false, isCompact: false, top: 0, maxHeight: null };
  if (full.most <= roomBelow) return at;
  const isWideEnough = ({ width }: Size) => owner.right + GAP + width + GAP <= view.width;
  if (!isWideEnough(compact)) {
    if (compact.most <= roomBelow) return { ...at, isCompact: true };
    const roomAbove = ceiling === null ? 0 : button.top - ceiling - 2 * GAP;
    if (roomAbove <= roomBelow) return { ...at, isCompact: true, maxHeight: roomBelow };
    if (full.most <= roomAbove) return { ...at, isAbove: true };
    return { ...at, isAbove: true, isCompact: true, maxHeight: compact.most <= roomAbove ? null : roomAbove };
  }
  const isCompact = !isWideEnough(full) || view.height <= LOW_WINDOW;
  const { height, most } = isCompact ? compact : full;
  // Level with the button, with room for a month of six weeks: moved by one, its arrows would leave the pointer.
  const level = (button.top + button.bottom - height) / 2;
  return { ...at, isBeside: true, isCompact, top: Math.max(GAP, Math.min(level, view.height - GAP - most)) };
}

/**
 * How far a small window follows a step's button as the list scrolls: not out of the list's sight, nor so far that it
 * would lie over the head or leave the screen.
 */
export function heldInList(button: Span, list: Span, { isAbove, height }: { isAbove: boolean; height: number }, viewHeight: number): number {
  const size = button.bottom - button.top;
  const lowest = Math.min(list.bottom, viewHeight) - size;
  const [from, to] = isAbove ? [list.top + height + 2 * GAP, lowest] : [list.top, Math.min(lowest, viewHeight - height - 2 * GAP - size)];
  return Math.max(from, Math.min(button.top, Math.max(from, to)));
}

const ownerOf = (button: HTMLElement | null) => button?.closest<HTMLElement>('[data-surface="dialog"]') ?? null;
/** The steps scroll under the head; the row of the window's own deadline is in no such list. */
const listOf = (button: HTMLElement | null) => button?.closest('[data-slot="step-scroll"]')?.getBoundingClientRect();

/**
 * The place, and what the small window hangs on: its button or, beside the window, that one's edge. The library asks
 * for the box again only when it gets another anchor, so each placing makes one, and as the list around a step's button scrolls.
 */
function placedAt(what: SmallWindow, place: SmallWindowPlace, buttonRef: RefObject<HTMLButtonElement | null>) {
  const height = place.maxHeight ?? SIZES[what][place.isCompact ? "compact" : "full"].most;
  return {
    place,
    anchor: {
      current: {
        contextElement: place.isBeside || listOf(buttonRef.current) === undefined ? undefined : (buttonRef.current ?? undefined),
        getBoundingClientRect: () => {
          const button = buttonRef.current?.getBoundingClientRect() ?? new DOMRect();
          const owner = place.isBeside ? ownerOf(buttonRef.current)?.getBoundingClientRect() : undefined;
          if (owner !== undefined) return new DOMRect(owner.right, place.top, 0, 0);
          const list = listOf(buttonRef.current);
          if (list === undefined) return button;
          return new DOMRect(button.left, heldInList(button, list, { isAbove: place.isAbove, height }, window.innerHeight), button.width, button.height);
        },
      },
    },
  };
}

function placeOf(what: SmallWindow, buttonRef: RefObject<HTMLButtonElement | null>) {
  const button = buttonRef.current;
  const owner = ownerOf(button);
  // Beside the path no window holds the row.
  if (button === null || owner === null) return null;
  const view = { width: window.innerWidth, height: window.innerHeight };
  return placedAt(what, smallWindowPlace(what, button.getBoundingClientRect(), owner.getBoundingClientRect(), view, listOf(button)?.top ?? null), buttonRef);
}

/** The place of the small window that is open, `null` for none; `place` is called as it opens or turns into another. */
export function useSmallWindowPlace(open: SmallWindow | null, buttonRef: RefObject<HTMLButtonElement | null>) {
  const [placed, setPlaced] = useState<ReturnType<typeof placedAt> | null>(null);
  // The button can move under an open small window: the task window folds its title after the press that left it. At
  // its greatest height the window keeps its size then and only its parts change.
  useEffect(() => {
    const button = buttonRef.current;
    const owner = ownerOf(button);
    if (open === null || button === null || owner === null) return;
    let { top } = button.getBoundingClientRect();
    const observer = new ResizeObserver(() => {
      const now = button.getBoundingClientRect().top;
      if (now === top) return;
      top = now;
      setPlaced(placeOf(open, buttonRef));
    });
    for (const part of [owner, ...owner.children]) observer.observe(part);
    return () => observer.disconnect();
  }, [open, buttonRef]);
  return { placed, place: (what: SmallWindow) => setPlaced(placeOf(what, buttonRef)) };
}
