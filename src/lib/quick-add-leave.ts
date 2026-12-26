import { BIT_TITLE_MAX_LENGTH, NODE_TITLE_MAX_LENGTH } from "@/lib/constants";
import { getSessionController } from "@/lib/auth/session";
import { getConnectionMonitor } from "@/lib/db/connection";
import { showCreateFailed } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { gridCell, type PageCell } from "@/lib/grid-stop";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";
import { useLocaleStore } from "@/stores/locale-store";
import { closeQuickAdd, useQuickAddStore, type OpenField } from "@/stores/quick-add-store";

// Every way out of the quick-add field but `Esc` (SPEC §Quick add on an empty cell, "Leaving the field").

/** Gives the focus to the cell, which passes it to the card that it holds or gets. */
export function focusCell(cell: PageCell): void {
  rememberCell(cell.page, { x: cell.x, y: cell.y });
  const element = gridCell(cell);
  if (element instanceof HTMLElement) element.focus({ preventScroll: true });
}

/** The Node whose Grid the field is on, `null` for Home. */
export const quickAddParent = ({ page }: PageCell): string | null => (page === gridPage(null) ? null : page);

export const quickAddLimit = (cell: PageCell): number =>
  quickAddParent(cell) === null ? NODE_TITLE_MAX_LENGTH : BIT_TITLE_MAX_LENGTH;

export const isQuickAddTooLong = (field: OpenField): boolean => field.text.trim().length > quickAddLimit(field);

let make: (field: OpenField, title: string) => void = () => {};

/** The Grid says how an item is made; it holds no page, so it serves a field whose page has gone too. */
export function onQuickAddMake(next: typeof make): void {
  make = next;
}

/**
 * Leaves the field: with text it makes the item, once, without it closes. False when nothing can be made from
 * the text (too long, which its line says, or offline, which the toast does): the field stays, and the caller
 * does nothing else. `focus`: the cell takes the focus.
 */
export function leaveQuickAdd({ focus = false } = {}): boolean {
  const { open } = useQuickAddStore.getState();
  if (open === null) return true;
  const title = open.text.trim();
  if (title !== "") {
    if (isQuickAddTooLong(open)) return false;
    if (getConnectionMonitor().isOffline()) {
      reportOfflineWrite(useLocaleStore.getState().language);
      return false;
    }
  }
  closeQuickAdd();
  if (focus) focusCell(open);
  if (title !== "") make(open, title);
  return true;
}

/**
 * The page is left already: what can be made is, and the rest goes with the field. A text that came back and was
 * not touched since is not sent again by itself: its toast has named it.
 */
export function endQuickAdd(): void {
  const { open } = useQuickAddStore.getState();
  if (open === null) return;
  closeQuickAdd();
  if (open.text === open.returned) return;
  const title = open.text.trim();
  if (title !== "" && !isQuickAddTooLong(open) && !getConnectionMonitor().isOffline()) make(open, title);
}

/**
 * The Grid went under the field, its address unchanged: nothing is made. A project that became unavailable leaves
 * the title to read in a toast; an account that is gone, which takes the whole app with it, leaves nothing.
 */
export function dropQuickAdd(): void {
  const { open } = useQuickAddStore.getState();
  if (open === null) return;
  closeQuickAdd();
  const title = open.text.trim();
  if (title !== "" && getSessionController().getState().phase === "ready") showCreateFailed(title);
}
