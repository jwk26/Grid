import { requestActiveTriageDeparture, type TriageDepartureRequestResult } from "@/hooks/use-triage-departure";
import { wantWindowFocus } from "@/lib/bit-window-focus";
import { getDataStore } from "@/lib/db/datastore";
import { enterGrid } from "@/lib/grid-stop";

/** Opens a page of the app: the router's `push`. */
export type Push = (href: string) => void;

/** The Grid in the address: a Node's id, `null` for Home, `undefined` on a page that is no Grid. */
export function gridOnScreen(): string | null | undefined {
  const { pathname } = window.location;
  if (pathname === "/") return null;
  return /^\/grid\/([^/]+)\/?$/.exec(pathname)?.[1];
}

/**
 * Opens a project's Grid, or a task's window over its Grid, with the focus on what opens, as `Enter` on
 * its card does. On the Ideas page the leave question comes first; the focus is asked for only when the
 * page is really left.
 */
export async function openItem(
  { kind, id, parentId }: { kind: "node" | "bit"; id: string; parentId: string | null },
  push: Push,
): Promise<TriageDepartureRequestResult> {
  // A task moved since is opened where it is now.
  const place = kind === "bit" ? ((await (await getDataStore()).getBit(id))?.parentId ?? parentId) : null;
  const href = kind === "node" ? `/grid/${id}` : `${place === null ? "/" : `/grid/${place}`}?bit=${id}`;
  return requestActiveTriageDeparture({
    id: href,
    kind: "route",
    perform: () => {
      const from = gridOnScreen();
      if (kind === "bit") wantWindowFocus(id, "window");
      else if (from !== id) enterGrid(from ?? null, id);
      push(href);
    },
  });
}
