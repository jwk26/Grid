"use client";

import { useEffect, useState } from "react";
import { liveRead, type DataStore } from "@/lib/db/datastore";
import { recentItems, type LauncherItem } from "@/lib/utils/launcher-results";
import type { Bit, Chunk, Node } from "@/types";

type Hit = Awaited<ReturnType<DataStore["searchAll"]>>[number];

function toItem({ type, item, mtime, parentPath, parentNodeId, parentBitId, grandparentNodeId }: Hit): LauncherItem {
  const common = { id: item.id, title: item.title, path: parentPath, mtime };
  switch (type) {
    case "node": {
      const { parentId, icon, color } = item as Node;
      return { ...common, kind: "node", parentId, icon, color };
    }
    case "chunk":
      return { ...common, kind: "chunk", parentId: grandparentNodeId ?? null, bitId: parentBitId, order: (item as Chunk).order };
    default:
      return { ...common, kind: type === "scratch" ? "idea" : "bit", parentId: parentNodeId ?? (item as Bit).parentId };
  }
}

/** What the titles of the account hold for the text, live; `null` until it is read for this text. */
export function useSearch(text: string): readonly LauncherItem[] | null {
  const query = text.trim();
  const [state, setState] = useState<{ query: string; items: readonly LauncherItem[] }>({ query: "", items: [] });

  useEffect(() => {
    if (query === "") return;
    const subscription = liveRead((store) => store.searchAll(query)).subscribe({
      next: (hits) => setState({ query, items: hits.map(toItem) }),
      error: (error) => console.error("search error:", error),
    });
    return () => subscription.unsubscribe();
  }, [query]);

  if (query === "") return [];
  return state.query === query ? state.items : null;
}

/** The most recently edited projects, tasks and ideas, live; `null` until they are read. */
export function useRecentItems(): readonly LauncherItem[] | null {
  const [items, setItems] = useState<readonly LauncherItem[] | null>(null);
  useEffect(() => {
    const subscription = liveRead((store) => Promise.all([store.getAllActiveNodes(), store.getAllActiveBits()])).subscribe({
      next: ([nodes, bits]) => setItems(recentItems(nodes, bits)),
      error: (error) => console.error("recent items error:", error),
    });
    return () => subscription.unsubscribe();
  }, []);
  return items;
}
