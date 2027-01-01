"use client";

import { useCallback } from "react";
import { getDataStore, type ExtendParentOption, type PlaceOption, type ReportOption } from "@/lib/db/datastore";
import type { CreateChunk } from "@/lib/db/schema";
import type { Bit, Chunk, Node } from "@/types";

export function useChunkActions() {
  const createChunk = useCallback(async (data: CreateChunk, options?: ReportOption): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.createChunk(data, options);
  }, []);

  const updateChunk = useCallback(async (id: string, data: Partial<Chunk>, options?: ExtendParentOption & ReportOption & PlaceOption): Promise<void> => {
    const dataStore = await getDataStore();
    await (options ? dataStore.updateChunk(id, data, options) : dataStore.updateChunk(id, data));
  }, []);

  const reorderChunks = useCallback(async (bitId: string, chunkIds: readonly string[], options?: ReportOption): Promise<void> => {
    const dataStore = await getDataStore();
    await (options ? dataStore.reorderChunks(bitId, chunkIds, options) : dataStore.reorderChunks(bitId, chunkIds));
  }, []);

  const deleteChunk = useCallback(async (id: string): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.deleteChunk(id);
  }, []);

  /** The Bit's steps as the account holds them now, in their order. */
  const readChunks = useCallback(async (bitId: string): Promise<Chunk[]> => {
    const dataStore = await getDataStore();
    return dataStore.getChunks(bitId);
  }, []);

  /** The Bit and its project as the account holds them now; `null` once one is gone. */
  const readParents = useCallback(async (bitId: string): Promise<{ task: Bit; project: Node } | null> => {
    const dataStore = await getDataStore();
    const task = await dataStore.getBit(bitId);
    if (!task || task.deletedAt !== null || task.archivedAt !== null) return null;
    const project = await dataStore.getNode(task.parentId);
    return project ? { task, project } : null;
  }, []);

  return { readChunks, readParents, createChunk, updateChunk, reorderChunks, deleteChunk };
}
