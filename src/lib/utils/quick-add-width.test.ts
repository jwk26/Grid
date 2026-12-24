import { describe, expect, it } from "vitest";
import { GRID_COLS } from "@/lib/constants";
import { quickAddCells } from "./quick-add-width";

const at = (textWidth: number, more: Partial<Parameters<typeof quickAddCells>[0]> = {}) =>
  quickAddCells({ textWidth, cellWidth: 100, gap: 1, x: 5, isTaken: () => false, ...more });

describe("quickAddCells", () => {
  it("takes as few cells as the text needs, and shrinks again with it", () => {
    expect([0, 74, 75, 175, 176, 276, 277, 5000].map((width) => at(width))).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(at(30)).toBe(1);
  });

  it("stops before a cell that holds an item, one to its left or under it aside", () => {
    expect(at(5000, { isTaken: (x) => x === 7 })).toBe(2);
    expect(at(5000, { isTaken: (x) => x === 6 })).toBe(1);
    expect(at(5000, { isTaken: (x) => x <= 5 || x === 9 })).toBe(4);
  });

  it("stops at the right edge", () => {
    expect(at(5000, { x: GRID_COLS - 1 })).toBe(1);
    expect(at(5000, { x: GRID_COLS - 3 })).toBe(3);
  });

  it("counts in the cells of a small window", () => {
    expect(at(0, { cellWidth: 46 })).toBe(1);
    expect(at(60, { cellWidth: 46 })).toBe(2);
  });
});
