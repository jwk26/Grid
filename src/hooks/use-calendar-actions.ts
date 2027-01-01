"use client";

import { useCallback } from "react";
import { takeNewDue } from "@/hooks/waiting-due";
import { getDataStore } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { stepQueue } from "@/lib/step-queue";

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

  const unscheduleChunk = useCallback(async ({ id, parentId }: { id: string; parentId: string }) => {
    stepQueue(parentId).takeBack(id);
    const dataStore = await getDataStore();
    await dataStore.updateChunk(id, { time: null }).catch(dropReportedFailure);
  }, []);

  return { unscheduleNode, unscheduleBit, unscheduleChunk };
}
