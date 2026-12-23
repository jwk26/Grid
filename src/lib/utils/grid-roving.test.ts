import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { FIRST_CELL, isArrowKey, stepCell } from "./grid-roving";

const lastX = GRID_COLS - 1;
const lastY = GRID_ROWS - 1;

describe("stepCell", () => {
  it("moves one cell in the arrow's direction", () => {
    expect(stepCell({ x: 4, y: 3 }, "ArrowRight")).toEqual({ x: 5, y: 3 });
    expect(stepCell({ x: 4, y: 3 }, "ArrowLeft")).toEqual({ x: 3, y: 3 });
    expect(stepCell({ x: 4, y: 3 }, "ArrowDown")).toEqual({ x: 4, y: 4 });
    expect(stepCell({ x: 4, y: 3 }, "ArrowUp")).toEqual({ x: 4, y: 2 });
  });

  it("stays at an edge and never wraps to another row", () => {
    expect(stepCell(FIRST_CELL, "ArrowLeft")).toEqual(FIRST_CELL);
    expect(stepCell(FIRST_CELL, "ArrowUp")).toEqual(FIRST_CELL);
    expect(stepCell({ x: lastX, y: lastY }, "ArrowRight")).toEqual({ x: lastX, y: lastY });
    expect(stepCell({ x: lastX, y: lastY }, "ArrowDown")).toEqual({ x: lastX, y: lastY });
  });

  it("reaches all 18 x 9 cells", () => {
    const seen = new Set<string>();
    let cell = FIRST_CELL;
    for (let row = 0; row < GRID_ROWS; row += 1) {
      for (let step = 0; step < GRID_COLS; step += 1) {
        seen.add(`${cell.x},${cell.y}`);
        cell = stepCell(cell, row % 2 === 0 ? "ArrowRight" : "ArrowLeft");
      }
      cell = stepCell(cell, "ArrowDown");
    }
    expect(seen.size).toBe(GRID_COLS * GRID_ROWS);
  });

  it("takes an item over several cells as one stop", () => {
    // Cells 5 to 7 of row 2 hold one item.
    const spanAt = (x: number, y: number) => (y === 2 && x >= 5 && x <= 7 ? { x: 5, width: 3 } : { x, width: 1 });

    expect(stepCell({ x: 4, y: 2 }, "ArrowRight", spanAt)).toEqual({ x: 5, y: 2 });
    expect(stepCell({ x: 8, y: 2 }, "ArrowLeft", spanAt)).toEqual({ x: 5, y: 2 });
    expect(stepCell({ x: 7, y: 1 }, "ArrowDown", spanAt)).toEqual({ x: 5, y: 2 });
    expect(stepCell({ x: 5, y: 2 }, "ArrowRight", spanAt)).toEqual({ x: 8, y: 2 });
    expect(stepCell({ x: 5, y: 2 }, "ArrowLeft", spanAt)).toEqual({ x: 4, y: 2 });
  });
});

describe("isArrowKey", () => {
  it("knows the four arrows only", () => {
    expect(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].every(isArrowKey)).toBe(true);
    expect(["Enter", "Home", "ArrowUpLeft", "a"].some(isArrowKey)).toBe(false);
  });
});
