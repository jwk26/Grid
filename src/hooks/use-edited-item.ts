"use client";

import { useEffect, useState } from "react";
import type { EditedItem } from "@/components/item-window/item-form";
import { liveRead } from "@/lib/db/datastore";

type Read = { item: EditedItem; /** In Trash or Archive, deleted, or turned into a project. */ isGone: boolean };

/** The item an edit window is open for, as it is now; `asked` until it is read. `null` for a create. */
export function useEditedItem(asked: EditedItem | null): Read | null {
  const [read, setRead] = useState<Read | null>(asked === null ? null : { item: asked, isGone: false });
  const kind = asked?.kind;
  const id = asked?.id;
  useEffect(() => {
    if (kind === undefined || id === undefined) return;
    const subscription = liveRead<EditedItem | null>(async (store) => {
      if (kind === "node") {
        const node = await store.getNode(id);
        return node ? { kind, ...node } : null;
      }
      const bit = await store.getBit(id);
      return bit ? { kind, ...bit } : null;
    }).subscribe({
      next: (item) =>
        // Gone, it keeps what was read last: the window still draws it as it fades out.
        setRead((last) => (item === null ? last && { ...last, isGone: true } : { item, isGone: item.deletedAt !== null || item.archivedAt !== null })),
      error: (error) => console.error("edited item error:", error),
    });
    return () => subscription.unsubscribe();
  }, [kind, id]);
  return read;
}
