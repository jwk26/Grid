import type { Collision, CollisionDetection } from "@dnd-kit/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calendarCollisionDetection } from "@/lib/calendar-dnd";

// The week at 1920x960 with another day open: the pools beside a narrow, tall Monday (Task 309 mi-8).
const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });
const boxes = {
  nodes: box(48, 48, 287, 547),
  items: box(48, 595, 287, 365),
  monday: box(360, 90, 140, 846),
  tuesday: box(512, 90, 140, 846),
};
type Args = Parameters<CollisionDetection>[0];
const targetOf = (card: ReturnType<typeof box>, pointerCoordinates: Args["pointerCoordinates"], rects: typeof boxes = boxes, nodes: Record<string, HTMLElement> = {}) => {
  const args = {
    active: { id: "card" },
    collisionRect: card,
    droppableRects: new Map(Object.entries(rects)),
    droppableContainers: Object.keys(boxes).map((id) => ({ id, node: { current: nodes[id] ?? null } })),
    pointerCoordinates,
  } as unknown as Args;
  return (calendarCollisionDetection(args) as Collision[])[0]?.id;
};

describe("where a drop on the Calendar lands", () => {
  const card = box(377, 200, 106, 40);

  it("is the day under the pointer, not the pool whose corners are nearer", () => {
    expect(targetOf(card, { x: 420, y: 220 })).toBe("monday");
    expect(targetOf({ ...card, ...box(377, 800, 106, 40) }, { x: 420, y: 820 })).toBe("monday");
  });
  it("is the pointer's also when the card lies over another day or pool", () => {
    expect(targetOf(box(490, 200, 425, 40), { x: 495, y: 220 })).toBe("monday");
    expect(targetOf(box(300, 200, 425, 40), { x: 330, y: 220 })).toBe("nodes");
  });
  it("is nowhere beside every target", () => {
    expect(targetOf(card, { x: 506, y: 220 })).toBeUndefined();
    expect(targetOf(card, { x: 420, y: 20 })).toBeUndefined();
  });
  it("is nowhere by key, which moves nothing here: a tile can stick out over the next day", () => {
    expect(targetOf(card, null)).toBeUndefined();
    expect(targetOf(box(470, 200, 106, 40), null)).toBeUndefined();
  });

  describe("with a day scrolled out of sight", () => {
    // The row of days shows from 360 on; Monday is scrolled to the left, under the pools and the sidebar.
    const row = document.createElement("div");
    row.style.overflowX = "auto";
    const monday = document.createElement("div");
    row.append(monday);
    beforeEach(() => {
      document.body.append(row);
      vi.spyOn(row, "getBoundingClientRect").mockReturnValue(box(360, 90, 664, 846) as DOMRect);
    });
    afterEach(() => row.remove());
    const scrolled = { ...boxes, monday: box(20, 90, 400, 846) };
    const nodes = { monday };

    it("is not that day beside the pools, nor under them", () => {
      expect(targetOf(card, { x: 40, y: 220 }, scrolled, nodes)).toBeUndefined();
      expect(targetOf(card, { x: 100, y: 220 }, scrolled, nodes)).toBe("nodes");
    });
    it("is that day on the part that shows", () => {
      expect(targetOf(card, { x: 400, y: 220 }, scrolled, nodes)).toBe("monday");
    });
  });
});
