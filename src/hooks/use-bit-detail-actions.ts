"use client";

import { useCallback } from "react";
import { getDataStore, type ExtendParentOption, type PullOption, type ReportOption } from "@/lib/db/datastore";
import type { PullInBit, UpdateBit, UpdateNode } from "@/lib/db/schema";
import type { Bit, Chunk, Node } from "@/types";
import { useMoveToTrash } from "@/hooks/use-move-to-trash";

export function useBitDetailActions() {
  const updateBit = useCallback(
    async (id: string, data: UpdateBit, options?: ExtendParentOption & ReportOption & PullOption<PullInBit>): Promise<void> => {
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

  /** A Bit with its steps and its project as they are now, what was just pressed included; `null` once it is gone. */
  const readTask = useCallback(async (id: string): Promise<{ bit: Bit; steps: Chunk[]; project: Node | null } | null> => {
    const dataStore = await getDataStore();
    const [bit, steps] = await Promise.all([dataStore.getBit(id), dataStore.getChunks(id)]);
    if (!bit || bit.deletedAt !== null || bit.archivedAt !== null) return null;
    return { bit, steps, project: (await dataStore.getNode(bit.parentId)) ?? null };
  }, []);

  const moveToTrash = useMoveToTrash();

  return { readParent, readTask, updateBit, updateNode, moveToTrash };
}
