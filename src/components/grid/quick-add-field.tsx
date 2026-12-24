"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { useCreateItem, type CreateOutcome } from "@/hooks/use-create-item";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { useGridActions } from "@/hooks/use-grid-actions";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { COMMON_COPY } from "@/lib/copy/common";
import { GRID_COPY } from "@/lib/copy/grid";
import { MENU_COPY } from "@/lib/copy/menu";
import { fill } from "@/lib/copy/resource";
import { WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { isDialogLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { reportCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { isInToastStack } from "@/lib/feedback/toast-stack";
import { gridCell, isFocusFree, type PageCell } from "@/lib/grid-stop";
import { guardSubmitEnter, isImeComposing } from "@/lib/locale/composition";
import { gridOnScreen } from "@/lib/open-item";
import { PRESS_ENDS, swallowPress, whenPressEnds } from "@/lib/press";
import {
  endQuickAdd,
  focusCell,
  isQuickAddTooLong,
  leaveQuickAdd,
  onQuickAddMake,
  quickAddLimit,
  quickAddParent,
} from "@/lib/quick-add-leave";
import { quickAddCells } from "@/lib/utils/quick-add-width";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";
import { changeQuickAdd, closeQuickAdd, openQuickAdd, useQuickAddStore, type OpenField } from "@/stores/quick-add-store";

// Quick add (SPEC §Quick add on an empty cell): the title field in an empty cell. The Grid has one, beside
// its 162 cells and placed over one of them, so its keys and presses are not the Grid's.

const QUICK_ADD = '[data-part="quickadd"]';
/**
 * What lies above the app and leaves the field and its text as they are: a blocking screen, and a dialog, which
 * the user did not leave the field for. The field's own question is one until it has faded out.
 */
const ABOVE =
  '[data-inert-exempt], [data-app-role="restoring-screen"], [role="dialog"], [role="alertdialog"], [data-slot="alert-dialog-overlay"]';

/** Whether a press, a click or the focus on this leaves the open field. */
const isOutside = (target: EventTarget | null): boolean =>
  !(target instanceof Element && target.closest(`${QUICK_ADD}, ${ABOVE}`) !== null) && !isInToastStack(target);

const DIALOG_OR_MENU = '[role="dialog"], [role="alertdialog"], [role="menu"]';

const isMac = () => /mac/i.test(navigator.platform);

/** The empty cell that was pressed, or `null` for something in it that is not the cell. */
function emptyCellOf(target: EventTarget | null): string | null {
  if (!(target instanceof Element) || target.closest("[data-item-shell], [data-menu-anchor]")) return null;
  const cell = target.closest<HTMLElement>("[data-grid-cell]");
  // Only an empty cell is itself the stop.
  return cell?.dataset.gridStop === "" ? (cell.dataset.gridCell ?? null) : null;
}

let isPressed = false;

/**
 * The Grid's `onClick` that opens the field. The press decides: it began on that same empty cell, by the main
 * button, with no menu, dialog or field open. It is read before any of them hears it and goes, and it is what
 * leaves an open field: held there, the page does not hear of it.
 */
export function useQuickAddPress(page: string) {
  // `undefined`: no press since the last click, as when assistive technology clicks.
  const pressed = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const until = new AbortController();
    const during = { capture: true, signal: until.signal };
    window.addEventListener(
      "pointerdown",
      (event) => {
        const { target, button, isPrimary, ctrlKey } = event;
        isPressed = true;
        const isFieldOpen = useQuickAddStore.getState().open !== null;
        const isOurs = !isFieldOpen && isPrimary && button === 0 && !(ctrlKey && isMac()) && !isDialogLayerOpen();
        pressed.current = isOurs ? emptyCellOf(target) : null;
        if (isFieldOpen && isOutside(target) && !leaveQuickAdd()) swallowPress(event);
      },
      during,
    );
    for (const type of PRESS_ENDS) window.addEventListener(type, () => (isPressed = false), during);
    // Assistive technology clicks without a press.
    window.addEventListener(
      "click",
      (event) => {
        if (event.detail !== 0 || useQuickAddStore.getState().open === null || !isOutside(event.target)) return;
        const isLeft = leaveQuickAdd();
        // On another empty cell it only finishes, as a press does.
        if (isLeft && emptyCellOf(event.target) === null) return;
        event.preventDefault();
        event.stopPropagation();
      },
      during,
    );
    return () => {
      isPressed = false;
      until.abort();
    };
  }, []);

  return ({ target, detail, currentTarget }: MouseEvent<HTMLElement>) => {
    const press = detail === 0 ? undefined : pressed.current;
    pressed.current = undefined;
    // What is drawn elsewhere bubbles through React to here.
    if (!currentTarget.contains(target as Element)) return;
    const place = emptyCellOf(target);
    // The layer that a long press opened is there by now, or a field that came back during the press.
    if (place === null || (press !== undefined && press !== place) || useQuickAddStore.getState().open !== null) return;
    if (isDialogLayerOpen() || isDragActive()) return;
    const [x, y] = place.split(",").map(Number);
    openQuickAddAt({ page, x, y });
  };
}

/** The cell whose item is on its way: a second `Enter` there would open a field over the card that comes. */
let arriving: PageCell | null = null;
/** One visit of a Grid page: a late answer brings its field back only in the one it was made in. */
let visit = 0;
/** Read by a call: the React Compiler moves a plain read of a module's `let` to where its value is used, after the answer. */
const currentVisit = () => visit;

/** Opens the field over an empty cell, which is the Grid's stop from then on. */
export function openQuickAddAt(cell: PageCell): void {
  if (arriving !== null && arriving.page === cell.page && arriving.x === cell.x && arriving.y === cell.y) return;
  rememberCell(cell.page, { x: cell.x, y: cell.y });
  openQuickAdd(cell);
}

/** Longer than the Grid takes to draw a create that was rolled back. */
const REDRAW_MS = 500;

type ReadOccupancy = ReturnType<typeof useGridActions>["getGridOccupancy"];

/** Whether the cell holds nothing, in the store and on the screen, which draws a rolled-back create a moment later. */
async function isCellFree(cell: PageCell, readOccupancy: ReadOccupancy): Promise<boolean> {
  for (const until = Date.now() + REDRAW_MS; Date.now() < until; await new Promise((resolve) => setTimeout(resolve, 10))) {
    const drawn = gridCell(cell);
    if (drawn === null) return false;
    if (drawn.getAttribute("data-grid-stop") !== "") continue;
    const taken = await readOccupancy(quickAddParent(cell));
    return !taken.has(`${cell.x},${cell.y}`);
  }
  return false;
}

/** The rolled-back create's field, with its text (SPEC §Quick add, "Failure"). */
async function returnField(cell: PageCell, title: string, madeIn: number, readOccupancy: ReadOccupancy): Promise<void> {
  if (!(await isCellFree(cell, readOccupancy))) return;
  // The press that left the field would leave this one too with its click.
  await whenPressEnds(() => isPressed);
  const isFree =
    visit === madeIn &&
    gridOnScreen() === quickAddParent(cell) &&
    gridCell(cell)?.getAttribute("data-grid-stop") === "" &&
    useQuickAddStore.getState().open === null &&
    !isDialogLayerOpen() &&
    // One that only fades out still gives the focus back, which would leave the field at once.
    document.querySelector(DIALOG_OR_MENU) === null &&
    !isDragActive();
  if (!isFree) return;
  rememberCell(cell.page, { x: cell.x, y: cell.y });
  openQuickAdd(cell, title);
}

/** Tells a create that did not happen; whether it is certain that nothing was made. */
function tellFailure(result: Exclude<CreateOutcome, { outcome: "created" }>, title: string): boolean {
  if (result.outcome !== "refused") {
    // The Grid filled up or went away meanwhile.
    showCreateFailed(title);
    return true;
  }
  reportCreateRefusal(result.error, title);
  return !(result.error instanceof WriteOutcomeUnknownError && result.error.kept !== false);
}

type QuickAddProps = {
  parentId: string | null;
  isTaken: (x: number, y: number) => boolean;
};

/** The Grid's one field, drawn while it is open. It belongs to its page: it goes with the path or `?bit=`. */
export function QuickAdd({ parentId, isTaken }: QuickAddProps) {
  const page = gridPage(parentId);
  const open = useQuickAddStore((state) => state.open);
  const pathname = usePathname();
  const bit = useSearchParams().get("bit");
  const isHere = open !== null && open.page === page && open.bit === bit;
  const createItem = useCreateItem();
  const { getGridOccupancy } = useGridActions();

  // Stays when the Grid goes: a step back in the history makes the item from the next page.
  useEffect(() => {
    onQuickAddMake((field, title) => {
      const { page, x, y } = field;
      const cell = { page, x, y };
      const parentId = quickAddParent(cell);
      const madeIn = currentVisit();
      arriving = cell;
      const onPlaced = (at: { x: number; y: number }) => {
        // Something may have taken the cell: the focus goes with the item, unless it has left that cell.
        if (gridCell(cell)?.contains(document.activeElement)) focusCell({ page, x: at.x, y: at.y });
      };
      const at = { title, cell: { x, y } };
      const request = parentId === null ? ({ ...at, kind: "node", parentId } as const) : ({ ...at, kind: "bit", parentId } as const);
      void createItem(request, onPlaced).then((result) => {
        if (arriving === cell) arriving = null;
        if (result.outcome !== "created" && tellFailure(result, title)) void returnField(cell, title, madeIn, getGridOccupancy);
      });
    });
  }, [createItem, getGridOccupancy]);

  useEffect(() => {
    if (open !== null && !isHere) endQuickAdd();
  }, [open, isHere]);
  useEffect(
    () => () => {
      const { open } = useQuickAddStore.getState();
      // Under the same address the Grid became unavailable, or the app went with its account.
      if (open !== null && gridOnScreen() === quickAddParent(open)) closeQuickAdd();
      else endQuickAdd();
      arriving = null;
      visit += 1;
    },
    [pathname],
  );
  // The card is there: the cell is the Grid's again, whatever the answer waits for.
  useEffect(() => {
    if (arriving !== null && arriving.page === page && isTaken(arriving.x, arriving.y)) arriving = null;
  });
  // The refusal said so before the read that shows it: another item had taken the cell.
  const isOverCard = isHere && open.returned !== null && open.text === open.returned && isTaken(open.x, open.y);
  useEffect(() => {
    const { open } = useQuickAddStore.getState();
    if (!isOverCard || open === null) return;
    closeQuickAdd();
    focusCell(open);
  }, [isOverCard]);

  return (
    <RedrawnScreen>
      {isHere ? <QuickAddField key={open.opening} field={open} isTaken={(x) => isTaken(x, open.y)} /> : null}
      <DiscardQuestion cell={isHere && open.isAsking ? open : null} />
    </RedrawnScreen>
  );
}

/** `Esc` with text in the field. It stands beside the field, so that it can fade out when both go. */
function DiscardQuestion({ cell }: { cell: PageCell | null }) {
  const grid = useScreenCopy(GRID_COPY);
  const common = useScreenCopy(COMMON_COPY);
  const asked = useRef<PageCell | null>(null);
  // At once, while it still fades out: what is typed next is the text's. In an effect, after the one that ends
  // its hold on the focus.
  useEffect(() => {
    const last = asked.current;
    asked.current = cell;
    if (cell !== null || last === null) return;
    const input = document.querySelector<HTMLElement>(`${QUICK_ADD} > input`);
    if (input) input.focus({ preventScroll: true });
    else focusCell(last);
  }, [cell]);

  return (
    <AlertDialog open={cell !== null} onOpenChange={(isOpen) => !isOpen && changeQuickAdd({ isAsking: false })}>
      <AlertDialogContent
        className="gap-5"
        data-width="grid"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (isFocusFree()) document.querySelector<HTMLElement>(`${QUICK_ADD} > input`)?.focus({ preventScroll: true });
        }}
        onKeyDown={dropAnswerRepeats}
        // The second press of a double click on 취소 would take the focus back out of the text.
        onMouseDown={(event) => cell === null && event.preventDefault()}
        tone="stop"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{grid.discardTitle}</AlertDialogTitle>
          <AlertDialogDescription>{grid.discardBody}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{common.cancel}</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={closeQuickAdd}>
            {grid.discard}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Held on, the key that answered would act on what gets the focus. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

type QuickAddFieldProps = {
  field: OpenField;
  /** Whether that column of the field's row holds an item. */
  isTaken: (x: number) => boolean;
};

function QuickAddField({ field: cell, isTaken }: QuickAddFieldProps) {
  const copy = useScreenCopy(GRID_COPY);
  const { shortenTitle } = useScreenCopy(MENU_COPY);
  const { text } = cell;
  const kind = quickAddParent(cell) === null ? "node" : "bit";
  const name = kind === "node" ? copy.projectName : copy.taskName;
  const isTooLong = isQuickAddTooLong(cell);
  const reasonId = useId();
  const fieldRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [sizes, setSizes] = useState({ textWidth: 0, cellWidth: Infinity, gap: 0 });
  const [isScrolled, setScrolled] = useState(false);
  const cells = kind === "node" ? 1 : quickAddCells({ ...sizes, x: cell.x, isTaken });

  // So the press does nothing to the breadcrumb (`useEscapeOrder`).
  useEscapeLayer(true);
  useLayoutEffect(() => {
    const input = inputRef.current;
    input?.focus({ preventScroll: true });
    // One that came back goes on where its text ends.
    input?.setSelectionRange(input.value.length, input.value.length);
  }, []);

  // The width of the text, which a font that arrives late changes too, and of a cell, which the window does.
  useLayoutEffect(() => {
    const [grid, measure] = [fieldRef.current?.parentElement, measureRef.current];
    if (!grid || !measure) return;
    const read = () => {
      const box = document.querySelector(`[data-grid-page="${cell.page}"]`);
      const gap = box ? parseFloat(getComputedStyle(box).columnGap) || 0 : 0;
      setSizes({
        textWidth: measure.getBoundingClientRect().width,
        cellWidth: (grid.clientWidth - (GRID_COLS - 1) * gap) / GRID_COLS || Infinity,
        gap,
      });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(grid);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [cell.page]);
  // Before the first paint with the new text, not a frame later.
  useLayoutEffect(() => {
    const textWidth = measureRef.current?.getBoundingClientRect().width ?? 0;
    setSizes((now) => (now.textWidth === textWidth ? now : { ...now, textWidth }));
  }, [text]);
  useLayoutEffect(() => setScrolled((inputRef.current?.scrollLeft ?? 0) > 0), [text, cells]);

  // The focus on something else leaves it, or comes back; lost to nothing (another tab, a narrow window) it does not.
  useEffect(() => {
    const onFocusIn = ({ target }: FocusEvent) => {
      // Gone with its page, whose next one takes the focus before this stops hearing it (`endQuickAdd` has the text).
      if (inputRef.current === null) return;
      if (target instanceof Element && isOutside(target) && !leaveQuickAdd()) inputRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);

  // Heard on a toast, or with the focus on nothing, too: the field is open there as well.
  const { page, x, y } = cell;
  useEffect(() => {
    const onEscape = (event: globalThis.KeyboardEvent) => {
      // The one that ends a syllable is the keyboard's.
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || isImeComposing(event)) return;
      const { target } = event;
      const isOurs = target === document.body || isInToastStack(target) || fieldRef.current?.contains(target as Element);
      if (!isOurs || isDialogLayerOpen()) return;
      event.preventDefault();
      dropKeyRepeats(event, (key) => key === "Escape");
      if (useQuickAddStore.getState().open?.text.trim()) return changeQuickAdd({ isAsking: true });
      closeQuickAdd();
      focusCell({ page, x, y });
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [page, x, y]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim() !== "") leaveQuickAdd({ focus: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    // In a syllable the key is the keyboard's; if it moves the focus, that leaves the field.
    if (event.key === "Tab" && !isImeComposing(event)) {
      // The browser goes on from the cell, to a toast too.
      if (!leaveQuickAdd({ focus: true })) event.preventDefault();
      return;
    }
    guardSubmitEnter(event);
    // Held, it would open the card that gets the focus.
    if (!isImeComposing(event)) dropKeyRepeats(event, (key) => key === "Enter");
  }

  // Beside the line of text (the rest of the cell, the `↵`) a press would take the focus to nothing.
  function onMouseDown(event: MouseEvent<HTMLElement>) {
    if (event.target === inputRef.current) return;
    event.preventDefault();
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <form
      ref={fieldRef}
      data-cells={cells}
      data-kind={kind}
      data-part="quickadd"
      onKeyDown={onKeyDown}
      onMouseDown={onMouseDown}
      onSubmit={submit}
      style={{ "--quickadd-x": cell.x, "--quickadd-y": cell.y, "--quickadd-cells": cells, "--grid-cols": GRID_COLS, "--grid-rows": GRID_ROWS } as CSSProperties}
    >
      <input
        ref={inputRef}
        aria-describedby={isTooLong ? reasonId : undefined}
        aria-invalid={isTooLong ? true : undefined}
        aria-label={name}
        autoComplete="off"
        data-scrolled={isScrolled ? "" : undefined}
        enterKeyHint="done"
        onChange={(event) => changeQuickAdd({ text: event.target.value })}
        onScroll={(event) => setScrolled(event.currentTarget.scrollLeft > 0)}
        placeholder={name}
        spellCheck={false}
        type="text"
        value={text}
      />
      <kbd aria-hidden="true">↵</kbd>
      <span aria-hidden="true" data-slot="quickadd-measure">
        <span ref={measureRef}>{text}</span>
      </span>
      <span
        data-above={cell.y === GRID_ROWS - 1 ? "" : undefined}
        data-end={cell.x >= GRID_COLS / 2 ? "" : undefined}
        data-slot="quickadd-reason"
        id={reasonId}
        role="status"
      >
        {isTooLong ? fill(shortenTitle, { n: quickAddLimit(cell) }) : null}
      </span>
    </form>
  );
}
