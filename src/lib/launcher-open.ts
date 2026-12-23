import { afterSmallLayersClose } from "@/components/ui/menu-part";
import { isBlockingLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { focusAddButton, isFocusFree } from "@/lib/grid-stop";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

// The one way into the launcher (SPEC §Launcher, Opening and closing), for `Cmd+K` and the sidebar.

let isOpening = false;

export function openLauncher(): void {
  const { activeOverlay, closeAll } = useQuickCaptureStore.getState();
  if (isOpening || activeOverlay === "launcher" || isDragActive() || isBlockingLayerOpen()) return;
  if (activeOverlay === "entry") {
    closeAll();
    focusAddButton();
  }
  isOpening = true;
  // Each small layer gives the focus back as it goes, and the launcher then remembers what has it.
  afterSmallLayersClose((areGone) => {
    isOpening = false;
    if (!areGone || isDragActive() || isBlockingLayerOpen()) return;
    useQuickCaptureStore.getState().openLauncher(isFocusFree() ? null : document.activeElement);
  });
}

/**
 * For a part that would take the focus as it changes while the launcher is open (an editor that saved and
 * closed): the launcher keeps the focus and gives it to that part when it closes. False with no launcher.
 * The editor asks before it takes the focus, since losing it again would send a refused text once more.
 */
export function passLauncherOpener(element: Element | null): boolean {
  const { activeOverlay, launcher } = useQuickCaptureStore.getState();
  if (activeOverlay !== "launcher") return false;
  if (element !== null) useQuickCaptureStore.setState({ launcher: { ...launcher, opener: element } });
  return true;
}
