"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreateBitDialog, type CreateBitDialogValues } from "@/components/grid/create-bit-dialog";
import type { ItemValues } from "@/components/item-window/item-form";
import { ItemWindow } from "@/components/item-window/item-window";
import { useCreateItem, type CreateRequest } from "@/hooks/use-create-item";
import { isNodeAvailable, useRoutedNode } from "@/hooks/use-node";
import { useOpening } from "@/hooks/use-opening";
import { COMMON_COPY } from "@/lib/copy/common";
import { createDialogNoEmptyCell, HOME_BUTTON_LABEL } from "@/lib/copy/feedback";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { getConnectionMonitor } from "@/lib/db/connection";
import { classifyCreateRefusal, reportLateCreateRefusal, showCreateFailed, windowRefusal, type WindowRefusal } from "@/lib/feedback/create-refusal";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import { gridCell, isFocusFree, returnFocus, type PageCell } from "@/lib/grid-stop";
import { giveFocusBack } from "@/lib/launcher-open";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

type Shown = { request: NonNullable<ReturnType<typeof useQuickCaptureStore.getState>["createDialog"]>; page: string };

/**
 * The one host of the create window (SPEC Quick Capture, "One host for the create dialogs"): any page asks for
 * one through the store. Until Task 304 a task asked for without a parent gets the Create Bit dialog, and either
 * belongs to the page it was asked for on: it closes, creating nothing, when the path or `?bit=` changes and
 * when the Node it would create in cannot be opened any more.
 */
export function CreateDialogs() {
  const request = useQuickCaptureStore((state) => state.createDialog);
  const close = useQuickCaptureStore((state) => state.closeCreateDialog);
  const page = `${usePathname()}?${useSearchParams().get("bit") ?? ""}`;
  const createItem = useCreateItem();
  // The last request stays while its window fades out.
  const [shown, setShown] = useState<Shown | null>(null);
  const [refusal, setRefusal] = useState<WindowRefusal | null>(null);
  /** Told once in this window: the item may be there, so a later refusal is not told as one. */
  const [unsettled, setUnsettled] = useState<{ title: string; text: string } | null>(null);
  const [isSaving, setSaving] = useState(false);
  if (request !== null && shown?.request !== request) {
    setShown({ request, page });
    setRefusal(null);
    setUnsettled(null);
    setSaving(false);
  }

  const latest = request ?? shown?.request;
  const targetId = latest === undefined ? null : latest.kind === "node" ? latest.grid.id : latest.parentId === "ask" ? null : latest.parentId;
  const target = useRoutedNode(targetId ?? "");
  const isTargetGone =
    targetId !== null && (target.status === "missing" || (target.status === "found" && !isNodeAvailable(target.node)));
  const isOpen = request !== null && shown?.request === request && shown.page === page && !isTargetGone;
  useEffect(() => {
    if (request !== null && !isOpen) close();
  }, [request, isOpen, close]);
  // The app is replaced (a sign-out, an expired session): the next one does not open with this window.
  useEffect(() => close, [close]);

  const beginAnswer = useOpening(isOpen ? request.opening : null);
  // Before the first drawing with it, a second press would send it again.
  const sending = useRef<number | null>(null);
  const landed = useRef<{ opening: number; cell: PageCell } | null>(null);

  function returnToCell() {
    const last = shown?.request;
    const cell = landed.current?.opening === last?.opening ? landed.current?.cell : last?.returnTo;
    if (!isFocusFree()) return;
    const { createOpener } = useQuickCaptureStore.getState();
    if (cell) returnFocus(gridCell(cell));
    else giveFocusBack(createOpener);
  }

  /** `null` once another window is shown, or none: the answer was told by its toast. */
  async function send(values: CreateRequest) {
    const asked = shown?.request;
    if (!asked) return null;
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
      if (asked.returnTo) landed.current = { opening: asked.opening, cell: { ...asked.returnTo, ...result.cell } };
      close();
      return null;
    }
    return result;
  }

  async function submitItem(values: ItemValues, parentId: string | null) {
    const asked = shown?.request;
    if (!asked || !isOpen || sending.current === asked.opening) return;
    const { language } = useLocaleStore.getState();
    if (getConnectionMonitor().isOffline()) return reportOfflineWrite(language);
    const { cell } = asked;
    sending.current = asked.opening;
    setSaving(true);
    setRefusal(null);
    const result = await send(values.kind === "node" ? { ...values, parentId, cell } : { ...values, parentId: parentId ?? "", cell });
    if (sending.current === asked.opening) sending.current = null;
    if (result === null) return;
    setSaving(false);
    const copy = pickCopy(ITEM_WINDOW_COPY, language);
    if (result.outcome === "full") {
      const name = result.place ?? pickCopy(COMMON_COPY, language).home;
      return setRefusal({ text: fill(copy.gridFull, { 이름: name, name }), isUnsettled: false });
    }
    if (result.outcome === "no-target") return setRefusal({ text: values.kind === "node" ? copy.noProjectHere : copy.parentGone, isUnsettled: false });
    const next = windowRefusal(result.error, values, language);
    if (next?.isUnsettled) setUnsettled({ title: values.title, text: next.text });
    // Its own first item can hold the cell: "try again" would make it twice.
    const isSecondTry = unsettled?.title === values.title && next?.text === copy.notCreated;
    setRefusal(isSecondTry ? { text: unsettled.text, isUnsettled: true } : next);
  }

  async function submitBit({ parentId: chosen, ...values }: CreateBitDialogValues) {
    const asked = shown?.request;
    if (asked?.kind !== "bit") return;
    const say = (text: string) => setRefusal({ text, isUnsettled: false });
    // The parent chosen in the dialog, which offers only live ordinary Nodes.
    if (!chosen) return say("A parent node is required to create a bit.");
    setRefusal(null);
    const result = await send({ ...values, description: values.description.trim(), kind: "bit", parentId: chosen, cell: asked.cell });
    if (result === null) return;
    if (result.outcome === "no-target") return say("Unable to find parent node.");
    const place = result.place ?? HOME_BUTTON_LABEL;
    if (result.outcome === "full") return say(createDialogNoEmptyCell(place));
    const refused = classifyCreateRefusal(result.error, { title: values.title.trim(), target: place, kind: "bit" });
    if (refused.outcome === "line") say(refused.text);
    else if (refused.outcome === "other") say(result.error instanceof Error ? result.error.message : "Unable to create.");
    // Offline: the store raised its toast, and the dialog keeps its input.
  }

  const asked = shown?.request;
  const isAsking = asked?.kind === "bit" && asked.parentId === "ask";
  return (
    <>
      {asked && !isAsking ? (
        <ItemWindow
          key={asked.opening}
          isOpen={isOpen}
          isSaving={isSaving}
          onChange={() => setRefusal(null)}
          onClose={close}
          onClosed={returnToCell}
          onSubmit={submitItem}
          refusal={refusal?.text ?? null}
          request={asked}
        />
      ) : null}
      <CreateBitDialog
        defaultParentId={asked?.kind === "bit" ? (asked.defaultParentId ?? null) : null}
        defaultTitle={asked?.title}
        error={refusal?.text}
        onCloseAutoFocus={returnToCell}
        onOpenChange={(open) => {
          if (!open) close();
        }}
        onSubmit={submitBit}
        open={isOpen && isAsking}
        opening={asked?.opening}
        requireParent
      />
    </>
  );
}
