"use client";

import { useEffect, useState } from "react";
import { liveRead } from "@/lib/db/datastore";
import { getAgingInputs, type AgingInput } from "@/lib/utils/aging";

const EMPTY_INPUTS: ReadonlyMap<string, AgingInput> = new Map();

/**
 * The one account-wide aging pass per snapshot change (SCHEMA Key Queries
 * "Aging state"). Read by GridView and HierarchyExplorer, which resolve each
 * card's state at render with `resolveAgingState`; cards never compute aging.
 */
export function useAgingInputs(): ReadonlyMap<string, AgingInput> {
  const [inputs, setInputs] = useState<ReadonlyMap<string, AgingInput>>(EMPTY_INPUTS);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => {
      const [nodes, bits] = await Promise.all([
        dataStore.getAllActiveNodes(),
        dataStore.getAllActiveBits(),
      ]);
      return { nodes, bits };
    }).subscribe({
      next: ({ nodes, bits }) => setInputs(getAgingInputs(nodes, bits)),
      error: (err) => console.error("useAgingInputs liveQuery error:", err),
    });

    return () => subscription.unsubscribe();
  }, []);

  return inputs;
}
