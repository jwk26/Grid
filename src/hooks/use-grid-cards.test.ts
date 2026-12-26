import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redraw } from "@/hooks/redraw-test-utils";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit } from "@/types";

const reads = vi.hoisted(() => ({ data: {} as unknown, counts: {} as unknown }));
vi.mock("@/hooks/use-grid-data", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return { useGridData: () => (useRedraw(), reads.data) };
});
vi.mock("@/hooks/use-card-counts", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return { useCardCounts: () => (useRedraw(), reads.counts) };
});

const { useGridCards } = await import("./use-grid-cards");

const bit = (id: string): Bit => ({ ...baseEntities.bit, id });
const data = (...ids: string[]) => (reads.data = { nodes: [], bits: ids.map(bit), isLoading: false });
const counts = (ids: string[], isFailed = false) =>
  (reads.counts = { nodes: new Map(), steps: new Map(ids.map((id) => [id, { completed: 0, total: 2 }])), isFailed });
const open = (parentId: string | null = "a") => {
  const { result, rerender } = renderHook(({ parentId }) => useGridCards(parentId), { initialProps: { parentId } });
  const shown = () => (result.current.isLoading ? "loading" : result.current.items.bits.map(({ id }) => id).join());
  return { shown, to: (parentId: string | null) => rerender({ parentId }) };
};

beforeEach(() => {
  data("one", "two");
  counts([]);
});
afterEach(cleanup);

describe("useGridCards", () => {
  it("is loading until the steps of every task are read, whichever read comes first", () => {
    const grid = open();
    expect(grid.shown()).toBe("loading");
    act(() => void counts(["one"]));
    redraw();
    expect(grid.shown()).toBe("loading");
    counts(["one", "two"]);
    redraw();
    expect(grid.shown()).toBe("one,two");
    reads.data = { nodes: [], bits: [], isLoading: true };
    expect(open("b").shown()).toBe("loading");
  });

  it("does not wait again for a task that comes later", () => {
    counts(["one", "two"]);
    const grid = open();
    data("one", "two", "three");
    redraw();
    expect(grid.shown()).toBe("one,two,three");
  });

  it("waits for the next Grid, whose tasks are not in the former one's steps", () => {
    counts(["one", "two"]);
    const grid = open();
    data("inner");
    grid.to("b");
    expect(grid.shown()).toBe("loading");
    counts(["inner"]);
    redraw();
    expect(grid.shown()).toBe("inner");
  });

  it("shows the items when the counts cannot be read, and at once where there is no task", () => {
    counts([], true);
    expect(open().shown()).toBe("one,two");
    data();
    counts([]);
    expect(open(null).shown()).toBe("");
  });
});
