import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { findCreateCell } from "@/lib/utils/create-placement";

function fill(fromX: number, toX: number, except: string[] = []): Set<string> {
  const occupied = new Set<string>();

  for (let y = 0; y < GRID_ROWS; y += 1) {
    for (let x = fromX; x < toX; x += 1) {
      const key = `${x},${y}`;
      if (!except.includes(key)) {
        occupied.add(key);
      }
    }
  }

  return occupied;
}

describe("findCreateCell", () => {
  it("starts a Node at the top-left cell of an empty Grid", () => {
    expect(findCreateCell(new Set(), "node")).toEqual({ x: 0, y: 0 });
  });

  it("starts a Bit at the first cell of the right half of an empty Grid", () => {
    expect(findCreateCell(new Set(), "bit")).toEqual({ x: 9, y: 0 });
  });

  it("fills a half in reading order, row by row from the top", () => {
    const occupied = new Set<string>();
    const nodes = [];
    const bits = [];

    for (let index = 0; index < 3; index += 1) {
      const node = findCreateCell(occupied, "node");
      occupied.add(`${node?.x},${node?.y}`);
      nodes.push(node);
      const bit = findCreateCell(occupied, "bit");
      occupied.add(`${bit?.x},${bit?.y}`);
      bits.push(bit);
    }

    expect(nodes).toEqual([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ]);
    expect(bits).toEqual([
      { x: 9, y: 0 },
      { x: 10, y: 0 },
      { x: 11, y: 0 },
    ]);
  });

  it("wraps to the next row after the half's last column", () => {
    const occupied = new Set(["0,0", "1,0", "2,0", "3,0", "4,0", "5,0", "6,0", "7,0", "8,0"]);

    expect(findCreateCell(occupied, "node")).toEqual({ x: 0, y: 1 });
  });

  it("takes the first empty cell in reading order, not the nearest one to a corner", () => {
    // Free cells at 8,0 and 0,1: 0,1 is nearer the top-left corner, 8,0 comes first.
    const occupied = fill(0, 9, ["8,0", "0,1"]);

    expect(findCreateCell(occupied, "node")).toEqual({ x: 8, y: 0 });

    const bitOccupied = fill(9, GRID_COLS, ["17,0", "9,1"]);

    expect(findCreateCell(bitOccupied, "bit")).toEqual({ x: 17, y: 0 });
  });

  it("gives a Node the right half's first empty cell when the left half is full", () => {
    const occupied = fill(0, 9);

    expect(findCreateCell(occupied, "node")).toEqual({ x: 9, y: 0 });

    occupied.add("9,0");
    occupied.add("10,0");

    expect(findCreateCell(occupied, "node")).toEqual({ x: 11, y: 0 });
  });

  it("gives a Bit the left half's first empty cell when the right half is full", () => {
    const occupied = fill(9, GRID_COLS, []);
    occupied.add("0,0");

    expect(findCreateCell(occupied, "bit")).toEqual({ x: 1, y: 0 });
  });

  it("keeps each kind in its own half while that half has room, whatever the other half holds", () => {
    const leftFullButOne = fill(0, 9, ["8,8"]);

    expect(findCreateCell(leftFullButOne, "node")).toEqual({ x: 8, y: 8 });

    const rightFullButOne = fill(9, GRID_COLS, ["9,8"]);

    expect(findCreateCell(rightFullButOne, "bit")).toEqual({ x: 9, y: 8 });
  });

  it("splits the Grid between columns 8 and 9", () => {
    // Only columns 8 and 9 are free.
    const occupied = new Set([...fill(0, 8), ...fill(10, GRID_COLS)]);

    expect(findCreateCell(occupied, "node")).toEqual({ x: 8, y: 0 });
    expect(findCreateCell(occupied, "bit")).toEqual({ x: 9, y: 0 });
  });

  it("returns null when both halves are full", () => {
    const occupied = fill(0, GRID_COLS);

    expect(findCreateCell(occupied, "node")).toBeNull();
    expect(findCreateCell(occupied, "bit")).toBeNull();
  });
});
