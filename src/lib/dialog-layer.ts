import { isRegisteredDragActive } from "@/hooks/use-escape-layers";
import { TASK_WINDOW } from "@/lib/grid-stop";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

const isShown = (layer: Element): boolean => layer.closest('[data-state="closed"]') === null;

/** The open drawer does not lie over the Favorites beside it: a press there leaves it open. */
const isOwnDrawer = (layer: Element, own: Element): boolean =>
  layer.querySelector('[data-slot="sidebar-drawer-rows"]') !== null && own.closest('[data-slot="sidebar-favorites"]') !== null;

/**
 * Whether a dialog or menu is in the page. One that only fades out is not: it, or what holds it, says `closed`.
 * `own`: what asks; the layer it lies in does not count.
 */
export const isLayerDrawn = (own: Element | null = null): boolean =>
  [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"]')].some((layer) => isShown(layer) && !(own !== null && (layer.contains(own) || isOwnDrawer(layer, own))));

// A layer above the Grid and its breadcrumb (SPEC §Breadcrumb reveal and Home button, the Escape
// order): the dialog layer (a dialog, the Bit popup, the launcher, the `+` menu, the idea
// window) or an open menu. Radix layers are in the DOM while open; the others are read from their store
// and the URL. While one is open the Grid's keys do nothing either: the Bit popup does not hold the
// focus, so a key could reach a card behind it.
export function isDialogLayerOpen(own: Element | null = null): boolean {
  if (useQuickCaptureStore.getState().activeOverlay !== null) return true;
  if (new URLSearchParams(window.location.search).has("bit")) return true;
  return isLayerDrawn(own);
}

/** A popover is a dialog to a screen reader, and a task window has the launcher opened above it. */
const OPENS_THE_LAUNCHER = `[data-slot="popover-content"], [data-kind="launcher"], ${TASK_WINDOW}`;

/** A modal dialog, a question or a blocking screen, over which `Cmd+K` does nothing (SPEC §Launcher). */
export const isBlockingLayerOpen = (): boolean => blockingLayers().length > 0;

export const blockingLayers = (): Element[] =>
  [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter(
    (layer) => isShown(layer) && !layer.matches(OPENS_THE_LAUNCHER),
  );

/** Whether a question waits for its answer: the task window's own, or one of its step list, which know nothing of each other. */
export const isQuestionOpen = (): boolean => document.querySelector('[role="alertdialog"][data-state="open"]') !== null;

/** Whether something is being dragged, on a Grid, the Calendar, the Ideas page or in the task window. */
export const isDragActive = (): boolean => useToastAnchorStore.getState().dragActive || isRegisteredDragActive();
