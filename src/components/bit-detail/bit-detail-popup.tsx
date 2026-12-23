"use client";

import { getConnectionMonitor } from "@/lib/db/connection";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { format } from "date-fns";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  MoreHorizontal,
  Plus,
} from "lucide-react";
import {
  ChunkPool,
  type ChunkPoolHandle,
} from "@/components/bit-detail/chunk-pool";
import { ItemMenuRows } from "@/components/grid/item-menu";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DeadlineConflictModal } from "@/components/shared/deadline-conflict-modal";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { useBitDetail } from "@/hooks/use-bit-detail";
import { bitDetailPopupVariants } from "@/lib/animations/layout";
import { NODE_ICON_MAP, NODE_ICON_NAMES } from "@/lib/constants/node-icons";
import { cn } from "@/lib/utils";
import type { Bit } from "@/types";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { useOpening } from "@/hooks/use-opening";
import { promoteBit, useIsPromoting } from "@/hooks/use-promote-bit";
import { isWindowFocusWanted, registerBitWindow, takeWindowFocus, wantWindowFocus, type WindowPlace } from "@/lib/bit-window-focus";
import { showToast } from "@/lib/feedback/toast";
import { isFocusFree, returnFocus, takeGridAfterWindow } from "@/lib/grid-stop";
import { PENDING_SENTENCE, toastCopy } from "@/lib/copy/feedback";
import { WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { isImeComposing } from "@/lib/locale/composition";

type Priority = Bit["priority"];
const PRIORITY_CYCLE: Priority[] = ["high", "mid", "low", null];
const PRIORITY_LABELS: Record<NonNullable<Priority>, string> = {
  high: "High",
  mid: "Mid",
  low: "Low",
};
const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

type DraftField = "title" | "description";
/** `sending`: the text of the same field that is on its way, this one or an earlier one. */
type TypedText = { text: string; isSent: boolean; sending?: TypedText };
/** `bit`: as last read. */
type Draft = { bit: Bit } & Partial<Record<DraftField, TypedText>>;

type PendingDeadlineConflict = {
  deadline: number;
  deadlineAllDay: boolean;
};

/** Drops what was typed. An earlier text that is on its way is still to be answered. */
function forget(from: Draft, field: DraftField) {
  const typed = from[field];
  if (typed?.sending && typed.sending !== typed) from[field] = typed.sending;
  else if (typed && !typed.isSent) delete from[field];
}

function nextPriority(current: Priority): Priority {
  const idx = PRIORITY_CYCLE.indexOf(current);
  return PRIORITY_CYCLE[(idx + 1) % PRIORITY_CYCLE.length];
}

function ParentDeadlineRow({
  deadline,
  deadlineAllDay,
}: {
  deadline: number;
  deadlineAllDay: boolean;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const dateStr = format(
    new Date(deadline),
    new Date(deadline).getFullYear() === new Date().getFullYear()
      ? deadlineAllDay
        ? "MMM d"
        : "MMM d, h:mm a"
      : deadlineAllDay
        ? "MMM d, yyyy"
        : "MMM d, yyyy, h:mm a",
  );

  return (
    <div
      data-testid="parent-deadline"
      className="flex items-center gap-3 pt-1 pb-5"
      onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setPos(null)}
    >
      <Calendar className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/70" />
      <span className="text-sm font-medium text-muted-foreground">{dateStr}</span>
      {pos !== null && (
        <div
          className="pointer-events-none fixed z-50 whitespace-nowrap rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground shadow-sm"
          style={{ top: pos.y - 36, left: pos.x + 8 }}
        >
          Bit deadline cannot exceed node deadline
        </div>
      )}
    </div>
  );
}

export function BitDetailPopup() {
  const { updateBit, moveToTrash } = useBitDetailActions();
  const { bit, chunks, parentNode, isOpen, unavailable, close } = useBitDetail();
  const [localTitle, setLocalTitle] = useState("");
  const [localDescription, setLocalDescription] = useState("");
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const [pendingDeadlineConflict, setPendingDeadlineConflict] =
    useState<PendingDeadlineConflict | null>(null);
  const chunkPoolRef = useRef<ChunkPoolHandle>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  // The local fields fill when a Bit opens. The id goes back to null with the Bit, since the popup
  // stays mounted: the same Bit opened again shows its saved text, not what was typed before.
  const bitId = bit?.id ?? null;
  const promoting = useIsPromoting(bitId);
  const beginAnswer = useOpening(bitId);
  // The deadline question whose answer is on its way.
  const answered = useRef<PendingDeadlineConflict | null>(null);
  const [filledFor, setFilledFor] = useState<string | null>(null);
  if (bitId !== filledFor) {
    setFilledFor(bitId);
    // A window that went away with one of these open does not hand it on to the next one.
    setPendingDeadlineConflict(null);
    setMenuOpen(false);
    setIconPickerOpen(false);
    if (bit) {
      setLocalTitle(bit.title);
      setLocalDescription(bit.description);
      setIsDescriptionOpen(!!bit.description);
    }
  }

  // What was typed in the title and the description and is not known to be saved. A field saves when it loses
  // the focus, which the window's closing does not count as: what is unsent then is sent then, unless the
  // Bit itself went away.
  const draft = useRef<Draft | null>(null);
  const typedIn = (field: DraftField): TypedText | undefined => (draft.current?.bit.id === bitId ? draft.current?.[field] : undefined);
  function keepTyped(field: DraftField, text: string) {
    if (!bit) return;
    if (draft.current?.bit.id !== bit.id) draft.current = { bit };
    // Typed back to what is on its way: that one's answer is this one's too.
    const { sending } = draft.current[field] ?? {};
    // Typed back to what is saved: nothing was changed here.
    if (sending === undefined && text === bit[field]) return forget(draft.current, field);
    draft.current[field] = sending?.text === text ? sending : { text, isSent: false, sending };
  }

  /** Sends what was typed. A refusal leaves it to be sent again; any other answer, an unknown one too, ends it. */
  const send = useCallback(
    async (from: Draft, field: DraftField) => {
      const typed = from[field];
      if (typed === undefined || typed.isSent) return;
      const value = field === "title" ? typed.text.trim() : typed.text;
      // Another text on its way may still arrive, so the one it stands against is sent.
      const isSettled = !typed.sending || typed.sending.text.trim() === value.trim();
      if (value === from.bit[field] && isSettled) return forget(from, field);
      typed.isSent = true;
      typed.sending = typed;
      try {
        await updateBit(from.bit.id, { [field]: value });
        if (from[field] === typed) delete from[field];
      } catch (error) {
        if (!(error instanceof WriteOutcomeUnknownError) || error.kept === false) typed.isSent = false;
        else if (from[field] === typed) delete from[field];
        dropReportedFailure(error);
      } finally {
        if (from[field]?.sending === typed) from[field].sending = undefined;
      }
    },
    [updateBit],
  );
  useEffect(() => {
    if (unavailable) draft.current = null;
    const from = draft.current;
    if (from === null) return;
    if (bit && from.bit.id === bit.id) {
      from.bit = bit;
      return;
    }
    draft.current = null;
    if (from.title?.text.trim() === "") delete from.title;
    void send(from, "title");
    void send(from, "description");
  }, [bit, unavailable, send]);

  // Opened by a menu's Edit, the title field takes the focus once the Bit is read; opened by `Enter` on
  // its card, the window does; for a step found in the launcher, that step. The card gets it back when the
  // window closes.
  useEffect(() => {
    if (bitId === null || unavailable) return;
    const focusAt = (at: WindowPlace) => {
      const step = typeof at === "object" ? windowRef.current?.querySelector<HTMLElement>(`[data-step-id="${at.stepId}"]`) : null;
      step?.scrollIntoView?.({ block: "center" });
      // A step that went away meanwhile leaves the window.
      (step ?? (at === "title" ? titleRef : windowRef).current)?.focus({ preventScroll: true });
    };
    return registerBitWindow(bitId, focusAt);
  }, [bitId, unavailable]);
  useEffect(() => {
    const wish = bitId !== null || unavailable ? takeWindowFocus(bitId) : null;
    if (!wish) return;
    if (bitId !== null) wantWindowFocus(bitId, wish.at);
    return () => {
      // The window may close by itself while the user is already somewhere else, or for another window.
      if (isFocusFree() && !isWindowFocusWanted()) returnFocus(wish.opener);
    };
  }, [bitId, unavailable]);
  // The project under the window was chosen in the launcher.
  useEffect(() => {
    if (!isOpen && takeGridAfterWindow()) returnFocus(null);
  }, [isOpen]);

  // One `Esc` closes one layer. The window is the last to hear the key, after every listener on the
  // document, and leaves a press that a layer over it or a field in it has taken. A new one of either takes
  // its `Esc` with `preventDefault`.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      // One that ends a composition is the text's, in a field here or over it.
      if (event.key !== "Escape" || event.repeat || isImeComposing(event)) return;
      if (!event.defaultPrevented) return close();
      // What took it may have gone with the focus, such as the field of a new step.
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

  // An unavailable Bit never shows: the hook is already taking `?bit=` out of the URL (ST31).
  if (!isOpen || unavailable) return null;

  function isDeadlineConflictError(
    error: unknown,
  ): error is Error & { conflictType: "child_exceeds_parent" } {
    return error instanceof Error && error.name === "DeadlineConflictError";
  }

  async function attemptDeadlineUpdate(deadline: number | null, deadlineAllDay: boolean) {
    if (!bit) return;
    const isCurrent = beginAnswer();

    try {
      await updateBit(bit.id, { deadline, deadlineAllDay }, { conflictDialog: true });
    } catch (error) {
      if (deadline !== null && parentNode && isDeadlineConflictError(error)) {
        // The question is this Bit's: over another one it would write the deadline there.
        if (!isCurrent()) return showToast(toastCopy.rolledBackDeadline, bit.title);
        setPendingDeadlineConflict({ deadline, deadlineAllDay });
        return;
      }

      // Anything else was reported by the store (the previous deadline is back).
      dropReportedFailure(error);
    }
  }

  async function handleTitleBlur() {
    if (!bit) return;
    const typed = typedIn("title");
    // Nothing typed: what the field shows may be older than the title that another tab gave it since.
    if (typed === undefined || !typed.text.trim()) {
      if (draft.current) forget(draft.current, "title");
      return setLocalTitle(bit.title);
    }
    if (draft.current) await send(draft.current, "title");
  }

  async function handleDescriptionBlur() {
    if (!bit) return;
    const typed = typedIn("description");
    if (typed === undefined) setLocalDescription(bit.description);
    if (!(typed?.text ?? bit.description).trim()) setIsDescriptionOpen(false);
    if (draft.current) await send(draft.current, "description");
  }

  async function handlePriorityToggle() {
    if (!bit) return;
    await updateBit(bit.id, { priority: nextPriority(bit.priority) }).catch(dropReportedFailure);
  }

  async function handleIconSelect(iconName: string) {
    if (!bit) return;
    setIconPickerOpen(false);
    if (iconName !== bit.icon) {
      await updateBit(bit.id, { icon: iconName }).catch(dropReportedFailure);
    }
  }

  async function handleDeadlineConflictUpdateParent() {
    if (!bit || !parentNode || !pendingDeadlineConflict || answered.current === pendingDeadlineConflict) return;
    answered.current = pendingDeadlineConflict;

    try {
      await updateBit(
        bit.id,
        {
          deadline: pendingDeadlineConflict.deadline,
          deadlineAllDay: pendingDeadlineConflict.deadlineAllDay,
        },
        { extendParent: true },
      );
      setPendingDeadlineConflict((now) => (now === pendingDeadlineConflict ? null : now));
    } catch (error) {
      // The store reported the refused extension; the conflict dialog stays open, to be answered again.
      if (answered.current === pendingDeadlineConflict) answered.current = null;
      dropReportedFailure(error);
    }
  }

  async function handleMoveToTrash() {
    if (!bit) return;
    // The Bit hides at once (SPEC Write feel, group 2), so the popup closes before the answer
    // instead of showing "Loading…" for the round trip.
    // Offline, the gate stops the write and shows its toast: nothing changes, so the popup stays.
    const offline = getConnectionMonitor().isOffline();
    const moved = moveToTrash({ id: bit.id, type: "bit" });
    if (!offline) {
      // Not saved to a Bit in Trash as the window closes.
      draft.current = null;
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

  const Icon = bit ? (NODE_ICON_MAP[bit.icon] ?? NODE_ICON_MAP.Box) : null;
  // H21: a Scratch has no menu; it is trashed only through Pool Trash or the Retro Mac [X].
  const menuLevel = parentNode !== null && parentNode.systemRole !== "inbox" ? parentNode.level : null;
  const completedCount = chunks.filter(
    (chunk) => chunk.status === "complete",
  ).length;
  const totalCount = chunks.length;
  const ringRatio = totalCount > 0 ? completedCount / totalCount : 0;
  const ringOffset = RING_CIRCUMFERENCE * (1 - ringRatio);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={close}
        />
        <motion.div
          ref={windowRef}
          role="dialog"
          data-app-role="task-window"
          aria-modal="true"
          aria-label={bit?.title ?? "Bit detail"}
          tabIndex={-1}
          className="outline-none relative z-10 flex w-full max-w-bit-detail flex-col overflow-hidden rounded-xl border border-border bg-popover shadow-xl"
          style={{ maxHeight: "85vh" }}
          variants={bitDetailPopupVariants}
          onKeyDownCapture={handleKeyDownCapture}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {bit ? (
            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                <div className="flex items-center gap-3 px-5 pt-5 pb-0">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Popover
                      open={iconPickerOpen}
                      onOpenChange={setIconPickerOpen}
                    >
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          aria-label="Change icon"
                          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-input bg-background text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                        >
                          {Icon ? <Icon className="h-5 w-5" /> : null}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-2" align="start">
                        <div className="max-h-[200px] overflow-y-auto pr-1">
                          <div className="grid grid-cols-7 gap-1.5">
                            {NODE_ICON_NAMES.map((name) => {
                              const PickerIcon = NODE_ICON_MAP[name];
                              return (
                                <button
                                  key={name}
                                  type="button"
                                  aria-label={name}
                                  title={name}
                                  className={cn(
                                    "flex size-10 items-center justify-center rounded-md border text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground",
                                    bit.icon === name &&
                                      "border-transparent ring-2 ring-primary ring-offset-1",
                                  )}
                                  onClick={() => handleIconSelect(name)}
                                >
                                  <PickerIcon className="h-4 w-4" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <input
                      ref={titleRef}
                      aria-label="Bit title"
                      className="min-w-0 flex-1 truncate bg-transparent text-lg font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none"
                      maxLength={200}
                      onBlur={handleTitleBlur}
                      onChange={(event) => {
                        setLocalTitle(event.target.value);
                        keepTyped("title", event.target.value);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !isImeComposing(event)) {
                          event.currentTarget.blur();
                        }
                      }}
                      placeholder="Untitled"
                      type="text"
                      value={localTitle}
                    />
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={
                        bit.status === "complete"
                          ? "Mark as active"
                          : "Mark as complete"
                      }
                      onClick={handleStatusToggle}
                      className={cn(
                        "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md transition-colors",
                        bit.status === "complete"
                          ? "text-primary hover:bg-accent"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground",
                      )}
                    >
                      {bit.status === "complete" ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>
                    {menuLevel === null ? null : (
                      <DropdownMenu open={menuOpen} onOpenChange={(next) => setMenuOpen(next && !promoting)}>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label="More options"
                            aria-busy={promoting}
                            // Not `disabled`: the focus that the menu gives back stays here.
                            aria-disabled={promoting || undefined}
                            className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <PendingLoader busy={promoting} sentence={PENDING_SENTENCE.promote} />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" side="bottom" sideOffset={6}>
                          <RedrawnScreen>
                            <ItemMenuRows
                              Item={DropdownMenuItem}
                              Separator={DropdownMenuSeparator}
                              onRun={(action) => void (action === "promote" ? handlePromoteToNode() : handleMoveToTrash())}
                              subject={{
                                kind: "bit",
                                complete: bit.status === "complete",
                                title: bit.title,
                                parentLevel: menuLevel,
                                inWindow: true,
                              }}
                            />
                          </RedrawnScreen>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 px-5 pt-3 pb-0">
                  <button
                    type="button"
                    aria-label={`Priority: ${bit.priority ?? "none"}. Click to cycle.`}
                    onClick={handlePriorityToggle}
                    className={cn(
                      "rounded-full px-[7px] py-[2px] text-[10px] font-semibold uppercase tracking-[0.05em] transition-colors",
                      bit.priority === "high" &&
                        "bg-priority-high-bg text-priority-high",
                      bit.priority === "mid" &&
                        "bg-priority-mid-bg text-priority-mid",
                      bit.priority === "low" &&
                        "bg-priority-low-bg text-priority-low",
                      !bit.priority &&
                        "bg-secondary text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {bit.priority ? PRIORITY_LABELS[bit.priority] : "—"}
                  </button>

                  <DateFirstDeadlinePicker
                    value={{ deadline: bit.deadline, deadlineAllDay: bit.deadlineAllDay }}
                    onChange={(value) =>
                      void attemptDeadlineUpdate(value.deadline, value.deadlineAllDay)}
                    onClear={() => void attemptDeadlineUpdate(null, false)}
                  />
                </div>

                <div className="px-5 pt-3">
                  <div
                    data-testid="description-shell"
                    className="relative min-h-[60px]"
                  >
                    {isDescriptionOpen ? (
                      <textarea
                        ref={descriptionRef}
                        aria-label="Description"
                        maxLength={1000}
                        className="absolute inset-0 block min-h-[60px] w-full appearance-none resize-none border-0 bg-transparent p-0 text-sm leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none"
                        onBlur={() => void handleDescriptionBlur()}
                        onChange={(event) => {
                          setLocalDescription(event.target.value);
                          keepTyped("description", event.target.value);
                        }}
                        placeholder="Add a description"
                        value={localDescription}
                      />
                    ) : (
                      <button
                        type="button"
                        className="absolute inset-0 flex min-h-[60px] w-full cursor-text appearance-none items-start border-0 bg-transparent p-0 text-left text-sm leading-5 text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => {
                          setIsDescriptionOpen(true);
                          queueMicrotask(() => descriptionRef.current?.focus());
                        }}
                      >
                        Add description
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between px-5 pt-3 pb-0">
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-md pl-0 pr-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    onClick={() => chunkPoolRef.current?.startAdding()}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New
                  </button>
                  {totalCount > 0 ? (
                    <div
                      aria-label={`${completedCount} of ${totalCount} steps complete`}
                      className="relative h-10 w-10 flex-shrink-0"
                      role="img"
                    >
                      <svg
                        aria-hidden="true"
                        className="-rotate-90 h-full w-full"
                        viewBox="0 0 40 40"
                      >
                        <circle
                          cx="20"
                          cy="20"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="hsl(var(--secondary))"
                          strokeWidth="3"
                        />
                        <circle
                          cx="20"
                          cy="20"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="hsl(var(--primary))"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={RING_CIRCUMFERENCE}
                          strokeDashoffset={ringOffset}
                          className="transition-all duration-300"
                        />
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] leading-none font-medium text-muted-foreground">
                          {Math.round(ringRatio * 100)}%
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="px-5 pt-3">
                  <div>
                    <ChunkPool
                      ref={chunkPoolRef}
                      chunks={chunks}
                      bitId={bit.id}
                    />
                    <div className="flex flex-col gap-2">
                      {bit.deadline ? (
                        <div
                          className={cn(
                            "flex items-center gap-3 pt-1",
                            parentNode?.deadline == null && "pb-5",
                          )}
                        >
                          <Clock className="relative z-10 h-4 w-4 flex-shrink-0 bg-popover text-destructive" />
                          <span className="text-sm text-destructive">
                            {format(
                              new Date(bit.deadline),
                              new Date(bit.deadline).getFullYear() === new Date().getFullYear()
                                ? bit.deadlineAllDay
                                  ? "MMM d"
                                  : "MMM d, h:mm a"
                                : bit.deadlineAllDay
                                  ? "MMM d, yyyy"
                                  : "MMM d, yyyy, h:mm a",
                            )}
                          </span>
                        </div>
                      ) : parentNode?.deadline == null ? (
                        <div className="pb-5" />
                      ) : null}
                      {parentNode?.deadline != null ? (
                        <ParentDeadlineRow
                          deadline={parentNode.deadline}
                          deadlineAllDay={parentNode.deadlineAllDay}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          ) : (
            <div className="flex h-32 items-center justify-center">
              <p className="text-sm text-muted-foreground">Loading…</p>
            </div>
          )}
        </motion.div>
        <DeadlineConflictModal
          open={pendingDeadlineConflict !== null}
          parentDeadline={
            // The last value stands only while the modal is closed, so it is never shown.
            parentNode?.deadline ?? pendingDeadlineConflict?.deadline ?? 0
          }
          parentDeadlineAllDay={parentNode?.deadlineAllDay ?? false}
          onKeepChild={() => setPendingDeadlineConflict(null)}
          onUpdateParent={() => void handleDeadlineConflictUpdateParent()}
        />
      </div>
    </AnimatePresence>
  );
}
