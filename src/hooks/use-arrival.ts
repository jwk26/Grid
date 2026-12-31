"use client";

import { useEffect, useState, type AnimationEvent } from "react";

/** The place in view last. Outside React, since the Grid, the Calendar and Trash each draw a rail of their own. */
let last: { key: string | null } | undefined;

type Visit = { page: string; key: string | null; from: string | null | undefined; isRead: boolean; isOver: boolean };

/**
 * Whether the page in view has another entry than the one before it, so that its disc comes with motion
 * (SPEC §Sidebar, The current place). On the first page of a tab only when that is Home (user, 2026-12-29). `key` may
 * be known a moment after the page, until the account `isRead`; an entry that comes later, as a project in view that
 * becomes a Favorite, is no arrival. The motion plays once: `onAnimationEnd` ends it, so an entry drawn anew has none.
 */
export function useArrival(page: string, key: string | null, isRead: boolean) {
  const [visit, setVisit] = useState<Visit>(() => ({ page, key, from: last?.key, isRead, isOver: false }));
  // The entry before the page changed; within the visit it stays.
  if (visit.page !== page) setVisit({ page, key, from: visit.key, isRead, isOver: false });
  else if (visit.key !== key || (isRead && !visit.isRead)) {
    // Judged by the drawing before: the entry and the read may come together.
    setVisit({ ...visit, key, isRead: visit.isRead || isRead, isOver: visit.isOver || (visit.isRead && visit.key !== key) });
  }
  useEffect(() => {
    last = { key };
  }, [key]);

  function onAnimationEnd({ animationName, target }: AnimationEvent) {
    if (animationName !== "sidebar-arrive" || !(target instanceof Element) || !target.matches('[aria-current="page"]')) return;
    setVisit((now) => ({ ...now, isOver: true }));
  }

  const isNew = visit.from === undefined ? key === "home" : key !== null && visit.from !== key;
  return { isArriving: isNew && !visit.isOver, onAnimationEnd };
}
