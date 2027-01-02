"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ChunkItem, PlainStep } from "@/components/bit-detail/chunk-item";
import { NewStepField } from "@/components/bit-detail/new-step-field";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { useChunkActions } from "@/hooks/use-chunk-actions";
import { useStepDates } from "@/hooks/use-step-dates";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { toastCopy } from "@/lib/copy/feedback";
import { MOVE_COPY } from "@/lib/copy/move";
import { pickCopy } from "@/lib/copy/resource";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { dropReportedFailure, isReportedFailure } from "@/lib/db/write-failure";
import { GridKeyboardSensor, GridMouseSensor, TOUCH_HOLD } from "@/lib/dnd-sensors";
import { stepAnnouncements } from "@/lib/drag-announcements";
import { reportCreateRefusal, showCreateFailed } from "@/lib/feedback/create-refusal";
import { showToast } from "@/lib/feedback/toast";
import { isFocusFree } from "@/lib/grid-stop";
import type { DeleteAnswer } from "@/lib/step-queue";
import type { Due } from "@/lib/utils/deadline-question";
import type { Bit, Chunk, Node } from "@/types";

type ChunkPoolProps = {
  chunks: Chunk[];
  task: Bit;
  project: Node | null;
  /** Waits for the press in progress. */
  pressOver: () => Promise<void>;
};

/** A step moves up and down alone. */
const alongTheList: Modifier = ({ transform }) => ({ ...transform, x: 0 });
const MOUSE = { activationConstraint: { distance: 4 } };
const TOUCH = { activationConstraint: TOUCH_HOLD };
const KEYBOARD = { coordinateGetter: sortableKeyboardCoordinates };

/** The steps in the order given; one it does not name comes last. */
function inOrder(chunks: Chunk[], ids: readonly string[]): Chunk[] {
  const placeOf = ({ id }: Chunk) => {
    const at = ids.indexOf(id);
    return at === -1 ? ids.length : at;
  };
  return chunks.slice().sort((a, b) => placeOf(a) - placeOf(b));
}

/** Both have one when there is a question. */
const withDeadline = ({ deadline, deadlineAllDay }: Due) => ({ deadline: deadline ?? 0, deadlineAllDay });

/** How long a row that took its place slides, and how long it is marked (`parts.css`). */
const SLIDE = { duration: 260, easing: "cubic-bezier(0.2, 0, 0, 1)" };
const MARK_MS = 1500;

/** The steps of the task window (SPEC Bit Detail Popup, Steps): one list in the user's order, and the field for a new one. */
export function ChunkPool({ chunks, task, project, pressOver }: ChunkPoolProps) {
  const language = useScreenLanguage();
  const bitId = task.id;
  const { readChunks, createChunk, updateChunk, reorderChunks, deleteChunk } = useChunkActions();
  const sensors = useSensors(useSensor(GridMouseSensor, MOUSE), useSensor(TouchSensor, TOUCH), useSensor(GridKeyboardSensor, KEYBOARD));
  const [newTitle, setNewTitle] = useState("");
  /** The same, for an answer that comes between two drawings. */
  const typed = useRef("");
  function type(text: string) {
    typed.current = text;
    setNewTitle(text);
  }
  const isOpen = useRef(false);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  /** A new order until its answer. */
  const [waitingOrder, setWaitingOrder] = useState<readonly string[] | null>(null);
  const waiting = useRef<readonly string[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const { queue, hold, asked, answer, isStill, see, markDeleting, stepProps } = useStepDates({ task, project, chunks, language, viewportRef, pressOver });
  /** New steps that wait for an order on its way. */
  const [queued, setQueued] = useState<readonly Chunk[]>([]);
  const queuedCount = useRef(0);

  const stored = chunks.slice().sort((a, b) => a.order - b.order);
  const steps = waitingOrder === null ? stored : inOrder(stored, waitingOrder);

  // Without steps there is no drag left to end, and nothing tells of its end.
  const isDragging = draggedId !== null && steps.length > 0;
  useEscapeLayer(isDragging, "step-drag");
  const holdDrag = useEffectEvent((isOn: boolean) => hold("drag", isOn));
  useEffect(() => holdDrag(isDragging), [isDragging]);
  // `Esc` during a drag is the drag's, which takes the key only when it was begun by key.
  useEffect(() => {
    if (!isDragging) return;
    const take = (event: globalThis.KeyboardEvent) => event.key === "Escape" && event.preventDefault();
    window.addEventListener("keydown", take, true);
    return () => window.removeEventListener("keydown", take, true);
  }, [isDragging]);

  // The step that had the focus went away: the next one gets it, on its title, where a key destroys nothing.
  const focused = useRef<{ id: string; index: number } | null>(null);
  const ids = steps.map(({ id }) => id).join();
  useLayoutEffect(() => {
    const was = focused.current;
    const now = ids === "" ? [] : ids.split(",");
    if (was === null) return;
    const index = now.indexOf(was.id);
    if (index !== -1) {
      was.index = index;
      return;
    }
    focused.current = null;
    if (!isFocusFree()) return;
    const next = now[was.index] ?? null;
    const title = next && viewportRef.current?.querySelector<HTMLElement>(`[data-step-row="${next}"] :is([data-slot="title-rest"], textarea)`);
    (title || inputRef.current)?.focus({ preventScroll: title === null });
  }, [ids]);

  // Steps that take their place by time slide there from where they stood, and the one that the user is on stays in view.
  const isMotionless = useReducedMotion() === true;
  const slide = useRef<{ tops: Map<string, number>; follow: string | null } | null>(null);
  const [placed, setPlaced] = useState<readonly string[]>([]);
  const rowsOf = () => [...(viewportRef.current?.querySelectorAll<HTMLElement>("[data-step-row]") ?? [])];
  const onPlacing = useEffectEvent((stepId: string) => {
    const at = document.activeElement;
    // After a choice the focus is in the small window or the question of it until that has faded out.
    const isHere = isFocusFree() || at?.closest('[data-state="closed"]:is([data-slot="popover-content"], [data-slot="alert-dialog-content"])') != null || at?.closest<HTMLElement>("[data-step-row]")?.dataset.stepRow === stepId;
    slide.current = {
      // Several can move before they are drawn: from where they all stood.
      tops: slide.current?.tops ?? new Map(rowsOf().map((row) => [row.dataset.stepRow ?? "", row.offsetTop])),
      follow: isHere && isStill() ? stepId : (slide.current?.follow ?? null),
    };
    setPlaced((now) => [...now, stepId]);
    setTimeout(() => setPlaced((now) => now.toSpliced(now.indexOf(stepId), now.includes(stepId) ? 1 : 0)), MARK_MS);
  });
  const onRefused = useEffectEvent((stepId: string) => {
    slide.current = null;
    setPlaced((now) => (now.includes(stepId) ? now.filter((id) => id !== stepId) : now));
  });
  const scrolled = useEffectEvent(see);
  useEffect(() => queue.open({ pressOver, onPlacing: (stepId) => onPlacing(stepId), onRefused: (stepId) => onRefused(stepId) }), [queue, pressOver]);
  useLayoutEffect(() => {
    const from = slide.current;
    slide.current = null;
    if (from === null) return;
    const rows = rowsOf();
    // Before they slide: drawn at its old place, the row would count as in view.
    const followed = rows.find((row) => row.dataset.stepRow === from.follow);
    followed?.scrollIntoView?.({ block: "nearest" });
    if (followed !== undefined) scrolled();
    for (const row of rows) {
      const before = from.tops.get(row.dataset.stepRow ?? "");
      const by = before === undefined ? 0 : before - row.offsetTop;
      if (by !== 0 && !isMotionless) row.animate?.([{ transform: `translateY(${by}px)` }, { transform: "none" }], SLIDE);
    }
  }, [ids, isMotionless]);

  // A step added here stands at the end of the list, which may be out of sight. `now`: it was just added. `waiting`:
  // it was shown and has yet to take its place; the user may be elsewhere in the list by then.
  const added = useRef<"now" | "waiting" | null>(null);
  const seen = useRef({ ids, waitingCount: 0 });
  const waitingCount = queued.length;
  useLayoutEffect(() => {
    const isPlaced = seen.current.ids !== ids;
    const isChanged = isPlaced || seen.current.waitingCount !== waitingCount;
    seen.current = { ids, waitingCount };
    const viewport = viewportRef.current;
    if (added.current === null || !isChanged || viewport === null) return;
    const isNow = added.current === "now";
    if (waitingCount > 0) added.current = "waiting";
    else if (isPlaced) added.current = null;
    // Nothing moves under a drag, nor under a user who has scrolled away. One row can be missing as the two change places.
    const lastRow = viewport.querySelector<HTMLElement>('[data-slot="step-list"] > :last-child')?.offsetHeight ?? 0;
    const isAtEnd = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= lastRow + 1;
    if (isNow || (draggedId === null && isAtEnd)) viewport.scrollTop = viewport.scrollHeight;
  }, [ids, waitingCount, draggedId]);

  async function handleAdd() {
    const title = newTitle.trim();
    if (title === "") return;
    type("");
    added.current = "now";
    const step = { title, description: "", time: null, timeAllDay: false, parentId: bitId };
    const shown: Chunk = { ...step, order: 0, id: `queued-${(queuedCount.current += 1)}`, status: "incomplete" };
    if (queue.reordering !== null) setQueued((now) => [...now, shown]);
    const error = await queue.add(() => readChunks(bitId), (order) => {
      const sent = createChunk({ ...step, order }, { report: false, language });
      setQueued((now) => now.filter((waits) => waits !== shown));
      return sent;
    });
    if (error === null) return;
    added.current = null;
    reportCreateRefusal(error, title);
    // It may be there: sent again, it could be made twice.
    if (error instanceof WriteOutcomeUnknownError && error.kept !== false) return;
    // Not over the next step, which is being typed; a toast names this one, also when only the offline one was shown.
    if (isOpen.current && typed.current === "") type(title);
    else if (error instanceof WriteOfflineError) showCreateFailed(title);
  }

  async function handleToggle(chunk: Chunk) {
    await updateChunk(chunk.id, {
      status: chunk.status === "complete" ? "incomplete" : "complete",
    }).catch(dropReportedFailure);
  }

  async function handleEdit(chunkId: string, title: string) {
    try {
      await updateChunk(chunkId, { title });
      return true;
    } catch (error) {
      dropReportedFailure(error);
      return error instanceof WriteOutcomeUnknownError && error.kept !== false;
    }
  }

  async function handleDelete(chunkId: string): Promise<DeleteAnswer> {
    const title = steps.find((chunk) => chunk.id === chunkId)?.title ?? "";
    markDeleting(chunkId, true);
    const error = await queue.follow(() => deleteChunk(chunkId));
    const answer = queue.judgeDelete(chunkId, error);
    // One that the server did not find stands until the account is read again.
    if (error !== null) markDeleting(chunkId, false);
    if (answer === "there" && !(error instanceof WriteOfflineError || isReportedFailure(error))) showToast(toastCopy.stepDeleteFailed, title);
    return answer;
  }

  async function handleDragEnd({ active, over }: DragEndEvent) {
    setDraggedId(null);
    if (!over || active.id === over.id) return;
    const from = steps.findIndex(({ id }) => id === active.id);
    const to = steps.findIndex(({ id }) => id === over.id);
    if (from === -1 || to === -1) return;
    const order = arrayMove(steps, from, to).map(({ id }) => id);
    // It shows from here on; a step on its way must be there, or be known not to be, before the order names it.
    waiting.current = order;
    setWaitingOrder(order);
    const release = queue.movedByHand();
    await queue.arrived();
    const there = (await readChunks(bitId)).map(({ id }) => id);
    // Moved once more meanwhile: that order goes.
    if (waiting.current !== order) return release();
    const known = [...order.filter((id) => there.includes(id)), ...there.filter((id) => !order.includes(id))];
    const sent = queue.track(reorderChunks(bitId, known));
    // By key it can land under the list's edge.
    viewportRef.current?.querySelector(`[data-step-row="${active.id}"]`)?.scrollIntoView?.({ block: "nearest" });
    // A refused reorder (for example the list no longer matches the Bit's Chunks) or an unknown
    // outcome was reported by the store; the live list shows the order the server has.
    await sent.catch(dropReportedFailure).finally(release);
    if (waiting.current !== order) return;
    waiting.current = null;
    setWaitingOrder(null);
  }

  const accessibility = useMemo(
    () => ({ announcements: stepAnnouncements(language), screenReaderInstructions: { draggable: pickCopy(MOVE_COPY, language).howTo } }),
    [language],
  );
  const dragged = steps.find(({ id }) => id === draggedId);

  return (
    <div data-slot="task-steps-pane">
      {steps.length === 0 ? null : (
        <ScrollWithCue data-slot="step-scroll" viewportRef={viewportRef}>
          <DndContext
            accessibility={accessibility}
            collisionDetection={closestCenter}
            modifiers={[alongTheList]}
            onDragCancel={() => setDraggedId(null)}
            onDragEnd={(event) => void handleDragEnd(event)}
            onDragStart={({ active }) => setDraggedId(String(active.id))}
            sensors={sensors}
          >
            <SortableContext items={steps.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
              <div
                data-slot="step-list"
                onFocus={(event) => {
                  const id = event.target.closest<HTMLElement>("[data-step-row]")?.dataset.stepRow;
                  if (id !== undefined) focused.current = { id, index: steps.findIndex((step) => step.id === id) };
                }}
              >
                {steps.map((chunk) => (
                  <ChunkItem
                    key={chunk.id}
                    {...stepProps(chunk)}
                    chunk={chunk}
                    isPlaced={placed.includes(chunk.id)}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onToggle={handleToggle}
                    pressOver={pressOver}
                  />
                ))}
                {queued.map((chunk) => (
                  <PlainStep key={chunk.id} chunk={chunk} />
                ))}
              </div>
            </SortableContext>
            {/* Outside the list, which would cut it off as it scrolls. */}
            {createPortal(<DragOverlay dropAnimation={null}>{dragged ? <PlainStep chunk={dragged} isLifted /> : null}</DragOverlay>, document.body)}
          </DndContext>
        </ScrollWithCue>
      )}
      <DeadlineQuestion
        item={asked === null ? null : withDeadline(asked.choice.due)}
        kind="step"
        onExtend={() => answer(true)}
        onStay={() => answer(false)}
        open={asked !== null}
        parent={asked === null ? null : { title: asked.parents.task.title, ...withDeadline(asked.parents.task) }}
        title={asked?.title ?? ""}
      />
      <NewStepField ref={inputRef} onAdd={() => void handleAdd()} onType={type} text={newTitle} />
    </div>
  );
}
