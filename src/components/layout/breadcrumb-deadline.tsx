"use client";

import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import { PullWindow, type PullRequest } from "@/components/shared/pull-window";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { isNodeAvailable, useNode } from "@/hooks/use-node";
import { useNodeActions } from "@/hooks/use-node-actions";
import { usePressOver } from "@/hooks/use-press-over";
import { PULL_WINDOW_COPY } from "@/lib/copy/pull-window";
import type { PullInNode } from "@/lib/db/schema";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { isDragActive, isLayerDrawn } from "@/lib/dialog-layer";
import { tellDeadlineFailure } from "@/lib/feedback/deadline-failure";
import { isFocusFree, returnFocus } from "@/lib/grid-stop";
import { isLauncherOpening } from "@/lib/launcher-open";
import { sameDue, type Due } from "@/lib/utils/deadline-question";
import { listPull, pullOf, type PullRow } from "@/lib/utils/pull-deadlines";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

/** The press that closes the small window with a typed time may lead to another Grid, where nothing is asked. */
const LEAVE_WAIT_MS = 500;
/** How often it looks whether a drag or the launcher's way in is over. */
const BUSY_CHECK_MS = 50;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The task window, the launcher, a menu or another layer that the user has gone on to, not the chip's own small window. */
const isElsewhere = (isChipClosed: boolean): boolean =>
  useQuickCaptureStore.getState().activeOverlay !== null || new URLSearchParams(window.location.search).has("bit") || (isChipClosed && isLayerDrawn());

type Asked = { due: PullRow["from"]; request: PullRequest; isTyped: boolean };

/**
 * The project's deadline beside the path (SPEC Breadcrumb reveal and Home button): the deadline row in a small window
 * that stays open after a choice, so that a time can follow a date. Without a deadline its calendar icon stays, alone.
 * A typed time is a draft until it is finished; the Grid that is left with one still saves it, and asks nothing.
 */
export function BreadcrumbDeadline({
  nodeId,
  onHeldChange,
}: {
  nodeId: string;
  onHeldChange?: (held: boolean) => void;
}) {
  const node = useNode(nodeId);
  const copy = useScreenCopy(PULL_WINDOW_COPY);
  const { updateNode, readInside, saveDeadlineLeft } = useNodeActions();
  const openTask = useSearchParams()?.get("bit") ?? null;
  const pressOver = usePressOver();
  const [isOpen, setIsOpen] = useState(false);
  /** What the row shows before it is stored: a time being typed, or a choice that is being checked. */
  const [shown, setShown] = useState<{ due: Due; isTyping: boolean } | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [isTipOpen, setIsTipOpen] = useState(false);
  const chipRef = useRef<HTMLButtonElement>(null);
  /** A typed time that is neither written nor taken back. */
  const typed = useRef<Due | null>(null);
  const lastChoice = useRef(0);
  const newestSent = useRef<Due | null>(null);
  const isChipClosed = useRef(true);
  /** What had the focus as the question came. */
  const opener = useRef<Element | null>(null);

  // `null` until it is read too.
  const isHere = node !== null && isNodeAvailable(node) && node.systemRole === null;
  const hasDeadline = isHere && node.deadline !== null;
  // Gone, here or in another tab, it takes everything with it: one that comes back opens nothing by itself.
  if (!isHere && (isOpen || shown !== null || asked !== null)) {
    setIsOpen(false);
    setShown(null);
    setAsked(null);
  }
  // A time has no day any more once another tab clears the deadline.
  if (isHere && !hasDeadline && shown?.isTyping) setShown(null);
  useEffect(() => {
    if (hasDeadline || (isHere && typed.current === null)) return;
    typed.current = null;
    lastChoice.current += 1;
  }, [hasDeadline, isHere]);

  // Left, by whatever way: there is nobody to ask, so what is later inside stays as it is.
  useEffect(
    () => () => {
      const left = typed.current;
      typed.current = null;
      lastChoice.current += 1;
      if (left !== null) void saveDeadlineLeft(nodeId, left).catch(dropReportedFailure);
    },
    [nodeId, saveDeadlineLeft],
  );

  // The picker and the question keep the breadcrumb shown while open.
  const held = isHere && (isOpen || asked !== null);
  useEffect(() => {
    onHeldChange?.(held);
    return () => onHeldChange?.(false);
  }, [held, onHeldChange]);

  // The press that ended a typed time opened a task, whose window came after the question.
  const onTaskOpened = useEffectEvent(() => {
    if (asked?.isTyped) answer(asked, null);
  });
  useEffect(() => {
    if (openTask !== null) onTaskOpened();
  }, [openTask]);

  if (!isHere) return null;
  const { title } = node;
  const stored: Due = { deadline: node.deadline, deadlineAllDay: node.deadlineAllDay };

  /** One call for the deadline and what goes along with it. */
  function send(due: Due, pull: PullInNode | null) {
    typed.current = null;
    setShown(null);
    newestSent.current = due;
    void updateNode(nodeId, { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay }, { report: false, ...(pull === null ? {} : { pull }) }).catch((error: unknown) =>
      tellDeadlineFailure(error, title, { isReplaced: newestSent.current !== due, hasPulled: pull !== null }),
    );
  }

  /** A finished choice, a typed time too: written, or asked about first when something inside would be late. */
  async function decide(due: Due) {
    const mine = (lastChoice.current += 1);
    setShown({ due, isTyping: false });
    const find = async () => {
      const inside = await readInside(nodeId);
      // Chosen anew meanwhile, or gone.
      if (lastChoice.current !== mine || inside === null) return null;
      const before: Due = { deadline: inside.node.deadline, deadlineAllDay: inside.node.deadlineAllDay };
      return { before, rows: listPull({ table: "nodes", id: nodeId }, { before, due, rows: inside.rows }) };
    };
    let found = await find();
    if (found === null) return;
    if (sameDue(due, found.before)) {
      typed.current = null;
      return setShown(null);
    }
    const isTyped = typed.current === due;
    if (found.rows.length > 0 && isTyped && (isChipClosed.current || isLauncherOpening())) {
      await wait(LEAVE_WAIT_MS);
      // Nor in the middle of a drag, whose `Esc` or release would be the question's too.
      while (isDragActive() || isLauncherOpening()) await wait(BUSY_CHECK_MS);
      if (lastChoice.current !== mine) return;
      // Gone on to another window, where the question would lie over it.
      if (isElsewhere(isChipClosed.current)) return send(due, null);
      found = await find();
      if (found === null) return;
    }
    const { deadline, deadlineAllDay } = due;
    if (found.rows.length === 0 || deadline === null) return send(due, null);
    const focused = document.activeElement;
    opener.current = isFocusFree() || focused?.closest('[data-slot="popover-content"]') ? null : focused;
    setIsOpen(false);
    setAsked({ due: { deadline, deadlineAllDay }, isTyped, request: { kind: "project", title, before: found.before, due: { deadline, deadlineAllDay }, rows: found.rows } });
  }

  function handleChange(due: Due, isTyping?: boolean) {
    if (isTyping) {
      typed.current = due;
      // One still being checked is no longer wanted.
      lastChoice.current += 1;
      return setShown({ due, isTyping: true });
    }
    typed.current = null;
    void decide(due);
  }

  /** The time's small window closed, or the chip's with it. The press that closed it may go on to leave the Grid. */
  async function finishTyping() {
    const time = typed.current;
    if (time === null) return;
    await pressOver();
    if (typed.current === time) await decide(time);
  }

  /** The question goes as it is answered; what another tab changed meanwhile is left as it is. */
  async function answer(question: Asked, pulled: readonly PullRow[] | null) {
    typed.current = null;
    setAsked(null);
    if (pulled === null) return send(question.due, null);
    setShown({ due: question.due, isTyping: false });
    const inside = await readInside(nodeId);
    if (inside === null) return setShown(null);
    send(question.due, pullOf(pulled, inside.rows));
  }
  function giveUp() {
    typed.current = null;
    setShown(null);
    setAsked(null);
  }

  const giveFocusBack = (to: Element | null) => {
    if (isFocusFree()) returnFocus(to?.isConnected ? to : chipRef.current);
  };
  const label =
    node.deadline === null ? null : `Due ${format(new Date(node.deadline), node.deadlineAllDay ? "MMM d" : "MMM d, h:mm a")}`;

  return (
    <>
      <Popover
        onOpenChange={(open) => {
          setIsOpen(open);
          isChipClosed.current = !open;
          if (!open) void finishTyping();
        }}
        open={isOpen}
      >
        <TooltipProvider>
          <Tooltip onOpenChange={setIsTipOpen} open={isTipOpen && label === null && !isOpen}>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <button
                  ref={chipRef}
                  aria-label={label === null ? copy.addDue : undefined}
                  className="breadcrumb-reveal__surface breadcrumb-reveal__chip pointer-events-auto inline-flex h-8 shrink-0 cursor-pointer whitespace-nowrap items-center gap-1 rounded-lg border border-border/40 bg-background/80 pl-2 pr-3 data-empty:px-2.5 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur-md transition-colors hover:text-foreground"
                  data-empty={label === null ? "" : undefined}
                  type="button"
                >
                  <Calendar className="h-3 w-3 shrink-0" />
                  {label}
                </button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="bottom">{copy.addDue}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <PopoverContent
          align="start"
          className="w-auto rounded-xl border border-border bg-popover p-1.5 shadow-xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            giveFocusBack(null);
          }}
        >
          <DateFirstDeadlinePicker onChange={handleChange} onTimeDone={() => void finishTyping()} value={shown?.due ?? asked?.due ?? stored} />
        </PopoverContent>
      </Popover>
      <RedrawnScreen>
        <PullWindow
          onAlone={() => asked && void answer(asked, null)}
          onGiveUp={giveUp}
          onGone={(event) => {
            event.preventDefault();
            giveFocusBack(opener.current);
          }}
          onTogether={(rows) => asked && void answer(asked, rows)}
          request={asked?.request ?? null}
        />
      </RedrawnScreen>
    </>
  );
}
