import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getGridBreadcrumbDropId,
  getGridCellDropId,
  getGridNodeDropId,
  getTriageRemoveDropId,
  gridCollisionDetection,
  isGridBreadcrumbDropId,
  isTriageDropData,
  triageCollisionDetection,
} from "./grid-dnd";

const closestCenterMock = vi.hoisted(() => vi.fn());
const pointerWithinMock = vi.hoisted(() => vi.fn());

vi.mock("@dnd-kit/core", async (original) => ({
  ...(await original<object>()),
  closestCenter: closestCenterMock,
  pointerWithin: pointerWithinMock,
}));

describe("gridCollisionDetection", () => {
  beforeEach(() => {
    closestCenterMock.mockReset();
    pointerWithinMock.mockReset();
  });

  it("returns node-drop targets when the pointer is inside one", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const nodeTarget = { id: "grid-node-drop:target-node" };
    const cellTarget = { id: "grid-cell:root:1:1" };

    pointerWithinMock.mockReturnValue([cellTarget, nodeTarget]);

    expect(gridCollisionDetection(args)).toEqual([nodeTarget]);
    expect(closestCenterMock).not.toHaveBeenCalled();
  });

  it("falls back to closestCenter and keeps only grid cells when pointerWithin is empty", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const cellTarget = { id: "grid-cell:root:1:1" };
    const nodeTarget = { id: "grid-node-drop:adjacent-node" };

    pointerWithinMock.mockReturnValue([]);
    closestCenterMock.mockReturnValue([nodeTarget, cellTarget]);

    expect(gridCollisionDetection(args)).toEqual([cellTarget]);
  });

  it("measures a card wider than its cell by its first cell, not by its own centre", () => {
    const id = "grid-cell:root:1:1";
    const at = (width: number) => ({
      collisionRect: { left: 100, right: 100 + width, width, top: 0, bottom: 60, height: 60 },
      droppableContainers: [{ id: "grid-node-drop:n" }, { id }],
      droppableRects: new Map([[id, { width: 54 }]]),
      pointerCoordinates: { x: 300, y: 300 },
    });
    pointerWithinMock.mockReturnValue([]);
    closestCenterMock.mockReturnValue([]);

    gridCollisionDetection(at(205) as never);
    expect(closestCenterMock.mock.lastCall?.[0].collisionRect).toMatchObject({ left: 100, width: 54, right: 154 });
    gridCollisionDetection(at(45) as never);
    expect(closestCenterMock.mock.lastCall?.[0].collisionRect).toMatchObject({ left: 100, width: 45, right: 145 });
  });

  it("ignores pointerWithin grid cells and uses the closestCenter fallback", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const pointerCellTarget = { id: "grid-cell:root:9:9" };
    const fallbackCellTarget = { id: "grid-cell:root:2:2" };
    const fallbackNodeTarget = { id: "grid-node-drop:adjacent-node" };

    pointerWithinMock.mockReturnValue([pointerCellTarget]);
    closestCenterMock.mockReturnValue([fallbackNodeTarget, fallbackCellTarget]);

    expect(gridCollisionDetection(args)).toEqual([fallbackCellTarget]);
  });

  it("keeps cell reposition targets in the adjacent-cell scenario", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const adjacentNodeTarget = { id: "grid-node-drop:neighbor-node" };
    const currentCellTarget = { id: "grid-cell:root:4:3" };

    pointerWithinMock.mockReturnValue([]);
    closestCenterMock.mockReturnValue([adjacentNodeTarget, currentCellTarget]);

    expect(gridCollisionDetection(args)).toEqual([currentCellTarget]);
  });

  it("returns breadcrumb targets when the pointer is inside one", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const breadcrumbTarget = { id: "grid-breadcrumb:parent-node" };
    const cellTarget = { id: "grid-cell:root:1:1" };

    pointerWithinMock.mockReturnValue([cellTarget, breadcrumbTarget]);

    expect(gridCollisionDetection(args)).toEqual([breadcrumbTarget]);
    expect(closestCenterMock).not.toHaveBeenCalled();
  });

  it("puts the breadcrumb target first when a Node card sits under the segment", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const nodeTarget = { id: "grid-node-drop:card-under-the-bar" };
    const breadcrumbTarget = { id: "grid-breadcrumb:parent-node" };

    pointerWithinMock.mockReturnValue([nodeTarget, breadcrumbTarget]);

    expect(gridCollisionDetection(args)).toEqual([breadcrumbTarget, nodeTarget]);
  });

  it("keeps a top-left grid cell as a drop target", () => {
    const args = { collisionRect: null, droppableContainers: [], pointerCoordinates: { x: 300, y: 300 } } as never;
    const topLeft = { id: "grid-cell:root:0:0" };

    pointerWithinMock.mockReturnValue([]);
    closestCenterMock.mockReturnValue([topLeft]);

    expect(gridCollisionDetection(args)).toEqual([topLeft]);
  });
});

describe("a card over the rail or the path", () => {
  const cell = { id: "grid-cell:root:0:3" };
  const at = (x: number | null) =>
    ({ collisionRect: null, droppableContainers: [], pointerCoordinates: x === null ? null : { x, y: 24 } }) as never;
  const box = (left: number, right: number) => ({ left, right, top: 0, bottom: 900, width: right - left, height: 900 }) as DOMRect;

  beforeEach(() => {
    pointerWithinMock.mockReset().mockReturnValue([]);
    closestCenterMock.mockReset().mockReturnValue([cell]);
    const rail = document.createElement("aside");
    rail.dataset.part = "sidebar";
    vi.spyOn(rail, "getBoundingClientRect").mockReturnValue(box(0, 68));
    document.body.append(rail);
  });
  afterEach(() => document.body.replaceChildren());

  it.each([0, 34, 67])("finds no cell with the pointer over the rail, at x = %i", (x) => {
    expect(gridCollisionDetection(at(x))).toEqual([]);
  });
  it("finds none left of the window either, where a mouse can go with the button held", () => {
    expect(gridCollisionDetection(at(-20))).toEqual([]);
  });
  it("finds the nearest cell beside the rail, and always by key", () => {
    expect(gridCollisionDetection(at(69))).toEqual([cell]);
    expect(gridCollisionDetection(at(null))).toEqual([cell]);
  });

  it("takes a segment of a long path only where it shows, else what lies under it", () => {
    const path = document.createElement("nav");
    // jsdom reads no stylesheet.
    path.style.overflowX = "auto";
    const button = document.createElement("button");
    path.append(button);
    document.body.append(path);
    vi.spyOn(path, "getBoundingClientRect").mockReturnValue(box(80, 900));
    const segment = { id: "grid-breadcrumb:n1", data: { droppableContainer: { node: { current: button } } } };
    const project = { id: "grid-node-drop:n2" };
    pointerWithinMock.mockReturnValue([segment, project]);
    expect(gridCollisionDetection(at(850))).toEqual([segment, project]);
    expect(gridCollisionDetection(at(950))).toEqual([project]);
    pointerWithinMock.mockReturnValue([segment]);
    expect(gridCollisionDetection(at(950))).toEqual([cell]);
  });
});

describe("triage dnd helpers", () => {
  beforeEach(() => {
    pointerWithinMock.mockReset();
  });

  it("recognizes the remove-from-staging drop data", () => {
    expect(isTriageDropData({ kind: "triage-remove-drop" })).toBe(true);
    expect(getTriageRemoveDropId()).toBe("triage-remove-drop");
  });

  it("keeps the remove-from-staging target in pointer collision results", () => {
    const args = { collisionRect: null, droppableContainers: [] } as never;
    const removeTarget = { id: "triage-remove-drop" };
    const unrelatedTarget = { id: "unrelated" };

    pointerWithinMock.mockReturnValue([unrelatedTarget, removeTarget]);

    expect(triageCollisionDetection(args)).toEqual([removeTarget]);
  });
});

describe("breadcrumb drop ids", () => {
  it("tells a breadcrumb drop id from the other drop ids", () => {
    expect(isGridBreadcrumbDropId(getGridBreadcrumbDropId(null))).toBe(true);
    expect(isGridBreadcrumbDropId(getGridBreadcrumbDropId("n1"))).toBe(true);
    expect(isGridBreadcrumbDropId(getGridNodeDropId("n1"))).toBe(false);
    expect(isGridBreadcrumbDropId(getGridCellDropId(null, 0, 0))).toBe(false);
    expect(isGridBreadcrumbDropId(undefined)).toBe(false);
    expect(isGridBreadcrumbDropId(42)).toBe(false);
  });
});
