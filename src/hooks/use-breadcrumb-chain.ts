"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import type { Node } from "@/types";

export function useBreadcrumbChain(nodeId: string): Node[] {
  const [segments, setSegments] = useState<Node[]>([]);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => {
      const chain: Node[] = [];
      let current = await dataStore.getNode(nodeId);

      // It stops at a repeat: two moves that are not settled can show two projects each inside the other.
      while (current && !chain.some(({ id }) => id === current?.id)) {
        chain.unshift(current);
        current = current.parentId ? await dataStore.getNode(current.parentId) : undefined;
      }

      return chain;
    }).subscribe({
      next: (chain) => setSegments(chain),
      error: (err) => console.error(err),
    });

    return () => subscription.unsubscribe();
  }, [nodeId]);

  return segments;
}
