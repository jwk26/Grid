"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { useChunkActions } from "@/hooks/use-chunk-actions";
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
import type { Chunk } from "@/types";

type ChunkPoolProps = {
  chunks: Chunk[];
  bitId: string;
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

/** The steps of the task window (SPEC Bit Detail Popup, Steps): one list in the user's order, and the field for a new one. */
export function ChunkPool({ chunks, bitId, pressOver }: ChunkPoolProps) {
  const language = useScreenLanguage();
  const { readChunkIds, createChunk, updateChunk, reorderChunks, deleteChunk } = useChunkActions();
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
  /** New steps and deletes without an answer yet, and the highest order that was sent. */
  const onTheirWay = useRef(new Set<Promise<unknown>>());
  /** The new order on its way. The server refuses one that does not name every step, so the two never overlap. */
  const reordering = useRef<Promise<unknown> | null>(null);
  /** New steps that wait for it. */
  const [queued, setQueued] = useState<readonly Chunk[]>([]);
  const lastOrder = useRef(-1);

  const stored = chunks.slice().sort((a, b) => a.order - b.order);
  const steps = waitingOrder === null ? stored : inOrder(stored, waitingOrder);

  // Without steps there is no drag left to end, and nothing tells of its end.
  const isDragging = draggedId !== null && steps.length > 0;
  useEscapeLayer(isDragging, "step-drag");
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

  /** Sends a new step or a delete once no new order is on its way; the error, or `null`. */
  async function follow(send: () => Promise<void>): Promise<unknown> {
    const sent = Promise.resolve(reordering.current).then(send).then(
      () => null,
      (refusal: unknown) => refusal,
    );
    onTheirWay.current.add(sent);
    const error = await sent;
    onTheirWay.current.delete(sent);
    return error;
  }

  async function handleAdd() {
    const title = newTitle.trim();
    if (title === "") return;
    type("");
    added.current = "now";
    // One more than the last, not the count: after a delete two steps would share a place.
    const order = Math.max(lastOrder.current, ...stored.map((chunk) => chunk.order)) + 1;
    lastOrder.current = order;
    const step = { title, description: "", time: null, timeAllDay: false, order, parentId: bitId };
    const shown: Chunk = { ...step, id: `queued-${order}`, status: "incomplete" };
    if (reordering.current !== null) setQueued((now) => [...now, shown]);
    const error = await follow(() => {
      const sent = createChunk(step, { report: false, language });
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

  async function handleDelete(chunkId: string) {
    const title = steps.find((chunk) => chunk.id === chunkId)?.title ?? "";
    const error = await follow(() => deleteChunk(chunkId));
    if (error === null) return true;
    if (!(error instanceof WriteOfflineError || isReportedFailure(error))) showToast(toastCopy.stepDeleteFailed, title);
    return false;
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
    while (onTheirWay.current.size > 0) await Promise.all(onTheirWay.current);
    const there = await readChunkIds(bitId);
    // Moved once more meanwhile: that order goes.
    if (waiting.current !== order) return;
    const known = [...order.filter((id) => there.includes(id)), ...there.filter((id) => !order.includes(id))];
    const sent = reorderChunks(bitId, known);
    const settled = sent.catch(() => undefined);
    reordering.current = settled;
    void settled.then(() => {
      if (reordering.current === settled) reordering.current = null;
    });
    // By key it can land under the list's edge.
    viewportRef.current?.querySelector(`[data-step-row="${active.id}"]`)?.scrollIntoView?.({ block: "nearest" });
    // A refused reorder (for example the list no longer matches the Bit's Chunks) or an unknown
    // outcome was reported by the store; the live list shows the order the server has.
    await sent.catch(dropReportedFailure);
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
                    chunk={chunk}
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
      <NewStepField ref={inputRef} onAdd={() => void handleAdd()} onType={type} text={newTitle} />
    </div>
  );
}
