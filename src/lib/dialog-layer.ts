import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useSearchStore } from "@/stores/search-store";

/** Whether a dialog or menu is in the page. One that only fades out is not: it, or what holds it, says `closed`. */
export const isLayerDrawn = (): boolean =>
  [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"]')].some(
    (layer) => layer.closest('[data-state="closed"]') === null,
  );

// A layer above the Grid and its breadcrumb (SPEC §Breadcrumb reveal and Home button, the Escape
// order): the dialog layer (a dialog, the Bit popup, the palette, the Search overlay, the `+` entry
// surface, the Scratch modal) or an open menu. Radix layers are in the DOM while open; the others are
// read from their stores and the URL. While one is open the Grid's keys do nothing either: the Bit
// popup does not hold the focus, so a key could reach a card behind it.
export function isDialogLayerOpen(): boolean {
  if (useQuickCaptureStore.getState().activeOverlay !== null) return true;
  if (useSearchStore.getState().isOpen) return true;
  if (new URLSearchParams(window.location.search).has("bit")) return true;
  return isLayerDrawn();
}
