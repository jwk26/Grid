"use client";

import { isSameDay } from "date-fns";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { dueOf, type StepDue } from "@/components/bit-detail/step-date";
import { useChunkActions } from "@/hooks/use-chunk-actions";
import { useDeadlineQuestion } from "@/hooks/use-deadline-question";
import { useNow } from "@/hooks/use-now";
import { addDueByStep, duesByStep } from "@/hooks/waiting-due";
import { toastCopy } from "@/lib/copy/feedback";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { isQuestionOpen } from "@/lib/dialog-layer";
import { showToast } from "@/lib/feedback/toast";
import { isFocusFree } from "@/lib/grid-stop";
import { formatDay, formatTime, renderDateTime } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import { stepQueue, type StepChoice } from "@/lib/step-queue";
import { judgeStep, sameDue, type Due } from "@/lib/utils/deadline-question";
import type { Bit, Chunk, Node } from "@/types";

type Parents = { task: Bit; project: Node | null };
type Choice = StepDue & { stepId: string; mark: StepChoice };

/** A date that was not saved. `read`: the parents that the server's refusal showed; `seen`: what the window had then. */
type Refused = { stepId: string; due: Due; read: Parents | null; seen: Parents };

/** Whether these hold the same two deadlines. */
const isSameNews = (a: Parents, b: Parents) =>
  sameDue(a.task, b.task) && (a.project === null || b.project === null ? a.project === b.project : sameDue(a.project, b.project));

/** Why a date past the project's deadline was not saved; on the same day with the time that decides. */
function pastProjectLine(due: Due, { deadline, deadlineAllDay }: Node, now: number, language: Language): string {
  const copy = pickCopy(TASK_WINDOW_COPY, language);
  if (deadline === null || due.deadline === null || !isSameDay(due.deadline, deadline)) return copy.pastProject;
  const time = deadlineAllDay ? pickCopy(ITEM_WINDOW_COPY, language).allDay : formatTime(deadline, language);
  const date = renderDateTime(language, formatDay(deadline, now, language), time);
  return fill(copy.pastProjectTime, { 날짜: date, date });
}

/**
 * The dates of a task's steps (SPEC Bit Detail Popup, "A step's date and time"): what is typed, what is asked, what is
 * asked to be saved, and where the focus goes. When a date goes, and with which place, is `stepQueue`'s.
 */
export function useStepDates({
  task,
  project,
  chunks,
  language,
  viewportRef,
  pressOver,
}: Parents & {
  chunks: readonly Chunk[];
  language: Language;
  viewportRef: RefObject<HTMLElement | null>;
  pressOver: () => Promise<void>;
}) {
  const bitId = task.id;
  const queue = stepQueue(bitId);
  const { updateChunk, readChunks, readParents } = useChunkActions();
  /** What a step shows that is not chosen yet: typed or asked about. */
  const [drafts, setDrafts] = useState<Readonly<Record<string, Due>>>({});
  /** And from the choice to the answer, also when that was made in this window before it was opened again. */
  const shown = useSyncExternalStore(queue.subscribe, queue.getShown, queue.getShown);
  const [refused, setRefused] = useState<Refused | null>(null);
  const now = useNow([]);
  // The news has come: from here on the window's own deadlines say whether it still holds.
  if (refused !== null && refused.read !== null && !isSameNews(refused.seen, { task, project })) setRefused({ ...refused, read: null });
  const typing = useRef<{ stepId: string; due: Due } | null>(null);
  /** Steps that are being deleted here. */
  const deleting = useRef(new Set<string>());
  const isOpen = useRef(false);
  const holds = useRef(new Map<string, () => void>());
  /** Where the list stood when the choice was drawn. */
  const seenAt = useRef(0);
  /** Gets the focus in the next drawing without a question. */
  const focusNext = useRef<{ stepId: string; part: "date" | "time"; /** Its answer came later: the user may have scrolled. */ isLate?: boolean } | null>(null);

  const question = useDeadlineQuestion<Choice, Parents>({
    parents: { task, project },
    judge: ({ due }, parents) => judgeStep(due, parents),
    onSettled: (choice, judgement) => (judgement === "fits" ? save(choice) : refuse(choice)),
  });
  const isAsking = question.asked !== null;

  /** `isOn`: the steps wait with their places, until it ends or the window closes. */
  function hold(what: string, isOn: boolean) {
    const now = holds.current.get(what);
    if (isOn && now === undefined) holds.current.set(what, queue.hold());
    if (!isOn && now !== undefined) {
      holds.current.delete(what);
      now();
    }
  }
  const holdQuestion = useEffectEvent((isOn: boolean) => hold("question", isOn));
  const isAskingNow = useRef(false);
  useEffect(() => {
    isAskingNow.current = isAsking;
  }, [isAsking]);
  // In every drawing: a question can be over before it was drawn.
  useEffect(() => holdQuestion(isAsking));
  // Its step was deleted in another tab.
  if (question.asked !== null && !chunks.some(({ id }) => id === question.asked?.choice.stepId)) question.close();

  const isThere = (stepId: string) => chunks.some(({ id }) => id === stepId) && !deleting.current.has(stepId);
  const titleOf = (stepId: string) => chunks.find(({ id }) => id === stepId)?.title ?? "";
  const dropDraft = (stepId: string) =>
    setDrafts((now) => (stepId in now ? Object.fromEntries(Object.entries(now).filter(([id]) => id !== stepId)) : now));
  /** The stored date was chosen again: nothing is to be saved any more. */
  function takeBack(stepId: string) {
    queue.takeBack(stepId);
    dropDraft(stepId);
  }

  /** The focus is on a step's date or time, on its `×` or in a small window of it, or on nothing. */
  function isOnDate(stepId: string): boolean {
    const at = document.activeElement;
    if (at?.closest('[data-slot="popover-content"]')) return holds.current.has(`step:${stepId}`);
    return isFocusFree() || (at?.matches('[data-due], [data-slot="deadline-clear"]') === true && at.closest<HTMLElement>("[data-step-row]")?.dataset.stepRow === stepId);
  }
  /** The user is still where the choice was drawn. */
  const see = () => void (seenAt.current = viewportRef.current?.scrollTop ?? 0);
  const isStill = () => Math.abs((viewportRef.current?.scrollTop ?? 0) - seenAt.current) <= 1;

  /** It cannot be saved: a line under the step says why. `read`: by newer deadlines than the window's. */
  function refuse({ stepId, due, part }: Choice, read: Parents | null = null, isLate = false) {
    dropDraft(stepId);
    setRefused({ stepId, due, read, seen: { task, project } });
    focusNext.current ??= { stepId, part, isLate };
  }

  /** As the deadlines are now: one that moved out of the way hides it. */
  function refusedLine(stepId: string): string | null {
    if (refused === null || refused.stepId !== stepId) return null;
    const parents = refused.read ?? { task, project };
    if (parents.project === null || judgeStep(refused.due, parents) !== "refuse") return null;
    return pastProjectLine(refused.due, parents.project, now, language);
  }

  /**
   * Hands a date to the queue, which sends it with its place once no row is held. `agreed`: the parents by which the
   * user agreed that the task's deadline moves too; not when it has moved otherwise by then, or it would go back.
   */
  function give({ stepId, due, mark, isClear }: Choice, agreed: Parents | null, onEnd: (error: unknown) => void) {
    let task: Bit | null = null;
    queue.give(mark, {
      due,
      takesPlace: !isClear,
      read: async () => {
        task = (await readParents(bitId))?.task ?? null;
        return task === null ? [] : readChunks(bitId);
      },
      write: async (place) => {
        const now = task;
        const extendParent = agreed !== null && now !== null && [agreed.task, ...duesByStep(bitId)].some((known) => sameDue(known, now));
        const onAnswered = extendParent ? addDueByStep(bitId, due) : null;
        const options = { report: false, language, ...(extendParent ? { extendParent } : {}), ...(place ? { place } : {}) } as const;
        try {
          await updateChunk(stepId, { time: due.deadline, timeAllDay: due.deadlineAllDay }, options);
        } finally {
          onAnswered?.();
        }
      },
      onEnd,
    });
  }

  function save(choice: Choice, agreed: Parents | null = null) {
    const { stepId, part, isClear } = choice;
    const title = titleOf(stepId);
    // From here on the queue says what the step shows.
    dropDraft(stepId);
    give(choice, agreed, (error) => {
      if (error === null) return;
      // What is not saved takes its button with it, and the focus that was there.
      if (isOnDate(stepId)) focusNext.current = { stepId, part: isClear ? part : "time", isLate: true };
      void handleRefusal(error, choice, title);
    });
  }

  async function handleRefusal(error: unknown, choice: Choice, title: string) {
    if (error instanceof WriteOfflineError || isReportedFailure(error)) return;
    // It may be saved: the steps show what the account has.
    if (error instanceof WriteOutcomeUnknownError && error.kept !== false) return;
    // The refusal of an older choice is no longer of use.
    const isReplaced = () => !queue.isNewest(choice.mark) || typing.current?.stepId === choice.stepId;
    if (error instanceof WriteRejectedError && error.rejection.code === "deadline_exceeds_parent") {
      // Another tab moved a deadline. It is asked with the new one, and never sent again by itself.
      const parents = await readParents(bitId);
      if (isReplaced()) return;
      // Nor is it asked in place of a newer question.
      const judgement = parents === null || isAskingNow.current ? "fits" : judgeStep(choice.due, parents);
      // Nor over a question of the window's own.
      if (isOpen.current && parents !== null && judgement === "ask" && !isQuestionOpen()) return ask(choice, parents);
      if (isOpen.current && parents !== null && judgement === "refuse") return refuse(choice, parents, true);
    }
    if (!isReplaced()) showToast(toastCopy.rolledBackDeadline, title);
  }

  function ask(choice: Choice, read: Parents | null = null) {
    hold("question", true);
    setDrafts((now) => ({ ...now, [choice.stepId]: choice.due }));
    question.ask(choice, read);
  }

  /** A finished choice. One later than the task's deadline is asked about before anything is sent. */
  function decide(choice: Choice) {
    const { stepId, due } = choice;
    setRefused(null);
    const other = question.asked?.choice;
    question.close();
    // A question about another step that came meanwhile goes unanswered: its date is not saved.
    if (other !== undefined && other.stepId !== stepId) {
      dropDraft(other.stepId);
      showToast(toastCopy.rolledBackDeadline, titleOf(other.stepId));
    }
    const judgement = judgeStep(due, { task, project });
    if (judgement === "refuse") return refuse(choice);
    if (judgement === "ask") return ask(choice);
    save(choice);
  }

  function choose(stepId: string, choice: StepDue) {
    typing.current = null;
    if (!isThere(stepId)) return;
    see();
    // After a day a time can follow.
    focusNext.current = { stepId, part: choice.isClear ? choice.part : "time" };
    if (sameDue(choice.due, dueOf(chunks.find(({ id }) => id === stepId)!))) return takeBack(stepId);
    decide({ ...choice, stepId, mark: queue.choose(stepId) });
  }
  function type(stepId: string, due: Due) {
    typing.current = { stepId, due };
    setDrafts((now) => ({ ...now, [stepId]: due }));
  }
  /** The small window for a time closed; the press that closed it may choose or delete something first. */
  async function finishTime(stepId: string) {
    const typed = typing.current;
    if (typed === null || typed.stepId !== stepId) return;
    // From here on it is chosen: a move by hand after this wins.
    const mark = queue.choose(stepId);
    const release = queue.hold();
    see();
    await pressOver();
    // Closed meanwhile, the window has saved it itself.
    decideNow.current(typed, mark);
    release();
  }
  function decideTyped(typed: { stepId: string; due: Due }, mark: StepChoice) {
    // Chosen anew meanwhile, or gone with the window, which saved it.
    if (typing.current !== typed) return;
    typing.current = null;
    const { stepId, due } = typed;
    const step = chunks.find(({ id }) => id === stepId);
    if (step === undefined || !isThere(stepId)) return dropDraft(stepId);
    if (sameDue(due, dueOf(step))) return takeBack(stepId);
    decide({ due, stepId, mark, part: "time", isClear: due.deadlineAllDay });
  }
  /** Judged by the steps and the deadlines as they are by then. */
  const decideNow = useRef(decideTyped);
  useEffect(() => {
    decideNow.current = decideTyped;
  });

  /** The question goes as it is answered. */
  function answer(isExtended: boolean) {
    const asked = question.asked;
    question.close();
    if (asked === null) return;
    const { choice } = asked;
    see();
    focusNext.current = { stepId: choice.stepId, part: isExtended ? "time" : choice.part };
    if (isExtended && isThere(choice.stepId)) save(choice, asked.parents);
    else dropDraft(choice.stepId);
  }

  // Not in the drawing itself: a question that goes holds the focus until its own effects have ended.
  useEffect(() => {
    const next = focusNext.current;
    if (next === null || isAsking) return;
    focusNext.current = null;
    // Not at once: the library draws a new button again as it finds the anchor of its small window.
    setTimeout(() => {
      const row = viewportRef.current?.querySelector<HTMLElement>(`[data-step-row="${next.stepId}"]`);
      // A finished step without a date has no button for one.
      const find = (part: string) => row?.querySelector<HTMLElement>(part) ?? null;
      const target = find(`[data-due="${next.part}"]`) ?? find('[data-due="date"]') ?? find('[data-slot="title-rest"]');
      // Another question has the keys.
      if (isQuestionOpen()) return;
      // The user may have gone elsewhere, to the next step's field or this one's title.
      const at = document.activeElement;
      const isHere = isFocusFree() || (at?.matches("[data-due]") && row?.contains(at)) || at?.closest('[data-state="closed"]:is([data-slot="popover-content"], [data-slot="alert-dialog-content"])');
      if (!isHere) return;
      target?.focus({ preventScroll: true });
      if (next.isLate && !isStill()) return;
      row?.scrollIntoView?.({ block: "nearest" });
      see();
    });
  });

  // The window closed with a time in its open small window: it is saved, unless what it was for is gone.
  const flush = useEffectEvent(() => {
    const typed = typing.current;
    typing.current = null;
    if (typed === null || deleting.current.has(typed.stepId)) return;
    const { stepId, due } = typed;
    const step = chunks.find(({ id }) => id === stepId);
    if (step === undefined) return;
    if (sameDue(due, dueOf(step))) return queue.takeBack(stepId);
    give({ stepId, due, mark: queue.choose(stepId), part: "time", isClear: due.deadlineAllDay }, null, (error) => {
      // Nobody is left to ask, so a toast tells any refusal.
      const isTold = error === null || error instanceof WriteOfflineError || isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false);
      if (!isTold) showToast(toastCopy.rolledBackDeadline, step.title);
    });
  });
  useEffect(() => {
    isOpen.current = true;
    const held = holds.current;
    return () => {
      isOpen.current = false;
      flush();
      for (const release of held.values()) release();
      held.clear();
    };
  }, []);

  return {
    queue,
    hold,
    asked: question.asked && { ...question.asked, title: titleOf(question.asked.choice.stepId) },
    answer,
    isStill,
    see,
    markDeleting: (stepId: string, isOn: boolean) => void (isOn ? deleting.current.add(stepId) : deleting.current.delete(stepId)),
    stepProps: (step: Chunk) => ({
      due: drafts[step.id] ?? shown.get(step.id) ?? dueOf(step),
      refusedLine: refusedLine(step.id),
      onChoose: (choice: StepDue) => choose(step.id, choice),
      onTypeTime: (due: Due) => type(step.id, due),
      onTimeDone: () => void finishTime(step.id),
      onHold: (isOn: boolean) => hold(`step:${step.id}`, isOn),
    }),
  };
}
