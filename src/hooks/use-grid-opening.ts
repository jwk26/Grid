"use client";

import { useEffect, useState } from "react";
import { BLINK_MS } from "@/lib/animations/grid";
import type { NodeCount } from "@/lib/utils/completion";
import { getProjectCardContent } from "@/lib/utils/project-card";
import type { Node } from "@/types";

type Blinks = { page: string; ids: ReadonlySet<string>; cells: ReadonlyMap<string, string> };

const NONE: ReadonlySet<string> = new Set();
const cellOf = ({ x, y }: Node) => `${x},${y}`;

/**
 * The opening of a Grid (SPEC Grid cards; mockup DECISION "Motion"). `isOpened`: its first items have been
 * drawn, so what comes from now on is new and grows in. `blinking`: the urgent projects of the opening,
 * settled once, when the items and all their counts are there, for as long as they blink. One that turns
 * urgent, comes later, or leaves its cell meanwhile does not blink, even if it comes back.
 */
export function useGridOpening({
  page,
  nodes,
  isLoading,
  counts,
  now,
}: {
  page: string;
  nodes: readonly Node[];
  isLoading: boolean;
  counts: ReadonlyMap<string, NodeCount>;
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

  if (!isLoading && blinks?.page !== page && nodes.every((node) => counts.has(node.id))) {
    const urgent = nodes.filter((node) => getProjectCardContent(node, counts.get(node.id), now, "en").due?.urgency);
    setBlinks({ page, ids: new Set(urgent.map((node) => node.id)), cells: new Map(urgent.map((node) => [node.id, cellOf(node)])) });
  } else if (blinks?.page === page && blinks.ids.size > 0) {
    const inPlace = new Set(nodes.filter((node) => blinks.cells.get(node.id) === cellOf(node)).map((node) => node.id));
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
