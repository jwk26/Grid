import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DataStore } from "@/lib/db/datastore";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import type { ActionToast } from "@/lib/feedback/toast";
import { stepQueue } from "@/lib/step-queue";
import type { Bit, Chunk, Node } from "@/types";
import { useLocaleStore } from "@/stores/locale-store";
import { markNew, useNewItemsStore } from "@/stores/new-items-store";

const getDataStore = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ getDataStore }));
const toast = vi.hoisted(() => ({
  showActionToast: vi.fn(),
  replaceToast: vi.fn(),
  setToastUndoing: vi.fn(),
  closeToast: vi.fn(),
}));
vi.mock("@/lib/feedback/toast", () => toast);

import { useMoveToTrash } from "./use-move-to-trash";

// Task 286: the one owner of every Move to Trash (SPEC §Move to Trash and Undo), over a small fake
// account whose rows the writes change as the server's answers would.

const node = (over: Partial<Node> & { id: string }) =>
  ({ ...baseEntities.node, title: "개발", parentId: null, x: 2, y: 3, deletedAt: null, archivedAt: null, systemRole: null, ...over }) as Node;
const bit = (over: Partial<Bit> & { id: string }) =>
  ({ ...baseEntities.bit, title: "보고서", parentId: "n", x: 4, y: 5, deletedAt: null, archivedAt: null, ...over }) as Bit;

let rows: Map<string, Node | Bit>;
const set = (id: string, over: Partial<Node & Bit>) => rows.set(id, { ...rows.get(id)!, ...over } as Node | Bit);
const isNode = (row: Node | Bit): row is Node => "level" in row;
const live = (row: Node | Bit) => row.deletedAt === null && row.archivedAt === null;

const store = {
  getNode: vi.fn(async (id: string) => rows.get(id)),
  getBit: vi.fn(async (id: string) => rows.get(id)),
  getAllActiveNodes: vi.fn(async () => [...rows.values()].filter((row) => isNode(row) && live(row))),
  getAllActiveBits: vi.fn(async () => [...rows.values()].filter((row) => !isNode(row) && live(row))),
  softDeleteNode: vi.fn(),
  softDeleteBit: vi.fn(),
  undoTrashNode: vi.fn(),
  restoreBit: vi.fn(),
};

type Shown = ActionToast<unknown[]>;
const textOf = ({ row, args }: Shown) => row.single(...args);
const raised = () => toast.showActionToast.mock.calls.map(([shown]) => shown as Shown);
const replaced = () => toast.replaceToast.mock.calls.map(([, shown]) => shown as Shown);
const flush = async () => {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
};

const moveToTrash = () => renderHook(() => useMoveToTrash()).result.current;

/** Moves the item to Trash and presses the button of its toast. */
async function undo(id = "b", type: "node" | "bit" = "bit") {
  await moveToTrash()({ id, type });
  raised()[0].action!.onPress();
  await flush();
}

beforeEach(() => {
  vi.clearAllMocks();
  useLocaleStore.setState({ language: "ko" });
  toast.showActionToast.mockReturnValue("t1");
  getDataStore.mockResolvedValue(store as unknown as DataStore);
  rows = new Map<string, Node | Bit>([
    ["n", node({ id: "n" })],
    ["inner", node({ id: "inner", parentId: "n" })],
    ["b", bit({ id: "b" })],
    ["deep", bit({ id: "deep", parentId: "inner" })],
    ["old", bit({ id: "old", deletedAt: 1 })],
    ["archived", bit({ id: "archived", archivedAt: 1 })],
    ["inbox", node({ id: "inbox", systemRole: "inbox" })],
  ]);
  const trash = async (id: string) => void set(id, { deletedAt: 9 });
  const restore = async (id: string) => void set(id, { deletedAt: null });
  store.softDeleteNode.mockReset().mockImplementation(trash);
  store.softDeleteBit.mockReset().mockImplementation(trash);
  store.undoTrashNode.mockReset().mockImplementation(restore);
  store.restoreBit.mockReset().mockImplementation(restore);
});

describe("Move to Trash", () => {
  it("raises the Undo toast only once the server confirmed", async () => {
    let confirm!: () => void;
    store.softDeleteBit.mockImplementation(
      (id: string) => new Promise<void>((resolve) => { confirm = () => { set(id, { deletedAt: 9 }); resolve(); }; }),
    );
    const moving = moveToTrash()({ id: "b", type: "bit" });
    await flush();
    expect(store.softDeleteBit).toHaveBeenCalledWith("b");
    expect(toast.showActionToast).not.toHaveBeenCalled();
    confirm();
    await moving;
    expect(raised()).toHaveLength(1);
    expect(textOf(raised()[0])).toBe("'보고서'를 휴지통으로 옮겼어요");
    expect(raised()[0]).toMatchObject({ language: "ko", action: { label: "되돌리기" } });
  });

  it("counts what went with a Node, before the move", async () => {
    store.softDeleteNode.mockImplementation(async () => {
      for (const id of ["n", "inner", "b", "deep"]) set(id, { deletedAt: 9 });
    });
    await moveToTrash()({ id: "n", type: "node" });
    expect(textOf(raised()[0])).toBe("'개발' 외 3개를 휴지통으로 옮겼어요");
  });

  it("speaks the device language of the moment the toast is raised", async () => {
    useLocaleStore.setState({ language: "en" });
    await moveToTrash()({ id: "b", type: "bit" });
    expect(textOf(raised()[0])).toBe("Moved '보고서' to Trash");
    expect(raised()[0]).toMatchObject({ language: "en", action: { label: "Undo" } });
  });

  it("refuses a built-in Node before any write", async () => {
    await moveToTrash()({ id: "inbox", type: "node" });
    expect(store.softDeleteNode).not.toHaveBeenCalled();
    expect(toast.showActionToast).not.toHaveBeenCalled();
  });

  it.each([["in Trash", "old"], ["in Archive", "archived"], ["hidden by its own pending move", "missing"]])(
    "does nothing for an item %s (a second press on a card that is leaving)",
    async (_name, id) => {
      await moveToTrash()({ id, type: "bit" });
      expect(store.softDeleteBit).not.toHaveBeenCalled();
      expect(toast.showActionToast).not.toHaveBeenCalled();
    },
  );

  it("sends one request for two presses before the card has hidden, and lets a later press through", async () => {
    const move = moveToTrash();
    await Promise.all([move({ id: "b", type: "bit" }), move({ id: "b", type: "bit" })]);
    expect(store.softDeleteBit).toHaveBeenCalledTimes(1);
    expect(raised()).toHaveLength(1);

    set("b", { deletedAt: null });
    await move({ id: "b", type: "bit" });
    expect(store.softDeleteBit).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["a failure the store reported", () => markReported(new Error("boom"))],
    ["offline", () => markReported(new WriteOfflineError())],
    ["an unknown outcome shown as not kept", () => markReported(new WriteOutcomeUnknownError(false))],
    ["an unsettled outcome", () => new WriteOutcomeUnknownError(null)],
  ])("raises no Undo toast and restores nothing after %s", async (_name, error) => {
    store.softDeleteBit.mockRejectedValue(error());
    await moveToTrash()({ id: "b", type: "bit" });
    await flush();
    expect(toast.showActionToast).not.toHaveBeenCalled();
    expect(store.restoreBit).not.toHaveBeenCalled();
  });

  it("raises the Undo toast after an unknown outcome shown as kept", async () => {
    store.softDeleteBit.mockImplementation(async (id: string) => {
      set(id, { deletedAt: 9 });
      throw new WriteOutcomeUnknownError(true);
    });
    await moveToTrash()({ id: "b", type: "bit" });
    expect(raised()).toHaveLength(1);
  });

  it("raises nothing when the item went to Archive in another tab instead", async () => {
    store.softDeleteBit.mockImplementation(async (id: string) => {
      set(id, { archivedAt: 9 });
      throw new WriteOutcomeUnknownError(true);
    });
    await moveToTrash()({ id: "b", type: "bit" });
    expect(toast.showActionToast).not.toHaveBeenCalled();
  });

  it("raises nothing when the account was left before the answer", async () => {
    store.softDeleteBit.mockImplementation(async () => rows.clear());
    await moveToTrash()({ id: "b", type: "bit" });
    expect(toast.showActionToast).not.toHaveBeenCalled();
  });

  it("throws an error nobody reported", async () => {
    store.softDeleteBit.mockRejectedValue(new Error("a bug"));
    await expect(moveToTrash()({ id: "b", type: "bit" })).rejects.toThrow("a bug");
  });
});

describe("Undo", () => {
  it("switches to Undoing at once, then closes when the item is back in its cell", async () => {
    await moveToTrash()({ id: "b", type: "bit" });
    raised()[0].action!.onPress();
    expect(toast.setToastUndoing).toHaveBeenCalledWith("t1");
    await flush();
    expect(store.restoreBit).toHaveBeenCalledTimes(1);
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  // Phase 69: one call for the whole move, also when something inside had brought the project back already.
  it("undoes the move of a Node with one call, which names the time of that move", async () => {
    await undo("n", "node");
    expect(store.undoTrashNode.mock.calls).toEqual([["n", 9]]);
    expect(store.restoreBit).not.toHaveBeenCalled();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });

  it("names the time of its own move after the project was back, or went to Trash again", async () => {
    await moveToTrash()({ id: "n", type: "node" });
    set("n", { deletedAt: 20 });
    store.undoTrashNode.mockResolvedValue(undefined); // the server leaves the later move alone
    raised()[0].action!.onPress();
    await flush();
    expect(store.undoTrashNode.mock.calls).toEqual([["n", 9]]);
    expect(rows.get("n")!.deletedAt).toBe(20);
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });

  // The project is on the Grid, so no toast says that it is in Trash (SPEC Move to Trash and Undo).
  it.each([
    ["a failure, with Retry", new Error("boom"), "'개발' 안의 항목을 복원하지 못했어요. 아직 휴지통에 있어요.", "재시도"],
    ["a lost answer that did not apply", new WriteOutcomeUnknownError(false), "'개발' 안의 항목을 복원하지 못했어요. 아직 휴지통에 있어요.", "재시도"],
    ["a full Grid inside", new WriteRejectedError("GRID_FULL", { code: "grid_full" }), "'개발' 안의 항목을 복원하지 못했어요. 안에 빈 칸이 없어요.", undefined],
  ])("speaks of what is inside when the project is back already: %s", async (_name, error, text, label) => {
    await moveToTrash()({ id: "n", type: "node" });
    set("n", { deletedAt: null });
    store.undoTrashNode.mockRejectedValue(error);
    raised()[0].action!.onPress();
    await flush();
    expect(textOf(replaced()[0])).toBe(text);
    expect(replaced()[0].action?.label).toBe(label);
  });

  it("Retry after that failure speaks of the same again, and closes once it is done", async () => {
    await moveToTrash()({ id: "n", type: "node" });
    set("n", { deletedAt: null });
    store.undoTrashNode.mockRejectedValueOnce(new Error("boom")).mockRejectedValueOnce(markReported(new WriteOfflineError()));
    raised()[0].action!.onPress();
    await flush();
    replaced()[0].action!.onPress();
    await flush();
    expect(textOf(replaced()[1])).toBe(textOf(replaced()[0]));
    replaced()[1].action!.onPress();
    await flush();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });

  it("says nothing of a cell when the project was live and the user moved it meanwhile", async () => {
    await moveToTrash()({ id: "n", type: "node" });
    set("n", { deletedAt: null });
    store.undoTrashNode.mockImplementation(async () => void set("n", { x: 11 }));
    raised()[0].action!.onPress();
    await flush();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  it.each([
    ["to Trash again", { deletedAt: 20 }],
    ["to the Archive", { deletedAt: null, archivedAt: 20 }],
  ])("says nothing of the cell when the item went %s meanwhile", async (_name, later) => {
    store.undoTrashNode.mockImplementation(async () => void set("n", { x: 9, ...later }));
    await undo("n", "node");
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  it("says so when the item came back in another cell", async () => {
    store.restoreBit.mockImplementation(async (id: string) => void set(id, { deletedAt: null, x: 5 }));
    await undo();
    expect(replaced()).toHaveLength(1);
    expect(textOf(replaced()[0])).toMatch(/^'보고서'를 .*가장 가까운 빈 칸/);
    expect(replaced()[0].action).toBeUndefined();
  });

  it("compares with the cell the item was trashed in, not with a move that rolled back", async () => {
    store.softDeleteBit.mockImplementation(async (id: string) => void set(id, { deletedAt: 9, x: 1, y: 1 }));
    await undo();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  it("a full Grid shows its sentence with no Retry", async () => {
    store.restoreBit.mockRejectedValue(new WriteRejectedError("GRID_FULL", { code: "grid_full" }));
    await undo();
    expect(textOf(replaced()[0])).toBe("'보고서'를 복원하지 못했어요. 그 자리에 빈 칸이 없어요.");
    expect(replaced()[0].action).toBeUndefined();
  });

  it("another failure offers Retry, which restores again only when pressed", async () => {
    store.restoreBit.mockRejectedValueOnce(new WriteRejectedError("parent_inactive", { code: "parent_inactive" }));
    await undo();
    expect(textOf(replaced()[0])).toBe("'보고서'를 복원하지 못했어요. 아직 휴지통에 있어요.");
    expect(replaced()[0].action?.label).toBe("재시도");
    expect(store.restoreBit).toHaveBeenCalledTimes(1);

    replaced()[0].action!.onPress();
    await flush();
    expect(toast.setToastUndoing).toHaveBeenCalledTimes(2);
    expect(store.restoreBit).toHaveBeenCalledTimes(2);
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });

  it.each([
    ["back: closes", true, 1, 0],
    ["not settled: closes with nothing", null, 1, 0],
    ["still in Trash: the failure with Retry", false, 0, 1],
  ] as const)("an unknown outcome, %s; never resent", async (_name, kept, closes, replaces) => {
    store.restoreBit.mockImplementation(async (id: string) => {
      if (kept) set(id, { deletedAt: null });
      throw new WriteOutcomeUnknownError(kept);
    });
    await undo();
    expect(toast.closeToast).toHaveBeenCalledTimes(closes);
    expect(toast.replaceToast).toHaveBeenCalledTimes(replaces);
    if (replaces) expect(replaced()[0].action?.label).toBe("재시도");
    expect(store.restoreBit).toHaveBeenCalledTimes(1);
  });

  it("an unknown outcome that came back in another cell says so", async () => {
    store.restoreBit.mockImplementation(async (id: string) => {
      set(id, { deletedAt: null, y: 6 });
      throw new WriteOutcomeUnknownError(true);
    });
    await undo();
    expect(textOf(replaced()[0])).toContain("가장 가까운 빈 칸");
  });

  it("offline puts back the button that was pressed", async () => {
    store.restoreBit.mockRejectedValueOnce(markReported(new WriteOfflineError()));
    await undo();
    expect(replaced()[0].action?.label).toBe("되돌리기");
    expect(textOf(replaced()[0])).toBe("'보고서'를 휴지통으로 옮겼어요");

    store.restoreBit.mockRejectedValueOnce(new Error("boom"));
    replaced()[0].action!.onPress();
    await flush();
    store.restoreBit.mockRejectedValueOnce(markReported(new WriteOfflineError()));
    replaced()[1].action!.onPress();
    await flush();
    expect(replaced()[2].action?.label).toBe("재시도");
    expect(toast.closeToast).not.toHaveBeenCalled();
  });

  it("closes with nothing after an error the store already reported (an account screen)", async () => {
    store.restoreBit.mockRejectedValue(markReported(new WriteRejectedError("account_missing", { code: "account_missing" })));
    await undo();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  it("sends nothing for an item no longer in the account, and closes", async () => {
    await moveToTrash()({ id: "b", type: "bit" });
    rows.clear();
    raised()[0].action!.onPress();
    await flush();
    expect(store.restoreBit).not.toHaveBeenCalled();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });

  it.each([
    ["an answer", async () => rows.clear()],
    ["an error", async () => { rows.clear(); throw new Error("store reset"); }],
  ])("closes when the account was left before %s", async (_name, answer) => {
    store.restoreBit.mockImplementation(answer);
    await undo();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
    expect(toast.replaceToast).not.toHaveBeenCalled();
  });

  it("never stays on Undoing after an unexpected error", async () => {
    await moveToTrash()({ id: "b", type: "bit" });
    getDataStore.mockRejectedValue(new Error("no store"));
    raised()[0].action!.onPress();
    await flush();
    expect(toast.closeToast).toHaveBeenCalledWith("t1");
  });
});

describe("a new item", () => {
  it("is not new any more once it is in Trash, so its Undo brings it back without NEW; refused, it stays new", async () => {
    markNew("b", "n");
    store.softDeleteBit.mockRejectedValueOnce(markReported(new WriteRejectedError("no", { code: "parent_inactive" })));
    await moveToTrash()({ id: "b", type: "bit" });
    expect(useNewItemsStore.getState().items).toEqual({ b: "n" });
    await undo();
    expect(rows.get("b")?.deletedAt).toBeNull();
    expect(useNewItemsStore.getState().items).toEqual({});
    markNew("deep", "inner");
    await moveToTrash()({ id: "n", type: "node" });
    expect(useNewItemsStore.getState().items).toEqual({});
  });
});

it.each([["the task", "bit", "b"], ["the project it is in", "node", "n"]] as const)("sends the dates of a task's steps that wait before %s goes", async (_what, type, id) => {
  const sent: string[] = [];
  for (const write of [store.softDeleteBit, store.softDeleteNode]) write.mockImplementation(async () => void sent.push("trash"));
  const queue = stepQueue("b");
  const release = queue.hold();
  const steps = [{ id: "s", order: 0, time: null }, { id: "o", order: 1, time: 5 }] as Chunk[];
  queue.give(queue.choose("s"), { due: { deadline: 9, deadlineAllDay: false }, takesPlace: true, read: async () => steps, write: async (place) => void sent.push(place ? "placed" : "date") });
  await moveToTrash()({ id, type });
  release();
  expect(sent).toEqual(["date", "trash"]);
});
