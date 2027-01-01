// The Grid's stops in the page (SPEC §Item menus and Grid keyboard, "Grid keyboard"). Every cell is
// `[data-grid-cell="x,y"]`; its stop is its card, `[data-grid-stop="<item id>"]`, or, empty, the cell.

export const GRID_STOP = "[data-grid-stop]";

/** The heading that names the Grid of a page. */
export const GRID_TITLE_ID = "grid-title";

/** A cell of a Grid page (`gridPage`). */
export type PageCell = { page: string; x: number; y: number };

/** The cell, whatever it holds, or `null` once another page is shown; given the focus, it passes it to its card. */
export const gridCell = ({ page, x, y }: PageCell): Element | null =>
  document.querySelector(`[data-grid-page="${page}"] [data-grid-cell="${x},${y}"]`);

/** Whether nothing has the focus: a window that closes with motion gives it back late, when another may have it. */
export const isFocusFree = (): boolean => document.activeElement === null || document.activeElement === document.body;

/** The sidebar's `+`, which gets the focus back from its surface. */
export const ADD_BUTTON = '[data-app-role="add-button"]';

export function focusAddButton(): void {
  document.querySelector<HTMLElement>(ADD_BUTTON)?.focus({ preventScroll: true });
}

export const TASK_WINDOW = '[data-app-role="task-window"]';

/** Gives the focus back to what opened a window, or when that is gone to the open task window or the Grid's stop. */
export function returnFocus(opener: Element | null): void {
  const target = opener?.isConnected
    ? opener
    : (document.querySelector(TASK_WINDOW) ?? document.querySelector(`${GRID_STOP}[tabindex="0"]`));
  if (target instanceof HTMLElement) target.focus({ preventScroll: true });
}

// The project in view was chosen while a task window lay over its Grid: the window goes, and the Grid's stop
// takes the focus then.
let isGridWanted = false;

export function wantGridAfterWindow(): void {
  isGridWanted = true;
}

/** Whether the task window that closed was closed for the Grid under it. */
export function takeGridAfterWindow(): boolean {
  const mine = isGridWanted;
  isGridWanted = false;
  return mine;
}

// A Node opened with `Enter` puts the focus on its own Grid's stop, once, when that Grid is drawn
// (user, 2026-12-23).
let entry: { from: string | null; to: string | null } | null = null;

/** The Node was opened with `Enter` on the Grid `from`, or a project on screen was sent away. `null`: Home. */
export function enterGrid(from: string | null, to: string | null): void {
  entry = { from, to };
}

/** Whether a Grid is on its way that will take the focus. */
export const isGridEntryWanted = (): boolean => entry !== null;

/** Whether the Grid being drawn was opened with `Enter`; the wish ends with any Grid but the one it began on. */
export function takeGridEntry(parentId: string | null): boolean {
  if (entry === null || parentId === entry.from) return false;
  const mine = parentId === entry.to;
  entry = null;
  return mine;
}

/** Another kind of page came instead. */
export function forgetGridEntry(): void {
  entry = null;
}

/** The Grid that a wish began on is shown again: the Node's own Grid was never drawn. */
export function dropGridEntry(parentId: string | null): void {
  if (entry?.from === parentId) entry = null;
}
