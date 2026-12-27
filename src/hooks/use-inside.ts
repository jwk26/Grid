"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import type { LiveRows } from "@/lib/utils/pull-deadlines";
import { readInside } from "@/lib/utils/read-inside";

const NOTHING: LiveRows = { nodes: [], bits: [], chunks: [] };

/** What is inside the item an edit window is open for, as it is now; `null` until it is read, and for a create. */
export function useInside(item: { kind: "node" | "bit"; id: string } | null): LiveRows | null {
  const [rows, setRows] = useState<LiveRows | null>(null);
  const kind = item?.kind;
  const id = item?.id;
  useEffect(() => {
    if (kind === undefined || id === undefined) return;
    const subscription = liveRead((store) => readInside(store, { kind, id })).subscribe({
      next: setRows,
      error: (error) => {
        console.error("inside item error:", error);
        // Nothing can be asked about, and a save must not wait for ever.
        setRows((last) => last ?? NOTHING);
      },
    });
    return () => subscription.unsubscribe();
  }, [kind, id]);
  return rows;
}
