"use client";

import { useCallback } from "react";
import { getDataStore, type UpdateNodeOption } from "@/lib/db/datastore";
import type { UpdateNode } from "@/lib/db/schema";
import { isNodeAvailable } from "@/hooks/use-node";
import { sameDue } from "@/lib/utils/deadline-question";
import type { LiveRows } from "@/lib/utils/pull-deadlines";
import { readInside as readRows } from "@/lib/utils/read-inside";
import type { Node } from "@/types";

export function useNodeActions() {
  const updateNode = useCallback(async (id: string, data: UpdateNode, options?: UpdateNodeOption): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.updateNode(id, data, options);
  }, []);

  /** A project as the account holds it now, with what may be inside it; `null` once it is gone. */
  const readInside = useCallback(async (id: string): Promise<{ node: Node; rows: LiveRows } | null> => {
    const dataStore = await getDataStore();
    const rows = await readRows(dataStore, { kind: "node", id });
    const node = rows.nodes.find((one) => one.id === id);
    return node === undefined ? null : { node, rows };
  }, []);

  /** A deadline whose screen is gone. A project that went away meanwhile, or lost its deadline, gets none. */
  const saveDeadlineLeft = useCallback(async (id: string, due: { deadline: number | null; deadlineAllDay: boolean }): Promise<void> => {
    const dataStore = await getDataStore();
    const node = await dataStore.getNode(id);
    if (!node || !isNodeAvailable(node) || node.deadline === null || sameDue(due, node)) return;
    await dataStore.updateNode(id, { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay });
  }, []);

  return { updateNode, readInside, saveDeadlineLeft };
}
