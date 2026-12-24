"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { onGone, startForm, targetOf, type ItemForm, type ItemValues } from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { useCreateItem, type CreateRequest } from "@/hooks/use-create-item";
import { isNodeAvailable, useRoutedNode, type RoutedNode } from "@/hooks/use-node";
import { useOpening } from "@/hooks/use-opening";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { reportLateCreateRefusal, showCreateFailed, windowRefusal, type WindowRefusal } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { gridCell, isFocusFree, returnFocus, type PageCell } from "@/lib/grid-stop";
import { giveFocusBack } from "@/lib/launcher-open";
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

  async function submit(values: ItemValues, parentId: string | null) {
    if (!isOpen || isSending.current) return;
    const { language } = useLocaleStore.getState();
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    // The menu's cell is one of the Grid it was opened on.
    const cell = parentId === gridId ? request.cell : undefined;
    isSending.current = true;
    setSaving(true);
    setSentTo(target);
    setRefusal(null);
    const result = await send(values.kind === "node" ? { ...values, parentId, cell } : { ...values, parentId: parentId ?? "", cell });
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
    const next = windowRefusal(result.error, values, language);
    if (next?.isUnsettled) setUnsettled({ title: values.title, text: next.text });
    // Its own first item can hold the cell: "try again" would make it twice.
    const isSecondTry = unsettled?.title === values.title && next?.text === copy.notCreated;
    setRefusal(isSecondTry ? { text: unsettled.text, isUnsettled: true } : next);
  }

  return (
    <ItemWindow
      form={form}
      // Moved in another tab, it can be a level deeper by now.
      grid={{ id: gridId, level: opened.node === null ? request.grid.level : opened.node.level + 1 }}
      isGridGone={isGridGone}
      isOpen={isOpen}
      isSaving={isSaving}
      onChange={(next) => {
        setForm((before) => ({ ...before, ...next }));
        // Something was changed, so what was refused is no longer what stands here.
        setRefusal(null);
      }}
      onClose={close}
      onClosed={returnToCell}
      onSubmit={submit}
      refusal={refusal?.text ?? null}
      target={isSaving ? (target ?? sentTo) : target}
    />
  );
}
