"use client";

import { useCallback } from "react";
import { useGridActions } from "@/hooks/use-grid-actions";
import { useOpenItem } from "@/hooks/use-open-item";
import { DEFAULT_PROJECT_ICON, DEFAULT_TASK_ICON } from "@/lib/constants/node-icons";
import { getDataStore } from "@/lib/db/datastore";
import { DeadlineConflictError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { showCreatedToast } from "@/lib/feedback/create-toast";
import { findNearestEmptyCell } from "@/lib/utils/bfs";
import { findCreateCell } from "@/lib/utils/create-placement";
import { isDeadlineAfter } from "@/lib/utils/deadline";
import { nextProjectColor } from "@/lib/utils/default-project-look";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, GridPosition } from "@/types";

// The one owner of every Node and Bit create (Task 291): the cell, the one write, never sent again, and
// the toast of an item that was made. A refusal is the caller's to tell: a dialog's line, or
// `reportCreateRefusal` where no window is left. It holds no state, so an answer may outlive its page.

type Deadline = { deadline?: number | null; deadlineAllDay?: boolean };

export type CreateRequest = {
  title: string;
  /** A cell takes the item, or the nearest empty one when it is taken; without one, the kind's half. */
  cell?: GridPosition;
} & Deadline &
  (
    | { kind: "node"; parentId: string | null; /** Default look without them. */ icon?: string; color?: string }
    | { kind: "bit"; parentId: string; icon?: string; description?: string; priority?: Bit["priority"] }
  );

export type CreateOutcome =
  | { outcome: "created"; id: string; cell: GridPosition }
  /** The target Grid has no empty cell. */
  | { outcome: "full"; place: string | null }
  /** The target Node is not in the account, or is a built-in one. Nothing was sent. */
  | { outcome: "no-target" }
  | { outcome: "refused"; error: unknown; place: string | null };

/** `onPlaced` hears the cell just before the item appears in it. */
export function useCreateItem(): (request: CreateRequest, onPlaced?: (cell: GridPosition) => void) => Promise<CreateOutcome> {
  const openItem = useOpenItem();
  const { createNode, createBit, getGridOccupancy } = useGridActions();

  return useCallback(
    async (request, onPlaced) => {
      const title = request.title.trim();
      const { parentId, deadline = null, deadlineAllDay = false } = request;
      // `null` is Home.
      let place: string | null = null;
      try {
        const store = await getDataStore();
        const parent = parentId === null ? null : await store.getNode(parentId);
        // The built-in Nodes hold no project and no task of the user's.
        if (parent === undefined || (parent !== null && parent.systemRole !== null)) return { outcome: "no-target" };
        place = parent?.title ?? null;
        if (
          request.kind === "node" &&
          deadline !== null &&
          parent !== null &&
          parent.deadline !== null &&
          isDeadlineAfter(deadline, deadlineAllDay, parent.deadline, parent.deadlineAllDay)
        ) {
          throw new DeadlineConflictError("child_exceeds_parent", [parent.id]);
        }

        // Read first: from the cell to the write nothing waits, so a second create sees this one's cell.
        const color = request.kind === "node" ? (request.color ?? (await defaultColor(store))) : "";
        const occupied = await getGridOccupancy(parentId);
        const cell = request.cell
          ? findNearestEmptyCell(occupied, request.cell.x, request.cell.y)
          : findCreateCell(occupied, request.kind);
        if (cell === null) return { outcome: "full", place };
        onPlaced?.(cell);

        // Made here, so the item can be named when only a refetch finds it.
        const id = crypto.randomUUID();
        const options = { id, report: false, language: useLocaleStore.getState().language };
        const common = { title, deadline, deadlineAllDay, x: cell.x, y: cell.y };
        try {
          if (request.kind === "node") {
            const level = parent === null ? 0 : parent.level + 1;
            await createNode({ ...common, icon: request.icon ?? DEFAULT_PROJECT_ICON, color, parentId, level }, options);
          } else {
            const { icon = DEFAULT_TASK_ICON, description = "", priority = null } = request;
            await createBit({ ...common, icon, description, priority, parentId: request.parentId }, options);
          }
        } catch (error) {
          if (!(error instanceof WriteOutcomeUnknownError && error.kept === true)) throw error;
        }
        const { kind } = request;
        showCreatedToast({ title, parentId, place: place ?? "" }, () => openItem({ kind, id, parentId }));
        return { outcome: "created", id, cell };
      } catch (error) {
        return { outcome: "refused", error, place };
      }
    },
    [createBit, createNode, getGridOccupancy, openItem],
  );
}

/** The colour of the next project (SPEC Quick add, Default look). */
export async function defaultColor(store: Awaited<ReturnType<typeof getDataStore>>): Promise<string> {
  const [live, trashed, archived] = await Promise.all([store.getAllActiveNodes(), store.getTrashedItems(), store.getArchivedItems()]);
  return nextProjectColor([...live, ...trashed.nodes, ...archived.nodes]);
}
