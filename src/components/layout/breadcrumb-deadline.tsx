"use client";

import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import { DeadlineConflictModal } from "@/components/shared/deadline-conflict-modal";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNode } from "@/hooks/use-node";
import { useNodeActions } from "@/hooks/use-node-actions";
import { usePressOver } from "@/hooks/use-press-over";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { isFocusFree, returnFocus } from "@/lib/grid-stop";
import { sameDue, type Due } from "@/lib/utils/deadline-question";

/** The press that closes the small window with a typed time may lead to another Grid, where nothing is asked. */
const LEAVE_WAIT_MS = 500;

type AskedDue = { deadline: number; deadlineAllDay: boolean };

/**
 * The project's deadline beside the path (SPEC Breadcrumb reveal and Home button): the deadline row in a small window
 * that stays open after a choice, so that a time can follow a date. A typed time is a draft until it is finished; the
 * Grid that is left with one still saves it, and asks nothing.
 */
export function BreadcrumbDeadline({
  nodeId,
  onHeldChange,
}: {
  nodeId: string;
  onHeldChange?: (held: boolean) => void;
}) {
  const node = useNode(nodeId);
  const { updateNode, getChildDeadlineConflicts, saveDeadlineLeft } = useNodeActions();
  const pressOver = usePressOver();
  const [isOpen, setIsOpen] = useState(false);
  /** What the row shows before it is stored: a time being typed, or a choice that is being checked. */
  const [shown, setShown] = useState<Due | null>(null);
  const [pendingValue, setPendingValue] = useState<AskedDue | null>(null);
  // The question whose answer is on its way: it is sent once, and closes no question but its own.
  const answered = useRef<AskedDue | null>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  /** A typed time that is neither written nor taken back. */
  const typed = useRef<Due | null>(null);
  const lastChoice = useRef(0);
  const isChipClosed = useRef(true);

  const hasDeadline = node !== null && node.deadline !== null;
  // Cleared, here or in another tab, it takes everything with it: a deadline that comes back opens nothing by itself.
  if (!hasDeadline && (isOpen || shown !== null || pendingValue !== null)) {
    setIsOpen(false);
    setShown(null);
    setPendingValue(null);
  }
  useEffect(() => {
    if (hasDeadline) return;
    typed.current = null;
    lastChoice.current += 1;
  }, [hasDeadline]);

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

  // The picker and its conflict dialog keep the breadcrumb shown while open.
  const held = hasDeadline && (isOpen || pendingValue !== null);
  useEffect(() => {
    onHeldChange?.(held);
    return () => onHeldChange?.(false);
  }, [held, onHeldChange]);

  if (!node || node.deadline === null) {
    return null;
  }

  const stored: Due = { deadline: node.deadline, deadlineAllDay: node.deadlineAllDay };
  const label = node.deadlineAllDay
    ? `Due ${format(new Date(node.deadline), "MMM d")}`
    : `Due ${format(new Date(node.deadline), "MMM d, h:mm a")}`;

  /** A finished choice, a typed time too: written, or asked about first when something inside is later. */
  async function decide(due: Due) {
    const mine = (lastChoice.current += 1);
    if (sameDue(due, stored)) {
      typed.current = null;
      return setShown(null);
    }
    const { deadline, deadlineAllDay } = due;
    if (deadline === null) setIsOpen(false);
    else {
      setShown(due);
      const conflicts = await getChildDeadlineConflicts(nodeId, deadline, deadlineAllDay);
      // Chosen anew meanwhile, or gone.
      if (lastChoice.current !== mine) return;
      if (conflicts.length > 0) {
        if (typed.current === due && isChipClosed.current) {
          await new Promise((resolve) => setTimeout(resolve, LEAVE_WAIT_MS));
          if (lastChoice.current !== mine) return;
        }
        setIsOpen(false);
        return setPendingValue({ deadline, deadlineAllDay });
      }
    }
    typed.current = null;
    setShown(null);
    await updateNode(nodeId, { deadline, deadlineAllDay }).catch(dropReportedFailure);
  }

  function handleChange(due: Due, isTyping?: boolean) {
    if (isTyping) {
      typed.current = due;
      // One still being checked is no longer wanted.
      lastChoice.current += 1;
      return setShown(due);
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

  async function handleUpdateParent() {
    if (!pendingValue || answered.current === pendingValue) return;
    answered.current = pendingValue;
    typed.current = null;
    setShown(null);
    await updateNode(nodeId, pendingValue).catch(dropReportedFailure);
    setPendingValue((now) => (now === pendingValue ? null : now));
  }

  function handleKeepChild() {
    typed.current = null;
    setShown(null);
    setPendingValue(null);
  }

  /** The chip gets the focus, or the Grid when the deadline went with it. */
  function giveFocusBack() {
    if (isFocusFree()) returnFocus(chipRef.current);
  }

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
        <PopoverTrigger asChild>
          <button
            ref={chipRef}
            className="breadcrumb-reveal__surface breadcrumb-reveal__chip pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border/40 bg-background/80 pl-2 pr-3 text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur-md transition-colors hover:text-foreground"
            type="button"
          >
            <Calendar className="h-3 w-3" />
            {label}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto rounded-xl border border-border bg-popover p-1.5 shadow-xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            giveFocusBack();
          }}
        >
          <DateFirstDeadlinePicker onChange={handleChange} onTimeDone={() => void finishTyping()} value={shown ?? stored} />
        </PopoverContent>
      </Popover>
      <DeadlineConflictModal
        open={pendingValue !== null}
        onGone={giveFocusBack}
        onKeepChild={handleKeepChild}
        onUpdateParent={() => void handleUpdateParent()}
        parentDeadline={pendingValue?.deadline ?? 0}
        parentDeadlineAllDay={pendingValue?.deadlineAllDay}
      />
    </>
  );
}
