"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { hasToLose, onGone, startForm, targetOf, type ItemForm, type ItemValues } from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { DiscardQuestion } from "@/components/ui/discard-question";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { useCreateItem, type CreateRequest } from "@/hooks/use-create-item";
import { isNodeAvailable, useRoutedNode, type RoutedNode } from "@/hooks/use-node";
import { useLeaveWindow } from "@/hooks/use-leave-window";
import { useOpening } from "@/hooks/use-opening";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { DeadlineConflictError } from "@/lib/db/write-errors";
import { reportLateCreateRefusal, showCreateFailed, windowRefusal, type WindowRefusal } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { focusAddButton, gridCell, isFocusFree, returnFocus, type PageCell } from "@/lib/grid-stop";
import { dropUnseenAnswers, giveFocusBack } from "@/lib/launcher-open";
import { afterChoice, agree, extendsParent, mustAsk, sameDue, type Agreement } from "@/lib/utils/deadline-question";
import { useLanguage, useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

type Request = NonNullable<ReturnType<typeof useQuickCaptureStore.getState>["createDialog"]>;

/** The one host of the create window (SPEC Quick Capture, "One host for the create window"): any page asks for one through the store. */
export function CreateDialogs() {
  const request = useQuickCaptureStore((state) => state.createDialog);
  const close = useQuickCaptureStore((state) => state.closeCreateDialog);
  // The last request stays while its window fades out.
  const [shown, setShown] = useState<Request | null>(null);
  if (request !== null && shown !== request) setShown(request);
  // The app is replaced (a sign-out, an expired session): the next one does not open with this window.
  useEffect(() => close, [close]);
  return shown === null ? null : <CreateWindow key={shown.opening} close={close} isAsked={request === shown} request={shown} />;
}

type Refusal = WindowRefusal & { error?: unknown; at: number };
/** A refusal and the news that its Grid is gone come together, one a little before the other. */
const TOGETHER_MS = 1000;

/** What a choice changes, as it stood before. */
type Chosen = Pick<ItemForm, "deadline" | "deadlineAllDay" | "parentId">;
/** Why it is asked: a choice, which 취소 takes back, or a save, which 상위 마감일 늦추기 goes on with. */
type Question = { by: "choice"; before: Chosen; /** Of a parent, not of a date. */ isParent: boolean } | { by: "save"; values: ItemValues; parentId: string | null; /** Refused: the parent's new date may still be on its way. */ isAwaited: boolean };

const isGone = (routed: RoutedNode) => routed.status === "missing" || (routed.status === "found" && !isNodeAvailable(routed.node));

/** One opening of the window: what is typed, where it goes, and its answer. */
function CreateWindow({ request, isAsked, close }: { request: Request; isAsked: boolean; close: () => void }) {
  const pageNow = `${usePathname()}?${useSearchParams().get("bit") ?? ""}`;
  const [page, setPage] = useState(pageNow);
  const [form, setForm] = useState<ItemForm>(() =>
    startForm({ ...request, parentId: request.kind === "bit" ? request.parentId : request.grid.id }),
  );
  const [isSaving, setSaving] = useState(false);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  /** Told once in this window: the item may be there, so a later refusal is not told as one. */
  const [unsettled, setUnsettled] = useState<{ title: string; text: string } | null>(null);
  const createItem = useCreateItem();
  const language = useLanguage();
  const words = pickCopy(ITEM_WINDOW_COPY, language);

  const gridId = request.grid.id;
  const opened = useRoutedNode(gridId ?? "");
  const parent = useRoutedNode(form.parentId ?? "");
  const isGridGone = gridId !== null && isGone(opened);
  const fate = onGone({ form, gridId, isGridGone, isParentGone: isGone(parent), isSaving });
  if (fate === "no-parent") setForm({ ...form, parentId: null });

  const targetId = targetOf(form, gridId);
  const target = targetId === null ? null : (targetId === gridId ? opened : parent).node;
  // Gone while its save runs, it still has its name.
  const [sentTo, setSentTo] = useState<Node | null>(null);

  // Another page under it (a step back, a task window that went): with something to lose, or a save on its way,
  // the window takes it as its own, in this drawing, so no answer finds it closed.
  const isPageNew = page !== pageNow;
  const isKept = isSaving || hasToLose(form);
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
  const isLater = mustAsk(form, target, agreement);
  if (question?.by === "choice" && !isLater && (targetId === null || target !== null)) {
    setQuestion(null);
    setAgreement(afterChoice(form, target, agreement));
  }
  // One of a save goes for good when the parent's date moves out of its way, and does not come back by itself.
  if (question?.by === "save" && isLater === question.isAwaited) setQuestion(isLater ? { ...question, isAwaited: false } : null);
  const isDue = isOpen && !isSaving && question !== null && isLater;
  const onOver = useEffectEvent(() => {
    // The refusal came with the news that its Grid is gone, so no window is left to read it in.
    if (fate === "close" && refusal !== null && (refusal.isTargetGone || Date.now() - refusal.at < TOGETHER_MS)) {
      const title = form.title.trim();
      if (refusal.error === undefined) showCreateFailed(title);
      else reportLateCreateRefusal(refusal.error, title);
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

  useEffect(() => {
    if (isMoved) useQuickCaptureStore.setState({ createOpener: null });
  }, [isMoved]);
  function giveBack() {
    const cell = landed.current ?? request.returnTo;
    const { createOpener } = useQuickCaptureStore.getState();
    if (cell) returnFocus(gridCell(cell));
    else if (createOpener === null && isMoved) returnFocus(null);
    else giveFocusBack(createOpener);
    // A page without a Grid or a task window.
    if (isMoved && isFocusFree()) focusAddButton();
  }
  const windowRef = useRef<HTMLDivElement>(null);
  const leaving = useLeaveWindow({ isOpen, windowRef, hasToLose: () => !isSending.current && hasToLose(form), close, giveBack, onAsked: () => isDue && takeBack() });
  // One question at a time: one about a deadline waits until the user stays.
  const isAsking = isDue && !leaving.isAsking;
  // Nobody answers it unseen: the user may still be typing.
  useEffect(() => {
    if (isAsking) dropUnseenAnswers();
  }, [isAsking]);

  /** `null` once another window is shown, or none: the answer was told by its toast. */
  async function send(values: CreateRequest) {
    const title = values.title.trim();
    const isCurrent = beginAnswer();
    const result = await createItem(values);
    if (!isCurrent()) {
      if (result.outcome === "refused") reportLateCreateRefusal(result.error, title);
      else if (result.outcome !== "created") showCreateFailed(title);
      return null;
    }
    if (result.outcome === "created") {
      // Another item may have taken the cell that was asked for.
      if (request.returnTo && values.cell) landed.current = { ...request.returnTo, ...result.cell };
      close();
      return null;
    }
    return result;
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
    setAgreement(agree(form, target));
    setQuestion(null);
    if (question?.by === "save") void submit(question.values, question.parentId, true);
  }

  async function submit(values: ItemValues, parentId: string | null, isAgreed = false) {
    if (!isOpen || isSending.current) return;
    if (!isAgreed && mustAsk(values, target, agreement)) return setQuestion({ by: "save", values, parentId, isAwaited: false });
    const extendParent = isAgreed || extendsParent(values, target, agreement);
    const { language } = useLocaleStore.getState();
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    // The menu's cell is one of the Grid it was opened on.
    const cell = parentId === gridId ? request.cell : undefined;
    isSending.current = true;
    setSaving(true);
    setSentTo(target);
    setRefusal(null);
    const result = await send(
      values.kind === "node" ? { ...values, parentId, cell, extendParent } : { ...values, parentId: parentId ?? "", cell, extendParent },
    );
    isSending.current = false;
    if (result === null) return;
    setSaving(false);
    const at = Date.now();
    const copy = pickCopy(ITEM_WINDOW_COPY, language);
    if (result.outcome === "full") {
      // A task's own field says it.
      if (values.kind === "bit") return;
      const name = result.place ?? pickCopy(COMMON_COPY, language).home;
      return setRefusal({ text: fill(copy.gridFull, { 이름: name, name }), isUnsettled: false, at });
    }
    if (result.outcome === "no-target") return setRefusal({ text: values.kind === "node" ? copy.noProjectHere : copy.parentGone, isUnsettled: false, isTargetGone: true, at });
    if (result.error instanceof DeadlineConflictError) {
      // The parent's date was changed meanwhile: it is asked with the new one, which can come after the refusal.
      setAgreement(null);
      setQuestion({ by: "save", values, parentId, isAwaited: true });
    }
    const next = windowRefusal(result.error, values, language);
    if (next?.isUnsettled) setUnsettled({ title: values.title, text: next.text });
    // Its own first item can hold the cell: "try again" would make it twice.
    const isSecondTry = unsettled?.title === values.title && next?.text === copy.notCreated;
    const { error } = result;
    setRefusal(isSecondTry ? { text: unsettled.text, isUnsettled: true, error, at } : next && { ...next, error, at });
  }

  return (
    <RedrawnScreen>
      <ItemWindow
        form={form}
        // Moved in another tab, it can be a level deeper by now.
        grid={{ id: gridId, level: opened.node === null ? request.grid.level : opened.node.level + 1 }}
        isGridGone={isGridGone}
        isOpen={isOpen}
        isSaving={isSaving}
        isAsking={isAsking || leaving.isAsking}
        onChange={change}
        onChoose={(next) => {
          change(next);
          setQuestion({ by: "choice", before: { deadline: form.deadline, deadlineAllDay: form.deadlineAllDay, parentId: form.parentId }, isParent: next.parentId !== undefined });
        }}
        onTimeDone={(before) => {
          if (sameDue(before, form)) return;
          const old = { deadline: before.deadline, deadlineAllDay: before.deadlineAllDay };
          // 만들기 may have asked already; a date pressed over the open time takes the time back with it.
          setQuestion((now) => {
            if (now === null) return { by: "choice", before: { ...old, parentId: form.parentId }, isParent: false };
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
        item={form.deadline === null ? null : { deadline: form.deadline, deadlineAllDay: form.deadlineAllDay }}
        kind={form.kind}
        onExtend={extend}
        onStay={takeBack}
        open={isAsking}
        parent={target === null || target.deadline === null ? null : { title: target.title, deadline: target.deadline, deadlineAllDay: target.deadlineAllDay }}
      />
      <DiscardQuestion
        body={words.discardBody}
        discard={words.discard}
        onDiscard={leaving.discard}
        // The window gives the focus back itself, as the question goes.
        onGone={() => {}}
        onStay={leaving.stay}
        open={leaving.isAsking}
        stay={pickCopy(COMMON_COPY, language).cancel}
        title={form.kind === "node" ? words.discardProject : words.discardTask}
      />
    </RedrawnScreen>
  );
}
