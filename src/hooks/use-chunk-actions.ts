"use client";

import { useCallback } from "react";
import { getDataStore, type ReportOption } from "@/lib/db/datastore";
import type { CreateChunk } from "@/lib/db/schema";
import type { Chunk } from "@/types";

export function useChunkActions() {
  const createChunk = useCallback(async (data: CreateChunk, options?: ReportOption): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.createChunk(data, options);
  }, []);

  const updateChunk = useCallback(async (id: string, data: Partial<Chunk>): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.updateChunk(id, data);
  }, []);

  const reorderChunks = useCallback(async (bitId: string, chunkIds: readonly string[]): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.reorderChunks(bitId, chunkIds);
  }, []);

  const deleteChunk = useCallback(async (id: string): Promise<void> => {
    const dataStore = await getDataStore();
    await dataStore.deleteChunk(id);
  }, []);

  /** The Bit's steps as the account holds them now, by id. */
  const readChunkIds = useCallback(async (bitId: string): Promise<string[]> => {
    const dataStore = await getDataStore();
    return (await dataStore.getChunks(bitId)).map(({ id }) => id);
  }, []);

  return { readChunkIds, createChunk, updateChunk, reorderChunks, deleteChunk };
}
