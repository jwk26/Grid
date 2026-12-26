import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BLINK_MS } from "@/lib/animations/grid";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { NodeCount } from "@/lib/utils/completion";
import type { Bit, Node } from "@/types";
import { useGridOpening } from "./use-grid-opening";

const DAY = 86_400_000;
const NOW = new Date(2026, 5, 10, 9).getTime();
const node = (id: string, over: Partial<Node> = {}): Node => ({ ...baseEntities.node, systemRole: null, level: 1, id, deadline: NOW + DAY, ...over });
const bit = (id: string, over: Partial<Bit> = {}): Bit => ({ ...baseEntities.bit, status: "active", id, x: 9, deadline: NOW + DAY, ...over });
const counted = (done: number, total: number): NodeCount => ({ done, counted: total, allDone: total > 0 && done === total });
const countsOf = (...ids: string[]) => new Map(ids.map((id) => [id, counted(0, 1)]));

type Props = Parameters<typeof useGridOpening>[0];
const open = (over: Partial<Props> = {}) => {
  const initialProps: Props = { page: "a", nodes: [node("n")], bits: [], isLoading: false, counts: countsOf("n"), now: NOW, ...over };
  const view = renderHook((props: Props) => useGridOpening(props), { initialProps });
  return {
    blinking: () => [...view.result.current.blinking],
    isOpened: () => view.result.current.isOpened,
    set: (next: Partial<Props>) => view.rerender(Object.assign(initialProps, next)),
  };
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("useGridOpening", () => {
  it("is not opened with the drawing of the first items, only after it", () => {
    const grid = open({ isLoading: true, nodes: [] });
    wait(50);
    expect(grid.isOpened()).toBe(false);
    grid.set({ isLoading: false, nodes: [node("n")] });
    expect(grid.isOpened()).toBe(false);
    wait(0);
    expect(grid.isOpened()).toBe(true);
    grid.set({ page: "b" });
    expect(grid.isOpened()).toBe(false);
  });

  it("blinks the urgent projects of the opening once, and settles it only when the counts are there", () => {
    const nodes = [node("n"), node("calm", { deadline: NOW + 30 * DAY, x: 1 }), node("done", { x: 2 })];
    const grid = open({ nodes, counts: new Map() });
    expect(grid.blinking()).toEqual([]);
    wait(5_000);
    grid.set({ counts: new Map([...countsOf("n", "calm"), ["done", counted(1, 1)]]) });
    expect(grid.blinking()).toEqual(["n"]);
    wait(BLINK_MS);
    expect(grid.blinking()).toEqual([]);
    grid.set({ now: NOW + 25 * DAY });
    expect(grid.blinking()).toEqual([]);
  });

  it("blinks the urgent tasks with them, a finished one and one that moves aside", () => {
    const bits = [bit("b"), bit("over", { x: 10, deadline: NOW - DAY }), bit("calm", { x: 11, deadline: NOW + 30 * DAY }), bit("done", { x: 12, status: "complete" })];
    const grid = open({ bits });
    expect(grid.blinking()).toEqual(["n", "b", "over"]);
    grid.set({ bits: [bit("b", { y: 5 }), ...bits.slice(1), bit("late", { x: 13 })] });
    expect(grid.blinking()).toEqual(["n", "over"]);
    wait(BLINK_MS);
    expect(grid.blinking()).toEqual([]);
  });

  it("does not wait for counts that cannot be read", () => {
    const grid = open({ bits: [bit("b")], counts: new Map(), isFailed: true });
    expect(grid.blinking()).toEqual(["b"]);
  });

  it("does not blink one that comes later", () => {
    const grid = open();
    grid.set({ nodes: [node("n"), node("late", { x: 4 })], counts: countsOf("n", "late") });
    expect(grid.blinking()).toEqual(["n"]);
  });

  it("does not blink one again that moves, or goes and comes back, meanwhile", () => {
    const moved = open();
    moved.set({ nodes: [node("n", { x: 7 })] });
    expect(moved.blinking()).toEqual([]);
    moved.set({ nodes: [node("n")] });
    expect(moved.blinking()).toEqual([]);
    const trashed = open();
    trashed.set({ nodes: [] });
    trashed.set({ nodes: [node("n")] });
    expect(trashed.blinking()).toEqual([]);
  });

  it("blinks those of the next Grid, for their whole time", () => {
    const grid = open();
    wait(BLINK_MS - 100);
    grid.set({ page: "b", nodes: [node("m")], counts: countsOf("n", "m") });
    expect(grid.blinking()).toEqual(["m"]);
    wait(BLINK_MS - 100);
    expect(grid.blinking()).toEqual(["m"]);
    wait(100);
    expect(grid.blinking()).toEqual([]);
  });
});
