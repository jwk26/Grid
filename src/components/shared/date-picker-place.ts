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
  isCompact: boolean;
  /** Beside the window; it stays while the months change. */
  top: number;
  /** With less room than that anywhere, it scrolls inside. */
  maxHeight: number | null;
};

/**
 * Where a small window opens (SPEC Create and edit windows, Deadline): under its button or, with no room there,
 * beside the window, never over the title or the parent. With no room on either, a compact one under its button.
 */
export function smallWindowPlace(
  what: SmallWindow,
  button: Pick<DOMRect, "top" | "bottom">,
  owner: Pick<DOMRect, "right">,
  view: { width: number; height: number },
): SmallWindowPlace {
  const { full, compact } = SIZES[what];
  const roomBelow = view.height - button.bottom - 2 * GAP;
  if (full.most <= roomBelow) return { isBeside: false, isCompact: false, top: 0, maxHeight: null };
  const isWideEnough = ({ width }: Size) => owner.right + GAP + width + GAP <= view.width;
  if (!isWideEnough(compact)) return { isBeside: false, isCompact: true, top: 0, maxHeight: compact.most <= roomBelow ? null : roomBelow };
  const isCompact = !isWideEnough(full) || view.height <= LOW_WINDOW;
  const { height, most } = isCompact ? compact : full;
  // Level with the button, with room for a month of six weeks: moved by one, its arrows would leave the pointer.
  const level = (button.top + button.bottom - height) / 2;
  return { isBeside: true, isCompact, top: Math.max(GAP, Math.min(level, view.height - GAP - most)), maxHeight: null };
}

const ownerOf = (button: HTMLElement | null) => button?.closest<HTMLElement>('[data-surface="dialog"]') ?? null;

/**
 * The place, and what the small window hangs on: its button or, beside the window, that one's edge. The library asks
 * for the box again only when it gets another anchor, so each placing makes one.
 */
const placedAt = (place: SmallWindowPlace, buttonRef: RefObject<HTMLButtonElement | null>) => ({
  place,
  anchor: {
    current: {
      getBoundingClientRect: () => {
        const button = buttonRef.current?.getBoundingClientRect() ?? new DOMRect();
        const owner = place.isBeside ? ownerOf(buttonRef.current)?.getBoundingClientRect() : undefined;
        return owner === undefined ? button : new DOMRect(owner.right, place.top, 0, 0);
      },
    },
  },
});

function placeOf(what: SmallWindow, buttonRef: RefObject<HTMLButtonElement | null>) {
  const button = buttonRef.current;
  const owner = ownerOf(button);
  // Beside the path no window holds the row.
  if (button === null || owner === null) return null;
  const view = { width: window.innerWidth, height: window.innerHeight };
  return placedAt(smallWindowPlace(what, button.getBoundingClientRect(), owner.getBoundingClientRect(), view), buttonRef);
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
