"use client";

import { useCallback } from "react";
import { useGridActions } from "@/hooks/use-grid-actions";
import { useOpenItem } from "@/hooks/use-open-item";
import { getSessionController } from "@/lib/auth/session";
import { DEFAULT_PROJECT_ICON, DEFAULT_TASK_ICON } from "@/lib/constants/node-icons";
import { getDataStore } from "@/lib/db/datastore";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { showCreatedToast } from "@/lib/feedback/create-toast";
import { gridInView } from "@/lib/open-item";
import { whenPressIsOver } from "@/lib/press";
import { findNearestEmptyCell } from "@/lib/utils/bfs";
import { findCreateCell } from "@/lib/utils/create-placement";
import { nextProjectColor } from "@/lib/utils/default-project-look";
import { useLocaleStore } from "@/stores/locale-store";
import { forgetNew, markNew } from "@/stores/new-items-store";
import type { Bit, GridPosition } from "@/types";

// The one owner of every Node and Bit create (Task 291): the cell, the write, and the toast of an item that was
// made. The write is sent once, and once more only when the server refused the named cell as taken (SPEC Quick
// add, "What it makes"). A refusal is the caller's to tell: a dialog's line, or
// `reportCreateRefusal` where no window is left. It holds no state, so an answer may outlive its page.

type Deadline = {
  deadline?: number | null;
  deadlineAllDay?: boolean;
  /** The user agreed that the parent gets this deadline too, in the same call; without it a later one is refused. */
  extendParent?: boolean;
};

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
  /** The target Grid has no empty cell; a cell refused as taken may have come first. */
  | { outcome: "full"; place: string | null }
  /** The target Node is not in the account, or is a built-in one. */
  | { outcome: "no-target" }
  | { outcome: "refused"; error: unknown; place: string | null };

/** `onPlaced` hears the cell just before the item appears in it, and the next one when that was taken. */
export function useCreateItem(): (request: CreateRequest, onPlaced?: (cell: GridPosition) => void) => Promise<CreateOutcome> {
  const openItem = useOpenItem();
  const { createNode, createBit, getGridOccupancy } = useGridActions();

  return useCallback(
    async (request, onPlaced) => {
      const title = request.title.trim();
      const { kind, parentId, deadline = null, deadlineAllDay = false } = request;
      // `null` is Home.
      let place: string | null = null;
      let refusedCell: GridPosition | null = null;
      const isTypedThere = gridInView() === parentId;
      const { store: account } = getSessionController();
      const epoch = account.getEpoch();
      const isLeft = () => account.getEpoch() !== epoch;

      /** The toast waits for the press that left the field, whose click may lead to another page. */
      const tell = async (id: string, at: string) => {
        await whenPressIsOver();
        if (!isLeft()) showCreatedToast({ title, parentId, place: at, isTypedThere }, () => openItem({ kind, id, parentId }));
      };

      /** Places the item in the account as it is known now and sends it. */
      const send = async (): Promise<CreateOutcome> => {
        const store = await getDataStore();
        const parent = parentId === null ? null : await store.getNode(parentId);
        // The built-in Nodes hold no project and no task of the user's.
        if (parent === undefined || (parent !== null && parent.systemRole !== null)) return { outcome: "no-target" };
        place = parent?.title ?? null;
        // Read first: from the cell to the write nothing waits, so a second create sees this one's cell.
        const color = request.kind === "node" ? (request.color ?? (await defaultColor(store))) : "";
        const occupied = await getGridOccupancy(parentId);
        const cell = request.cell
          ? findNearestEmptyCell(occupied, request.cell.x, request.cell.y)
          : findCreateCell(occupied, request.kind);
        if (cell === null) return { outcome: "full", place };
        onPlaced?.(cell);
        refusedCell = cell;

        // Made here, so the item can be named when only a refetch finds it.
        const id = crypto.randomUUID();
        const { language } = useLocaleStore.getState();
        const options = { id, report: false, language, ...(request.extendParent ? { extendParent: true } : {}) };
        // Before the write, whose card appears at once.
        markNew(id, parentId);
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
          const isUnknown = error instanceof WriteOutcomeUnknownError;
          // Not settled, the item may still turn up; a mark that no item has shows nowhere.
          if (!isUnknown || error.kept === false) forgetNew([id]);
          if (!isUnknown || error.kept !== true) throw error;
        }
        void tell(id, place ?? "");
        return { outcome: "created", id, cell };
      };

      try {
        return await send();
      } catch (error) {
        const refused = { outcome: "refused", error, place } as const;
        if (!request.cell || !(error instanceof WriteRejectedError && error.rejection.code === "cell_taken")) return refused;
        // Another tab took the cell and this one did not know: it is sent once more, into the account as read again.
        const read = await account.refetch();
        if (isLeft()) return { ...refused, error: markReported(new Error("The account was left before the answer")) };
        // An earlier create of this title that did not settle can be what holds the cell: another would make it twice.
        if (read !== "applied" || (await isHeldBy(refusedCell, request, title))) return refused;
        try {
          return await send();
        } catch (second) {
          // The offline toast names nothing: the first refusal does.
          return second instanceof WriteOfflineError ? refused : { outcome: "refused", error: second, place };
        }
      }
    },
    [createBit, createNode, getGridOccupancy, openItem],
  );
}

/** Whether the cell holds an item of this kind and title. */
async function isHeldBy(cell: GridPosition | null, { kind, parentId }: CreateRequest, title: string): Promise<boolean> {
  const store = await getDataStore();
  const items = kind === "node" ? await store.getNodes(parentId) : await store.getBits(parentId);
  return items.some((item) => item.x === cell?.x && item.y === cell.y && item.title === title);
}

/** The colour of the next project (SPEC Quick add, Default look). */
export async function defaultColor(store: Awaited<ReturnType<typeof getDataStore>>): Promise<string> {
  const [live, trashed, archived] = await Promise.all([store.getAllActiveNodes(), store.getTrashedItems(), store.getArchivedItems()]);
  return nextProjectColor([...live, ...trashed.nodes, ...archived.nodes]);
}
