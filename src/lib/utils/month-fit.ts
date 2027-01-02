/** A project is a tile and a task or a step a dot. */
export type MonthMark = "tile" | "dot";

/** What the row at the foot of a day of the month is drawn with, in px. The count's text is 10px, bold. */
export const MONTH_ROW = { most: 4, tile: 24, dot: 10, gap: 4, countLeast: 20, countPadding: 4, countLetter: 7 } as const;

const countWidth = (rest: number) =>
  Math.max(MONTH_ROW.countLeast, 2 * MONTH_ROW.countPadding + MONTH_ROW.countLetter * `+${rest}`.length);

/**
 * How many of a day's items its row shows, four at most, and how many "+N" counts. Nothing may reach over the
 * day's edge: what sticks out lies over the next day, and let go there it takes that day's date (Phase 67 mi-3).
 */
export function fitMonthRow(width: number, marks: readonly MonthMark[]): { shown: number; rest: number } {
  for (let shown = Math.min(MONTH_ROW.most, marks.length); shown > 0; shown -= 1) {
    const rest = marks.length - shown;
    const parts = marks.slice(0, shown).map((mark) => MONTH_ROW[mark]);
    const all = rest > 0 ? [...parts, countWidth(rest)] : parts;
    if (all.reduce((sum, part) => sum + part, MONTH_ROW.gap * (all.length - 1)) <= width) return { shown, rest };
  }
  return { shown: 0, rest: marks.length };
}
