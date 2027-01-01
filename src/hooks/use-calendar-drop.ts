"use client";

import type { DragEndEvent, DragOverEvent } from "@dnd-kit/core";
import { useRef, useState } from "react";
import { useCardSensors } from "@/hooks/use-card-sensors";
import { isCalendarDropData, isDraggedFromDay } from "@/lib/calendar-dnd";
import { stepPastProjectRow } from "@/lib/copy/feedback";
import { getDataStore } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { showToastIn } from "@/lib/feedback/toast";
import { calendarDrop, type CalendarDropItem } from "@/lib/utils/calendar-drop";
import { calendarRows } from "@/lib/utils/calendar-list";
import { useLocaleStore } from "@/stores/locale-store";

/** A step later than its task's deadline, which waits for the user's answer (until Task 364 in the older window). */
type ConflictState = {
  open: boolean;
  parentDeadline: number;
  parentDeadlineAllDay: boolean;
  pending: { stepId: string; time: number; timeAllDay: boolean } | null;
};

const NO_CONFLICT: ConflictState = { open: false, parentDeadline: 0, parentDeadlineAllDay: false, pending: null };
/** It keeps its words while it fades. */
const closed = (now: ConflictState): ConflictState => ({ ...now, open: false });

/** The one owner of a drop on the Calendar: what it comes to is `calendarDrop()`'s, what is sent, asked and said is here. */
export function useCalendarDrop() {
  const sensors = useCardSensors();
  const [overTargetId, setOverTargetId] = useState<string | null>(null);
  const [conflictState, setConflictState] = useState<ConflictState>(NO_CONFLICT);
  // The question whose answer is on its way: it is sent once, and closes no question but its own.
  const answered = useRef<ConflictState | null>(null);

  const handleDragOver = ({ over }: DragOverEvent) => setOverTargetId(over?.id ? String(over.id) : null);
  const handleDragCancel = () => setOverTargetId(null);

  const endDrag = async ({ active, over }: DragEndEvent) => {
    setOverTargetId(null);
    // The library gives an empty record for an item that has left the page during the drag: such a drop writes nothing.
    const { id, type } = (active.data.current ?? {}) as Partial<CalendarDropItem>;
    const dropData = over?.data.current;
    if (!id || !type || !isCalendarDropData(dropData)) return;

    const dataStore = await getDataStore();
    const rows = calendarRows(await dataStore.getCalendarItems());
    const answer = calendarDrop(
      { id, type },
      dropData.kind === "calendar-date" ? { kind: "day", day: dropData.timestamp } : { kind: "list", isFromDay: isDraggedFromDay(active.id) },
      rows,
    );
    switch (answer.kind) {
      case "none":
      case "own-day":
        return;
      case "refused": {
        const { language } = useLocaleStore.getState();
        showToastIn(language, stepPastProjectRow(language), answer.title);
        return;
      }
      case "clear":
        if (type === "chunk") await dataStore.updateChunk(id, { time: null });
        else if (type === "node") await dataStore.updateNode(id, { deadline: null, deadlineAllDay: false });
        else await dataStore.updateBit(id, { deadline: null, deadlineAllDay: false });
        return;
      case "day": {
        const { due, earlierParent } = answer;
        // Until Task 364 a task that is later than its project is sent, and the server refuses it; what is later
        // inside is not asked about, and a step takes no place.
        if (type === "node") return dataStore.updateNode(id, due);
        if (type === "bit") return dataStore.updateBit(id, due);
        const time = { time: due.deadline, timeAllDay: due.deadlineAllDay };
        if (earlierParent === null || earlierParent.deadline === null) return dataStore.updateChunk(id, time);
        setConflictState({
          open: true,
          parentDeadline: earlierParent.deadline,
          parentDeadlineAllDay: earlierParent.deadlineAllDay,
          pending: { stepId: id, ...time },
        });
      }
    }
  };
  // A refused write was reported by the store; this handler has nothing more to show.
  const handleDragEnd = (event: DragEndEvent) => endDrag(event).catch(dropReportedFailure);

  const handleConflictUpdateParent = async () => {
    const { open, pending } = conflictState;
    if (!open || pending === null || answered.current === conflictState) return;
    answered.current = conflictState;
    try {
      const dataStore = await getDataStore();
      await dataStore.updateChunk(pending.stepId, { time: pending.time, timeAllDay: pending.timeAllDay }, { extendParent: true });
    } catch (error) {
      // The store reported a refused or rolled-back extension. The dialog closes either way.
      dropReportedFailure(error);
    } finally {
      setConflictState((now) => (now === conflictState ? closed(now) : now));
    }
  };

  const handleConflictKeepChild = () => setConflictState(closed);

  return { sensors, overTargetId, handleDragOver, handleDragEnd, handleDragCancel, conflictState, handleConflictUpdateParent, handleConflictKeepChild };
}
