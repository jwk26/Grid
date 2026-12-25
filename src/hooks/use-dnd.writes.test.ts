import { act, renderHook } from "@testing-library/react";
import { type DragEndEvent } from "@dnd-kit/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { gridKeyboardCoordinates } from "@/lib/grid-dnd";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor } from "@/lib/dnd-sensors";
import { useDnd } from "@/hooks/use-dnd";

// Task 232: the grid drag handler leaves a refused write to the store's toast, and its own
// blocked-action toasts go through the helper with the SPEC copy.

const store = vi.hoisted(() => ({
  updateNode: vi.fn(),
  updateBit: vi.fn(),
  updateChunk: vi.fn(),
  getNode: vi.fn(),
  getBit: vi.fn(),
  getChunks: vi.fn(),
  getGridOccupancy: vi.fn(),
}));
const showToast = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/lib/feedback/toast", () => ({ showToast }));

const node = { id: "n1", type: "node" as const, parentId: undefined, title: "Dragged" };

function dragEnd(active: object, over: object): DragEndEvent {
  return { active: { data: { current: active } }, over: { data: { current: over } } } as unknown as DragEndEvent;
}

const cellDrop = { kind: "grid-cell", parentId: null, x: 3, y: 3 };

beforeEach(() => {
  vi.clearAllMocks();
  store.updateNode.mockResolvedValue(undefined);
  store.updateBit.mockResolvedValue(undefined);
  store.getGridOccupancy.mockResolvedValue(new Set());
  store.getChunks.mockResolvedValue([]);
});

describe("useDnd write failures", () => {
  it("drops a refusal the store already reported", async () => {
    store.updateNode.mockRejectedValue(markReported(new WriteRejectedError("cell_taken", { code: "cell_taken" })));
    const { result } = renderHook(() => useDnd());

    await expect(result.current.handleDragEnd(dragEnd(node, cellDrop))).resolves.toBeUndefined();
    expect(showToast).not.toHaveBeenCalled();
  });

  it("moves a card to a top-left cell like to any other cell", async () => {
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(dragEnd(node, { ...cellDrop, x: 0, y: 0 }));
    });

    expect(store.updateNode).toHaveBeenCalledWith(
      node.id,
      expect.objectContaining({ x: 0, y: 0 }),
    );
  });

  it.each(["node", "bit"] as const)("writes nothing when a %s is dropped on its own cell", async (type) => {
    (type === "node" ? store.getNode : store.getBit).mockResolvedValueOnce({ id: "n1", x: 3, y: 3 });
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(dragEnd({ ...node, type }, cellDrop));
    });

    expect(store.updateNode).not.toHaveBeenCalled();
    expect(store.updateBit).not.toHaveBeenCalled();
  });

  it.each(["node", "bit"] as const)("writes nothing when a %s is dropped on a cell that holds another item", async (type) => {
    store.getGridOccupancy.mockResolvedValueOnce(new Set(["1,1", "3,3"]));
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(dragEnd({ ...node, type }, cellDrop));
    });

    expect(store.getGridOccupancy).toHaveBeenCalledWith(null);
    expect(store.updateNode).not.toHaveBeenCalled();
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(showToast).not.toHaveBeenCalled();
  });

  it("still throws an error nobody reported", async () => {
    store.updateNode.mockRejectedValue(new Error("bug"));
    const { result } = renderHook(() => useDnd());

    await expect(result.current.handleDragEnd(dragEnd(node, cellDrop))).rejects.toThrow("bug");
  });

  it("names the dragged Node in the move-into-descendant toast", async () => {
    // The target "t" sits inside the dragged Node "n1".
    store.getNode.mockImplementation(async (id: string) =>
      id === "t" ? { id: "t", parentId: "n1" } : id === "n1" ? { id: "n1", parentId: null } : undefined,
    );
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(
        dragEnd(node, { kind: "grid-node-drop", targetNodeId: "t", targetNodeTitle: "Target" }),
      );
    });

    expect(showToast).toHaveBeenCalledWith(toastCopy.moveIntoDescendant, "Dragged");
    expect(store.updateNode).not.toHaveBeenCalled();
  });

  it("names the item and the target in the target-grid-full toast", async () => {
    const full = new Set<string>();
    for (let x = 0; x < 18; x += 1) for (let y = 0; y < 9; y += 1) full.add(`${x},${y}`);
    store.getGridOccupancy.mockResolvedValue(full);
    store.getNode.mockResolvedValue({ id: "t", title: "Target" });
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(
        dragEnd({ ...node, type: "bit" }, { kind: "grid-breadcrumb-drop", targetNodeId: "t", targetNodeTitle: "Target" }),
      );
    });
    await act(async () => {
      await result.current.handleAncestorMoveConfirm();
    });

    expect(showToast).toHaveBeenCalledWith(toastCopy.targetGridFull, "Dragged", "Target");
    expect(store.updateBit).not.toHaveBeenCalled();
  });

  it("refuses a Bit dropped on Home with no write and no dialog", async () => {
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(
        dragEnd({ ...node, type: "bit" }, { kind: "grid-breadcrumb-drop", targetNodeId: null }),
      );
    });

    expect(result.current.pendingAncestorMove).toBeNull();
    expect(store.updateBit).not.toHaveBeenCalled();
  });

  it("calls Home the target when the Grid that is full is L0", async () => {
    const full = new Set<string>();
    for (let x = 0; x < 18; x += 1) for (let y = 0; y < 9; y += 1) full.add(`${x},${y}`);
    store.getGridOccupancy.mockResolvedValue(full);
    const { result } = renderHook(() => useDnd());

    await act(async () => {
      await result.current.handleDragEnd(
        dragEnd(node, { kind: "grid-breadcrumb-drop", targetNodeId: null }),
      );
    });
    await act(async () => {
      await result.current.handleAncestorMoveConfirm();
    });

    expect(showToast).toHaveBeenCalledWith(toastCopy.targetGridFull, "Dragged", "Home");
  });
});

describe("a move that asks first", () => {
  it.each([
    ["grid-node-drop", "pendingNodeMove", "handleNodeMoveConfirm", "handleNodeMoveCancel"],
    ["grid-breadcrumb-drop", "pendingAncestorMove", "handleAncestorMoveConfirm", "handleAncestorMoveCancel"],
  ] as const)("%s: is sent once, and its late answer closes no later question", async (kind, pending, confirm, cancel) => {
    let answer!: () => void;
    store.getNode.mockResolvedValue({ id: "t", title: "Target", parentId: null });
    store.getGridOccupancy.mockResolvedValue(new Set());
    store.updateBit.mockReset().mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
    const { result } = renderHook(() => useDnd());
    const ask = (id: string) =>
      act(async () => {
        await result.current.handleDragEnd(dragEnd({ ...node, id, type: "bit" }, { kind, targetNodeId: "t", targetNodeTitle: "Target" }));
      });
    const settle = (run: () => void) =>
      act(async () => {
        run();
        for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
      });

    await ask("b1");
    await settle(() => void result.current[confirm]());
    await settle(() => void result.current[confirm]());
    expect(store.updateBit).toHaveBeenCalledTimes(1);
    act(() => result.current[cancel]());
    await ask("b2");
    await settle(() => answer());
    expect(result.current[pending]).toMatchObject({ itemId: "b2" });
    await settle(() => void result.current[confirm]());
    expect(store.updateBit).toHaveBeenCalledTimes(2);
    await settle(() => answer());
    expect(result.current[pending]).toBeNull();
  });
});

it("sends the Calendar's deadline answer once, and its late answer closes no later question", async () => {
  let answer!: () => void;
  store.getBit.mockResolvedValue({ id: "b1", deadline: 1, deadlineAllDay: false });
  store.updateChunk.mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
  const { result } = renderHook(() => useDnd());
  const ask = (id: string) =>
    act(async () => {
      await result.current.handleDragEnd(dragEnd({ ...node, id, type: "chunk", parentId: "b1" }, { kind: "calendar-date", timestamp: 2, dateKey: "d" }));
    });
  await ask("c1");
  await act(async () => {
    void result.current.handleConflictUpdateParent();
    void result.current.handleConflictUpdateParent();
    await new Promise((done) => setTimeout(done));
  });
  expect(store.updateChunk).toHaveBeenCalledTimes(1);
  act(() => result.current.handleConflictKeepChild());
  await ask("c2");
  await act(async () => answer());
  expect(result.current.conflictState).toMatchObject({ open: true, pendingChunkId: "c2" });
});

describe("a project dropped on a day of the Calendar", () => {
  const DAY = new Date(2026, 11, 29).getTime();
  const drop = async (stored: object) => {
    store.getNode.mockResolvedValue({ id: "n1", parentId: null, level: 0, ...stored });
    const { result } = renderHook(() => useDnd());
    await act(async () => {
      await result.current.handleDragEnd(dragEnd(node, { kind: "calendar-date", timestamp: DAY, dateKey: "2026-12-29" }));
    });
  };
  it("gets the day all day when it had no date", async () => {
    await drop({ deadline: null, deadlineAllDay: false });
    expect(store.updateNode.mock.calls).toEqual([["n1", { deadline: DAY, deadlineAllDay: true }]]);
  });
  it("stays all day", async () => {
    await drop({ deadline: new Date(2026, 11, 28).getTime(), deadlineAllDay: true });
    expect(store.updateNode.mock.calls).toEqual([["n1", { deadline: DAY, deadlineAllDay: true }]]);
  });
  it.each([true, false])("is not written when it is let go on its own day (all day: %s)", async (deadlineAllDay) => {
    await drop({ deadline: deadlineAllDay ? DAY : new Date(2026, 11, 29, 17, 5, 7).getTime(), deadlineAllDay });
    expect(store.updateNode).not.toHaveBeenCalled();
  });
  it("keeps its time", async () => {
    await drop({ deadline: new Date(2026, 11, 28, 17, 5).getTime(), deadlineAllDay: false });
    expect(store.updateNode.mock.calls).toEqual([["n1", { deadline: new Date(2026, 11, 29, 17, 5).getTime(), deadlineAllDay: false }]]);
  });
});

describe("an item let go on a pool of the Calendar", () => {
  const drop = async (type: "node" | "bit" | "chunk", dragId: string) => {
    const { result } = renderHook(() => useDnd());
    const event = dragEnd({ ...node, type, parentId: "b1" }, { kind: "calendar-unschedule" });
    await act(async () => {
      await result.current.handleDragEnd({ ...event, active: { ...event.active, id: dragId } });
    });
    return [store.updateNode, store.updateBit, store.updateChunk].flatMap((write) => write.mock.calls);
  };
  it.each([
    ["node", { deadline: null, deadlineAllDay: false }],
    ["bit", { deadline: null, deadlineAllDay: false }],
    ["chunk", { time: null }],
  ] as const)("loses its date when a %s comes from a day", async (type, cleared) => {
    expect(await drop(type, "placed:n1")).toEqual([["n1", cleared]]);
  });
  it.each(["node", "bit", "chunk"] as const)("keeps it when a %s comes from a pool", async (type) => {
    expect(await drop(type, "n1")).toEqual([]);
  });
});

describe("a task or a step dropped on a day of the Calendar", () => {
  const DAY = new Date(2026, 11, 29).getTime();
  const at = (date: number, hour = 0) => new Date(2026, 11, date, hour).getTime();
  const drop = async (type: "bit" | "chunk") => {
    const { result } = renderHook(() => useDnd());
    await act(async () => {
      await result.current.handleDragEnd(
        dragEnd({ ...node, id: "i1", type, parentId: "b1" }, { kind: "calendar-date", timestamp: DAY, dateKey: "2026-12-29" }),
      );
    });
    return result;
  };
  const task = (deadline: number | null, deadlineAllDay = false) => store.getBit.mockResolvedValue({ id: "i1", deadline, deadlineAllDay });
  const step = (time: number | null, timeAllDay: boolean, parent: object) => {
    store.getChunks.mockResolvedValue([{ id: "i1", time, timeAllDay }]);
    store.getBit.mockResolvedValue({ id: "b1", deadline: null, deadlineAllDay: false, ...parent });
  };

  it("keeps the time of a task", async () => {
    task(at(28, 17));
    await drop("bit");
    expect(store.updateBit.mock.calls).toEqual([["i1", { deadline: at(29, 17) }]]);
  });
  it("leaves an all-day task all day, and one without a date as before", async () => {
    task(at(28), true);
    await drop("bit");
    task(null);
    await drop("bit");
    expect(store.updateBit.mock.calls).toEqual([["i1", { deadline: DAY }], ["i1", { deadline: DAY }]]);
  });
  it("keeps the time of a step", async () => {
    step(at(28, 17), false, {});
    await drop("chunk");
    expect(store.updateChunk.mock.calls).toEqual([["i1", { time: at(29, 17) }]]);
  });
  it("writes and asks nothing when it is let go on its own day, later than its parent too", async () => {
    task(at(29, 17));
    await drop("bit");
    step(at(29, 17), false, { deadline: at(28) });
    const result = await drop("chunk");
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(store.updateChunk).not.toHaveBeenCalled();
    expect(result.current.conflictState.open).toBe(false);
  });
  it("asks for a step that its time makes later than its task that day, and sends that time", async () => {
    step(at(28, 17), false, { deadline: at(29, 15) });
    store.updateChunk.mockResolvedValue(undefined);
    const result = await drop("chunk");
    expect(store.updateChunk).not.toHaveBeenCalled();
    expect(result.current.conflictState).toMatchObject({ open: true, pendingTimestamp: at(29, 17) });
    await act(async () => void (await result.current.handleConflictUpdateParent()));
    expect(store.updateChunk.mock.calls).toEqual([["i1", { time: at(29, 17) }, { extendParent: true }]]);
  });
  it("asks for an all-day step on the day its task ends at a time, and gives one without a date the start of the day", async () => {
    step(at(28), true, { deadline: at(29, 17) });
    const result = await drop("chunk");
    expect(result.current.conflictState).toMatchObject({ open: true, pendingTimestamp: DAY });
    step(null, false, { deadline: at(29, 17) });
    await drop("chunk");
    expect(store.updateChunk.mock.calls).toEqual([["i1", { time: DAY }]]);
  });
  it("does not ask when its task ends all day that day", async () => {
    step(at(28, 17), false, { deadline: DAY, deadlineAllDay: true });
    const result = await drop("chunk");
    expect(result.current.conflictState.open).toBe(false);
    expect(store.updateChunk).toHaveBeenCalledTimes(1);
  });
});

describe("useDnd drag start", () => {
  it.each([[true, true], [undefined, false]])("keeps a card's built-in flag (%s)", (builtIn, kept) => {
    const { result } = renderHook(() => useDnd());
    act(() =>
      result.current.handleDragStart({
        active: { data: { current: { id: "n1", type: "node", title: "Inbox", builtIn } } },
      } as never),
    );
    expect(result.current.activeItem).toMatchObject({ id: "n1", builtIn: kept });
  });
});

describe("useDnd drag cancel", () => {
  it("clears the active item and the over target without a write", () => {
    const { result } = renderHook(() => useDnd());
    act(() => {
      result.current.handleDragStart({
        active: { data: { current: { id: "n1", type: "node", title: "Dragged" } } },
      } as never);
      result.current.handleDragOver({ over: { id: "grid-cell:1:1" } } as never);
    });
    expect(result.current.activeItem).toMatchObject({ id: "n1" });
    expect(result.current.overTargetId).toBe("grid-cell:1:1");

    act(() => result.current.handleDragCancel());

    expect(result.current.activeItem).toBeNull();
    expect(result.current.overTargetId).toBeNull();
    expect(store.updateNode).not.toHaveBeenCalled();
    expect(store.updateBit).not.toHaveBeenCalled();
  });
});

it("drags with the sensors that share a press with the item menu", () => {
  const { result } = renderHook(() => useDnd());
  expect(result.current.sensors.map(({ sensor }) => sensor)).toEqual([GridMouseSensor, HoldTouchSensor, GridKeyboardSensor]);
  // `Enter` opens an item, on the Grid and on the Calendar (user, 2026-12-23).
  expect(result.current.sensors[2].options).toMatchObject({ keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter", "Tab"] } });
  expect((result.current.sensors[2].options as { coordinateGetter: unknown }).coordinateGetter).toBe(gridKeyboardCoordinates);
});
