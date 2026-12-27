"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  changesOf, editForm, followItem, followStart, hasChanges, hasToLose, holdsChanges, onGone, startForm, targetOf, type ItemChanges, type ItemForm, type ItemValues,
} from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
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
import { afterChoice, agree, extendsParent, mustAsk, sameDue, type Agreement } from "@/lib/utils/deadline-question";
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

/** What a choice changes, as it stood before. */
type Chosen = Pick<ItemForm, "deadline" | "deadlineAllDay" | "parentId" | "isParentChosen">;
/** Why it is asked: a choice, which 취소 takes back, or a save, which 함께 조정 goes on with. */
type Question = { by: "choice"; before: Chosen; /** Of a parent, not of a date. */ isParent: boolean } | { by: "save"; values: ItemValues; parentId: string | null; /** Refused: the parent's new date may still be on its way. */ isAwaited: boolean };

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
  const form = item === null ? typed : followItem(typed, item);
  const changes = item === null ? null : changesOf(form, start, item);
  const [isSaving, setSaving] = useState(false);
  /** The item as it was read last, but for what this window's own save shows of it. */
  const [seen, setSeen] = useState(item);
  if (item !== null && seen !== null && seen !== item && !isSaving) {
    setSeen(item);
    setStart((before) => followStart(before, seen, item));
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

  /** What an unsettled save sent: once the item holds it, it was saved after all. */
  const [sent, setSent] = useState<ItemChanges | null>(null);
  const [isMoveUntold, setMoveUntold] = useState(false);
  if (item !== null && sent !== null && !isSaving && holdsChanges(item, sent)) {
    setSent(null);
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
  const canLose = changes === null ? hasToLose(form) : hasChanges(changes);
  const isKept = isSaving || canLose;
  // What opened it belongs to the page it was opened on, and a step forward does not bring it back.
  const [isMoved, setMoved] = useState(false);
  if (isAsked && isPageNew && isKept) {
    setPage(pageNow);
    setMoved(true);
  }
  const isOpen = isAsked && (!isPageNew || isKept) && fate !== "close";

  // The question about the parent's deadline reads the dates as they are now; a chosen parent is read first.
  const [question, setQuestion] = useState<Question | null>(null);
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  // An edit asks only when its date or its parent changes here, and a date left alone is the item's as it is now.
  const canBeLater = changes === null || changes.deadline !== undefined || changes.parentId !== undefined;
  const due = item !== null && changes?.deadline === undefined ? item : form;
  const isLater = canBeLater && mustAsk(due, target, agreement);
  if (question?.by === "choice" && !isLater && (targetId === null || target !== null)) {
    setQuestion(null);
    setAgreement(afterChoice(due, target, agreement));
  }
  // One of a save goes for good when the parent's date moves out of its way, and does not come back by itself.
  if (question?.by === "save" && isLater === question.isAwaited) setQuestion(isLater ? { ...question, isAwaited: false } : null);
  const isDue = isOpen && !isSaving && question !== null && isLater;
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
  const leaving = useLeaveWindow({ isOpen, windowRef, hasToLose: () => !isSending.current && canLose, close: finish, giveBack, onAsked: () => isDue && takeBack() });
  // One question at a time: one about a deadline waits until the user stays.
  const isAsking = isDue && !leaving.isAsking;
  // Nobody answers it unseen: the user may still be typing.
  useEffect(() => {
    if (isAsking) dropUnseenAnswers();
  }, [isAsking]);

  /** `null` once another window is shown, or none: the answer was told by its toast. */
  async function send(values: ItemValues, parentId: string | null, agreed: Agreement | null) {
    const title = item?.title ?? values.title.trim();
    const isCurrent = beginAnswer();
    // The menu's cell is one of the Grid it was opened on.
    const cell = parentId === gridId ? request.cell : undefined;
    const result =
      item !== null && changes !== null
        ? await editItem({ kind: item.kind, id: item.id, changes, agreement: agreed })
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
  }
  function takeBack() {
    setQuestion(null);
    setRefusal(null);
    if (question?.by === "choice") setForm((now) => ({ ...now, ...question.before }));
  }
  function extend() {
    const agreed = agree(due, target);
    setAgreement(agreed);
    setQuestion(null);
    if (question?.by === "save") void submit(question.values, question.parentId, agreed);
  }

  async function submit(values: ItemValues, parentId: string | null, agreed = agreement) {
    if (!isOpen || isSending.current) return;
    // Nothing was changed: nothing is written.
    if (changes !== null && !hasChanges(changes)) return finish();
    if (canBeLater && mustAsk(due, target, agreed)) return setQuestion({ by: "save", values, parentId, isAwaited: false });
    const isExtending = canBeLater && extendsParent(due, target, agreed);
    const { language } = useLocaleStore.getState();
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    // Read before the write, which shows the item in its new place at once.
    if (item !== null) landed.current = { page: gridPage(item.parentId), x: item.x, y: item.y };
    isSending.current = true;
    setSaving(true);
    setSentTo(target);
    setRefusal(null);
    const result = await send(values, parentId, isExtending ? agreed : null);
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
      setSent(changes);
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
          // The project the item is in, chosen again, is no choice: the item can still move on in another tab.
          change(isParent && item !== null ? { ...next, isParentChosen: next.parentId !== item.parentId } : next);
          setQuestion({ by: "choice", before: { deadline, deadlineAllDay, parentId, isParentChosen }, isParent });
        }}
        onTimeDone={(before) => {
          if (sameDue(before, form)) return;
          const old = { deadline: before.deadline, deadlineAllDay: before.deadlineAllDay };
          // 만들기 may have asked already; a date pressed over the open time takes the time back with it.
          setQuestion((now) => {
            if (now === null) return { by: "choice", before: { ...old, parentId: form.parentId, isParentChosen: form.isParentChosen }, isParent: false };
            return now.by === "choice" && !now.isParent ? { ...now, before: { ...now.before, ...old } } : now;
          });
        }}
        onLeave={leaving.leave}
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
        open={isAsking}
        title={form.title}
        parent={target === null || target.deadline === null ? null : { title: target.title, deadline: target.deadline, deadlineAllDay: target.deadlineAllDay }}
      />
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
