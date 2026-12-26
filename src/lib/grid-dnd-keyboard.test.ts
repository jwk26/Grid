import type { Active, DroppableContainer } from "@dnd-kit/core";
import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { getGridCellDropId, getGridNodeDropId, gridCollisionDetection, gridKeyboardCoordinates } from "./grid-dnd";

// The library's own collision functions, on cells of 50 x 80 with a gap of 10.
const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });
const cellAt = (x: number, y: number) => rect(x * 60, y * 90, 50, 80);

const rects = new Map<string, ReturnType<typeof rect>>();
const droppables: DroppableContainer[] = [];
const add = (id: string, box: ReturnType<typeof rect>, data: object) => {
  rects.set(id, box);
  droppables.push({ id, key: id, data: { current: data }, disabled: false, node: { current: null }, rect: { current: box } } as unknown as DroppableContainer);
};
// The Node's card is registered before the cells, as a child of its cell is.
add(getGridNodeDropId("target"), rect(4 * 60 + 3, 90 + 3, 44, 74), { kind: "grid-node-drop", targetNodeId: "target" });
add(getGridNodeDropId("own"), cellAt(0, 0), { kind: "grid-node-drop", targetNodeId: "own" });
for (let y = 0; y < GRID_ROWS; y += 1) {
  for (let x = 0; x < GRID_COLS; x += 1) add(getGridCellDropId("p", x, y), cellAt(x, y), { kind: "grid-cell", parentId: "p", x, y });
}

const active = (id: string) => ({ id: `draggable-${id}`, data: { current: { id } }, rect: { current: {} } }) as unknown as Active;
const containers = (list: DroppableContainer[]) => Object.assign(new Map(list.map((item) => [item.id, item])), { getEnabled: () => list });

const step = (code: string, box: ReturnType<typeof rect>, list = droppables) => {
  const event = new KeyboardEvent("keydown", { code, cancelable: true });
  const to = gridKeyboardCoordinates(event, {
    active: "draggable-own",
    currentCoordinates: { x: box.left, y: box.top },
    context: { active: active("own"), collisionRect: box, droppableContainers: containers(list), droppableRects: rects } as never,
  });
  return { to, prevented: event.defaultPrevented };
};
const over = (box: ReturnType<typeof rect>, pointer: { x: number; y: number } | null = null, id = "own") =>
  gridCollisionDetection({ active: active(id), collisionRect: box, droppableContainers: droppables, droppableRects: rects as never, pointerCoordinates: pointer })[0]?.id;

describe("gridKeyboardCoordinates", () => {
  it("takes the card one cell on for each arrow, keeping its place in the cell", () => {
    const box = rect(3 * 60, 2 * 90 + 20, 50, 40);
    expect(step("ArrowRight", box)).toEqual({ to: { x: 240, y: 200 }, prevented: true });
    expect(step("ArrowLeft", box).to).toEqual({ x: 120, y: 200 });
    expect(step("ArrowDown", box).to).toEqual({ x: 180, y: 290 });
    expect(step("ArrowUp", box).to).toEqual({ x: 180, y: 110 });
  });

  it("goes on from the first cell of a card wider than its cell", () => {
    expect(step("ArrowRight", rect(3 * 60, 200, 170, 40)).to).toEqual({ x: 240, y: 200 });
  });

  it("stays at an edge", () => {
    expect(step("ArrowLeft", cellAt(0, 0)).to).toEqual({ x: 0, y: 0 });
    expect(step("ArrowDown", cellAt(17, 8)).to).toEqual({ x: 17 * 60, y: 720 });
  });

  it("moves nothing for another key, or where there are no cells, as on the Calendar", () => {
    expect(step("KeyA", cellAt(1, 1))).toEqual({ to: undefined, prevented: false });
    expect(step("ArrowRight", cellAt(1, 1), [])).toEqual({ to: undefined, prevented: true });
  });
});

describe("gridCollisionDetection without a pointer", () => {
  it("lands in the cell under the card", () => {
    expect(over(cellAt(2, 2))).toBe("grid-cell:p:2:2");
    expect(over(rect(2 * 60, 200, 170, 40))).toBe("grid-cell:p:2:2");
  });

  it("lands in the cell where a Node stands too: what the drop does there, `dropAnswer` tells", () => {
    expect(over(cellAt(4, 1))).toBe("grid-cell:p:4:1");
    expect(over(cellAt(0, 0))).toBe("grid-cell:p:0:0");
  });

  it("leaves the mouse its own targets: the Node under the pointer, else the nearest cell", () => {
    expect(over(cellAt(2, 2), { x: 260, y: 120 })).toBe("grid-node-drop:target");
    // The card lies over the Node's cell, but the pointer is beside the Node.
    expect(over(cellAt(4, 1), { x: 241, y: 91 })).toBe("grid-cell:p:4:1");
  });

  it("takes the card's own place for a cell like any other", () => {
    expect(over(cellAt(0, 0), { x: 20, y: 20 })).toBe("grid-cell:p:0:0");
    // Held at its left edge, the pointer is still over the place it left while the card lies over the next cell.
    expect(over(rect(45, 0, 50, 80), { x: 46, y: 20 })).toBe("grid-cell:p:1:0");
  });
});
