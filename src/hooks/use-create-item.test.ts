import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { hexToHsl } from "@/lib/utils/color";
import { COLOR_PALETTE } from "@/lib/constants/color-palette";
import { useLocaleStore } from "@/stores/locale-store";
import type { Node } from "@/types";
import { useCreateItem, type CreateRequest } from "./use-create-item";

const openItem = vi.hoisted(() => vi.fn());
const showCreatedToast = vi.hoisted(() => vi.fn());
const store = vi.hoisted(() => ({
  getNode: vi.fn(),
  getGridOccupancy: vi.fn(),
  getAllActiveNodes: vi.fn(),
  getTrashedItems: vi.fn(),
  getArchivedItems: vi.fn(),
  createNode: vi.fn(),
  createBit: vi.fn(),
}));
vi.mock("./use-open-item", () => ({ useOpenItem: () => openItem }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));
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
  useLocaleStore.setState({ language: "ko" });
  store.getNode.mockImplementation(async (id: string) => (id === "work" ? parent : undefined));
  store.getGridOccupancy.mockResolvedValue(new Set());
  store.getAllActiveNodes.mockResolvedValue([]);
  store.getTrashedItems.mockResolvedValue({ nodes: [], bits: [] });
  store.getArchivedItems.mockResolvedValue({ nodes: [], bits: [] });
  store.createNode.mockResolvedValue({});
  store.createBit.mockResolvedValue({});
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
      { title: "Trip", parentId: null, place: "" }, expect.any(Function),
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
