"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { requestActiveTriageDeparture, type TriageDepartureRequestResult } from "@/hooks/use-triage-departure";
import { wantWindowFocus, type WindowPlace } from "@/lib/bit-window-focus";
import { getDataStore } from "@/lib/db/datastore";
import { enterGrid, returnFocus, wantGridAfterWindow } from "@/lib/grid-stop";
import { closeRailLayers } from "@/lib/launcher-open";
import { gridOnScreen } from "@/lib/open-item";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";

/** A project, or a task (`stepId`: on that step), with the Node whose Grid held it when it was last read. */
export type OpenItemRequest = { kind: "node" | "bit"; id: string; parentId: string | null; stepId?: string };

/**
 * Opens a project's Grid, or a task's window over its Grid (`stepId`: on that step), with the focus on what
 * opens, as `Enter` on its card does. What is on screen already only takes the focus. On the Ideas page the
 * leave question comes first; the focus is asked for only when the page is really left. It holds no state,
 * so a toast can call it after the page that raised it is gone.
 */
export function useOpenItem(): (item: OpenItemRequest) => Promise<TriageDepartureRequestResult> {
  const router = useRouter();
  return useCallback((item) => openItem(item, (href) => router.push(href)), [router]);
}

// Not exported: a component that called it would read the DataStore outside a hook.
async function openItem(
  { kind, id, parentId, stepId }: OpenItemRequest,
  push: (href: string) => void,
): Promise<TriageDepartureRequestResult> {
  await closeRailLayers();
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
  return requestActiveTriageDeparture({
    id: href,
    kind: "route",
    perform: () => {
      const from = gridOnScreen();
      if (kind === "bit") {
        // Closed, the window gives the focus to the Grid's stop: the task's card.
        if (bit) rememberCell(gridPage(bit.parentId), bit);
        wantWindowFocus(id, at);
      } else {
        // A Grid takes the focus only when nothing has it, and the rail stays from one Grid to the next.
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && focused.closest('[data-part="sidebar"]')) focused.blur();
        enterGrid(from ?? null, id);
      }
      push(href);
    },
  });
}
