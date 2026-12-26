"use client";

import { useEffect, useState } from "react";
import { BLINK_MS } from "@/lib/animations/grid";
import type { NodeCount } from "@/lib/utils/completion";
import { getProjectCardContent } from "@/lib/utils/project-card";
import { getTaskCardContent } from "@/lib/utils/task-card";
import type { Bit, Node } from "@/types";

type Blinks = { page: string; ids: ReadonlySet<string>; cells: ReadonlyMap<string, string> };

const NONE: ReadonlySet<string> = new Set();
const cellOf = ({ x, y }: Node | Bit) => `${x},${y}`;

/**
 * The opening of a Grid (SPEC Grid cards; mockup DECISION "Motion"). `isOpened`: its first items have been
 * drawn, so what comes from now on is new and grows in. `blinking`: the urgent projects and tasks of the
 * opening, settled once, when the items and all the counts are there, for as long as they blink. One that turns
 * urgent, comes later, or leaves its cell meanwhile does not blink, even if it comes back.
 */
export function useGridOpening({
  page,
  nodes,
  bits,
  isLoading,
  counts,
  isFailed = false,
  now,
}: {
  page: string;
  nodes: readonly Node[];
  bits: readonly Bit[];
  isLoading: boolean;
  counts: ReadonlyMap<string, NodeCount>;
  /** The counts could not be read, so nothing waits for them. */
  isFailed?: boolean;
  now: number;
}): { isOpened: boolean; blinking: ReadonlySet<string> } {
  const [openedPage, setOpenedPage] = useState<string | null>(null);
  const [blinks, setBlinks] = useState<Blinks | null>(null);

  // After the first drawing, not with it: the cards of that drawing would grow in after all.
  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => setOpenedPage(page), 0);
    return () => clearTimeout(timer);
  }, [isLoading, page]);

  if (!isLoading && blinks?.page !== page && (isFailed || nodes.every((node) => counts.has(node.id)))) {
    const urgent = [
      ...nodes.filter((node) => getProjectCardContent(node, counts.get(node.id), now, "en").due?.urgency),
      ...bits.filter((bit) => getTaskCardContent(bit, now, "en").due?.urgency),
    ];
    setBlinks({ page, ids: new Set(urgent.map(({ id }) => id)), cells: new Map(urgent.map((item) => [item.id, cellOf(item)])) });
  } else if (blinks?.page === page && blinks.ids.size > 0) {
    const inPlace = new Set([...nodes, ...bits].filter((item) => blinks.cells.get(item.id) === cellOf(item)).map(({ id }) => id));
    const ids = [...blinks.ids].filter((id) => inPlace.has(id));
    if (ids.length < blinks.ids.size) setBlinks({ ...blinks, ids: new Set(ids) });
  }

  const isBlinking = blinks !== null && blinks.ids.size > 0;
  useEffect(() => {
    if (!isBlinking) return;
    const timer = setTimeout(() => setBlinks((current) => current && { ...current, ids: NONE }), BLINK_MS);
    return () => clearTimeout(timer);
  }, [isBlinking, page]);

  return { isOpened: openedPage === page, blinking: blinks?.page === page ? blinks.ids : NONE };
}
