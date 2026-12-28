import { getScrollableAncestors } from "@dnd-kit/core";

/** Whether this place of a drop target shows: what is scrolled away lies on, unseen, under what stands beside it. */
export function isInSight(target: HTMLElement | null | undefined, { x, y }: { x: number; y: number }): boolean {
  return getScrollableAncestors(target ?? null)
    .filter((scroller) => scroller !== document.scrollingElement)
    .every((scroller) => {
      const { left, right, top, bottom } = scroller.getBoundingClientRect();
      return x >= left && x <= right && y >= top && y <= bottom;
    });
}
