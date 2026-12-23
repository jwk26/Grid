"use client";

import type { FormEvent } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ParentNodeSelector } from "@/components/calendar/parent-node-selector";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DIALOG_FIT_CONTENT_CLASS,
  DIALOG_FIT_FIELDS_CLASS,
  DIALOG_FIT_FORM_CLASS,
} from "@/components/grid/dialog-fit";
import { FieldReason, Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCalendarData } from "@/hooks/use-calendar-data";
import { useOpening } from "@/hooks/use-opening";
import { DEFAULT_ICON, NODE_ICON_MAP, NODE_ICON_NAMES } from "@/lib/constants/node-icons";
import { cn } from "@/lib/utils";
import { selectableParentIds } from "@/lib/utils/create-target";
import type { Bit } from "@/types";
import { preventComposingEnter } from "@/lib/locale/composition";

type Priority = Bit["priority"];
const PRIORITY_OPTIONS: Priority[] = ["high", "mid", "low", null];
const PRIORITY_LABELS: Record<string, string> = { high: "High", mid: "Mid", low: "Low" };

export type CreateBitDialogValues = {
  title: string;
  description: string;
  icon: string;
  deadline: number | null;
  deadlineAllDay: boolean;
  priority: Priority;
  parentId?: string | null;
  // The chosen parent's title, so a caller can name it in a blocked-create reason.
  parentTitle?: string | null;
};

type CreateBitDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gives the focus back once it has closed, when a cell's menu opened it. */
  onCloseAutoFocus?: () => void;
  onSubmit: (values: CreateBitDialogValues) => Promise<void>;
  error?: string;
  requireParent?: boolean;
  defaultParentId?: string | null;
};

export function CreateBitDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
  onSubmit,
  error,
  requireParent = false,
  defaultParentId = null,
}: CreateBitDialogProps) {
  const titleId = useId();
  const titleErrorId = useId();
  const descriptionId = useId();
  const iconId = useId();
  const { nodes } = useCalendarData();
  // Only a live ordinary Node is a parent (SPEC Quick Capture, Parent selector; R23): a default
  // that fails the rule (the Inbox, the Archive, a trashed or archived Node) is dropped when the
  // dialog opens, and a chosen parent that stops passing (archived in another tab) reads as unset.
  const selectableIds = useMemo(() => selectableParentIds(nodes), [nodes]);
  const passingDefaultParentId =
    defaultParentId !== null && selectableIds.has(defaultParentId) ? defaultParentId : null;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState(DEFAULT_ICON);
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("");
  const [allDay, setAllDay] = useState(false);
  const [priority, setPriority] = useState<Priority>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(passingDefaultParentId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [titleError, setTitleError] = useState(false);
  const prevOpenRef = useRef(false);
  const beginAnswer = useOpening(open);
  const chosenParentId =
    selectedParentId !== null && selectableIds.has(selectedParentId) ? selectedParentId : null;

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setTitle("");
      setDescription("");
      setIcon(NODE_ICON_NAMES[Math.floor(Math.random() * NODE_ICON_NAMES.length)] ?? DEFAULT_ICON);
      setDateStr("");
      setTimeStr("");
      setAllDay(false);
      setPriority(null);
      setSelectedParentId(passingDefaultParentId);
      setIsSubmitting(false);
      setTitleError(false);
    } else if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clears the form when the dialog closes; newly reported by eslint-plugin-react-hooks 7.1 (Next.js 16.5 upgrade); behaviour unchanged
      setTitle("");
      setDescription("");
      setDateStr("");
      setTimeStr("");
      setAllDay(false);
      setPriority(null);
      setIsSubmitting(false);
      setTitleError(false);
    }

    prevOpenRef.current = open;
    // The default parent is read only when the dialog opens: a default that passes later never
    // fills a parent the user did not see confirmed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function buildDeadline(): { deadline: number | null; deadlineAllDay: boolean } {
    if (!dateStr) {
      return { deadline: null, deadlineAllDay: false };
    }

    const time = allDay ? "00:00" : (timeStr || "00:00");

    return {
      deadline: new Date(`${dateStr}T${time}`).getTime(),
      deadlineAllDay: allDay,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim().length === 0) {
      setTitleError(true);
      return;
    }

    if (isSubmitting) {
      return;
    }

    setTitleError(false);
    setIsSubmitting(true);
    const isCurrent = beginAnswer();

    try {
      const { deadline, deadlineAllDay } = buildDeadline();
      await onSubmit({
        title,
        description,
        icon,
        deadline,
        deadlineAllDay,
        priority,
        ...(requireParent
          ? {
              parentId: chosenParentId,
              parentTitle:
                nodes.find((node) => node.id === chosenParentId)?.title ?? null,
            }
          : {}),
      });
    } finally {
      // A late answer must not let the create of a later opening be sent twice.
      if (isCurrent()) setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={DIALOG_FIT_CONTENT_CLASS} kind="create" onCloseAutoFocus={onCloseAutoFocus}>
        <DialogHeader>
          <DialogTitle>Create Bit</DialogTitle>
          <DialogDescription>
            Add a new bit. It takes the first empty cell from the middle.
          </DialogDescription>
        </DialogHeader>

        <form className={DIALOG_FIT_FORM_CLASS} onKeyDown={preventComposingEnter} onSubmit={handleSubmit}>
          <div className={DIALOG_FIT_FIELDS_CLASS} data-dialog-region="fields">
            {requireParent ? (
              <ParentNodeSelector
                defaultParentId={passingDefaultParentId}
                nodes={nodes}
                onChange={setSelectedParentId}
                value={chosenParentId}
              />
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor={titleId}>
                Title
              </label>
              <Input
                autoFocus
                aria-describedby={titleErrorId}
                aria-invalid={titleError}
                id={titleId}
                maxLength={100}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setTitleError(false);
                }}
                type="text"
                value={title}
              />
              <FieldReason id={titleErrorId} invalid={titleError} className="min-h-[1rem]">
                {titleError ? "Title is required." : ""}
              </FieldReason>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor={descriptionId}>
                Description
              </label>
              <Textarea
                id={descriptionId}
                maxLength={1000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Description (optional)"
                value={description}
              />
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground" id={iconId}>
                Icon
              </div>
              <div className="max-h-[200px] overflow-y-auto pr-1">
                <div
                  aria-labelledby={iconId}
                  className="grid grid-cols-7 gap-1.5"
                  role="radiogroup"
                >
                  {NODE_ICON_NAMES.map((iconName) => {
                    const Icon = NODE_ICON_MAP[iconName];
                    const isSelected = iconName === icon;

                    return (
                      <button
                        key={iconName}
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`${iconName} icon`}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-md border bg-background text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                          isSelected
                            ? "border-border bg-accent/60 text-foreground ring-2 ring-ring ring-offset-1"
                            : "border-input hover:border-border hover:bg-accent/40 hover:text-foreground",
                        )}
                        onClick={() => setIcon(iconName)}
                        title={iconName}
                        type="button"
                      >
                        <Icon aria-hidden={true} className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground">Priority</div>
              <div className="flex gap-2">
                {PRIORITY_OPTIONS.map((option) => (
                  <button
                    key={String(option)}
                    type="button"
                    onClick={() => setPriority(option)}
                    className={cn(
                      "inline-flex items-center rounded-full px-[10px] py-[3px] text-[11px] font-semibold uppercase tracking-[0.05em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                      option === "high" &&
                        priority === "high" &&
                        "bg-priority-high-bg text-priority-high ring-2 ring-priority-high",
                      option === "high" &&
                        priority !== "high" &&
                        "bg-priority-high-bg/40 text-priority-high hover:bg-priority-high-bg",
                      option === "mid" &&
                        priority === "mid" &&
                        "bg-priority-mid-bg text-priority-mid ring-2 ring-priority-mid",
                      option === "mid" &&
                        priority !== "mid" &&
                        "bg-priority-mid-bg/40 text-priority-mid hover:bg-priority-mid-bg",
                      option === "low" &&
                        priority === "low" &&
                        "bg-priority-low-bg text-priority-low ring-2 ring-priority-low",
                      option === "low" &&
                        priority !== "low" &&
                        "bg-priority-low-bg/40 text-priority-low hover:bg-priority-low-bg",
                      option === null &&
                        priority === null &&
                        "bg-secondary text-foreground ring-2 ring-ring",
                      option === null &&
                        priority !== null &&
                        "bg-secondary/60 text-muted-foreground hover:bg-secondary",
                    )}
                  >
                    {option ? PRIORITY_LABELS[option] : "None"}
                  </button>
                ))}
              </div>
            </div>

            {!requireParent ? (
              <div className="space-y-2">
                <div className="text-sm font-medium text-foreground">Deadline</div>
                <div className="flex items-center gap-2">
                  <Input
                    className="w-[150px]"
                    type="date"
                    value={dateStr}
                    onChange={(event) => setDateStr(event.target.value)}
                  />
                  {!allDay ? (
                    <Input
                      className="w-[110px]"
                      type="time"
                      value={timeStr}
                      onChange={(event) => setTimeStr(event.target.value)}
                    />
                  ) : null}
                  <label className="flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={allDay}
                      onChange={(event) => setAllDay(event.target.checked)}
                      className="h-4 w-4 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                    />
                    All day
                  </label>
                </div>
              </div>
            ) : null}

          </div>

          <p role="alert" className="min-h-[1.25rem] text-sm text-destructive">
            {error ?? ""}
          </p>

          <DialogFooter>
            <Button
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="normal"
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmitting || (requireParent && !chosenParentId)}
              type="submit"
            >
              Create Bit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
