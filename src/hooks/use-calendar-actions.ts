"use client";

import { useCallback } from "react";
import { clearStepDate } from "@/hooks/give-step-date";
import { useChunkActions } from "@/hooks/use-chunk-actions";
import { takeNewDue } from "@/hooks/waiting-due";
import { getDataStore } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { useLocaleStore } from "@/stores/locale-store";

const NO_DUE = { deadline: null, deadlineAllDay: false };

/** Clears a date. One that still waits is taken back, or it would come after the clear. */
export function useCalendarActions() {
  const unscheduleNode = useCallback(async (id: string) => {
    takeNewDue(id, NO_DUE);
    const dataStore = await getDataStore();
    await dataStore.updateNode(id, NO_DUE).catch(dropReportedFailure);
  }, []);

  const unscheduleBit = useCallback(async (id: string) => {
    takeNewDue(id, NO_DUE);
    const dataStore = await getDataStore();
    await dataStore.updateBit(id, NO_DUE).catch(dropReportedFailure);
  }, []);

  const { updateChunk, readChunks, readParents } = useChunkActions();
  const unscheduleChunk = useCallback(
    (step: { id: string; parentId: string; title: string }) =>
      clearStepDate(step, { language: useLocaleStore.getState().language, actions: { updateChunk, readChunks, readParents } }),
    [updateChunk, readChunks, readParents],
  );

  return { unscheduleNode, unscheduleBit, unscheduleChunk };
}
