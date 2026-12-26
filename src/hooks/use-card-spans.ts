"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { GRID_COLS } from "@/lib/constants";
import type { CardNeed } from "@/lib/utils/cell-span";

type Spans = { cellWidth: number; needs: ReadonlyMap<string, CardNeed> };

/** Widths are rounded on their way here: a title that just fits would be cut. */
const SPARE = 0.5;

const px = (style: CSSStyleDeclaration, name: string) => parseFloat(style.getPropertyValue(name)) || 0;

/** How much the card is drawn smaller or larger than it is: one that has just come grows in. */
function scaleOf(card: HTMLElement): number {
  const scale = card.getBoundingClientRect().width / parseFloat(getComputedStyle(card).width);
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

function textWidth(element: Element | null): number {
  if (element === null) return 0;
  const range = document.createRange();
  range.selectNodeContents(element);
  // A text's range has its whole width, also where the element cuts it.
  return range.getBoundingClientRect?.().width ?? 0;
}

/** Reads the drawn cards of a Grid; the sizes around their text are the tokens of `parts.css`. */
function readNeeds(grid: HTMLElement): Map<string, CardNeed> {
  const needs = new Map<string, CardNeed>();
  const cards = grid.querySelectorAll<HTMLElement>('[data-slot="task-card"]');
  if (cards.length === 0) return needs;
  const style = getComputedStyle(cards[0]);
  const circle = px(style, "--task-check-size");
  const wide =
    2 * px(style, "--task-margin") + 2 + px(style, "--task-padding-left") + circle + px(style, "--task-gap") + px(style, "--task-padding-right");
  // In one cell the marks begin under the circle.
  const around = 2 * px(style, "--task-one-margin") + 2 + 2 * px(style, "--task-one-padding");
  // The corner of the `…` counts: a title that would reach it takes a second cell.
  const corner = Math.max(px(style, "--more-inset") + px(style, "--more-size") - px(style, "--task-one-padding"), 0);
  const beside = around + circle + px(style, "--task-one-gap") + corner;
  const [markGap, oneMarkGap] = [px(style, "--task-mark-gap"), px(style, "--task-one-mark-gap")];

  for (const card of cards) {
    const id = card.closest<HTMLElement>("[data-item-id]")?.dataset.itemId;
    // One that fades out of its cell may still stand there beside its living copy, with its old text.
    if (id === undefined || card.closest("[data-grid-stop='']")) continue;
    const scale = scaleOf(card);
    const title = textWidth(card.querySelector('[data-triage-role="explorer-card-title"]')) / scale + SPARE;
    const marks = [...(card.querySelector('[data-slot="task-marks"]')?.children ?? [])];
    const row = marks.reduce((sum, mark) => sum + mark.getBoundingClientRect().width / scale, 0);
    const gaps = Math.max(marks.length - 1, 0);
    needs.set(id, {
      one: Math.max(beside + title, around + row + gaps * oneMarkGap),
      wide: wide + Math.max(title, row + gaps * markGap),
    });
  }
  return needs;
}

const isSame = (a: Spans, b: Spans) =>
  a.cellWidth === b.cellWidth &&
  a.needs.size === b.needs.size &&
  [...b.needs].every(([id, need]) => a.needs.get(id)?.one === need.one && a.needs.get(id)?.wide === need.wide);

/**
 * What each task's card of the Grid needs, read in one pass over the drawn cards before they are painted
 * (SPEC Grid cards, Width): again when `content`, all that is written on them, changes, when the Grid's size
 * does, and when a font has come, whose pieces load by the characters shown. A drag draws the Grid with
 * every move and reads nothing. How many cells that makes is counted while drawing (`taskCardCells`).
 */
export function useCardSpans(gridRef: RefObject<HTMLElement | null>, content: string): Spans {
  const [spans, setSpans] = useState<Spans>({ cellWidth: Infinity, needs: new Map() });

  const read = useCallback(() => {
    const grid = gridRef.current;
    if (grid === null) return;
    const next = { cellWidth: grid.clientWidth / GRID_COLS || Infinity, needs: readNeeds(grid) };
    setSpans((now) => (isSame(now, next) ? now : next));
  }, [gridRef]);

  useLayoutEffect(read, [read, content]);

  useEffect(() => {
    const grid = gridRef.current;
    if (grid === null) return;
    const until = new AbortController();
    const observer = new ResizeObserver(read);
    observer.observe(grid);
    document.fonts?.addEventListener("loadingdone", read, { signal: until.signal });
    return () => {
      observer.disconnect();
      until.abort();
    };
  }, [gridRef, read]);

  return spans;
}
