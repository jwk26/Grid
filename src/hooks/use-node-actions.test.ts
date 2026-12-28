import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DataStore } from "@/lib/db/datastore";
import { useNodeActions } from "./use-node-actions";

const getDataStoreMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
  liveRead: vi.fn(),
}));

type NodeActions = ReturnType<typeof useNodeActions>;
type NodeUpdate = Parameters<NodeActions["updateNode"]>[1];

// @ts-expect-error version is repository-owned
const forbiddenVersion: NodeUpdate = { version: 2 };
// @ts-expect-error lifecycle is repository-owned
const forbiddenLifecycle: NodeUpdate = { archivedAt: Date.now() };
// @ts-expect-error identity is repository-owned
const forbiddenIdentity: NodeUpdate = { id: crypto.randomUUID() };
void forbiddenVersion;
void forbiddenLifecycle;
void forbiddenIdentity;

describe("useNodeActions", () => {
  const dataStore = {
    updateNode: vi.fn().mockResolvedValue(undefined),
    getAllActiveNodes: vi.fn(),
    getAllActiveBits: vi.fn(),
    getChunks: vi.fn(),
    getNode: vi.fn(),
  } as unknown as DataStore;

  beforeEach(() => {
    vi.clearAllMocks();
    getDataStoreMock.mockResolvedValue(dataStore);
  });

  it("forwards a narrow user-owned node patch", async () => {
    const patch: NodeUpdate = { title: "Renamed", x: 4, y: 2 };
    const { result } = renderHook(() => useNodeActions());

    await act(async () => {
      await result.current.updateNode("node-1", patch);
    });

    expect(dataStore.updateNode).toHaveBeenCalledWith("node-1", patch, undefined);
  });

  it("saves a deadline that was left only to a project that is there and still has another one", async () => {
    const { result } = renderHook(() => useNodeActions());
    const due = { deadline: 9, deadlineAllDay: false };
    const there = { deletedAt: null, archivedAt: null, deadline: 5, deadlineAllDay: true };
    for (const node of [undefined, { ...there, deletedAt: 1 }, { ...there, archivedAt: 1 }, { ...there, deadline: null }, { ...there, ...due }, there]) {
      vi.mocked(dataStore.getNode).mockResolvedValueOnce(node as never);
      await act(() => result.current.saveDeadlineLeft("node-1", due));
      expect(dataStore.updateNode).toHaveBeenCalledTimes(node === there ? 1 : 0);
    }
    expect(dataStore.updateNode).toHaveBeenCalledWith("node-1", due);
  });

  it("reads a project with everything live, and the steps of the tasks inside it alone", async () => {
    const node = (id: string, parentId: string | null) => ({ id, parentId, deletedAt: null, archivedAt: null });
    const [nodes, bits] = [[node("P", null), node("sub", "P"), node("Q", null)], [node("in", "P"), node("deep", "sub"), node("out", "Q")]];
    vi.mocked(dataStore.getAllActiveNodes).mockResolvedValue(nodes as never);
    vi.mocked(dataStore.getAllActiveBits).mockResolvedValue(bits as never);
    vi.mocked(dataStore.getChunks).mockImplementation(async (id) => [{ id: `step of ${id}` }] as never);
    const { result } = renderHook(() => useNodeActions());
    expect(await result.current.readInside("P")).toEqual({ node: nodes[0], rows: { nodes, bits, chunks: [{ id: "step of in" }, { id: "step of deep" }] } });
    expect(await result.current.readInside("gone")).toBeNull();
  });
});
