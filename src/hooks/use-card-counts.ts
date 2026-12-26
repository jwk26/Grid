"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import { getNodeCounts, type NodeCount } from "@/lib/utils/completion";

export type StepCount = { completed: number; total: number };

export type CardCounts = {
  /** Every live Node of the account, by id. */
  nodes: ReadonlyMap<string, NodeCount>;
  /** The Bits of the shown Grid alone, by id: reading every Bit's steps costs too much per change. */
  steps: ReadonlyMap<string, StepCount>;
  /** The last read of this Grid failed: a screen that waits for the counts goes on without them. */
  isFailed: boolean;
};

const NO_COUNTS: Omit<CardCounts, "isFailed"> = { nodes: new Map(), steps: new Map() };

/**
 * What the cards of one screen need counted (SPEC Grid cards: Progress, and a task's steps), in one read
 * per snapshot change, so that no card reads by itself. `parentId` is the shown Grid; Home has no Bits, and
 * a screen without a Grid gives null.
 */
export function useCardCounts(parentId: string | null): CardCounts {
  const [counts, setCounts] = useState(NO_COUNTS);
  const [failedFor, setFailedFor] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => {
      const [nodes, bits] = await Promise.all([dataStore.getAllActiveNodes(), dataStore.getAllActiveBits()]);
      const shown = parentId === null ? [] : bits.filter((bit) => bit.parentId === parentId);
      const steps = await Promise.all(
        shown.map(async (bit): Promise<[string, StepCount]> => {
          const chunks = await dataStore.getChunks(bit.id);
          const completed = chunks.filter((chunk) => chunk.status === "complete").length;
          return [bit.id, { completed, total: chunks.length }];
        }),
      );
      return { nodes: getNodeCounts(nodes, bits), steps: new Map(steps) };
    }).subscribe({
      next: (value) => {
        setCounts(value);
        setFailedFor(undefined);
      },
      error: (err) => {
        console.error("useCardCounts liveQuery error:", err);
        setFailedFor(parentId);
      },
    });

    return () => subscription.unsubscribe();
  }, [parentId]);

  return { ...counts, isFailed: failedFor === parentId };
}
