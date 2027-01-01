"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  changesOf, editForm, followItem, followStart, hasChanges, hasToLose, holdsChanges, onGone, startForm, targetOf, type ItemChanges, type ItemForm, type ItemValues,
} from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { PullWindow, type PullRequest } from "@/components/shared/pull-window";
import { DiscardQuestion } from "@/components/ui/discard-question";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { useCreateItem } from "@/hooks/use-create-item";
import { useEditItem } from "@/hooks/use-edit-item";
import { useEditedItem } from "@/hooks/use-edited-item";
import { isNodeAvailable, useRoutedNode, type RoutedNode } from "@/hooks/use-node";
import { useLeaveWindow } from "@/hooks/use-leave-window";
import { useOpening } from "@/hooks/use-opening";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { DeadlineConflictError } from "@/lib/db/write-errors";
import {
  editRefusal, reportLateCreateRefusal, reportLateEditRefusal, showCreateFailed, showEditFailed, windowRefusal, type WindowRefusal,
} from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { focusAddButton, gridCell, isFocusFree, returnFocus, type PageCell } from "@/lib/grid-stop";
import { dropUnseenAnswers, giveFocusBack } from "@/lib/launcher-open";
import { focusRailStop } from "@/lib/rail-stop";
import { afterChoice, agree, extendsParent, mustAsk, sameDue, type Agreement, type Due } from "@/lib/utils/deadline-question";
import { listPull, pullOf, type PullAnswer, type PullRow } from "@/lib/utils/pull-deadlines";
import { gridPage } from "@/stores/grid-focus-store";
import { useLanguage, useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

type Request = NonNullable<ReturnType<typeof useQuickCaptureStore.getState>["createDialog"]>;

/** The one host of the create and edit window (SPEC Quick Capture, "One host for the create window"): any page asks for one through the store. */
export function CreateDialogs() {
  const request = useQuickCaptureStore((state) => state.createDialog);
  const close = useQuickCaptureStore((state) => state.closeCreateDialog);
  // The last request stays while its window fades out.
  const [shown, setShown] = useState<Request | null>(null);
  if (request !== null && shown !== request) setShown(request);
  // The app is replaced (a sign-out, an expired session): the next one does not open with this window.
  useEffect(() => close, [close]);
  return shown === null ? null : <WindowHost key={shown.opening} close={close} isAsked={request === shown} request={shown} />;
}

type Refusal = WindowRefusal & { error?: unknown; at: number };
/** A refusal and the news that its Grid is gone come together, one a little before the other. */
const TOGETHER_MS = 1000;

/** What was answered: about what is later inside, and about the parent's deadline. */
type Answers = { answer: PullAnswer | null; agreement: Agreement | null };
/** What a choice changes, as it stood before. */
type Chosen = Pick<ItemForm, "deadline" | "deadlineAllDay"> & Partial<Pick<ItemForm, "parentId" | "isParentChosen">> & Answers;
/** A date with its answers, and what `×` brings back. */
type Finished = { due: Due } & Answers;
/** Why it is asked: a choice, which 취소 takes back, or a save, which 함께 조정 goes on with. */
type Question = (
  | { by: "choice"; before: Chosen; /** Of a parent, not of a date. */ isParent: boolean; /** The same press finished a time: it is judged next, with what stood before it. */ time?: Chosen }
  | { by: "save"; values: ItemValues; parentId: string | null; /** Refused: the parent's new date may still be on its way. */ isAwaited: boolean }
) & {
  /** The parent's part is over, and what is later inside is asked about. `back`: what a save's `×` brings back. */
  pull?: { request: PullRequest; back: Finished };
};

/** What is judged once a parent is chosen or taken back. */
const timeAfter = (question: Question | null): Question | null =>
  question?.by === "choice" && question.time !== undefined ? { by: "choice", before: question.time, isParent: false } : null;

const hasRows = (answer: PullAnswer | null): boolean => answer !== null && answer.rows.length > 0;

const isGone = (routed: RoutedNode) => routed.status === "missing" || (routed.status === "found" && !isNodeAvailable(routed.node));

/** One opening of the window: what is typed, where it goes, and its answer. */
function WindowHost({ request, isAsked, close }: { request: Request; isAsked: boolean; close: () => void }) {
  const pageNow = `${usePathname()}?${useSearchParams().get("bit") ?? ""}`;
  const [page, setPage] = useState(pageNow);
  const { edit } = request;
  const [typed, setForm] = useState<ItemForm>(() =>
    edit ? editForm(edit) : startForm({ ...request, parentId: request.kind === "bit" ? request.parentId : request.grid.id }),
  );
  /** What an edit's changes are measured against. */
  const [start, setStart] = useState(typed);
  const edited = useEditedItem(edit ?? null);
  const item = edited?.item ?? null;
  const inside = edited?.inside ?? null;
  const form = item === null ? typed : followItem(typed, item);
  const changes = item === null ? null : changesOf(form, start, item);
  const [isSaving, setSaving] = useState(false);
  const [question, setQuestion] = useState<Question | null>(null);
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  /** The answer about what is later inside, kept until 저장. It is for its own date alone. */
  const [answer, setAnswer] = useState<PullAnswer | null>(null);
  /** The date that was finished last, with its answers. */
  const [finished, setFinished] = useState<Finished>(() => ({ due: { deadline: typed.deadline, deadlineAllDay: typed.deadlineAllDay }, answer: null, agreement: null }));
  /** A save pressed before what is inside was read. */
  const [waiting, setWaiting] = useState<{ values: ItemValues; parentId: string | null } | null>(null);
  /** The item as it was read last, but for what this window's own save shows of it. */
  const [seen, setSeen] = useState(item);
  if (item !== null && seen !== null && seen !== item && !isSaving) {
    setSeen(item);
    setStart((before) => followStart(before, seen, item));
    // An earlier save was refused after all: what was listed showed dates that it never made. It is asked anew.
    if (item.version === seen.version && !sameDue(item, seen)) {
      setAnswer(null);
      setFinished((last) => ({ ...last, answer: null }));
      if (question?.by === "choice") setQuestion({ ...question, pull: undefined, before: { ...question.before, answer: null } });
      else if (question?.pull !== undefined) {
        setQuestion(null);
        setWaiting({ values: question.values, parentId: question.parentId });
      }
    }
  }
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  /** Told once in this window: the item may be there, so a later refusal is not told as one. */
  const [unsettled, setUnsettled] = useState<{ title: string; text: string } | null>(null);
  const createItem = useCreateItem();
  const { save: editItem, tellMoved } = useEditItem();
  const language = useLanguage();
  const words = pickCopy(ITEM_WINDOW_COPY, language);

  // An edited item goes nowhere but where it is, or into a project chosen here.
  const gridId = item === null ? (request.grid?.id ?? null) : item.parentId;
  const opened = useRoutedNode(gridId ?? "");
  const parent = useRoutedNode(form.parentId ?? "");
  const isGridGone = gridId !== null && isGone(opened);
  // Only its item closes an edit. While a move is saved the item shows in the chosen project already, so that
  // project's end is no end of the item's own Grid.
  const fate =
    item === null
      ? onGone({ form, gridId, isGridGone, isParentGone: isGone(parent), isSaving })
      : edited?.isGone
        ? "close"
        : form.isParentChosen && form.parentId !== null && isGone(parent) && !isSaving
          ? "no-parent"
          : "stay";
  if (fate === "no-parent") setForm({ ...form, parentId: null });

  const standing = answer !== null && sameDue(answer.due, form) ? answer : null;

  /** What an unsettled save sent: once the item holds it, it was saved after all. */
  const [unknown, setUnknown] = useState<{ sent: ItemChanges; answer: PullAnswer | null } | null>(null);
  const [isMoveUntold, setMoveUntold] = useState(false);
  const isPulled = (given: PullAnswer | null) =>
    given === null || !hasRows(given) || (item !== null && inside !== null && sameDue(item, given.due) && pullOf(given.rows, inside) === null);
  if (item !== null && unknown !== null && !isSaving && holdsChanges(item, unknown.sent) && isPulled(unknown.answer)) {
    const { sent } = unknown;
    setUnknown(null);
    if (answer === unknown.answer) {
      setAnswer(null);
      setFinished((last) => ({ ...last, answer: null }));
    }
    setStart((before) => ({ ...before, ...sent }));
    if (sent.parentId !== undefined) {
      setMoveUntold(true);
      // Its own project now: from here on the item can move on in another tab.
      if (form.parentId === sent.parentId) setForm({ ...form, isParentChosen: false });
    }
    if (refusal?.isUnsettled) setRefusal(null);
  }

  const targetId = targetOf(form, gridId);
  const target = targetId === null ? null : (targetId === gridId ? opened : parent).node;
  // Gone while its save runs, it still has its name.
  const [sentTo, setSentTo] = useState<Node | null>(null);

  // Another page under it (a step back, a task window that went): with something to lose, or a save on its way,
  // the window takes it as its own, in this drawing, so no answer finds it closed.
  const isPageNew = page !== pageNow;
  const canLose = changes === null ? hasToLose(form) : hasChanges(changes) || hasRows(standing);
  const isKept = isSaving || canLose;
  // What opened it belongs to the page it was opened on, and a step forward does not bring it back.
  const [isMoved, setMoved] = useState(false);
  if (isAsked && isPageNew && isKept) {
    setPage(pageNow);
    setMoved(true);
  }
  const isOpen = isAsked && (!isPageNew || isKept) && fate !== "close";

  // The question about the parent's deadline reads the dates as they are now; a chosen parent is read first.
  // An edit asks only when its date or its parent changes here, and a date left alone is the item's as it is now.
  const canBeLater = changes === null || changes.deadline !== undefined || changes.parentId !== undefined;
  const due = item !== null && changes?.deadline === undefined ? item : form;
  const isLater = canBeLater && mustAsk(due, target, agreement);
  // Until what is inside is known, nothing can be said of a new date.
  const isInsideUnread = item !== null && inside === null && changes?.deadline !== undefined;
  /** The question about what the new date leaves later inside; `null` when nothing is, or it is answered. */
  function askInside(): Question["pull"] | null {
    const { deadline, deadlineAllDay } = form;
    if (item === null || inside === null || deadline === null || changes?.deadline === undefined || standing !== null || isSaving) return null;
    const own = { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };
    const rows = listPull({ table: item.kind === "node" ? "nodes" : "bits", id: item.id }, { before: own, due: form, rows: inside });
    if (rows.length === 0) return null;
    const typed = form.title.trim();
    const title = typed || (item.kind === "node" ? words.untitledProject : words.untitledTask);
    // The date asked about may have been finished before, when nothing inside was later.
    const back = sameDue(finished.due, form) ? { due: own, answer: null, agreement: null } : finished;
    return { request: { kind: !typed ? "untitled" : item.kind === "node" ? "project" : "task", title, before: own, due: { deadline, deadlineAllDay }, rows }, back };
  }
  const isAboutParent = question !== null && question.pull === undefined;
  if (isAboutParent && question.by === "choice" && !isLater && (targetId === null || target !== null) && (question.isParent || !isInsideUnread)) {
    const pull = question.isParent ? null : askInside();
    const kept = afterChoice(due, target, agreement);
    setAgreement(kept);
    setQuestion(pull === null ? timeAfter(question) : { ...question, pull });
    if (question.isParent) setFinished((last) => ({ ...last, agreement: kept }));
    else if (pull === null) {
      // Another date ends an answer for good.
      if (answer !== standing) setAnswer(standing);
      setFinished({ due: { deadline: form.deadline, deadlineAllDay: form.deadlineAllDay }, answer: standing, agreement: kept });
    }
  }
  // One of a save goes for good when the parent's date moves out of its way, and does not come back by itself.
  if (isAboutParent && question.by === "save" && isLater === question.isAwaited) setQuestion(isLater ? { ...question, isAwaited: false } : null);
  const isDue = isOpen && !isSaving && question !== null && (question.pull !== undefined || isLater);
  const onOver = useEffectEvent(() => {
    // The refusal came with the news that its Grid is gone, so no window is left to read it in.
    if (fate === "close" && refusal !== null && (refusal.isTargetGone || Date.now() - refusal.at < TOGETHER_MS)) {
      tellLate(refusal.error, item?.title ?? form.title.trim());
    }
    close();
  });
  useEffect(() => {
    if (isAsked && !isOpen) onOver();
  }, [isAsked, isOpen]);

  const beginAnswer = useOpening(isOpen ? request.opening : null);
  // Before the first drawing with it, a second press would send it again.
  const isSending = useRef(false);
  const landed = useRef<PageCell | null>(null);
  /** An outcome that no window is left to tell; without an error nothing was sent. */
  function tellLate(error: unknown, title: string) {
    if (error === undefined) (item === null ? showCreateFailed : showEditFailed)(title);
    else (item === null ? reportLateCreateRefusal : reportLateEditRefusal)(error, title);
  }

  useEffect(() => {
    if (isMoved) useQuickCaptureStore.setState({ createOpener: null });
  }, [isMoved]);
  function giveBack() {
    if (request.edit && request.railStop !== undefined) return focusRailStop(request.railStop);
    const cell = landed.current ?? request.returnTo;
    const { createOpener } = useQuickCaptureStore.getState();
    if (item !== null) {
      const card = document.querySelector(`[data-grid-stop="${item.id}"]`);
      returnFocus(card ?? (cell ? gridCell(cell) : null));
    } else if (cell) returnFocus(gridCell(cell));
    else if (createOpener === null && isMoved) returnFocus(null);
    else giveFocusBack(createOpener);
    // A page without a Grid or a task window.
    if (isMoved && isFocusFree()) focusAddButton();
  }
  const windowRef = useRef<HTMLDivElement>(null);
  const leaving = useLeaveWindow({ isOpen, windowRef, hasToLose: () => !isSending.current && (isDue ? canLoseWithout() : canLose), close: finish, giveBack, onAsked: () => (setWaiting(null), isDue && takeBack()) });
  // One question at a time: one about a deadline waits until the user stays.
  const isAsking = isDue && !leaving.isAsking;
  // Nobody answers it unseen: the user may still be typing.
  const pulling = question?.pull ?? null;
  const isPulling = pulling !== null;
  useEffect(() => {
    if (isAsking) dropUnseenAnswers();
  }, [isAsking, isPulling]);

  /** `null` once another window is shown, or none: the answer was told by its toast. */
  async function send(values: ItemValues, parentId: string | null, agreed: Agreement | null, given: PullAnswer | null) {
    const title = item?.title ?? values.title.trim();
    const isCurrent = beginAnswer();
    // The menu's cell is one of the Grid it was opened on.
    const cell = parentId === gridId ? request.cell : undefined;
    const result =
      item !== null && changes !== null
        ? await editItem({ kind: item.kind, id: item.id, changes, agreement: agreed, pull: given, isOpen: isCurrent })
        : await createItem(values.kind === "node" ? { ...values, parentId, cell, extendParent: agreed !== null } : { ...values, parentId: parentId ?? "", cell, extendParent: agreed !== null });
    const isDone = result.outcome === "created" || result.outcome === "saved";
    if (!isCurrent()) {
      if (!isDone) tellLate(result.outcome === "refused" ? result.error : undefined, title);
      return null;
    }
    if (isDone) {
      // Another item may have taken the cell that was asked for.
      if (result.outcome === "created" && request.returnTo && cell) landed.current = { ...request.returnTo, ...result.cell };
      // A move in this save has told itself.
      if (changes?.parentId === undefined) finish();
      else close();
      return null;
    }
    return result;
  }
  function finish() {
    // A move that was not known to be saved when it was sent.
    if (item !== null && isMoveUntold) void tellMoved(item.id);
    close();
  }

  function change(next: Partial<ItemForm>) {
    setForm((before) => ({ ...before, ...next }));
    // Something was changed, so what was refused is no longer what stands here.
    setRefusal(null);
    setQuestion(null);
    setWaiting(null);
  }
  /** What 취소, `×` or `Esc` brings back; `null` when it only returns to the window. */
  function beforeQuestion(): { fields: Partial<ItemForm>; answers: Answers } | null {
    if (question?.by === "choice") {
      const { answer: answerBefore, agreement: agreementBefore, ...fields } = question.before;
      return { fields, answers: { answer: answerBefore, agreement: agreementBefore } };
    }
    return question?.pull === undefined ? null : { fields: question.pull.back.due, answers: question.pull.back };
  }
  /** Whether anything is left to lose once the question's choice is taken back. */
  function canLoseWithout(): boolean {
    const back = beforeQuestion();
    if (back === null || item === null) return canLose;
    const without = { ...form, ...back.fields };
    const { answer: left } = back.answers;
    return hasChanges(changesOf(without, start, item)) || (left !== null && sameDue(left.due, without) && hasRows(left));
  }
  function takeBack() {
    const back = beforeQuestion();
    setQuestion(timeAfter(question));
    setRefusal(null);
    if (back === null) return;
    setForm((now) => ({ ...now, ...back.fields }));
    setAnswer(back.answers.answer);
    setAgreement(back.answers.agreement);
    if (question?.by === "save" && question.pull) setFinished(question.pull.back);
  }
  function extend() {
    const agreed = agree(due, target);
    setAgreement(agreed);
    // A choice is not over yet: what is inside comes next.
    if (question?.by !== "save") return;
    setQuestion(null);
    void submit(question.values, question.parentId, agreed);
  }
  /** The rows that go along; none for the item alone. */
  function answerInside(rows: readonly PullRow[]) {
    if (question?.pull === undefined) return;
    const given = { due: question.pull.request.due, rows };
    setAnswer(given);
    // The yes about the parent was for the project as it was then: it is judged again.
    if (question.by === "choice") return setQuestion({ ...question, pull: undefined });
    setQuestion(null);
    setFinished({ due: given.due, answer: given, agreement });
    void submit(question.values, question.parentId, agreement, given);
  }

  const goOn = useEffectEvent(({ values, parentId }: NonNullable<typeof waiting>) => {
    setWaiting(null);
    void submit(values, parentId);
  });
  useEffect(() => {
    if (waiting === null || inside === null) return;
    let isLeft = false;
    void Promise.resolve().then(() => !isLeft && goOn(waiting));
    return () => {
      isLeft = true;
    };
  }, [waiting, inside]);

  async function submit(values: ItemValues, parentId: string | null, agreed = agreement, given = standing) {
    if (!isOpen || isSending.current) return;
    if (isInsideUnread) return setWaiting({ values, parentId });
    // Nothing was changed: nothing is written.
    if (changes !== null && !hasChanges(changes) && !hasRows(given)) return finish();
    if (canBeLater && mustAsk(due, target, agreed)) return setQuestion({ by: "save", values, parentId, isAwaited: false });
    const pull = given === null ? askInside() : null;
    if (pull !== null) return setQuestion({ by: "save", values, parentId, isAwaited: false, pull });
    const isExtending = canBeLater && extendsParent(due, target, agreed);
    const { language } = useLocaleStore.getState();
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    // Read before the write, which shows the item in its new place at once.
    if (item !== null) landed.current = { page: gridPage(item.parentId), x: item.x, y: item.y };
    isSending.current = true;
    setSaving(true);
    setSentTo(target);
    setRefusal(null);
    const result = await send(values, parentId, isExtending ? agreed : null, given);
    isSending.current = false;
    if (result === null) return;
    setSaving(false);
    const at = Date.now();
    const copy = pickCopy(ITEM_WINDOW_COPY, language);
    if (result.outcome === "full") {
      // A task's own field says it.
      if (values.kind === "bit") return;
      return setRefusal({ text: copy.gridFull, isUnsettled: false, at });
    }
    if (result.outcome === "no-target") return setRefusal({ text: changes !== null ? copy.cannotMove : values.kind === "node" ? copy.noProjectHere : copy.parentGone, isUnsettled: false, isTargetGone: true, at });
    if (result.outcome === "ask" || result.error instanceof DeadlineConflictError) {
      // A date was changed meanwhile, or the item's project: it is asked with the new one, which can come later.
      setAgreement(null);
      setQuestion({ by: "save", values, parentId, isAwaited: true });
      if (result.outcome === "ask") return;
    }
    const next =
      item !== null && changes !== null
        ? editRefusal(result.error, { title: item.title, isMove: changes.parentId !== undefined }, language)
        : windowRefusal(result.error, values, language);
    if (next?.isUnsettled) {
      setUnsettled({ title: values.title, text: next.text });
      if (changes !== null) setUnknown({ sent: changes, answer: given });
    }
    // Its own first item can hold the cell: "try again" would make it twice.
    const isSecondTry = unsettled?.title === values.title && next?.text === copy.notCreated;
    const { error } = result;
    setRefusal(isSecondTry ? { text: unsettled.text, isUnsettled: true, error, at } : next && { ...next, error, at });
  }

  return (
    <RedrawnScreen>
      <ItemWindow
        form={form}
        edit={item === null ? undefined : { ownId: item.parentId }}
        // Moved in another tab, it can be a level deeper by now.
        grid={{ id: gridId, level: opened.node === null ? (request.grid?.level ?? 0) : opened.node.level + 1 }}
        isGridGone={isGridGone}
        isOpen={isOpen}
        isSaving={isSaving}
        isAsking={isAsking || leaving.isAsking}
        onChange={change}
        onChoose={(next) => {
          const isParent = next.parentId !== undefined;
          const { deadline, deadlineAllDay, parentId, isParentChosen } = form;
          const before = { deadline, deadlineAllDay, parentId, isParentChosen, answer, agreement };
          // The project the item is in, chosen again, is no choice: the item can still move on in another tab.
          change(isParent && item !== null ? { ...next, isParentChosen: next.parentId !== item.parentId } : next);
          setQuestion({ by: "choice", before, isParent });
        }}
        onTimeDone={(before) => {
          if (sameDue(before, form)) return;
          const old = { deadline: before.deadline, deadlineAllDay: before.deadlineAllDay };
          // The press that closed it may have chosen a parent, which stays. 만들기 may have asked already; a date pressed over the open time takes the time back with it.
          setQuestion((now) => {
            if (now === null) return { by: "choice", before: { ...old, answer, agreement }, isParent: false };
            if (now.by !== "choice") return now;
            return now.isParent ? { ...now, time: { ...old, answer, agreement } } : { ...now, before: { ...now.before, ...old } };
          });
        }}
        onLeave={() => {
          setWaiting(null);
          leaving.leave();
        }}
        onSubmit={submit}
        refusal={isAsking ? null : (refusal?.text ?? null)}
        target={isSaving ? (target ?? sentTo) : target}
        windowRef={windowRef}
      />
      <DeadlineQuestion
        item={due.deadline === null ? null : { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay }}
        kind={form.kind}
        onExtend={extend}
        onStay={takeBack}
        open={isAsking && !isPulling}
        title={form.title}
        parent={target === null || target.deadline === null ? null : { title: target.title, deadline: target.deadline, deadlineAllDay: target.deadlineAllDay }}
      />
      <PullWindow request={isAsking && pulling !== null ? pulling.request : null} onTogether={answerInside} onAlone={() => answerInside([])} onGiveUp={takeBack} />
      <DiscardQuestion
        body={item === null ? words.discardBody : form.kind === "node" ? words.projectStays : words.taskStays}
        discard={item === null ? words.discard : words.discardEdit}
        onDiscard={leaving.discard}
        // The window gives the focus back itself, as the question goes.
        onGone={() => {}}
        onStay={leaving.stay}
        open={leaving.isAsking}
        stay={pickCopy(COMMON_COPY, language).cancel}
        title={item !== null ? words.discardChanges : form.kind === "node" ? words.discardProject : words.discardTask}
      />
    </RedrawnScreen>
  );
}
