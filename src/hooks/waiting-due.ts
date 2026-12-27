import type { Due } from "@/lib/utils/deadline-question";

// The date of a task that waits for the account to be read again before it is sent (SPEC Bit Detail Popup, Deadline).
// Not the window's: what acts on the task from its card must wait for it too.

/** `sent`: whether its call went, once that is known. It always comes to an end. */
export type WaitingDue = { due: Due; sent: Promise<boolean> };

export const waitingDues = new Map<string, WaitingDue>();

/** Once no date of it waits any more: whether the last one went. */
export async function afterWaitingDue(id: string): Promise<boolean> {
  let isSent = true;
  for (let save = waitingDues.get(id); save !== undefined; save = waitingDues.get(id)) isSent = await save.sent;
  return isSent;
}
