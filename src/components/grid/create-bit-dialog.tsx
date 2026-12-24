"use client";

import type { FormEvent } from "react";
import { useId, useMemo, useState } from "react";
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
import { getRandomIcon, NODE_ICON_MAP, NODE_ICON_NAMES } from "@/lib/constants/node-icons";
import { cn } from "@/lib/utils";
import { selectableParentIds } from "@/lib/utils/create-target";
import type { Bit, Node } from "@/types";
import { guardSubmitEnter } from "@/lib/locale/composition";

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
  /** The Node it creates in, when no parent is asked for. */
  parentTitle?: string;
  /** The title filled in at opening. */
  defaultTitle?: string;
  /** A new value starts an empty form, also while the last dialog still fades out. */
  opening?: number;
};

export function CreateBitDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
  opening = 0,
  requireParent = false,
  defaultParentId = null,
  ...form
}: CreateBitDialogProps) {
  // Read here, where the dialog is mounted before it opens: a form that read it would start with no
  // Node, and lose its default parent.
  const { nodes } = useCalendarData();
  // Only a live ordinary Node is a parent (SPEC Quick Capture, Parent selector; R23): a default
  // that fails the rule (the Inbox, the Archive, a trashed or archived Node) is dropped when the
  // dialog opens, and a chosen parent that stops passing (archived in another tab) reads as unset.
  const selectableIds = useMemo(() => selectableParentIds(nodes), [nodes]);
  const passingDefaultParentId =
    defaultParentId !== null && selectableIds.has(defaultParentId) ? defaultParentId : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={DIALOG_FIT_CONTENT_CLASS} kind="create" onCloseAutoFocus={onCloseAutoFocus}>
        <CreateBitForm
          key={opening}
          {...form}
          open={open}
          onCancel={() => onOpenChange(false)}
          requireParent={requireParent}
          nodes={nodes}
          selectableIds={selectableIds}
          passingDefaultParentId={passingDefaultParentId}
        />
      </DialogContent>
    </Dialog>
  );
}

type CreateBitFormProps = Pick<CreateBitDialogProps, "open" | "onSubmit" | "error" | "defaultTitle" | "parentTitle"> & {
  onCancel: () => void;
  requireParent: boolean;
  nodes: Node[];
  selectableIds: Set<string>;
  passingDefaultParentId: string | null;
};

// Mounted with each opening, so its fields start from their defaults.
function CreateBitForm({
  open,
  onCancel,
  onSubmit,
  error,
  defaultTitle = "",
  parentTitle,
  requireParent,
  nodes,
  selectableIds,
  passingDefaultParentId,
}: CreateBitFormProps) {
  const titleId = useId();
  const titleErrorId = useId();
  const descriptionId = useId();
  const iconId = useId();
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState(getRandomIcon);
  const [dateStr, setDateStr] = useState("");
  const [timeStr, setTimeStr] = useState("");
  const [allDay, setAllDay] = useState(false);
  const [priority, setPriority] = useState<Priority>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(passingDefaultParentId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [titleError, setTitleError] = useState(false);
  const chosenParentId =
    selectedParentId !== null && selectableIds.has(selectedParentId) ? selectedParentId : null;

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

    // While it fades out the form still holds what was sent: a second `Enter` must not send it again.
    if (isSubmitting || !open) {
      return;
    }

    setTitleError(false);
    setIsSubmitting(true);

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
            }
          : {}),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Create Bit</DialogTitle>
        <DialogDescription>
          {requireParent || !parentTitle ? "Add a new bit." : `Add a new bit to ${parentTitle}.`} It takes the first empty cell from the middle.
        </DialogDescription>
      </DialogHeader>

      <form className={DIALOG_FIT_FORM_CLASS} onKeyDown={guardSubmitEnter} onSubmit={handleSubmit}>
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
              maxLength={200}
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
            onClick={onCancel}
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
    </>
  );
}
