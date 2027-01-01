import { afterSmallLayersClose, dropKeyRepeats, THEME_WINDOW } from "@/components/ui/menu-part";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { isBlockingLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { isFocusFree, isGridEntryWanted, returnFocus, TASK_WINDOW } from "@/lib/grid-stop";
import { leaveQuickAdd } from "@/lib/quick-add-leave";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

// The one way into the launcher (SPEC §Launcher, Opening and closing), for `Cmd+K` and the sidebar.

let isOpening = false;

/** It was asked for, and waits for the small layers to close. */
export const isLauncherOpening = (): boolean => isOpening;

export function openLauncher(): void {
  const { activeOverlay } = useQuickCaptureStore.getState();
  if (isOpening || activeOverlay === "launcher" || isDragActive() || isBlockingLayerOpen()) return;
  // A quick-add field that holds its text says why; left, its cell gets the focus back from the launcher.
  if (!leaveQuickAdd({ focus: true })) return;
  isOpening = true;
  // Each small layer gives the focus back as it goes, and the launcher then remembers what has it.
  afterSmallLayersClose((areGone) => {
    isOpening = false;
    if (!areGone || isDragActive() || isBlockingLayerOpen()) return;
    useQuickCaptureStore.getState().openLauncher(isFocusFree() ? null : document.activeElement);
  });
}

/** The open drawer or chooser of the Favorites, which holds the focus as a window does, though it is only a popover. */
const openPopover = (): Element | null =>
  document.querySelector('[data-slot="popover-content"][data-state="open"]:has([data-slot="sidebar-drawer"], [data-slot="sidebar-chooser"])');

const isThemeWindowOpen = (): boolean => document.querySelector(`${THEME_WINDOW}[data-state="open"]`) !== null;

/** Before a toast over the open `+` menu, drawer, chooser or theme window opens something: that layer, which holds the focus, goes first. */
export async function closeRailLayers(): Promise<void> {
  if (useQuickCaptureStore.getState().activeOverlay !== "entry" && openPopover() === null && !isThemeWindowOpen()) return;
  await new Promise((done) => afterSmallLayersClose(done));
  // Asked for, and not drawn yet.
  const { activeOverlay, closeAll } = useQuickCaptureStore.getState();
  if (activeOverlay === "entry") closeAll();
}

/** Whether the element can still get the focus back, and is not in the part that is replaced. */
const keepsItsPlace = (opener: Element | null, replaced: Element | null): boolean =>
  opener !== null && opener.isConnected && !opener.matches(":disabled") && opener.closest("[inert]") === null && !replaced?.contains(opener);

/**
 * For a part that would take the focus as it changes while the launcher, the idea window or the create window is open (an editor
 * that saved and closed): that window keeps the focus, and gives it to that part when it closes if what had it is gone.
 * The drawer and the chooser of the Favorites keep it too, and closed give it to their own button.
 * `replaced`: a part whose own elements no longer hold it, though they are there. False with neither.
 * The editor asks before it takes the focus, since losing it again would send a
 * refused text once more.
 */
export function passLauncherOpener(element: Element | null, replaced: Element | null = null): boolean {
  if (openPopover()?.contains(document.activeElement)) return true;
  const { activeOverlay, launcher, idea, createDialog, createOpener } = useQuickCaptureStore.getState();
  if (activeOverlay === null && createDialog !== null) {
    if (element !== null && !keepsItsPlace(createOpener, replaced)) useQuickCaptureStore.setState({ createOpener: element });
    return true;
  }
  if (activeOverlay !== "launcher" && activeOverlay !== "scratch") return false;
  const isLauncher = activeOverlay === "launcher";
  if (element !== null && !keepsItsPlace((isLauncher ? launcher : idea).opener, replaced)) {
    useQuickCaptureStore.setState(isLauncher ? { launcher: { ...launcher, opener: element } } : { idea: { ...idea, opener: element } });
  }
  return true;
}

/** The launcher fades out over a question that has the focus already, and the user is still typing. */
const UNSEEN_MS = 500;
/** Longer than a dialog takes to go with its motion. */
const QUESTION_GONE_MS = 300;
const ANSWERS = new Set(["Enter", " ", "Escape"]);

/**
 * A question of the page closed the launcher. The keys that would answer it do nothing until it can have been
 * seen. It remembers the launcher's field, which is gone, as what had the focus: once it is answered, what
 * had the focus before the launcher gets it, unless something else has or the page goes to another one.
 */
export function yieldToQuestion(opener: Element | null): void {
  dropUnseenAnswers();
  const page = () => window.location.pathname + window.location.search;
  const asked = page();
  const wait = () => {
    if (page() !== asked) return;
    if (isBlockingLayerOpen()) return void setTimeout(wait, 100);
    setTimeout(() => {
      if (page() === asked && isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) giveFocusBack(opener);
    }, QUESTION_GONE_MS);
  };
  wait();
}

/** The keys that would answer a question do nothing until it can have been seen: the user is still typing. */
export function dropUnseenAnswers(): void {
  const unseen = new AbortController();
  window.addEventListener(
    "keydown",
    (event) => {
      if (!ANSWERS.has(event.key)) return;
      // Held on, it does not answer later either.
      dropKeyRepeats(event, (key) => ANSWERS.has(key));
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true, signal: unseen.signal },
  );
  setTimeout(() => unseen.abort(), UNSEEN_MS);
}

/**
 * What had the focus before the launcher or the idea window gets it. With a task window open that window does,
 * unless it was something in it: a click on a card leaves the focus on the card, which lies behind.
 */
export function giveFocusBack(opener: Element | null): void {
  const taskWindow = document.querySelector(TASK_WINDOW);
  if (taskWindow !== null) returnFocus(taskWindow.contains(opener) ? opener : taskWindow);
  else if (opener !== null) returnFocus(opener);
}
