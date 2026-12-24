"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { onGone, startForm, targetOf, type ItemForm, type ItemValues } from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { useCreateItem, type CreateRequest } from "@/hooks/use-create-item";
import { isNodeAvailable, useRoutedNode, type RoutedNode } from "@/hooks/use-node";
import { useOpening } from "@/hooks/use-opening";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { DeadlineConflictError } from "@/lib/db/write-errors";
import { reportLateCreateRefusal, showCreateFailed, windowRefusal, type WindowRefusal } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { gridCell, isFocusFree, returnFocus, type PageCell } from "@/lib/grid-stop";
import { dropUnseenAnswers, giveFocusBack } from "@/lib/launcher-open";
import { afterChoice, agree, extendsParent, mustAsk, sameDue, type Agreement } from "@/lib/utils/deadline-question";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

type Request = NonNullable<ReturnType<typeof useQuickCaptureStore.getState>["createDialog"]>;

/** The one host of the create window (SPEC Quick Capture, "One host for the create dialogs"): any page asks for one through the store. */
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

/** What a choice changes, as it stood before. */
type Chosen = Pick<ItemForm, "deadline" | "deadlineAllDay" | "parentId">;
/** Why it is asked: a choice, which 취소 takes back, or a save, which 상위 마감일 늦추기 goes on with. */
type Question = { by: "choice"; before: Chosen } | { by: "save"; values: ItemValues; parentId: string | null };

const isGone = (routed: RoutedNode) => routed.status === "missing" || (routed.status === "found" && !isNodeAvailable(routed.node));

/** One opening of the window: what is typed, where it goes, and its answer. */
function CreateWindow({ request, isAsked, close }: { request: Request; isAsked: boolean; close: () => void }) {
  const page = `${usePathname()}?${useSearchParams().get("bit") ?? ""}`;
  const [openedOn] = useState(page);
  const [form, setForm] = useState<ItemForm>(() =>
    startForm({ ...request, parentId: request.kind === "bit" ? request.parentId : request.grid.id }),
  );
  const [isSaving, setSaving] = useState(false);
  const [refusal, setRefusal] = useState<WindowRefusal | null>(null);
  /** Told once in this window: the item may be there, so a later refusal is not told as one. */
  const [unsettled, setUnsettled] = useState<{ title: string; text: string } | null>(null);
  const createItem = useCreateItem();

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

  const isOpen = isAsked && page === openedOn && fate !== "close";

  // The question about the parent's deadline reads the dates as they are now; a chosen parent is read first.
  const [question, setQuestion] = useState<Question | null>(null);
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const isLater = mustAsk(form, target, agreement);
  if (question?.by === "choice" && !isLater && (targetId === null || target !== null)) {
    setQuestion(null);
    setAgreement(afterChoice(form, target, agreement));
  }
  const isAsking = isOpen && !isSaving && question !== null && isLater;
  // Nobody answers it unseen: the user may still be typing.
  useEffect(() => {
    if (isAsking) dropUnseenAnswers();
  }, [isAsking]);
  const onOver = useEffectEvent(() => {
    // The refusal came with the news that its Grid is gone, so no window is left to read it in.
    if (fate === "close" && refusal?.isTargetGone) showCreateFailed(form.title.trim());
    close();
  });
  useEffect(() => {
    if (isAsked && !isOpen) onOver();
  }, [isAsked, isOpen]);

  const beginAnswer = useOpening(isOpen ? request.opening : null);
  // Before the first drawing with it, a second press would send it again.
  const isSending = useRef(false);
  const landed = useRef<PageCell | null>(null);

  function returnToCell() {
    if (!isFocusFree()) return;
    const cell = landed.current ?? request.returnTo;
    if (cell) returnFocus(gridCell(cell));
    else giveFocusBack(useQuickCaptureStore.getState().createOpener);
  }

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
    if (!isAgreed && mustAsk(values, target, agreement)) return setQuestion({ by: "save", values, parentId });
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
    const copy = pickCopy(ITEM_WINDOW_COPY, language);
    if (result.outcome === "full") {
      // A task's own field says it.
      if (values.kind === "bit") return;
      const name = result.place ?? pickCopy(COMMON_COPY, language).home;
      return setRefusal({ text: fill(copy.gridFull, { 이름: name, name }), isUnsettled: false });
    }
    if (result.outcome === "no-target") return setRefusal({ text: values.kind === "node" ? copy.noProjectHere : copy.parentGone, isUnsettled: false, isTargetGone: true });
    if (result.error instanceof DeadlineConflictError) {
      // The parent's date was changed meanwhile: it is asked with the new one, which can come after the refusal.
      setAgreement(null);
      setQuestion({ by: "save", values, parentId });
    }
    const next = windowRefusal(result.error, values, language);
    if (next?.isUnsettled) setUnsettled({ title: values.title, text: next.text });
    // Its own first item can hold the cell: "try again" would make it twice.
    const isSecondTry = unsettled?.title === values.title && next?.text === copy.notCreated;
    setRefusal(isSecondTry ? { text: unsettled.text, isUnsettled: true } : next);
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
        isAsking={isAsking}
        onChange={change}
        onChoose={(next) => {
          change(next);
          setQuestion({ by: "choice", before: { deadline: form.deadline, deadlineAllDay: form.deadlineAllDay, parentId: form.parentId } });
        }}
        onTimeDone={(before) => {
          if (sameDue(before, form)) return;
          // 만들기 may have asked already.
          setQuestion((now) => now ?? { by: "choice", before: { deadline: before.deadline, deadlineAllDay: before.deadlineAllDay, parentId: form.parentId } });
        }}
        onClose={close}
        onClosed={returnToCell}
        onSubmit={submit}
        refusal={isAsking ? null : (refusal?.text ?? null)}
        target={isSaving ? (target ?? sentTo) : target}
      />
      <DeadlineQuestion
        item={form.deadline === null ? null : { deadline: form.deadline, deadlineAllDay: form.deadlineAllDay }}
        kind={form.kind}
        onExtend={extend}
        onStay={takeBack}
        open={isAsking}
        parent={target === null || target.deadline === null ? null : { title: target.title, deadline: target.deadline, deadlineAllDay: target.deadlineAllDay }}
      />
    </RedrawnScreen>
  );
}
