import { addWeeks, format, startOfDay } from "date-fns";
import { describe, expect, it } from "vitest";
import { allDay, bit, chunk, june, madeUpAccount, node, timed } from "./calendar-rows.fixture";
import { calendarRows } from "./calendar-list";
import { itemsByDay, monthAfterWeek, monthDays, monthsOfWeek, weekAfterMonth, weekDays, weekStartOf } from "./calendar-items";

const day = (date: Date) => format(date, "yyyy-MM-dd");
const D = (year: number, month: number, date: number) => new Date(year, month - 1, date);
const idsByDay = (...args: Parameters<typeof calendarRows>) => Object.fromEntries([...itemsByDay(calendarRows(...args))].map(([key, items]) => [key, items.map(({ id }) => id)]));
/** With the clock of a place that changes it; the workers are processes of their own. */
function inZone<T>(zone: string, run: () => T): T {
  const before = process.env.TZ;
  process.env.TZ = zone;
  try {
    return run();
  } finally {
    if (before === undefined) delete process.env.TZ;
    else process.env.TZ = before;
  }
}

describe("the items of a day", () => {
  it("has what has no time first, then by time; equal ones projects, tasks, steps", () => {
    const days = idsByDay({
      nodes: [node("p", timed(10, 9)), node("q", { ...allDay(10), x: 1 })],
      bits: [bit("t-9", "p", timed(10, 9)), bit("t-day", "p", allDay(10)), bit("t-midnight", "p", timed(10, 0)), bit("t-8", "p", timed(10, 8))],
      chunks: [chunk("s-9", "t-9", { time: june(10, 9) }), chunk("s-day", "t-9", { time: june(10), timeAllDay: true }), chunk("s-free", "t-9")],
    });
    expect(days).toEqual({ "2026-06-10": ["q", "t-day", "s-day", "t-midnight", "t-8", "p", "t-9", "s-9"] });
  });

  it("has equal tasks and steps in the list's order, the finished after the open", () => {
    const days = idsByDay({
      nodes: [node("p"), node("before", { x: 0, y: -1 })],
      bits: [
        bit("done", "p", { ...allDay(10), priority: "high", status: "complete" }),
        bit("low", "before", { ...allDay(10), priority: "low" }),
        bit("high", "p", { ...allDay(10), priority: "high" }),
      ],
      chunks: [
        chunk("of-low", "low", { time: june(10), timeAllDay: true }),
        chunk("second", "high", { time: june(10), timeAllDay: true, order: 2 }),
        chunk("first", "high", { time: june(10), timeAllDay: true, order: 1 }),
      ],
    });
    expect(days["2026-06-10"]).toEqual(["high", "low", "done", "first", "second", "of-low"]);
  });

  it("agrees with the rule read two by two, on made-up accounts", () => {
    let equal = 0;
    for (let seed = 1; seed <= 200; seed += 1) {
      const rows = calendarRows(madeUpAccount(seed));
      const order = [...rows.nodes, ...rows.bits, ...rows.chunks].map(({ id }) => id);
      const held = new Set<string>();
      for (const [key, items] of itemsByDay(rows)) {
        for (const [at, item] of items.entries()) {
          held.add(item.id);
          const [time, isAllDay] = "deadline" in item ? [item.deadline!, item.deadlineAllDay] : [item.time!, item.timeAllDay];
          expect(day(new Date(time))).toBe(key);
          if (at === 0) continue;
          const last = items[at - 1];
          const [lastTime, wasAllDay] = "deadline" in last ? [last.deadline!, last.deadlineAllDay] : [last.time!, last.timeAllDay];
          const isEqual = wasAllDay === isAllDay && (isAllDay || lastTime === time);
          if (isEqual) equal += 1;
          const isRight = isEqual ? order.indexOf(last.id) < order.indexOf(item.id) : wasAllDay || (!isAllDay && lastTime < time);
          expect(isRight, `${last.id} before ${item.id}, ${seed}`).toBe(true);
        }
      }
      const dated = [...rows.nodes, ...rows.bits, ...rows.chunks].filter((item) => ("deadline" in item ? item.deadline : item.time) !== null);
      expect(held.size).toBe(dated.length);
    }
    expect(equal).toBeGreaterThan(200);
  });

  it("puts an idea, its dated steps and a built-in Node on no day", () => {
    expect(
      idsByDay({
        nodes: [node("inbox", { systemRole: "inbox", ...allDay(10) })],
        bits: [bit("idea", "inbox", allDay(10))],
        chunks: [chunk("step", "idea", { time: june(10) })],
      }),
    ).toEqual({});
  });

  it("keeps the last hour of a day on which the clocks go back", () =>
    inZone("America/New_York", () => {
      const late = bit("late", "p", { deadline: new Date(2026, 10, 1, 23, 30).getTime() });
      expect(idsByDay({ nodes: [node("p")], bits: [late], chunks: [] })).toEqual({ "2026-11-01": ["late"] });
    }));
});

describe("weeks and months from Sunday", () => {
  it("gives the seven days of a week, over the change of a year", () => {
    expect(day(weekStartOf(D(2027, 1, 1)))).toBe("2026-12-27");
    expect(day(weekStartOf(D(2026, 12, 27)))).toBe("2026-12-27");
    expect(weekDays(D(2026, 12, 27)).map(day)).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  });

  it.each([
    ["four weeks", D(2026, 2, 1), 28, "2026-02-01", "2026-02-28"],
    ["five", D(2026, 6, 1), 35, "2026-05-31", "2026-07-04"],
    ["six", D(2026, 5, 1), 42, "2026-04-26", "2026-06-06"],
  ])("draws a month of %s", (_, month, count, first, last) => {
    const days = monthDays(month);
    expect([days.length, day(days[0]), day(days.at(-1)!)]).toEqual([count, first, last]);
  });

  it.each(["America/New_York", "Europe/London", "America/Santiago", "Asia/Beirut"])("has each day once when the clock changes in %s", (zone) =>
    inZone(zone, () => {
      for (let month = 1; month <= 12; month += 1) {
        const days = monthDays(D(2026, month, 1));
        expect(new Set(days.map(day)).size).toBe(days.length);
        expect(days.length % 7).toBe(0);
        const weeks = weekDays(weekStartOf(month === 9 ? D(2026, 9, 6) : days[0])).concat(weekDays(addWeeks(weekStartOf(D(2026, 9, 6)), 1)), days);
        for (const date of weeks) expect(date).toEqual(startOfDay(date));
        for (let at = 0; at < days.length; at += 7) expect(weekDays(weekStartOf(days[at + 3])).map(day)).toEqual(days.slice(at, at + 7).map(day));
      }
    }));

  it("names the month or the two months of a week", () => {
    expect(monthsOfWeek(D(2026, 11, 29)).map(day)).toEqual(["2026-11-01", "2026-12-01"]);
    expect(monthsOfWeek(D(2026, 12, 27)).map(day)).toEqual(["2026-12-01", "2027-01-01"]);
    expect(monthsOfWeek(D(2026, 11, 1)).map(day)).toEqual(["2026-11-01"]);
  });
});

describe("the time looked at after a change of the view", () => {
  const today = D(2027, 1, 20);

  it("goes from a week to the month with most of its days, and back to that week", () => {
    const week = D(2026, 11, 29);
    const month = monthAfterWeek(week, null);
    expect(day(month)).toBe("2026-12-01");
    expect(day(monthAfterWeek(D(2026, 12, 27), null))).toBe("2026-12-01");
    const shown = D(2027, 1, 10);
    expect(day(weekAfterMonth(D(2027, 1, 1), { week: shown, month: D(2027, 1, 1) }, today))).toBe("2027-01-10");
    expect(day(weekAfterMonth(month, { week, month }, today))).toBe("2026-11-29");
  });

  it("goes from another month to its first week, or to today's", () => {
    const left = { week: D(2026, 11, 29), month: D(2026, 12, 1) };
    expect(day(weekAfterMonth(D(2027, 5, 1), left, today))).toBe("2027-04-25");
    expect(day(weekAfterMonth(D(2027, 1, 1), left, today))).toBe("2027-01-17");
    expect(day(weekAfterMonth(D(2027, 1, 1), null, D(2027, 2, 1)))).toBe("2026-12-27");
  });

  it("goes back to the month a week was opened from, unless the week was turned (user, 2027-01-01)", () => {
    const opened = { week: D(2026, 12, 27), month: D(2027, 1, 1) };
    expect(day(monthAfterWeek(D(2026, 12, 27), opened))).toBe("2027-01-01");
    expect(day(monthAfterWeek(D(2026, 12, 20), opened))).toBe("2026-12-01");
    expect(day(monthAfterWeek(D(2027, 1, 3), opened))).toBe("2027-01-01");
  });
});
