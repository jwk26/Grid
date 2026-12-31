"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { requestActiveTriageDeparture, type TriageDepartureRequestResult } from "@/hooks/use-triage-departure";
import { getDataStore } from "@/lib/db/datastore";
import { closeRailLayers } from "@/lib/launcher-open";
import { gridOnScreen } from "@/lib/open-item";
import { useTriageStore } from "@/stores/triage-store";

// Opening an idea from anywhere (SPEC Toasts, 보기; Launcher, Opening a result). On the Ideas page the
// workspace opens it as a press on its row does; from another page the request waits for the workspace.

type IdeaOpener = (id: string) => TriageDepartureRequestResult;
let opener: IdeaOpener | null = null;

/** The mounted workspace's way to select an idea. */
export function registerIdeaOpener(open: IdeaOpener): () => void {
  opener = open;
  return () => {
    if (opener === open) opener = null;
  };
}

/** Whether the idea can still be opened: not in Trash, not archived, not made into something else. */
export async function isIdeaLive(id: string, inboxId: string): Promise<boolean> {
  const bit = await (await getDataStore()).getBit(id);
  return bit !== undefined && bit.deletedAt === null && bit.archivedAt === null && bit.parentId === inboxId;
}

/** Tells whether the idea opens: a lock or a running removal says no, a draft asks first. */
export function useOpenIdea(): (id: string) => Promise<TriageDepartureRequestResult> {
  const router = useRouter();
  return useCallback(
    async (id) => {
      await closeRailLayers();
      const nodes = await (await getDataStore()).getAllActiveNodes();
      const inbox = nodes.find((node) => node.systemRole === "inbox");
      if (inbox === undefined) return "blocked";
      if (gridOnScreen() === inbox.id && opener !== null) {
        // Gone to Trash since: nothing to open, and nothing on the page changes.
        return (await isIdeaLive(id, inbox.id)) ? opener(id) : "performed";
      }
      const href = `/grid/${inbox.id}`;
      return requestActiveTriageDeparture({
        id: href,
        kind: "route",
        perform: () => {
          useTriageStore.getState().requestIdea(id, window.location.pathname);
          router.push(href);
        },
      });
    },
    [router],
  );
}

/** Ends the request when the user goes to another page before the Ideas page. Always mounted. */
export function useIdeaRequestEnd(): void {
  const pathname = usePathname();
  useEffect(() => {
    const { ideaRequest, clearIdeaRequest } = useTriageStore.getState();
    if (ideaRequest === null || pathname === ideaRequest.from) return;
    let current = true;
    void getDataStore()
      .then((store) => store.getAllActiveNodes())
      .then((nodes) => {
        const inbox = nodes.find((node) => node.systemRole === "inbox");
        if (current && pathname !== `/grid/${inbox?.id}` && useTriageStore.getState().ideaRequest === ideaRequest) clearIdeaRequest();
      });
    return () => {
      current = false;
    };
  }, [pathname]);
}
