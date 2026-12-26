"use client";

import { useState } from "react";
import { useCardCounts, type CardCounts } from "@/hooks/use-card-counts";
import { useGridData } from "@/hooks/use-grid-data";
import type { Bit, Node } from "@/types";

type GridCards = CardCounts & { isLoading: boolean; items: { nodes: Node[]; bits: Bit[] } };

const NOTHING = { nodes: [], bits: [] };

/**
 * What a Grid draws, items and counts. The two reads can answer apart, and a task's card is taller with
 * steps, so until the steps of all its tasks are there the Grid counts as loading: for its opening and for
 * the focus as well. That is asked once for each Grid; a task that comes later has no bar until its steps
 * are read. A read that fails ends the wait: the items show without their counts.
 */
export function useGridCards(parentId: string | null): GridCards {
  const { nodes, bits, isLoading } = useGridData(parentId);
  const counts = useCardCounts(parentId);
  const [readyFor, setReadyFor] = useState<string | null | undefined>(undefined);
  const isReady = !isLoading && (counts.isFailed || bits.every((bit) => counts.steps.has(bit.id)));
  if (isReady && readyFor !== parentId) setReadyFor(parentId);

  const isWaiting = isLoading || (!isReady && readyFor !== parentId);
  return { ...counts, isLoading: isWaiting, items: isWaiting ? NOTHING : { nodes, bits } };
}
