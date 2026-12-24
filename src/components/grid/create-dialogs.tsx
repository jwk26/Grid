"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreateBitDialog, type CreateBitDialogValues } from "@/components/grid/create-bit-dialog";
import { CreateNodeDialog, type CreateNodeDialogValues } from "@/components/grid/create-node-dialog";
import { useCreateItem, type CreateRequest } from "@/hooks/use-create-item";
import { isNodeAvailable, useRoutedNode } from "@/hooks/use-node";
import { useOpening } from "@/hooks/use-opening";
import { createDialogNoEmptyCell, HOME_BUTTON_LABEL } from "@/lib/copy/feedback";
import { classifyCreateRefusal, reportLateCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { gridCell, isFocusFree, returnFocus, TASK_WINDOW, type PageCell } from "@/lib/grid-stop";
import { hexToHsl } from "@/lib/utils/color";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

type Shown = { request: NonNullable<ReturnType<typeof useQuickCaptureStore.getState>["createDialog"]>; page: string };

/**
 * The one host of the create dialogs (SPEC Quick Capture, "One host for the create dialogs"): any page asks
 * for one through the store. A dialog belongs to the page it was asked for on: it closes, creating nothing,
 * when the path or `?bit=` changes and when the Node it would create in cannot be opened any more.
 */
export function CreateDialogs() {
  const request = useQuickCaptureStore((state) => state.createDialog);
  const close = useQuickCaptureStore((state) => state.closeCreateDialog);
  const page = `${usePathname()}?${useSearchParams().get("bit") ?? ""}`;
  const createItem = useCreateItem();
  // The last request stays while its dialog fades out.
  const [shown, setShown] = useState<Shown | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  if (request !== null && shown?.request !== request) {
    setShown({ request, page });
    setError(undefined);
  }

  // The last one's too, whose name stays while its dialog fades out.
  const latest = request ?? shown?.request;
  const parentId = latest === undefined || latest.parentId === "ask" ? null : latest.parentId;
  const parent = useRoutedNode(parentId ?? "");
  const isParentGone =
    parentId !== null && (parent.status === "missing" || (parent.status === "found" && !isNodeAvailable(parent.node)));
  const isOpen = request !== null && shown?.request === request && shown.page === page && !isParentGone;
  useEffect(() => {
    if (request !== null && !isOpen) close();
  }, [request, isOpen, close]);
  // The app is replaced (a sign-out, an expired session): the next one does not open with this dialog.
  useEffect(() => close, [close]);

  const beginAnswer = useOpening(isOpen ? request.opening : null);
  const landed = useRef<{ opening: number; cell: PageCell } | null>(null);

  function returnToCell() {
    const last = shown?.request;
    const cell = landed.current?.opening === last?.opening ? landed.current?.cell : last?.returnTo;
    if (!isFocusFree()) return;
    if (cell) returnFocus(gridCell(cell));
    // From the launcher: `null` when nothing had the focus, which a task window under it takes then.
    else if (last?.opener || (last?.opener === null && document.querySelector(TASK_WINDOW))) returnFocus(last.opener);
  }

  async function submit(values: CreateRequest) {
    const asked = shown?.request;
    if (!asked) return;
    const title = values.title.trim();
    setError(undefined);
    const isCurrent = beginAnswer();
    const result = await createItem(values);
    if (!isCurrent()) {
      if (result.outcome === "refused") reportLateCreateRefusal(result.error, title);
      else if (result.outcome !== "created") showCreateFailed(title);
      return;
    }
    const target = result.outcome === "full" || result.outcome === "refused" ? (result.place ?? HOME_BUTTON_LABEL) : "";
    switch (result.outcome) {
      case "created":
        // Another item may have taken the cell that was asked for.
        if (asked.returnTo) landed.current = { opening: asked.opening, cell: { ...asked.returnTo, ...result.cell } };
        return close();
      case "full":
        return setError(createDialogNoEmptyCell(target));
      case "no-target":
        return setError("Unable to find parent node.");
      case "refused": {
        const refusal = classifyCreateRefusal(result.error, { title, target, kind: values.kind });
        if (refusal.outcome === "line") setError(refusal.text);
        else if (refusal.outcome === "other") setError(result.error instanceof Error ? result.error.message : "Unable to create.");
        // Offline: the store raised its toast, and the dialog keeps its input.
      }
    }
  }

  async function submitNode({ colorHex, ...values }: CreateNodeDialogValues) {
    const asked = shown?.request;
    if (asked?.kind !== "node") return;
    await submit({ ...values, kind: "node", color: hexToHsl(colorHex), parentId: asked.parentId, cell: asked.cell });
  }

  async function submitBit({ parentId: chosen, ...values }: CreateBitDialogValues) {
    const asked = shown?.request;
    if (asked?.kind !== "bit") return;
    // Outside a Grid the parent chosen in the dialog, which offers only live ordinary Nodes.
    const into = asked.parentId === "ask" ? chosen : asked.parentId;
    if (!into) return setError("A parent node is required to create a bit.");
    await submit({ ...values, description: values.description.trim(), kind: "bit", parentId: into, cell: asked.cell });
  }

  const common = {
    onOpenChange: (open: boolean) => {
      if (!open) close();
    },
    onCloseAutoFocus: returnToCell,
    opening: shown?.request.opening,
    defaultTitle: shown?.request.title,
    error,
  };
  const asked = shown?.request;
  return (
    <>
      <CreateNodeDialog
        {...common}
        level={asked?.kind === "node" ? asked.level : 0}
        onSubmit={submitNode}
        open={isOpen && asked?.kind === "node"}
      />
      <CreateBitDialog
        {...common}
        defaultParentId={asked?.kind === "bit" ? (asked.defaultParentId ?? null) : null}
        onSubmit={submitBit}
        parentTitle={parent.status === "found" ? parent.node?.title : undefined}
        open={isOpen && asked?.kind === "bit"}
        requireParent={asked?.kind === "bit" && asked.parentId === "ask"}
      />
    </>
  );
}
