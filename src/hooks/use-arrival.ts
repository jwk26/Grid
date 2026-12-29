"use client";

import { useEffect, useState } from "react";

/** The place in view last. Outside React, since the Grid, the Calendar and Trash each draw a rail of their own. */
let last: { key: string | null } | undefined;

/**
 * Whether the page in view has another entry than the one before it, so that its disc comes with motion
 * (SPEC §Sidebar, The current place). On the first page of a tab only when that is Home (user, 2026-12-29). `key` may be known a moment after the page.
 */
export function useArrival(page: string, key: string | null): boolean {
  const [visit, setVisit] = useState(() => ({ page, key, from: last?.key }));
  // The entry before the page changed; within the visit it stays.
  if (visit.page !== page) setVisit({ page, key, from: visit.key });
  else if (visit.key !== key) setVisit({ ...visit, key });
  useEffect(() => {
    last = { key };
  }, [key]);
  if (visit.from === undefined) return key === "home";
  return key !== null && visit.from !== key;
}
