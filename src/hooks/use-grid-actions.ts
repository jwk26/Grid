"use client";

import { useCallback } from "react";
import { getDataStore, type CreateItemOption } from "@/lib/db/datastore";
import type { CreateBit, CreateNode } from "@/lib/db/schema";
import { useMoveToTrash } from "@/hooks/use-move-to-trash";
import type { Bit, Node } from "@/types";

export function useGridActions() {
  const getGridOccupancy = useCallback(async (parentId: string | null): Promise<Set<string>> => {
    const dataStore = await getDataStore();
    return dataStore.getGridOccupancy(parentId);
  }, []);

  const createNode = useCallback(async (data: CreateNode, options?: CreateItemOption): Promise<Node> => {
    const dataStore = await getDataStore();
    return dataStore.createNode(data, options);
  }, []);

  const createBit = useCallback(async (data: CreateBit, options?: CreateItemOption): Promise<Bit> => {
    const dataStore = await getDataStore();
    return dataStore.createBit(data, options);
  }, []);

  const moveToTrash = useMoveToTrash();

  return {
    getGridOccupancy,
    createNode,
    createBit,
    moveToTrash,
  };
}
