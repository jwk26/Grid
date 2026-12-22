"use client";

import { create } from "zustand";
import { promoteFailedRow } from "@/lib/copy/feedback";
import { getDataStore } from "@/lib/db/datastore";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showToastIn } from "@/lib/feedback/toast";
import { useLocaleStore } from "@/stores/locale-store";

// The one owner of Promote to Node (SPEC §Item menus and Grid keyboard, "Promote to Node"; D1). Its busy
// state belongs to the Bit, not to the card or window that started it: the Bit stays busy on every
// surface until the answer, also after its Grid was left and opened again, so it is never sent twice.

const usePromoting = create<{ ids: ReadonlySet<string> }>(() => ({ ids: new Set() }));

const setBusy = (bitId: string, busy: boolean) =>
  usePromoting.setState(({ ids }) => {
    const next = new Set(ids);
    if (busy) next.add(bitId);
    else next.delete(bitId);
    return { ids: next };
  });

/** Whether the Bit waits for the answer to its promotion. */
export const useIsPromoting = (bitId: string | null): boolean =>
  usePromoting(({ ids }) => bitId !== null && ids.has(bitId));

export const isPromoting = (bitId: string): boolean => usePromoting.getState().ids.has(bitId);

/**
 * Promotes the Bit in its cell. `true` once it is a Node; `false` when it is not, or when that is not
 * known, which is told to nobody: the refetch shows which it is.
 */
export async function promoteBit({ id, title }: { id: string; title: string }): Promise<boolean> {
  if (isPromoting(id)) return false;
  setBusy(id, true);
  try {
    await (await getDataStore()).promoteBitToNode(id);
    return true;
  } catch (error) {
    if (error instanceof WriteOutcomeUnknownError && error.kept !== false) return error.kept === true;
    if (error instanceof WriteOfflineError || isReportedFailure(error)) return false;
    const { language } = useLocaleStore.getState();
    showToastIn(language, promoteFailedRow(language), title);
    return false;
  } finally {
    setBusy(id, false);
  }
}
