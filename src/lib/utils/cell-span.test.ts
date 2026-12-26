import { describe, expect, it } from "vitest";
import { GRID_COLS } from "@/lib/constants";
import { cellsFor, taskCardCells } from "./cell-span";

const at = (needed: number, more: Partial<Parameters<typeof cellsFor>[0]> = {}) =>
  cellsFor({ needed, cellWidth: 100, x: 5, isTaken: () => false, ...more });

describe("cellsFor", () => {
  it("takes as few cells as are needed, and shrinks again with the need", () => {
    expect([0, 100, 101, 200, 201, 300, 301, 5000].map((width) => at(width))).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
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
    expect(at(52, { cellWidth: 54 })).toBe(1);
    expect(at(112, { cellWidth: 54 })).toBe(3);
  });
});

describe("taskCardCells", () => {
  const card = (one: number, wide: number, more: Partial<Parameters<typeof taskCardCells>[0]> = {}) =>
    taskCardCells({ need: { one, wide }, cellWidth: 100, x: 5, isTaken: () => false, ...more });

  it("stays in one cell when the form for one cell holds it, though the wide form would not", () => {
    expect(card(100, 130)).toBe(1);
    expect(card(101, 131)).toBe(2);
  });

  it("counts the wide form's need from two cells on", () => {
    expect(card(180, 201)).toBe(3);
    expect(card(4000, 4030)).toBe(4);
  });

  it("takes a second cell when one cannot hold it, though the wide form needs less than a cell", () => {
    expect(card(104, 90)).toBe(2);
    expect(card(104, 90, { isTaken: (x) => x === 6 })).toBe(1);
  });

  it("has one cell where the next is taken or not there", () => {
    expect(card(400, 430, { isTaken: (x) => x === 6 })).toBe(1);
    expect(card(400, 430, { x: GRID_COLS - 1 })).toBe(1);
  });
});
