"use client";

import { useEffect, useState } from "react";

/**
 * Which of a Grid's items were on it at the drawing before: one that comes to a cell and was there already has
 * only moved, and is not new. An item that left and comes back is not among them.
 */
export function useDrawnBefore(ids: readonly string[]): ReadonlySet<string> {
  const [drawn, setDrawn] = useState<ReadonlySet<string>>(() => new Set());
  const key = JSON.stringify([...ids].sort());
  // After the drawing: until then a moved card is compared with where it was.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawn(new Set(JSON.parse(key) as string[]));
  }, [key]);
  return drawn;
}
