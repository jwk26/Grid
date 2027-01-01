import { getSessionController } from "@/lib/auth/session";
import { getConnectionMonitor } from "@/lib/db/connection";
import { WriteOfflineError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import type { Language } from "@/lib/locale/language";
import type { Due } from "@/lib/utils/deadline-question";

// What a save that moves its project's deadline needs to know first, in an edit window and in the task window
// (SPEC Editing; Bit Detail Popup, Deadline).

type Kind = "node" | "bit";

/** Offline nothing is read or sent: told here, and what a save ends with. `null` while there is a connection. */
export function whyOffline(language: Language): Error | null {
  if (!getConnectionMonitor().isOffline()) return null;
  reportOfflineWrite(language);
  return markReported(new WriteOfflineError());
}

/** Reads the account again. `null`: it is known now. Otherwise why nothing can be sent. */
export async function readAccountAgain(language: Language): Promise<Error | null> {
  const { store: account } = getSessionController();
  const epoch = account.getEpoch();
  const read = await account.refetch();
  // Nobody of this account is left to tell.
  if (account.getEpoch() !== epoch) return markReported(new Error("The account was left before the answer"));
  if (read === "applied") return null;
  // The account's own screen tells it.
  if (read === "rejected") return markReported(new Error("The account was refused"));
  return whyOffline(language) ?? new Error("The account could not be read again");
}

/** The item as the server holds it, without what this tab still waits for. */
function storedRow(kind: Kind, id: string) {
  const { nodes, bits } = getSessionController().store.getBase();
  return (kind === "node" ? nodes : bits).get(id);
}

/**
 * The project and the cell to name in a save that moves that project's deadline. Nothing when the server holds the item
 * there: it can still hold another one, when a move shown here is refused after all.
 */
export function placeToName<Parent extends string | null>(
  kind: Kind,
  { id, parentId, x, y }: { id: string; parentId: Parent; x: number; y: number },
): { parentId?: Parent; x?: number; y?: number } {
  return storedRow(kind, id)?.parentId === parentId ? {} : { parentId, x, y };
}

/**
 * Sends a clear. What it took: the last date that the server held until then. What shows can be one on its way, which the
 * server may still refuse.
 */
export async function whileClearing(table: "nodes" | "bits" | "chunks", id: string, send: () => Promise<void>): Promise<{ error: unknown; taken: Due | null }> {
  const { store } = getSessionController();
  let taken: Due | null = null;
  const note = () => {
    const row = store.getBase()[table].get(id);
    if (row === undefined) return;
    const due = "time" in row ? { deadline: row.time, deadlineAllDay: row.timeAllDay } : { deadline: row.deadline, deadlineAllDay: row.deadlineAllDay };
    if (due.deadline !== null) taken = due;
  };
  note();
  const unsubscribe = store.subscribe(note);
  const error = await send().then(
    () => null,
    (refusal: unknown) => refusal,
  );
  unsubscribe();
  return { error, taken };
}

/** The item's date as the server holds it. */
export function storedDueOf(kind: Kind, id: string): Due | null {
  const row = storedRow(kind, id);
  return row === undefined ? null : { deadline: row.deadline, deadlineAllDay: row.deadlineAllDay };
}
