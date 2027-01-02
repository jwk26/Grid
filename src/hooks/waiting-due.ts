import type { Due } from "@/lib/utils/deadline-question";

// The date of a task that waits for the account to be read again before it is sent (SPEC Bit Detail Popup, Deadline).
// Not the window's: what acts on the task from its card must wait for it too.

/** `sent`: whether its call went, once that is known. It always comes to an end. */
export type WaitingDue = { due: Due; sent: Promise<boolean> };

export const waitingDues = new Map<string, WaitingDue>();

// What a task shows from a yes on the Calendar to the answer, which reads the account again before it is sent.
let shownTasks: ReadonlyMap<string, Due> = new Map();
const listeners = new Set<() => void>();
export const getShownTasks = (): ReadonlyMap<string, Due> => shownTasks;
export const subscribeShownTasks = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
function setShown(change: (next: Map<string, Due>) => void): void {
  const next = new Map(shownTasks);
  change(next);
  shownTasks = next;
  for (const listener of [...listeners]) listener();
}
export const showTask = (id: string, due: Due): void => setShown((next) => next.set(id, due));
/** Ends what that very date shows, not a newer one. */
export function unshowTask(id: string, due: Due): void {
  if (shownTasks.get(id) === due) setShown((next) => next.delete(id));
}
/** What waits is not wanted any more: it is not sent, and shows no more on the Calendar. */
export function dropWaitingDue(id: string): void {
  waitingDues.delete(id);
  if (shownTasks.has(id)) setShown((next) => next.delete(id));
}

/**
 * The newest deadline sent for each project and task, by the task window or the Calendar: the refusal of an older one is
 * no longer of use.
 */
export const newestDues = new Map<string, Due>();
/** A newer one was chosen, or the deadline cleared. */
export function takeNewDue(id: string, due: Due): void {
  dropWaitingDue(id);
  newestDues.set(id, due);
}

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
