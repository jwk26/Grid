import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import { suggestedDates } from "./suggested-dates";

const rows = (...at: [number, number, number, number?, number?]) => suggestedDates(new Date(...at)).map(({ word, day }) => `${word} ${format(day, "yyyy-MM-dd HH:mm")}`);
const midnight = (rows: string[]) => rows.map((row) => `${row} 00:00`);

describe("the suggested dates of a day", () => {
  it.each([
    // 2027-01-04 is a Monday.
    ["Monday", 4, ["today 2027-01-04", "tomorrow 2027-01-05", "thisWeekend 2027-01-09", "inAWeek 2027-01-11"]],
    ["Tuesday", 5, ["today 2027-01-05", "tomorrow 2027-01-06", "thisWeekend 2027-01-09", "inAWeek 2027-01-12"]],
    ["Wednesday", 6, ["today 2027-01-06", "tomorrow 2027-01-07", "thisWeekend 2027-01-09", "inAWeek 2027-01-13"]],
    ["Thursday", 7, ["today 2027-01-07", "tomorrow 2027-01-08", "thisWeekend 2027-01-09", "inAWeek 2027-01-14"]],
    ["Friday, whose weekend is tomorrow", 1, ["today 2027-01-01", "tomorrow 2027-01-02", "inAWeek 2027-01-08"]],
    ["Saturday, whose next one is a week away", 2, ["today 2027-01-02", "tomorrow 2027-01-03", "nextWeekend 2027-01-09"]],
    ["Sunday", 3, ["today 2027-01-03", "tomorrow 2027-01-04", "nextWeekend 2027-01-09", "inAWeek 2027-01-10"]],
  ])("on a %s", (_label, day, expected) => {
    expect(rows(2027, 0, day, 15, 30)).toEqual(midnight(expected));
  });

  it("go over the end of a month and of a year", () => {
    expect(rows(2026, 11, 30, 23, 59)).toEqual(midnight(["today 2026-12-30", "tomorrow 2026-12-31", "thisWeekend 2027-01-02", "inAWeek 2027-01-06"]));
    expect(rows(2027, 1, 28)).toEqual(midnight(["today 2027-02-28", "tomorrow 2027-03-01", "nextWeekend 2027-03-06", "inAWeek 2027-03-07"]));
  });
});
