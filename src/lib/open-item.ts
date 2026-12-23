import { leaveInlineEditor, requestActiveTriageDeparture, type TriageDepartureRequestResult } from "@/hooks/use-triage-departure";
import { wantWindowFocus, type WindowPlace } from "@/lib/bit-window-focus";
import { getDataStore } from "@/lib/db/datastore";
import { enterGrid, returnFocus, wantGridAfterWindow } from "@/lib/grid-stop";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";

/** Opens a page of the app: the router's `push`. */
export type Push = (href: string) => void;

/** The Node whose page a path is, a built-in one included. */
export const nodeIdOf = (pathname: string): string | undefined => /^\/grid\/([^/]+)\/?$/.exec(pathname)?.[1];

/** The Grid in the address: a Node's id, `null` for Home, `undefined` on a page that is no Grid. */
export function gridOnScreen(): string | null | undefined {
  const { pathname } = window.location;
  return pathname === "/" ? null : nodeIdOf(pathname);
}

/**
 * Opens a project's Grid, or a task's window over its Grid (`stepId`: on that step), with the focus on what
 * opens, as `Enter` on its card does. What is on screen already only takes the focus. On the Ideas page the
 * leave question comes first; the focus is asked for only when the page is really left.
 */
export async function openItem(
  { kind, id, parentId, stepId }: { kind: "node" | "bit"; id: string; parentId: string | null; stepId?: string },
  push: Push,
): Promise<TriageDepartureRequestResult> {
  const at: WindowPlace = stepId === undefined ? "window" : { stepId };
  const openBitId = new URLSearchParams(window.location.search).get("bit");
  if (kind === "bit" && openBitId === id) {
    wantWindowFocus(id, at);
    return "performed";
  }
  if (kind === "node" && gridOnScreen() === id) {
    if (openBitId === null) returnFocus(null);
    else {
      wantGridAfterWindow();
      push(`/grid/${id}`);
    }
    return "performed";
  }
  // A task moved since is opened where it is now.
  const bit = kind === "bit" ? await (await getDataStore()).getBit(id) : undefined;
  const place = bit?.parentId ?? parentId;
  const href = kind === "node" ? `/grid/${id}` : `${place === null ? "/" : `/grid/${place}`}?bit=${id}`;
  if (!leaveInlineEditor()) return "blocked";
  return requestActiveTriageDeparture({
    id: href,
    kind: "route",
    perform: () => {
      const from = gridOnScreen();
      if (kind === "bit") {
        // Closed, the window gives the focus to the Grid's stop: the task's card.
        if (bit) rememberCell(gridPage(bit.parentId), bit);
        wantWindowFocus(id, at);
      } else enterGrid(from ?? null, id);
      push(href);
    },
  });
}
