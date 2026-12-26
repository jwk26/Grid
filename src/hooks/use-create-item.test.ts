import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { notePageAsked } from "@/lib/open-item";
import { hexToHsl } from "@/lib/utils/color";
import { COLOR_PALETTE } from "@/lib/constants/color-palette";
import { useLocaleStore } from "@/stores/locale-store";
import { useNewItemsStore } from "@/stores/new-items-store";
import type { Node } from "@/types";
import { useCreateItem, type CreateRequest } from "./use-create-item";

const openItem = vi.hoisted(() => vi.fn());
const showCreatedToast = vi.hoisted(() => vi.fn());
const account = vi.hoisted(() => ({ epoch: 0, refetch: vi.fn(), getEpoch: () => account.epoch }) as { epoch: number; refetch: ReturnType<typeof vi.fn>; getEpoch: () => number });
const whenPressIsOver = vi.hoisted(() => vi.fn());
const store = vi.hoisted(() => ({
  getNode: vi.fn(),
  getNodes: vi.fn(),
  getBits: vi.fn(),
  getGridOccupancy: vi.fn(),
  getAllActiveNodes: vi.fn(),
  getTrashedItems: vi.fn(),
  getArchivedItems: vi.fn(),
  createNode: vi.fn(),
  createBit: vi.fn(),
}));
vi.mock("./use-open-item", () => ({ useOpenItem: () => openItem }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));
vi.mock("@/lib/auth/session", () => ({ getSessionController: () => ({ store: account }) }));
vi.mock("@/lib/press", () => ({ whenPressIsOver }));
vi.mock("@/lib/feedback/create-toast", () => ({ showCreatedToast }));

const parent: Node = { ...baseEntities.node, id: "work", title: "Work", level: 1, deadline: null };
const full = new Set(Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => `${i % GRID_COLS},${Math.floor(i / GRID_COLS)}`));

const create = async (request: CreateRequest) => {
  const { result, unmount } = renderHook(() => useCreateItem());
  const answer = result.current(request);
  unmount();
  let outcome;
  await act(async () => void (outcome = await answer));
  return outcome as unknown as Awaited<typeof answer>;
};

beforeEach(() => {
  vi.clearAllMocks();
  useNewItemsStore.setState({ items: {} });
  useLocaleStore.setState({ language: "ko" });
  store.getNode.mockImplementation(async (id: string) => (id === "work" ? parent : undefined));
  store.getGridOccupancy.mockResolvedValue(new Set());
  store.getAllActiveNodes.mockResolvedValue([]);
  store.getTrashedItems.mockResolvedValue({ nodes: [], bits: [] });
  store.getArchivedItems.mockResolvedValue({ nodes: [], bits: [] });
  store.createNode.mockReset().mockResolvedValue({});
  store.createBit.mockReset().mockResolvedValue({});
  store.getNodes.mockResolvedValue([]);
  store.getBits.mockResolvedValue([]);
  account.epoch = 0;
  account.refetch.mockReset().mockResolvedValue("applied");
  whenPressIsOver.mockResolvedValue(undefined);
  window.history.replaceState(null, "", "/");
  notePageAsked("/");
});

const node = (more = {}): CreateRequest => ({ kind: "node", title: " Trip ", parentId: null, ...more });
const bit = (more = {}): CreateRequest => ({ kind: "bit", title: "Milk", parentId: "work", ...more }) as CreateRequest;

describe("useCreateItem", () => {
  it("creates a project on Home in the left half, with the default look, and tells it", async () => {
    store.getTrashedItems.mockResolvedValue({ nodes: [{ ...parent, createdAt: 9, color: hexToHsl(COLOR_PALETTE[2]) }], bits: [] });
    const outcome = await create(node());
    const [data, options] = store.createNode.mock.calls[0];
    expect(data).toEqual({
      title: "Trip", icon: "Cells", color: hexToHsl(COLOR_PALETTE[3]), parentId: null, level: 0, x: 0, y: 0, deadline: null, deadlineAllDay: false,
    });
    expect(options).toEqual({ id: expect.any(String), report: false, language: "ko" });
    expect(outcome).toEqual({ outcome: "created", id: options.id, cell: { x: 0, y: 0 } });
    expect(showCreatedToast).toHaveBeenCalledExactlyOnceWith(
      { title: "Trip", parentId: null, place: "", isTypedThere: true }, expect.any(Function),
    );
    showCreatedToast.mock.calls[0][1]();
    expect(openItem).toHaveBeenCalledExactlyOnceWith({ kind: "node", id: options.id, parentId: null });
  });

  it("tells the cell before the item appears in it, and none when nothing is sent", async () => {
    store.getGridOccupancy.mockResolvedValue(new Set(["3,3"]));
    const onPlaced = vi.fn(() => expect(store.createNode).not.toHaveBeenCalled());
    const { result } = renderHook(() => useCreateItem());
    await act(async () => void (await result.current(node({ cell: { x: 3, y: 3 } }), onPlaced)));
    const { x, y } = store.createNode.mock.calls[0][0];
    expect(onPlaced).toHaveBeenCalledExactlyOnceWith({ x, y });
    expect([x, y]).not.toEqual([3, 3]);
    store.getGridOccupancy.mockResolvedValue(full);
    await act(async () => void (await result.current(node(), onPlaced)));
    expect(onPlaced).toHaveBeenCalledOnce();
  });

  it("creates a task in the right half of its Grid, and in a given cell or the nearest free one", async () => {
    await create(bit());
    expect(store.createBit.mock.calls[0][0]).toMatchObject({ icon: "ListTodo", description: "", priority: null, parentId: "work", x: 9, y: 0 });
    showCreatedToast.mock.calls[0][1]();
    expect(openItem).toHaveBeenCalledExactlyOnceWith({ kind: "bit", id: store.createBit.mock.calls[0][1].id, parentId: "work" });
    await create(bit({ cell: { x: 4, y: 4 } }));
    expect(store.createBit.mock.calls[1][0]).toMatchObject({ x: 4, y: 4 });
    store.getGridOccupancy.mockResolvedValue(new Set(["4,4"]));
    const moved = await create(bit({ cell: { x: 4, y: 4 } }));
    expect(moved).toMatchObject({ outcome: "created" });
    const { x, y } = store.createBit.mock.calls[2][0];
    expect(Math.abs(x - 4) + Math.abs(y - 4)).toBe(1);
    expect(moved).toMatchObject({ cell: { x, y } });
  });

  it("gives a project inside another the next level", async () => {
    await create(node({ parentId: "work" }));
    expect(store.createNode.mock.calls[0][0]).toMatchObject({ level: 2, parentId: "work" });
  });

  it("sends nothing into a full Grid or a Node that is gone", async () => {
    store.getGridOccupancy.mockResolvedValue(full);
    expect(await create(bit())).toEqual({ outcome: "full", place: "Work" });
    expect(await create(node())).toEqual({ outcome: "full", place: null });
    expect(await create(bit({ parentId: "gone" }))).toEqual({ outcome: "no-target" });
    expect(store.createNode).not.toHaveBeenCalled();
    expect(store.createBit).not.toHaveBeenCalled();
    expect(showCreatedToast).not.toHaveBeenCalled();
  });

  it("moves the parent's deadline in the one call only when asked to, and leaves a later one to the server", async () => {
    store.getNode.mockResolvedValue({ ...parent, deadline: 1_000, deadlineAllDay: false });
    for (const [make, call] of [[node, store.createNode], [bit, store.createBit]] as const) {
      await create(make({ parentId: "work", deadline: 2_000 }));
      expect(call.mock.lastCall?.[1]).not.toHaveProperty("extendParent");
      await create(make({ parentId: "work", deadline: 2_000, extendParent: true }));
      expect(call.mock.lastCall?.[1]).toMatchObject({ extendParent: true });
      expect(call).toHaveBeenCalledTimes(2);
    }
  });

  it("takes an unknown outcome that a refetch found as created, with its own id", async () => {
    store.createNode.mockRejectedValue(new WriteOutcomeUnknownError(true));
    const outcome = await create(node());
    const { id } = store.createNode.mock.calls[0][1];
    expect(outcome).toMatchObject({ outcome: "created", id });
    expect(showCreatedToast).toHaveBeenCalledOnce();
  });

  it.each([
    ["rolled back", new WriteOutcomeUnknownError(false)],
    ["not settled", new WriteOutcomeUnknownError(null)],
    ["offline", new WriteOfflineError()],
    ["refused", new WriteRejectedError("cell_taken", { code: "cell_taken" })],
    ["failed", new Error("x")],
  ])("hands an outcome that is %s to its caller, sent once and with no toast of its own", async (_label, error) => {
    store.createBit.mockRejectedValue(error);
    expect(await create(bit())).toEqual({ outcome: "refused", error, place: "Work" });
    expect(store.createBit).toHaveBeenCalledOnce();
    expect(showCreatedToast).not.toHaveBeenCalled();
  });
});

describe("what it makes is new", () => {
  const news = () => useNewItemsStore.getState().items;

  it("from before the write, on the Grid it was made for", async () => {
    store.createNode.mockImplementation(async (_, { id }) => void expect(news()).toEqual({ [id]: "home" }));
    store.createBit.mockImplementation(async (_, { id }) => void expect(news()[id]).toBe("work"));
    await create(node());
    await create(bit());
    expect(store.createNode).toHaveBeenCalledOnce();
    expect(Object.values(news())).toEqual(["home", "work"]);
  });

  it.each([
    ["refused", new WriteRejectedError("no", { code: "parent_inactive" }), 0],
    ["offline", new WriteOfflineError(), 0],
    ["rolled back", new WriteOutcomeUnknownError(false), 0],
    ["kept", new WriteOutcomeUnknownError(true), 1],
    ["not settled, since it may turn up", new WriteOutcomeUnknownError(null), 1],
  ])("and not when it was not made (%s)", async (_, error, left) => {
    store.createBit.mockRejectedValue(error);
    await create(bit());
    expect(Object.keys(news())).toHaveLength(left);
  });

  it("under the id of the second try alone", async () => {
    store.createBit.mockRejectedValueOnce(new WriteRejectedError("cell_taken", { code: "cell_taken" }));
    await create(bit({ cell: { x: 4, y: 4 } }));
    expect(news()).toEqual({ [store.createBit.mock.calls[1][1].id]: "work" });
  });
});

describe("the place in the toast", () => {
  const typedThere = () => showCreatedToast.mock.lastCall?.[0].isTypedThere;

  it("is judged as the create starts, before anything is read", async () => {
    await create(bit());
    expect(typedThere()).toBe(false);
    window.history.replaceState(null, "", "/grid/work");
    notePageAsked("/grid/work");
    await create(bit());
    expect(typedThere()).toBe(true);
    notePageAsked("/");
    await create(bit());
    expect(typedThere()).toBe(false);
    const { result } = renderHook(() => useCreateItem());
    window.history.replaceState(null, "", "/");
    const answer = result.current(node());
    window.history.replaceState(null, "", "/calendar/weekly");
    await act(async () => void (await answer));
    expect(typedThere()).toBe(true);
  });

  it("waits for the press in progress, the outcome does not, and an account left meanwhile is told nothing", async () => {
    for (const isLeft of [false, true]) {
      showCreatedToast.mockClear();
      let end = () => {};
      whenPressIsOver.mockReturnValue(new Promise<void>((resolve) => (end = resolve)));
      expect(await create(node())).toMatchObject({ outcome: "created" });
      expect(showCreatedToast).not.toHaveBeenCalled();
      if (isLeft) account.epoch += 1;
      await act(async () => end());
      expect(showCreatedToast).toHaveBeenCalledTimes(isLeft ? 0 : 1);
    }
  });
});

describe("a named cell that the server refuses as taken", () => {
  const taken = new WriteRejectedError("cell_taken", { code: "cell_taken" });
  const cell = { x: 4, y: 4 };
  const at = (call = 0) => {
    const [{ x, y }, { id }] = store.createBit.mock.calls[call];
    return { x, y, id };
  };
  /** The server refuses the first create; the account read again holds another item in that cell. */
  const taking = () => {
    store.createBit.mockRejectedValueOnce(taken);
    account.refetch.mockImplementation(async () => {
      store.getGridOccupancy.mockResolvedValue(new Set(["4,4"]));
      store.getBits.mockResolvedValue([{ ...cell, title: "Bread" }]);
      return "applied";
    });
  };

  it.each([["bit", bit, "createBit"], ["node", node, "createNode"]] as const)("sends a %s once more, with a new id, into the nearest empty cell", async (_, make, name) => {
    store[name].mockRejectedValueOnce(taken);
    account.refetch.mockImplementation(async () => (store.getGridOccupancy.mockResolvedValue(new Set(["4,4"])), "applied"));
    const placed = vi.fn();
    const { result } = renderHook(() => useCreateItem());
    let outcome;
    await act(async () => void (outcome = await result.current(make({ cell }), placed)));
    const [first, second] = store[name].mock.calls;
    expect(store[name]).toHaveBeenCalledTimes(2);
    expect(first[0]).toMatchObject(cell);
    expect(Math.abs(second[0].x - 4) + Math.abs(second[0].y - 4)).toBe(1);
    expect(second[1].id).not.toBe(first[1].id);
    const landed = { x: second[0].x, y: second[0].y };
    expect(outcome).toEqual({ outcome: "created", id: second[1].id, cell: landed });
    expect(placed.mock.calls).toEqual([[cell], [landed]]);
    expect(account.refetch).toHaveBeenCalledOnce();
    expect(showCreatedToast).toHaveBeenCalledOnce();
  });

  it("waits for the account to be read", async () => {
    store.createBit.mockRejectedValueOnce(taken);
    let answer: (result: string) => void = () => {};
    account.refetch.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result } = renderHook(() => useCreateItem());
    const made = result.current(bit({ cell }));
    for (let tick = 0; tick < 20; tick += 1) await Promise.resolve();
    expect(store.createBit).toHaveBeenCalledOnce();
    await act(async () => (answer("applied"), void (await made)));
    expect(store.createBit).toHaveBeenCalledTimes(2);
  });

  it("is refused after a second time, and never sent a third", async () => {
    taking();
    const second = new WriteRejectedError("again", { code: "cell_taken" });
    store.createBit.mockRejectedValueOnce(second);
    expect(await create(bit({ cell }))).toEqual({ outcome: "refused", error: second, place: "Work" });
    expect(store.createBit).toHaveBeenCalledTimes(2);
  });

  it("finds the Grid full, or its project gone, by the second time", async () => {
    store.createBit.mockRejectedValue(taken);
    account.refetch.mockImplementation(async () => (store.getGridOccupancy.mockResolvedValue(full), "applied"));
    expect(await create(bit({ cell }))).toEqual({ outcome: "full", place: "Work" });
    store.getGridOccupancy.mockResolvedValue(new Set());
    account.refetch.mockImplementation(async () => (store.getNode.mockResolvedValue(undefined), "applied"));
    expect(await create(bit({ cell }))).toEqual({ outcome: "no-target" });
    expect(store.createBit).toHaveBeenCalledTimes(2);
  });

  it.each(["failed", "rejected"])("is refused when the account could not be read (%s)", async (read) => {
    store.createBit.mockRejectedValue(taken);
    account.refetch.mockResolvedValue(read);
    expect(await create(bit({ cell }))).toEqual({ outcome: "refused", error: taken, place: "Work" });
    expect(store.createBit).toHaveBeenCalledOnce();
  });

  it.each(["applied", "failed", "rejected"])("sends and tells nothing when the account was left meanwhile (%s)", async (read) => {
    store.createBit.mockRejectedValue(taken);
    account.refetch.mockImplementation(async () => ((account.epoch += 1), read));
    const outcome = await create(bit({ cell }));
    expect(outcome.outcome === "refused" && isReportedFailure(outcome.error)).toBe(true);
    expect(store.createBit).toHaveBeenCalledOnce();
  });

  it("does not make twice what an earlier create that did not settle left in the cell", async () => {
    store.createBit.mockRejectedValueOnce(taken);
    store.getBits.mockResolvedValue([{ ...cell, title: "Milk" }]);
    expect(await create(bit({ cell }))).toEqual({ outcome: "refused", error: taken, place: "Work" });
    expect(store.createBit).toHaveBeenCalledOnce();
    // The same title elsewhere, or another one there, is no such item.
    store.createBit.mockRejectedValueOnce(taken);
    store.getBits.mockResolvedValue([{ ...cell, title: "Bread" }, { x: 5, y: 4, title: "Milk" }]);
    expect(await create(bit({ cell }))).toMatchObject({ outcome: "created" });
  });

  it("does not follow an unknown outcome, first or second", async () => {
    const unknown = new WriteOutcomeUnknownError(null);
    store.createBit.mockRejectedValueOnce(unknown);
    expect(await create(bit({ cell }))).toMatchObject({ error: unknown });
    expect(account.refetch).not.toHaveBeenCalled();
    taking();
    store.createBit.mockRejectedValueOnce(unknown);
    expect(await create(bit({ cell }))).toMatchObject({ outcome: "refused", error: unknown });
    expect(store.createBit).toHaveBeenCalledTimes(3);
  });

  it("takes a second one that a refetch found as created", async () => {
    taking();
    store.createBit.mockRejectedValueOnce(new WriteOutcomeUnknownError(true));
    expect(await create(bit({ cell }))).toMatchObject({ outcome: "created", id: at(1).id });
  });

  it("offline by the second time, the first refusal is told, which names the title", async () => {
    taking();
    store.createBit.mockRejectedValueOnce(new WriteOfflineError());
    expect(await create(bit({ cell }))).toEqual({ outcome: "refused", error: taken, place: "Work" });
  });

  it("leaves a create that names no cell, and any other refusal, as they are", async () => {
    store.createBit.mockRejectedValue(taken);
    expect(await create(bit())).toMatchObject({ outcome: "refused", error: taken });
    const other = new WriteRejectedError("no", { code: "parent_inactive" });
    store.createBit.mockRejectedValue(other);
    expect(await create(bit({ cell }))).toMatchObject({ outcome: "refused", error: other });
    expect(store.createBit).toHaveBeenCalledTimes(2);
    expect(account.refetch).not.toHaveBeenCalled();
  });
});
