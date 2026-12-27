"use client";

import { useCallback } from "react";
import { getDataStore, type UpdateNodeOption } from "@/lib/db/datastore";
import type { UpdateNode } from "@/lib/db/schema";
import { isNodeAvailable } from "@/hooks/use-node";
import { sameDue } from "@/lib/utils/deadline-question";
import { idsInside } from "@/lib/utils/ids-inside";
import type { LiveRows } from "@/lib/utils/pull-deadlines";
import type { Node } from "@/types";

export function useNodeActions() {
  const updateNode = useCallback(async (id: string, data: UpdateNode, options?: UpdateNodeOption): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.updateNode(id, data, options);
  }, []);

  /** A project as the account holds it now, with what may be inside it; `null` once it is gone. */
  const readInside = useCallback(async (id: string): Promise<{ node: Node; rows: LiveRows } | null> => {
    const dataStore = await getDataStore();
    const [nodes, bits] = await Promise.all([dataStore.getAllActiveNodes(), dataStore.getAllActiveBits()]);
    const node = nodes.find((one) => one.id === id);
    if (node === undefined) return null;
    const inside = new Set(idsInside(id, nodes, bits));
    const chunks = await Promise.all(bits.filter((bit) => inside.has(bit.id)).map((bit) => dataStore.getChunks(bit.id)));
    return { node, rows: { nodes, bits, chunks: chunks.flat() } };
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
