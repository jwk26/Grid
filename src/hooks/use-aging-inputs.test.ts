import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Bit, Node } from "@/types";

type Observer = { next: (value: unknown) => void; error: (err: unknown) => void };

const harness = vi.hoisted(() => ({
  observer: null as null | { next: (value: unknown) => void; error: (err: unknown) => void },
  unsubscribe: vi.fn(),
}));

vi.mock("@/lib/db/datastore", () => ({
  liveRead: () => ({
    subscribe: (observer: Observer) => {
      harness.observer = observer;
      return { unsubscribe: harness.unsubscribe };
    },
  }),
}));

const { useAgingInputs } = await import("@/hooks/use-aging-inputs");

const DAY = 86_400_000;

function node(overrides: Partial<Node> = {}): Node {
  return {
    id: "n1",
    title: "Node",
    color: "hsl(221, 83%, 53%)",
    icon: "Folder",
    deadline: null,
    deadlineAllDay: false,
    mtime: Date.now(),
    createdAt: Date.now(),
    parentId: null,
    level: 0,
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    systemRole: null,
    hiddenFromGrid: false,
    version: 1,
    pastDeadlineDismissed: false,
    favoriteOrder: null,
    ...overrides,
  };
}

function bit(overrides: Partial<Bit> = {}): Bit {
  return {
    id: "b1",
    title: "Bit",
    description: "",
    icon: "Folder",
    deadline: null,
    deadlineAllDay: false,
    priority: null,
    status: "active",
    mtime: Date.now(),
    createdAt: Date.now(),
    parentId: "n1",
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    version: 1,
    pastDeadlineDismissed: false,
    ...overrides,
  };
}

afterEach(() => {
  harness.observer = null;
  harness.unsubscribe.mockClear();
});

describe("useAgingInputs", () => {
  it("is an empty map before the first emission", () => {
    const { result } = renderHook(() => useAgingInputs());
    expect(result.current.size).toBe(0);
  });

  it("holds the aging inputs of the emitted snapshot", () => {
    const { result } = renderHook(() => useAgingInputs());
    const old = Date.now() - 20 * DAY;
    act(() =>
      harness.observer!.next({
        nodes: [node()],
        bits: [bit({ id: "old", mtime: old }), bit({ id: "dated", deadline: Date.now() + DAY })],
      }),
    );
    expect(result.current.get("old")).toEqual({ kind: "age", age: old, waitUntil: null });
    expect(result.current.get("dated")).toEqual({ kind: "none" });
  });

  it("replaces the map on a second emission", () => {
    const { result } = renderHook(() => useAgingInputs());
    act(() => harness.observer!.next({ nodes: [node()], bits: [bit({ id: "first" })] }));
    const firstMap = result.current;
    act(() => harness.observer!.next({ nodes: [node()], bits: [bit({ id: "second" })] }));
    expect(result.current).not.toBe(firstMap);
    expect(result.current.has("first")).toBe(false);
    expect(result.current.has("second")).toBe(true);
  });

  it("unsubscribes on unmount", () => {
    const { unmount } = renderHook(() => useAgingInputs());
    expect(harness.unsubscribe).not.toHaveBeenCalled();
    unmount();
    expect(harness.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
