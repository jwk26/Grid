import type { Due } from "@/lib/utils/deadline-question";

// The date of a task that waits for the account to be read again before it is sent (SPEC Bit Detail Popup, Deadline).
// Not the window's: what acts on the task from its card must wait for it too.

/** `sent`: whether its call went, once that is known. It always comes to an end. */
export type WaitingDue = { due: Due; sent: Promise<boolean> };

export const waitingDues = new Map<string, WaitingDue>();

/** The deadlines that dates of its steps give a task from this tab: no newer choices of the task's own date. */
const byStep = new Map<string, { due: Due; isAnswered: boolean }[]>();

/** A step's date that moves its task too is sent; what it returns is called with the answer. */
export function addDueByStep(taskId: string, due: Due): () => void {
  const mine = { due, isAnswered: false };
  byStep.set(taskId, [...(byStep.get(taskId) ?? []), mine]);
  return () => void (mine.isAnswered = true);
}

/** From here on only what has no answer yet, or is sent later, counts: the task shows the others already. */
export function dropAnsweredByStep(taskId: string): void {
  byStep.set(taskId, (byStep.get(taskId) ?? []).filter(({ isAnswered }) => !isAnswered));
}

export const duesByStep = (taskId: string): Due[] => (byStep.get(taskId) ?? []).map(({ due }) => due);

/** Once no date of it waits any more: whether the last one went. */
export async function afterWaitingDue(id: string): Promise<boolean> {
  let isSent = true;
  for (let save = waitingDues.get(id); save !== undefined; save = waitingDues.get(id)) isSent = await save.sent;
  return isSent;
}
