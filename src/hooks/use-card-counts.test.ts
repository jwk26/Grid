import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DataStore } from "@/lib/db/datastore";
import type { Bit, Chunk, Node } from "@/types";

type Read = (store: DataStore) => Promise<unknown>;
type Observer = { next: (value: unknown) => void; error: (error: unknown) => void };

const harness = vi.hoisted(() => ({
  reads: [] as { read: unknown; observer: unknown; open: boolean }[],
}));

vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: Read) => ({
    subscribe: (observer: Observer) => {
      const entry = { read, observer, open: true };
      harness.reads.push(entry);
      return { unsubscribe: () => void (entry.open = false) };
    },
  }),
}));

const { useCardCounts } = await import("@/hooks/use-card-counts");

const node = (over: Partial<Node>): Node => ({ ...baseEntities.node, systemRole: null, ...over });
const bit = (over: Partial<Bit>): Bit => ({ ...baseEntities.bit, deadline: null, ...over });
const chunk = (over: Partial<Chunk>): Chunk => ({ ...baseEntities.chunk, ...over });

/** The account as a store; `emit()` lets every open read run on it, as a snapshot change does. */
function account(nodes: Node[], bits: Bit[], chunks: Chunk[]) {
  const store = {
    getAllActiveNodes: vi.fn(async () => nodes),
    getAllActiveBits: vi.fn(async () => bits),
    getChunks: vi.fn(async (id: string) => chunks.filter((c) => c.parentId === id)),
  };
  const emit = () =>
    act(async () => {
      for (const { read, observer, open } of harness.reads) {
        if (open) (observer as Observer).next(await (read as Read)(store as unknown as DataStore));
      }
    });
  return { store, emit };
}

afterEach(() => {
  harness.reads.length = 0;
});

const NODES = [node({ id: "home", parentId: null, level: 0 }), node({ id: "sub", parentId: "home", level: 1 })];
const BITS = [
  bit({ id: "one", parentId: "home", status: "complete" }),
  bit({ id: "two", parentId: "home", status: "active" }),
  bit({ id: "inner", parentId: "sub", status: "complete" }),
];
const CHUNKS = [
  chunk({ id: "c1", parentId: "two", status: "complete" }),
  chunk({ id: "c2", parentId: "two", status: "incomplete" }),
  chunk({ id: "c3", parentId: "two", status: "incomplete" }),
  chunk({ id: "c4", parentId: "inner", status: "complete" }),
];

describe("useCardCounts", () => {
  it("is empty before the first read", () => {
    const { result } = renderHook(() => useCardCounts("home"));
    expect(result.current.nodes.size).toBe(0);
    expect(result.current.steps.size).toBe(0);
  });

  it("says that a read failed, and keeps what it had", async () => {
    const { emit } = account(NODES, BITS, CHUNKS);
    const { result, rerender } = renderHook(({ id }) => useCardCounts(id), { initialProps: { id: "home" } });
    expect(result.current.isFailed).toBe(false);
    await emit();
    vi.spyOn(console, "error").mockImplementation(() => {});
    act(() => (harness.reads[0].observer as Observer).error(new Error("x")));
    expect(result.current.isFailed).toBe(true);
    expect(result.current.steps.size).toBe(2);
    rerender({ id: "sub" });
    expect(result.current.isFailed).toBe(false);
    rerender({ id: "home" });
    await emit();
    expect(result.current.isFailed).toBe(false);
  });

  it("gives every project's progress, and the steps of the shown Grid's tasks alone", async () => {
    const { store, emit } = account(NODES, BITS, CHUNKS);
    const { result } = renderHook(() => useCardCounts("home"));
    await emit();
    expect(result.current.nodes.get("home")).toEqual({ done: 2, counted: 3, allDone: false });
    expect(result.current.nodes.get("sub")).toEqual({ done: 1, counted: 1, allDone: true });
    expect([...result.current.steps]).toEqual([
      ["one", { completed: 0, total: 0 }],
      ["two", { completed: 1, total: 3 }],
    ]);
    expect(store.getChunks.mock.calls.map(([id]) => id)).toEqual(["one", "two"]);
  });

  it("reads no step without a Grid", async () => {
    const { store, emit } = account(NODES, BITS, CHUNKS);
    const { result } = renderHook(() => useCardCounts(null));
    await emit();
    expect(result.current.nodes.get("sub")?.allDone).toBe(true);
    expect(result.current.steps.size).toBe(0);
    expect(store.getChunks).not.toHaveBeenCalled();
  });

  it("reads the steps of the next Grid, and closes its reads", async () => {
    const { emit } = account(NODES, BITS, CHUNKS);
    const { result, rerender, unmount } = renderHook(({ id }) => useCardCounts(id), { initialProps: { id: "home" } });
    await emit();
    rerender({ id: "sub" });
    await emit();
    expect([...result.current.steps]).toEqual([["inner", { completed: 1, total: 1 }]]);
    unmount();
    expect(harness.reads.map((entry) => entry.open)).toEqual([false, false]);
  });
});
