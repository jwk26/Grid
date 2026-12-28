"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { ArrowUpDown, Calendar, Check, Trash2 } from "lucide-react";
import { EditableTitle } from "@/components/bit-detail/editable-title";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { dueOf, PlainStepDates, StepDateButton, StepDates, type StepDue } from "@/components/bit-detail/step-date";
import { ReasonLine } from "@/components/ui/reason-line";
import { titleState } from "@/components/item-window/item-form";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { usePendingAction } from "@/hooks/use-pending-action";
import { COMMON_COPY } from "@/lib/copy/common";
import { PENDING_SENTENCE } from "@/lib/copy/feedback";
import { LAUNCHER_COPY } from "@/lib/copy/launcher";
import { MENU_COPY } from "@/lib/copy/menu";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { showTitleDropped } from "@/lib/feedback/create-refusal";
import { swallowSecondPress } from "@/lib/press";
import type { DeleteAnswer } from "@/lib/step-queue";
import type { Due } from "@/lib/utils/deadline-question";
import type { Chunk } from "@/types";

type ChunkItemProps = {
  chunk: Chunk;
  /** Waits for the press in progress. */
  pressOver: () => Promise<void>;
  onToggle: (chunk: Chunk) => void;
  /** `false`: refused, so what was typed is still to be saved. */
  onEdit: (chunkId: string, title: string) => Promise<boolean>;
  onDelete: (chunkId: string) => Promise<DeleteAnswer>;
  /** Its date as it shows: what is stored, or a choice on its way there. */
  due: Due;
  /** Why the last one was not saved. */
  refusedLine: string | null;
  onChoose: (choice: StepDue) => void;
  onTypeTime: (due: Due) => void;
  onTimeDone: () => void;
  /** Its title is being typed or a small window of it is open: the row must not move. */
  onHold: (isOn: boolean) => void;
  /** It has just taken its place by time. */
  isPlaced?: boolean;
};

/** The row's frame: the circle with the line to the next one, the text, the buttons. */
function StepRow({ circle, children, actions }: { circle: ReactNode; children: ReactNode; actions: ReactNode }) {
  return (
    <>
      <div data-slot="step-rail">
        {circle}
        <i aria-hidden="true" data-slot="step-line" />
      </div>
      <div data-slot="step-body">
        {children}
      </div>
      <div data-slot="step-actions">{actions}</div>
    </>
  );
}

/**
 * A step to look at only: under the pointer or the keys while it is dragged, its place in the list faint, or new and
 * not sent yet.
 */
export function PlainStep({ chunk, isLifted = false }: { chunk: Chunk; isLifted?: boolean }) {
  const isDone = chunk.status === "complete";
  return (
    <div data-done={isDone ? "" : undefined} data-lifted={isLifted ? "" : undefined} data-slot="step-row" data-waiting={isLifted ? undefined : ""}>
      <StepRow
        actions={
          <>
            {chunk.time === null && !isDone ? (
              <span data-slot="step-action">
                <Calendar aria-hidden="true" />
              </span>
            ) : null}
            <span data-slot="step-action" data-use="reorder">
              <ArrowUpDown aria-hidden="true" />
            </span>
            <span data-slot="step-action">
              <Trash2 aria-hidden="true" />
            </span>
          </>
        }
        circle={
          <span data-checked={isDone ? "" : undefined} data-part="check">
            <Check aria-hidden="true" />
          </span>
        }
      >
        <span data-slot="title-rest">
          <span data-slot="step-title">{chunk.title}</span>
        </span>
        <PlainStepDates due={dueOf(chunk)} />
      </StepRow>
    </div>
  );
}

export function ChunkItem({
  chunk,
  pressOver,
  onToggle,
  onEdit,
  onDelete,
  due,
  refusedLine,
  onChoose,
  onTypeTime,
  onTimeDone,
  onHold,
  isPlaced = false,
}: ChunkItemProps) {
  const common = useScreenCopy(COMMON_COPY);
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const { markNotDone } = useScreenCopy(MENU_COPY);
  const { title: titleLabel } = useScreenCopy(LAUNCHER_COPY);
  const id = useId();
  const [isEditing, setIsEditing] = useState(false);
  const deleteAction = usePendingAction();
  const [isWindowOpen, setWindowOpen] = useState(false);
  const isBusy = isEditing || isWindowOpen;
  const tellHold = useEffectEvent(onHold);
  useEffect(() => {
    if (!isBusy) return;
    tellHold(true);
    return () => tellHold(false);
  }, [isBusy]);
  // What was typed; `null` while nothing was, so leaving the field then writes no older title back.
  const [typed, setTyped] = useState<string | null>(null);
  const typedRef = useRef<string | null>(null);
  /** The title on its way. */
  const savingRef = useRef<string | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  function type(value: string | null) {
    typedRef.current = value;
    setTyped(value);
  }

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: chunk.id, data: { title: chunk.title } });
  const style: CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
  };

  const isDone = chunk.status === "complete";

  // The row grows as it is typed in, at the end of the list under its edge.
  useLayoutEffect(() => {
    if (isEditing && document.activeElement === fieldRef.current) {
      fieldRef.current?.closest("[data-step-row]")?.scrollIntoView?.({ block: "nearest" });
    }
  }, [isEditing, typed]);
  // What was typed and not sent goes with the window, or with a step that another tab deleted: a toast lets it be read.
  const isDeletedHere = useRef(false);
  /** Its delete had no answer. */
  const isUnsure = useRef(false);
  const storedTitle = useRef(chunk.title);
  useEffect(() => {
    storedTitle.current = chunk.title;
  }, [chunk.title]);
  useEffect(
    () => () => {
      const text = typedRef.current?.trim() ?? "";
      if (text !== "" && text !== storedTitle.current && text !== savingRef.current && !isDeletedHere.current) showTitleDropped(text);
    },
    [],
  );

  async function save(text: string) {
    const title = text.trim();
    // On its way: its answer is this one's too.
    if (title === savingRef.current) return;
    savingRef.current = title;
    const isKept = await onEdit(chunk.id, title);
    if (savingRef.current === title) savingRef.current = null;
    // Typed anew meanwhile, or being typed.
    if (typedRef.current?.trim() !== title || document.activeElement === fieldRef.current) return;
    if (isKept) type(null);
    else setIsEditing(true);
  }

  async function handleLeave(isAway: boolean) {
    const text = typedRef.current;
    if (text !== null && titleState("bit", text).over > 0) return;
    const isSame = text === null || text.trim() === "" || (savingRef.current === null && text.trim() === chunk.title);
    if (isSame) type(null);
    else void save(text);
    if (isAway) return;
    await pressOver();
    // Pressed again meanwhile, or refused already.
    if (document.activeElement === fieldRef.current || (typedRef.current !== null && savingRef.current === null)) return;
    setIsEditing(false);
  }

  const checkId = `${id}-check`;
  const titleId = `${id}-title`;
  const reorderId = `${id}-reorder`;
  return (
    <div
      ref={setNodeRef}
      data-done={isDone ? "" : undefined}
      data-ghost={isDragging ? "" : undefined}
      data-placed={isPlaced ? "" : undefined}
      data-slot="step-row"
      data-step-row={chunk.id}
      style={style}
    >
      <StepRow
        actions={
          <>
            {due.deadline === null && !isDone ? <StepDateButton due={due} onChoose={onChoose} onOpenChange={setWindowOpen} title={chunk.title} /> : null}
            <button
              {...attributes}
              {...listeners}
              aria-label={copy.reorder}
              aria-labelledby={`${titleId} ${reorderId}`}
              aria-roledescription={copy.movableStep}
              data-slot="step-action"
              data-use="reorder"
              id={reorderId}
              type="button"
            >
              <ArrowUpDown aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={fill(copy.deleteStep, { 이름: chunk.title, name: chunk.title })}
              aria-busy={deleteAction.busy}
              // Not `disabled`, which would drop the focus: a refusal leaves it here. `run` ignores another press.
              aria-disabled={deleteAction.busy || undefined}
              data-slot="step-action"
              onClick={(event) => {
                // The next step comes up under the pointer.
                if (event.detail > 0) swallowSecondPress(event);
                isDeletedHere.current = true;
                isUnsure.current = false;
                void deleteAction.run(() => onDelete(chunk.id)).then((answer) => {
                  // Deleted, the row still stands for a moment; an ignored press answers nothing.
                  if (answer === "there") isDeletedHere.current = false;
                  if (answer === "unknown") isUnsure.current = true;
                });
              }}
            >
              <Trash2 aria-hidden="true" />
              <PendingLoader busy={deleteAction.busy} sentence={PENDING_SENTENCE.deleteStep} />
            </button>
          </>
        }
        circle={
          <button
            aria-label={isDone ? markNotDone : common.markDone}
            aria-labelledby={`${titleId} ${checkId}`}
            data-checked={isDone ? "" : undefined}
            data-part="check"
            data-step-id={chunk.id}
            id={checkId}
            onClick={() => onToggle(chunk)}
            type="button"
          >
            <Check aria-hidden="true" />
          </button>
        }
      >
        <EditableTitle
          fieldRef={fieldRef}
          isEditing={isEditing}
          label={titleLabel}
          onEdit={() => setIsEditing(true)}
          onEscape={() => {
            type(null);
            setIsEditing(false);
          }}
          onLeave={(isAway) => void handleLeave(isAway)}
          onType={(value) => {
            // Typed in a step that may still go: this text is wanted.
            if (isUnsure.current) isDeletedHere.current = false;
            type(value);
          }}
          text={typed ?? chunk.title}
        >
          <span data-slot="step-title" id={titleId}>
            {typed ?? chunk.title}
          </span>
        </EditableTitle>
        <StepDates
          due={due}
          onChoose={onChoose}
          onOpenChange={setWindowOpen}
          onTimeDone={onTimeDone}
          onType={onTypeTime}
          title={chunk.title}
          titleId={titleId}
        />
        {refusedLine === null ? null : <ReasonLine>{refusedLine}</ReasonLine>}
      </StepRow>
    </div>
  );
}
