import { useEffect } from "react";
import { create } from "zustand";
import { gridPage } from "@/stores/grid-focus-store";

// What was made in this tab and not yet left behind (SPEC Grid cards, NEW): in memory only, so a reload ends it.

/** By item id: the page of the Grid it was made for. */
export const useNewItemsStore = create<{ items: Readonly<Record<string, string>> }>(() => ({ items: {} }));

/** Those that their Grid has drawn. */
const drawn = new Set<string>();

export function markNew(id: string, parentId: string | null): void {
  useNewItemsStore.setState(({ items }) => ({ items: { ...items, [id]: gridPage(parentId) } }));
}

export function forgetNew(ids: readonly string[]): void {
  const { items } = useNewItemsStore.getState();
  for (const id of ids) drawn.delete(id);
  if (ids.some((id) => id in items)) {
    useNewItemsStore.setState({ items: Object.fromEntries(Object.entries(items).filter(([id]) => !ids.includes(id))) });
  }
}

/** Whether the item is new on the Grid it is drawn on. */
export const useIsNew = (id: string, parentId: string | null): boolean =>
  useNewItemsStore(({ items }) => items[id] === gridPage(parentId));

/**
 * For the Grid that draws these items: when it is left, those that it drew are not new any more. One that
 * was made while the Grid was being left has not been drawn, and is new when the Grid is opened next.
 */
export function useNewItemsOf(parentId: string | null, ids: readonly string[]): void {
  const page = gridPage(parentId);
  useEffect(() => {
    const { items } = useNewItemsStore.getState();
    for (const id of ids) if (items[id] === page) drawn.add(id);
  });
  useEffect(
    () => () => {
      // Of this Grid alone: one is drawn at a time.
      forgetNew([...drawn]);
    },
    [page],
  );
}
