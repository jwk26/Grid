"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import type { Bit, Node } from "@/types";

type TrashDataSnapshot = {
  nodes: Node[];
  bits: Bit[];
  inboxId: string | null;
  hasLoaded: boolean;
};

export function useTrashData(): {
  items: { nodes: Node[]; bits: Bit[] };
  /** The Inbox Node: a trashed Bit whose parent it is, is a Scratch. */
  inboxId: string | null;
  isLoading: boolean;
} {
  const [state, setState] = useState<TrashDataSnapshot>({
    nodes: [],
    bits: [],
    inboxId: null,
    hasLoaded: false,
  });

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => {
      const [trashed, live] = await Promise.all([dataStore.getTrashedItems(), dataStore.getAllActiveNodes()]);
      return { ...trashed, inboxId: live.find((node) => node.systemRole === "inbox")?.id ?? null };
    }).subscribe({
      next: (value) => {
        setState({
          nodes: value.nodes,
          bits: value.bits,
          inboxId: value.inboxId,
          hasLoaded: true,
        });
      },
      error: (error) => {
        console.error("trash liveQuery error:", error);
      },
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    items: {
      nodes: state.nodes,
      bits: state.bits,
    },
    inboxId: state.inboxId,
    isLoading: !state.hasLoaded,
  };
}
