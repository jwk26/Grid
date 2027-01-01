"use client";

import type { DragEndEvent, DragOverEvent } from "@dnd-kit/core";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { PullRequest } from "@/components/shared/pull-window";
import { giveStepDate, isAgreedDue } from "@/hooks/give-step-date";
import { readAccountAgain, whyOffline } from "@/hooks/read-account-again";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { useCalendarData } from "@/hooks/use-calendar-data";
import { useCardSensors } from "@/hooks/use-card-sensors";
import { useChunkActions } from "@/hooks/use-chunk-actions";
import { useDeadlineQuestion, type Judgement } from "@/hooks/use-deadline-question";
import { useNodeActions } from "@/hooks/use-node-actions";
import { isPromoting } from "@/hooks/use-promote-bit";
import { addDueByStep, afterWaitingDue, dropAnsweredByStep, dropWaitingDue, getShownTasks, newestDues, showTask, takeNewDue, unshowTask, waitingDues, type WaitingDue } from "@/hooks/waiting-due";
import { isCalendarDropData, isDraggedFromDay } from "@/lib/calendar-dnd";
import { focusCalendarItem, type CalendarPlace } from "@/lib/calendar-focus";
import { stepPastProjectRow, toastCopy } from "@/lib/copy/feedback";
import { getDataStore } from "@/lib/db/datastore";
import { DeadlineConflictError, WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { dropReportedFailure, isReportedFailure } from "@/lib/db/write-failure";
import { isDialogLayerOpen, isDragActive, isQuestionOpen } from "@/lib/dialog-layer";
import { tellDeadlineFailure } from "@/lib/feedback/deadline-failure";
import { showToast, showToastIn } from "@/lib/feedback/toast";
import { isFocusFree } from "@/lib/grid-stop";
import { swallowSecondPress } from "@/lib/press";
import { getShownSteps, stepQueue, type StepChoice } from "@/lib/step-queue";
import { calendarDrop, type CalendarDropItem } from "@/lib/utils/calendar-drop";
import { calendarRows, type CalendarRows } from "@/lib/utils/calendar-list";
import { isLaterThanParent, judgeStep, type Due } from "@/lib/utils/deadline-question";
import { listPull, pullOf, type PullRow } from "@/lib/utils/pull-deadlines";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Node } from "@/types";

type SetDue = { deadline: number; deadlineAllDay: boolean };
/** A day that an item was let go on. `pulled`: what the user chose to move along, once that was answered. */
type Choice = CalendarDropItem & { title: string; due: SetDue; place: CalendarPlace; /** Of a step. */ step: { taskId: string; mark: StepChoice } | null; pulled?: readonly PullRow[] };
/** The parent and its deadline as the question showed them when the user agreed that it moves too. */
type Agreed = Due & { id: string };
type PullAsked = { choice: Choice; agreed: Agreed | null; request: PullRequest };

const readRows = async (): Promise<CalendarRows> => calendarRows(await (await getDataStore()).getCalendarItems());
const languageNow = () => useLocaleStore.getState().language;

const itemOf = ({ id, type }: CalendarDropItem, rows: CalendarRows) => (type === "node" ? rows.nodes : type === "bit" ? rows.bits : rows.chunks).find((row) => row.id === id);
/** What holds the item's date; a project is not held to its parent's by a drop. */
function parentOf(choice: Choice, rows: CalendarRows): Node | Bit | null {
  const parentId = itemOf(choice, rows)?.parentId;
  if (choice.type === "node" || parentId === undefined) return null;
  return (choice.type === "bit" ? rows.nodes : rows.bits).find(({ id }) => id === parentId) ?? null;
}
function judge(choice: Choice, rows: CalendarRows): Judgement {
  // One that has gone is not judged: its question goes unanswered.
  if (itemOf(choice, rows) === undefined) return "ask";
  const parent = parentOf(choice, rows);
  if (parent === null) return "fits";
  if (choice.type === "bit") return isLaterThanParent(choice.due, parent) ? "ask" : "fits";
  return judgeStep(choice.due, { task: parent, project: rows.nodes.find(({ id }) => id === parent.parentId) ?? null });
}
const isAgreed = (agreed: Agreed | null, parent: Agreed): boolean => agreed !== null && agreed.id === parent.id && isAgreedDue(parent.id, agreed, parent);

/** Told already, or kept, or not known. */
const isSilent = (error: unknown) => error instanceof WriteOfflineError || isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false);
const isPastParent = (error: unknown) =>
  error instanceof DeadlineConflictError || (error instanceof WriteRejectedError && error.rejection.code === "deadline_exceeds_parent");

function sayPastProject(title: string) {
  const language = languageNow();
  showToastIn(language, stepPastProjectRow(language), title);
}

/** Where the last press was let go; the library's own measure has the scrolling in it. */
function useLastRelease() {
  const release = useRef<{ clientX: number; clientY: number } | null>(null);
  useEffect(() => {
    const until = new AbortController();
    const during = { capture: true, passive: true, signal: until.signal };
    const note = ({ clientX, clientY }: { clientX: number; clientY: number }) => void (release.current = { clientX, clientY });
    window.addEventListener("pointerup", note, during);
    window.addEventListener("touchend", ({ changedTouches }) => changedTouches[0] && note(changedTouches[0]), during);
    return () => until.abort();
  }, []);
  return release;
}

/**
 * The one owner of a drop on the Calendar (SPEC Calendar, What a drop does): what it comes to is `calendarDrop()`'s;
 * what is asked, sent and said is here.
 */
export function useCalendarDrop() {
  const sensors = useCardSensors();
  const { stored } = useCalendarData();
  const { updateNode } = useNodeActions();
  const { readTask, readTaskAgain, updateBit } = useBitDetailActions();
  const { updateChunk, readChunks, readParents } = useChunkActions();
  const [overTargetId, setOverTargetId] = useState<string | null>(null);
  const release = useLastRelease();

  const question = useDeadlineQuestion<Choice, CalendarRows>({
    parents: stored,
    judge,
    // The parent's date moved out of the way, or a step's project came before it.
    onSettled: (choice, judgement) => (judgement === "fits" ? askInside(choice, null, stored) : sayPastProject(choice.title)),
  });
  const [pullAsked, setPullAsked] = useState<PullAsked | null>(null);
  // Gone meanwhile: nothing is left to ask about.
  if (question.asked !== null && itemOf(question.asked.choice, stored) === undefined) question.close();
  if (pullAsked !== null && itemOf(pullAsked.choice, stored) === undefined) setPullAsked(null);

  const isHere = useRef(false);
  useEffect(() => {
    isHere.current = true;
    return () => void (isHere.current = false);
  }, []);
  const isAsking = question.asked !== null || pullAsked !== null;
  const isAskingNow = useRef(false);
  useEffect(() => {
    isAskingNow.current = isAsking;
  }, [isAsking]);
  /** The item that was asked about last, for the focus. */
  const askedAbout = useRef<CalendarPlace | null>(null);

  function giveUp() {
    question.close();
    setPullAsked(null);
  }
  const onHistory = useEffectEvent(giveUp);
  useEffect(() => {
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  function ask(choice: Choice, rows: CalendarRows) {
    const parent = parentOf(choice, rows);
    // The question shows them.
    if (parent !== null) dropAnsweredByStep(parent.id);
    askedAbout.current = choice.place;
    isAskingNow.current = true;
    question.ask(choice, rows);
  }
  /** A question that comes late never comes over what the user has gone on to; a toast has to say it then. */
  const canAskLate = (taskId: string) =>
    isHere.current && !isAskingNow.current && !isQuestionOpen() && !isDialogLayerOpen() && !isDragActive() && !isPromoting(taskId);
  /** By itself, after a read or a refusal. `false`: it did not. */
  async function askAgain(choice: Choice): Promise<boolean> {
    const rows = await readRows();
    if (!canAskLate(choice.step?.taskId ?? choice.id) || itemOf(choice, rows) === undefined || judge(choice, rows) !== "ask") return false;
    ask(choice, rows);
    return true;
  }

  /** What would be later inside is asked about, once; then it is saved. */
  function askInside(choice: Choice, agreed: Agreed | null, rows: CalendarRows) {
    const { id, type, title, due, place } = choice;
    const item = itemOf(choice, rows);
    if (type !== "chunk" && choice.pulled === undefined && item !== undefined && "deadline" in item) {
      const before: Due = { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };
      const late = listPull({ table: type === "node" ? "nodes" : "bits", id }, { before, due, rows });
      if (late.length > 0) {
        askedAbout.current = place;
        isAskingNow.current = true;
        return setPullAsked({ choice, agreed, request: { kind: type === "node" ? "project" : "task", title, before, due, rows: late } });
      }
    }
    save(choice, agreed);
  }

  /** Each question goes as it is answered. */
  function answerParent() {
    if (question.asked === null) return;
    const { choice, parents } = question.asked;
    const parent = parentOf(choice, parents);
    question.close();
    askInside(choice, parent && { id: parent.id, deadline: parent.deadline, deadlineAllDay: parent.deadlineAllDay }, stored);
  }
  function answerInside(pulled: readonly PullRow[]) {
    if (pullAsked === null) return;
    const { agreed } = pullAsked;
    const choice = { ...pullAsked.choice, pulled };
    setPullAsked(null);
    const parent = parentOf(choice, stored);
    // The yes was for the project as it was then.
    if (parent === null || judge(choice, stored) === "fits") save(choice, null);
    else if (isAgreed(agreed, parent)) save(choice, agreed);
    else ask(choice, stored);
  }

  function save(choice: Choice, agreed: Agreed | null) {
    const saving = choice.step !== null ? saveStep(choice, choice.step, agreed) : choice.type === "node" ? saveProject(choice) : saveTask(choice, agreed);
    void Promise.resolve(saving).catch((error: unknown) => console.error("calendar drop error:", error));
  }

  async function saveProject({ id, title, due, pulled = [] }: Choice) {
    takeNewDue(id, due);
    const pull = pulled.length === 0 ? null : pullOf(pulled, await readRows());
    await updateNode(id, due, { report: false, language: languageNow(), ...(pull === null ? {} : { pull }) }).catch((error: unknown) =>
      tellDeadlineFailure(error, title, { isReplaced: newestDues.get(id) !== due, hasPulled: pull !== null }),
    );
  }

  /** One call for the day, the project's deadline when that was agreed to, and the steps that go along. */
  async function saveTask(choice: Choice, agreed: Agreed | null) {
    const { id, title, due, pulled = [] } = choice;
    const isReplaced = () => newestDues.get(id) !== due || waitingDues.has(id);
    const tell = (error: unknown, isExtended: boolean, hasPulled: boolean) => tellDeadlineFailure(error, title, { isReplaced: isReplaced(), isExtended, hasPulled });
    takeNewDue(id, due);
    let project: Node | null = null;
    let place = {};
    let settle: (isSent: boolean) => void = () => {};
    if (agreed !== null) {
      const mine: WaitingDue = { due, sent: new Promise((resolve) => (settle = resolve)) };
      waitingDues.set(id, mine);
      showTask(id, due);
      const again = await readTaskAgain(id).catch((error: Error) => ({ error }));
      // Chosen anew or cleared meanwhile.
      if (waitingDues.get(id) !== mine) {
        unshowTask(id, due);
        return settle(false);
      }
      const end = () => {
        waitingDues.delete(id);
        unshowTask(id, due);
        settle(false);
      };
      if (again.error !== null) {
        const isGone = (await readTask(id)) === null;
        end();
        if (!isGone) tell(again.error, true, pulled.length > 0);
        return;
      }
      const { task, isRedated } = again;
      // The page was left, and the task was given another date.
      if (!isHere.current && isRedated) return end();
      if (task.project !== null && isLaterThanParent(due, task.project)) {
        if (!isAgreed(agreed, task.project)) {
          end();
          if (!(await askAgain(choice))) tell(new Error("The project's deadline is another one by now"), true, pulled.length > 0);
          return;
        }
        project = task.project;
        place = again.place;
      }
      waitingDues.delete(id);
    }
    // What another tab changed meanwhile is left as it is.
    const pull = pulled.length === 0 ? null : pullOf(pulled, await readRows());
    const onAnswered = project === null ? null : addDueByStep(project.id, due);
    const sending = updateBit(id, { ...due, ...place }, { report: false, language: languageNow(), ...(project === null ? {} : { extendParent: true }), ...(pull === null ? {} : { pull }) }).then(
      () => null,
      (refusal: unknown) => refusal,
    );
    settle(true);
    const error = await sending;
    onAnswered?.();
    unshowTask(id, due);
    if (error === null) return;
    // Another tab moved the project's date. It is asked with the new one, and never sent again by itself.
    if (isPastParent(error) && !isReplaced() && (await askAgain(choice))) return;
    tell(error, project !== null, pull !== null);
  }

  function saveStep(choice: Choice, { taskId, mark }: NonNullable<Choice["step"]>, agreed: Agreed | null) {
    const { title, due } = choice;
    const tell = async (error: unknown) => {
      if (error === null || isSilent(error)) return;
      if (!stepQueue(taskId).isNewest(mark)) return;
      if (isPastParent(error)) {
        const parents = await readParents(taskId);
        if (parents !== null && judgeStep(due, parents) === "refuse") return sayPastProject(title);
        if (await askAgain(choice)) return;
      }
      showToast(toastCopy.rolledBackDeadline, title);
    };
    /** After the yes: the account as it is now. It never throws. */
    const check = async (agreedTo: Agreed): Promise<(() => void) | null> => {
      try {
        const language = languageNow();
        const unread = whyOffline(language) ?? (await readAccountAgain(language));
        if (unread !== null) return () => void tell(unread);
        const parents = await readParents(taskId);
        // Gone: the queue ends it without a word.
        if (parents === null) return null;
        const judgement = judgeStep(due, parents);
        if (judgement === "refuse") return () => sayPastProject(title);
        if (judgement === "fits" || isAgreed(agreedTo, parents.task)) return null;
        return () => void askAgain(choice).then((isAsked) => !isAsked && showToast(toastCopy.rolledBackDeadline, title));
      } catch (error) {
        return () => void tell(error);
      }
    };
    giveStepDate(mark, {
      bitId: taskId,
      due,
      takesPlace: true,
      agreed,
      language: languageNow(),
      actions: { updateChunk, readChunks, readParents },
      ...(agreed === null ? {} : { check: () => check(agreed) }),
      onEnd: (error) => void tell(error),
    });
  }

  async function clear({ id, type }: CalendarDropItem, title: string, taskId: string | null) {
    const none = { deadline: null, deadlineAllDay: false };
    if (type !== "chunk") {
      takeNewDue(id, none);
      return type === "node" ? updateNode(id, none) : updateBit(id, none);
    }
    if (taskId === null) return;
    const queue = stepQueue(taskId);
    const mark = queue.choose(id);
    giveStepDate(mark, {
      bitId: taskId,
      due: none,
      takesPlace: false,
      agreed: null,
      language: languageNow(),
      actions: { updateChunk, readChunks, readParents },
      onEnd: (error) => {
        if (error !== null && !isSilent(error) && queue.isNewest(mark)) showToast(toastCopy.rolledBackDeadline, title);
      },
    });
  }

  const handleDragOver = ({ over }: DragOverEvent) => setOverTargetId(over?.id ? String(over.id) : null);
  const handleDragCancel = () => setOverTargetId(null);

  const endDrag = async ({ active, activatorEvent, over }: DragEndEvent) => {
    setOverTargetId(null);
    const letGoAt = activatorEvent?.type === "keydown" ? null : release.current;
    // The library gives an empty record for an item that has left the page during the drag: such a drop writes nothing.
    const { id, type } = (active.data.current ?? {}) as Partial<CalendarDropItem>;
    const dropData = over?.data.current;
    if (!id || !type || !isCalendarDropData(dropData)) return;
    const dropped: CalendarDropItem = { id, type };

    let rows = await readRows();
    const taskId = type === "chunk" ? (itemOf(dropped, rows)?.parentId ?? null) : null;
    // A step is judged by its task's deadline, which is still on its way.
    const isLate = taskId !== null && waitingDues.has(taskId);
    if (isLate) {
      await afterWaitingDue(taskId);
      rows = await readRows();
    }
    const answer = calendarDrop(
      dropped,
      dropData.kind === "calendar-date" ? { kind: "day", day: dropData.timestamp } : { kind: "list", isFromDay: isDraggedFromDay(active.id) },
      rows,
      new Map([...getShownTasks(), ...getShownSteps()]),
    );
    const title = itemOf(dropped, rows)?.title ?? "";
    switch (answer.kind) {
      case "none":
      case "own-day":
        return;
      case "refused":
        return sayPastProject(answer.title);
      case "back":
        if (taskId !== null) stepQueue(taskId).takeBack(id);
        else dropWaitingDue(id);
        return;
      case "clear":
        return clear(dropped, title, taskId);
      case "day": {
        const choice: Choice = {
          ...dropped,
          title,
          due: answer.due,
          place: { dragId: String(active.id), id, day: answer.due.deadline },
          step: taskId === null ? null : { taskId, mark: stepQueue(taskId).choose(id) },
        };
        const isAsked = answer.earlierParent !== null || answer.pull.length > 0;
        if (isAsked && isLate && !canAskLate(taskId)) return showToast(toastCopy.rolledBackDeadline, title);
        // The second press of a double click was meant for the drop, not for the question that comes under it.
        if (isAsked && !isLate && letGoAt !== null) swallowSecondPress(letGoAt);
        if (answer.earlierParent !== null) ask(choice, rows);
        else askInside(choice, null, rows);
      }
    }
  };
  // A refused write was reported by the store; this handler has nothing more to show.
  const handleDragEnd = (event: DragEndEvent) => endDrag(event).catch(dropReportedFailure);

  /** A question has faded out. */
  function giveFocusBack(event: Event) {
    event.preventDefault();
    if (isFocusFree() && !isAskingNow.current && askedAbout.current !== null) focusCalendarItem(askedAbout.current);
  }

  const asked = question.asked;
  return {
    sensors,
    overTargetId,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
    questions: {
      late: asked && { kind: asked.choice.step === null ? ("bit" as const) : ("step" as const), title: asked.choice.title, item: asked.choice.due, parent: parentOf(asked.choice, asked.parents) },
      pull: pullAsked?.request ?? null,
      onExtend: answerParent,
      onPull: answerInside,
      onGiveUp: giveUp,
      onGone: giveFocusBack,
    },
  };
}

export type DropQuestionsProps = ReturnType<typeof useCalendarDrop>["questions"];
