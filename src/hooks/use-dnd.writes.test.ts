import { act, renderHook } from "@testing-library/react";
import { type DragEndEvent } from "@dnd-kit/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { moveToastRows, toastCopy } from "@/lib/copy/feedback";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { gridKeyboardCoordinates } from "@/lib/grid-dnd";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor } from "@/lib/dnd-sensors";
import { useDnd } from "@/hooks/use-dnd";
import { useLocaleStore } from "@/stores/locale-store";

// Task 232: the grid drag handler leaves a refused write to the store's toast, and its own
// blocked-action toasts go through the helper with the SPEC copy.

const store = vi.hoisted(() => ({
  updateNode: vi.fn(),
  updateBit: vi.fn(),
  updateChunk: vi.fn(),
  setFavorite: vi.fn(),
  getNode: vi.fn(),
  getBit: vi.fn(),
  getChunks: vi.fn(),
  getGridOccupancy: vi.fn(),
  getAllActiveNodes: vi.fn(),
  getAllActiveBits: vi.fn(),
  getTrashedItems: vi.fn(),
  getArchivedItems: vi.fn(),
}));
const refetch = vi.hoisted(() => vi.fn(async () => "applied"));
const showToast = vi.hoisted(() => vi.fn());
const showToastIn = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
const session = vi.hoisted(() => ({ epoch: 1, isOffline: false }));
vi.mock("@/lib/auth/session", () => ({ getSessionController: () => ({ store: { refetch, getEpoch: () => session.epoch } }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => session.isOffline }) }));
vi.mock("@/lib/feedback/toast", () => ({ showToast, showToastIn }));

const node = { id: "n1", type: "node" as const, parentId: undefined, title: "Dragged" };

function dragEnd(active: object, over: object): DragEndEvent {
  return { active: { data: { current: active } }, over: { data: { current: over } } } as unknown as DragEndEvent;
}

/** What is on the account: n1 at (1,1) and t at (3,3) on Home, b1 and b2 in t, or what a test gives. */
const live = { deletedAt: null, archivedAt: null, systemRole: null, hiddenFromGrid: false };
const NODES = [
  { id: "n1", title: "Dragged", parentId: null, x: 1, y: 1, ...live },
  { id: "t", title: "Target", parentId: null, x: 3, y: 3, ...live },
];
const BITS = [
  { id: "b1", title: "Task", parentId: "n1", x: 0, y: 0, ...live },
  { id: "b2", title: "Other", parentId: "n1", x: 2, y: 0, ...live },
];
function account({ nodes = NODES, bits = BITS }: { nodes?: object[]; bits?: object[] } = {}) {
  store.getAllActiveNodes.mockResolvedValue(nodes);
  store.getAllActiveBits.mockResolvedValue(bits);
}
const fullGrid = (parentId: string | null) =>
  Array.from({ length: 162 }, (_, i) => ({ id: `f${i}`, title: "", parentId, x: i % 18, y: Math.floor(i / 18), ...live }));
const task = { id: "b1", type: "bit" as const, parentId: "n1", title: "Task" };

const cellDrop = { kind: "grid-cell", parentId: null, x: 4, y: 4 };

beforeEach(() => {
  vi.clearAllMocks();
  store.updateNode.mockResolvedValue(undefined);
  store.updateBit.mockResolvedValue(undefined);
  store.getGridOccupancy.mockResolvedValue(new Set());
  store.getChunks.mockResolvedValue([]);
  store.getTrashedItems.mockResolvedValue({ nodes: [], bits: [] });
  store.getArchivedItems.mockResolvedValue({ nodes: [], bits: [] });
  account();
  useLocaleStore.setState({ language: "ko" });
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

  it.each([
    ["a project on its own cell", node, { ...cellDrop, x: 1, y: 1 }],
    ["a task on its own cell", task, { kind: "grid-cell", parentId: "n1", x: 0, y: 0 }],
    ["a task on the cell of another", task, { kind: "grid-cell", parentId: "n1", x: 2, y: 0 }],
    ["a card on a cell of another Grid", task, { kind: "grid-cell", parentId: "t", x: 5, y: 5 }],
    ["a task on Home in the path", task, { kind: "grid-breadcrumb-drop", targetNodeId: null }],
    ["a card on a project that has gone", task, { kind: "grid-node-drop", targetNodeId: "gone" }],
  ])("writes, asks and says nothing for %s", async (_, card, over) => {
    const { result } = renderHook(() => useDnd());
    await act(async () => void (await result.current.handleDragEnd(dragEnd(card, over))));

    expect(store.updateNode).not.toHaveBeenCalled();
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(showToast).not.toHaveBeenCalled();
    expect(showToastIn).not.toHaveBeenCalled();
    expect(result.current.pendingMove).toBeNull();
  });

  it("makes a card a Favorite with one request and leaves it in its cell", async () => {
    const { result } = renderHook(() => useDnd());
    const drop = () => act(async () => void (await result.current.handleDragEnd(dragEnd(node, { kind: "grid-favorite-drop", place: 2 }))));
    account({ nodes: [{ ...NODES[0], favoriteOrder: null }] });
    await drop();
    expect(store.setFavorite.mock.calls).toEqual([["n1", 2]]);
    expect(store.updateNode).not.toHaveBeenCalled();
    // One by now, from another tab.
    account({ nodes: [{ ...NODES[0], favoriteOrder: 0 }] });
    await drop();
    expect(store.setFavorite).toHaveBeenCalledTimes(1);
  });

  it("moves a task to an empty cell", async () => {
    const { result } = renderHook(() => useDnd());
    await act(async () => void (await result.current.handleDragEnd(dragEnd(task, { kind: "grid-cell", parentId: "n1", x: 7, y: 2 }))));
    expect(store.updateBit.mock.calls).toEqual([["b1", { x: 7, y: 2 }]]);
  });

  it.each([node, task])("writes nothing and asks nothing for a card let go where nothing takes it: $type", async (card) => {
    const { result } = renderHook(() => useDnd());
    act(() => result.current.handleDragStart({ active: { data: { current: card } } } as never));
    await act(async () => void (await result.current.handleDragEnd({ ...dragEnd(card, cellDrop), over: null } as never)));
    expect(store.updateNode).not.toHaveBeenCalled();
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(result.current.pendingMove).toBeNull();
    expect(result.current.activeItem).toBeNull();
  });

  it("writes nothing on the Calendar for an item that left the page during its drag", async () => {
    const { result } = renderHook(() => useDnd());
    act(() => result.current.handleDragStart({ active: { data: { current: task } } } as never));
    await act(async () => void (await result.current.handleDragEnd(dragEnd({}, { kind: "calendar-date", timestamp: 1, dateKey: "d" }))));
    expect(store.updateBit).not.toHaveBeenCalled();
  });

  it("knows a card that left the page during its drag by what was lifted", async () => {
    account({ nodes: [NODES[1]] });
    const { result } = renderHook(() => useDnd());
    act(() => result.current.handleDragStart({ active: { data: { current: node } } } as never));
    await act(async () => void (await result.current.handleDragEnd(dragEnd({}, cellDrop))));
    expect(store.updateNode).not.toHaveBeenCalled();
    expect(result.current.activeItem).toBeNull();
  });

  it("still throws an error nobody reported", async () => {
    store.updateNode.mockRejectedValue(new Error("bug"));
    const { result } = renderHook(() => useDnd());

    await expect(result.current.handleDragEnd(dragEnd(node, cellDrop))).rejects.toThrow("bug");
  });

  const inside = { id: "in", title: "Inside", parentId: "n1", x: 5, y: 5, ...live };
  it.each([
    ["itself", { nodes: [...NODES, inside] }, "in", "Inside", "'Dragged'을(를) 옮기지 못했어요. 자기 안으로는 옮길 수 없어요."],
    ["tall", { nodes: [...NODES, inside, { ...inside, id: "in2", parentId: "in" }] }, "t", "Target", "'Dragged'을(를) 옮기지 못했어요. 하위 프로젝트가 있어 더 깊이 넣을 수 없어요."],
    [
      "deep",
      { nodes: [...NODES, { ...inside, id: "up", parentId: "t" }, { ...inside, id: "low", title: "Low", parentId: "up" }] },
      "low",
      "Low",
      "'Dragged'을(를) 옮기지 못했어요. 이미 가장 깊은 층이에요.",
    ],
    ["full", { bits: fullGrid("t") }, "t", "Target", "'Dragged'을(를) 옮기지 못했어요. 'Target'에 빈 칸이 없어요."],
  ] as const)("asks nothing and says why when the project cannot take the card: %s", async (reason, content, targetNodeId, place, text) => {
    account(content as never);
    const { result } = renderHook(() => useDnd());
    await act(async () => void (await result.current.handleDragEnd(dragEnd(node, { kind: "grid-node-drop", targetNodeId }))));

    expect(result.current.pendingMove).toBeNull();
    expect(store.updateNode).not.toHaveBeenCalled();
    const [language, row, ...args] = showToastIn.mock.lastCall!;
    expect([language, row.key, args]).toEqual(["ko", moveToastRows("ko")[reason].key, ["Dragged", place]]);
    expect(row.single(...args)).toBe(text);
  });

  it("calls Home by its name in the device language when it is full", async () => {
    account({ nodes: [...fullGrid(null), { ...NODES[0], id: "deep", parentId: "t" }] });
    const { result } = renderHook(() => useDnd());
    await act(async () => void (await result.current.handleDragEnd(dragEnd({ ...node, id: "deep" }, { kind: "grid-breadcrumb-drop", targetNodeId: null }))));
    expect(showToastIn.mock.lastCall?.slice(2)).toEqual(["Dragged", null]);
  });
});

describe("a move that asks first", () => {
  const settle = (run: () => void) =>
    act(async () => {
      run();
      for (let tick = 0; tick < 20; tick += 1) await Promise.resolve();
    });
  const ask = (result: { current: ReturnType<typeof useDnd> }, id: string, kind = "grid-node-drop") =>
    settle(() => void result.current.handleDragEnd(dragEnd({ ...task, id }, { kind, targetNodeId: "t", targetNodeTitle: "Target" })));

  it.each(["grid-node-drop", "grid-breadcrumb-drop"])("%s: is sent once, and its late answer closes no later question", async (kind) => {
    let answer!: () => void;
    store.updateBit.mockReset().mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
    const { result } = renderHook(() => useDnd());

    await ask(result, "b1", kind);
    expect(result.current.pendingMove).toEqual({ card: { id: "b1", type: "bit" }, title: "Task", into: { id: "t", title: "Target" } });
    await settle(() => void (result.current.handleMoveConfirm(), result.current.handleMoveConfirm()));
    expect(store.updateBit).toHaveBeenCalledTimes(1);
    // Sent, though not answered yet: there is nothing left to take back.
    expect(result.current.pendingMove).toBeNull();
    expect(store.updateBit).toHaveBeenCalledWith("b1", { parentId: "t", x: 0, y: 0 });
    act(() => result.current.handleMoveCancel());
    await ask(result, "b2", kind);
    await settle(() => answer());
    expect(result.current.pendingMove).toMatchObject({ card: { id: "b2" } });
    await settle(() => void result.current.handleMoveConfirm());
    expect(store.updateBit).toHaveBeenCalledTimes(2);
    await settle(() => answer());
    expect(result.current.pendingMove).toBeNull();
  });

  it("moves a project into another once it is confirmed", async () => {
    const { result } = renderHook(() => useDnd());
    await settle(() => void result.current.handleDragEnd(dragEnd(node, { kind: "grid-node-drop", targetNodeId: "t" })));
    expect(store.updateNode).not.toHaveBeenCalled();
    await settle(() => void result.current.handleMoveConfirm());
    expect(store.updateNode.mock.calls).toEqual([["n1", { parentId: "t", x: 0, y: 0 }]]);
  });

  it("closes without a word when another tab has moved the card there already", async () => {
    const { result } = renderHook(() => useDnd());
    await ask(result, "b1");
    account({ bits: [{ ...BITS[0], parentId: "t" }] });
    await settle(() => void result.current.handleMoveConfirm());
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(showToast).not.toHaveBeenCalled();
    expect(result.current.pendingMove).toBeNull();
  });

  describe("a task due after its new project (mi-19)", () => {
    const due = (date: number) => ({ deadline: new Date(2026, 10, date).getTime(), deadlineAllDay: true });
    const late = () => account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits: [{ ...BITS[0], ...due(18) }] });

    it("asks about the deadline once the move is confirmed, and 함께 조정 sends both in one call, once", async () => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      expect(result.current.lateMove).toBeNull();
      await settle(() => void result.current.handleMoveConfirm());
      expect(store.updateBit).not.toHaveBeenCalled();
      expect(result.current.pendingMove).toBeNull();
      expect(result.current.lateMove).toMatchObject({ id: "b1", title: "Task", item: due(18), parent: { title: "Target", ...due(15) } });
      await settle(() => void (result.current.handleMoveExtend(), result.current.handleMoveExtend()));
      expect(store.updateBit.mock.calls).toEqual([["b1", { parentId: "t", x: 0, y: 0, ...due(18) }, { extendParent: true }]]);
      expect(result.current.lateMove).toBeNull();
    });

    it("writes nothing when the user stays", async () => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      act(() => result.current.handleMoveCancel());
      expect(result.current.lateMove).toBeNull();
      expect(store.updateBit).not.toHaveBeenCalled();
    });

    it("closes as the move is sent, not with its answer", async () => {
      late();
      store.updateBit.mockReset().mockReturnValue(new Promise(() => {}));
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      await settle(() => void result.current.handleMoveExtend());
      expect(store.updateBit).toHaveBeenCalledOnce();
      expect(result.current.lateMove).toBeNull();
    });

    it("asks again when the task is due later by now than was agreed to, and not when it is due earlier", async () => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits: [{ ...BITS[0], ...due(25) }] });
      await settle(() => void result.current.handleMoveExtend());
      expect(store.updateBit).not.toHaveBeenCalled();
      expect(result.current.lateMove).toMatchObject({ item: due(25) });
      account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits: [{ ...BITS[0], ...due(20) }] });
      await settle(() => void result.current.handleMoveExtend());
      // With the date it asked about: the server can hold another one, as after an edit of this tab that is refused.
      expect(store.updateBit.mock.calls).toEqual([["b1", { parentId: "t", x: 0, y: 0, ...due(20) }, { extendParent: true }]]);
      expect(result.current.lateMove).toBeNull();
    });

    it("reads the account again first: a later date that only the server knew is asked about, not written", async () => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      expect(refetch).not.toHaveBeenCalled();
      refetch.mockImplementationOnce(async () => {
        account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits: [{ ...BITS[0], ...due(25) }] });
        return "applied";
      });
      await settle(() => void result.current.handleMoveExtend());
      expect(store.updateBit).not.toHaveBeenCalled();
      expect(result.current.lateMove).toMatchObject({ item: due(25) });
    });

    it.each([
      ["the task stayed", {}, toastCopy.rolledBackMove, ["Task"]],
      ["there is no connection", { isOffline: true }, toastCopy.offlineWrite, []],
      ["nothing, once the account was left", { epoch: 2 }, null, []],
    ] as const)("sends nothing when the account cannot be read, and says: %s", async (_, state, row, args) => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      refetch.mockImplementationOnce(async () => {
        Object.assign(session, state);
        return "failed";
      });
      await settle(() => void result.current.handleMoveExtend());
      Object.assign(session, { epoch: 1, isOffline: false });
      expect(store.updateBit).not.toHaveBeenCalled();
      expect(result.current.lateMove).toBeNull();
      expect(showToast.mock.calls).toEqual(row ? [[row, ...args]] : []);
    });

    it("judges again at 함께 조정: full by then, or not late any more", async () => {
      late();
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      account({ nodes: [NODES[0], { ...NODES[1], ...due(20) }], bits: [{ ...BITS[0], ...due(18) }] });
      await settle(() => void result.current.handleMoveExtend());
      expect(store.updateBit.mock.calls).toEqual([["b1", { parentId: "t", x: 0, y: 0 }]]);

      store.updateBit.mockClear();
      late();
      await ask(result, "b1");
      await settle(() => void result.current.handleMoveConfirm());
      account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits: [{ ...BITS[0], ...due(18) }, ...fullGrid("t")] });
      await settle(() => void result.current.handleMoveExtend());
      expect(store.updateBit).not.toHaveBeenCalled();
      expect(showToastIn.mock.lastCall?.[1].key).toBe(moveToastRows("ko").full.key);
    });

    it("asks nothing for a project, which a move does not hold to its parent's deadline", async () => {
      account({ nodes: [{ ...NODES[0], ...due(18) }, { ...NODES[1], ...due(15) }] });
      const { result } = renderHook(() => useDnd());
      await settle(() => void result.current.handleDragEnd(dragEnd(node, { kind: "grid-node-drop", targetNodeId: "t" })));
      await settle(() => void result.current.handleMoveConfirm());
      expect(result.current.lateMove).toBeNull();
      expect(store.updateNode).toHaveBeenCalledOnce();
    });
  });

  it("asks again at the answer: a project that filled up meanwhile says so", async () => {
    const { result } = renderHook(() => useDnd());
    await ask(result, "b1");
    account({ bits: [...BITS, ...fullGrid("t")] });
    await settle(() => void result.current.handleMoveConfirm());
    expect(showToastIn.mock.lastCall?.[1].key).toBe(moveToastRows("ko").full.key);
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(result.current.pendingMove).toBeNull();
  });

  it("sends nothing when the answer is taken back while it is judged, nor asks about the deadline then", async () => {
    const due = (date: number) => ({ deadline: new Date(2026, 10, date).getTime(), deadlineAllDay: true });
    for (const bits of [BITS, [{ ...BITS[0], ...due(18) }]]) {
      account({ nodes: [NODES[0], { ...NODES[1], ...due(15) }], bits });
      const { result } = renderHook(() => useDnd());
      await ask(result, "b1");
      let read!: () => void;
      store.getGridOccupancy.mockReturnValueOnce(new Promise((resolve) => (read = () => resolve(new Set()))));
      await settle(() => void result.current.handleMoveConfirm());
      act(() => result.current.handleMoveCancel());
      await settle(() => read());
      expect(store.updateBit).not.toHaveBeenCalled();
      expect([result.current.pendingMove, result.current.lateMove]).toEqual([null, null]);
    }
  });

  it.each([["the project", { nodes: [NODES[0]] }, 1], ["the card", { bits: [] }, 0]] as const)("says that the card stayed when %s has gone meanwhile, if it did", async (_, content, toasts) => {
    const { result } = renderHook(() => useDnd());
    await ask(result, "b1");
    account(content as never);
    await settle(() => void result.current.handleMoveConfirm());
    expect(showToast.mock.calls).toEqual(Array(toasts).fill([toastCopy.rolledBackMove, "Task"]));
    expect(store.updateBit).not.toHaveBeenCalled();
    expect(result.current.pendingMove).toBeNull();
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
  it.each([
    ["node", "node-pool:n1"],
    ["bit", "node-pool:n1"],
    ["bit", "pool:n1"],
    ["chunk", "pool:n1"],
  ] as const)("keeps it when a %s comes from a pool (%s)", async (type, dragId) => {
    expect(await drop(type, dragId)).toEqual([]);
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
