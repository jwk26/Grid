"use client";

import { getConnectionMonitor } from "@/lib/db/connection";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, MoreHorizontal } from "lucide-react";
import { ChunkPool } from "@/components/bit-detail/chunk-pool";
import { EditableTitle } from "@/components/bit-detail/editable-title";
import { ParentLine } from "@/components/bit-detail/parent-line";
import { CutTitle, useCardTooltips } from "@/components/grid/cut-title-tooltip";
import { ItemMenuRows } from "@/components/grid/item-menu";
import { titleState } from "@/components/item-window/item-form";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import { PullWindow, type PullRequest } from "@/components/shared/pull-window";
import { WINDOW_VEIL } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { useBitDetail } from "@/hooks/use-bit-detail";
import { useDeadlineQuestion } from "@/hooks/use-deadline-question";
import { useHoldFocus } from "@/hooks/use-hold-focus";
import { bitDetailPopupVariants } from "@/lib/animations/layout";
import type { Bit, Chunk, Node } from "@/types";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { usePressOver } from "@/hooks/use-press-over";
import { useOpening } from "@/hooks/use-opening";
import { afterWaitingDue, dropWaitingDue, newestDues, waitingDues, type WaitingDue } from "@/hooks/waiting-due";
import { isPromoting, promoteBit, useIsPromoting } from "@/hooks/use-promote-bit";
import { dropWindowFocus, isWindowFocusWanted, registerBitWindow, takeWindowFocus, type WindowPlace } from "@/lib/bit-window-focus";
import { showTitleDropped } from "@/lib/feedback/create-refusal";
import { tellDeadlineFailure } from "@/lib/feedback/deadline-failure";
import { isFocusFree, returnFocus, takeGridAfterWindow } from "@/lib/grid-stop";
import { passLauncherOpener } from "@/lib/launcher-open";
import { COMMON_COPY } from "@/lib/copy/common";
import { LOADING, PENDING_SENTENCE } from "@/lib/copy/feedback";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { MENU_COPY } from "@/lib/copy/menu";
import { fill, pickCopy } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { isQuestionOpen } from "@/lib/dialog-layer";
import { isImeComposing } from "@/lib/locale/composition";
import { swallowSecondPress } from "@/lib/press";
import { agree, extendsParent, isLaterThanParent, mustAsk, sameDue, type Agreement, type Due } from "@/lib/utils/deadline-question";
import { listPull, pullOf, type PullRow } from "@/lib/utils/pull-deadlines";
import { gridPage, rememberCell } from "@/stores/grid-focus-store";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

type Priority = Bit["priority"];
const PRIORITY_CYCLE: Priority[] = ["high", "mid", "low", null];
const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * What lies over the window and holds the focus itself: a menu, a toast, the launcher or the idea window, the create
 * window. They take it as they are drawn, before the window knows of them. A question does too, but its answer gives
 * it back.
 */
const ABOVE = '[role="menu"], [data-sonner-toaster], [data-surface="window"], [data-slot="item-window"]';
const TAB_STOPS = 'button:not([disabled]), textarea, input, [tabindex]';

/** `sending`: the text that is on its way, this one or an earlier one. */
type TypedText = { text: string; isSent: boolean; sending?: TypedText };
/** What was typed in the title. `bit`: as last read. */
type Draft = { bit: Bit; title?: TypedText };
/** A time that is being typed, for the Bit it is typed for. */
type DueDraft = { bit: Bit; due: Due };
/** A finished date. `pulled`: the later steps that the user chose to move along, once that was answered. */
type DueChoice = { target: Bit; due: Due; pulled?: readonly PullRow[] };
/** The question about later steps, after the one about the project (`agreement`) when there was one. */
type PullAsked = { choice: DueChoice; agreement: Agreement | null; request: PullRequest };

/** Drops what was typed. An earlier text that is on its way is still to be answered. */
function forget(from: Draft) {
  const typed = from.title;
  if (typed?.sending && typed.sending !== typed) from.title = typed.sending;
  else if (typed && !typed.isSent) delete from.title;
}

const isTooLong = (text: string) => titleState("bit", text).over > 0;

function nextPriority(current: Priority): Priority {
  const idx = PRIORITY_CYCLE.indexOf(current);
  return PRIORITY_CYCLE[(idx + 1) % PRIORITY_CYCLE.length];
}

function isDeadlineConflictError(error: unknown): error is Error & { conflictType: "child_exceeds_parent" } {
  return error instanceof Error && error.name === "DeadlineConflictError";
}

/** `Tab` at the window's edge goes on at its other one, and comes in when the focus is on nothing. */
function keepTabInside(event: KeyboardEvent, window: HTMLElement | null) {
  const focused = document.activeElement;
  if (window === null || !(isFocusFree() || window.contains(focused))) return;
  const stops = [...window.querySelectorAll<HTMLElement>(TAB_STOPS)].filter((stop) => stop.tabIndex >= 0);
  const [first, last] = [stops[0], stops.at(-1)];
  const isAtEdge = isFocusFree() || focused === window || focused === (event.shiftKey ? first : last);
  if (!isAtEdge) return;
  event.preventDefault();
  (event.shiftKey ? last : first)?.focus();
}

export function BitDetailPopup() {
  const { readParent, readTask, readTaskAgain, updateBit, moveToTrash } = useBitDetailActions();
  const { bit, chunks, parentNode, isOpen, unavailable, close } = useBitDetail();
  const language = useLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(TASK_WINDOW_COPY, language);
  /** What the title shows while it is not what is stored; `null` for the stored one. */
  const [localTitle, setLocalTitle] = useState<string | null>(null);
  const [isTitleOpen, setTitleOpen] = useState(false);
  const [timeDraft, setTimeDraft] = useState<Due | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const tooltips = useCardTooltips({ inWindow: true });
  // It only fades in then.
  const isStill = useReducedMotion() === true;
  // What a press is made on moves when the title folds: it waits for the press that left the field, and so
  // does a time whose small window that press closed.
  const pressOver = usePressOver();

  // The local fields empty when a Bit opens. The id goes back to null with the Bit, since the popup
  // stays mounted: the same Bit opened again shows its saved text, not what was typed before.
  const bitId = bit?.id ?? null;
  const promoting = useIsPromoting(bitId);
  const beginAnswer = useOpening(bitId);
  /** The date of each task that waits to be sent: it shows at once, in the window opened again too. */
  const [shownDues, setShownDues] = useState<ReadonlyMap<string, Due>>(new Map());
  const showDue = useCallback((id: string, due: Due | null) => {
    setShownDues((now) => {
      if (due === null && !now.has(id)) return now;
      const next = new Map(now);
      if (due === null) next.delete(id);
      else next.set(id, due);
      return next;
    });
  }, []);
  /** Ends what that very date shows, not a newer one. */
  const unshowDue = (id: string, due: Due) => setShownDues((now) => (now.get(id) === due ? new Map([...now].filter(([one]) => one !== id)) : now));
  const shownDue = bitId === null ? undefined : shownDues.get(bitId);
  if (bit && shownDue !== undefined && sameDue(shownDue, bit)) showDue(bit.id, null);
  const endWaiting = useCallback(
    (id: string) => {
      dropWaitingDue(id);
      showDue(id, null);
    },
    [showDue],
  );
  /** Whether a finished choice is to be saved. The stored date chosen again takes a waiting save back. */
  const isNewDue = useCallback(
    (due: Due, stored: Bit) => {
      const save = waitingDues.get(stored.id);
      if (save !== undefined && sameDue(due, save.due)) return false;
      if (!sameDue(due, stored)) return true;
      endWaiting(stored.id);
      return false;
    },
    [endWaiting],
  );
  const question = useDeadlineQuestion<DueChoice, Node>({
    parents: parentNode,
    judge: ({ due }, parent) => (isLaterThanParent(due, parent) ? "ask" : "fits"),
    // The project's date moved out of the way.
    onSettled: (choice) => choice.target.id === bitId && askSteps(choice, null),
  });
  const [pullAsked, setPullAsked] = useState<PullAsked | null>(null);
  const [filledFor, setFilledFor] = useState<string | null>(null);
  if (bitId !== filledFor) {
    setFilledFor(bitId);
    // A drop or the × on the Calendar took its place since the window was open.
    if (bitId !== null && shownDue !== undefined && waitingDues.get(bitId)?.due !== shownDue && newestDues.get(bitId) !== shownDue) showDue(bitId, null);
    // A window that went away with one of these open does not hand it on to the next one.
    question.close();
    setPullAsked(null);
    setMenuOpen(false);
    setLocalTitle(null);
    setTitleOpen(false);
    setTimeDraft(null);
  }

  // What was typed in the title and is not known to be saved. The field saves when it loses the focus, which
  // the window's closing does not count as: what is unsent then is sent then, unless the Bit itself went away.
  const draft = useRef<Draft | null>(null);
  const dueDraft = useRef<DueDraft | null>(null);
  function typeTitle(text: string) {
    if (!bit) return;
    setLocalTitle(text);
    if (draft.current?.bit.id !== bit.id) draft.current = { bit };
    // Typed back to what is on its way: that one's answer is this one's too.
    const { sending } = draft.current.title ?? {};
    // Typed back to what is saved: nothing was changed here.
    if (sending === undefined && text === bit.title) return forget(draft.current);
    draft.current.title = sending?.text === text ? sending : { text, isSent: false, sending };
  }

  /** After an answer: what is still to be saved shows in the open field; with nothing left the stored title does. */
  const settleTitle = useCallback((from: Draft) => {
    if (draft.current !== from || document.activeElement === titleRef.current) return;
    const typed = from.title;
    if (typed === undefined) setLocalTitle(null);
    else if (!typed.isSent) {
      setLocalTitle(typed.text);
      setTitleOpen(true);
    }
  }, []);

  /** Sends what was typed. A refusal leaves it to be sent again; any other answer, an unknown one too, ends it. */
  const send = useCallback(
    async (from: Draft) => {
      const typed = from.title;
      if (typed === undefined || typed.isSent) return;
      const value = typed.text.trim();
      // Another text on its way may still arrive, so the one it stands against is sent.
      const isSettled = !typed.sending || typed.sending.text.trim() === value;
      if (value === from.bit.title && isSettled) return forget(from);
      typed.isSent = true;
      typed.sending = typed;
      const error: unknown = await updateBit(from.bit.id, { title: value }).then(() => null, (refusal: unknown) => refusal);
      const isRefused = error !== null && (!(error instanceof WriteOutcomeUnknownError) || error.kept === false);
      if (isRefused) typed.isSent = false;
      else if (from.title === typed) delete from.title;
      if (from.title?.sending === typed) from.title.sending = undefined;
      settleTitle(from);
      if (error !== null) dropReportedFailure(error);
    },
    [updateBit, settleTitle],
  );
  useEffect(() => {
    if (unavailable) {
      draft.current = null;
      dueDraft.current = null;
    }
    const typing = dueDraft.current;
    if (typing !== null && typing.bit.id !== bit?.id) {
      dueDraft.current = null;
      // The window went with its small one open. There is nobody left to ask, so a toast tells a refusal.
      const { bit: typed, due } = typing;
      if (isNewDue(due, typed)) {
        // One that still waits goes first; when it sends nothing, a time of its day is of no use.
        void afterWaitingDue(typed.id)
          .then((isSent) => {
            if (!isSent) return;
            showDue(typed.id, null);
            return updateBit(typed.id, due);
          })
          .catch(dropReportedFailure);
      }
    }
    const from = draft.current;
    if (from === null) return;
    if (bit && from.bit.id === bit.id) {
      from.bit = bit;
      return;
    }
    draft.current = null;
    const text = from.title?.text ?? "";
    if (text.trim() === "") delete from.title;
    // It cannot be saved and goes with the window; its toast lets it be read.
    if (isTooLong(text)) showTitleDropped(text);
    else void send(from);
  }, [bit, unavailable, send, updateBit, isNewDue, showDue]);

  // An open window keeps the focus from what the page behind does with it, as a late answer comes.
  const lastFocused = useRef<HTMLElement | null>(null);
  const isShown = bitId !== null && !unavailable;
  // Nor does it hear their questions.
  const isCovered = useQuickCaptureStore((state) => state.activeOverlay !== null || state.createDialog !== null);
  const takeBack = () => (lastFocused.current?.isConnected ? lastFocused.current : windowRef.current)?.focus({ preventScroll: true });
  useHoldFocus({
    isActive: isShown && !isCovered,
    windowRef,
    takeBack,
    above: ABOVE,
  });
  // Once a question has gone, what had the focus gets it: until then the question holds it.
  const isAsking = question.asked !== null || pullAsked !== null;
  const isAskingNow = useRef(false);
  const onAnswered = useEffectEvent(takeBack);
  useEffect(() => {
    // A step's question that is still open has the keys.
    if (isAskingNow.current && !isAsking && isShown && !isQuestionOpen()) onAnswered();
    isAskingNow.current = isAsking;
  }, [isAsking, isShown]);

  // The window takes the focus once the Bit is read; for a step found in the launcher, that step. What had it
  // gets it back when the window closes, or the card in its Grid.
  const registered = useRef<(() => void) | null>(null);
  const beginFocus = useEffectEvent((id: string): Element | null => {
    const focusAt = (at: WindowPlace) => {
      const step = typeof at === "object" ? windowRef.current?.querySelector<HTMLElement>(`[data-step-id="${at.stepId}"]`) : null;
      step?.scrollIntoView?.({ block: "center" });
      // A step that went away meanwhile leaves the window.
      (step ?? windowRef.current)?.focus({ preventScroll: true });
    };
    const wish = takeWindowFocus(id);
    const opener = wish ? wish.opener : isFocusFree() ? null : document.activeElement;
    // Opened by its address, or from a page that is gone: the card's cell is its Grid's stop then.
    if (!opener?.isConnected && bit) rememberCell(gridPage(bit.parentId), bit);
    // One that lies over it already keeps the focus, and gives it to the window as it closes.
    if (!passLauncherOpener(windowRef.current)) focusAt(wish?.at ?? "window");
    registered.current = registerBitWindow(id, focusAt);
    return opener;
  });
  useEffect(() => {
    if (unavailable) {
      // It never shows, or shows no more: no wish waits for the next window.
      const wish = dropWindowFocus();
      if (isFocusFree()) returnFocus(wish?.opener ?? null);
      return;
    }
    if (bitId === null) return;
    const opener = beginFocus(bitId);
    return () => {
      registered.current?.();
      // The window may close by itself while the user is already somewhere else, or for another window.
      if (isFocusFree() && !isWindowFocusWanted()) returnFocus(opener);
    };
  }, [bitId, unavailable]);
  // The project under the window was chosen in the launcher.
  useEffect(() => {
    if (!isOpen && takeGridAfterWindow()) returnFocus(null);
  }, [isOpen]);

  // One `Esc` closes one layer. The window is the last to hear the key, after every listener on the
  // document, and leaves a press that a layer over it or a field in it has taken. A new one of either takes
  // its `Esc` with `preventDefault`. `Tab` goes round in the window.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      // One that ends a composition is the text's, in a field here or over it.
      if (isImeComposing(event)) return;
      if (event.key === "Tab" && !event.defaultPrevented) return keepTabInside(event, windowRef.current);
      if (event.key !== "Escape" || event.repeat) return;
      if (!event.defaultPrevented) return close();
      // What took it may have gone with the focus, such as a step's field.
      setTimeout(() => isFocusFree() && windowRef.current?.focus());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  // One press of `Enter` or `Space` does one thing (mi-15): held, it would press a button again and again,
  // one write each. In a field the same keys type.
  function handleKeyDownCapture(event: ReactKeyboardEvent<HTMLElement>) {
    if (!(event.target as Element).matches("input, textarea")) dropKeyRepeats(event);
  }

  /** The question comes again: for the project as read, and never by itself or in place of another one. */
  function askAgain(choice: DueChoice, project: Node) {
    // A menu would keep the keys.
    setMenuOpen(false);
    question.ask(choice, project);
  }

  /** One call for the date, the project's when that was agreed to, and the steps that go along. */
  async function saveDue(choice: DueChoice, agreement: Agreement | null) {
    const { target, due, pulled } = choice;
    const { id, title } = target;
    const isCurrent = beginAnswer();
    // The question is this Bit's: over another one it would write the deadline there.
    const canAsk = () => isCurrent() && !isAskingNow.current && !isQuestionOpen() && !isPromoting(id);
    endWaiting(id);
    let isExtended = extendsParent(due, parentNode, agreement);
    let steps = chunks;
    let place = {};
    let settle: (isSent: boolean) => void = () => {};
    if (isExtended) {
      // Another device can have moved the task: the yes was for that project alone.
      const mine: WaitingDue = { due, sent: new Promise((resolve) => (settle = resolve)) };
      waitingDues.set(id, mine);
      showDue(id, due);
      const again = await readTaskAgain(id).catch((error: Error) => ({ error }));
      // Chosen anew meanwhile, here or by a drop on the Calendar, of which the window does not know.
      if (waitingDues.get(id) !== mine) {
        unshowDue(id, due);
        return settle(false);
      }
      const sendNothing = (error: Error, isReplaced = false) => {
        endWaiting(id);
        tellDeadlineFailure(error, title, { isReplaced, isExtended: true, hasPulled: pulled !== undefined && pulled.length > 0 });
        settle(false);
      };
      if (again.error !== null) return sendNothing(again.error);
      const { task, isRedated } = again;
      if (!isCurrent() && isRedated) return sendNothing(new Error("The date was changed after the window was left"), true);
      if (task.project !== null && mustAsk(due, task.project, agreement)) {
        if (!canAsk()) return sendNothing(new Error("The task is in another project by now"));
        endWaiting(id);
        askAgain(choice, task.project);
        return settle(false);
      }
      isExtended = extendsParent(due, task.project, agreement);
      steps = task.steps;
      if (isExtended) place = again.place;
      waitingDues.delete(id);
    }
    newestDues.set(id, due);
    // What another tab changed meanwhile is left as it is.
    const pull = pulled === undefined ? null : pullOf(pulled, { nodes: [], bits: [], chunks: steps });
    const options = { report: false, ...(isExtended ? { extendParent: true } : {}), ...(pull === null ? {} : { pull }) };
    const sending = updateBit(id, { ...due, ...place }, options).then(
      () => null,
      (refusal: unknown) => refusal,
    );
    settle(true);
    const error: unknown = await sending;
    unshowDue(id, due);
    if (error === null) return;
    // Whether a newer one takes its place is known once that one has been sent, or not; it may have asked by then.
    const isLate = waitingDues.has(id);
    await afterWaitingDue(id);
    const isReplaced = () => newestDues.get(id) !== due || waitingDues.has(id);
    const tell = () => tellDeadlineFailure(error, title, { isReplaced: isReplaced(), isExtended, hasPulled: pull !== null });
    if (!isDeadlineConflictError(error)) return tell();
    // Another tab moved the project's date. Another one sent since then has taken this one's place.
    const parent = await readParent(id);
    if (!isLate && !isReplaced() && canAsk() && parent && isLaterThanParent(due, parent)) askAgain(choice, parent);
    else tell();
  }

  /** The steps that would be later than the new date are asked about, once; then it is saved. */
  function askSteps(choice: DueChoice, agreement: Agreement | null, now?: Chunk[]) {
    const { target, due, pulled } = choice;
    // As it is now: another tab can have moved it while the question about the project was open. With `now` it was just read.
    const { deadline, deadlineAllDay } = now === undefined && bit?.id === target.id ? bit : target;
    const before: Due = { deadline, deadlineAllDay };
    const rows = pulled === undefined ? listPull({ table: "bits", id: target.id }, { before, due, rows: { nodes: [], bits: [], chunks: now ?? chunks } }) : [];
    if (rows.length === 0 || due.deadline === null) return void saveDue(choice, agreement);
    setMenuOpen(false);
    setPullAsked({ choice, agreement, request: { kind: "task", title: target.title, before, due: { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay }, rows } });
  }

  /** Each question goes as it is answered. */
  function answerDue(isExtended: boolean) {
    const { choice, parents } = question.asked ?? {};
    question.close();
    if (isExtended && choice !== undefined && parents !== undefined) askSteps(choice, agree(choice.due, parents));
  }
  function answerSteps(pulled: readonly PullRow[]) {
    if (pullAsked === null) return;
    const { agreement } = pullAsked;
    const choice = { ...pullAsked.choice, pulled };
    setPullAsked(null);
    // The yes was for the project as it was then: moved into another one, or that one moved earlier, it is asked anew.
    if (parentNode && mustAsk(choice.due, parentNode, agreement)) question.ask(choice);
    else void saveDue(choice, agreement);
  }

  const isLayerPressed = useRef(false);

  // An unavailable Bit never shows: the hook is already taking `?bit=` out of the URL (ST31).
  if (!isOpen || unavailable) return null;

  /** A finished choice. One later than the project's is asked about before anything is sent. */
  function choose(target: Bit, due: Due, now?: { project: Node | null; steps: Chunk[] }) {
    question.close();
    setPullAsked(null);
    if (!isLaterThanParent(due, now ? now.project : parentNode)) return askSteps({ target, due }, null, now?.steps);
    // A menu that the same press opened would keep the keys.
    setMenuOpen(false);
    question.ask({ target, due });
  }
  function dropTime() {
    dueDraft.current = null;
    setTimeDraft(null);
  }
  /** A digit only shows. A date, a shortcut or a `×` is saved, with what was typed before it. */
  function handleDue(due: Due, isTyping?: boolean) {
    if (!bit) return;
    if (isTyping) {
      dueDraft.current = { bit, due };
      return setTimeDraft(due);
    }
    dropTime();
    if (isNewDue(due, bit)) choose(bit, due);
  }
  /** The small window for a time closed; the press that closed it may choose another date first, with that time. */
  async function handleTimeDone() {
    const typed = dueDraft.current;
    if (typed === null) return;
    await pressOver();
    if (dueDraft.current !== typed) return;
    // That press may have finished a step, or cleared its date.
    const now = await readTask(typed.bit.id);
    // Chosen anew meanwhile, or gone with the window, which saved it.
    if (dueDraft.current !== typed || now === null) return;
    dropTime();
    if (isNewDue(typed.due, now.bit)) choose(now.bit, typed.due, now);
  }

  async function handleTitleLeave(isAway: boolean) {
    if (!bit) return;
    const from = draft.current?.bit.id === bit.id ? draft.current : null;
    const typed = from?.title;
    // Too long, it stays as it is, with its line.
    if (typed && !typed.isSent && isTooLong(typed.text)) return;
    // Nothing typed: what the field shows may be older than the title that another tab gave it since.
    if (from === null || typed === undefined || !typed.text.trim()) {
      if (from) forget(from);
      setLocalTitle(null);
    } else void send(from);
    if (isAway) return;
    const isCurrent = beginAnswer();
    await pressOver();
    // Pressed again meanwhile, or refused already.
    if (!isCurrent() || document.activeElement === titleRef.current) return;
    if (draft.current?.title === undefined || draft.current.title.isSent) setTitleOpen(false);
  }

  async function handlePriorityToggle() {
    if (!bit) return;
    await updateBit(bit.id, { priority: nextPriority(bit.priority) }).catch(dropReportedFailure);
  }

  async function handleMoveToTrash() {
    if (!bit) return;
    // The Bit hides at once (SPEC Write feel, group 2), so the popup closes before the answer
    // instead of showing its loader for the round trip.
    // Offline, the gate stops the write and shows its toast: nothing changes, so the popup stays.
    const offline = getConnectionMonitor().isOffline();
    const moved = moveToTrash({ id: bit.id, type: "bit" });
    if (!offline) {
      // Not saved to a Bit in Trash as the window closes.
      draft.current = null;
      dueDraft.current = null;
      endWaiting(bit.id);
      close();
    }
    await moved;
  }

  async function handleStatusToggle() {
    if (!bit) return;
    await updateBit(bit.id, {
      status: bit.status === "complete" ? "active" : "complete",
    }).catch(dropReportedFailure);
  }

  async function handlePromoteToNode() {
    if (!bit) return;
    // The window closes with its Bit (`useBitDetail`). Closing it here, after the wait, could close
    // another Bit's window or go back to the Grid this one was opened in.
    await promoteBit(bit);
  }

  // H21: a Scratch has no menu; it is trashed only through Pool Trash or the Retro Mac [X].
  const menuLevel = parentNode !== null && parentNode.systemRole !== "inbox" ? parentNode.level : null;
  const completedCount = chunks.filter((chunk) => chunk.status === "complete").length;
  const totalCount = chunks.length;
  const ringRatio = totalCount > 0 ? completedCount / totalCount : 0;
  const isDone = bit?.status === "complete";
  const { deadline: askedDeadline = null, deadlineAllDay = false } = question.asked?.choice.due ?? {};
  const asked = askedDeadline === null ? null : { deadline: askedDeadline, deadlineAllDay };
  const parent = question.asked?.parents;
  const askedParent = parent && parent.deadline !== null ? { title: parent.title, deadline: parent.deadline, deadlineAllDay: parent.deadlineAllDay } : null;
  const priorityName = {
    high: common.priorityHigh,
    mid: common.priorityMedium,
    low: common.priorityLow,
    none: copy.noPriority,
  }[bit?.priority ?? "none"];

  return (
    <RedrawnScreen>
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            aria-hidden="true"
            className={`absolute inset-0 ${WINDOW_VEIL}`}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-slot="task-veil"
            onPointerDownCapture={() => {
              isLayerPressed.current = document.querySelector('[data-slot="popover-content"][data-state="open"]') !== null;
            }}
            onClick={(event: ReactMouseEvent) => {
              // Not the second press of a double click on the card, nor one that closed a small window.
              if (event.detail > 1 || isLayerPressed.current) return;
              swallowSecondPress(event);
              close();
            }}
          />
          <motion.div
            ref={windowRef}
            role="dialog"
            data-app-role="task-window"
            data-kind="task"
            data-slot="task-window"
            data-surface="dialog"
            aria-modal="true"
            aria-label={bit?.title ?? common.task}
            tabIndex={-1}
            className="relative z-10 outline-none"
            variants={bitDetailPopupVariants}
            onFocus={(event: FocusEvent<HTMLElement>) => {
              if (windowRef.current?.contains(event.target)) lastFocused.current = event.target;
            }}
            onKeyDownCapture={handleKeyDownCapture}
            initial={isStill ? { opacity: 0 } : "hidden"}
            animate="visible"
            exit={isStill ? { opacity: 0 } : "exit"}
          >
            {bit ? (
              <>
                <header data-slot="task-head">
                  {/* An idea has no project yet. */}
                  {parentNode !== null && parentNode.systemRole === null ? <ParentLine node={parentNode} /> : null}
                  <div data-slot="task-title-row" data-editing={isTitleOpen ? "" : undefined}>
                    <EditableTitle
                      fieldRef={titleRef}
                      isEditing={isTitleOpen}
                      label={pickCopy(LAUNCHER_COPY, language).title}
                      onEdit={() => setTitleOpen(true)}
                      onLeave={(isAway) => void handleTitleLeave(isAway)}
                      onRestBlur={tooltips.onCardBlur}
                      onRestFocus={tooltips.onCardFocus}
                      onType={typeTitle}
                      text={localTitle ?? bit.title}
                    >
                      <CutTitle as="span" isSilent={menuOpen} title={localTitle ?? bit.title} titleRole="task-title" tooltips={tooltips} />
                    </EditableTitle>
                    <button
                      type="button"
                      aria-label={isDone ? pickCopy(MENU_COPY, language).markNotDone : common.markDone}
                      data-checked={isDone ? "" : undefined}
                      data-part="check"
                      onClick={handleStatusToggle}
                    >
                      <Check aria-hidden="true" />
                    </button>
                    {menuLevel === null ? null : (
                      <DropdownMenu open={menuOpen} onOpenChange={(next) => setMenuOpen(next && !promoting)}>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={copy.more}
                            aria-busy={promoting}
                            // Not `disabled`: the focus that the menu gives back stays here.
                            aria-disabled={promoting || undefined}
                            data-slot="task-more"
                          >
                            <MoreHorizontal aria-hidden="true" />
                            <PendingLoader busy={promoting} sentence={PENDING_SENTENCE.promote} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" side="bottom" sideOffset={6}>
                          <ItemMenuRows
                            Item={DropdownMenuItem}
                            Separator={DropdownMenuSeparator}
                            onRun={(action) => void (action === "promote" ? handlePromoteToNode() : handleMoveToTrash())}
                            subject={{
                              kind: "bit",
                              complete: isDone,
                              title: bit.title,
                              parentLevel: menuLevel,
                              inWindow: true,
                            }}
                          />
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  <div data-slot="task-meta">
                    <button
                      type="button"
                      aria-label={fill(copy.priorityOf, { 중요도: priorityName, priority: priorityName })}
                      data-priority={bit.priority ?? undefined}
                      data-slot="task-priority"
                      onClick={handlePriorityToggle}
                    >
                      {priorityName}
                    </button>
                    <DateFirstDeadlinePicker
                      value={timeDraft ?? question.asked?.choice.due ?? pullAsked?.choice.due ?? shownDue ?? { deadline: bit.deadline, deadlineAllDay: bit.deadlineAllDay }}
                      onChange={handleDue}
                      onTimeDone={() => void handleTimeDone()}
                    />
                    {totalCount > 0 ? (
                      <div
                        aria-label={fill(copy.stepsDone, { n: [totalCount, completedCount], total: totalCount, done: completedCount })}
                        data-slot="task-ring"
                        role="img"
                      >
                        <svg aria-hidden="true" viewBox="0 0 44 44">
                          <circle cx="22" cy="22" r={RING_RADIUS} data-ring="track" />
                          <circle
                            cx="22"
                            cy="22"
                            r={RING_RADIUS}
                            data-ring="fill"
                            strokeDasharray={RING_CIRCUMFERENCE}
                            strokeDashoffset={RING_CIRCUMFERENCE * (1 - ringRatio)}
                          />
                          <circle cx="22" cy="22" r={RING_RADIUS + 2.6} data-ring="edge" />
                          <circle cx="22" cy="22" r={RING_RADIUS - 2.6} data-ring="edge" />
                        </svg>
                        <span>{Math.round(ringRatio * 100)}%</span>
                      </div>
                    ) : null}
                  </div>
                </header>
                <ChunkPool key={bit.id} chunks={chunks} pressOver={pressOver} project={parentNode} task={bit} />
              </>
            ) : (
              <div data-slot="task-loading">
                <PendingLoader busy sentence={LOADING.title} />
              </div>
            )}
          </motion.div>
          <DeadlineQuestion
            item={asked}
            kind="bit"
            onExtend={() => answerDue(true)}
            onStay={() => answerDue(false)}
            open={asked !== null}
            parent={askedParent}
            title={bit?.title ?? ""}
          />
          <PullWindow
            onAlone={() => answerSteps([])}
            onGiveUp={() => setPullAsked(null)}
            onTogether={answerSteps}
            request={pullAsked?.request ?? null}
          />
        </div>
      </AnimatePresence>
    </RedrawnScreen>
  );
}
