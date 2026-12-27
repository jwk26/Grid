"use client";

import { useCallback } from "react";
import { getDataStore, type ExtendParentOption, type ReportOption } from "@/lib/db/datastore";
import type { UpdateBit, UpdateNode } from "@/lib/db/schema";
import type { Node } from "@/types";
import { useMoveToTrash } from "@/hooks/use-move-to-trash";

export function useBitDetailActions() {
  const updateBit = useCallback(
    async (id: string, data: UpdateBit, options?: ExtendParentOption & ReportOption): Promise<void> => {
      const dataStore = await getDataStore();
      await (options ? dataStore.updateBit(id, data, options) : dataStore.updateBit(id, data));
    },
    [],
  );

  const updateNode = useCallback(async (id: string, data: UpdateNode): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.updateNode(id, data);
  }, []);

  /** The project of a Bit as the account holds it now; `null` for none, or a Bit that is gone. */
  const readParent = useCallback(async (id: string): Promise<Node | null> => {
    const dataStore = await getDataStore();
    const bit = await dataStore.getBit(id);
    return (bit && (await dataStore.getNode(bit.parentId))) ?? null;
  }, []);

  const moveToTrash = useMoveToTrash();

  return { readParent, updateBit, updateNode, moveToTrash };
}
