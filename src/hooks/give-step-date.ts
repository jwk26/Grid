import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showToast } from "@/lib/feedback/toast";
import type { useChunkActions } from "@/hooks/use-chunk-actions";
import { addDueByStep, duesByStep } from "@/hooks/waiting-due";
import type { Language } from "@/lib/locale/language";
import { stepQueue, type StepChoice, type StepDate } from "@/lib/step-queue";
import { sameDue, type Due } from "@/lib/utils/deadline-question";

/** Told already, or kept, or not known: a caller adds nothing. */
export const isSilent = (error: unknown): boolean =>
  error instanceof WriteOfflineError || isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false);

type Actions = Pick<ReturnType<typeof useChunkActions>, "updateChunk" | "readChunks" | "readParents">;

/** Whether the task's deadline is the one that the question showed, or one that a step's date gave it from this tab. */
export const isAgreedDue = (taskId: string, agreed: Due, now: Due): boolean => [agreed, ...duesByStep(taskId)].some((known) => sameDue(known, now));

/**
 * Hands a step's date to the queue of its task, which sends it with its place once no row is held: the one way for the
 * task window and the Calendar. `agreed`: the task's deadline by which the user agreed that it moves too; not when it
 * has moved otherwise by then, or it would go back.
 */
export function giveStepDate(
  mark: StepChoice,
  { bitId, due, agreed, language, actions, ...rest }: { bitId: string; agreed: Due | null; language: Language; actions: Actions } & Pick<StepDate, "due" | "takesPlace" | "check" | "onEnd">,
): void {
  let task: Due | null = null;
  stepQueue(bitId).give(mark, {
    ...rest,
    due,
    read: async () => {
      task = (await actions.readParents(bitId))?.task ?? null;
      return task === null ? [] : actions.readChunks(bitId);
    },
    write: async (place) => {
      const extendParent = agreed !== null && task !== null && isAgreedDue(bitId, agreed, task);
      const onAnswered = extendParent ? addDueByStep(bitId, due) : null;
      const options = { report: false, language, ...(extendParent ? { extendParent } : {}), ...(place ? { place } : {}) } as const;
      try {
        await actions.updateChunk(mark.stepId, { time: due.deadline, timeAllDay: due.deadlineAllDay }, options);
      } finally {
        onAnswered?.();
      }
    },
  });
}

/** Clears a step's date: what waits for the step is taken back with it, and a later answer to what was sent says nothing. */
export function clearStepDate({ id, parentId, title }: { id: string; parentId: string; title: string }, rest: { language: Language; actions: Actions }): void {
  const queue = stepQueue(parentId);
  const mark = queue.choose(id);
  giveStepDate(mark, {
    ...rest,
    bitId: parentId,
    due: { deadline: null, deadlineAllDay: false },
    takesPlace: false,
    agreed: null,
    onEnd: (error) => {
      if (error !== null && !isSilent(error) && queue.isNewest(mark)) showToast(toastCopy.rolledBackDeadline, title);
    },
  });
}
