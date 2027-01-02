import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showToast } from "@/lib/feedback/toast";
import type { useChunkActions } from "@/hooks/use-chunk-actions";
import { whileClearing } from "@/hooks/read-account-again";
import { addDueByStep, duesByStep } from "@/hooks/waiting-due";
import type { Language } from "@/lib/locale/language";
import { stepQueue, type StepChoice, type StepDate } from "@/lib/step-queue";
import { sameDue, type Due } from "@/lib/utils/deadline-question";

/** No answer came, but the account shows that it was saved. */
export const isKept = (error: unknown): boolean => error instanceof WriteOutcomeUnknownError && error.kept === true;

/** Told already, or kept, or not known: a caller adds nothing. */
export const isSilent = (error: unknown): boolean =>
  error instanceof WriteOfflineError || isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false);

const NO_DUE: Due = { deadline: null, deadlineAllDay: false };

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

/**
 * Clears a step's date: what waits for the step is taken back with it, and a later answer to what was sent says nothing.
 * `onCleared`: the server has confirmed it, with what it took from the step. Without a date nothing is sent or said.
 */
export function clearStepDate(
  mark: StepChoice,
  { onCleared, actions, ...rest }: { bitId: string; language: Language; actions: Actions; onCleared: (before: { title: string; due: Due }) => void },
): void {
  let title = "";
  let before: Due | null = null;
  giveStepDate(mark, {
    ...rest,
    actions: {
      ...actions,
      readChunks: async (bitId) => {
        const steps = await actions.readChunks(bitId);
        title = steps.find(({ id }) => id === mark.stepId)?.title ?? title;
        return steps;
      },
      updateChunk: async (...args) => {
        const { error, taken } = await whileClearing("chunks", mark.stepId, () => actions.updateChunk(...args));
        before = taken;
        if (error !== null) throw error;
      },
    },
    due: { ...NO_DUE },
    takesPlace: false,
    agreed: null,
    onEnd: (error) => {
      if (error === null || isKept(error)) return before === null ? undefined : onCleared({ title, due: before });
      if (!isSilent(error) && stepQueue(rest.bitId).isNewest(mark)) showToast(toastCopy.rolledBackDeadline, title);
    },
  });
}
