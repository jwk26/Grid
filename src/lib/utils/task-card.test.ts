import { describe, expect, it } from "vitest";
import { getTaskCardContent } from "./task-card";

const at = (day: number, hour = 0) => new Date(2026, 5, 10 + day, hour).getTime();
const NOW = at(0, 9);
const card = (deadline: number | null, status: "active" | "complete" = "active", deadlineAllDay = true) =>
  getTaskCardContent({ status, deadline, deadlineAllDay }, NOW, "ko");

describe("getTaskCardContent", () => {
  it.each([
    [8, "6월 18일", null],
    [7, "D-7", "near"],
    [3, "D-3", "soon"],
    [0, "D-DAY", "soon"],
    [-1, "마감지남", "overdue"],
  ] as const)("says of a deadline %i days away what it is", (days, text, urgency) => {
    expect(card(at(days))).toEqual({ isDone: false, due: { text, urgency } });
    expect(getTaskCardContent({ status: "active", deadline: at(-1), deadlineAllDay: true }, NOW, "en").due?.text).toBe("Overdue");
  });

  it("names the year of a plain date a year or more away", () => {
    expect(card(at(-400), "complete").due?.text).toBe("2025년 5월 6일");
  });

  it("goes by the time of a deadline that has one", () => {
    expect(card(at(0, 8), "active", false).due?.urgency).toBe("overdue");
    expect(card(at(0, 10), "active", false).due?.urgency).toBe("soon");
  });

  it("shows a plain date without urgency once it is complete", () => {
    expect(card(at(-1), "complete")).toEqual({ isDone: true, due: { text: "6월 9일", urgency: null } });
    expect(card(null, "complete")).toEqual({ isDone: true, due: null });
    expect(card(null)).toEqual({ isDone: false, due: null });
  });
});
