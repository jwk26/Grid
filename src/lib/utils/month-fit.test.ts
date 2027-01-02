import { describe, expect, it } from "vitest";
import { MONTH_ROW, fitMonthRow, type MonthMark } from "@/lib/utils/month-fit";

/** What the row really takes, counted apart from the rule. */
function drawnWidth(marks: readonly MonthMark[], shown: number, rest: number): number {
  const parts: number[] = marks.slice(0, shown).map((mark) => (mark === "tile" ? 24 : 10));
  // Its digits and the "+" are at most 7px wide each at 10px bold, beside 4px at either end.
  if (rest > 0) parts.push(Math.max(20, 8 + 7 * `+${rest}`.length));
  return parts.reduce((sum, part) => sum + part, 0) + 4 * Math.max(parts.length - 1, 0);
}

const mixes: ((index: number) => MonthMark)[] = [() => "tile", () => "dot", (i) => (i < 2 ? "tile" : "dot"), (i) => (i < 1 ? "tile" : "dot")];
/** A day's cell less its padding and its border, which is 2px on today. */
const rowsOf = (cell: number) => [cell - 18, cell - 20];

describe("what a day of the month shows", () => {
  it("stays inside the day, counts every item once and leaves out none that fits, at every width", () => {
    for (let cell = 60; cell <= 300; cell += 1) {
      for (const width of rowsOf(cell)) {
        for (const mix of mixes) {
          for (let total = 0; total <= 12; total += 1) {
            const marks = Array.from({ length: total }, (_, index) => mix(index));
            const { shown, rest } = fitMonthRow(width, marks);
            const where = `${total} items in ${width}px`;
            expect(shown + rest, where).toBe(total);
            expect(shown, where).toBeLessThanOrEqual(4);
            expect(drawnWidth(marks, shown, rest), where).toBeLessThanOrEqual(width);
            if (shown < Math.min(4, total)) {
              expect(drawnWidth(marks, shown + 1, rest - 1), where).toBeGreaterThan(width);
            }
          }
        }
      }
    }
  });

  const tiles = (count: number) => Array<MonthMark>(count).fill("tile");
  const dots = (count: number) => Array<MonthMark>(count).fill("dot");
  it.each([
    ["six projects at 1024 wide", 76, tiles(6), { shown: 1, rest: 5 }],
    ["six projects with room for all four", 200, tiles(6), { shown: 4, rest: 2 }],
    ["six tasks at 1024 wide", 78, dots(6), { shown: 4, rest: 2 }],
    ["three projects that just fit without a count", 80, tiles(3), { shown: 3, rest: 0 }],
    ["three projects 1px short", 79, tiles(3), { shown: 2, rest: 1 }],
    ["a day without room for one tile", 42, tiles(3), { shown: 0, rest: 3 }],
    ["an empty day", 76, [], { shown: 0, rest: 0 }],
    ["a day that is not measured yet", 0, tiles(3), { shown: 0, rest: 3 }],
  ])("shows %s", (_, width, marks, expected) => {
    expect(fitMonthRow(width, marks)).toEqual(expected);
  });

  it("leaves more room for a longer count", () => {
    expect(fitMonthRow(50, tiles(7))).toEqual({ shown: 1, rest: 6 });
    expect(fitMonthRow(50, tiles(12))).toEqual({ shown: 0, rest: 12 });
  });

  it("names the sizes that the month draws", () => {
    expect(MONTH_ROW).toMatchObject({ tile: 24, dot: 10, gap: 4 });
  });
});
