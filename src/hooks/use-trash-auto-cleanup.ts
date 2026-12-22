"use client";

import { useEffect, useEffectEvent } from "react";
import { getDataStore } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export function useTrashAutoCleanup(): void {
  const runCleanup = useEffectEvent(async () => {
    const dataStore = await getDataStore();
    // Nothing to tell when the account was left before the answer.
    await dataStore.cleanupExpiredTrash().catch(dropReportedFailure);
  });

  useEffect(() => {
    void runCleanup();

    const intervalId = window.setInterval(() => {
      void runCleanup();
    }, CLEANUP_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, []);
}
