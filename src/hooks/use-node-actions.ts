"use client";

import { useCallback } from "react";
import { getDataStore, type UpdateNodeOption } from "@/lib/db/datastore";
import type { UpdateNode } from "@/lib/db/schema";
import { isNodeAvailable } from "@/hooks/use-node";
import { sameDue } from "@/lib/utils/deadline-question";
import type { Bit } from "@/types";

export function useNodeActions() {
  const updateNode = useCallback(async (id: string, data: UpdateNode, options?: UpdateNodeOption): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.updateNode(id, data, options);
  }, []);

  const getChildDeadlineConflicts = useCallback(
    async (nodeId: string, deadline: number, deadlineAllDay: boolean): Promise<Bit[]> => {
      const dataStore = await getDataStore();
      return dataStore.getChildDeadlineConflicts(nodeId, deadline, deadlineAllDay);
    },
    [],
  );

  /** A deadline whose screen is gone. A project that went away meanwhile, or lost its deadline, gets none. */
  const saveDeadlineLeft = useCallback(async (id: string, due: { deadline: number | null; deadlineAllDay: boolean }): Promise<void> => {
    const dataStore = await getDataStore();
    const node = await dataStore.getNode(id);
    if (!node || !isNodeAvailable(node) || node.deadline === null || sameDue(due, node)) return;
    await dataStore.updateNode(id, { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay });
  }, []);

  return { updateNode, getChildDeadlineConflicts, saveDeadlineLeft };
}
