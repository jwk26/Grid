import { describe, expect, it } from "vitest";
import { getProjectCardContent } from "./project-card";

const at = (day: number, hour = 0) => new Date(2026, 5, 10 + day, hour).getTime();
const NOW = at(0, 9);
const count = (done: number, counted: number) => ({ done, counted, allDone: counted > 0 && done === counted });
const card = (over: { deadline?: number | null; level?: number; count?: ReturnType<typeof count> }, language: "ko" | "en" = "ko") =>
  getProjectCardContent({ deadline: over.deadline ?? null, deadlineAllDay: true, level: over.level ?? 1 }, over.count, NOW, language);

describe("getProjectCardContent", () => {
  it.each([
    [8, "6월 18일", "Jun 18", null],
    [7, "D-7", "D-7", "near"],
    [4, "D-4", "D-4", "near"],
    [3, "D-3", "D-3", "soon"],
    [0, "D-DAY", "D-DAY", "soon"],
    [-1, "마감지남", "Overdue", "overdue"],
  ] as const)("says of a deadline %i days away what it is", (days, ko, en, urgency) => {
    expect(card({ deadline: at(days), count: count(1, 3) }).due).toEqual({ text: ko, urgency });
    expect(card({ deadline: at(days), count: count(1, 3) }, "en").due).toEqual({ text: en, urgency });
    expect(card({ deadline: at(days), count: count(0, 0) }).due).toEqual({ text: ko, urgency });
  });

  it("shows the plain date once everything is done, and the finished look below Home only", () => {
    const done = { text: "6월 9일", urgency: null };
    expect(card({ deadline: at(-1), count: count(2, 2) })).toEqual({ isDone: true, progress: { done: 2, counted: 2 }, due: done });
    expect(card({ deadline: at(-1), count: count(2, 2), level: 0 })).toEqual({ isDone: false, progress: { done: 2, counted: 2 }, due: done });
  });

  it("names the year of a plain date a year or more away", () => {
    expect(card({ deadline: at(-400), count: count(2, 2) }).due?.text).toBe("2025년 5월 6일");
  });

  it("claims nothing before the counts are read, and shows no number with nothing counted", () => {
    expect(card({ deadline: at(-1) })).toEqual({ isDone: false, progress: null, due: { text: "6월 9일", urgency: null } });
    expect(card({ count: count(0, 0) })).toEqual({ isDone: false, progress: null, due: null });
  });
});
