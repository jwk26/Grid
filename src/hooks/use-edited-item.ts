"use client";

import { useEffect, useState } from "react";
import type { EditedItem } from "@/components/item-window/item-form";
import { liveRead } from "@/lib/db/datastore";
import type { LiveRows } from "@/lib/utils/pull-deadlines";
import { readInside } from "@/lib/utils/read-inside";

type Read = { item: EditedItem; /** In Trash or Archive, deleted, or turned into a project. */ isGone: boolean; /** What is inside it, of the same reading; `null` until it was read. */ inside: LiveRows | null };

const NOTHING: LiveRows = { nodes: [], bits: [], chunks: [] };

/** The item an edit window is open for, as it is now; `asked` until it is read. `null` for a create. */
export function useEditedItem(asked: EditedItem | null): Read | null {
  const [read, setRead] = useState<Read | null>(asked === null ? null : { item: asked, isGone: false, inside: null });
  const kind = asked?.kind;
  const id = asked?.id;
  useEffect(() => {
    if (kind === undefined || id === undefined) return;
    const subscription = liveRead<{ item: EditedItem; inside: LiveRows } | null>(async (store) => {
      const stored = kind === "node" ? await store.getNode(id) : await store.getBit(id);
      if (!stored) return null;
      const inside = await readInside(store, { kind, id }).catch((error: unknown) => {
        console.error("inside item error:", error);
        // Nothing can be asked about, and a save must not wait for ever.
        return NOTHING;
      });
      return { item: { kind, ...stored } as EditedItem, inside };
    }).subscribe({
      next: (now) =>
        // Gone, it keeps what was read last: the window still draws it as it fades out.
        setRead((last) => (now === null ? last && { ...last, isGone: true } : { ...now, isGone: now.item.deletedAt !== null || now.item.archivedAt !== null })),
      error: (error) => console.error("edited item error:", error),
    });
    return () => subscription.unsubscribe();
  }, [kind, id]);
  return read;
}
