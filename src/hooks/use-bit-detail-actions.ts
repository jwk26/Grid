"use client";

import { useCallback } from "react";
import { getDataStore, type ExtendParentOption, type PullOption, type ReportOption } from "@/lib/db/datastore";
import type { PullInBit, UpdateBit, UpdateNode } from "@/lib/db/schema";
import { placeToName, readAccountAgain, storedDueOf } from "@/hooks/read-account-again";
import { useMoveToTrash } from "@/hooks/use-move-to-trash";
import { dropAnsweredByStep, duesByStep } from "@/hooks/waiting-due";
import { getConnectionMonitor } from "@/lib/db/connection";
import { WriteOfflineError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { sameDue } from "@/lib/utils/deadline-question";
import type { Bit, Chunk, Node } from "@/types";
import { useLocaleStore } from "@/stores/locale-store";

type Task = { bit: Bit; steps: Chunk[]; project: Node | null };
/** `place`: what names its project, when the server may hold it in another one. `isRedated`: its date is a newer one than before the read. */
type TaskAgain = { error: Error } | { error: null; task: Task; place: ReturnType<typeof placeToName<string>>; isRedated: boolean };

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
  const readTask = useCallback(async (id: string): Promise<Task | null> => {
    const dataStore = await getDataStore();
    const [bit, steps] = await Promise.all([dataStore.getBit(id), dataStore.getChunks(id)]);
    if (!bit || bit.deletedAt !== null || bit.archivedAt !== null) return null;
    return { bit, steps, project: (await dataStore.getNode(bit.parentId)) ?? null };
  }, []);

  /** The same, after the account was read again; or why a save that moves the project's deadline too cannot be sent. */
  const readTaskAgain = useCallback(
    async (id: string): Promise<TaskAgain> => {
      const { language } = useLocaleStore.getState();
      if (getConnectionMonitor().isOffline()) {
        reportOfflineWrite(language);
        return { error: markReported(new WriteOfflineError()) };
      }
      dropAnsweredByStep(id);
      const [before, stored] = [await readTask(id), storedDueOf("bit", id)];
      const error = await readAccountAgain(language);
      if (error !== null) return { error };
      const task = await readTask(id);
      if (task === null) return { error: new Error("The task is gone") };
      // One that only went back to what the server held was refused, not chosen; one that a step's date moved here
      // was not chosen either.
      const isRedated = [before?.bit, stored, ...duesByStep(id)].every((due) => !due || !sameDue(due, task.bit));
      return { error: null, task, place: placeToName("bit", task.bit), isRedated };
    },
    [readTask],
  );

  const moveToTrash = useMoveToTrash();

  return { readParent, readTask, readTaskAgain, updateBit, updateNode, moveToTrash };
}
