"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import { findCreateCell } from "@/lib/utils/create-placement";

/** Whether a Grid has no empty cell, Home (`null`) included. `null` until it is read, and for no Grid (`undefined`). */
export function useIsGridFull(parentId: string | null | undefined): boolean | null {
  const [state, setState] = useState<{ parentId: string | null; isFull: boolean } | null>(null);
  useEffect(() => {
    if (parentId === undefined) return;
    const subscription = liveRead((store) => store.getGridOccupancy(parentId)).subscribe({
      next: (occupied) => setState({ parentId, isFull: findCreateCell(occupied, "node") === null }),
      error: (error) => console.error("grid occupancy error:", error),
    });
    return () => subscription.unsubscribe();
  }, [parentId]);
  return state !== null && state.parentId === parentId ? state.isFull : null;
}
